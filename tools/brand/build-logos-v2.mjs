/* Vòng 2 logo "The Impossible Hour": phương án 1 "13th Tick" → baseline v2 (chủ kênh đã chọn) + v2a (gắt vừa) + v2b (gắt hẳn).
   Chạy: node tools/brand/build-logos-v2.mjs [--no-png]
   Ghi: brand/options/01-13th-tick-v2-baseline|v2a|v2b/ (mark, mark-small, lockup-horizontal, lockup-stacked, mono-white, mono-black)
        brand/options/compare.html|png (baseline | v2a | v2b). Bản vòng 1 giữ ở compare-round1.*; phương án 2, 3 không đụng.
   Màu CHỈ dùng token brief: text #E8ECEF, accent #35E0C2, warn #FFB020, bg #0A0D12 (warn trên logo là lệch so với brief 5.4, chủ kênh đã chọn).
   Chữ chuyển thành đường nét từ fonts/impossible-hour/barlow-condensed-latin-700-normal.woff (OFL). */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'brand', 'options');
const T = { bg: '#0A0D12', text: '#E8ECEF', accent: '#35E0C2', warn: '#FFB020' };
const COL = {
  full: { line: T.text, accent: T.accent, warn: T.warn, the: T.text, im: T.text, hour: T.accent, glow: true, tag: 'c' },
  white: { line: '#FFFFFF', accent: '#FFFFFF', warn: '#FFFFFF', the: '#FFFFFF', im: '#FFFFFF', hour: '#FFFFFF', glow: false, tag: 'w' },
  black: { line: '#000000', accent: '#000000', warn: '#000000', the: '#000000', im: '#000000', hour: '#000000', glow: false, tag: 'k' },
};

/* ---------- chữ → path (tự serialize lệnh path; không dùng toPathData) ---------- */
const fb = readFileSync(join(ROOT, 'fonts/impossible-hour/barlow-condensed-latin-700-normal.woff'));
const font = opentype.parse(fb.buffer.slice(fb.byteOffset, fb.byteOffset + fb.byteLength));
const n2 = (v) => String(+v.toFixed(2));
const pathD = (p) => p.commands.map((c) => c.type + [c.x1, c.y1, c.x2, c.y2, c.x, c.y].filter((v) => v !== undefined).map(n2).join(' ')).join('');
const capH1 = font.charToGlyph('H').getBoundingBox().y2 / font.unitsPerEm;
function textPath(str, size, x, y, tracking = 0) {
  let cx = x, d = ''; const sc = size / font.unitsPerEm;
  for (const ch of str) { const g = font.charToGlyph(ch); d += pathD(g.getPath(cx, y, size)); cx += g.advanceWidth * sc + tracking; }
  return { d, width: cx - x - tracking };
}
function wordmark(capMain, col) {
  const sM = capMain / capH1, capThe = capMain * 0.28, sT = capThe / capH1, g1 = capMain * 0.2, g2 = capMain * 0.12;
  const th = textPath('THE', sT, 0, capThe, sT * 0.4), im = textPath('IMPOSSIBLE', sM, 0, capThe + g1 + capMain, sM * 0.01),
    ho = textPath('HOUR', sM, 0, capThe + g1 + capMain + g2 + capMain, sM * 0.01);
  return { w: Math.max(th.width, im.width, ho.width), h: capThe + g1 + capMain + g2 + capMain,
    svg: (ox, oy) => `<g transform="translate(${n2(ox)} ${n2(oy)})"><path fill="${col.the}" d="${th.d}"/><path fill="${col.im}" d="${im.d}"/><path fill="${col.hour}" d="${ho.d}"/></g>` };
}

