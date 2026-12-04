// Tách ảnh đồng hồ huyết áp (nền trắng, chữ đen/đỏ) thành layer PNG trong suốt:
//  - NEEDLE (kim + chốt, quay quanh chốt) - lấp cả chữ trắng trong kim
//  - các mảng liền nhau còn lại (mỗi chữ / vạch / số = 1 layer), phân nhóm theo vị trí
// Chạy: node labs/kinetic/bp-segment.mjs  -> labs/kinetic/out/bp/layers/*.png, labs/kinetic/assets/bp-layers-data.js, labs/kinetic/out/bp/groups.png
import fs from 'node:fs'; import { PNG } from 'pngjs';
const SRC = 'labs/kinetic/ref/bp-gauge.png', OUT = 'labs/kinetic/out/bp/layers';
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const img = PNG.sync.read(fs.readFileSync(SRC)), W = img.width, H = img.height, d = img.data;
const px = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
const HUB = [1308, 1030], TIP = [1782, 523];                  // toạ độ ảnh gốc (đo từ ảnh)
const ax = [TIP[0] - HUB[0], TIP[1] - HUB[1]], L = Math.hypot(...ax), u = ax.map(v => v / L), nrm = [-u[1], u[0]];
const removed = new Uint8Array(W * H);                        // pixel thuộc kim -> xoá khỏi ảnh nền

