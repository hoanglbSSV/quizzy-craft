import atlas from '../../japan-deutschland/graphics/maps.json';
import boundaries from './plate-boundaries.json';

const ink = '#fff2df';
const muted = '#bccbd8';
const amber = '#ff9250';
const gold = '#ffd600';
const blue = '#78e4d6';
const dark = '#081321';
const navy = '#122237';

function svgFor(root, A) {
  const svg = A.svgEl('svg', { viewBox: '0 0 1080 1920', 'font-family': 'Inter, sans-serif', 'aria-hidden': 'true' }, root);
  svg.style.cssText = 'position:absolute;inset:0;width:1080px;height:1920px';
  return svg;
}

function box(A, root, x, y, width, height, fill, attrs = {}) {
  return A.svgEl('rect', { x, y, width, height, fill, ...attrs }, root);
}

function path(A, root, d, stroke, width = 5, attrs = {}) {
  return A.svgEl('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs }, root);
}

function label(A, root, value, x, y, size, attrs = {}) {
  const node = A.svgEl('text', { x, y, 'font-size': size, 'font-weight': 650, fill: ink, ...attrs }, root);
  node.textContent = value;
  return node;
}

function heading(A, root, kicker, title, y = 320) {
  box(A, root, 80, y - 148, 55, 5, amber);
  label(A, root, kicker, 80, y - 93, 27, { 'letter-spacing': 3.7, fill: amber, 'font-weight': 760 });
  label(A, root, title, 76, y, title.length > 21 ? 74 : 91, { 'letter-spacing': -2.7, 'font-weight': 820 });
}

function note(A, svg, text, y = 1381) {
  return label(A, svg, text, 80, y, 27, { 'font-weight': 560, fill: muted });
}

function scrim(A, svg, id, stops) {
  const defs = A.svgEl('defs', {}, svg);
  const gradient = A.svgEl('linearGradient', { id, x2: 0, y2: 1 }, defs);
  for (const [offset, opacity] of stops) A.svgEl('stop', { offset, 'stop-color': dark, 'stop-opacity': opacity }, gradient);
  box(A, svg, 0, 0, 1080, 1920, `url(#${id})`);
}

function enter(A, group, t, shot, delay = 0) {
  const q = A.ease('out', (t - shot.start - delay) / 0.43);
  group.setAttribute('opacity', q);
  group.setAttribute('transform', `translate(0 ${16 * (1 - q)})`);
}

function osc(t, rate) {
  return Math.sin(t * rate * Math.PI * 2);
}

window.DOC_GFX['tokio-seismic-photo'] = {
  build(root, p, A, shot) {
    const photo = A.media(shot, 'photo');
    const image = A.el('', root);
    image.style.cssText = `position:absolute;inset:0;background:url("${photo.src}") ${p.focal}/cover;filter:contrast(1.07) saturate(1.05)`;
    const svg = svgFor(root, A);
    const cover = p.type === 'cover';
    scrim(A, svg, `photo-${shot.id}`, cover
      ? [[0, 0.38], [0.30, 0.04], [0.52, 0.05], [0.74, 0.84], [1, 0.96]]
      : [[0, 0.15], [0.30, 0.05], [0.47, 0.11], [0.67, 0.78], [1, 0.95]]);
    const copy = A.svgEl('g', {}, svg);
    if (cover) {
      label(A, copy, p.kicker, 540, 214, 31, { 'text-anchor': 'middle', fill: ink, 'letter-spacing': 4.5, 'paint-order': 'stroke', stroke: dark, 'stroke-width': 5 });
      p.title.forEach((line, i) => label(A, copy, line, 540, 1304 + 176 * i, 155, {
        'text-anchor': 'middle', 'font-weight': 870, 'letter-spacing': -5.5, fill: i ? gold : '#ffffff', 'paint-order': 'stroke', stroke: dark, 'stroke-width': 9,
      }));
      label(A, copy, `Foto: ${shot.media.photo.credit}`, 540, 1599, 25, { 'text-anchor': 'middle', fill: muted });
      return { image, copy };
    }
    const isTower = p.type === 'tower';
    const y = isTower ? 1033 : p.type === 'hook' ? 1050 : 1125;
    box(A, copy, 81, y - 192, 68, 5, amber);
    label(A, copy, p.kicker, 79, y - 141, 31, { fill: amber, 'letter-spacing': 3.5, 'font-weight': 780 });
    p.title.forEach((line, i) => label(A, copy, line, 76, y + 98 * i, isTower ? 172 : line.length > 20 ? 77 : 99, {
      'font-weight': 835, 'letter-spacing': -3.9,
    }));
    note(A, copy, `Foto: ${shot.media.photo.credit}`, 1367);
    const age = p.type === 'pagoda'
      ? label(A, copy, 'Fünfstöckige Holzpagode', 80, 1225, 41, { fill: blue })
      : null;
    return { image, copy, age };
  },
  update({ image, copy, age }, t, A, shot) {
    if (shot.params.type === 'cover') return;
    const progress = A.clamp((t - shot.start) / (shot.end - shot.start));
    const hook = shot.params.type === 'hook';
    const wobble = hook ? osc(t - shot.start, 1.3) * 0.23 * Math.sin(progress * Math.PI) : 0;
    image.style.transform = `scale(${1.008 + 0.105 * progress}) rotate(${wobble}deg)`;
    enter(A, copy, t, shot, hook ? -0.14 : 0);
    if (age) age.setAttribute('opacity', A.ease('out', (t - shot.params.change) / 0.4));
  },
};

window.DOC_GFX['tokio-seismic-title'] = {
  build(root, p, A, shot) {
    const svg = svgFor(root, A);
    scrim(A, svg, `title-${shot.id}`, [[0, 0], [0.44, 0.18], [0.56, 0.78], [0.82, 0.87], [1, 0.62]]);
    const group = A.svgEl('g', {}, svg);
    box(A, group, 80, 805, 64, 5, amber);
    p.title.forEach((line, i) => label(A, group, line, 76, 974 + i * 99, line.length > 16 ? 81 : 99, { 'font-weight': 820, 'letter-spacing': -3 }));
    if (p.cta) {
      label(A, group, 'Im verlinkten Video', 80, 1057, 46, { fill: amber });
      path(A, group, 'M103 1110v94m-19-20 19 20 19-20', amber);
    }
    return { group };
  },
  update: ({ group }, t, A, shot) => enter(A, group, t, shot),
};

function drafting(root, A) {
  root.style.background = `radial-gradient(ellipse at 64% 37%, #1b3450, ${dark} 82%)`;
  const svg = svgFor(root, A);
  const grid = A.svgEl('g', { opacity: 0.19 }, svg);
  for (let x = 80; x <= 1000; x += 46) path(A, grid, `M${x} 383v894`, '#829eaf', 1);
  for (let y = 383; y <= 1277; y += 46) path(A, grid, `M80 ${y}h920`, '#829eaf', 1);
  return svg;
}

function building(A, group, x, y, w, h, rows, color) {
  const bands = Array.from({ length: rows - 1 }, (_, i) => path(A, group, '', color, 2.8, { opacity: 0.66 }));
  const body = path(A, group, '', color, 6, { fill: '#142c43' });
  group.insertBefore(body, bands[0]);
  return (base, sway) => {
    const center = (height) => x + base + sway * ((y - height) / h) ** 1.5;
    const left = [], right = [];
    for (let i = 0; i <= rows; i++) {
      const height = y - i * h / rows;
      left.push(`${center(height) - w / 2} ${height}`);
      right.unshift(`${center(height) + w / 2} ${height}`);
      if (i && i < rows) bands[i - 1].setAttribute('d', `M${center(height) - w / 2} ${height}h${w}`);
    }
    body.setAttribute('d', `M${[...left, ...right].join(' L')} Z`);
  };
}

window.DOC_GFX['tokio-seismic-sway'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'TRAGWERK', 'Bewegung eingeplant');
    path(A, svg, 'M542 408v756', '#8495a9', 3, { 'stroke-dasharray': '9 14' });
    path(A, svg, 'M164 1164h752', muted, 4, { opacity: 0.78 });
    const facade = building(A, A.svgEl('g', {}, svg), 542, 1159, 319, 687, 13, blue);
    const trace = path(A, svg, '', amber, 5);
    note(A, svg, 'Schematische Darstellung · Bewegung überzeichnet');
    return { facade, trace };
  },
  update({ facade, trace }, t, A, shot) {
    const u = t - shot.start;
    const movement = osc(u, 0.66) * 75 * A.ease('out', u / 0.8);
    facade(0, movement);
    trace.setAttribute('d', `M542 428h${movement}`);
  },
};

