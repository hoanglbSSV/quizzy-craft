/* Sinh 3 phương án logo "The Impossible Hour" (SVG thuần, chữ đã chuyển thành đường nét) + compare.html/png.
   Chạy: node tools/brand/build-logos.mjs [--no-png]
   Thông số theo "scripts/impossible-hour/channel-brief.md" mục 5.4 (ĐỀ XUẤT, chờ chủ kênh chọn).
   Font: fonts/impossible-hour/barlow-condensed-latin-700-normal.woff (OFL). Không dùng ảnh AI. */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'brand', 'options');
const C = { bg: '#0A0D12', text: '#E8ECEF', accent: '#35E0C2', white: '#FFFFFF', black: '#000000' };

const fontBuf = readFileSync(join(ROOT, 'fonts/impossible-hour/barlow-condensed-latin-700-normal.woff'));
const font = opentype.parse(fontBuf.buffer.slice(fontBuf.byteOffset, fontBuf.byteOffset + fontBuf.byteLength));
const capH = (size) => { const g = font.charToGlyph('H'); return (g.getBoundingBox().y2) * size / font.unitsPerEm; };

/* ---------- chữ → path ---------- */
// tự serialize lệnh path (y đã hướng xuống), không dùng toPathData để tránh lệch quy ước lật trục/Z giữa các phiên bản
const n2 = (v) => String(+v.toFixed(2));
const pathD = (p) => p.commands.map((c) => c.type + [c.x1, c.y1, c.x2, c.y2, c.x, c.y].filter((v) => v !== undefined).map(n2).join(' ')).join('');
// trả {d, width}; baseline tại y; tracking tính bằng đơn vị (px SVG)
function textPath(str, size, x, y, tracking = 0) {
  let cx = x, d = '';
  const sc = size / font.unitsPerEm;
  for (const ch of str) {
    const g = font.charToGlyph(ch);
    d += pathD(g.getPath(cx, y, size));
    cx += g.advanceWidth * sc + tracking;
  }
  return { d, width: cx - x - tracking };
}

/* ---------- wordmark: THE / IMPOSSIBLE / HOUR ---------- */
// capMain = chiều cao chữ hoa dòng chính. THE cao 0,28 lần, giãn 0,4em. Trả các path + kích thước.
function wordmark(capMain, colors) {
  const sizeMain = capMain / (capH(1)), sizeThe = (capMain * 0.28) / capH(1);
  const gap1 = capMain * 0.2, gap2 = capMain * 0.12;
  const capThe = capMain * 0.28;
  const th = textPath('THE', sizeThe, 0, capThe, sizeThe * 0.4);
  const im = textPath('IMPOSSIBLE', sizeMain, 0, capThe + gap1 + capMain, sizeMain * 0.01);
  const ho = textPath('HOUR', sizeMain, 0, capThe + gap1 + capMain + gap2 + capMain, sizeMain * 0.01);
  const w = Math.max(th.width, im.width, ho.width), h = capThe + gap1 + capMain + gap2 + capMain;
  return { w, h, th, im, ho, svg: (ox, oy) =>
    `<g transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)})"><path fill="${colors.the}" d="${th.d}"/><path fill="${colors.im}" d="${im.d}"/><path fill="${colors.hour}" d="${ho.d}"/></g>` };
}

/* ---------- 3 mark (khung 512×512, tâm 256,256) ---------- */
const pt = (r, deg) => { const a = deg * Math.PI / 180; return [256 + r * Math.sin(a), 256 - r * Math.cos(a)]; };
const f2 = (n) => +n.toFixed(2);
const line = (p, q, sw, col, cap = 'butt') => `<line x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(q[0])}" y2="${f2(q[1])}" stroke="${col}" stroke-width="${sw}" stroke-linecap="${cap}"/>`;