// ---- 1. KIM: với mỗi lát cắt dọc trục, lấy mép đỏ trái/phải rồi lấp giữa (kể cả chữ trắng) ----
const isRed = (r, g, b) => r > 170 && g < 130 && b < 130;
const lo = [], hi = [];
for (let s = 40; s <= L + 25; s++) {
  let mn = 1e9, mx = -1e9;
  for (let p = -48; p <= 48; p += 0.5) {
    const x = Math.round(HUB[0] + u[0] * s + nrm[0] * p), y = Math.round(HUB[1] + u[1] * s + nrm[1] * p), i = y * W + x;
    if (isRed(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])) { if (p < mn) mn = p; if (p > mx) mx = p; }
  }
  lo[s] = mn; hi[s] = mx;
}
// làm trơn mép (trung vị cửa sổ 15) để chữ trắng sát mép không làm lõm
const med = (a, s, k) => { const v = []; for (let j = s - k; j <= s + k; j++) if (a[j] != null && Math.abs(a[j]) < 1e8) v.push(a[j]); v.sort((p, q) => p - q); return v.length ? v[v.length >> 1] : null; };
const half = []; for (let s = 40; s <= L + 25; s++) { const a = med(lo, s, 12), b = med(hi, s, 12); half[s] = a == null ? null : [a - 1, b + 1]; }
const tipEnd = (() => { let e = 40; for (let s = 40; s <= L + 25; s++) if (half[s]) e = s; return e; })();
// R chốt: dò vùng tối quanh HUB
let HR = 0; for (let r = 20; r < 90; r++) { let dark = 0, n = 0; for (let a = 0; a < 360; a += 5) { const x = Math.round(HUB[0] + r * Math.cos(a * Math.PI / 180)), y = Math.round(HUB[1] + r * Math.sin(a * Math.PI / 180)); n++; const [R, G, B] = px(y * W + x); if (Math.max(R, G, B) < 90) dark++; } if (dark / n > 0.5) HR = r; }
console.log('kim: dài', L.toFixed(0), 'tip tại s=', tipEnd, 'bán kính chốt', HR);
const darkLabel = (x, y) => { const i = y * W + x, r = d[i * 4], g = d[i * 4 + 1]; return r < 135 && g < 100 && r > 30; };   // đỏ sẫm của chữ nhãn (kim đỏ tươi r>170, chốt đen r<30)
const inNeedle = (x, y) => {
  const dx = x - HUB[0], dy = y - HUB[1]; if (dx * dx + dy * dy <= (HR + 1.5) ** 2) return true;
  const s = dx * u[0] + dy * u[1], p = dx * nrm[0] + dy * nrm[1]; if (s < 40 || s > tipEnd + 1) return false; const h = half[Math.round(s)]; if (!h) return false;
  const rr = (s > tipEnd - 12) ? Math.hypot(Math.max(0, s - (tipEnd - 12)), 0) : 0; // đầu kim bo tròn
  return p >= h[0] && p <= h[1] && rr < 12.5 + 0.0001 && (s < tipEnd - 12 || Math.hypot(s - (tipEnd - 12), p - (h[0] + h[1]) / 2) <= (h[1] - h[0]) / 2 + 1);
};
// bbox kim
let nx0 = 1e9, ny0 = 1e9, nx1 = -1, ny1 = -1;
for (let y = HUB[1] - 800; y < HUB[1] + 100; y++) for (let x = HUB[0] - 100; x < HUB[0] + 560; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; if (inNeedle(x, y)) { if (!darkLabel(x, y)) removed[y * W + x] = 1; if (x < nx0) nx0 = x; if (x > nx1) nx1 = x; if (y < ny0) ny0 = y; if (y > ny1) ny1 = y; } }
const layers = [];
const writeCut = (name, group, bb, alphaFn, colorFn, extra = {}) => {
  const [x0, y0, x1, y1] = bb, w = x1 - x0 + 1, h = y1 - y0 + 1, png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const gi = (y + y0) * W + x + x0, o = (y * w + x) * 4; const a = alphaFn(gi, x + x0, y + y0); if (a <= 0) continue; const c = colorFn(gi, a); png.data[o] = c[0]; png.data[o + 1] = c[1]; png.data[o + 2] = c[2]; png.data[o + 3] = Math.round(a * 255); }
  fs.writeFileSync(`${OUT}/${name}.png`, PNG.sync.write(png));
  layers.push({ name, group, bbox: [x0, y0, x1, y1], center: [(x0 + x1) / 2, (y0 + y1) / 2], ...extra });
};
writeCut('NEEDLE', 'NEEDLE', [nx0 - 1, ny0 - 1, nx1 + 1, ny1 + 1], (gi, x, y) => inNeedle(x, y) ? 1 : 0,
  // chữ "Hg" của nhãn 160 nằm ĐÈ LÊN kim trong ảnh gốc -> điền lại màu kim bằng điểm đỏ gần nhất dọc theo trục kim (kim có bóng dọc trục)
  (gi) => { const x = gi % W, y = (gi / W) | 0; if (!darkLabel(x, y)) return px(gi);
    for (let k = 1; k < 160; k++) { const xx = Math.round(x - u[0] * k), yy = Math.round(y - u[1] * k); if (!darkLabel(xx, yy) && isRed(d[(yy * W + xx) * 4], d[(yy * W + xx) * 4 + 1], d[(yy * W + xx) * 4 + 2])) return px(yy * W + xx); } return px(gi); },
  { pivot: HUB });

// ---- 2. Mảng còn lại ----
const TH = 165; const dark = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) { if (removed[i]) continue; const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; if (Math.min(r, g, b) < TH) dark[i] = 1; }
// loại dấu sao watermark (góc dưới phải, rất nhạt nên thường không lọt ngưỡng) -> không cần xử lý; vẫn chặn vùng đó
for (let y = 1250; y < H; y++) for (let x = 2500; x < W; x++) dark[y * W + x] = 0;
const lab = new Int32Array(W * H), comps = []; const stack = [];
for (let i = 0; i < W * H; i++) { if (!dark[i] || lab[i]) continue; const id = comps.length + 1; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; stack.push(i); lab[i] = id;
  while (stack.length) { const p = stack.pop(), x = p % W, y = (p / W) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const q = yy * W + xx; if (dark[q] && !lab[q]) { lab[q] = id; stack.push(q); } } }
  comps.push({ id, n, bbox: [x0, y0, x1, y1] }); }