const mapArea = { x: 70, y: 352, width: 940, height: 982 };
const zoom = 1.94;
const origin = [mapArea.x - 554 * zoom, mapArea.y - 130 * zoom];
const center = [origin[0] + 720 * zoom, origin[1] + 380 * zoom];
const [centralLon, centralLat] = atlas.centers.mercator.JPN;
const rad = Math.PI / 180;
const scale = 980 * 1.31 * zoom;
function project([lon, lat]) {
  const mx = lon * rad;
  const my = -Math.log(Math.tan(Math.PI / 4 + lat * rad / 2));
  return [center[0] + (mx - centralLon) * scale, center[1] + (my - centralLat) * scale];
}

function plateLabel(A, root, value, coords, align = 'start') {
  const [x, y] = project(coords);
  label(A, root, value, x, y, 32, { 'text-anchor': align, stroke: dark, 'stroke-width': 8, 'paint-order': 'stroke', 'font-weight': 740 });
}

window.DOC_GFX['tokio-seismic-map'] = {
  build(root, p, A, shot) {
    root.style.background = `linear-gradient(150deg, ${navy}, ${dark})`;
    const svg = svgFor(root, A);
    heading(A, svg, 'JAPAN', 'Pazifischer Feuerring', 303);
    const defs = A.svgEl('defs', {}, svg);
    const clip = A.svgEl('clipPath', { id: 'seismic-map' }, defs);
    box(A, clip, mapArea.x, mapArea.y, mapArea.width, mapArea.height, dark);
    const area = A.svgEl('g', { 'clip-path': 'url(#seismic-map)' }, svg);
    const texture = A.media(shot, 'map');
    A.svgEl('image', { href: texture.src, x: origin[0], y: origin[1], width: 1440 * zoom, height: 760 * zoom, preserveAspectRatio: 'none' }, area);
    box(A, area, mapArea.x, mapArea.y, mapArea.width, mapArea.height, navy, { opacity: 0.24 });
    path(A, area, atlas.comparison.mercator.JPN, '#e5eee9', 0.95, { transform: `translate(${center.join(' ')}) scale(${1.31 * zoom})`, opacity: 0.55 });
    const lines = A.svgEl('g', {}, area);
    for (const boundary of boundaries) {
      const d = `M${boundary.points.map((point) => project(point).join(' ')).join(' L')}`;
      path(A, lines, d, dark, boundary.subduction ? 12 : 8, { opacity: 0.68 });
      path(A, lines, d, boundary.subduction ? amber : '#fed29c', boundary.subduction ? 5 : 3, boundary.subduction ? {} : { 'stroke-dasharray': '12 10' });
    }
    plateLabel(A, lines, 'Amur', [130.2, 42.2]);
    plateLabel(A, lines, 'Ochotsk', [142.4, 43.6]);
    plateLabel(A, lines, 'Pazifik', [144.8, 35.9]);
    plateLabel(A, lines, 'Philippinensee', [132.9, 30.7]);
    const [x, y] = project([139.69, 35.68]);
    A.svgEl('circle', { cx: x, cy: y, r: 10, fill: blue, stroke: dark, 'stroke-width': 4 }, area);
    label(A, area, 'Tokio', x - 19, y + 13, 36, { 'text-anchor': 'end', stroke: dark, 'paint-order': 'stroke', 'stroke-width': 8, fill: blue });
    box(A, svg, mapArea.x, mapArea.y, mapArea.width, mapArea.height, 'none', { stroke: '#687e94', 'stroke-width': 2 });
    note(A, svg, 'NASA Blue Marble · Natural Earth · Bird (PB2002)', 1383);
    return { lines };
  },
  update({ lines }, t, A, shot) {
    lines.setAttribute('opacity', 0.16 + 0.84 * A.ease('out', (t - shot.params.showPlates + 0.7) / 0.8));
  },
};

