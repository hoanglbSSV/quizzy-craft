import {
  appear, black, box, center, circle, drafting, footageTitle, gold, group, heading, ink, kicker,
  label, muted, note, orange, panel, path, photoLayer, photoScene, scrim, small, svgFor, wide,
} from '../../tools/short-art.mjs';

const register = (name, module) => { window.DOC_GFX[`gcans-tokio-${name}`] = module; };
const water = '#38bdf8';
const waterDeep = '#1c7fb5';
const lerp = (a, b, q) => a + (b - a) * q;

register('hold', footageTitle());
register('cover', photoScene({ color: gold, titles: ['BEI TOKIO', 'FLUTKATHEDRALE'], tag: 'KASUKABE', coverTag: 'WELTKOMPASS  /  JAPAN' }));

// Ảnh toàn khung, chữ hiện từng dòng đúng từ; dòng có `count` đếm số tăng dần.
register('photo', {
  build(root, p, A, shot) {
    const image = photoLayer(root, { focal: p.focal }, A, shot);
    if (p.imageHeight) {
      root.style.backgroundColor = '#0b1726';
      image.style.bottom = 'auto';
      image.style.height = `${p.imageHeight}px`;
    }
    if (p.brightness) image.style.filter = `brightness(${p.brightness}) contrast(1.05) saturate(.94)`;
    const svg = svgFor(root, A);
    scrim(A, svg, `photo-${shot.id}`, p.scrim || [[0, 0.58], [0.25, 0.08], [0.46, 0.04], [0.66, 0.78], [1, 0.99]]);
    if (p.tag) kicker(A, svg, p.tag, 81, p.tagY || 274, p.tagColor || gold);
    const y0 = p.y0 || 1050;
    const lines = (p.lines || []).map((line, i) => {
      const g = group(A, svg);
      const y = y0 + (line.dy ?? i * 112);
      const size = line.size || 96;
      const node = label(A, g, line.text, 76, y, size, { ...wide, 'letter-spacing': size < 80 ? -1.2 : -5, fill: line.ink ? ink : gold });
      if (line.sub) label(A, g, line.sub, 81, y + 58, 33, small);
      return { g, node, line };
    });
    const credit = shot.media.photo.credit;
    if (credit) label(A, svg, `Foto: ${credit}`, 83, 1385, 27, { ...small, fill: '#e3e9f0' });
    return { image, lines };
  },
  update({ image, lines }, t, A, shot) {
    const q = A.clamp((t - shot.start) / (shot.end - shot.start));
    image.style.transform = `scale(${1 + 0.115 * q})`;
    for (const { g, node, line } of lines) {
      appear(A, g, t, line.at ?? shot.start);
      if (line.count !== undefined) {
        node.textContent = `${Math.round(line.count * A.ease('out', (t - line.at) / 0.7))}${line.suffix || ''}`;
      }
    }
  },
});

