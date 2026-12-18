#!/usr/bin/env node
// Chuẩn hoá footage cho trang render: cắt điểm vào, crop 9:16, 1080×1920 30fps, CHỈNH MÀU NHẸ (brief mục 4), H.264 GOP ngắn để tua từng khung nhanh.
//   node promo/thuan-chay/tools/prep.mjs [--force]
//   → promo/thuan-chay/assets/clips/<cảnh>.mp4, assets/cta-bg.jpg, assets/outro.mp4 (bản gốc, không chỉnh), assets/logo.png
// Clip iPhone HEVC/MOV của khách cũng đi qua bước này (Chromium headless không giải mã HEVC).
import { existsSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLIPS, STILLS, AUDIO } from '../script.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const A = join(ROOT, 'promo', 'thuan-chay', 'assets');
const force = process.argv.includes('--force');
const GRADE = 'eq=brightness=0.03:contrast=1.04:saturation=1.08';     // khoá theo brief: sáng, trong, đều màu
const LEN = 7;                                                        // đủ dài cho cảnh dài nhất; trang tự kẹp nếu cảnh ngắn hơn
mkdirSync(join(A, 'clips'), { recursive: true });

const stale = (out, src) => force || !existsSync(out) || statSync(out).mtimeMs < statSync(src).mtimeMs || statSync(out).mtimeMs < statSync(fileURLToPath(import.meta.url)).mtimeMs;
const ff = (args) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...args], { encoding: 'utf8' }); if (r.status) { console.error(r.stderr); process.exit(1); } };
const cover = (x = 0.5) => `crop='min(iw,ih*9/16)':'min(ih,iw*16/9)':'(iw-min(iw,ih*9/16))*${x}':'(ih-min(ih,iw*16/9))/2',scale=1080:1920:flags=lanczos`;

for (const [id, c] of Object.entries(CLIPS)) {
  const src = join(ROOT, c.src), out = join(A, 'clips', `${id}.mp4`);
  if (!existsSync(src)) { console.error(`✖ thiếu ${c.src}`); process.exit(1); }
  if (!stale(out, src)) { console.log('= ', id); continue; }
  const sp = c.speed && c.speed !== 1 ? `,setpts=PTS/${c.speed}` : '';
  ff(['-ss', String(c.in || 0), '-i', src, '-t', String(LEN * (c.speed || 1)), '-an',
    '-vf', `${cover(c.x)},${GRADE}${sp},fps=30,format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-g', '15', '-keyint_min', '15', '-sc_threshold', '0',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', out]);
  console.log('✔ ', id, '←', c.src);
}

const bg = STILLS.ctaBg, bgOut = join(A, 'cta-bg.jpg');
if (stale(bgOut, join(ROOT, bg.src))) {
  ff(['-i', join(ROOT, bg.src), '-vf', `scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,${GRADE},gblur=sigma=${bg.blur}`, '-q:v', '3', bgOut]);
  console.log('✔  cta-bg ←', bg.src);
}

// Outro gốc của khách: chép nguyên (không chỉnh màu) – trang dùng để xem trước, finish.mjs ghép bản gốc bằng ffmpeg xfade.
const outro = join(ROOT, AUDIO.outro), outroOut = join(A, 'outro.mp4');
if (stale(outroOut, outro)) { copyFileSync(outro, outroOut); console.log('✔  outro ←', AUDIO.outro); }

// Logo chính thức (PNG nền trong, thuanchay.vn): cắt sát và thu về 2× kích thước hiển thị (170 px)
const logo = join(ROOT, 'source', 'thuan-chay', 'web', 'logo-thuan-chay.png'), logoOut = join(A, 'logo.png');
if (existsSync(logo) && stale(logoOut, logo)) {
  ff(['-i', logo, '-vf', 'crop=1290:760:150:5,scale=340:-1:flags=lanczos', logoOut]);
  console.log('✔  logo');
}