/* ---------- hình học (khung 512, tâm 256,256; góc từ 12 giờ, chiều kim đồng hồ) ---------- */
const rad = (d) => d * Math.PI / 180;
const pt = (r, deg, c = [256, 256]) => [c[0] + r * Math.sin(rad(deg)), c[1] - r * Math.cos(rad(deg))];
const P = (p) => `${n2(p[0])} ${n2(p[1])}`;
const ln = (p, q, w, c, extra = '') => `<line x1="${n2(p[0])}" y1="${n2(p[1])}" x2="${n2(q[0])}" y2="${n2(q[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"${extra}/>`;
const ring = (w, c, gapDeg = 0, at = 15) => gapDeg
  ? `<path d="M${P(pt(208, at + gapDeg / 2))} A208 208 0 1 1 ${P(pt(208, at - gapDeg / 2 + 360 - 360 + 0))}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/>`
  : `<circle cx="256" cy="256" r="208" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const sector = (r, a0, a1) => `M256 256 L${P(pt(r, a0))} A${r} ${r} 0 0 1 ${P(pt(r, a1))} Z`;
// mũi nhọn (tam giác) hướng ra ngoài tại góc theta: đáy ở rBase (nửa rộng hw), đỉnh ở rApex
function tip(theta, rBase, hw, rApex, c) {
  const b = pt(rBase, theta), pv = [Math.cos(rad(theta)) * hw, Math.sin(rad(theta)) * hw], a = pt(rApex, theta);
  return `<polygon points="${P([b[0] + pv[0], b[1] + pv[1]])} ${P(a)} ${P([b[0] - pv[0], b[1] - pv[1]])}" fill="${c}"/>`;
}
const hub = (r, hole, c) => `<path fill-rule="evenodd" fill="${c}" d="M${256 - r} 256a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0ZM${256 - hole} 256a${hole} ${hole} 0 1 1 ${2 * hole} 0a${hole} ${hole} 0 1 1 ${-2 * hole} 0Z"/>`;
const glowDef = (id, sd) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;

/* ---------- 3 biến thể mark ---------- */
function build(variant, col, small) {
  const id = `${variant}-${col.tag}${small ? 's' : 'f'}`, o = [], defs = [];
  const hourTicks = (w, rOut, rIn, rIn12, only4 = false) => {
    for (let i = 0; i < 12; i++) { if (only4 && i % 3) continue; o.push(ln(pt(rOut, i * 30), pt(i === 0 ? rIn12 : rIn, i * 30), w, col.line)); }
  };
  const cluster = (spec) => {   // cụm "vạch thừa": thân + mũi/chấm + kim + đuôi
    const s = [];
    s.push(ln(pt(spec.spikeIn, 15), pt(spec.spikeOut, 15), spec.spikeW, col.warn));
    s.push(spec.tip ? tip(15, spec.tip[0], spec.tip[1], spec.tip[2], col.warn) : `<circle cx="${n2(pt(238, 15)[0])}" cy="${n2(pt(238, 15)[1])}" r="${spec.dotR}" fill="${col.warn}"/>`);
    s.push(ln([256, 256], pt(spec.hand, 15), spec.handW, col.accent));
    if (spec.tail) s.push(ln([256, 256], pt(spec.tail, 195), spec.handW, col.accent));
    return s.join('');
  };
  const addCluster = (spec) => { if (col.glow && !small) { defs.push(glowDef(id + '-g', spec.glow)); o.push(`<g filter="url(#${id}-g)" opacity="0.9">${cluster(spec)}</g>`); } o.push(cluster(spec)); };
  const bands = (steps, c) => { // quạt bậc thang: các hình quạt chồng, bán kính tăng dần → độ đậm tăng dần ra ngoài
    steps.forEach(([r, op]) => o.push(`<path d="${sector(r, 0, 15)}" fill="${c}" opacity="${op}"/>`)); };

  if (variant === 'baseline') {
    if (!small) {
      defs.push(`<radialGradient id="${id}-sg" cx="256" cy="256" r="196" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col.accent}" stop-opacity="0"/><stop offset="1" stop-color="${col.accent}" stop-opacity="0.6"/></radialGradient>`);
      o.push(`<path d="${sector(196, 0, 15)}" fill="url(#${id}-sg)"/>`);
      for (let d = 6; d < 360; d += 6) if (d % 30) o.push(ln(pt(200, d), pt(190, d), 3, col.line, ' opacity="0.4"'));
    }
    o.push(ring(small ? 14 : 10, col.line));
    hourTicks(small ? 12 : 8, 196, 168, 152, small);
    addCluster(small ? { spikeIn: 150, spikeOut: 226, spikeW: 14, dotR: 10, hand: 134, handW: 12 }
                     : { spikeIn: 150, spikeOut: 226, spikeW: 10, dotR: 9, hand: 134, handW: 8, tail: 36, glow: 7 });
    if (!small) o.push(hub(13, 5, col.line)); else o.push(hub(16, 6, col.line));
  } else if (variant === 'v2a') {
    // gắt vừa: khe vòng + mũi nhọn + cạnh quạt sắc
    if (!small) {
      defs.push(`<radialGradient id="${id}-sg" cx="256" cy="256" r="196" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${col.accent}" stop-opacity="0.04"/><stop offset="0.5" stop-color="${col.accent}" stop-opacity="0.04"/><stop offset="0.5" stop-color="${col.accent}" stop-opacity="0.22"/><stop offset="0.78" stop-color="${col.accent}" stop-opacity="0.22"/><stop offset="0.78" stop-color="${col.accent}" stop-opacity="0.5"/><stop offset="1" stop-color="${col.accent}" stop-opacity="0.5"/></radialGradient>`);
      o.push(`<path d="${sector(196, 0, 15)}" fill="url(#${id}-sg)"/>`);
      o.push(ln([256, 256], pt(196, 15), 4, col.accent));   // cạnh dẫn sáng, đặc, tại 15°
      for (let d = 6; d < 360; d += 6) if (d % 30) o.push(ln(pt(200, d), pt(190, d), 3, col.line, ' opacity="0.4"'));
    }
    o.push(ring(small ? 14 : 12, col.line, small ? 20 : 9));
    hourTicks(small ? 12 : 11, 196, 172, 156, small);
    addCluster(small ? { spikeIn: 150, spikeOut: 228, spikeW: 14, tip: [226, 18, 252], hand: 134, handW: 12 }
                     : { spikeIn: 150, spikeOut: 228, spikeW: 11, tip: [226, 17, 250], hand: 134, handW: 9, tail: 36, glow: 6 });
    o.push(small ? hub(16, 6, col.line) : hub(14, 5, col.line));
  } else {   // v2b: gắt hẳn
    if (!small) {
      bands([[196, 0.1], [150, 0.18], [98, 0.28]].map(([r, op]) => [r, op]), col.accent);   // 3 bậc rõ nét, đậm dần ra mép
      o.push(ln([256, 256], pt(198, 15), 6, col.accent));
      o.push(ln(pt(196, 8), pt(150, 8), 8, col.warn, ' opacity="0.38"'));   // dư ảnh lệch 7°
    }
    o.push(ring(small ? 20 : 16, col.line, small ? 24 : 11));
    hourTicks(small ? 16 : 15, 198, 172, 150, small);
    addCluster(small ? { spikeIn: 140, spikeOut: 230, spikeW: 18, tip: [226, 24, 254], hand: 130, handW: 14 }
                     : { spikeIn: 140, spikeOut: 228, spikeW: 16, tip: [224, 23, 252], hand: 134, handW: 12, tail: 36, glow: 6 });
    o.push(small ? hub(19, 7, col.line) : hub(16, 6, col.line));
  }
  return (defs.length ? `<defs>${defs.join('')}</defs>` : '') + o.join('');
}

