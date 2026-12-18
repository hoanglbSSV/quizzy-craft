export const W = 1080;
export const H = 1920;
export const ink = '#fff4e7';
export const muted = '#b9c9de';
export const navy = '#0f172a';
export const gold = '#ffd600';
export const orange = '#ff6b00';
export const blue = '#38bdf8';
export const salmon = '#ff8067';
export const green = '#6ce8a0';
export const red = '#ff7d7a';
export const black = '#08111e';
export const wide = { 'font-weight': 850, 'letter-spacing': -5 };
export const small = { fill: muted, 'font-weight': 550 };
export const center = { 'text-anchor': 'middle' };

export function svgFor(root, A) {
  const svg = A.svgEl('svg', { viewBox: `0 0 ${W} ${H}`, 'font-family': 'Inter, sans-serif', 'aria-hidden': 'true' }, root);
  svg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px`;
  return svg;
}
export const group = (A, svg, attrs = {}) => A.svgEl('g', attrs, svg);
export const box = (A, svg, x, y, width, height, fill, attrs = {}) => A.svgEl('rect', { x, y, width, height, fill, ...attrs }, svg);
export const circle = (A, svg, cx, cy, r, attrs = {}) => A.svgEl('circle', { cx, cy, r, ...attrs }, svg);
export const path = (A, svg, d, attrs = {}) => A.svgEl('path', { d, fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...attrs }, svg);
export function label(A, svg, text, x, y, size, attrs = {}) {
  const node = A.svgEl('text', { x, y, fill: ink, 'font-weight': 750, 'font-size': size, ...attrs }, svg);
  node.textContent = text;
  return node;
}
export function kicker(A, root, text, x, y, color = gold) {
  return label(A, root, text, x, y, 31, { fill: color, 'letter-spacing': 3.6 });
}
export function heading(A, root, tag, lines, accent = orange) {
  box(A, root, 82, 235, 67, 5, accent);
  kicker(A, root, tag, 82, 292);
  for (const [i, line] of lines.entries()) label(A, root, line, 77, 405 + i * 94, line.length > 20 ? 73 : 88, wide);
}
export function note(A, root, text, x = 83, y = 1378) {
  return label(A, root, text, x, y, 27, small);
}
export function panel(A, root, x, y, w, h, edge = '#374c65') {
  return box(A, root, x, y, w, h, '#15253b', { rx: 14, stroke: edge, 'stroke-width': 2 });
}
export function drafting(root, A, tint = '#20344e') {
  root.style.background = `radial-gradient(ellipse at 58% 40%, ${tint}, ${navy} 74%)`;
  const svg = svgFor(root, A);
  let d = '';
  for (let x = 0; x <= W; x += 60) d += `M${x} 0v${H}`;
  for (let y = 0; y <= H; y += 60) d += `M0 ${y}h${W}`;
  path(A, svg, d, { stroke: '#a0b9d3', 'stroke-width': 1, opacity: 0.10 });
  return svg;
}
export function scrim(A, svg, id, points, bounds = [0, 0, W, H]) {
  const defs = A.svgEl('defs', {}, svg);
  const gradient = A.svgEl('linearGradient', { id, x1: 0, x2: 0, y2: 1 }, defs);
  for (const [offset, opacity] of points) A.svgEl('stop', { offset, 'stop-color': black, 'stop-opacity': opacity }, gradient);
  box(A, svg, ...bounds, `url(#${id})`);
}
export function appear(A, el, t, start, length = 0.34, travel = 18) {
  const q = A.ease('out', (t - start) / length);
  el.setAttribute('opacity', q);
  el.setAttribute('transform', `translate(0 ${travel * (1 - q)})`);
  return q;
}
export function photoLayer(root, p, A, shot) {
  const photo = A.media(shot, 'photo');
  const image = A.el('', root);
  image.style.cssText = `position:absolute;inset:0;background:url("${photo.src}") ${p.focal || 'center'}/cover;filter:contrast(1.06) saturate(1.06)`;
  return image;
}

export function photoScene({ color = gold, titles, subtitle, tag, coverTag }) {
  return {
    build(root, p, A, shot) {
      const image = photoLayer(root, p, A, shot);
      const svg = svgFor(root, A);
      const cover = p.type === 'cover';
      scrim(A, svg, `photo-${shot.id}`, cover
        ? [[0, 0.64], [0.24, 0.08], [0.45, 0.04], [0.66, 0.81], [1, 0.99]]
        : [[0, 0.53], [0.25, 0.07], [0.46, 0.04], [0.68, 0.83], [1, 0.99]]);
      const copy = group(A, svg);
      if (cover) {
        box(A, svg, 447, 195, 186, 4, color);
        label(A, svg, coverTag, 540, 270, 33, { fill: color, ...center, 'letter-spacing': 4 });
        label(A, copy, titles[0], 540, 1261, titles[0].length > 12 ? 106 : 142, { ...wide, ...center, fill: color });
        label(A, copy, titles[1], 540, 1381, titles[1].length > 15 ? 73 : 92, { ...wide, ...center, 'letter-spacing': -3 });
      } else {
        kicker(A, svg, p.tag || tag, 81, 274, color);
        if (p.lines) {
          p.lines.forEach((line, i) => label(A, copy, line, 76, 1074 + i * 105, line.length > 18 ? 73 : 96, { ...wide, fill: i ? ink : color }));
        }
        if (p.subtitle) note(A, copy, p.subtitle, 83, 1284);
      }
      const credit = shot.media.photo.credit;
      if (credit) label(A, svg, `Foto: ${credit}`, cover ? 540 : 83, cover ? 1528 : 1385, cover ? 26 : 27, { ...small, ...(cover ? center : {}) });
      return { image, copy };
    },
    update({ image, copy }, t, A, shot) {
      if (shot.params.type === 'cover') return;
      const q = A.clamp((t - shot.start) / (shot.end - shot.start));
      image.style.transform = `scale(${1 + 0.115 * q})`;
      appear(A, copy, t, shot.params.reveal ?? shot.start);
    },
  };
}

export function footageTitle() {
  return {
    build(root, p, A, shot) {
      const svg = svgFor(root, A);
      scrim(A, svg, `f-${shot.id}`, [[0, 0.22], [0.31, 0], [0.47, 0.12], [0.64, 0.76], [1, 0.97]]);
      const copy = group(A, svg);
      if (p.top) kicker(A, svg, p.top, 82, 283, p.accent || gold);
      if (p.cta) panel(A, copy, 80, 1020, p.ctaWidth || 810, 158, p.accent || gold);
      if (p.title) label(A, copy, p.title, 111, 1123, p.size || 70, { ...wide, 'letter-spacing': -3, fill: p.cta ? ink : (p.accent || gold) });
      if (p.detail) label(A, copy, p.detail, 113, 1214, 40, small);
      if (p.cta) path(A, copy, 'M157 1210v126m-24-24 24 24 24-24', { stroke: p.accent || gold, 'stroke-width': 7 });
      return { copy };
    },
    update: ({ copy }, t, A, shot) => appear(A, copy, t, shot.params.reveal ?? shot.start),
  };
}

const radians = Math.PI / 180;
const mx = 440;
const my = 319;
const radius = 127;
const project = ([lon, lat]) => [mx + lon * radians * radius, my - Math.log(Math.tan(Math.PI / 4 + lat * radians / 2)) * radius];
export function worldMap(root, A, shot, windowTop = 447, height = 720) {
  const svg = drafting(root, A);
  const defs = A.svgEl('defs', {}, svg);
  const mask = A.svgEl('clipPath', { id: `world-${shot.id}` }, defs);
  box(A, mask, 64, windowTop, 952, height, 'white', { rx: 18 });
  const viewport = group(A, svg, { 'clip-path': `url(#world-${shot.id})` });
  const earth = group(A, viewport);
  A.svgEl('image', { href: A.media(shot, 'map').src, x: 0, y: 0, width: 880, height: 523 }, earth);
  box(A, viewport, 64, windowTop, 952, height, '#30435b', { opacity: 0.19 });
  const screenY = windowTop + height * 0.52;
  const cam = (coords, zoom) => {
    const [x, y] = project(coords);
    earth.setAttribute('transform', `translate(540 ${screenY}) scale(${zoom}) translate(${-x} ${-y})`);
    return (point) => {
      const [px, py] = project(point);
      return [540 + (px - x) * zoom, screenY + (py - y) * zoom];
    };
  };
  const overlay = group(A, viewport);
  box(A, svg, 64, windowTop, 952, height, 'none', { rx: 18, stroke: '#6c859b', 'stroke-width': 2 });
  return { svg, cam, overlay };
}
export function marker(A, root, text, color, align = 'left') {
  const pin = group(A, root);
  circle(A, pin, 0, 0, 25, { fill: color, 'fill-opacity': 0.30, stroke: color, 'stroke-width': 2 });
  circle(A, pin, 0, 0, 8, { fill: color, stroke: black, 'stroke-width': 3 });
  label(A, pin, text, align === 'left' ? 32 : -32, -24, 36, {
    fill: color, 'text-anchor': align === 'left' ? 'start' : 'end', 'paint-order': 'stroke', stroke: black, 'stroke-width': 7,
  });
  return pin;
}
export function setPoint(pin, [x, y]) {
  pin.setAttribute('transform', `translate(${x} ${y})`);
}

export function fish(A, parent, x, y, scale, fill = salmon) {
  const body = group(A, parent, { transform: `translate(${x} ${y}) scale(${scale})` });
  path(A, body, 'M-112 0q65-74 156-41q38 13 66 41Q68 44 23 50Q-64 61-112 0ZM-102 0l-58-49v98z', { fill, stroke: '#ffd0b5', 'stroke-width': 5 });
  path(A, body, 'M-28 -38l31-32 25 30M-57 10Q0 25 55 16M61-29q-10 29 5 58', { stroke: '#161f30', 'stroke-opacity': 0.64, 'stroke-width': 6 });
  circle(A, body, 80, -12, 6, { fill: black });
  return body;
}
