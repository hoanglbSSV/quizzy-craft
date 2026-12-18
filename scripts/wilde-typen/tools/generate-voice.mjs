// Tạo VO ElevenLabs cho một tập Wilde Typen từ voice-list.md (mỗi khối "### cNN" + khối ``` là lời của cue đó).
//   node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs <slug> [c03 c05 ...] [--force] [--fallback]
// Giọng + thông số: scripts/wilde-typen/voice.json (mặc định Joerg; thêm --fallback hoặc tự chuyển sang George premade khi gặp 402 paid_plan_required).
// Bản thô cache ở out/wilde-typen/<slug>/tts/ (theo hash lời + thông số). Bản dùng: audio/wilde-typen/<slug>/cNN.mp3
// (cắt lặng hai đầu, lọc rền, chuẩn hoá loudness, mono 44.1 kHz).
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--') && !/^c\d+$/.test(a));
const only = args.filter((a) => /^c\d+$/.test(a));
const force = args.includes('--force');
const wantFallback = args.includes('--fallback');
if (!slug) { console.log('Dùng: node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs <slug> [c01 ...] [--force] [--fallback]'); process.exit(1); }
const key = process.env.ELEVENLABS_API_KEY;
if (!key) { console.error('Thiếu ELEVENLABS_API_KEY – chạy Node với --env-file=.env'); process.exit(1); }

const cfg = JSON.parse(readFileSync('scripts/wilde-typen/voice.json', 'utf8'));
let V = (wantFallback && cfg.fallback) ? cfg.fallback : cfg;
const md = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const cues = [...md.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)].map(([, id, text]) => ({ id, text: text.trim() }));
if (!cues.length) { console.error('Không thấy khối "### cNN" + ``` trong voice-list.md'); process.exit(1); }
const todo = cues.filter((c) => !only.length || only.includes(c.id));

const cache = `out/wilde-typen/${slug}/tts`, outDir = `audio/wilde-typen/${slug}`;
mkdirSync(cache, { recursive: true }); mkdirSync(outDir, { recursive: true });
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg', ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const dur = (f) => Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));

let total = 0;
for (const c of todo) {
  const i = cues.indexOf(c);
  const makeBody = (voice) => ({
    text: c.text, model_id: voice.modelId, language_code: voice.languageCode, voice_settings: voice.voiceSettings,
    previous_text: cues[i - 1]?.text, next_text: cues[i + 1]?.text,
  });
  let body = makeBody(V);
  let hash = createHash('sha256').update(JSON.stringify([V.voiceId, body])).digest('hex').slice(0, 10);
  let raw = `${cache}/${c.id}-${hash}.mp3`;
  if (!existsSync(raw) || force) {
    let r = await call(V.voiceId, body);
    if (r.status === 402 && /paid_plan_required/i.test(r.err) && cfg.fallback && V.voiceId !== cfg.fallback.voiceId) {
      console.warn(`⚠ Giọng chính trả 402 (hết gói trả phí ElevenLabs) → tự chuyển sang giọng dự phòng ${cfg.fallback.name}`);
      V = cfg.fallback;
      body = makeBody(V);
      hash = createHash('sha256').update(JSON.stringify([V.voiceId, body])).digest('hex').slice(0, 10);
      raw = `${cache}/${c.id}-${hash}.mp3`;
      r = existsSync(raw) && !force ? { ok: true, cached: true } : await call(V.voiceId, body);
    }
    if (r.status === 400 && /previous_text|next_text/i.test(r.err)) { delete body.previous_text; delete body.next_text; r = await call(V.voiceId, body); }
    if (!r.ok) { console.error(`✖ ${c.id}: ${r.status} ${r.err}`); process.exitCode = 1; continue; }
    if (!r.cached) { writeFileSync(`${raw}.part`, r.buf); renameSync(`${raw}.part`, raw); }
  }
  const out = `${outDir}/${c.id}.mp3`;
  encode(raw, out, V.loudness);
  const d = dur(out); total += d;
  console.log(`${out} · ${d.toFixed(2)} s · ${c.text.split(/\s+/).length} từ`);
}
if (!only.length) console.log(`Tổng ${total.toFixed(1)} s (${cues.length} cue) · giọng ${V.name} · ${V.modelId} · speed ${V.voiceSettings.speed} · stability ${V.voiceSettings.stability} · style ${V.voiceSettings.style}`);

async function call(voiceId, body) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  return r.ok ? { ok: true, buf: Buffer.from(await r.arrayBuffer()) } : { ok: false, status: r.status, err: (await r.text()).slice(0, 300) };
}

function encode(raw, out, loudness = -16) {
  const d = dur(raw);
  const { stderr } = spawnSync(ffmpeg, ['-hide_banner', '-i', raw, '-af', 'silencedetect=n=-45dB:d=0.08', '-f', 'null', '-'], { encoding: 'utf8' });
  const starts = [...stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const from = starts[0] < 0.05 && ends[0] ? Math.max(0, ends[0] - 0.03) : 0;
  const trailing = starts.length > ends.length ? starts.at(-1) : d;
  const to = Math.min(d, trailing + 0.08);
  const af = `atrim=start=${from}:end=${to},asetpts=PTS-STARTPTS,highpass=f=70,loudnorm=I=${loudness}:TP=-1.5:LRA=7,afade=t=in:d=0.01`;
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', af, '-ar', '44100', '-ac', '1', '-b:a', '160k', out]);
}
