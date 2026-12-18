import maps from './maps.json';
import '../../japan/graphics/wk-terrain-japan.mjs';

const atlas = window.DOC_GFX;
const ink = '#fff5dd', muted = '#b8cad6', orange = '#ffb35c', blue = '#91e4ff';
const regions = [
  {
    id: 'JPN', name: 'Japan', value: '378.000 km²', color: orange, cx: 691, cy: 738,
    window: 'M0 395H1080V931L0 1035Z', leader: 'M87 766H487L544 805', label: [86, 657],
  },
  {
    id: 'DEU', name: 'Deutschland', value: '358.000 km²', color: blue, cx: 369, cy: 1160,
    window: 'M0 1035L1080 931V1540H0Z', leader: 'M479 1176L564 1116H995', label: [560, 1173],
  },
];

function svgText(A, root, content, x, y, { size, fill = ink, weight = 700, tracking = 0 } = {}) {
  const node = A.svgEl('text', { x, y, fill, 'font-size': size, 'font-weight': weight, 'letter-spacing': tracking }, root);
  node.textContent = content;
  return node;
}

function svgImage(A, root, href, x, y, width, height) {
  return A.svgEl('image', { href, x, y, width, height, preserveAspectRatio: 'none' }, root);
}

function gradient(A, defs, id, x2, y2, stops) {
  const node = A.svgEl('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs);
  for (const [offset, color, opacity] of stops) A.svgEl('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }, node);
  return `url(#${id})`;
}

function stage(root, A) {
  root.style.background = '#071522';
  const svg = A.svgEl('svg', { viewBox: '0 0 1080 1920', 'font-family': 'Inter, sans-serif', 'aria-hidden': 'true' }, root);
  Object.assign(svg.style, { width: '1080px', height: '1920px' });
  return { svg, defs: A.svgEl('defs', {}, svg) };
}

function rect(A, root, x, y, width, height, fill, opacity = 1) {
  return A.svgEl('rect', { x, y, width, height, fill, opacity }, root);
}

function clip(A, defs, id, d) {
  A.svgEl('path', { d }, A.svgEl('clipPath', { id }, defs));
  return `url(#${id})`;
}

function imageUrl(A, shot, key) {
  const image = A.media(shot, key);
  if (!image) throw new Error(`Thiếu ảnh vệ tinh ${key}`);
  return image.src;
}

function wordmark(A, svg) {
  A.svgEl('path', { d: 'M77 190h46', stroke: orange, 'stroke-width': 5 }, svg);
  svgText(A, svg, 'WELTKOMPASS', 139, 198, { size: 25, fill: muted, weight: 640, tracking: 4 });
}

function regionImage(A, defs, root, shot, region, projection, windowMask) {
  const { id, color, cx, cy } = region;
  const key = `${shot.id}-${projection}-${id}`;
  const href = imageUrl(A, shot, `${projection}-${id}`);
  const projectionGroup = A.svgEl('g', { 'clip-path': windowMask }, root);
  const tile = [cx - 720, cy - 380, 1440, 760];
  svgImage(A, projectionGroup, href, ...tile);
  rect(A, projectionGroup, 0, 340, 1080, 1220, '#071522', 0.29);

  // The raster and border share the same map center and scale in each projection.
  const transform = `translate(${cx} ${cy}) scale(1.31)`;
  const d = maps.comparison[projection][id];
  const focus = A.svgEl('clipPath', { id: `${key}-shape` }, defs);
  A.svgEl('path', { d, transform, 'clip-rule': 'evenodd' }, focus);
  const highlighted = A.svgEl('g', { 'clip-path': `url(#${key}-shape)` }, projectionGroup);
  svgImage(A, highlighted, href, ...tile).style.filter = 'brightness(1.28) saturate(1.10)';
  rect(A, highlighted, 0, 335, 1080, 1230, color, 0.14);
  A.svgEl('path', { d, transform, fill: 'none', stroke: color, 'stroke-width': 8, opacity: 0.2 }, projectionGroup);
  A.svgEl('path', { d, transform, fill: 'none', stroke: color, 'stroke-width': 2.5 }, projectionGroup);
  return projectionGroup;
}

function comparison(root, A, shot, onlyEqual) {
  const { svg, defs } = stage(root, A);
  const mercator = [];
  for (const region of regions) {
    const mask = clip(A, defs, `${shot.id}-region-${region.id}`, region.window);
    const scene = A.svgEl('g', {}, svg);
    regionImage(A, defs, scene, shot, region, 'equalEarth', mask);
    if (!onlyEqual) mercator.push(regionImage(A, defs, scene, shot, region, 'mercator', mask));
  }
  const japanShade = gradient(A, defs, `${shot.id}-japan-shade`, 1, 0, [[0, '#06121e', 0.95], [0.34, '#06121e', 0.78], [0.65, '#06121e', 0]]);
  const germanyShade = gradient(A, defs, `${shot.id}-germany-shade`, 1, 0, [[0.41, '#06121e', 0], [0.66, '#06121e', 0.68], [1, '#06121e', 0.9]]);
  for (const [region, shade] of [[regions[0], japanShade], [regions[1], germanyShade]]) {
    A.svgEl('path', { d: region.window, fill: shade }, svg);
  }
  const top = gradient(A, defs, `${shot.id}-top`, 0, 1, [[0.6, '#071522', 1], [1, '#071522', 0]]);
  const bottom = gradient(A, defs, `${shot.id}-bottom`, 0, 1, [[0, '#071522', 0], [0.75, '#071522', 1]]);
  rect(A, svg, 0, 0, 1080, 610, top);
  rect(A, svg, 0, 1320, 1080, 405, bottom);
  A.svgEl('path', { d: 'M0 1035L1080 931', stroke: '#9ac9d9', 'stroke-width': 1.6, opacity: 0.44 }, svg);
  wordmark(A, svg);
  let title;
  if (onlyEqual) {
    const cover = shot.params.cover;
    svgText(A, svg, 'JAPAN', 68, cover ? 343 : 363, { size: 157, weight: 870, tracking: -10 });
    svgText(A, svg, cover ? 'GRÖSSER?' : 'GRÖSSER ALS DEUTSCHLAND?', 80, cover ? 438 : 439, {
      size: cover ? 105 : 51, fill: orange, weight: 790, tracking: cover ? -5 : -1.5,
    });
  } else {
    title = svgText(A, svg, 'Mercator', 72, 360, { size: 132, weight: 840, tracking: -7 });
  }
  for (const { name, label: [x, y], value, color, leader } of regions) {
    if (onlyEqual) {
      svgText(A, svg, name.toLocaleUpperCase('de'), x, y, { size: shot.params.cover ? 38 : 30, fill: color, weight: 780, tracking: 1.3 });
      svgText(A, svg, `≈ ${value}`, x, y + 68, { size: shot.params.cover ? 51 : 45, weight: 760, tracking: -1.7 });
    } else {
      svgText(A, svg, name, x, y + 53, { size: 49, fill: color, weight: 750, tracking: -1.5 });
    }
    A.svgEl('path', { d: leader, fill: 'none', stroke: color, 'stroke-width': 1.7, opacity: 0.8 }, svg);
  }
  const footer = svgText(A, svg, onlyEqual ? 'Gleicher Maßstab' : 'Flächen wirken im Norden größer.', 78, 1402, { size: 38, fill: ink, weight: 580, tracking: -0.7 });
  svgText(A, svg, 'NASA Earth Observatory · Natural Earth', 78, 1680, { size: 25, fill: muted, weight: 520 });
  return { svg, mercator, title, footer };
}

atlas['japan-deutschland-hook'] = {
  build(root, _p, A, shot) {
    const { svg } = comparison(root, A, shot, true);
    const tag = A.svgEl('g', {}, svg);
    A.svgEl('path', { d: 'M 572 1389 H 974', stroke: orange, 'stroke-width': 2 }, tag);
    svgText(A, tag, '+5,7 %', 574, 1353, { size: 66, fill: orange, weight: 840, tracking: -3 });
    return tag;
  },
  update(tag, t, A, shot) {
    const q = shot.params.cover ? 1 : A.ease('out', (t - shot.params.reveal) / 0.32);
    tag.setAttribute('opacity', q);
    tag.setAttribute('transform', `translate(0 ${12 * (1 - q)})`);
  },
};

atlas['japan-deutschland-world'] = {
  build(root, _p, A, shot) {
    const { svg, defs } = stage(root, A);
    const floor = gradient(A, defs, `${shot.id}-fade`, 0, 1, [[0, '#071522', 0], [1, '#071522', 1]]);
    const map = A.svgEl('g', { transform: 'translate(19 471) scale(1.18)' }, svg);
    svgImage(A, map, imageUrl(A, shot, 'world'), 0, 0, 880, 523);
    rect(A, map, 0, 0, 880, 523, '#071522', 0.30);
    A.svgEl('path', { d: maps.world.grid, stroke: '#a2c3d2', opacity: 0.25, fill: 'none' }, map);
    const equator = A.svgEl('g', {}, map);
    A.svgEl('path', { d: maps.world.equator, stroke: orange, 'stroke-width': 1.5, 'stroke-dasharray': '6 5', fill: 'none' }, equator);
    svgText(A, equator, 'Äquator', 34, 352, { size: 25, fill: orange, weight: 690 });
    const pins = regions.map(({ id, name, color }) => {
      A.svgEl('path', { d: maps.world.countries[id], fill: color, opacity: 0.8, 'fill-rule': 'evenodd' }, map);
      const [x, y] = maps.world.points[id];
      const mark = A.svgEl('g', {}, map);
      const isJapan = id === 'JPN';
      A.svgEl('path', { d: isJapan ? `M${x} ${y}l-30 94h-98` : `M${x} ${y}l-32 -72h-105`, stroke: color, 'stroke-width': 1.7, fill: 'none' }, mark);
      A.svgEl('circle', { cx: x, cy: y, r: 4.6, fill: color }, mark);
      const label = svgText(A, mark, name, x - (isJapan ? 128 : 182), y + (isJapan ? 84 : -84), { size: 27, fill: color, weight: 780 });
      label.setAttribute('stroke', '#071522');
      label.setAttribute('stroke-width', '7');
      label.setAttribute('paint-order', 'stroke');
      return mark;
    });
    rect(A, svg, 0, 979, 1080, 110, floor);
    wordmark(A, svg);
    svgText(A, svg, 'Die Welt auf', 73, 331, { size: 102, weight: 840, tracking: -5 });
    svgText(A, svg, 'der Mercator-Karte', 73, 423, { size: 80, fill: orange, weight: 790, tracking: -4 });
    svgText(A, svg, 'Deutschland liegt weiter', 77, 1180, { size: 55, weight: 730, tracking: -2 });
    svgText(A, svg, 'vom Äquator entfernt.', 77, 1250, { size: 55, weight: 730, tracking: -2 });
    svgText(A, svg, 'NASA Earth Observatory · Natural Earth', 78, 1366, { size: 25, fill: muted, weight: 520 });
    return { equator, pins };
  },
  update({ equator, pins }, t, A, shot) {
    const q = A.ease('out', (t - shot.start - 0.08) / 0.48);
    for (const pin of pins) pin.setAttribute('opacity', q);
    equator.setAttribute('opacity', A.ease('out', (t - shot.start - 0.5) / 0.46));
  },
};

atlas['japan-deutschland-scale'] = {
  build(root, _p, A, shot) {
    return comparison(root, A, shot, false);
  },
  update({ mercator, title, footer }, t, A, shot) {
    const q = A.ease('inOutSine', (t - shot.params.change) / 0.65);
    for (const layer of mercator) layer.setAttribute('opacity', 1 - q);
    const equal = q >= 0.5;
    title.textContent = equal ? 'Flächentreu' : 'Mercator';
    footer.textContent = equal ? 'Japan hat mehr Fläche.' : 'Hohe Breiten wirken größer.';
  },
};

const baseTerrain = atlas['wk-terrain-japan'];
atlas['wk-terrain-japan'] = {
  build(root, p, A, shot) {
    const { svg, defs } = stage(root, A);
    const glow = gradient(A, defs, `${shot.id}-terrain-shade`, 0, 1, [[0, '#071522', 0.96], [0.5, '#071522', 0.58], [1, '#071522', 0.99]]);
    svgImage(A, svg, imageUrl(A, shot, 'equalEarth-JPN'), -380, 0, 1820, 1920).setAttribute('preserveAspectRatio', 'xMidYMid slice');
    rect(A, svg, 0, 0, 1080, 1920, glow);
    wordmark(A, svg);
    svgText(A, svg, 'Kantō-Ebene', 73, 359, { size: 111, weight: 820, tracking: -5 });
    svgText(A, svg, 'Japans größte Ebene', 79, 433, { size: 48, fill: orange, tracking: -1.4 });
    svgText(A, svg, 'NOAA ETOPO 2022 · Höhen überhöht', 80, 1140, { size: 27, fill: muted, weight: 520 });
    const frame = A.el('', root);
    frame.style.cssText = 'position:absolute;left:76px;top:532px;width:914px;height:514px;overflow:hidden;border:1px solid #557487';
    const surface = A.el('', frame);
    surface.style.cssText = 'position:absolute;width:1920px;height:1080px;transform:scale(.476);transform-origin:top left';
    const scene = baseTerrain.build(surface, p, A, shot);
    for (const child of surface.children) child.hidden = true;
    return scene;
  },
  update: baseTerrain.update,
};

const basePhoto = atlas['shorts-photo-card'];
atlas['japan-deutschland-end'] = {
  build(root, p, A, shot) {
    const state = basePhoto.build(root, p, A, shot);
    state.body.style.right = '132px';
    const cta = A.el('shorts-description', state.body, 'Ganze Doku im verlinkten Video');
    cta.style.cssText = 'font-size:36px;color:#ffb076;border-top:1px solid #668095;padding-top:18px;margin-top:4px';
    return { ...state, cta };
  },
  update(state, t, A, shot) {
    basePhoto.update(state, t, A, shot);
    A.fade(state.cta, (t - shot.params.ctaAt) / 0.45);
  },
};
