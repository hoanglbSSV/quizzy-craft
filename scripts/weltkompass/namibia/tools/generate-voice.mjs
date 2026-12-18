import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertTextPayload, readUtf8 } from '../../../../documentary/tools/text-payload.mjs';

const repo = fileURLToPath(new URL('../../../../', import.meta.url));
const episodePath = join(repo, 'scripts/weltkompass/namibia/episode.json');
const episode = JSON.parse(readUtf8(episodePath));
assertTextPayload(episode.voice, episodePath);
const voice = JSON.parse(readUtf8(join(repo, 'scripts/weltkompass/voice.json')));
const retakeId = process.argv.find((arg) => arg.startsWith('--retake='))?.slice('--retake='.length);
const output = join(repo, 'out/documentary/namibia/elevenlabs', retakeId ? 'retakes' : '');
const chapterStarts = [1, 7, 24, 41, 58, 75, 92, 95];
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('Thiếu ELEVENLABS_API_KEY.');
mkdirSync(output, { recursive: true });

const retake = episode.voice.find((cue) => cue.id === retakeId);
if (retakeId && !retake) throw new Error(`Không tìm thấy cue ${retakeId}.`);
const groups = retake ? [[retake]] : chapterStarts.slice(0, -1).map((start, index) =>
  episode.voice.slice(start - 1, chapterStarts[index + 1] - 1));

for (const cues of groups) {
  const text = cues.map((cue) => retake ? cue.text.replace(/[„“]/g, '') : cue.text).join('\n\n');
  const payload = {
    text, model_id: voice.model_id, language_code: voice.language_code, voice_settings: voice.voice_settings,
  };
  const signature = createHash('sha256').update(JSON.stringify([voice.voice_id, payload])).digest('hex');
  const basename = join(output, `${cues[0].id}-${cues.at(-1).id}`);
  if (existsSync(`${basename}.json`)) {
    const saved = JSON.parse(readUtf8(`${basename}.json`));
    if (saved.signature === signature && existsSync(`${basename}.mp3`)) {
      console.log(`${cues[0].id}–${cues.at(-1).id} · bản thu đã lưu`);
      continue;
    }
  }
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice.voice_id)}/with-timestamps?output_format=mp3_44100_128`;
  const response = await fetch(url, {
    method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify(payload), signal: AbortSignal.timeout(180_000),
  });
  const body = await response.json();
  if (!response.ok) {
    const details = body.detail;
    throw new Error(`ElevenLabs HTTP ${response.status} (${details?.status ?? 'unknown'}): ${details?.message ?? body.message ?? ''}`);
  }
  const alignment = body.alignment;
  if (!body.audio_base64 || !alignment?.characters?.length) throw new Error('Thiếu audio hoặc mốc đọc.');
  const aligned = alignment.characters.join('');
  if (normalize(text) !== normalize(aligned)) throw new Error(`Mốc thoại lệch kịch bản tại ${cues[0].id}.`);
  const tokens = [...aligned.matchAll(/\S+/g)].map((match) => ({
    w: match[0], s: alignment.character_start_times_seconds[match.index],
    e: alignment.character_end_times_seconds[match.index + match[0].length - 1],
  }));
  if (tokens.some(({s,e}, i) => !Number.isFinite(s) || !Number.isFinite(e) || s > e || (i && s < tokens[i - 1].s))) {
    throw new Error(`Mốc từ không hợp lệ tại ${cues[0].id}.`);
  }
  let cursor = 0;
  const outputCues = cues.map((cue) => {
    const count = cue.text.split(/\s+/).length;
    const words = tokens.slice(cursor, cursor += count);
    const original = normalize(cue.text).split(' ');
    const expected = original.map((word) => retake ? word.replace(/[„“]/g, '') : word);
    if (words.map(({w}) => w).join(' ') !== expected.join(' ')) throw new Error(`Tách cue sai tại ${cue.id}.`);
    return { id: cue.id, text: cue.text, words: words.map((word, index) => ({ ...word, w: original[index] })) };
  });
  writeFileSync(`${basename}.mp3.tmp`, Buffer.from(body.audio_base64, 'base64'));
  writeFileSync(`${basename}.json.tmp`, JSON.stringify({ signature, voiceId: voice.voice_id, cues: outputCues }), 'utf8');
  renameSync(`${basename}.mp3.tmp`, `${basename}.mp3`);
  renameSync(`${basename}.json.tmp`, `${basename}.json`);
  console.log(`${cues[0].id}–${cues.at(-1).id} · ${tokens.length} từ · ${tokens.at(-1).e.toFixed(2)} s`);
}

