import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../../../../', import.meta.url));
const epDir = join(repo, 'scripts/subsurface/kola-superdeep');
const scriptText = readFileSync(join(epDir, 'script.md'), 'utf8');
const cuesAll = [...scriptText.matchAll(/^### (v\d{3})\r?\n([^\r\n]+)/gm)].map((m) => ({
  id: m[1],
  text: m[2].trim(),
}));
if (cuesAll.length !== 33) throw new Error(`Expected 33 cues, found ${cuesAll.length}.`);

const voiceCfg = JSON.parse(readFileSync(join(repo, 'scripts/subsurface/voice.json'), 'utf8'));
const retakeId = process.argv.find((arg) => arg.startsWith('--retake='))?.slice('--retake='.length);
const useFallbackFlag = process.argv.includes('--fallback');
const output = join(repo, 'out/documentary/kola-superdeep/elevenlabs', retakeId ? 'retakes' : '');
// Cold Open (1-5), Ch1 Mohole (6-10), Ch1 Kola (11-14), Ch2a (15-19), Ch2b (20-23), Ch3 KTB (24-28), Ch4 (29-33)
const chapterStarts = [1, 6, 11, 15, 20, 24, 29, 34];
const normalize = (v) => v.replace(/\s+/g, ' ').trim();
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('Missing ELEVENLABS_API_KEY. Run with: node --env-file=.env ...');
mkdirSync(output, { recursive: true });

let activeVoice = useFallbackFlag && voiceCfg.fallback ? voiceCfg.fallback : voiceCfg;

const retake = cuesAll.find((c) => c.id === retakeId);
if (retakeId && !retake) throw new Error(`Cue ${retakeId} not found.`);
const groups = retake
  ? [[retake]]
  : chapterStarts.slice(0, -1).map((start, idx) => cuesAll.slice(start - 1, chapterStarts[idx + 1] - 1));

async function requestTTS(v, text) {
  const payload = {
    text,
    model_id: v.model_id,
    language_code: v.language_code,
    voice_settings: v.voice_settings,
  };
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(v.voice_id)}/with-timestamps?output_format=mp3_44100_128`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'xi-key': key, 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(180_000),
  });
  const body = await response.json();
  return { ok: response.ok, status: response.status, body, payload };
}

for (const cues of groups) {
  const text = cues.map((c) => c.text).join('\n\n');
  const buildSig = (v) =>
    createHash('sha256')
      .update(JSON.stringify([v.voice_id, { text, model_id: v.model_id, language_code: v.language_code, voice_settings: v.voice_settings }]))
      .digest('hex');

  const basename = join(output, `${cues[0].id}-${cues.at(-1).id}`);
  if (existsSync(`${basename}.json`)) {
    const saved = JSON.parse(readFileSync(`${basename}.json`, 'utf8'));
    if (saved.signature === buildSig(activeVoice) && existsSync(`${basename}.mp3`)) {
      console.log(`${cues[0].id}–${cues.at(-1).id} · cached (${activeVoice.name})`);
      continue;
    }
  }

  let res = await requestTTS(activeVoice, text);
  if (!res.ok && res.status === 402 && voiceCfg.fallback && activeVoice.voice_id !== voiceCfg.fallback.voice_id) {
    console.warn(`Voice ${activeVoice.name} returned 402; switching to fallback ${voiceCfg.fallback.name}`);
    activeVoice = voiceCfg.fallback;
    res = await requestTTS(activeVoice, text);
  }
  if (!res.ok) {
    const details = res.body?.detail;
    throw new Error(`ElevenLabs HTTP ${res.status} (${details?.status ?? 'unknown'}): ${details?.message ?? res.body?.message ?? ''}`);
  }

  const body = res.body;
  const alignment = body.alignment;
  if (!body.audio_base64 || !alignment?.characters?.length) throw new Error('Missing audio or alignment timestamps.');
  const aligned = alignment.characters.join('');
  if (normalize(text) !== normalize(aligned)) throw new Error(`Alignment mismatch at ${cues[0].id}.`);
  const tokens = [...aligned.matchAll(/\S+/g)].map((match) => ({
    w: match[0],
    s: alignment.character_start_times_seconds[match.index],
    e: alignment.character_end_times_seconds[match.index + match[0].length - 1],
  }));
  if (tokens.some(({ s, e }, i) => !Number.isFinite(s) || !Number.isFinite(e) || s > e || (i && s < tokens[i - 1].s))) {
    throw new Error(`Invalid word timestamps at ${cues[0].id}.`);
  }
  let cursor = 0;
  const outputCues = cues.map((cue) => {
    const original = normalize(cue.text).split(' ');
    const words = tokens.slice(cursor, (cursor += original.length));
    if (words.map(({ w }) => w).join(' ') !== original.join(' ')) {
      throw new Error(`Cue split mismatch at ${cue.id}.`);
    }
    return { id: cue.id, text: cue.text, words };
  });
  const signature = buildSig(activeVoice);
  writeFileSync(`${basename}.mp3.tmp`, Buffer.from(body.audio_base64, 'base64'));
  writeFileSync(`${basename}.json.tmp`, JSON.stringify({ signature, voiceId: activeVoice.voice_id, voiceName: activeVoice.name, cues: outputCues }), 'utf8');
  renameSync(`${basename}.mp3.tmp`, `${basename}.mp3`);
  renameSync(`${basename}.json.tmp`, `${basename}.json`);
  console.log(`${cues[0].id}–${cues.at(-1).id} · ${tokens.length} words · ${tokens.at(-1).e.toFixed(2)}s (${activeVoice.name})`);
}
