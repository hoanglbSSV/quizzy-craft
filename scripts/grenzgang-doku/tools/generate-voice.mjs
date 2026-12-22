// Tạo VO ElevenLabs cho 1 tập Grenzgang Doku từ voice-list.md (khối "### vNN" + ```).
//   node --env-file=.env scripts/grenzgang-doku/tools/generate-voice.mjs <slug> [v01 ...] [--force] [--fallback]
// Giọng + thông số: scripts/grenzgang-doku/voice.json
// - Model: eleven_turbo_v2_5 / eleven_flash_v2_5 (~0.5 credit/ký tự)
// - Preset: stability 0.40 | style 0.20 | speed 1.05
// - Tự chuyển sang giọng dự phòng (George premade) nếu 402 paid_plan_required.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--') && !/^v\d+$/.test(a));
const only = args.filter((a) => /^v\d+$/.test(a));
const force = args.includes('--force');
const wantFallback = args.includes('--fallback');

if (!slug) {
  console.log('Dùng: node --env-file=.env scripts/grenzgang-doku/tools/generate-voice.mjs <slug> [v01 ...] [--force] [--fallback]');
  process.exit(1);
}
const key = process.env.ELEVENLABS_API_KEY;
if (!key) {
  console.error('Thiếu ELEVENLABS_API_KEY – chạy Node với --env-file=.env');
  process.exit(1);
}

