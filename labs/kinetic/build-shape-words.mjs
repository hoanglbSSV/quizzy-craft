// Vẽ chữ theo hình (kinetic typography keyframe): mỗi từ = 1 lưới uốn (đường cong trên + đường cong dưới),
// mỗi chữ cái = 1 <path> riêng có id (WORD_i_X) để animate sau. Toạ độ theo ảnh tham chiếu 347×487.
// Chạy: node labs/kinetic/build-shape-words.mjs   -> labs/kinetic/out/milkshake-test.svg (+ .html so sánh với ảnh gốc)
import fs from 'node:fs';
import * as ot from 'opentype.js';
const FONT = 'labs/kinetic/fonts/LilitaOne-latin.ttf'; // chữ dày, tròn (OFL)
const BG = '#1688C4', PINK = '#F6BCD3', WHITE = '#F2F8FC', ICE = '#C9DDF0';
const b = fs.readFileSync(FONT);
const font = (ot.default || ot).parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const W = 347, H = 487;
const CAP = font.tables.os2.sCapHeight || 0.7 * font.unitsPerEm;

// Biên trái/phải của ly đo từ ảnh tham chiếu (extract-silhouette.mjs) -> chữ luôn phủ kín đúng hình.
// Biên ly: các điểm mốc (y, x) đã làm trơn từ số đo silhouette.json (số đo thô bị răng cưa do mép chữ gốc), nội suy mượt.
const KL = [[200,119],[230,121],[260,125],[290,132],[320,143],[345,155],[362,163]];
const KR = [[200,251],[230,246],[260,241],[290,234],[320,224],[345,215],[362,211]];
const interp = (K, y) => { y = Math.min(Math.max(y, K[0][0]), K[K.length - 1][0]);
  for (let i = 0; i < K.length - 1; i++) if (y <= K[i + 1][0]) { const t = (y - K[i][0]) / (K[i + 1][0] - K[i][0]), s = t * t * (3 - 2 * t); return K[i][1] + (K[i + 1][1] - K[i][1]) * (0.5 * t + 0.5 * s); } };
const L = y => interp(KL, y), R = y => interp(KR, y);
// Mỗi từ: dải y [t0,t1] (phía trên/dưới có thể cong: sagT/sagB = độ võng ở giữa, +xuống), pad = lấn ra biên (px).
// mode 'sil': x chạy từ biên trái tới biên phải của ly tại đúng độ cao đó. mode 'box': x trong [x0,x1] cố định (đế ly).
const WORDS = [
  { id: 'SIDEWALK', text: 'SIDEWALK', fill: WHITE, mode: 'curve', top: [[136,156],[192,98],[250,152]], bot: [[148,176],[192,124],[243,171]], gap: .06 },
  { id: 'CAFE',   text: 'CAFE',   fill: WHITE, mode: 'curve', top: [[126,175],[188,152],[250,173]], bot: [[125,196],[188,186],[251,195]], gap: .05 },
  { id: 'HAS',    text: 'HAS',    fill: WHITE, t0: 197, t1: 209, mode: 'box', x0: 150, x1: 183, gap: .12 },
  { id: 'THE',    text: 'THE',    fill: WHITE, t0: 197, t1: 209, mode: 'box', x0: 192, x1: 224, gap: .12 },
  { id: 'BEST',   text: 'BEST',   fill: PINK, t0: 212, t1: 261, sagT: -3, sagB: 3, mode: 'sil', pad: 1, gap: .05 },
  { id: 'MILK',   text: 'MILK',   fill: PINK, t0: 262, t1: 303, sagT: 3, sagB: 3, mode: 'sil', pad: 1, gap: .05 },
  { id: 'SHAKES', text: 'SHAKES', fill: PINK, t0: 303, t1: 344, sagT: 2, sagB: 0, mode: 'sil', pad: 1, gap: .05 },
  { id: 'IN',     text: 'IN',     fill: PINK, t0: 347, t1: 372, sagT: 0, sagB: 0, mode: 'sil', pad: 0, gap: .10 },
  { id: 'TOWN',   text: 'TOWN',   fill: ICE, t0: 374, t1: 406, sagT: 24, sagB: 40, mode: 'box', x0: 123, x1: 247, gap: .05 },
];
const qb = (P, t) => { const a = (1 - t) ** 2, c = 2 * (1 - t) * t, d = t * t; return [a * P[0][0] + c * P[1][0] + d * P[2][0], a * P[0][1] + c * P[1][1] + d * P[2][1]]; };
const f2 = n => (+n.toFixed(2)).toString();
function layoutWord(w) {
  const gl = [...w.text].map(ch => { const g = font.charToGlyph(ch); const bb = g.getBoundingBox(); return { ch, g, x1: bb.x1, x2: bb.x2, y1: bb.y1, y2: bb.y2 }; });
  const gap = w.gap * CAP;
  const total = gl.reduce((s, l) => s + (l.x2 - l.x1), 0) + gap * (gl.length - 1);
  let x = 0;
  gl.forEach(l => { l.u0 = x / total; x += l.x2 - l.x1; l.u1 = x / total; x += gap; });
  return gl;
}
function warpLetter(w, l) {
  const map = (px, py) => { // px,py trong toạ độ glyph -> (u,v) -> toạ độ ảnh
    const u = l.u0 + (px - l.x1) / (l.x2 - l.x1) * (l.u1 - l.u0), v = 1 - py / CAP, bump = 4 * u * (1 - u);
    const yt = w.t0 + (w.sagT || 0) * bump, yb = w.t1 + (w.sagB || 0) * bump, y = yt + (yb - yt) * v;
    if (w.mode === 'curve') { const T = qb(w.top, u), B = qb(w.bot, u); return [T[0] + (B[0] - T[0]) * v, T[1] + (B[1] - T[1]) * v]; }
    let xl, xr;
    if (w.mode === 'sil') { xl = L(y) - (w.pad || 0); xr = R(y) + (w.pad || 0); }
    else { xl = w.x0; xr = w.x1; }
    return [xl + u * (xr - xl), y];
  };
  const path = l.g.getPath(0, 0, font.unitsPerEm); // y hướng xuống: đổi lại
  let d = '', cx = 0, cy = 0;
  const P = (x, y) => { const m = map(x, -y); return f2(m[0]) + ' ' + f2(m[1]); };
  for (const c of path.commands) {
    if (c.type === 'M') { d += 'M' + P(c.x, c.y); cx = c.x; cy = c.y; }
    else if (c.type === 'L') { for (let i = 1; i <= 8; i++) d += 'L' + P(cx + (c.x - cx) * i / 8, cy + (c.y - cy) * i / 8); cx = c.x; cy = c.y; }
    else if (c.type === 'Q') { d += 'Q' + P(c.x1, c.y1) + ' ' + P(c.x, c.y); cx = c.x; cy = c.y; }
    else if (c.type === 'C') { d += 'C' + P(c.x1, c.y1) + ' ' + P(c.x2, c.y2) + ' ' + P(c.x, c.y); cx = c.x; cy = c.y; }
    else if (c.type === 'Z') d += 'Z';
  }
  return d;
}

