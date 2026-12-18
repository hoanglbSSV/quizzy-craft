import atlas from '../../japan-deutschland/graphics/maps.json';

const ink = '#fff4e5';
const white = '#ffffff';
const gold = '#ffd600';
const orange = '#ff6b00';
const muted = '#b7c9da';
const slate = '#64748b';
const navy = '#0f172a';

function svgFor(root, A) {
  const svg = A.svgEl('svg', { viewBox: '0 0 1080 1920', 'font-family': 'Inter, sans-serif', 'aria-hidden': 'true' }, root);
  svg.style.cssText = 'position:absolute;inset:0;width:1080px;height:1920px';
  return svg;
}
const group = (A, root, attrs = {}) => A.svgEl('g', attrs, root);
const box = (A, root, x, y, width, height, fill, attrs = {}) => A.svgEl('rect', { x, y, width, height, fill, ...attrs }, root);
const path = (A, root, d, attrs = {}) => A.svgEl('path', { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs }, root);
const circle = (A, root, cx, cy, r, attrs = {}) => A.svgEl('circle', { cx, cy, r, ...attrs }, root);
function label(A, root, value, x, y, size, attrs = {}) {
  const node = A.svgEl('text', { x, y, fill: ink, 'font-size': size, 'font-weight': 750, ...attrs }, root);
  node.textContent = value;
  return node;
}
const track = { fill: gold, 'letter-spacing': 4, 'font-weight': 750 };
const large = { 'font-weight': 850, 'letter-spacing': -5 };
const fine = { fill: muted, 'font-weight': 550 };
const centered = { 'text-anchor': 'middle' };

function gradient(A, svg, id, stops, height = 1920, top = 0) {
  const defs = A.svgEl('defs', {}, svg);
  const fade = A.svgEl('linearGradient', { id, x1: 0, x2: 0, y2: 1 }, defs);
  for (const [offset, opacity] of stops) A.svgEl('stop', { offset, 'stop-color': '#070f1c', 'stop-opacity': opacity }, fade);
  box(A, svg, 0, top, 1080, height, `url(#${id})`);
}
function drafting(root, A) {
  root.style.background = 'radial-gradient(ellipse at 60% 39%, #233852, #0f172a 70%)';
  const svg = svgFor(root, A);
  let d = '';
  for (let x = 0; x <= 1080; x += 60) d += `M${x} 0v1920`;
  for (let y = 0; y <= 1920; y += 60) d += `M0 ${y}h1080`;
  path(A, svg, d, { stroke: '#afc8e7', 'stroke-width': 1, opacity: 0.09 });
  return svg;
}
function heading(A, root, kicker, title, y = 405) {
  box(A, root, 81, y - 163, 61, 5, orange);
  label(A, root, kicker, 80, y - 106, 29, track);
  label(A, root, title, 75, y, title.length > 18 ? 68 : 94, large);
}
function imageLayer(A, root, file, size, focal) {
  const image = A.el('', root);
  image.style.cssText = `position:absolute;${size};background:url("${file.src}") ${focal}/cover;filter:saturate(.90) contrast(1.08)`;
  return image;
}
function photoCredit(A, root, info, x = 84, y = 1390) {
  label(A, root, `Foto: ${info.credit}`, x, y, 27, { ...fine, fill: '#e3e9f0' });
}
function show(A, node, time, start, seconds = 0.35) {
  const q = A.ease('out', (time - start) / seconds);
  node.setAttribute('opacity', q);
  node.setAttribute('transform', `translate(0 ${(1 - q) * 20})`);
  return q;
}

function house(A, root, x, y, scale = 1) {
  const node = group(A, root, { transform: `translate(${x} ${y}) scale(${scale})` });
  const shell = path(A, node, 'M-51 -8 -51 50H51V-8 M-62 -5 0 -58 62 -5', {
    stroke: '#ffcb74', fill: '#294156', 'stroke-width': 7,
  });
  const window = box(A, node, -12, 5, 24, 29, gold, { rx: 3 });
  return { node, shell, window };
}

