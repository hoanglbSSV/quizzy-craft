// trace.json -> labs/kinetic/out/milkshake-traced.svg (+ so sánh với ảnh gốc). Mỗi mảng = 1 <path id=...> (fill-rule evenodd).
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const TR = JSON.parse(fs.readFileSync('labs/kinetic/out/trace.json', 'utf8')), comps = TR.comps;
const W = 347, H = 487;
const BG = '#' + TR.bg.map(v => v.toString(16).padStart(2, '0')).join('');
const hex = c => '#' + c.map(v => Math.min(255, v).toString(16).padStart(2, '0')).join('');
function dp(pts, eps) { // Douglas-Peucker (đường kín: cắt thành 2 nửa)
  const run = (a, lo, hi) => { let md = 0, mi = -1; const [x1, y1] = a[lo], [x2, y2] = a[hi], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = lo + 1; i < hi; i++) { const d = Math.abs(dy * a[i][0] - dx * a[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    return md > eps ? [...run(a, lo, mi).slice(0, -1), ...run(a, mi, hi)] : [a[lo], a[hi]]; };
  const h = pts.length >> 1; return [...run(pts, 0, h).slice(0, -1), ...run([...pts, pts[0]], h, pts.length)].slice(0, -1);
}
const f2 = n => (+n.toFixed(2)).toString();
comps.sort((a, b) => a.bbox[1] - b.bbox[1] || a.bbox[0] - b.bbox[0]);
let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n<rect id="bg" width="${W}" height="${H}" fill="${BG}"/>\n`;
for (const c of comps) {
  const d = c.loops.map(l => { const s = dp(l, 0.03); return 'M' + s.map(p => f2(p[0]) + ' ' + f2(p[1])).join('L') + 'Z'; }).join('');
  svg += `<path id="c${String(c.id).padStart(2, '0')}" fill="${hex(c.color)}" fill-rule="evenodd" d="${d}"/>\n`;
}
svg += '</svg>\n';
fs.writeFileSync('labs/kinetic/out/milkshake-traced.svg', svg);
// bản đánh số để đặt tên layer
const lab = svg.replace('</svg>', comps.map(c => `<text x="${f2((c.bbox[0] + c.bbox[2]) / 2)}" y="${f2((c.bbox[1] + c.bbox[3]) / 2 + 2)}" font-size="6.5" font-family="Arial" font-weight="700" text-anchor="middle" fill="#000" stroke="#fff" stroke-width=".8" paint-order="stroke">${c.id}</text>`).join('') + '</svg>');
fs.writeFileSync('labs/kinetic/out/labels.html', `<body style="margin:0"><div style="width:${W * 3}px">${lab.replace(`width="${W}" height="${H}"`, `width="${W * 3}" height="${H * 3}"`)}</div></body>`);
const big = svg.replace(`width="${W}" height="${H}"`, `width="${W * 2}" height="${H * 2}"`);
fs.writeFileSync('labs/kinetic/out/compare-traced.html', `<body style="margin:0;background:#222;display:flex;width:${W * 4}px;height:${H * 2}px"><img src="../ref/milkshake-ref.jpg" style="width:${W * 2}px;height:${H * 2}px"><div style="width:${W * 2}px;height:${H * 2}px">${big}</div></body>`);
console.log('bg', BG, 'paths', comps.length, 'bytes', svg.length);
