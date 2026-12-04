// Tạo ảnh cho video "Minecraft Brain Challenge" (chạy: node quiz/mixed/tools/make-assets.mjs)
//  1) images/minecraft-characters/*.png  — nhân vật vẽ pixel-art bằng code (fan-made, nền trong suốt, vuông).
//     Muốn dùng ảnh thật/đẹp hơn: cứ chép đè file cùng tên (PNG vuông, nền trong suốt) — engine không cần sửa gì.
//  2) images/minecraft-mixed/*.png        — 5 bản ảnh block bị chỉnh có chủ đích cho phần SPOT THE ODD ONE (câu 5/8/11/14/17).
//     Ảnh gốc trong images/minecraft-blocks/ KHÔNG bị sửa.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const CH_DIR = join(ROOT, 'images', 'minecraft-characters');
const ED_DIR = join(ROOT, 'images', 'minecraft-mixed');
mkdirSync(CH_DIR, { recursive: true }); mkdirSync(ED_DIR, { recursive: true });

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
const prng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------------- Sprite pixel-art ---------------- */
class Sprite {
  constructor(w, h, seed = 1) { this.w = w; this.h = h; this.px = new Array(w * h).fill(null); this.r = prng(seed); }
  put(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = Array.isArray(c) ? c : hex(c); }
  // tô khối chữ nhật, mỗi pixel sáng/tối nhẹ ngẫu nhiên như texture Minecraft
  fill(x, y, w, h, c, v = 0.1) {
    const b = Array.isArray(c) ? c : hex(c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const f = 1 - v / 2 + this.r() * v; this.put(x + i, y + j, b.map((k) => clamp(k * f)));
    }
  }
  // làm tối cột phải + hàng dưới của một khối (tạo cảm giác khối hộp)
  edge(x, y, w, h, f = 0.82) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i === w - 1 || j === h - 1) {
      const p = this.px[(y + j) * this.w + x + i]; if (p) this.put(x + i, y + j, p.map((k) => clamp(k * f)));
    }
  }
  // đa giác (tâm điểm ảnh nằm trong đa giác thì tô) — không khử răng cưa
  poly(pts, c, v = 0.12) {
    const b = Array.isArray(c) ? c : hex(c);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const X = x + 0.5, Y = y + 0.5; let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > Y) !== (yj > Y) && X < ((xj - xi) * (Y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) { const f = 1 - v / 2 + this.r() * v; this.put(x, y, b.map((k) => clamp(k * f))); }
    }
  }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.put(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
  }
  // xuất ra PNG vuông, nền trong suốt, phóng nguyên số lần (nearest)
  save(file, target = 768) {
    const side = Math.max(this.w, this.h) + 4, k = Math.max(1, Math.floor(target / side)), S = side * k;
    const png = new PNG({ width: S, height: S }), ox = Math.floor((side - this.w) / 2), oy = Math.floor((side - this.h) / 2);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const p = this.px[y * this.w + x]; if (!p) continue;
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
        const o = (((oy + y) * k + j) * S + (ox + x) * k + i) * 4; png.data[o] = p[0]; png.data[o + 1] = p[1]; png.data[o + 2] = p[2]; png.data[o + 3] = 255;
      }
    }
    writeFileSync(file, PNG.sync.write(png));
  }
}