window.DOC_GFX['akiya-split'] = {
  build(root, p, A, shot) {
    const photo = A.media(shot, 'photo');
    const lower = A.el('', root);
    lower.style.cssText = 'position:absolute;inset:795px 0 0;overflow:hidden';
    const image = imageLayer(A, lower, photo, 'inset:0', '50% 44%');
    const svg = svgFor(root, A);
    gradient(A, svg, `hook-${shot.id}`, [[0, 0.58], [0.21, 0.02], [0.58, 0.05], [0.74, 0.60], [1, 0.97]]);
    box(A, svg, 0, 793, 1080, 5, orange);
    label(A, svg, 'DEUTSCHLAND', 80, 280, 30, track);
    const tag = group(A, svg);
    box(A, tag, 80, 332, 260, 117, '#ffd2ae', { rx: 10 });
    label(A, tag, '€€€', 102, 414, 79, { ...large, fill: '#502316' });
    path(A, tag, 'M271 403l34-36m-29 0h29v28', { stroke: '#a33b12', 'stroke-width': 6 });
    label(A, svg, 'JAPAN', 80, 963, 30, track);
    label(A, svg, 'Ein leeres Haus', 77, 1300, 76, large);
    photoCredit(A, svg, shot.media.photo);
    return { image, tag };
  },
  update({ image, tag }, t, A, shot) {
    const q = A.clamp((t - shot.start) / (shot.end - shot.start));
    image.style.transform = `scale(${1 + 0.10 * q})`;
    const pop = A.ease('out', (t - shot.start - 0.55) / 0.4);
    tag.setAttribute('transform', `translate(0 ${20 * (1 - pop)})`);
    tag.setAttribute('opacity', 0.38 + 0.62 * pop);
  },
};

window.DOC_GFX['akiya-photo'] = {
  build(root, p, A, shot) {
    const image = imageLayer(A, root, A.media(shot, 'photo'), 'inset:0', p.focal);
    const svg = svgFor(root, A);
    const cover = p.type === 'cover';
    gradient(A, svg, `photo-${shot.id}`, cover
      ? [[0, 0.65], [0.26, 0], [0.47, 0.03], [0.58, 0.68], [0.77, 0.98], [1, 0.99]]
      : [[0, 0.62], [0.26, 0.01], [0.51, 0.10], [0.67, 0.70], [1, 0.96]]);
    if (cover) {
      box(A, svg, 444, 193, 192, 3, orange);
      label(A, svg, 'WELTKOMPASS  /  JAPAN', 540, 264, 29, { ...track, ...centered });
      label(A, svg, '9 MILLIONEN', 540, 1290, 143, { ...large, ...centered, fill: gold });
      label(A, svg, 'WOHNUNGEN LEER', 540, 1400, 83, { ...large, ...centered, fill: white, 'letter-spacing': -3 });
      label(A, svg, `Foto: ${shot.media.photo.credit}`, 540, 1540, 28, { ...fine, ...centered });
      return { image };
    }
    const price = p.type === 'price';
    label(A, svg, p.location.toUpperCase(), price ? 142 : 82, 286, 30, track);
    photoCredit(A, svg, shot.media.photo, price ? 142 : 84, price ? 1325 : 1390);
    const copy = group(A, svg);
    let stamp;
    if (p.type === 'hero') {
      label(A, copy, '9 MILLIONEN', 75, 1090, 126, { ...large, fill: gold });
      label(A, copy, 'WOHNEINHEITEN LEER', 81, 1187, 63, { ...large, 'letter-spacing': -2.1 });
      label(A, copy, 'Japan · Wohnungszählung 2023', 85, 1255, 29, fine);
    } else if (price) {
      label(A, svg, 'OKUTAMA · AKIYA-BANK', 142, 1010, 32, track);
      const tag = group(A, copy, { transform: 'translate(142 1053)' });
      path(A, tag, 'M0 4Q0 0 5 0H367L410 63 367 128H5Q0 128 0 124Z', { fill: gold });
      circle(A, tag, 367, 64, 10, { fill: '#947d00' });
      label(A, tag, '0 YEN', 29, 94, 90, { ...large, fill: '#18202b' });
      stamp = group(A, svg);
      const tilted = group(A, stamp, { transform: 'translate(557 1154) rotate(-8)' });
      box(A, tilted, 0, 0, 360, 105, '#371e21', { rx: 7, stroke: '#ff977d', 'stroke-width': 5 });
      label(A, tilted, 'FOLGEKOSTEN', 180, 67, 39, { ...centered, fill: '#ffb69e', 'letter-spacing': 1 });
    }
    return { image, copy, stamp };
  },
  update({ image, copy, stamp }, t, A, shot) {
    if (!copy) return;
    const q = A.clamp((t - shot.start) / (shot.end - shot.start));
    image.style.transform = `scale(${1 + 0.11 * q})`;
    if (shot.params.reveal !== undefined) show(A, copy, t, shot.params.reveal, 0.32);
    if (stamp) show(A, stamp, t, shot.params.punch, 0.26);
  },
};