const keep = comps.filter(c => c.n >= 40);
console.log('mảng thô', comps.length, 'giữ', keep.length);
const keepSet = new Map(keep.map(c => [c.id, c]));
// viền mờ: gán điểm chưa gán (min<250) cho mảng láng giềng, 3 lượt
const lab2 = Int32Array.from(lab); for (let i = 0; i < W * H; i++) if (!keepSet.has(lab2[i])) lab2[i] = 0;
for (let pass = 0; pass < 3; pass++) { const nl = Int32Array.from(lab2);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (lab2[i] || removed[i]) continue; if (Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) > 248) continue;
    const c = lab2[i - 1] || lab2[i + 1] || lab2[i - W] || lab2[i + W]; if (c) nl[i] = c; } lab2.set(nl); }
// màu lõi mỗi mảng (trung vị)
for (const c of keep) { const R = [], G = [], B = []; const [x0, y0, x1, y1] = c.bbox; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (lab[i] === c.id) { R.push(d[i * 4]); G.push(d[i * 4 + 1]); B.push(d[i * 4 + 2]); } }
  const m = a => (a.sort((p, q) => p - q), a[a.length >> 1]); c.color = [m(R), m(G), m(B)]; c.cx = (x0 + x1) / 2; c.cy = (y0 + y1) / 2; }