window.DOC_GFX['tokio-seismic-stat'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'JMA · JAPAN', 'Registrierte Erdbeben');
    const stat = A.svgEl('g', {}, svg);
    label(A, stat, '4.456', 70, 724, 248, { fill: ink, 'font-weight': 845, 'letter-spacing': -12 });
    label(A, stat, 'im Jahr 2025', 79, 827, 66, { fill: amber, 'font-weight': 750 });
    label(A, stat, 'ab Stufe 1 der JMA-Intensitätsskala', 80, 913, 43, { 'font-weight': 580 });
    const bars = A.svgEl('g', {}, svg);
    const rows = [[2024, 3678, muted], [2025, 4456, amber]].map(([year, count, color], i) => {
      const y = 1024 + 93 * i;
      label(A, bars, year, 80, y + 32, 36, { fill: color });
      const bar = box(A, bars, 200, y, 0, 41, color, { rx: 5 });
      const length = count * 0.147;
      label(A, bars, new Intl.NumberFormat('de-DE').format(count), 217 + length, y + 31, 34, { fill: color });
      return { bar, length };
    });
    note(A, svg, 'Japan Meteorological Agency · Jahresübersicht 2025', 1376);
    return { stat, bars, rows };
  },
  update({ stat, bars, rows }, t, A, shot) {
    enter(A, stat, t, shot);
    const reveal = A.ease('out', (t - shot.params.showBars) / 0.62);
    bars.setAttribute('opacity', reveal);
    for (const { bar, length } of rows) bar.setAttribute('width', length * reveal);
  },
};