window.DOC_GFX['akiya-grid'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'LEERSTAND · JAPAN 2023', 'Fast jede siebte');
    const houses = Array.from({ length: 7 }, (_, i) => house(A, svg, 116 + 140 * i, 689, 0.82));
    const count = group(A, svg);
    label(A, count, '13,8 %', 76, 1015, 161, { ...large, fill: gold });
    label(A, count, 'aller Wohneinheiten', 85, 1092, 45, fine);
    const term = group(A, svg);
    box(A, term, 80, 1162, 919, 142, '#1a2b42', { rx: 10, stroke: '#425772' });
    label(A, term, 'AKIYA', 108, 1254, 59, { ...large, fill: gold, 'letter-spacing': 1.5 });
    label(A, term, 'Japanisch für leerstehendes Haus', 331, 1245, 32, fine);
    return { houses, count, term };
  },
  update({ houses, count, term }, t, A, shot) {
    const { empty, akiya } = shot.params;
    houses.forEach(({ node, shell, window }, i) => {
      node.setAttribute('opacity', A.ease('out', (t - shot.start + 0.13 - 0.07 * i) / 0.25));
      if (i !== 6) return;
      const off = t >= empty;
      shell.setAttribute('stroke', off ? slate : '#ffcb74');
      window.setAttribute('fill', off ? '#0d1725' : gold);
    });
    show(A, count, t, empty);
    show(A, term, t, akiya);
  },
};

window.DOC_GFX['akiya-definition'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'WOHNUNGSZÄHLUNG · 2023', 'Was zählt mit?');
    const rows = ['Freie Mietwohnungen', 'Zweitwohnsitze'].map((line, i) => {
      const row = group(A, svg);
      const y = 627 + i * 201;
      box(A, row, 80, y, 918, 150, '#1b2d45', { rx: 10 });
      box(A, row, 80, y, 6, 150, i ? orange : gold, { rx: 3 });
      label(A, row, line, 122, y + 92, 54, large);
      path(A, row, `M899 ${y + 77}l13 13 24-32`, { stroke: i ? orange : gold, 'stroke-width': 6 });
      return row;
    });
    label(A, svg, 'Quelle: Statistics Bureau of Japan', 84, 1315, 29, fine);
    return { rows };
  },
  update({ rows }, t, A, shot) {
    rows.forEach((row, i) => show(A, row, t, shot.params.rows[i]));
  },
};

const radians = Math.PI / 180;
const mapScale = 980 * 1.31;
const [centerX, centerY] = atlas.centers.mercator.JPN;
const mapX = -225;
const mapY = 375;
const pinX = mapX + 720 + (139.76 * radians - centerX) * mapScale;
const pinY = mapY + 380 + (-Math.log(Math.tan(Math.PI / 4 + 35.68 * radians / 2)) - centerY) * mapScale;

