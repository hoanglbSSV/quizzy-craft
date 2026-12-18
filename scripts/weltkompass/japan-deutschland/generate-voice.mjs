import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error('Thiếu ELEVENLABS_API_KEY. Chạy Node với --env-file=.env.');

const script = readFileSync(new URL('./voice-list.md', import.meta.url), 'utf8');
const text = script.match(/```text\r?\n([\s\S]+?)\r?\n```/)?.[1].replaceAll('\r\n', '\n');
if (!text) throw new Error('Không tìm thấy phần lời đọc trong voice-list.md.');

const voiceId = '4LGl9vcIlBA26XGSPOpo';
const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`, {
  method: 'POST',
  headers: { 'xi-api-key': key, 'content-type': 'application/json' },
  body: JSON.stringify({
    text,
    model_id: 'eleven_multilingual_v2',
    voice_settings: { stability: 0.52, similarity_boost: 0.78, style: 0.14, use_speaker_boost: true, speed: 0.97 },
  }),
  signal: AbortSignal.timeout(60_000),
});
const body = await response.json();
if (!response.ok) throw new Error(`ElevenLabs ${response.status}: ${body.detail?.status || 'lỗi tạo giọng'}`);

const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = body.alignment;
const alignedText = characters.join('');
if (!body.audio_base64 || alignedText.replace(/\s+/g, ' ').trim() !== text.replace(/\s+/g, ' ').trim()) {
  throw new Error('Căn thoại trả về khác kịch bản.');
}
const words = [...alignedText.matchAll(/\S+/g)].map(({ 0: word, index }) => ({
  text: word,
  start: starts[index],
  end: ends[index + word.length - 1],
}));
const audioDir = new URL('../../../audio/documentary/japan-deutschland/', import.meta.url);
mkdirSync(audioDir, { recursive: true });
writeFileSync(new URL('voice.mp3', audioDir), Buffer.from(body.audio_base64, 'base64'));
writeFileSync(new URL('./words.json', import.meta.url), `${JSON.stringify(words, null, 2)}\n`);
console.log(`${words.length} từ, lời đọc kết thúc tại ${words.at(-1).end} s.`);