// Bản đồ vùng Kantō dựng từ NOAA ETOPO: nền relief + lớp "Tiefland", quay camera theo shot.
const rel = { west: 138.5, east: 141.1, south: 34.8, north: 37.1, w: 1346, h: 1483 };
const project = (lon, lat) => [(lon - rel.west) / (rel.east - rel.west) * rel.w, (rel.north - lat) / (rel.north - rel.south) * rel.h];
const view = { x: 64, y: 470, w: 952, h: 745 };
const edogawa = [[139.80, 36.10], [139.84, 36.03], [139.86, 35.95], [139.88, 35.88], [139.90, 35.80], [139.89, 35.72], [139.86, 35.66]];
const arakawa = [[139.50, 36.08], [139.60, 35.99], [139.69, 35.90], [139.75, 35.81], [139.80, 35.74], [139.82, 35.67]];
const spiral = Array.from({ length: 64 }, (_, i) => {
  const a = i / 63 * Math.PI * 4.2;
  const r = 6 + 5.2 * a;
  return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join('');

register('map', {
  build(root, p, A, shot) {
    const svg = drafting(root, A, '#1e3049');
    const flood = p.mode === 'flood';
    heading(A, svg, flood ? 'KANTŌ-EBENE · JAPAN' : 'KASUKABE · SAITAMA', [flood ? 'Tokio liegt tief' : 'Nördlich von Tokio']);
    const defs = A.svgEl('defs', {}, svg);
    const clip = A.svgEl('clipPath', { id: `kanto-${shot.id}` }, defs);
    box(A, clip, view.x, view.y, view.w, view.h, 'white', { rx: 18 });
    const port = group(A, svg, { 'clip-path': `url(#kanto-${shot.id})` });
    const earth = group(A, port);
    A.svgEl('image', { href: A.media(shot, 'map').src, x: 0, y: 0, width: rel.w, height: rel.h }, earth);
    const lowland = A.svgEl('image', { href: A.media(shot, 'low').src, x: 0, y: 0, width: rel.w, height: rel.h, opacity: 0 }, earth);
    const overlay = group(A, port);
    const rivers = [edogawa, arakawa].map((line, i) => path(A, overlay, '', {
      stroke: i ? '#9fd8f0' : water, 'stroke-width': i ? 3 : 5, 'stroke-opacity': i ? 0.7 : 0.95,
    }));
    const edoLabel = label(A, overlay, 'Edogawa', 0, 0, 30, { fill: water, 'paint-order': 'stroke', stroke: black, 'stroke-width': 6 });
    const tokyo = group(A, overlay);
    circle(A, tokyo, 0, 0, 9, { fill: ink, stroke: black, 'stroke-width': 3 });
    label(A, tokyo, 'Tokio', -22, 12, 34, { fill: ink, 'text-anchor': 'end', 'paint-order': 'stroke', stroke: black, 'stroke-width': 7 });
    const kasukabe = group(A, overlay);
    const halo = circle(A, kasukabe, 0, 0, 30, { fill: orange, 'fill-opacity': 0.30, stroke: orange, 'stroke-width': 2.5 });
    circle(A, kasukabe, 0, 0, 10, { fill: gold, stroke: black, 'stroke-width': 3 });
    label(A, kasukabe, 'Kasukabe', 30, -20, 36, { fill: gold, 'paint-order': 'stroke', stroke: black, 'stroke-width': 7 });
    const storm = group(A, overlay);
    const swirl = group(A, storm);
    path(A, swirl, spiral, { stroke: '#e6f3ff', 'stroke-width': 7, 'stroke-opacity': 0.95 });
    path(A, swirl, spiral, { stroke: water, 'stroke-width': 3, transform: 'rotate(120)', 'stroke-opacity': 0.9 });
    circle(A, swirl, 0, 0, 7, { fill: '#e6f3ff' });
    label(A, storm, 'TAIFUN', 0, -66, 27, { ...center, fill: '#e6f3ff', 'letter-spacing': 3, 'paint-order': 'stroke', stroke: black, 'stroke-width': 7 });
    box(A, svg, view.x, view.y, view.w, view.h, 'none', { rx: 18, stroke: '#6c859b', 'stroke-width': 2 });

    const legend = group(A, svg);
    panel(A, legend, 81, 1262, 918, 92, '#406a86');
    box(A, legend, 112, 1290, 38, 36, water, { rx: 6, opacity: 0.85 });
    label(A, legend, 'Tiefland unter 12 m', 172, 1326, 38, { 'font-weight': 700 });
    const title = group(A, svg);
    panel(A, title, 81, 1252, 918, 112, '#aa8e24');
    label(A, title, 'G-CANS', 112, 1334, 88, { ...wide, fill: gold, 'letter-spacing': -3 });
    label(A, title, 'Metropolitan Area Outer', 480, 1306, 28, small);
    label(A, title, 'Underground Discharge Channel', 480, 1342, 28, small);
    note(A, svg, flood ? 'Relief: NOAA ETOPO 2022 · Flussverlauf schematisch' : 'Relief: NOAA ETOPO 2022 · Lage und Fluss schematisch', 83, 1400);
    return { earth, lowland, rivers, edoLabel, tokyo, kasukabe, halo, storm, swirl, legend, title };
  },
  update(S, t, A, shot) {
    const p = shot.params;
    const flood = p.mode === 'flood';
    const q = A.ease('inOutSine', (t - shot.start) / (shot.end - shot.start));
    const [lon, lat, zoom] = p.cam.from.map((value, i) => lerp(value, p.cam.to[i], q));
    const [cx, cy] = project(lon, lat);
    S.earth.setAttribute('transform', `translate(${view.x + view.w / 2} ${view.y + view.h * 0.5}) scale(${zoom}) translate(${-cx} ${-cy})`);
    const screen = (lo, la) => {
      const [x, y] = project(lo, la);
      return [view.x + view.w / 2 + (x - cx) * zoom, view.y + view.h * 0.5 + (y - cy) * zoom];
    };
    [edogawa, arakawa].forEach((line, i) => {
      S.rivers[i].setAttribute('d', line.map(([lo, la], j) => `${j ? 'L' : 'M'}${screen(lo, la).map((n) => n.toFixed(1)).join(' ')}`).join(''));
    });
    const [ex, ey] = screen(139.89, 35.78);
    S.edoLabel.setAttribute('x', ex + 18);
    S.edoLabel.setAttribute('y', ey);
    S.edoLabel.setAttribute('opacity', flood ? 0.0 : A.ease('out', (t - shot.start) / 0.6));
    const [tx, ty] = screen(139.69, 35.68);
    S.tokyo.setAttribute('transform', `translate(${tx} ${ty})`);
    const [kx, ky] = screen(139.75, 35.98);
    S.kasukabe.setAttribute('transform', `translate(${kx} ${ky})`);
    S.kasukabe.setAttribute('opacity', flood ? 0 : A.ease('out', (t - shot.start - 0.3) / 0.5));
    S.halo.setAttribute('r', 24 + 16 * A.ease('out', ((t - shot.start) % 1.1) / 1.1));
    if (flood) {
      const rise = A.ease('out', (t - p.low) / 1.0);
      const surge = A.ease('inOutSine', (t - p.flood) / 1.3);
      S.lowland.setAttribute('opacity', 0.62 * rise + 0.38 * surge);
      appear(A, S.legend, t, p.low, 0.4);
      const run = A.clamp((t - p.storm) / (p.flood - p.storm + 0.4));
      const from = screen(140.62, 35.02);
      const to = screen(140.08, 35.27);
      const sx = lerp(from[0], to[0], run);
      const sy = lerp(from[1], to[1], run);
      S.storm.setAttribute('transform', `translate(${sx} ${sy}) scale(1.7)`);
      S.storm.setAttribute('opacity', A.ease('out', (t - p.storm) / 0.4) * (1 - 0.7 * surge));
      S.swirl.setAttribute('transform', `rotate(${(t - p.storm) * 140})`);
      S.title.setAttribute('opacity', 0);
    } else {
      S.lowland.setAttribute('opacity', 0.62);
      S.storm.setAttribute('opacity', 0);
      S.legend.setAttribute('opacity', 0);
      appear(A, S.title, t, p.name, 0.34);
    }
  },
});

// Mặt cắt minh hoạ: 5 giếng, tượng Nữ thần Tự do làm thước đo, hầm > 6 km.
function statue(A, root, x, y, scale) {
  const g = group(A, root, { transform: `translate(${x} ${y}) scale(${scale})` });
  const line = { fill: '#f1c93b', stroke: '#2b2410', 'stroke-width': 2.2 };
  path(A, g, 'M-11 0 L-13 -42 L-7 -63 L7 -63 L13 -42 L11 0Z', line);
  path(A, g, 'M5 -59 L16 -88 L21 -85 L11 -55Z', line);
  path(A, g, 'M-17 -52 h9 v14 h-9Z', line);
  circle(A, g, 0, -71, 7, line);
  path(A, g, 'M-7 -76 L-12 -84 M-3 -78 L-5 -88 M1 -78 L3 -88 M5 -76 L10 -84', { stroke: '#f1c93b', 'stroke-width': 2.4 });
  path(A, g, 'M19 -88 q-2 -10 2 -16 q4 6 1 16Z', { fill: '#ff9d2e' });
  return g;
}

const siloX = [150, 330, 510, 690, 870];
const groundY = 660;
const siloTop = 690;
const siloBottom = 1060;
const siloWidth = 104;
register('section', {
  build(root, p, A) {
    const svg = drafting(root, A, '#22334a');
    heading(A, svg, 'G-CANS · SCHEMATISCHER SCHNITT', ['Fünf Betonsilos']);
    box(A, svg, 64, groundY, 952, 470, '#142238');
    path(A, svg, `M64 ${groundY}H1016`, { stroke: '#6a8198', 'stroke-width': 3 });
    const silos = siloX.map((x) => {
      const g = group(A, svg);
      box(A, g, x - siloWidth / 2, siloTop, siloWidth, siloBottom - siloTop, '#0d1a2c', { stroke: '#5a7694', 'stroke-width': 3, rx: 6 });
      const fill = box(A, g, x - siloWidth / 2 + 3, siloBottom - 3, siloWidth - 6, 0, waterDeep, { opacity: 0.9 });
      path(A, svg, `M${x} ${groundY}V${siloTop}`, { stroke: '#5a7694', 'stroke-width': 3 });
      return { g, fill };
    });
    const tunnel = group(A, svg);
    box(A, tunnel, 90, siloBottom, 920, 62, '#0b2a43', { stroke: '#5a7694', 'stroke-width': 3, rx: 10 });
    const flow = path(A, tunnel, `M104 ${siloBottom + 31}H996`, { stroke: water, 'stroke-width': 9, 'stroke-dasharray': '36 28', opacity: 0.9 });
    path(A, tunnel, `M960 ${siloBottom + 12}l34 19-34 19`, { stroke: ink, 'stroke-width': 5 });
    label(A, tunnel, 'zum Edogawa', 1000, siloBottom + 106, 30, { fill: water, 'text-anchor': 'end' });
    const lady = group(A, svg);
    statue(A, lady, siloX[0], siloBottom - 6, 2.7);
    label(A, lady, 'Freiheitsstatue', siloX[0] - 52, siloBottom - 330, 28, { fill: gold, 'font-weight': 700 });
    label(A, lady, '46 m', siloX[0] - 52, siloBottom - 296, 28, small);
    const length = group(A, svg);
    path(A, length, `M100 ${siloBottom + 150}v22H996v-22`, { stroke: gold, 'stroke-width': 5 });
    const km = label(A, length, '> 0 KM', 540, siloBottom + 290, 120, { ...wide, ...center, fill: gold, 'letter-spacing': -3 });
    note(A, svg, 'Schematisch · nicht maßstabsgetreu · Quelle: MLIT Edogawa', 83, 1400);
    return { silos, lady, flow, length, km };
  },
  update({ silos, lady, flow, length, km }, t, A, shot) {
    const p = shot.params;
    silos.forEach(({ g, fill }, i) => {
      appear(A, g, t, p.silos + i * 0.13, 0.3, 24);
      const rise = A.ease('inOutSine', (t - p.catch - i * 0.12) / 1.2);
      const h = (siloBottom - siloTop - 10) * 0.74 * rise;
      fill.setAttribute('y', siloBottom - 3 - h);
      fill.setAttribute('height', h);
    });
    appear(A, lady, t, p.statue, 0.4);
    const run = A.ease('out', (t - p.lead) / 0.5);
    flow.setAttribute('opacity', 0.9 * run);
    flow.setAttribute('stroke-dashoffset', -(t - p.lead) * 120);
    appear(A, length, t, p.km, 0.3);
    km.textContent = `> ${Math.round(6 * A.ease('out', (t - p.km) / 0.7))} KM`;
  },
});

// Máy bơm: bốn bơm quay, tổng "bis zu 200 m³/s".
register('pump', {
  build(root, p, A) {
    const svg = drafting(root, A, '#233752');
    heading(A, svg, 'PUMPSTATION · KASUKABE', ['Zurück in den Fluss']);
    box(A, svg, 80, 560, 920, 52, '#12344d', { rx: 10, stroke: '#5a7694', 'stroke-width': 3 });
    label(A, svg, 'DRUCKAUSGLEICHSKAMMER', 540, 596, 27, { ...center, fill: water, 'letter-spacing': 2.5 });
    const xs = [170, 390, 610, 830];
    const flows = [];
    const rotors = xs.map((x) => {
      flows.push(path(A, svg, `M${x} 612V720`, { stroke: water, 'stroke-width': 8, 'stroke-dasharray': '22 18' }));
      flows.push(path(A, svg, `M${x} 948V996`, { stroke: water, 'stroke-width': 8, 'stroke-dasharray': '22 18' }));
      circle(A, svg, x, 800, 86, { fill: '#0d1a2c', stroke: '#6f8aa6', 'stroke-width': 5 });
      const rotor = group(A, svg);
      for (let k = 0; k < 6; k++) {
        path(A, rotor, 'M0 0Q22 -26 14 -70', { stroke: gold, 'stroke-width': 9, transform: `rotate(${k * 60})` });
      }
      circle(A, rotor, 0, 0, 12, { fill: gold, stroke: black, 'stroke-width': 3 });
      label(A, svg, '50 m³/s', x, 932, 28, { ...center, 'font-weight': 750 });
      return { rotor, x };
    });
    box(A, svg, 80, 1002, 920, 52, '#0b2a43', { rx: 10, stroke: '#5a7694', 'stroke-width': 3 });
    label(A, svg, 'EDOGAWA', 540, 1038, 27, { ...center, fill: water, 'letter-spacing': 3 });
    const total = group(A, svg);
    label(A, total, 'BIS ZU', 540, 1148, 36, { ...center, fill: muted, 'letter-spacing': 5 });
    const count = label(A, total, '0', 540, 1262, 124, { ...wide, ...center, fill: gold, 'letter-spacing': -3 });
    label(A, total, 'm³ pro Sekunde', 540, 1318, 40, { ...center, 'font-weight': 700 });
    note(A, svg, 'Vier Pumpen mit Gasturbinen · Schematisch · Quelle: MLIT Edogawa', 83, 1400);
    return { rotors, flows, total, count };
  },
  update({ rotors, flows, total, count }, t, A, shot) {
    const p = shot.params;
    const run = A.ease('out', (t - p.start) / 0.6);
    rotors.forEach(({ rotor, x }) => rotor.setAttribute('transform', `translate(${x} 800) rotate(${(t - p.start) * 380 * run})`));
    flows.forEach((flow) => {
      flow.setAttribute('opacity', run);
      flow.setAttribute('stroke-dashoffset', -(t - p.start) * 150);
    });
    appear(A, total, t, p.count - 0.25, 0.3);
    count.textContent = String(Math.round(200 * A.ease('out', (t - p.count) / 0.9)));
  },
});

// Ảnh hành lang với du khách nhỏ xíu ở góc, thẻ "Führung buchbar".
const spot = { x: 1840, y: 1220, width: 1920, height: 1282 };
register('ticket', {
  build(root, p, A, shot) {
    root.style.background = '#08111e';
    const photo = A.media(shot, 'photo');
    const image = A.el('', root);
    image.style.cssText = `position:absolute;left:0;top:0;width:${spot.width}px;height:${spot.height}px;background:url("${photo.src}") 0 0/100% 100%;transform-origin:0 0;filter:brightness(1.3) contrast(1.08) saturate(1.05)`;
    const svg = svgFor(root, A);
    scrim(A, svg, `ticket-${shot.id}`, [[0, 0.72], [0.14, 0.2], [0.46, 0.02], [0.55, 0.12], [0.585, 1], [1, 1]]);
    kicker(A, svg, 'KASUKABE · SAITAMA', 81, 274);
    const ring = circle(A, svg, 0, 0, 56, { fill: 'none', stroke: gold, 'stroke-width': 4 });
    const tag = label(A, svg, 'Besucher', 0, 0, 30, { fill: gold, 'text-anchor': 'end', 'font-weight': 800, 'paint-order': 'stroke', stroke: black, 'stroke-width': 6 });
    const card = group(A, svg);
    path(A, card, 'M92 1128h896q14 0 14 14v36a24 24 0 0 0 0 48v36q0 14-14 14H92q-14 0-14-14v-36a24 24 0 0 0 0-48v-36q0-14 14-14Z', { fill: gold });
    path(A, card, 'M720 1136v178', { stroke: '#947d00', 'stroke-width': 3, 'stroke-dasharray': '10 9' });
    label(A, card, 'FÜHRUNG', 120, 1196, 54, { ...wide, fill: '#18202b', 'letter-spacing': -2 });
    label(A, card, 'BUCHBAR', 120, 1258, 54, { ...wide, fill: '#18202b', 'letter-spacing': -2 });
    path(A, card, 'M778 1226l34 36 70-80', { stroke: '#18202b', 'stroke-width': 17 });
    const credit = shot.media.photo.credit;
    if (credit) label(A, svg, `Foto: ${credit}`, 83, 1385, 27, { ...small, fill: '#e3e9f0' });
    return { image, ring, tag, card };
  },
  update({ image, ring, tag, card }, t, A, shot) {
    const q = A.ease('inOutSine', (t - shot.start) / (shot.end - shot.start));
    const k = lerp(1.06, 1.52, q);
    const target = [1080 - 80 * k, 1046];
    image.style.transform = `translate(${target[0] - spot.x * k}px,${target[1] - spot.y * k}px) scale(${k})`;
    ring.setAttribute('cx', target[0] + 24);
    ring.setAttribute('cy', target[1] + 6);
    tag.setAttribute('x', target[0] - 10);
    tag.setAttribute('y', target[1] - 62);
    const show = A.ease('out', (t - shot.start - 0.25) / 0.4);
    ring.setAttribute('opacity', show);
    tag.setAttribute('opacity', show);
    ring.setAttribute('r', 54 + 6 * Math.sin((t - shot.start) * 5));
    appear(A, card, t, shot.params.ticket, 0.3, 30);
  },
});