window.DOC_GFX['akiya-map'] = {
  build(root, p, A, shot) {
    root.style.background = navy;
    const svg = svgFor(root, A);
    const zoom = group(A, svg);
    A.svgEl('image', { href: A.media(shot, 'map').src, x: mapX, y: mapY, width: 1440, height: 760 }, zoom);
    path(A, zoom, atlas.comparison.mercator.JPN, {
      transform: `translate(${mapX + 720} ${mapY + 380}) scale(1.31)`, stroke: '#b1d4cd',
      'stroke-width': 1.35, 'stroke-opacity': 0.55, fill: '#cce2cf', 'fill-opacity': 0.06,
    });
    gradient(A, svg, `map-${shot.id}`, [[0, 0.75], [0.26, 0.52], [0.34, 0.08], [0.51, 0.10], [0.61, 0.84], [1, 0.98]]);
    heading(A, svg, 'JAPAN · VOLKSZÄHLUNG 2020', 'Großraum Tokio');
    const pin = group(A, svg);
    const halo = circle(A, pin, pinX, pinY, 48, { fill: orange, 'fill-opacity': 0.27, stroke: orange, 'stroke-width': 2 });
    circle(A, pin, pinX, pinY, 10, { fill: gold, stroke: navy, 'stroke-width': 3 });
    path(A, pin, `M${pinX + 15} ${pinY}l74 -55h152`, { stroke: gold, 'stroke-width': 2.5 });
    label(A, pin, 'Tokio', pinX + 93, pinY - 71, 36, { fill: gold, 'paint-order': 'stroke', stroke: '#0a1825', 'stroke-width': 5 });
    const count = group(A, svg);
    label(A, count, '≈ 37 MIO.', 79, 1137, 132, { ...large, fill: gold });
    label(A, count, 'Menschen in vier Präfekturen', 85, 1206, 38, fine);
    const compare = group(A, svg);
    path(A, compare, atlas.comparison.equalEarth.DEU, { transform: 'translate(875 1103) scale(.94)', fill: '#cbd7e6', opacity: 0.65 });
    label(A, compare, 'Fast halb', 875, 1197, 30, { ...fine, ...centered, fill: ink });
    label(A, compare, 'Deutschland', 875, 1234, 30, { ...fine, ...centered, fill: ink });
    label(A, svg, 'Statistics Bureau of Japan · Destatis · NASA', 84, 1378, 28, fine);
    return { zoom, pin, halo, count, compare };
  },
  update({ zoom, pin, halo, count, compare }, t, A, shot) {
    const q = A.ease('inOutSine', (t - shot.start) / (shot.params.count - shot.start + 0.32));
    zoom.setAttribute('transform', `translate(${pinX} ${pinY}) scale(${1.42 + 1.12 * q}) translate(${-pinX} ${-pinY})`);
    const pulse = A.ease('out', (t - shot.params.count) / 0.48);
    halo.setAttribute('r', 26 + pulse * 33);
    pin.setAttribute('opacity', 0.5 + q * 0.5);
    show(A, count, t, shot.params.count);
    show(A, compare, t, shot.params.compare);
  },
};

window.DOC_GFX['akiya-rural'] = {
  build(root, p, A, shot) {
    const svg = svgFor(root, A);
    gradient(A, svg, `rural-${shot.id}`, [[0, 0.4], [0.33, 0], [0.46, 0.18], [0.65, 0.84], [1, 0.98]]);
    const copy = group(A, svg);
    box(A, copy, 82, 901, 72, 4, orange);
    label(A, copy, 'LÄNDLICHE REGIONEN', 82, 964, 32, track);
    label(A, copy, 'Weniger', 79, 1080, 101, large);
    label(A, copy, 'Einwohner', 79, 1186, 101, large);
    return { copy };
  },
  update: ({ copy }, t, A, shot) => show(A, copy, t, shot.start + 0.08),
};

