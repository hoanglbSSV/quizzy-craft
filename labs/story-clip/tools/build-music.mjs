// Dựng nhạc nền video 3 từ bài gốc audio/u_z2x0wum3cm-minecraft-run-music-394978.mp3 (116s) bằng cắt + nối crossfade.
// Cấu trúc bài: 0–11s mở nhẹ · 11–55s groove · 56–77s đoạn lắng · 78–101s build · 102–113s full · 114–116s kết.
//  Ngang (162.2s): chạy thẳng 0→115.6 (lắng đúng lúc Enderman, build/full đúng lúc Dragon) → nhảy sang đoạn lắng 56→77 cho Herobrine
//                  → 87.4→116 (build, full đúng lúc phần kết, nhạc kết trùng cuối video).
//  Shorts (58s)  : groove 11→54, lắng 56→67 (Herobrine), full 102→108 (kết).
// Đổi độ dài timeline thì chỉnh SEGMENTS rồi chạy lại: node labs/story-clip/tools/build-music.mjs
import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'audio', 'u_z2x0wum3cm-minecraft-run-music-394978.mp3');
const XF = 1.5;   // giây crossfade
const JOBS = {
  'music-landscape.mp3': [[0, 115.6], [56, 77], [87.4, 116.1]],
  'music-shorts.mp3': [[11, 54], [56, 67], [102, 109]],
};
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
for (const [name, segs] of Object.entries(JOBS)) {
  const parts = segs.map(([a, b], i) => `[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,aresample=48000[s${i}]`);
  let last = 's0';
  const chain = [];
  for (let i = 1; i < segs.length; i++) { chain.push(`[${last}][s${i}]acrossfade=d=${XF}:c1=tri:c2=tri[x${i}]`); last = `x${i}`; }
  const out = join(ROOT, 'audio', 'video 3', name);
  const r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', [...parts, ...chain].join(';'), '-map', `[${last}]`, '-c:a', 'libmp3lame', '-q:a', '2', out], { encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
  const total = segs.reduce((n, [a, b]) => n + (b - a), 0) - XF * (segs.length - 1);
  console.log(`✔ audio/video 3/${name}  (${total.toFixed(1)}s)`);
}