window.DOC_GFX['tokio-seismic-isolation'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'ERDBEBENSCHUTZ', 'Basisisolierung');
    const ground = A.svgEl('g', {}, svg);
    for (const x of [95, 563]) {
      box(A, ground, x, 1063, 420, 78, '#21364a', { stroke: '#9aaaba', 'stroke-width': 2 });
      for (let i = 1; i < 10; i++) path(A, ground, `M${x + i * 39} 1064l-27 67`, '#536d84', 2);
    }
    path(A, svg, 'M540 452v725', '#8396a9', 2, { 'stroke-dasharray': '8 13' });
    const left = building(A, A.svgEl('g', {}, svg), 307, 1060, 230, 575, 9, '#dbe4ef');
    const right = building(A, A.svgEl('g', {}, svg), 772, 985, 230, 500, 9, blue);
    const bearings = [691, 747, 802, 857].map((x) => path(A, svg, '', amber, 14));
    for (const [x, value, color] of [[307, 'Ohne Isolierung', ink], [772, 'Mit Gummilagern', blue]]) {
      label(A, svg, value, x, 1231, 38, { 'text-anchor': 'middle', fill: color, 'font-weight': 740 });
    }
    note(A, svg, 'Schematisch dargestellt · nach JSSI', 1370);
    return { ground, left, right, bearings };
  },
  update({ ground, left, right, bearings }, t, A, shot) {
    const u = t - shot.params.move;
    const q = A.ease('out', u / 0.7);
    const soil = osc(u, 0.95) * 24 * q;
    const isolated = osc(u - 0.2, 0.95) * 8 * q;
    ground.setAttribute('transform', `translate(${soil} 0)`);
    left(soil, -soil * 1.7);
    right(isolated, -isolated * 0.55);
    for (const [index, bearing] of bearings.entries()) {
      const x = [691, 747, 802, 857][index];
      bearing.setAttribute('d', `M${x + isolated} 1000Q${x + (soil + isolated) / 2} 1020 ${x + soil} 1049`);
    }
  },
};

