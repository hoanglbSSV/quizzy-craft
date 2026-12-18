#!/usr/bin/env node
// Bước cuối sau khi render: nối TRỰC TIẾP outro gốc của khách bằng ffmpeg xfade (fade 0.25 s) + trích ảnh kiểm tra.
//   node promo/thuan-chay/tools/finish.mjs [demo] [--in=out/thuan-chay/thuan-chay-demo_shorts.mp4] [--shots=2,9.8,14.5,18.2,20]
//   → out/thuan-chay/thuan-chay-<cut>_final.mp4 (+ check_<giây>s.jpg)
// Âm thanh lấy nguyên từ bản render: render.mjs đã trộn giọng + SFX + nhạc (ducking) trên toàn bộ độ dài kể cả đoạn outro,
// nhạc fade-out 0.6 s ở cuối – outro gốc không có tiếng nên không cần trộn thêm.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AUDIO } from '../script.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const argv = process.argv.slice(2), opt = {};
for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
const cut = argv.find((a) => !a.startsWith('--')) || 'demo';
const dataFile = join(ROOT, 'promo', 'thuan-chay', `thuan-chay-${cut}.js`);
const D = JSON.parse(readFileSync(dataFile, 'utf8').replace(/^[\s\S]*?window\.QUIZ_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
const input = resolve(ROOT, String(opt.in || `out/thuan-chay/thuan-chay-${cut}_shorts.mp4`));
const outro = join(ROOT, AUDIO.outro), output = join(dirname(input), `thuan-chay-${cut}_final.mp4`);
if (!existsSync(input)) { console.error(`✖ Chưa có bản render ${input}\n  Chạy: node tools/render.mjs --page=promo/thuan-chay/index.html --data=promo/thuan-chay/thuan-chay-${cut}.js --formats=shorts --fps=30 --out=out/thuan-chay --crf=16`); process.exit(1); }

const probe = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
const inDur = probe(input), outroDur = probe(outro);
if (Math.abs(inDur - D.total) > 0.1) console.warn(`  ! bản render dài ${inDur.toFixed(2)} s, dữ liệu ghi ${D.total.toFixed(2)} s – render lại sau khi sync?`);
const off = D.outroStart, x = D.xfade;
const v = `[0:v]trim=0:${(off + x).toFixed(3)},setpts=PTS-STARTPTS,fps=30,format=yuv420p[a];`
  + `[1:v]setpts=PTS-STARTPTS,scale=1080:1920,fps=30,format=yuv420p[o];`
  + `[a][o]xfade=transition=fade:duration=${x}:offset=${off.toFixed(3)}[v]`;
const total = off + outroDur;
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', input, '-i', outro, '-filter_complex', v, '-map', '[v]', '-map', '0:a?',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-r', '30', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  '-c:a', 'aac', '-b:a', '192k', '-t', total.toFixed(3), '-movflags', '+faststart', output], { encoding: 'utf8' });
if (r.status) { console.error(r.stderr); process.exit(1); }
console.log(`✔ ${output}\n  nội dung 0–${(off + x).toFixed(2)} s · xfade ${x} s tại ${off.toFixed(2)} s · outro gốc ${outroDur.toFixed(2)} s · tổng ${probe(output).toFixed(2)} s`);

if (opt.shots) for (const t of String(opt.shots).split(',').map(Number)) {
  const f = join(dirname(output), `check_${String(t).replace('.', '_')}s.jpg`);
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(t), '-i', output, '-frames:v', '1', '-q:v', '2', f]);
  console.log('  ảnh kiểm tra', f);
}