// ---- phân nhóm theo hình học (toạ độ gốc; HUB = tâm đồng hồ) ----
const polar = c => { const dx = c.cx - HUB[0], dy = HUB[1] - c.cy; return { r: Math.hypot(dx, dy), a: Math.atan2(dy, dx) * 180 / Math.PI }; };
function classify(c) {
  const [x0, y0, x1, y1] = c.bbox, { r, a } = polar(c), w = x1 - x0, h = y1 - y0, red = c.color[0] > 150 && c.color[1] < 90;
  if (c.cy > 1230 && c.cy < 1420 && c.cx > 600 && c.cx < 2500 && !(c.cx < 700 && w > 200)) return y0 > 1300 ? 'FOOTER' : 'BIGNUM';       // 160/108 mmHg (y 1110..1320 hiển thị ->) chỉnh bên dưới
  return null;
}
// quy tắc cụ thể (đo trên ảnh gốc 2730×1536). Tâm mặt đồng hồ DC lệch chốt kim ~60px
const DC = [1368, 1123];
const touch = (c) => { const [x0, y0, x1, y1] = c.bbox; if (x1 < nx0 - 6 || x0 > nx1 + 6 || y1 < ny0 - 6 || y0 > ny1 + 6) return false;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (lab[y * W + x] !== c.id) continue; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (removed[(y + dy) * W + x + dx]) return true; } return false; };
for (const c of keep) {
  const [x0, y0, x1, y1] = c.bbox, { r, a } = polar(c), w = x1 - x0, h = y1 - y0, red = c.color[0] > 150 && c.color[1] < 110, rd = Math.hypot(c.cx - DC[0], c.cy - DC[1]);
  let g;
  if (c.cy > 1330 && c.cy < 1450 && c.cx > 600 && c.cx < 2300) g = 'FOOTER_TEXT';
  else if (c.cy > 1330) g = 'FOOTER_LINES';
  else if (c.cy > 1150 && c.cy < 1330 && c.cx > 700 && c.cx < 2060) g = 'BIGNUM';
  else if (c.cx > 2040 && c.cy < 450 && red && w > 150) g = 'BURST';
  else if (c.cx < 760 && red && w > 60 && h < 40) g = 'SPEED_LEFT';
  else if (c.cx < 700 && c.cy > 1100 && h < 40 && w > 60) g = 'SPEED_LEFT';
  else if (w > 700 || c.n > 40000) g = 'DIAL_ARC';
  else if (rd < 805 && c.cy < 1110 && Math.max(w, h) < 170) g = (c.n / (w * h) > 0.42 && Math.min(w, h) >= 25 && Math.max(w, h) < 130) ? 'DIAL_NUM' : 'DIAL_TICK';
  else g = 'RING_TEXT';
  c.group = g; c.r = r; c.a = a; c.touch = (g === 'DIAL_NUM') && touch(c);
}
// ---- xuất PNG từng mảng ----
let idx = 0;
for (const c of keep.sort((p, q) => polar(q).a - polar(p).a)) {
  const [bx0, by0, bx1, by1] = c.bbox, M = 4, bb = [Math.max(0, bx0 - M), Math.max(0, by0 - M), Math.min(W - 1, bx1 + M), Math.min(H - 1, by1 + M)];
  const cmin = Math.min(...c.color), den = Math.max(40, 255 - cmin);
  const name = `${c.group}_${String(++idx).padStart(3, '0')}`;
  writeCut(name, c.group, bb, (gi) => { if (lab2[gi] !== c.id) return 0; const m = Math.min(d[gi * 4], d[gi * 4 + 1], d[gi * 4 + 2]); const a = Math.min(1, Math.max(0, (255 - m) / den)); return a > 0.92 ? 1 : a; },
    (gi, a) => a >= 1 ? px(gi) : c.color, { r: Math.round(c.r), a: +c.a.toFixed(1), n: c.n, touch: !!c.touch });
}
const groups = {}; layers.forEach(l => groups[l.group] = (groups[l.group] || 0) + 1); console.log(groups);
fs.writeFileSync('labs/kinetic/out/bp/manifest.json', JSON.stringify({ canvas: { width: W, height: H }, hub: HUB, tip: TIP, layers }, null, 1));
// ảnh kiểm tra: ghép lại tất cả layer + tô màu theo nhóm
const GC = { NEEDLE: [0, 160, 255], DIAL_ARC: [0, 160, 0], DIAL_NUM: [255, 140, 0], DIAL_TICK: [160, 0, 200], RING_TEXT: [0, 0, 0], BIGNUM: [255, 0, 0], BURST: [255, 0, 120], SPEED_LEFT: [0, 200, 200], FOOTER_TEXT: [120, 120, 0], FOOTER_LINES: [120, 80, 0] };
const chk = new PNG({ width: W, height: H }); chk.data.fill(255);
for (const l of layers) { const p = PNG.sync.read(fs.readFileSync(`${OUT}/${l.name}.png`)); const col = GC[l.group] || [0, 0, 0];
  for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { const o = (y * p.width + x) * 4, a = p.data[o + 3] / 255; if (!a) continue; const gi = ((y + l.bbox[1]) * W + x + l.bbox[0]) * 4; for (let k = 0; k < 3; k++) chk.data[gi + k] = Math.round(col[k] * a + chk.data[gi + k] * (1 - a)); } }
fs.writeFileSync('labs/kinetic/out/bp/groups.png', PNG.sync.write(chk));
// ảnh ghép đúng màu để so với ảnh gốc
const rec = new PNG({ width: W, height: H }); rec.data.fill(255);
for (const l of layers) { const p = PNG.sync.read(fs.readFileSync(`${OUT}/${l.name}.png`)); for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) { const o = (y * p.width + x) * 4, a = p.data[o + 3] / 255; if (!a) continue; const gi = ((y + l.bbox[1]) * W + x + l.bbox[0]) * 4; for (let k = 0; k < 3; k++) rec.data[gi + k] = Math.round(p.data[o + k] * a + rec.data[gi + k] * (1 - a)); } }
fs.writeFileSync('labs/kinetic/out/bp/recomposed.png', PNG.sync.write(rec));
fs.mkdirSync('labs/kinetic/assets', { recursive: true });
fs.writeFileSync('labs/kinetic/assets/bp-layers-data.js', 'window.KT_ART = ' + JSON.stringify({ canvas: { width: W, height: H }, hub: HUB, layers }) + ';\n');
console.log('touch:', layers.filter(l => l.touch).map(l => l.name).join(','));