const extras = `
<g id="straw">
  <clipPath id="strawClip"><polygon points="94,44 106,43 134,150 121,152"/></clipPath>
  <polygon points="94,44 106,43 134,150 121,152" fill="#FFF3C4"/>
  <g clip-path="url(#strawClip)" fill="#E6264B">${[0,1,2,3,4,5,6].map(i => { const y = 52 + i * 15; return `<polygon points="80,${y} 150,${y - 18} 150,${y - 8} 80,${y + 12}"/>`; }).join('')}</g>
</g>
<ellipse id="rim" cx="187" cy="199" rx="64" ry="6" fill="none" stroke="${ICE}" stroke-width="2.2" opacity=".9"/>
<g id="cherry">
  <path d="M191 110 C192 90 196 74 205 62" fill="none" stroke="#7B2D3F" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="188" cy="123" r="15.5" fill="#E5233F"/>
  <ellipse cx="182" cy="116" rx="4.5" ry="3" fill="#FF8FA0" transform="rotate(-30 182 116)"/>
</g>
`;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n<rect id="bg" width="${W}" height="${H}" fill="${BG}"/>\n${extras}`;
for (const w of WORDS) {
  svg += `<g id="${w.id}" fill="${w.fill}" stroke="${w.fill}" stroke-width="0.9" stroke-linejoin="round">\n`;
  layoutWord(w).forEach((l, i) => { svg += `  <path id="${w.id}_${i}_${l.ch}" d="${warpLetter(w, l)}"/>\n`; });
  svg += `</g>\n`;
}
svg += `</svg>\n`;
fs.writeFileSync('labs/kinetic/out/milkshake-test.svg', svg);
// trang so sánh: ảnh gốc | bản vẽ | chồng mờ
fs.writeFileSync('labs/kinetic/out/compare.html', `<body style="margin:0;background:#222;display:flex;gap:0;width:${W*3*2}px;height:${H*2}px">
<img src="../ref/milkshake-ref.jpg" style="width:${W*2}px;height:${H*2}px">
<div style="width:${W*2}px;height:${H*2}px">${svg.replace(`width="${W}" height="${H}"`, `width="${W*2}" height="${H*2}"`)}</div>
<div style="position:relative;width:${W*2}px;height:${H*2}px"><img src="../ref/milkshake-ref.jpg" style="position:absolute;width:100%;height:100%">
<div style="position:absolute;inset:0;opacity:.55">${svg.replace(`width="${W}" height="${H}"`, `width="${W*2}" height="${H*2}"`).replace(/<rect id="bg"[^>]*>/, '')}</div></div></body>`);
console.log('OK', WORDS.length, 'từ,', WORDS.reduce((s, w) => s + w.text.length, 0), 'chữ cái ->', 'labs/kinetic/out/milkshake-test.svg');