function humanoid({ zombie = false, seed = 1 }) {
  const s = new Sprite(16, 32, seed);
  const skin = zombie ? '#5b9b46' : '#c4906b', shirt = zombie ? '#1aa0a8' : '#00a9b0', pants = zombie ? '#3b3b9a' : '#4a3aa0';
  // chân, thân, tay
  s.fill(4, 20, 4, 12, pants); s.fill(8, 20, 4, 12, pants);
  s.fill(4, 30, 4, 2, '#707070'); s.fill(8, 30, 4, 2, '#707070');
  s.edge(4, 20, 4, 12); s.edge(8, 20, 4, 12);
  s.fill(4, 8, 8, 12, shirt); s.edge(4, 8, 8, 12, 0.88);
  s.fill(0, 8, 4, 12, skin, 0.14); s.fill(12, 8, 4, 12, skin, 0.14);
  s.fill(0, 8, 4, 4, shirt); s.fill(12, 8, 4, 4, shirt);
  s.edge(0, 8, 4, 12); s.edge(12, 8, 4, 12);
  if (zombie) { s.fill(0, 12, 4, 8, '#5b9b46', 0.3); s.fill(12, 12, 4, 8, '#5b9b46', 0.3); }
  // đầu
  s.fill(4, 0, 8, 8, skin, zombie ? 0.3 : 0.12);
  if (!zombie) {
    s.fill(4, 0, 8, 2, '#3d2a1a'); s.fill(4, 2, 1, 2, '#3d2a1a'); s.fill(11, 2, 1, 2, '#3d2a1a');
    s.fill(5, 4, 2, 1, '#ffffff', 0); s.fill(9, 4, 2, 1, '#ffffff', 0); s.put(6, 4, '#3b2f8f'); s.put(9, 4, '#3b2f8f');
    s.fill(7, 5, 2, 1, '#a87650', 0.05); s.fill(6, 6, 4, 1, '#7a4f33', 0.1); s.fill(7, 7, 2, 1, '#7a4f33', 0.1);
  } else {
    s.fill(5, 3, 2, 2, '#16253f', 0); s.fill(9, 3, 2, 2, '#16253f', 0);
    s.fill(7, 5, 2, 1, '#477f36', 0.05); s.fill(6, 6, 4, 1, '#2f5a25', 0.05); s.fill(6, 7, 1, 1, '#2f5a25', 0); s.fill(9, 7, 1, 1, '#2f5a25', 0);
  }
  s.edge(4, 0, 8, 8, 0.9);
  return s;
}

function creeper() {
  const s = new Sprite(8, 26, 7), g = '#4fb04a';
  s.fill(0, 0, 8, 8, g, 0.5); s.fill(0, 8, 8, 10, g, 0.45);
  s.fill(0, 18, 4, 8, g, 0.45); s.fill(4, 18, 4, 8, g, 0.45);
  s.fill(4, 18, 1, 8, '#2f7a2c', 0.1);                     // khe giữa hai chân
  const k = '#101010';
  s.fill(1, 2, 2, 2, k, 0); s.fill(5, 2, 2, 2, k, 0);      // mắt
  s.fill(3, 4, 2, 2, k, 0); s.fill(2, 5, 1, 3, k, 0); s.fill(5, 5, 1, 3, k, 0); // mũi + miệng
  s.edge(0, 8, 8, 10, 0.85);
  return s;
}

function skeleton() {
  const s = new Sprite(20, 32, 11), bone = '#cfcfcf', dark = '#3a3a3a';
  // chân, thân, tay
  s.fill(5, 20, 2, 12, bone, 0.14); s.fill(9, 20, 2, 12, bone, 0.14);
  s.fill(4, 8, 8, 12, '#b9b9b9', 0.1);
  for (const y of [9, 12, 15, 18]) s.fill(4, y, 8, 1, dark, 0.05);        // xương sườn
  s.fill(7, 8, 2, 12, '#8a8a8a', 0.05);                                    // xương sống
  s.fill(2, 8, 2, 12, bone, 0.14); s.fill(12, 8, 2, 12, bone, 0.14);
  // đầu
  s.fill(4, 0, 8, 8, bone, 0.12);
  s.fill(5, 3, 2, 2, dark, 0); s.fill(9, 3, 2, 2, dark, 0); s.fill(7, 5, 2, 1, '#6a6a6a', 0);
  s.fill(5, 6, 6, 1, dark, 0); for (const x of [6, 8, 10]) s.fill(x, 6, 1, 2, dark, 0);
  s.edge(4, 0, 8, 8, 0.88);
  // cung (cầm tay phải) + dây cung
  const wood = '#7a4f26';
  for (const [x, y0, y1] of [[14, 5, 8], [15, 8, 12], [16, 12, 20], [15, 20, 24], [14, 24, 27]]) s.fill(x, y0, 1, y1 - y0, wood, 0.1);
  s.fill(17, 12, 1, 8, wood, 0.1); s.line(14, 6, 14, 26, '#e8e8e8');
  s.fill(13, 15, 2, 3, '#b9b9b9', 0.05);                                  // bàn tay
  return s;
}

function enderman() {
  const s = new Sprite(16, 48, 13), b = '#171717';
  s.fill(5, 20, 2, 28, b, 0.12); s.fill(9, 20, 2, 28, b, 0.12);
  s.fill(4, 8, 8, 12, b, 0.12);
  s.fill(2, 8, 2, 30, b, 0.12); s.fill(12, 8, 2, 30, b, 0.12);
  s.fill(4, 0, 8, 8, '#1d1d1d', 0.14);
  for (const x of [5, 9]) { s.fill(x, 4, 2, 2, '#c35cff', 0); s.put(x === 5 ? 6 : 9, 4, '#f3c6ff'); s.put(x === 5 ? 6 : 9, 5, '#f3c6ff'); }
  s.fill(4, 6, 8, 2, '#121212', 0.1);
  return s;
}

