#!/usr/bin/env node
// Voice demo tiếng Việt (nữ, nhẹ nhàng) bằng ElevenLabs – CHỈ dùng khi khách chưa gửi voice thật.
//   node promo/thuan-chay/tools/voice.mjs [demo] [--model=eleven_flash_v2_5] [--voice=<voice_id>] [--force]
//   → promo/thuan-chay/audio/vo-<cut>.mp3   (cache theo nội dung: chạy lại không tốn credit nếu lời không đổi)
// Có voice thật của khách: bỏ qua bước này, chạy  node promo/thuan-chay/tools/sync.mjs demo --voice=<file>
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CUTS } from '../script.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const argv = process.argv.slice(2), opt = {};
for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
const cut = argv.find((a) => !a.startsWith('--')) || 'demo';
if (!CUTS[cut]) { console.error(`✖ Không có bản "${cut}" trong script.js`); process.exit(1); }

const VOICE_ID = String(opt.voice || 'WFDoCi084FlAxSbpBEfC');           // "Saigon Lily" – nữ miền Nam, ấm áp tự nhiên, hợp Thuần Chay.vn
const MODEL = String(opt.model || 'eleven_v3');                          // eleven_v3 đọc tiếng Việt tự nhiên, chuẩn dấu & phát âm được "curcumin"
const settings = MODEL === 'eleven_v3'
  ? { stability: 0.5 }
  : { stability: 0.55, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 };
const text = CUTS[cut].map((c) => c.say).join(' ').replace(/\s+/g, ' ').trim();

const key = process.env.ELEVENLABS_API_KEY || readFileSync(join(ROOT, '.env'), 'utf8').match(/^\s*ELEVENLABS_API_KEY\s*=\s*"?([^\s"]+)/m)?.[1];
if (!key) { console.error('✖ Thiếu ELEVENLABS_API_KEY trong .env'); process.exit(1); }

const cacheDir = join(ROOT, 'out', 'thuan-chay', 'voice-cache'), outDir = join(ROOT, 'promo', 'thuan-chay', 'audio');
mkdirSync(cacheDir, { recursive: true }); mkdirSync(outDir, { recursive: true });
const hash = createHash('sha256').update(JSON.stringify([VOICE_ID, MODEL, settings, text])).digest('hex').slice(0, 10);
const cached = join(cacheDir, `${cut}-${hash}.mp3`), out = join(outDir, `vo-${cut}.mp3`);

if (!existsSync(cached) || opt.force) {
  console.log(`TTS ${text.length} ký tự · ${MODEL} · voice ${VOICE_ID}`);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: MODEL, language_code: 'vi', voice_settings: settings }),
  });
  if (!r.ok) { console.error(`✖ ElevenLabs ${r.status}: ${(await r.text()).slice(0, 400)}`); process.exit(1); }
  writeFileSync(cached, Buffer.from(await r.arrayBuffer()));
}
copyFileSync(cached, out);
writeFileSync(join(outDir, `vo-${cut}.json`), JSON.stringify({ source: 'ai-demo', voice: VOICE_ID, model: MODEL, settings, text }, null, 1));
console.log('✔', out, '\n→ tiếp: node promo/thuan-chay/tools/sync.mjs', cut);