const MARKS = {
  '1-13th-tick': {
    name: '13th Tick', idea: 'vạch giờ thừa giữa 12 và 1',
    mark(col, small) {
      const k = small ? 1.5 : 1, o = [];
      o.push(`<circle cx="256" cy="256" r="208" fill="none" stroke="${col.line}" stroke-width="${10 * (small ? 1.3 : 1)}"/>`);
      for (let i = 0; i < 12; i++) {
        const major4 = i % 3 === 0;
        if (small && !major4) continue;
        const rIn = i === 0 ? 152 : 168;
        o.push(line(pt(196, i * 30), pt(rIn, i * 30), 8 * k, col.line));
      }
      o.push(line(pt(216, 15), pt(150, 15), 10 * k, col.accent));
      o.push(line([256, 256], pt(130, 15), 8 * k, col.accent));
      o.push(`<circle cx="256" cy="256" r="${10 * (small ? 1.3 : 1)}" fill="${col.line}"/>`);
      return o.join('');
    },
  },
  '2-broken-horizon': {
    name: 'Broken Horizon', idea: 'Trái Đất đứt gãy, nửa trên lệch sang phải',
    mark(col, small) {
      const sw = small ? 18 : 12, fy = 232, dx = Math.sqrt(208 * 208 - 24 * 24), L = 256 - dx, R = 256 + dx, sh = 32;
      const o = [];
      o.push(`<path d="M${f2(L + sh)} ${fy} A208 208 0 0 1 ${f2(R + sh)} ${fy}" fill="none" stroke="${col.line}" stroke-width="${sw}"/>`);
      o.push(`<path d="M${f2(R)} ${fy} A208 208 0 1 1 ${f2(L)} ${fy}" fill="none" stroke="${col.line}" stroke-width="${sw}"/>`);
      o.push(line([48, fy], [464, fy], small ? 10 : 6, col.accent));
      if (!small) {
        for (const y of [212, 252]) o.push(line([14, y], [38, y], 3, col.accent));
        for (const y of [252, 272]) o.push(line([478, y], [502, y], 3, col.accent));
      }
      return o.join('');
    },
  },
  '3-quiet-signal': {
    name: 'Quiet Signal', idea: 'đường tín hiệu phẳng rồi một đỉnh nhọn ~70%',
    mark(col, small) {
      const pts = small ? [[140, 256], [296, 256], [310, 150], [324, 362], [338, 256], [380, 256]]
                        : [[96, 256], [300, 256], [312, 172], [324, 340], [336, 256], [416, 256]];
      const k = small ? 1.5 : 1;
      return `<circle cx="256" cy="256" r="208" fill="none" stroke="${col.line}" stroke-width="${10 * (small ? 1.3 : 1)}"/>` +
        `<polyline points="${pts.map((p) => p.join(' ')).join(' ')}" fill="none" stroke="${col.accent}" stroke-width="${10 * k}" stroke-linecap="round" stroke-linejoin="miter"/>`;
    },
  },
};

const COL = {
  full: { line: C.text, accent: C.accent, the: C.text, im: C.text, hour: C.accent },
  white: { line: C.white, accent: C.white, the: C.white, im: C.white, hour: C.white },
  black: { line: C.black, accent: C.black, the: C.black, im: C.black, hour: C.black },
};
const svgWrap = (w, h, body, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(w)} ${f2(h)}" width="${f2(w)}" height="${f2(h)}" role="img"><title>${title}</title>${body}</svg>\n`;

function build(slug, M) {
  const dir = join(OUT, slug); mkdirSync(dir, { recursive: true });
  const T = 'The Impossible Hour – ' + M.name;
  const W = (name, s) => writeFileSync(join(dir, name), s);
  W('mark.svg', svgWrap(512, 512, M.mark(COL.full, false), T + ' (mark)'));
  W('mark-small.svg', svgWrap(512, 512, M.mark(COL.full, true), T + ' (mark, bản rút gọn <96px)'));

  // lockup ngang: mark trái, 3 dòng chữ căn trái bên phải, căn giữa dọc theo mark
  const capMain = 124, wm = wordmark(capMain, COL.full), gap = 40;
  const lockH = (col, small) => {
    const w = wordmark(capMain, col);
    return svgWrap(512 + gap + w.w, 512, M.mark(col, small) + w.svg(512 + gap, (512 - w.h) / 2), T + ' (lockup ngang)');
  };
  W('lockup-horizontal.svg', lockH(COL.full, false));
  // lockup xếp chồng: mark trên, chữ dưới căn giữa (chữ rộng nhất = IMPOSSIBLE)
  const stack = (col) => {
    const w = wordmark(88, col), tw = w.w, W0 = Math.max(512, tw), gapS = 36;
    return svgWrap(W0, 512 + gapS + w.h,
      `<g transform="translate(${f2((W0 - 512) / 2)} 0)">${M.mark(col, false)}</g>` + w.svg((W0 - tw) / 2, 512 + gapS), T + ' (lockup xếp chồng)');
  };
  W('lockup-stacked.svg', stack(COL.full));
  W('mono-white.svg', lockH(COL.white, false));
  W('mono-black.svg', lockH(COL.black, false));
  void wm;
}

mkdirSync(OUT, { recursive: true });
for (const [slug, M] of Object.entries(MARKS)) build(slug, M);

