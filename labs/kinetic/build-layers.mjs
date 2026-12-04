// trace-hq.json (+ names-hq.json tuỳ chọn) -> bộ layer dùng được:
//   labs/kinetic/out/layers/milkshake-layers.svg  (mỗi nhóm <g id> = 1 layer khi mở bằng Illustrator; mỗi chữ = 1 path có id)
//   labs/kinetic/out/layers/png/<tên>.png         (mỗi layer 1 PNG nền trong suốt, cùng kích thước khung -> xếp chồng đúng vị trí trong After Effects / Premiere)
//   labs/kinetic/out/layers/manifest.json         (tên, nhóm, bbox, tâm, màu, file PNG)
//   labs/kinetic/out/layers/labels.png            (ảnh đánh số để đặt tên)
// Chạy: node labs/kinetic/build-layers.mjs [trace=labs/kinetic/out/trace-hq.json] [--png]
import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const TRACE = process.argv[2]?.endsWith('.json') ? process.argv[2] : 'labs/kinetic/out/trace-hq.json', WITH_PNG = process.argv.includes('--png');
const TR = JSON.parse(fs.readFileSync(TRACE, 'utf8')), W = TR.w, H = TR.h, OUT = 'labs/kinetic/out/layers';
const NAMES = fs.existsSync('labs/kinetic/out/names-hq.json') ? JSON.parse(fs.readFileSync('labs/kinetic/out/names-hq.json', 'utf8')) : {}; // {"12": ["SIDEWALK","S"], ...}
fs.mkdirSync(OUT + '/png', { recursive: true });
const hex = c => '#' + c.map(v => Math.min(255, v).toString(16).padStart(2, '0')).join(''), f2 = n => (+n.toFixed(2)).toString();
function dp(pts, eps) { const run = (a, lo, hi) => { let md = 0, mi = -1; const [x1, y1] = a[lo], [x2, y2] = a[hi], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = lo + 1; i < hi; i++) { const d = Math.abs(dy * a[i][0] - dx * a[i][1] + x2 * y1 - y2 * x1) / L; if (d > md) { md = d; mi = i; } }
    return md > eps ? [...run(a, lo, mi).slice(0, -1), ...run(a, mi, hi)] : [a[lo], a[hi]]; };
  const h = pts.length >> 1; return [...run(pts, 0, h).slice(0, -1), ...run([...pts, pts[0]], h, pts.length)].slice(0, -1); }
