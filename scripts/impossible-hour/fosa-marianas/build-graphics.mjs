// Vẽ các đồ họa số liệu của video "Fosa de las Marianas" bằng code (SVG -> PNG 1920x1080).
// Chạy: node scripts/impossible-hour/fosa-marianas/build-graphics.mjs
// Ra: images/documentary/fosa-marianas/g-*.png + logo-card.png. Chữ dùng font cục bộ (Barlow Condensed, Inter).
import puppeteer from 'puppeteer-core';
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const OUT = join(ROOT, 'images/documentary/fosa-marianas');
mkdirSync(OUT, { recursive: true });
const FONTS = pathToFileURL(join(ROOT, 'documentary/fonts.css')).href;
const LOGO = readFileSync(join(ROOT, 'source/impossible-hour/fosa-marianas/source/logo.svg'), 'utf8');

const W = 'rgb(242,245,247)', RED = '#E01818', MUTED = '#8FA3B3', DIM = 'rgba(255,255,255,0.10)';
const chromePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => p && existsSync(p));
if (!chromePath) { console.error('Không tìm thấy Chrome/Edge (đặt CHROME_PATH).'); process.exit(1); }

const page = (body) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="${FONTS}">
<style>
html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#05080d}
body{font-family:Inter,'Segoe UI',Arial,sans-serif;color:${W};
  background:radial-gradient(ellipse at 30% 20%,#0d1b29 0%,#060b11 55%,#03060a 100%)}
svg{position:absolute;inset:0}
.t{font-family:'Barlow Condensed','Arial Narrow',sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.02em}
</style></head><body>${body}</body></html>`;

const T = (x, y, s, size, o = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${o.fill || W}" text-anchor="${o.anchor || 'start'}"
  font-family="${o.font === 'inter' ? 'Inter,sans-serif' : "'Barlow Condensed',sans-serif"}" font-weight="${o.weight || 700}"
  ${o.font === 'inter' ? '' : 'letter-spacing="1.5"'} ${o.op ? `opacity="${o.op}"` : ''}>${s}</text>`;
const title = (a, b) => T(96, 150, a, 104) + (b ? T(96, 205, b, 34, { font: 'inter', weight: 400, fill: MUTED }) : '');
const note = (s) => T(96, 1020, s, 24, { font: 'inter', weight: 400, fill: MUTED });
const grid = () => `<g stroke="${DIM}" stroke-width="1">${Array.from({ length: 20 }, (_, i) => `<line x1="${i * 96 + 96}" y1="0" x2="${i * 96 + 96}" y2="1080"/>`).join('')}${Array.from({ length: 11 }, (_, i) => `<line x1="0" y1="${i * 108}" x2="1920" y2="${i * 108}"/>`).join('')}</g>`;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/* ---------- v06: Everest / Burj Khalifa / torre Eiffel contra la profundidad ---------- */
function escala() {
  const y0 = 300, y1 = 1000, D = 10935, k = (y1 - y0) / D; // px por metro
  const cols = [{ x: 560, name: 'MONTE EVEREST' }, { x: 1010, name: 'BURJ KHALIFA' }, { x: 1460, name: 'TORRE EIFFEL' }];
  const cw = 300;
  const water = cols.map((c) => `<rect x="${c.x - cw / 2}" y="${y0}" width="${cw}" height="${y1 - y0}" fill="url(#wg)" stroke="rgba(255,255,255,.25)"/>`).join('');
  // Everest
  const eh = 8849 * k, ex = cols[0].x;
  const everest = `<polygon points="${ex - 140},${y1} ${ex - 20},${y1 - eh} ${ex + 20},${y1 - eh + 8} ${ex + 140},${y1}" fill="#cfd8de" opacity=".92"/>
    <line x1="${ex + 170}" y1="${y0}" x2="${ex + 170}" y2="${y1 - eh}" stroke="${RED}" stroke-width="3"/>
    ${T(ex, y1 + 52, '8.849 m', 42, { anchor: 'middle' })}
    <text x="${ex + 188}" y="${(y0 + y1 - eh) / 2 + 12}" font-size="30" fill="${RED}" font-family="Barlow Condensed" font-weight="700" letter-spacing="1.5">2.086 m</text>
    <text x="${ex + 188}" y="${(y0 + y1 - eh) / 2 + 44}" font-size="22" fill="${W}" font-family="Inter,sans-serif" font-weight="400">de agua encima</text>`;
  // Burj Khalifa x13
  const bh = 828 * k, bx = cols[1].x;
  let burj = '';
  for (let i = 0; i < 13; i++) burj += `<rect x="${bx - 40}" y="${y1 - (i + 1) * bh + 1.5}" width="80" height="${bh - 3}" fill="${i % 2 ? '#cfd8de' : '#aebcc6'}"/>`;
  burj += T(bx, y1 + 52, '828 m × 13', 42, { anchor: 'middle' });
  // Eiffel x33
  const fh = 330 * k, fx = cols[2].x;
  let eiffel = '';
  for (let i = 0; i < 33; i++) eiffel += `<polygon points="${fx - 36},${y1 - i * fh - 0.5} ${fx},${y1 - (i + 1) * fh + 1} ${fx + 36},${y1 - i * fh - 0.5}" fill="${i % 2 ? '#cfd8de' : '#aebcc6'}"/>`;
  eiffel += T(fx, y1 + 52, '330 m × 33', 42, { anchor: 'middle' });
  const names = cols.map((c) => T(c.x, y0 - 22, c.name, 38, { anchor: 'middle', fill: MUTED })).join('');
  // eje de profundidad
  let ticks = '';
  for (let d = 0; d <= 10000; d += 2000) ticks += `<line x1="268" y1="${y0 + d * k}" x2="290" y2="${y0 + d * k}" stroke="${W}" stroke-width="2"/>${T(256, y0 + d * k + 9, fmt(d), 26, { anchor: 'end', font: 'inter', weight: 600 })}`;
  const surface = `<line x1="268" y1="${y0}" x2="1700" y2="${y0}" stroke="rgba(255,255,255,.4)" stroke-dasharray="6 8"/>`;
  const bottom = `<line x1="268" y1="${y1}" x2="1700" y2="${y1}" stroke="${RED}" stroke-width="3"/>${T(1720, y1 + 10, 'FONDO', 30, { fill: RED })}`;
  return `<svg width="1920" height="1080"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14425c"/><stop offset=".45" stop-color="#0a2231"/><stop offset="1" stop-color="#02060a"/></linearGradient></defs>
    ${grid()}${title('Challenger Deep', 'Casi 11.000 metros bajo la superficie')}
    ${water}${everest}${burj}${eiffel}${names}${ticks}${surface}${bottom}${note('Ilustración a escala aproximada.')}</svg>`;
}

/* ---------- v10: presión ---------- */
function presion() {
  const x0 = 380, y0 = 270, y1 = 960, D = 11000, k = (y1 - y0) / D;
  const maxW = 760;
  const wedge = `<polygon points="${x0},${y0} ${x0},${y1} ${x0 + maxW},${y1}" fill="url(#pg)" stroke="${RED}" stroke-width="3"/>`;
  let ticks = '';
  for (let d = 0; d <= 10000; d += 2000) ticks += `<line x1="${x0 - 22}" y1="${y0 + d * k}" x2="${x0}" y2="${y0 + d * k}" stroke="${W}" stroke-width="2"/>${T(x0 - 32, y0 + d * k + 9, fmt(d), 26, { anchor: 'end', font: 'inter', weight: 600 })}`;
  const pts = [[10, '10 m  →  2 atm'], [1000, '1.000 m  →  ≈ 100 atm'], [5000, '5.000 m  →  ≈ 500 atm']];
  let marks = pts.map(([d, s]) => {
    const y = y0 + d * k, wd = (d / D) * maxW;
    return `<circle cx="${x0 + wd}" cy="${y}" r="9" fill="${W}"/><line x1="${x0 + wd + 12}" y1="${y}" x2="${x0 + wd + 70}" y2="${y}" stroke="${W}" opacity=".5"/>${T(x0 + wd + 84, y + 11, s, 30, { font: 'inter', weight: 600 })}`;
  }).join('');
  marks += `<circle cx="${x0 + maxW}" cy="${y1}" r="12" fill="${RED}"/>`;
  const right = `${T(1500, 470, '+1 atm', 150, { anchor: 'middle' })}${T(1500, 530, 'cada 10 metros', 40, { anchor: 'middle', fill: MUTED, font: 'inter', weight: 400 })}
    <rect x="1380" y="640" width="240" height="2" fill="rgba(255,255,255,.25)"/>
    ${T(1500, 760, '> 1.000 atm', 98, { anchor: 'middle', fill: RED })}${T(1500, 815, 'en el fondo de la fosa', 36, { anchor: 'middle', fill: MUTED, font: 'inter', weight: 400 })}
    ${T(1500, 900, '> 1 tonelada sobre cada cm²', 38, { anchor: 'middle', font: 'inter', weight: 600 })}`;
  return `<svg width="1920" height="1080"><defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14425c" stop-opacity=".6"/><stop offset="1" stop-color="#E01818" stop-opacity=".55"/></linearGradient></defs>
    ${grid()}${title('Presión', 'Profundidad (m) frente a presión (atm)')}<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${W}" stroke-width="2"/>
    ${wedge}${ticks}${marks}${right}${note('Ilustración. 1 atm = presión al nivel del mar.')}</svg>`;
}

/* ---------- v11: vaso de espuma ---------- */
function vaso() {
  const cup = (cx, base, h, wTop, wBot, col, dash) => `<polygon points="${cx - wTop / 2},${base - h} ${cx + wTop / 2},${base - h} ${cx + wBot / 2},${base} ${cx - wBot / 2},${base}" fill="rgba(255,255,255,.07)" stroke="${col}" stroke-width="5" stroke-linejoin="round" ${dash ? 'stroke-dasharray="10 8"' : ''}/>
    <ellipse cx="${cx}" cy="${base - h}" rx="${wTop / 2}" ry="${wTop * 0.06}" fill="none" stroke="${col}" stroke-width="4"/>
    ${[0.3, 0.55, 0.8].map((f) => `<line x1="${cx - (wTop + (wBot - wTop) * f) / 2 + 12}" y1="${base - h + h * f}" x2="${cx + (wTop + (wBot - wTop) * f) / 2 - 12}" y2="${base - h + h * f}" stroke="${col}" opacity=".25"/>`).join('')}`;
  return `<svg width="1920" height="1080"><defs><marker id="ar" markerWidth="12" markerHeight="12" refX="6" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 Z" fill="${RED}"/></marker></defs>
    ${grid()}${title('Vaso de espuma', 'Antes y después de bajar al fondo de la fosa')}
    ${cup(560, 850, 460, 330, 250, W)}
    ${T(560, 920, 'EN LA SUPERFICIE', 40, { anchor: 'middle' })}${T(560, 965, '≈ 10 cm', 28, { anchor: 'middle', font: 'inter', weight: 400, fill: MUTED })}
    <line x1="820" y1="640" x2="1260" y2="640" stroke="${RED}" stroke-width="6" marker-end="url(#ar)"/>
    ${T(1040, 600, '10.935 m', 52, { anchor: 'middle' })}${T(1040, 700, '↓ presión', 34, { anchor: 'middle', fill: RED, font: 'inter', weight: 600 })}
    ${cup(1490, 850, 105, 78, 58, RED)}
    ${T(1490, 920, 'EN EL FONDO', 40, { anchor: 'middle', fill: RED })}${T(1490, 965, 'del tamaño de un dedal', 28, { anchor: 'middle', font: 'inter', weight: 400, fill: MUTED })}
    ${note('Ilustración: proporciones aproximadas.')}</svg>`;
}

/* ---------- v14: subducción ---------- */
function subduccion() {
  return `<svg width="1920" height="1080"><defs>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e2f45"/><stop offset="1" stop-color="#071622"/></linearGradient>
      <linearGradient id="mantle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1712"/><stop offset="1" stop-color="#1b0907"/></linearGradient>
      <marker id="a2" markerWidth="12" markerHeight="12" refX="6" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 Z" fill="${W}"/></marker></defs>
    <rect x="0" y="0" width="1920" height="600" fill="url(#sea)" opacity=".7"/>
    <path d="M0,600 L850,600 L1010,540 L1920,540 L1920,1080 L0,1080 Z" fill="url(#mantle)"/>
    <path d="M110,565 L840,565 Q990,565 1070,650 L1560,1010" fill="none" stroke="#35566e" stroke-width="74" stroke-linejoin="round"/>
    <path d="M110,565 L840,565 Q990,565 1070,650 L1560,1010" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="3" stroke-dasharray="14 10" stroke-linejoin="round"/>
    <rect x="1010" y="470" width="910" height="78" fill="#5b6770"/>
    <line x1="1010" y1="470" x2="1920" y2="470" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
    <line x1="180" y1="640" x2="560" y2="640" stroke="${W}" stroke-width="5" marker-end="url(#a2)"/>
    <line x1="1760" y1="420" x2="1560" y2="420" stroke="${W}" stroke-width="5" marker-end="url(#a2)" opacity=".7"/>
    <polygon points="930,520 990,520 960,574" fill="${RED}"/>
    <line x1="960" y1="500" x2="960" y2="330" stroke="${RED}" stroke-width="3"/>
    ${title('Subducción')}
    ${T(960, 300, 'FOSA DE LAS MARIANAS', 54, { anchor: 'middle', fill: RED })}
    ${T(190, 700, 'PLACA DEL PACÍFICO', 44)}${T(190, 742, 'vieja y pesada: se hunde', 28, { font: 'inter', weight: 400, fill: MUTED })}
    ${T(1780, 360, 'PLACA DE LAS MARIANAS', 44, { anchor: 'end' })}
    <g transform="translate(1260,880) rotate(40)">${T(0, 0, 'SE HUNDE HACIA EL INTERIOR', 34, { anchor: 'middle', fill: W })}</g>
    ${T(1780, 1020, 'MANTO', 40, { anchor: 'end', fill: '#b9705f' })}
    ${note('Ilustración esquemática, sin escala.')}</svg>`;
}

/* ---------- v15: Gran Cañón vs fosa ---------- */
function canon() {
  const top = 300, k = 580 / 10.935; // px por km
  const vee = (cx, depthKm, half, col) => `<path d="M${cx - half},${top} L${cx - half * 0.12},${top + depthKm * k} L${cx + half * 0.12},${top + depthKm * k} L${cx + half},${top} Z" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="5" stroke-linejoin="round"/>`;
  return `<svg width="1920" height="1080">${grid()}${title('La herida de la Tierra', 'Corte transversal a la misma escala')}
    <line x1="150" y1="${top}" x2="1770" y2="${top}" stroke="rgba(255,255,255,.4)" stroke-dasharray="6 8"/>
    ${vee(520, 1.8, 250, W)}
    ${T(520, top + 1.8 * k + 70, 'GRAN CAÑÓN', 48, { anchor: 'middle' })}${T(520, top + 1.8 * k + 112, 'menos de 2 km de profundidad', 30, { anchor: 'middle', font: 'inter', weight: 400, fill: MUTED })}
    ${vee(1260, 10.935, 360, RED)}
    ${T(1260, top + 10.935 * k + 52, 'FOSA DE LAS MARIANAS', 48, { anchor: 'middle', fill: RED })}${T(1260, top + 10.935 * k + 92, 'casi 11 km de profundidad', 30, { anchor: 'middle', font: 'inter', weight: 400, fill: MUTED })}
    ${T(1830, 150, '2.550 km de largo', 64, { anchor: 'end' })}${T(1830, 205, '≈ 70 km de ancho', 44, { anchor: 'end', fill: RED })}
    ${note('Ilustración esquemática: la forma real de ambos cortes es más irregular.')}</svg>`;
}

/* ---------- v16: zonas de profundidad ---------- */
function profundidad() {
  const y0 = 200, y1 = 960, D = 10935, k = (y1 - y0) / D, cx = 780, cw = 200;
  const z = [[0, 200, '#1d6f94', 'ZONA DE LUZ', 'hasta 200 m: aún llega algo de luz', 246, 4],
    [200, 1000, '#0d3347', 'PENUMBRA', 'hacia 1.000 m casi no queda luz', 338, 40],
    [1000, 6000, '#06151f', 'OSCURIDAD TOTAL', 'desde 1.000 m', 560, 86],
    [6000, D, '#2a0c0e', 'ZONA HADAL', 'desde 6.000 m · nombre de Hades', 810, 0]];
  let out = '';
  z.forEach(([a, b, col, name, sub, ly, dy], i) => {
    const ya = y0 + a * k, yb = y0 + b * k, last = i === 3, mid = (ya + yb) / 2;
    out += `<rect x="${cx - cw / 2}" y="${ya}" width="${cw}" height="${yb - ya}" fill="${col}" stroke="${last ? RED : 'rgba(255,255,255,.3)'}" stroke-width="${last ? 4 : 1}"/>`;
    out += `<polyline points="${cx + cw / 2},${Math.min(mid, ya + 8)} ${cx + cw / 2 + 40},${Math.min(mid, ya + 8)} ${cx + cw / 2 + 70},${ly - 12}" fill="none" stroke="rgba(255,255,255,.4)"/>`;
    out += T(cx + cw / 2 + 84, ly, name, last ? 62 : 46, { fill: last ? RED : W });
    out += T(cx + cw / 2 + 84, ly + 40, sub, 26, { font: 'inter', weight: 400, fill: MUTED });
    out += T(cx - cw / 2 - 24, (i === 3 ? ya + 9 : y0 + dy + 9), fmt(a) + ' m', 26, { anchor: 'end', font: 'inter', weight: 600 });
    if (i && i < 3) out += `<polyline points="${cx - cw / 2},${ya} ${cx - cw / 2 - 12},${ya} ${cx - cw / 2 - 18},${y0 + dy}" fill="none" stroke="rgba(255,255,255,.4)"/>`;
  });
  out += T(cx - cw / 2 - 24, y1 + 9, 'casi 11.000 m', 26, { anchor: 'end', font: 'inter', weight: 600, fill: RED });
  return `<svg width="1920" height="1080">${grid()}${title('Baja capa por capa')}${out}${note('Ilustración: escala de profundidad lineal; las capas superiores se ven muy delgadas.')}</svg>`;
}

/* ---------- v28: waffle 27 % ---------- */
function waffle() {
  const s = 66, g = 10, x0 = 140, y0 = 250;
  let cells = '';
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, on = i < 27;
    cells += `<rect x="${x0 + c * (s + g)}" y="${y0 + r * (s + g)}" width="${s}" height="${s}" rx="4" fill="${on ? W : 'rgba(255,255,255,0.06)'}" stroke="${on ? 'none' : 'rgba(255,255,255,.18)'}"/>`;
  }
  return `<svg width="1920" height="1080">${grid()}${title('El fondo del mar', 'Cada cuadro = 1 % del fondo marino')}${cells}
    ${T(1130, 480, '≈ 27 %', 230, { fill: RED })}
    ${T(1130, 560, 'del fondo marino está cartografiado', 42, { font: 'inter', weight: 600 })}${T(1130, 610, 'con buen detalle', 42, { font: 'inter', weight: 600 })}
    ${T(1130, 720, 'El resto sigue sin mapa.', 40, { font: 'inter', weight: 400, fill: MUTED })}
    ${note('Cifra aproximada (proyecto Seabed 2030); se actualiza cada año.')}</svg>`;
}

/* ---------- tarjeta de logo (¿) ---------- */
function logoCard() {
  const inner = LOGO.replace(/<rect[^>]*\/>/, '').replace('width="400" height="400"', 'width="440" height="440"');
  return `<div style="position:absolute;left:740px;top:320px;width:440px;height:440px">${inner}</div>`;
}

const jobs = { 'g-escala': escala(), 'g-presion': presion(), 'g-vaso': vaso(), 'g-subduccion': subduccion(), 'g-canon': canon(), 'g-profundidad': profundidad(), 'g-mapa-27': waffle(), 'logo-card': logoCard() };
const only = process.argv.slice(2);
const browser = await puppeteer.launch({ executablePath: chromePath, headless: true });
const pg = await browser.newPage();
await pg.setViewport({ width: 1920, height: 1080 });
for (const [name, body] of Object.entries(jobs)) {
  if (only.length && !only.includes(name)) continue;
  await pg.setContent(page(body), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: join(OUT, name + '.png') });
  console.log('ok', name);
}
await browser.close();