const VARIANTS = {
  '01-13th-tick-v2-baseline': { key: 'baseline', name: 'Baseline v2', note: 'bản chủ kênh đã chọn (mốc so sánh)' },
  '01-13th-tick-v2a': { key: 'v2a', name: 'v2a · vừa', note: 'khe vòng + mũi nhọn + cạnh quạt sắc' },
  '01-13th-tick-v2b': { key: 'v2b', name: 'v2b · gắt hẳn', note: 'nét dày, vạch vuông, quạt bậc, dư ảnh' },
};
const svgWrap = (w, h, body, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n2(w)} ${n2(h)}" width="${n2(w)}" height="${n2(h)}" role="img"><title>${title}</title>${body}</svg>\n`;

mkdirSync(OUT, { recursive: true });
for (const [dir, V] of Object.entries(VARIANTS)) {
  const d = join(OUT, dir); mkdirSync(d, { recursive: true });
  const title = 'The Impossible Hour – 13th Tick ' + V.name, W = (f, s) => writeFileSync(join(d, f), s);
  W('mark.svg', svgWrap(512, 512, build(V.key, COL.full, false), title + ' (mark)'));
  W('mark-small.svg', svgWrap(512, 512, build(V.key, COL.full, true), title + ' (mark, bản rút gọn <96px)'));
  const lockH = (col) => { const w = wordmark(124, col); return svgWrap(512 + 40 + w.w, 512, build(V.key, col, false) + w.svg(552, (512 - w.h) / 2), title + ' (lockup ngang)'); };
  W('lockup-horizontal.svg', lockH(COL.full));
  const w = wordmark(88, COL.full), W0 = Math.max(512, w.w);
  W('lockup-stacked.svg', svgWrap(W0, 512 + 36 + w.h, `<g transform="translate(${n2((W0 - 512) / 2)} 0)">${build(V.key, COL.full, false)}</g>` + w.svg((W0 - w.w) / 2, 548), title + ' (lockup xếp chồng)'));
  W('mono-white.svg', lockH(COL.white));
  W('mono-black.svg', lockH(COL.black));
}