const BG = hex(TR.bg);
// cuống cherry bị đứt thành nhiều đoạn nhỏ (tối, nằm trên cherry) -> nối thành 1 nét
const frags = TR.comps.filter(c => c.color[0] < 140 && c.bbox[3] < 110).sort((a, b) => a.bbox[1] - b.bbox[1]);
const comps = TR.comps.filter(c => !frags.includes(c)).sort((a, b) => a.bbox[1] - b.bbox[1] || a.bbox[0] - b.bbox[0]);
const smooth = (l, it = 4) => { let a = l; for (let k = 0; k < it; k++) a = a.map((p, i) => { const q = a[(i + a.length - 1) % a.length], r = a[(i + 1) % a.length]; return [(q[0] + 2 * p[0] + r[0]) / 4, (q[1] + 2 * p[1] + r[1]) / 4]; }); return a; }; // làm trơn bậc thang của ảnh nguồn độ phân giải thấp
const pathOf = c => c.loops.map(l => 'M' + dp(smooth(l), 0.025).map(p => f2(p[0]) + ' ' + f2(p[1])).join('L') + 'Z').join('');
const layers = []; // {group,name,svg,bbox,color}
for (const c of comps) {
  const nm = NAMES[c.id]; const group = nm ? nm[0] : 'UNNAMED', name = nm ? `${nm[0]}_${nm[1]}` : `c${String(c.id).padStart(2, '0')}`;
  layers.push({ id: c.id, group, name, bbox: c.bbox, color: hex(c.color), svg: `<path id="${name}" fill="${hex(c.color)}" fill-rule="evenodd" d="${pathOf(c)}"/>` });
}
if (frags.length) { // Catmull-Rom qua tâm các đoạn, từ trên xuống; kéo tới đỉnh cherry
  const P = frags.map(c => [(c.bbox[0] + c.bbox[2]) / 2, (c.bbox[1] + c.bbox[3]) / 2]); const lastC = comps.find(c => c.color[0] > 200 && c.color[1] < 60 && c.bbox[1] > 100 && c.bbox[1] < 115);
  if (lastC) P.push([(lastC.bbox[0] + lastC.bbox[2]) / 2 + 2, lastC.bbox[1] + 3]);
  let d = `M${f2(P[0][0])} ${f2(P[0][1])}`; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    d += `C${f2(p1[0] + (p2[0] - p0[0]) / 6)} ${f2(p1[1] + (p2[1] - p0[1]) / 6)} ${f2(p2[0] - (p3[0] - p1[0]) / 6)} ${f2(p2[1] - (p3[1] - p1[1]) / 6)} ${f2(p2[0])} ${f2(p2[1])}`; }
  const col = hex(frags[0].color), wd = f2(Math.max(2, frags.reduce((s, c) => s + (c.bbox[2] - c.bbox[0]), 0) / frags.length + 0.4));
  const bb = [Math.min(...P.map(p => p[0])) - 2, P[0][1] - 2, Math.max(...P.map(p => p[0])) + 2, P[P.length - 1][1]];
  layers.push({ id: 0, group: 'CHERRY', name: 'CHERRY_stem', bbox: bb, color: col, svg: `<path id="CHERRY_stem" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>` });
}
// gom nhóm theo thứ tự xuất hiện
const groups = [...new Set(layers.map(l => l.group))];
const svgOf = (only) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">\n` +
  (only ? '' : `<g id="BACKGROUND"><rect width="${W}" height="${H}" fill="${BG}"/></g>\n`) +
  (only ? only.svg : groups.map(g => `<g id="${g}">\n${layers.filter(l => l.group === g).map(l => '  ' + l.svg).join('\n')}\n</g>`).join('\n')) + '\n</svg>\n';
fs.writeFileSync(OUT + '/milkshake-layers.svg', svgOf());
const manifest = { canvas: { width: W, height: H, background: BG }, layers: layers.map(l => ({ name: l.name, group: l.group, traceId: l.id, color: l.color, bbox: l.bbox.map(v => +v.toFixed(1)), center: [+((l.bbox[0] + l.bbox[2]) / 2).toFixed(1), +((l.bbox[1] + l.bbox[3]) / 2).toFixed(1)], png: `png/${l.name}.png` })) };
fs.writeFileSync(OUT + '/manifest.json', JSON.stringify(manifest, null, 1));
// ảnh đánh số
const lab = svgOf().replace('</svg>', layers.map(l => `<text x="${f2((l.bbox[0] + l.bbox[2]) / 2)}" y="${f2((l.bbox[1] + l.bbox[3]) / 2 + 2)}" font-size="${l.bbox[2] - l.bbox[0] < 14 ? 5 : 7.5}" font-family="Arial" font-weight="700" text-anchor="middle" fill="#000" stroke="#fff" stroke-width=".9" paint-order="stroke">${l.id || 'S'}</text>`).join('') + '</svg>');
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
const br = await puppeteer.launch({ executablePath: exe, headless: true });
const shot = async (svg, file, scale, transparent) => { const pg = await br.newPage(); await pg.setViewport({ width: Math.round(W * scale), height: Math.round(H * scale) });
  await pg.setContent(`<body style="margin:0;background:transparent"><div style="width:${W * scale}px;height:${H * scale}px">${svg.replace(`width="${W}" height="${H}"`, `width="${W * scale}" height="${H * scale}"`)}</div></body>`);
  await pg.screenshot({ path: file, omitBackground: transparent }); await pg.close(); };
await shot(lab, OUT + '/labels.png', 3, false);
await shot(svgOf(), OUT + '/preview.png', 2.5, false);
if (WITH_PNG) { for (const l of layers) await shot(svgOf(l), `${OUT}/png/${l.name}.png`, 4, true); await shot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${BG}"/></svg>`, OUT + '/png/BACKGROUND.png', 1, false); }
await br.close();
console.log('layers', layers.length, 'nhóm', groups.join(','), WITH_PNG ? '(đã xuất PNG)' : '');
