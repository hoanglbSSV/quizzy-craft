// Chuẩn bị ảnh cho thiệp mời: cắt sát, làm mềm mép bị cắt thẳng, tạo hạt giấy.
// Nguồn gốc KHÔNG bị sửa: đọc source/Wedding Invitation/1..6.png → ghi labs/invite/assets/*.png
// Chạy: node labs/invite/tools/prepare-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = path.join(ROOT, 'source', 'Wedding Invitation');
const OUT = path.join(ROOT, 'labs', 'invite', 'assets');
fs.mkdirSync(OUT, { recursive: true });

const read = (n) => PNG.sync.read(fs.readFileSync(path.join(SRC, n)));
const write = (png, n) => { fs.writeFileSync(path.join(OUT, n), PNG.sync.write(png)); console.log('  ✔', n, `${png.width}×${png.height}`); };
const smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

function crop(src, x0, y0, w, h) {
  const o = new PNG({ width: w, height: h });
  PNG.bitblt(src, o, x0, y0, w, h, 0, 0);
  return o;
}
function alphaBBox(p, thr = 8) {
  let x0 = p.width, y0 = p.height, x1 = -1, y1 = -1;
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) {
    if (p.data[(y * p.width + x) * 4 + 3] > thr) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  return { x0, y0, x1, y1 };
}
function trim(p, pad = 12) {
  const b = alphaBBox(p);
  const x0 = Math.max(0, b.x0 - pad), y0 = Math.max(0, b.y0 - pad);
  const x1 = Math.min(p.width - 1, b.x1 + pad), y1 = Math.min(p.height - 1, b.y1 + pad);
  return crop(p, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
}
function fadeEdges(p, { left = 0, right = 0, bottom = 0, top = 0 }) {
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) {
    let k = 1;
    if (left) k *= smooth(x / left);
    if (right) k *= smooth((p.width - 1 - x) / right);
    if (bottom) k *= smooth((p.height - 1 - y) / bottom);
    if (top) k *= smooth(y / top);
    const i = (y * p.width + x) * 4 + 3;
    p.data[i] = Math.round(p.data[i] * k);
  }
  return p;
}

// 1) cặp đôi, 5) phong thư: cắt sát phần có hình
write(trim(read('1.png')), 'couple.png');
write(trim(read('5.png')), 'envelope.png');

// 6) vọng đình hồng: ảnh gốc bị cắt thẳng ở x=90 và x=990 (cây hai bên) và mép dưới → bỏ phần trống, làm mềm 3 mép đó (mép hai bên 230px để không thấy đường cắt dọc)
{
  const s = read('6.png');
  const g = crop(s, 90, 1154, 900, 766);
  write(fadeEdges(g, { left: 230, right: 230, bottom: 90 }), 'gazebo.png');
}
// 3) khu lễ cưới: bỏ phần trống phía trên (mép trái/phải/dưới tràn ra ngoài khung nên giữ nguyên)
write(crop(read('3.png'), 0, 1096, 1080, 824), 'venue.png');

// 2) cánh cửa: ảnh gốc rộng 900px (x 90..989) → giữ nguyên phần có hình, app.js phóng 1.2× để phủ 1080
write(crop(read('2.png'), 90, 0, 900, 1920), 'doors.png');

// 4) phong cảnh hồ núi: dùng nguyên bản
fs.copyFileSync(path.join(SRC, '4.png'), path.join(OUT, 'lake.png')); console.log('  ✔ lake.png 1080×1920');

// Hạt giấy 256×256 (xám trung tính ~128, ghép kiểu overlay), giá trị xác định theo seed
{
  const N = 256; const g = new PNG({ width: N, height: N });
  let s = 20261128;
  const rnd = () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let a = new Float32Array(N * N); for (let i = 0; i < a.length; i++) a[i] = rnd() - 0.5;
  const blur = (src) => { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t += src[((y + dy + N) % N) * N + ((x + dx + N) % N)]; o[y * N + x] = t / 9; } return o; };
  const b = blur(a);
  for (let i = 0; i < N * N; i++) { const v = Math.round(128 + (a[i] * 0.55 + b[i] * 1.6) * 150); g.data[i * 4] = g.data[i * 4 + 1] = g.data[i * 4 + 2] = Math.max(0, Math.min(255, v)); g.data[i * 4 + 3] = 255; }
  write(g, 'grain.png');
}
console.log('Xong.');