window.DOC_GFX['akiya-scale'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'NACH DEM KAUFPREIS', 'Was kostet das Haus?');
    path(A, svg, 'M470 1070l70-186 70 186z', { fill: '#273d57', stroke: '#9eb1c6', 'stroke-width': 4 });
    box(A, svg, 349, 1064, 382, 20, '#3a526c', { rx: 8 });
    const beam = group(A, svg);
    path(A, beam, 'M176 789h728 M212 789v130m656-130v130', { stroke: '#cad7e4', 'stroke-width': 10 });
    path(A, beam, 'M138 918h207l-34 42H172z M735 918h207l-34 42H769z', { fill: '#314b63', stroke: '#b7c9da', 'stroke-width': 3 });
    circle(A, beam, 540, 789, 18, { fill: gold, stroke: '#18283c', 'stroke-width': 5 });
    house(A, beam, 243, 844, 1.04);
    const bills = group(A, beam);
    [[0, 0], [17, -17], [34, -34]].forEach(([dx, dy], i) => {
      box(A, bills, 762 + dx, 813 + dy, 139, 73, i === 2 ? '#ffd374' : '#664d25', { rx: 5, stroke: '#f6ba54', 'stroke-width': 3 });
    });
    label(A, bills, '¥', 874, 835, 53, { ...centered, fill: '#392811' });
    label(A, svg, 'Kaufpreis', 240, 1199, 56, { ...centered, ...fine });
    const costs = group(A, svg);
    label(A, costs, 'Sanierung', 810, 1199, 56, { ...centered, fill: gold });
    const demolition = label(A, svg, 'oder Abriss', 810, 1269, 42, { ...centered, ...fine });
    label(A, svg, 'Schematische Darstellung', 84, 1377, 28, fine);
    return { beam, bills, costs, demolition };
  },
  update({ beam, bills, costs, demolition }, t, A, shot) {
    const q = A.ease('inOutSine', (t - shot.params.tilt) / 0.48);
    beam.setAttribute('transform', `rotate(${q * 9} 540 789)`);
    bills.setAttribute('opacity', q);
    bills.setAttribute('transform', `translate(0 ${(q - 1) * 70})`);
    show(A, costs, t, shot.params.tilt);
    show(A, demolition, t, shot.params.second);
  },
};

window.DOC_GFX['akiya-age'] = {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'JAPAN · VOLKSZÄHLUNG 2025', 'Japan altert');
    circle(A, svg, 535, 803, 258, { fill: '#14263b', stroke: '#394e65', 'stroke-width': 33 });
    const arc = circle(A, svg, 535, 803, 258, {
      fill: 'none', stroke: gold, 'stroke-width': 33, 'stroke-linecap': 'round', pathLength: 100, transform: 'rotate(-90 535 803)',
    });
    const number = label(A, svg, '0 %', 535, 862, 140, { ...large, ...centered, fill: gold });
    label(A, svg, 'Bevölkerung ab 65 Jahren', 535, 1188, 50, centered);
    label(A, svg, 'Quelle: Statistics Bureau of Japan', 83, 1356, 28, fine);
    return { arc, number };
  },
  update({ arc, number }, t, A, shot) {
    const q = A.ease('out', (t - shot.start + 0.06) / Math.max(0.55, shot.params.count - shot.start));
    const share = 29.4 * q;
    arc.setAttribute('stroke-dasharray', `${share} 100`);
    arc.setAttribute('opacity', share > 0.1 ? 1 : 0);
    number.textContent = `${share.toFixed(1).replace('.', ',')} %`;
  },
};

window.DOC_GFX['akiya-cta'] = {
  build(root, p, A, shot) {
    const svg = svgFor(root, A);
    gradient(A, svg, `cta-${shot.id}`, [[0, 0.24], [0.39, 0.08], [0.55, 0.75], [0.76, 0.90], [1, 0.96]]);
    const copy = group(A, svg);
    box(A, copy, 81, 1035, 764, 167, '#121e31', { rx: 12, stroke: '#aa8e24', 'stroke-width': 2 });
    label(A, copy, 'Ganze Japan-Doku', 111, 1139, 67, large);
    path(A, copy, 'M165 1234v115m-27-27 27 27 27-27', { stroke: gold, 'stroke-width': 7 });
    return { copy };
  },
  update: ({ copy }, t, A, shot) => show(A, copy, t, shot.start, 0.27),
};