/* ---------- compare.html ---------- */
const keys = Object.keys(VARIANTS);
const strip = (s) => s.replace(/<title>.*?<\/title>/, '').replace(/ width="[\d.]+" height="[\d.]+"/, '');
const markSvg = (dir, col, small) => strip(svgWrap(512, 512, build(VARIANTS[dir].key, col, small), ''));
const cell = (dir, bg, px, kind) => {
  const dark = bg === 'bg';
  let svg, style;
  if (kind === 'mark') { svg = markSvg(dir, dark ? COL.full : COL.black, px < 96); style = `width:${px}px;height:${px}px`; }
  else { svg = strip(readFileSync(join(OUT, dir, dark ? 'lockup-horizontal.svg' : 'mono-black.svg'), 'utf8')); style = `width:${px}px`; }
  return `<div class="c ${bg}"><div style="${style}">${svg}</div></div>`;
};
const row = (label, bg, px, kind) => `<tr><th>${label}</th>${keys.map((k) => `<td>${cell(k, bg, px, kind)}</td>`).join('')}</tr>`;
const rows = [];
for (const px of [512, 128, 48, 24]) rows.push(row(`${px}px · nền bg`, 'bg', px, 'mark'));
for (const px of [512, 128, 48, 24]) rows.push(row(`${px}px · nền trắng (đơn sắc đen)`, 'wh', px, 'mark'));
rows.push(row('lockup 480px · bg', 'bg', 480, 'lock'), row('lockup 120px · bg', 'bg', 120, 'lock'), row('lockup 480px · trắng', 'wh', 480, 'lock'), row('lockup 120px · trắng', 'wh', 120, 'lock'));
writeFileSync(join(OUT, 'compare.html'), `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>13th Tick – baseline v2 vs v2a vs v2b</title>
<style>
@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(../../fonts/impossible-hour/barlow-condensed-latin-700-normal.woff2) format('woff2')}
body{margin:0;background:#101319;color:#E8ECEF;font:14px/1.4 Arial,sans-serif;padding:28px 32px;width:1500px}
h1{font:700 30px 'Barlow Condensed',Arial Narrow,sans-serif;letter-spacing:.06em;margin:0 0 4px}
p.n{color:#9aa4ad;margin:0 0 18px;max-width:1200px}
table{border-collapse:separate;border-spacing:10px}
th{font:500 12px monospace;color:#9aa4ad;text-align:right;vertical-align:middle;width:130px}
td.h{font:700 22px 'Barlow Condensed',Arial Narrow,sans-serif;letter-spacing:.05em;text-align:center;padding-bottom:2px}
td.h small{display:block;font:400 12px Arial,sans-serif;color:#9aa4ad;letter-spacing:0}
.c{display:flex;align-items:center;justify-content:center;min-width:560px;padding:18px 0;border:1px solid #2a313b}
.c.bg{background:#0A0D12}.c.wh{background:#fff}
svg{display:block;width:100%;height:100%}
</style></head><body>
<h1>13TH TICK – BASELINE V2 · V2A · V2B</h1>
<p class="n">ĐỀ XUẤT, chờ chủ kênh chọn (chưa chốt). Nền tối: màu token (text #E8ECEF, accent #35E0C2, warn #FFB020). Nền trắng: bản đơn sắc đen (không dựa vào màu). Cỡ &lt;96px dùng bản rút gọn. Màu warn trên logo lệch brief 5.4 (chỉ nêu text + accent); chủ kênh đã chọn bản có warn cho đúng một điểm bất thường.</p>
<table>
<tr><th></th>${keys.map((k) => `<td class="h">${VARIANTS[k].name}<small>${VARIANTS[k].note}</small></td>`).join('')}</tr>
${rows.join('\n')}
</table></body></html>`);
console.log('SVG + compare.html →', OUT);

if (!process.argv.includes('--no-png')) {
  const { default: puppeteer } = await import('puppeteer-core');
  const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean).find((p) => existsSync(p));
  if (!exe) { console.error('Không tìm thấy Chrome/Edge (đặt CHROME_PATH) – bỏ qua compare.png'); process.exit(0); }
  const b = await puppeteer.launch({ executablePath: exe, headless: true });
  const pg = await b.newPage(); await pg.setViewport({ width: 1560, height: 900, deviceScaleFactor: 1 });
  await pg.goto('file:///' + join(OUT, 'compare.html').replace(/\\/g, '/'));
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: join(OUT, 'compare.png'), fullPage: true });
  await b.close(); console.log('compare.png xong');
}
