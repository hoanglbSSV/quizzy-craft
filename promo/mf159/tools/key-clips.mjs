// v3 — tách nền xanh lá (chroma key) cho clip nhân vật AI → MP4 "packed alpha" 30fps để ghép lên nền dựng bằng code:
//   nửa trên = màu (đã khử ám xanh), nửa dưới = mặt nạ alpha (xám). Trang ghép bằng shader WebGL (v3/clipgl.js).
//   (Không dùng WebM VP9 alpha: Chrome headless của renderer bỏ qua kênh alpha → nền thành mảng màu.)
//   • Clip nguồn: nhân vật trên nền xanh lá phẳng (~#1DBF3B), camera tĩnh. Đặt ở source/Mobifone Vid 2/v3-green/ (bảng CLIPS dưới).
//   • Quy trình ffmpeg: cắt vùng nhân vật (bỏ watermark ✦ góc phải) → chromakey (YUV) → khử ám xanh G' = min(G, max(R,B))
//     (giữ màu vàng áo shipper; despill mặc định làm vàng ngả cam) → xếp màu/alpha → đổi sang 30fps bằng cách lặp khung gốc → H.264.
//   • Giữ nguyên từng khung nguồn để động tác nhanh không in hai bóng lên mặt nạ alpha.
//   • GOP 6 khung, không B-frame: tua theo đồng hồ ảo nhanh, chính xác.
// Chạy từ gốc repo: node promo/mf159/tools/key-clips.mjs [id…]
// Kiểm tra 1 khung: node promo/mf159/tools/key-clips.mjs --check=shipper@4   → out/mf159-key/<id>_<t>.png (ghép lên xám + xanh)
import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'source', 'Mobifone Vid 2', 'v3-green');
const OUT = join(ROOT, 'promo', 'mf159', 'assets', 'clips-v3');
const TMP = join(ROOT, 'out', 'mf159-key');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// id → file nguồn, vùng cắt [x, y, w, h] trong khung 1920×1080 (chỉ giữ vùng có nhân vật), màu nền, ngưỡng key.
// Ghi lại vùng cắt vào app (CLIP_BOX) để đặt đúng chỗ.
const KEY = '0x1DBF3B';
export const CLIPS = {
  shipper: { file: 'Shipper kẹt xe.mp4', box: [0, 0, 1120, 1080] },
  hookShip: { file: 'Shot 1A.mp4', box: [420, 0, 1080, 1080] },
  hookShop: { file: 'Shot 1B.mp4', box: [440, 0, 1080, 1080] },
  hookStud: { file: 'Shot 1C.mp4', box: [100, 0, 1440, 1080] },
  shop: { file: 'Chủ shop xót tiền.mp4', box: [700, 0, 1220, 1080] },
  student: { file: 'Học sinh gián đoạn.mp4', box: [0, 0, 1480, 1080] },
  trio: { file: 'Hội tụ giải pháp.mp4', box: [0, 0, 1920, 1080] },
};

const keyOf = (src) => {
  const r = spawnSync(ffmpeg, ['-loglevel', 'error', '-ss', '1', '-i', src, '-frames:v', '1', '-vf', 'crop=40:40:20:20,scale=1:1:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  const b = r.stdout; return '0x' + [...b.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
};
const run = (args) => { const r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr); };
const chain = (c) => {
  const [x, y, w, h] = c.box;
  return [
    `crop=${w}:${h}:${x}:${y}`,
    'format=yuv444p',
    `chromakey=${c.key || KEY}:${c.sim ?? 0.13}:${c.blend ?? 0.05}`,
    'format=gbrap',
    "geq=r='r(X,Y)':g='min(g(X,Y),max(r(X,Y),b(X,Y)))':b='b(X,Y)':a='alpha(X,Y)'",
  ].join(',');
};

const argv = process.argv.slice(2);
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });

const check = argv.find((a) => a.startsWith('--check='));
if (check) {
  const [id, t] = check.slice(8).split('@');
  const c = CLIPS[id]; const src = join(SRC, c.file); c.key ||= keyOf(src);
  const k = join(TMP, `${id}_${t}.png`);
  run(['-ss', t, '-i', src, '-frames:v', '1', '-vf', chain(c), join(TMP, `${id}_${t}_alpha.png`)]);
  const [, , w, h] = c.box;
  run(['-f', 'lavfi', '-i', `color=c=0xEEF1F5:s=${w}x${h}`, '-f', 'lavfi', '-i', `color=c=0x0B3F8F:s=${w}x${h}`, '-i', join(TMP, `${id}_${t}_alpha.png`),
    '-filter_complex', '[0][2]overlay=format=auto[a];[1][2]overlay=format=auto[b];[a][b]hstack', '-frames:v', '1', k]);
  console.log('✔', k);
  process.exit(0);
}

const only = argv.filter((a) => !a.startsWith('--'));
for (const [id, c] of Object.entries(CLIPS)) {
  if (only.length && !only.includes(id)) continue;
  const src = join(SRC, c.file);
  if (!existsSync(src)) { console.error('✖ thiếu', src); process.exitCode = 1; continue; }
  c.key ||= keyOf(src);
  const out = join(OUT, `${id}.mp4`);
  const t0 = Date.now();
  const fc = `[0:v]${chain(c)},split[c][m];[m]alphaextract,format=rgb24[a];[c]format=rgb24[rgb];[rgb][a]vstack,fps=30,format=yuv420p[v]`;
  run(['-i', src, '-an', '-filter_complex', fc, '-map', '[v]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-g', '6', '-bf', '0', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-movflags', '+faststart', out]);
  console.log(`✔ clips-v3/${id}.mp4  ← ${c.file} key ${c.key}  (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}