/* ---------- compare.html ---------- */
const rd = (slug, f) => readFileSync(join(OUT, slug, f), 'utf8').replace(/<title>.*?<\/title>/, '').replace(/ width="[\d.]+" height="[\d.]+"/, '');
const slugs = Object.keys(MARKS);
const cell = (slug, bgc, px, kind) => {
  const dark = bgc === 'bg';
  // trên nền trắng: bản đơn sắc đen (màu token #E8ECEF/#35E0C2 không đọc được trên trắng)
  const file = kind === 'mark' ? (px < 96 ? 'mark-small.svg' : 'mark.svg') : kind === 'lock' ? (dark ? 'lockup-horizontal.svg' : 'mono-black.svg') : '';
  let svg = rd(slug, file);
  if (kind === 'mark' && !dark) svg = svg.replace(/#E8ECEF|#35E0C2/g, '#000000');
  const style = kind === 'mark' ? `width:${px}px;height:${px}px` : `width:${px}px`;
  return `<div class="c ${bgc}"><div style="${style}">${svg}</div></div>`;
};
const row = (label, bgc, px, kind) => `<tr><th>${label}</th>${slugs.map((s) => `<td>${cell(s, bgc, px, kind)}</td>`).join('')}</tr>`;
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>The Impossible Hour – 3 phương án logo</title>
<style>
body{margin:0;background:#101319;color:#E8ECEF;font:14px/1.4 Inter,Arial,sans-serif;padding:28px 32px;width:1500px}
h1{font:700 30px 'Barlow Condensed',Arial Narrow,sans-serif;letter-spacing:.06em;margin:0 0 4px}
p.n{color:#9aa4ad;margin:0 0 18px}
table{border-collapse:separate;border-spacing:10px}
th{font:500 12px monospace;color:#9aa4ad;text-align:right;vertical-align:middle;width:110px}
td.h{font:700 22px 'Barlow Condensed',Arial Narrow,sans-serif;letter-spacing:.05em;text-align:center;padding-bottom:2px}
td.h small{display:block;font:400 12px Inter,Arial,sans-serif;color:#9aa4ad;letter-spacing:0}
.c{display:flex;align-items:center;justify-content:center;min-width:560px;padding:18px 0;border:1px solid #2a313b}
.c.bg{background:#0A0D12}.c.wh{background:#fff}
svg{display:block;width:100%;height:100%}
</style></head><body>
<h1>THE IMPOSSIBLE HOUR – 3 PHƯƠNG ÁN LOGO</h1>
<p class="n">ĐỀ XUẤT, chờ chủ kênh chọn. Nền tối: màu token (#E8ECEF + #35E0C2). Nền trắng: bản đơn sắc đen (token sáng không đọc được trên trắng). Cỡ &lt;96px dùng bản rút gọn.</p>
<table>
<tr><th></th>${slugs.map((s) => `<td class="h">${s.split('-')[0]}. ${MARKS[s].name}<small>${MARKS[s].idea}</small></td>`).join('')}</tr>
${row('512px · nền bg', 'bg', 512, 'mark')}
${row('128px · nền bg', 'bg', 128, 'mark')}
${row('48px · nền bg', 'bg', 48, 'mark')}
${row('512px · nền trắng', 'wh', 512, 'mark')}
${row('128px · nền trắng', 'wh', 128, 'mark')}
${row('48px · nền trắng', 'wh', 48, 'mark')}
${row('lockup 480px · bg', 'bg', 480, 'lock')}
${row('lockup 120px · bg', 'bg', 120, 'lock')}
${row('lockup 480px · trắng', 'wh', 480, 'lock')}
${row('lockup 120px · trắng', 'wh', 120, 'lock')}
</table></body></html>`;
writeFileSync(join(OUT, 'compare.html'), html);
console.log('SVG + compare.html →', OUT);

if (!process.argv.includes('--no-png')) {
  const { default: puppeteer } = await import('puppeteer-core');
  const cands = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].filter(Boolean);
  const exe = cands.find((p) => existsSync(p));
  if (!exe) { console.error('Không tìm thấy Chrome/Edge (đặt CHROME_PATH) – bỏ qua compare.png'); process.exit(0); }
  const b = await puppeteer.launch({ executablePath: exe, headless: true });
  const pg = await b.newPage(); await pg.setViewport({ width: 1560, height: 900, deviceScaleFactor: 1 });
  await pg.goto('file:///' + join(OUT, 'compare.html').replace(/\\/g, '/'));
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: join(OUT, 'compare.png'), fullPage: true });
  await b.close(); console.log('compare.png xong');
}
