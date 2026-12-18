import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const defaults = JSON.parse(readFileSync(new URL('../voice.json', import.meta.url), 'utf8'));

export async function generateVoice(episodeId) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error('Thiếu ELEVENLABS_API_KEY. Chạy Node với --env-file=.env.');
  const voice = process.env.WELTKOMPASS_VOICE_ID?.trim() || defaults.voice_id;
  const episode = new URL(`../${episodeId}/`, import.meta.url);
  const script = readFileSync(new URL('voice-list.md', episode), 'utf8');
  const text = script.match(/```text\r?\n([\s\S]+?)\r?\n```/)?.[1].replaceAll('\r\n', '\n');
  if (!text) throw new Error('Không tìm thấy lời đọc trong voice-list.md.');

  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}/with-timestamps?output_format=mp3_44100_128`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      text, model_id: defaults.model_id, language_code: defaults.language_code, voice_settings: defaults.voice_settings,
    }),
    signal: AbortSignal.timeout(90_000),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(`ElevenLabs ${response.status}: ${body.detail?.status || 'lỗi tạo giọng'}`);

  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = body.alignment ?? {};
  const aligned = characters?.join('');
  const normalize = (value) => value.replace(/\s+/g, ' ').trim();
  if (!body.audio_base64 || !aligned || normalize(aligned) !== normalize(text)) throw new Error('Mốc thoại khác kịch bản.');
  const words = [...aligned.matchAll(/\S+/g)].map(({ 0: word, index }) => ({
    text: word, start: starts[index], end: ends[index + word.length - 1],
  }));
  if (words.some(({ start, end }, i) => !Number.isFinite(start) || !Number.isFinite(end) || end <= start || start < (words[i - 1]?.start ?? 0))) {
    throw new Error('Mốc từng từ của ElevenLabs không hợp lệ.');
  }
  const audio = new URL(`../../../audio/documentary/${episodeId}/`, import.meta.url);
  mkdirSync(audio, { recursive: true });
  writeFileSync(new URL('voice.mp3', audio), Buffer.from(body.audio_base64, 'base64'));
  writeFileSync(new URL('words.json', episode), `${JSON.stringify(words, null, 2)}\n`);
  console.log(`${episodeId} · ${voice} · ${words.length} từ · lời đọc kết thúc ${words.at(-1).end}s`);
}
