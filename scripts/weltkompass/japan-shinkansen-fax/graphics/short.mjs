import atlas from '../../japan-deutschland/graphics/maps.json';

const navy = '#122237';
const dark = '#081321';
const cream = '#fff5e4';
const muted = '#b3c2cf';
const orange = '#ff8a39';
const teal = '#78dfd4';

function canvas(root, A) {
  const svg = A.svgEl('svg', { viewBox: '0 0 1080 1920', 'font-family': 'Inter, sans-serif', 'aria-hidden': 'true' }, root);
  svg.style.cssText = 'position:absolute;inset:0;width:1080px;height:1920px';
  return { svg, defs: A.svgEl('defs', {}, svg) };
}

function rect(A, root, x, y, width, height, fill, options = {}) {
  return A.svgEl('rect', { x, y, width, height, fill, ...options }, root);
}

function label(A, root, text, x, y, size, options = {}) {
  const element = A.svgEl('text', { x, y, 'font-size': size, 'font-weight': 650, fill: cream, ...options }, root);
  element.textContent = text;
  return element;
}

function gradient(A, defs, id, stops, angle = {}) {
  const node = A.svgEl('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1, ...angle }, defs);
  for (const [offset, color, opacity] of stops) A.svgEl('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, node);
  return `url(#${id})`;
}

function croppedPhoto(root, A, photo, x, y, w, h, position = 'center', filter = '') {
  const window = A.el('', root);
  window.style.cssText = `position:absolute;overflow:hidden;left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const image = A.el('', window);
  image.style.cssText = `position:absolute;inset:0;background:url("${photo.src}") ${position}/cover;filter:${filter}`;
  return image;
}

function credit(A, svg, text, y = 1432) {
  label(A, svg, text, 78, y, 25, { fill: muted, 'font-weight': 550 });
}

function eyebrow(A, svg, text, y = 541, color = orange) {
  rect(A, svg, 80, y - 71, 65, 5, color);
  label(A, svg, text, 80, y, 28, { fill: color, 'letter-spacing': 3, 'font-weight': 760 });
}

function fadeIn(A, element, t, shot, delay = 0.04) {
  const q = A.ease('out', (t - shot.start - delay) / 0.35);
  element.setAttribute('opacity', q);
  element.setAttribute('transform', `translate(0 ${(1 - q) * 21})`);
}

function sourceArt(A, root, image, geometry) {
  return A.svgEl('image', { href: image.src, preserveAspectRatio: 'none', ...geometry }, root);
}

window.DOC_GFX['japan-fax-split'] = {
  build(root, p, A, shot) {
    const train = A.media(shot, 'train');
    const fax = A.media(shot, 'fax');
    if (train) croppedPhoto(root, A, train, 0, 0, 1080, 880, '41% 53%', 'contrast(1.04) saturate(1.12)');
    const faxImage = croppedPhoto(root, A, fax, p.cover ? 0 : 70, p.cover ? 880 : 720, p.cover ? 1080 : 940, p.cover ? 1040 : 720, 'center 66%', 'saturate(.72) sepia(.09)');
    const { svg, defs } = canvas(root, A);
    const scrim = gradient(A, defs, 'split-scrim', [[0, dark, 0.2], [0.27, dark, 0], [0.5, dark, 0.81], [0.74, dark, 0.05], [1, dark, 0.95]]);
    rect(A, svg, 0, 0, 1080, 1920, scrim);
    const center = p.cover ? 880 : 720;
    rect(A, svg, p.cover ? 0 : 70, center - 2, p.cover ? 1080 : 940, 5, orange);
    if (p.cover) {
      label(A, svg, 'WELTKOMPASS', 540, 215, 31, { 'text-anchor': 'middle', 'letter-spacing': 6, 'paint-order': 'stroke', stroke: dark, 'stroke-width': 3 });
      const coverText = { 'text-anchor': 'middle', 'font-weight': 840, 'letter-spacing': -3, stroke: dark, 'stroke-width': 10, 'paint-order': 'stroke' };
      label(A, svg, 'HIGHTECH', 540, 853, 150, coverText);
      label(A, svg, 'UND FAX?!', 540, 1016, 147, { ...coverText, fill: '#ffd600' });
      label(A, svg, 'Fotos: MaedaAkihiko · MASA / Wikimedia Commons', 540, 1650, 24, { 'text-anchor': 'middle', fill: cream, 'paint-order': 'stroke', stroke: dark, 'stroke-width': 4 });
      return { faxImage };
    }
    label(A, svg, 'SHINKANSEN', 90, 662, 36, { 'letter-spacing': 3, 'paint-order': 'stroke', stroke: dark, 'stroke-width': 5 });
    const faxTag = A.svgEl('g', {}, svg);
    rect(A, faxTag, 82, 1140, 180, 88, dark, { rx: 7, 'fill-opacity': 0.9 });
    label(A, faxTag, 'FAX', 108, 1201, 55, { fill: orange, 'font-weight': 800 });
    credit(A, svg, 'Video: Tohoku Railway Movies · CC BY 3.0', 1381);
    credit(A, svg, 'Foto: MASA · CC BY-SA 3.0', 1418);
    return { faxImage, faxTag };
  },
  update(state, t, A, shot) {
    if (shot.params.cover) return;
    state.faxImage.style.transform = `scale(${1 + 0.07 * A.clamp((t - shot.start) / (shot.end - shot.start))})`;
    fadeIn(A, state.faxTag, t, shot, 0.39);
  },
};

window.DOC_GFX['japan-fax-title'] = {
  build(root, p, A, shot) {
    const { svg, defs } = canvas(root, A);
    const scrim = gradient(A, defs, `title-${shot.id}`, [[0, dark, 0], [0.33, dark, 0.10], [0.48, dark, 0.62], [0.72, dark, 0.70], [1, dark, 0.55]]);
    rect(A, svg, 0, 0, 1080, 1920, scrim);
    const group = A.svgEl('g', {}, svg);
    if (p.kicker) eyebrow(A, group, p.kicker, 810);
    p.lines.forEach((text, index) => label(A, group, text, 78, 949 + index * 111, text.length > 15 ? 86 : 106, { 'font-weight': 815, 'letter-spacing': -3 }));
    if (p.cta) {
      label(A, group, 'Im verlinkten Video', 80, 1036, 48, { fill: orange });
      A.svgEl('path', { d: 'M101 1084v94m-18-20 18 20 18-20', fill: 'none', stroke: orange, 'stroke-width': 5, 'stroke-linecap': 'round' }, group);
    }
    return { group };
  },
  update: ({ group }, t, A, shot) => fadeIn(A, group, t, shot),
};

window.DOC_GFX['japan-fax-stat'] = {
  build(root, p, A, shot) {
    const { svg, defs } = canvas(root, A);
    const scrim = gradient(A, defs, `stat-${shot.id}`, [[0, dark, 0.03], [0.32, dark, 0.18], [0.54, dark, 0.87], [0.72, dark, 0.95], [1, dark, 0.77]]);
    rect(A, svg, 0, 0, 1080, 1920, scrim);
    const group = A.svgEl('g', {}, svg);
    eyebrow(A, group, p.kicker, 802);
    label(A, group, p.value, 69, 1020, p.value.length > 7 ? 169 : 202, { 'font-weight': 820, 'letter-spacing': -8 });
    label(A, group, p.detail, 80, 1110, 44);
    credit(A, group, p.source, 1200);
    if (p.kicker.startsWith('TŌHOKU')) credit(A, group, 'Video: Tohoku Railway Movies · CC BY 3.0', 1388);
    if (p.kicker.startsWith('JAPAN')) {
      rect(A, group, 81, 1250, 830, 13, '#dbe6e3', { rx: 6, opacity: 0.33 });
      const scale = rect(A, group, 81, 1250, 0, 13, orange, { rx: 6 });
      return { group, scale };
    }
    return { group };
  },
  update({ group, scale }, t, A, shot) {
    fadeIn(A, group, t, shot);
    if (scale) scale.setAttribute('width', 830 * 0.294 * A.ease('out', (t - shot.start) / 0.75));
  },
};

window.DOC_GFX['japan-fax-photo'] = {
  build(root, p, A, shot) {
    root.style.background = navy;
    const photo = A.media(shot, 'photo');
    const media = croppedPhoto(root, A, photo, 70, 300, 940, 910, p.focal);
    const { svg, defs } = canvas(root, A);
    const scrim = gradient(A, defs, `photo-${shot.id}`, [[0, dark, 0], [0.59, dark, 0.04], [1, dark, 0.91]]);
    rect(A, svg, 70, 300, 940, 910, scrim);
    rect(A, svg, 70, 300, 940, 910, 'none', { stroke: '#5a6b7a', 'stroke-width': 2 });
    const group = A.svgEl('g', {}, svg);
    label(A, group, p.title, 92, 1162, p.title.length > 15 ? 86 : 108, { 'font-weight': 820, 'letter-spacing': -2 });
    label(A, group, p.detail, 78, 1282, 41);
    credit(A, group, `Foto: ${shot.media.photo.credit}`, 1346);
    if (p.source) credit(A, group, p.source, 1387);
    return { group, media };
  },
  update({ group, media }, t, A, shot) {
    fadeIn(A, group, t, shot);
    media.style.transform = `scale(${1 + 0.12 * A.clamp((t - shot.start) / (shot.end - shot.start))})`;
  },
};

window.DOC_GFX['japan-fax-fax-stat'] = {
  build(root, p, A) {
    root.style.background = `radial-gradient(ellipse at 10% 65%, ${navy}, ${dark})`;
    const { svg } = canvas(root, A);
    eyebrow(A, svg, 'FAX IM BERUF', 470);
    const group = A.svgEl('g', {}, svg);
    label(A, group, '37,9 %', 70, 741, 216, { 'font-weight': 820, 'letter-spacing': -9 });
    label(A, group, 'der Befragten nutzten Fax', 80, 834, 53);
    label(A, group, 'bei der Arbeit.', 80, 900, 53);
    label(A, group, '2020', 81, 1025, 32, { fill: muted });
    label(A, group, '2025', 81, 1110, 32, { fill: muted });
    const bars = [49.7, 37.9].map((value, index) => {
      const base = 990 + 85 * index;
      const fill = index ? orange : '#9cb8c7';
      const bar = rect(A, group, 186, base, 0, 41, fill, { rx: 5 });
      label(A, group, `${String(value).replace('.', ',')} %`, 207 + 12 * value, base + 31, 29, { fill });
      return { bar, value };
    });
    credit(A, group, 'CIAJ · rund 4.600 Erwerbstätige befragt (2025)', 1256);
    return { group, bars };
  },
  update({ group, bars }, t, A, shot) {
    fadeIn(A, group, t, shot);
    const progress = A.ease('out', (t - shot.start - 0.12) / 0.62);
    for (const { bar, value } of bars) bar.setAttribute('width', 12 * value * progress);
  },
};

window.DOC_GFX['japan-fax-document'] = {
  build(root, p, A, shot) {
    root.style.background = `linear-gradient(154deg, ${navy}, ${dark})`;
    const { svg } = canvas(root, A);
    const group = A.svgEl('g', {}, svg);
    const color = p.digital || p.reform ? teal : orange;
    const paper = A.svgEl('g', { transform: 'rotate(-7 490 800)' }, group);
    rect(A, paper, 242, 361, 535, 668, '#0b1625', { rx: 24 });
    rect(A, paper, 210, 326, 535, 668, '#e4e9e5', { rx: 24 });
    rect(A, paper, 271, 407, 244, 17, '#546f7a', { rx: 8 });
    rect(A, paper, 271, 458, 407, 3, '#b4c0bf');
    for (const [index, width] of [334, 368, 278, 344, 222].entries()) rect(A, paper, 273, 506 + index * 51, width, 10, '#90a6a8', { rx: 5 });
    if (p.reform) {
      rect(A, group, 551, 550, 338, 473, dark, { rx: 24, stroke: teal, 'stroke-width': 4 });
      rect(A, group, 580, 579, 280, 57, '#223f50', { rx: 8 });
      for (const [i, fill] of ['#526f7e', '#526f7e', teal].entries()) {
        const y = 681 + 105 * i;
        rect(A, group, 588, y, 30, 29, 'none', { rx: 4, stroke: fill, 'stroke-width': 4 });
        rect(A, group, 646, y + 8, 174 - i * 23, 12, fill, { rx: 5 });
      }
      A.svgEl('path', { d: 'm591 901 9 10 19-26', stroke: teal, fill: 'none', 'stroke-width': 5, 'stroke-linecap': 'round' }, group);
    } else if (p.digital) {
      rect(A, group, 661, 745, 216, 181, dark, { rx: 20, stroke: teal, 'stroke-width': 3 });
      A.svgEl('path', { d: 'm725 835 32 34 57-70', stroke: teal, fill: 'none', 'stroke-width': 13, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, group);
    } else {
      A.svgEl('circle', { cx: 720, cy: 860, r: 80, fill: dark, stroke: orange, 'stroke-width': 3 }, group);
      A.svgEl('path', { d: 'M683 860h74m-16-16 16 16-16 16', stroke: orange, fill: 'none', 'stroke-width': 8, 'stroke-linecap': 'round' }, group);
    }
    p.title.split('\n').forEach((line, index) => label(A, group, line, 80, 1155 + 76 * index, 67, { 'font-weight': 790, 'letter-spacing': -1.4, fill: color }));
    credit(A, group, `${p.source} · Illustration`, 1322);
    return { group };
  },
  update: ({ group }, t, A, shot) => fadeIn(A, group, t, shot),
};

const tokyo = [139.767, 35.681];
const tohoku = [tokyo, [139.623, 35.906], [139.898, 36.559], [140.021, 36.932], [140.389, 37.397], [140.460, 37.754], [140.882, 38.260], [141.049, 38.568], [141.120, 39.282], [141.136, 39.701], [141.077, 40.173], [141.432, 40.510], [140.973, 40.719], [140.729, 40.827]];
const tokaido = [tokyo, [139.740, 35.628], [139.617, 35.506], [139.156, 35.256], [139.078, 35.104], [138.911, 35.127], [138.664, 35.143], [138.388, 34.972], [137.735, 34.703], [137.382, 34.763], [137.061, 34.968], [136.882, 35.171], [136.685, 35.316], [136.291, 35.314], [135.758, 34.985], [135.501, 34.733]];
const radians = Math.PI / 180;
const scale = 980 * 1.31;
const zoom = 2.44;
const mapBox = { x: 70, y: 384, width: 940, height: 830 };
const origin = [mapBox.x - 590 * zoom, mapBox.y - 140 * zoom];
const [centerX, centerY] = atlas.centers.mercator.JPN;
const [zeroX, zeroY] = [origin[0] + 720 * zoom, origin[1] + 380 * zoom];
function mapPoint([lon, lat]) {
  const x = lon * radians;
  const y = -Math.log(Math.tan(Math.PI / 4 + lat * radians / 2));
  return [zeroX + (x - centerX) * scale * zoom, zeroY + (y - centerY) * scale * zoom];
}

function route(A, group, points, color) {
  const d = points.map((point, index) => `${index ? 'L' : 'M'}${mapPoint(point).join(' ')}`).join(' ');
  A.svgEl('path', { d, stroke: dark, 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, group);
  return A.svgEl('path', { d, stroke: color, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, group);
}

function city(A, group, point, text, color, dx, dy) {
  const [cx, cy] = mapPoint(point);
  A.svgEl('circle', { cx, cy, r: 10, fill: color, stroke: dark, 'stroke-width': 4 }, group);
  label(A, group, text, cx + dx, cy + dy, 35, { 'text-anchor': dx < 0 ? 'end' : 'start', stroke: dark, 'stroke-width': 7, 'paint-order': 'stroke' });
}

window.DOC_GFX['japan-fax-map'] = {
  build(root, p, A, shot) {
    root.style.background = navy;
    const { svg, defs } = canvas(root, A);
    eyebrow(A, svg, 'JAPAN', 224);
    label(A, svg, 'Zwei Strecken', 77, 335, 91, { 'font-weight': 825, 'letter-spacing': -3 });
    const clip = A.svgEl('clipPath', { id: 'route-box' }, defs);
    rect(A, clip, mapBox.x, mapBox.y, mapBox.width, mapBox.height, dark);
    const area = A.svgEl('g', { 'clip-path': 'url(#route-box)' }, svg);
    sourceArt(A, area, A.media(shot, 'map'), { x: origin[0], y: origin[1], width: 1440 * zoom, height: 760 * zoom });
    rect(A, area, mapBox.x, mapBox.y, mapBox.width, mapBox.height, '#101d30', { 'fill-opacity': 0.32 });
    A.svgEl('path', {
      d: atlas.comparison.mercator.JPN,
      transform: `translate(${zeroX} ${zeroY}) scale(${1.31 * zoom})`, fill: 'none', stroke: '#e4ece7', 'stroke-width': 0.66, opacity: 0.55,
    }, area);
    const north = A.svgEl('g', {}, area);
    const south = A.svgEl('g', {}, area);
    const paths = [route(A, north, tohoku, teal), route(A, south, tokaido, orange)];
    city(A, area, tokyo, 'Tokio', cream, 25, 11);
    city(A, north, tohoku.at(-1), 'Shin-Aomori', teal, -25, 9);
    city(A, south, tokaido.at(-1), 'Shin-Osaka', orange, -29, 29);
    rect(A, svg, mapBox.x, mapBox.y, mapBox.width, mapBox.height, 'none', { stroke: '#6f8591', 'stroke-width': 2 });
    rect(A, svg, 78, 1259, 35, 6, teal);
    label(A, svg, 'Tōhoku', 129, 1275, 38);
    const later = A.svgEl('g', {}, svg);
    rect(A, later, 358, 1259, 35, 6, orange);
    label(A, later, 'Tōkaidō', 409, 1275, 38);
    credit(A, svg, 'NASA Blue Marble · Natural Earth', 1336);
    credit(A, svg, 'Strecken schematisch nach JR East und JR Central', 1372);
    return { north, south, later, paths };
  },
  update({ north, south, later, paths }, t, A, shot) {
    const first = A.ease('out', (t - shot.start) / 1.23);
    const second = A.ease('out', (t - shot.params.showTokaido) / 1.27);
    for (const [index, progress] of [first, second].entries()) paths[index].setAttribute('stroke-dashoffset', 1 - progress);
    north.setAttribute('opacity', 0.25 + 0.75 * first);
    south.setAttribute('opacity', second);
    later.setAttribute('opacity', second);
  },
};