const epPath = `scripts/grenzgang-doku/${slug}/episode.json`;
const epCfg = existsSync(epPath) ? JSON.parse(readFileSync(epPath, 'utf8')) : {};
const voiceCfgPath = epCfg.voiceConfig || 'scripts/grenzgang-doku/voice.json';
const rawCfg = JSON.parse(readFileSync(voiceCfgPath, 'utf8'));
const ov = epCfg.voiceOverride || {};
const mergeVoice = (base) => ({
  ...base,
  ...ov,
  voiceSettings: { ...(base.voiceSettings || {}), ...(ov.voiceSettings || {}) },
});
const cfg = {
  ...mergeVoice(rawCfg),
  fallback: rawCfg.fallback ? mergeVoice(rawCfg.fallback) : undefined,
};
let V = (wantFallback && cfg.fallback) ? cfg.fallback : cfg;
const md = readFileSync(`scripts/grenzgang-doku/${slug}/voice-list.md`, 'utf8');
const cues = [...md.matchAll(/^### (v\d+)[^\n]*\n[\s\S]*?```\r?\n([\s\S]*?)\r?\n```/gm)]
  .map(([, id, text]) => ({ id, text: text.trim() }));
if (!cues.length) {
  console.error('Không thấy khối "### vNN" + ``` trong voice-list.md');
  process.exit(1);
}
const todo = cues.filter((c) => !only.length || only.includes(c.id));

const cache = `out/grenzgang-doku/${slug}/tts`;
const outDir = `audio/grenzgang-doku/${slug}`;
mkdirSync(cache, { recursive: true });
mkdirSync(outDir, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const dur = (f) => Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

let total = 0;
let totalChars = 0;

for (const c of todo) {
  totalChars += c.text.length;
  const makeBody = (voice, modelId = voice.modelId) => {
    const body = {
      text: c.text,
      model_id: modelId,
      voice_settings: { ...voice.voiceSettings },
    };
    // eleven_multilingual_v2 không nhận language_code trong ElevenLabs API
    if (voice.languageCode && !/multilingual_v2/i.test(modelId)) {
      body.language_code = voice.languageCode;
    }
    return body;
  };

  let modelId = V.modelId;
  let body = makeBody(V, modelId);
  let hash = createHash('sha256').update(JSON.stringify([V.voiceId, body])).digest('hex').slice(0, 10);
  let raw = `${cache}/${c.id}-${hash}.mp3`;

  if (!existsSync(raw) || force) {
    let r = await call(V.voiceId, body);
    // Nếu 402 paid_plan_required -> tự động chuyển giọng dự phòng premade
    if (r.status === 402 && /paid_plan_required/i.test(r.err) && cfg.fallback && V.voiceId !== cfg.fallback.voiceId) {
      console.warn(`⚠ Giọng chính trả 402 (hết gói trả phí ElevenLabs) → tự chuyển sang giọng dự phòng ${cfg.fallback.name}`);
      V = cfg.fallback;
      modelId = V.modelId;
      body = makeBody(V, modelId);
      hash = createHash('sha256').update(JSON.stringify([V.voiceId, body])).digest('hex').slice(0, 10);
      raw = `${cache}/${c.id}-${hash}.mp3`;
      r = existsSync(raw) && !force ? { ok: true, cached: true } : await call(V.voiceId, body);
    }
    // Nếu model turbo không hỗ trợ style hoặc lỗi model -> thử fallbackModelId (eleven_flash_v2_5)
    if (!r.ok && r.status === 400 && V.fallbackModelId && modelId !== V.fallbackModelId) {
      console.warn(`⚠ ${modelId} trả 400 (${r.err}) → thử ${V.fallbackModelId}`);
      modelId = V.fallbackModelId;
      body = makeBody(V, modelId);
      hash = createHash('sha256').update(JSON.stringify([V.voiceId, body])).digest('hex').slice(0, 10);
      raw = `${cache}/${c.id}-${hash}.mp3`;
      r = await call(V.voiceId, body);
    }
    if (!r.ok) {
      console.error(`✖ ${c.id}: ${r.status} ${r.err}`);
      process.exitCode = 1;
      continue;
    }
    if (!r.cached) {
      writeFileSync(`${raw}.part`, r.buf);
      renameSync(`${raw}.part`, raw);
    }
  }

  const out = `${outDir}/${c.id}.mp3`;
  encode(raw, out, V.loudness);
  const d = dur(out);
  total += d;
  console.log(`✔ ${out} · ${d.toFixed(2)}s · ${c.text.split(/\s+/).length} từ (${c.text.length} ký tự)`);
}

if (!only.length) {
  console.log(`Tổng VO: ${total.toFixed(2)}s (${cues.length} đoạn, ${totalChars} ký tự ≈ ~${Math.round(totalChars * 0.5)} credits) · giọng ${V.name} · ${V.modelId}`);
}

async function call(voiceId, body) {
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return r.ok
    ? { ok: true, buf: Buffer.from(await r.arrayBuffer()) }
    : { ok: false, status: r.status, err: (await r.text()).slice(0, 350) };
}

function encode(raw, out, loudness = -14) {
  const d = dur(raw);
  const { stderr } = spawnSync(ffmpeg, ['-hide_banner', '-i', raw, '-af', 'silencedetect=n=-45dB:d=0.08', '-f', 'null', '-'], { encoding: 'utf8' });
  const starts = [...stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const ends = [...stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  const from = starts[0] < 0.05 && ends[0] ? Math.max(0, ends[0] - 0.02) : 0;
  const trailing = starts.length > ends.length ? starts.at(-1) : d;
  const to = Math.min(d, trailing + 0.06);
  // Lọc rền dưới 75Hz, ấm nhẹ giọng kể tài liệu, chuẩn hoá loudness -14 LUFS, đỉnh -1.5 dBTP
  const af = [
    `atrim=start=${from}:end=${to}`,
    'asetpts=PTS-STARTPTS',
    'highpass=f=75',
    'equalizer=f=180:width_type=o:width=1.2:g=1.5',
    'equalizer=f=3200:width_type=o:width=1.5:g=1.2',
    `loudnorm=I=${loudness}:TP=-1.5:LRA=7`,
    'afade=t=in:d=0.01',
  ].join(',');
  execFileSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-i', raw,
    '-af', af,
    '-ar', '48000', '-ac', '1', '-b:a', '192k',
    out,
  ]);
}