function villager() {
  const s = new Sprite(16, 32, 17), skin = '#bf8f6f', robe = '#6b4426';
  s.fill(4, 20, 8, 12, '#5a3a20', 0.12); s.fill(4, 10, 8, 12, robe, 0.12);
  s.fill(4, 10, 8, 12, robe, 0.12); s.fill(7, 12, 2, 10, '#4f3219', 0.1);                 // dải áo
  s.fill(2, 14, 12, 4, '#7a5230', 0.1); s.fill(3, 16, 10, 1, '#c8a183', 0.05);            // hai tay khoanh
  s.fill(4, 0, 8, 10, skin, 0.12);
  s.fill(4, 3, 8, 1, '#3a2a1c', 0.05);                                                    // chân mày liền
  s.fill(5, 4, 2, 2, '#ffffff', 0); s.fill(9, 4, 2, 2, '#ffffff', 0); s.fill(6, 4, 1, 2, '#4a8a3a', 0); s.fill(9, 4, 1, 2, '#4a8a3a', 0);
  s.fill(7, 5, 2, 5, '#a2714f', 0.06);                                                    // mũi to
  s.edge(4, 0, 8, 10, 0.9);
  return s;
}

function dragon() {
  const W = 64, s = new Sprite(W, 60, 23), mir = (pts) => pts.map(([x, y]) => [W - x, y]);
  const wing = [[27, 24], [22, 14], [12, 8], [3, 5], [1, 10], [9, 17], [3, 24], [12, 27], [6, 36], [18, 33], [27, 34]];
  s.poly(wing, '#3a2d4c', 0.2); s.poly(mir(wing), '#3a2d4c', 0.2);
  for (const [x, y] of [[3, 5], [1, 10], [3, 24], [6, 36], [12, 8]]) {                      // xương cánh
    s.line(27, 25, x, y, '#6f5f86'); s.line(W - 27, 25, W - x, y, '#6f5f86');
    s.line(27, 26, x, y + 1, '#6f5f86'); s.line(W - 27, 26, W - x, y + 1, '#6f5f86');
  }
  s.poly([[28, 38], [36, 38], [35, 52], [32, 59], [29, 52]], '#231d2b', 0.14);              // đuôi
  s.poly([[26, 18], [38, 18], [39, 32], [37, 44], [27, 44], [25, 32]], '#2a2233', 0.14);   // thân
  s.poly([[29, 18], [35, 18], [34, 9], [30, 9]], '#2a2233', 0.14);                          // cổ
  s.poly([[26, 9], [38, 9], [37, 3], [32, 0], [27, 3]], '#352b40', 0.14);                  // đầu
  s.fill(30, 0, 4, 2, '#2a2233', 0.1);
  s.fill(28, 5, 2, 2, '#d46bff', 0); s.fill(34, 5, 2, 2, '#d46bff', 0);                    // mắt tím
  for (const y of [20, 25, 30, 35, 40]) { s.fill(31, y, 2, 3, '#7b6b90', 0.1); }           // gai sống lưng
  return s;
}

const CHARS = { steve: humanoid({ seed: 3 }), zombie: humanoid({ zombie: true, seed: 5 }), creeper: creeper(),
  skeleton: skeleton(), enderman: enderman(), villager: villager(), 'ender-dragon': dragon() };
for (const [n, sp] of Object.entries(CHARS)) { sp.save(join(CH_DIR, n + '.png')); console.log('  nhân vật:', n); }

/* ---------------- Ảnh block bị chỉnh (SPOT THE ODD ONE) ---------------- */
const readPng = (f) => PNG.sync.read(readFileSync(join(ROOT, 'images', 'minecraft-blocks', f)));
const idx = (p, x, y) => (y * p.width + x) * 4;
const get = (p, x, y) => { const i = idx(p, x, y); return [p.data[i], p.data[i + 1], p.data[i + 2], p.data[i + 3]]; };
const set = (p, x, y, c) => { const i = idx(p, x, y); p.data[i] = c[0]; p.data[i + 1] = c[1]; p.data[i + 2] = c[2]; if (c[3] != null) p.data[i + 3] = c[3]; };
const saveEdit = (p, name) => { writeFileSync(join(ED_DIR, name), PNG.sync.write(p)); console.log('  ảnh chỉnh:', name); };
const copyRegion = (p, x0, y0, w, h, dx, dy) => {              // chép vùng (x0..x0+w, y0..y0+h) từ (x-dx, y-dy) sang (x, y)
  const snap = new PNG({ width: p.width, height: p.height }); p.data.copy(snap.data);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(p, x, y, get(snap, x - dx, y - dy));
};
const inRect = (x, y, r) => x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3];