window.DOC_GFX['tokio-seismic-damper'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'ERDBEBENSCHUTZ', 'Dämpfer');
    const body = box(A, svg, 377, 726, 381, 282, '#153a50', { rx: 34, stroke: blue, 'stroke-width': 7 });
    const rod = A.svgEl('g', {}, svg);
    box(A, rod, 227, 842, 360, 46, muted, { rx: 14 });
    box(A, rod, 553, 759, 44, 217, blue, { rx: 11 });
    path(A, svg, 'M757 864h102', blue, 18);
    label(A, svg, 'Bewegung wird gebremst', 80, 1179, 60, { 'font-weight': 780, fill: blue });
    note(A, svg, 'Schematisch dargestellt');
    return { body, rod };
  },
  update({ body, rod }, t, A, shot) {
    const u = t - shot.start;
    const movement = Math.sin(u * Math.PI * 3) * Math.exp(-u * 0.88);
    rod.setAttribute('transform', `translate(${112 * movement} 0)`);
    body.setAttribute('fill-opacity', 0.84 + Math.abs(movement) * 0.15);
  },
};

const towerGround = 1282;
const towerTop = 370;
const fixedHeight = towerGround - (towerGround - towerTop) * 125 / 634;
const coreHeight = towerGround - (towerGround - towerTop) * 375 / 634;

window.DOC_GFX['tokio-seismic-core'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'TOKYO SKYTREE', 'Turm mit Betonkern');
    const tower = A.svgEl('g', {}, svg);
    path(A, tower, `M287 ${towerGround}L371 778 423 592 432 464 453 426 460 ${towerTop} 469 426 490 464 501 592 551 778 638 ${towerGround}Z`, muted, 6, { fill: '#11283e' });
    for (const [index, y] of [580, 665, 760, 875, 982, 1080, 1180].entries()) {
      const w = [92, 159, 182, 222, 251, 285, 314][index];
      path(A, tower, `M${462 - w / 2} ${y}h${w}`, '#698297', 3);
    }
    const fixed = box(A, tower, 439, fixedHeight, 45, towerGround - fixedHeight, '#33a59a', { stroke: blue, 'stroke-width': 2 });
    const core = path(A, svg, '', blue, 29);
    const damper = path(A, svg, '', amber, 13);
    path(A, svg, `M478 ${coreHeight}h157l33 -23h37`, '#72a7ad', 3);
    label(A, svg, '375 m', 712, coreHeight - 13, 43, { fill: blue, 'font-weight': 760 });
    label(A, svg, 'Betonkern', 712, coreHeight + 42, 41);
    path(A, svg, `M486 ${fixedHeight}h199l27 20`, '#8495a9', 3);
    label(A, svg, '125 m', 725, fixedHeight + 26, 43, { fill: blue, 'font-weight': 760 });
    label(A, svg, 'darunter fixiert', 725, fixedHeight + 76, 34);
    const oil = label(A, svg, 'Öldämpfer', 685, 956, 41, { fill: amber, 'font-weight': 760 });
    path(A, svg, `M189 ${towerGround}h699`, muted, 4);
    note(A, svg, 'Tokyo Skytree · Schnitt schematisch');
    return { tower, fixed, core, damper, oil };
  },
  update({ tower, core, damper, oil }, t, A, shot) {
    const u = t - shot.params.move;
    const swing = osc(u, 0.69) * 18 * A.ease('out', u / 0.72);
    const lag = osc(u - 0.22, 0.69) * 12 * A.ease('out', u / 0.72);
    tower.setAttribute('transform', `rotate(${swing / 9} 462 ${towerGround})`);
    const fixedX = 462 + Math.sin(swing / 9 * rad) * (towerGround - fixedHeight);
    core.setAttribute('d', `M${fixedX} ${fixedHeight + 5}Q${fixedX + lag} 937 ${462 + lag} ${coreHeight + 8}`);
    damper.setAttribute('d', `M${462 + lag} 934h${100 + swing - lag}`);
    const reveal = A.ease('out', (t - shot.params.damper) / 0.44);
    damper.setAttribute('opacity', 0.45 + 0.55 * reveal);
    oil.setAttribute('opacity', reveal);
  },
};
