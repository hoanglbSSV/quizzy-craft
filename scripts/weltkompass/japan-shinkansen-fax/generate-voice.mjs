import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('Thiếu ELEVENLABS_API_KEY. Chạy Node với --env-file=.env.');

const voice = 'hsyASs0GzCuKYziRiwxS';
const script = readFileSync(new URL('./voice-list.md', import.meta.url), 'utf8');
const text = script.match(/```text\r?\n([\s\S]+?)\r?\n```/)?.[1].replaceAll('\r\n', '\n');
if (!text) throw new Error('Không tìm thấy lời đọc.');

const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'content-type': 'application/json' },
  body: JSON.stringify({
    text,
    model_id: 'eleven_multilingual_v2',
    language_code: 'de',
    voice_settings: { stability: 0.53, similarity_boost: 0.77, style: 0.12, use_speaker_boost: true, speed: 0.96 },
  }),
  signal: AbortSignal.timeout(90_000),
});
const body = await response.json();
if (!response.ok) throw new Error(`ElevenLabs ${response.status}: ${body.detail?.status || 'lỗi tạo giọng'}`);

const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = body.alignment;
const aligned = characters.join('');
const normalize = (value) => value.replace(/\s+/g, ' ').trim();
if (!body.audio_base64 || normalize(aligned) !== normalize(text)) throw new Error('Mốc thoại khác kịch bản.');

const words = [...aligned.matchAll(/\S+/g)].map(({ 0: word, index }) => ({
  text: word,
  start: starts[index],
  end: ends[index + word.length - 1],
}));
const audioDir = new URL('../../../audio/documentary/japan-shinkansen-fax/', import.meta.url);
mkdirSync(audioDir, { recursive: true });
writeFileSync(new URL('voice.mp3', audioDir), Buffer.from(body.audio_base64, 'base64'));
writeFileSync(new URL('./words.json', import.meta.url), `${JSON.stringify(words, null, 2)}\n`);
console.log(`${words.length} từ, lời đọc kết thúc tại ${words.at(-1).end} s.`);