const edits = JSON.parse(readFileSync(join(ROOT, 'quiz', 'mixed', 'tools', 'edits.json'), 'utf8'));

// 1) TNT: chữ N ở mặt phải -> M (xoá N bằng nền trắng rồi vẽ M cùng nét/độ nghiêng)
{
  const p = readPng('tnt.png'), e = edits.tnt;
  for (let y = e.clear[1]; y < e.clear[1] + e.clear[3]; y++) for (let x = e.clear[0]; x < e.clear[0] + e.clear[2]; x++) {
    const c = get(p, x, y); if (c[0] < 90 && c[1] < 90 && c[2] < 90) set(p, x, y, e.white);
  }
  for (const poly0 of e.m) {                                   // m = các đa giác đen (toạ độ vùng cắt phóng 3x -> đổi về ảnh gốc)
    const poly = poly0.map(([x, y]) => [x / e.crop.k + e.crop.ox, y / e.crop.k + e.crop.oy]);
    const ys = poly.map((q) => q[1]), xs = poly.map((q) => q[0]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) set(p, x, y, [18, 18, 18]);
    }
  }
  saveEdit(p, 'tnt-tmt.png');
}

// 2) Chest: xoá khoá kim loại — chép đoạn gỗ/dải đai bên trái sang chỗ khoá (cùng độ nghiêng của mặt)
{
  const p = readPng('chest.png'), e = edits.chest;
  copyRegion(p, e.rect[0], e.rect[1], e.rect[2], e.rect[3], e.shift[0], e.shift[1]);
  saveEdit(p, 'chest-nolock.png');
}

// 3) Bookshelf: một quyển sách đỏ ở kệ trên (mặt trái) -> vàng sáng, giữ nguyên hình dạng
{
  const p = readPng('bookshelf.png'), e = edits.bookshelf;
  for (let y = e.rect[1]; y < e.rect[1] + e.rect[3]; y++) for (let x = e.rect[0]; x < e.rect[0] + e.rect[2]; x++) {
    const [r, g, b, a] = get(p, x, y);
    if (a > 200 && r > 55 && r > g * 1.45 && r > b * 1.45) { const f = Math.min(1.1, r / 175); set(p, x, y, [clamp(240 * f), clamp(215 * f), clamp(40 * f)]); }
  }
  saveEdit(p, 'bookshelf-yellow.png');
}

// 4) Target: ô đỏ nhỏ ở tâm hai mặt bên dịch sang phải; chỗ cũ tô lại bằng màu nền của vòng trắng
{
  const p = readPng('target.png');
  for (const e of edits.target) {
    const snap = new PNG({ width: p.width, height: p.height }); p.data.copy(snap.data);
    const isRed = (c) => c[3] > 200 && c[0] > 85 && c[0] - c[1] > 13;
    const pts = [];
    for (let y = e.rect[1]; y < e.rect[1] + e.rect[3]; y++) for (let x = e.rect[0]; x < e.rect[0] + e.rect[2]; x++) if (isRed(get(snap, x, y))) pts.push([x, y]);
    for (const [x, y] of pts) set(p, x, y, get(snap, x + e.bg[0], y + e.bg[1]));          // xoá: lấy màu ô trắng cạnh bên
    for (const [x, y] of pts) set(p, x + e.shift[0], y + e.shift[1], get(snap, x, y));     // vẽ lại ở vị trí mới
  }
  saveEdit(p, 'target-shifted.png');
}

// 5) Crying Obsidian: một vệt tím sáng -> cyan (hoán kênh màu, giữ nguyên độ sáng và hình dạng)
{
  const p = readPng('crying-obsidian.png'), e = edits.cryingObsidian;
  for (let y = e.rect[1]; y < e.rect[1] + e.rect[3]; y++) for (let x = e.rect[0]; x < e.rect[0] + e.rect[2]; x++) {
    const [r, g, b, a] = get(p, x, y);
    if (a > 200 && b > 125 && r > 60 && g < 60 && b > r * 1.4) set(p, x, y, [clamp(g + 10), clamp(b * 0.85), b]);
  }
  saveEdit(p, 'crying-obsidian-cyan.png');
}
console.log('Xong.');
