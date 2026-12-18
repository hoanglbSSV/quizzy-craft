import {
  appear, black, blue, box, center, circle, footageTitle, gold, group, ink,
  kicker, label, muted, note, orange, path, photoLayer, photoScene, red,
  scrim, small, svgFor, wide, W, H,
} from '../../tools/short-art.mjs';
import africaMap from './africa-map.json';

const register = (name, module) => { window.DOC_GFX[`kolmannskuppe-namibia-${name}`] = module; };

// Subtle editorial film grain / paper texture overlay (no grid lines anywhere)
function addFilmGrain(A, svg, id, opacity = 0.055) {
  const defs = svg.querySelector('defs') || A.svgEl('defs', {}, svg);
  const filter = A.svgEl('filter', { id: `grain-${id}` }, defs);
  A.svgEl('feTurbulence', { type: 'fractalNoise', baseFrequency: '0.82', numOctaves: 3, stitchTiles: 'stitch' }, filter);
  A.svgEl('feColorMatrix', { type: 'saturate', values: '0' }, filter);
  box(A, svg, 0, 0, W, H, '#ffffff', {
    filter: `url(#grain-${id})`,
    opacity,
    style: 'mix-blend-mode:overlay;pointer-events:none',
  });
}

function addGlow(A, svg, id, stdDeviation = 6) {
  const defs = svg.querySelector('defs') || A.svgEl('defs', {}, svg);
  const filter = A.svgEl('filter', { id, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
  A.svgEl('feGaussianBlur', { stdDeviation, result: 'blur' }, filter);
  const merge = A.svgEl('feMerge', {}, filter);
  A.svgEl('feMergeNode', { in: 'blur' }, merge);
  A.svgEl('feMergeNode', { in: 'SourceGraphic' }, merge);
}

function diamond(A, parent, x, y, scale = 1, fill = gold, glowId = null) {
  const g = group(A, parent, {
    transform: `translate(${x} ${y}) scale(${scale})`,
    ...(glowId ? { filter: `url(#${glowId})` } : {}),
  });
  // Brilliant multi-facet diamond
  path(A, g, 'M-36-10 L-20-34 H20 L36-10 L0 38 Z', { fill, stroke: '#fffbe6', 'stroke-width': 2.8 });
  path(A, g, 'M-20-34 L-11-10 L0 38 L11-10 L20-34', { fill: '#fff3a8', 'fill-opacity': 0.32, stroke: '#8c5300', 'stroke-opacity': 0.45, 'stroke-width': 2 });
  path(A, g, 'M-36-10 H36 M-20-34 L-11-10 M20-34 L11-10', { stroke: '#fffbe6', 'stroke-opacity': 0.7, 'stroke-width': 2 });
  // Sparkle rays
  path(A, g, 'M0-50 V-40 M-46-26 L-38-20 M46-26 L38-20', { stroke: '#ffffff', 'stroke-width': 2.6, opacity: 0.9 });
  return g;
}

// Full-bleed crisp Natural Earth vector map (100% 1080x1920, no box frame, no grid)
function vectorMapStage(root, A, shot) {
  root.style.background = '#0a1929';
  const svg = svgFor(root, A);
  const defs = A.svgEl('defs', {}, svg);

  // Smooth ocean depth gradient
  const oceanGrad = A.svgEl('radialGradient', { id: `ocean-${shot.id}`, cx: '42%', cy: '48%', r: '72%' }, defs);
  A.svgEl('stop', { offset: '0%', 'stop-color': '#132a42' }, oceanGrad);
  A.svgEl('stop', { offset: '100%', 'stop-color': '#091522' }, oceanGrad);
  box(A, svg, 0, 0, W, H, `url(#ocean-${shot.id})`);

  // Map camera group (vector paths stay razor sharp at any zoom)
  const world = group(A, svg);
  const landGroup = group(A, world);
  const neighbors = ['ZAF', 'BWA', 'AGO', 'ZMB', 'ZWE', 'LSO', 'SWZ', 'MOZ', 'MWI', 'MDG'];
  const countryPaths = [];

  for (const code of neighbors) {
    const p = path(A, landGroup, africaMap.shapes[code], {
      fill: '#cbb796',
      stroke: '#364554',
      'stroke-width': 1.2,
      'vector-effect': 'non-scaling-stroke',
    });
    countryPaths.push(p);
  }
  // Highlight Namibia in warm desert sand tone
  path(A, landGroup, africaMap.shapes.NAM, {
    fill: '#ebd5a7',
    stroke: '#8b5e2a',
    'stroke-width': 2.2,
    'vector-effect': 'non-scaling-stroke',
  });

  // Subtle coastal desert warmth band along southern Namib coast
  const [kx, ky] = africaMap.points.kolmanskop;
  const namibGlow = A.svgEl('radialGradient', { id: `namib-${shot.id}`, cx: '50%', cy: '50%', r: '50%' }, defs);
  A.svgEl('stop', { offset: '0%', 'stop-color': '#ff8c24', 'stop-opacity': 0.35 }, namibGlow);
  A.svgEl('stop', { offset: '100%', 'stop-color': '#ff8c24', 'stop-opacity': 0 }, namibGlow);
  circle(A, landGroup, kx + 18, ky - 18, 95, { fill: `url(#namib-${shot.id})` });

  // Overlay in screen coordinates (for crisp labels, pins, routes)
  const overlay = group(A, svg);

  // Soft top & bottom gradient scrims so floating typography reads cleanly over full-bleed map
  scrim(A, svg, `map-scrim-${shot.id}`, [
    [0, 0.82], [0.16, 0.56], [0.28, 0.0], [0.72, 0.0], [0.85, 0.62], [1, 0.92],
  ]);

  const ui = group(A, svg);
  addFilmGrain(A, svg, shot.id, 0.05);

  const cam = (centerPt, zoom, screenY = 950) => {
    const [cx, cy] = centerPt;
    world.setAttribute('transform', `translate(540 ${screenY}) scale(${zoom}) translate(${-cx} ${-cy})`);
    return ([px, py]) => [540 + (px - cx) * zoom, screenY + (py - cy) * zoom];
  };

  return { svg, overlay, ui, cam };
}

function mapPin(A, parent, name, sub, color, align = 'left') {
  const g = group(A, parent);
  const pulse = circle(A, g, 0, 0, 34, { fill: color, 'fill-opacity': 0.22, stroke: color, 'stroke-width': 2 });
  circle(A, g, 0, 0, 10, { fill: color, stroke: '#091522', 'stroke-width': 3.5 });
  const dx = align === 'left' ? 28 : -28;
  const anchor = align === 'left' ? 'start' : 'end';
  label(A, g, name, dx, -6, 40, {
    fill: '#ffffff',
    'font-weight': 800,
    'text-anchor': anchor,
    'paint-order': 'stroke',
    stroke: '#091522',
    'stroke-width': 8,
  });
  if (sub) {
    label(A, g, sub, dx, 28, 25, {
      fill: color,
      'font-weight': 700,
      'letter-spacing': 2.2,
      'text-anchor': anchor,
      'paint-order': 'stroke',
      stroke: '#091522',
      'stroke-width': 6,
    });
  }
  return { g, pulse };
}

function setPos(node, [x, y]) {
  node.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
}

register('photo', photoScene({
  color: gold,
  titles: ['DEUTSCHE STADT', 'IM SAND VERSUNKEN'],
  tag: 'KOLMANNSKUPPE',
  coverTag: 'WELTKOMPASS  /  NAMIBIA',
}));

register('hold', footageTitle());

// 1. HOOK — Full-bleed photo with crisp typography + subtle film grain
register('hook', {
  build(root, p, A, shot) {
    const image = photoLayer(root, { focal: '50% 48%' }, A, shot);
    const svg = svgFor(root, A);
    scrim(A, svg, `kh-${shot.id}`, [[0, 0.58], [0.22, 0.08], [0.46, 0.05], [0.66, 0.80], [1, 0.98]]);
    box(A, svg, 82, 215, 72, 5, orange);
    kicker(A, svg, 'WELTKOMPASS  /  NAMIBIA', 82, 272, gold);
    const copy = group(A, svg);
    label(A, copy, 'DEUTSCHE STADT', 78, 1085, 102, { ...wide, fill: '#ffffff' });
    label(A, copy, 'IM SAND VERSUNKEN', 78, 1188, 86, { ...wide, fill: gold, 'letter-spacing': -3.5 });
    const sub = group(A, svg);
    label(A, sub, 'Kegelbahn · Theater · Straßenbahn', 82, 1265, 36, { fill: ink, opacity: 0.92 });
    const credit = shot.media.photo.credit;
    if (credit) label(A, svg, `Foto: ${credit}`, 82, 1380, 26, small);
    addFilmGrain(A, svg, shot.id, 0.045);
    return { image, copy, sub };
  },
  update({ image, copy, sub }, t, A, shot) {
    const q = A.clamp((t - shot.start) / (shot.end - shot.start));
    image.style.transform = `scale(${1 + 0.12 * q})`;
    appear(A, copy, t, shot.start + 0.12, 0.36);
    appear(A, sub, t, shot.params.subAt ?? shot.start + 2.2, 0.36);
  },
});

// 2. FULL-BLEED VECTOR MAP 1908 — Namibia zoom + year counter + railway diamond
register('map1908', {
  build(root, p, A, shot) {
    const { svg, overlay, ui, cam } = vectorMapStage(root, A, shot);
    addGlow(A, svg, `gem-glow-${shot.id}`, 8);

    // Floating map country labels
    const lblNam = label(A, overlay, 'NAMIBIA', 0, 0, 34, { fill: '#573b16', 'font-weight': 800, 'letter-spacing': 7, ...center, opacity: 0.82 });
    const lblZaf = label(A, overlay, 'SÜDAFRIKA', 0, 0, 28, { fill: '#4f4434', 'font-weight': 700, 'letter-spacing': 6, ...center, opacity: 0.65 });
    const lblAtl = label(A, overlay, 'ATLANTIK', 0, 0, 30, { fill: '#5f87ab', 'font-weight': 600, 'letter-spacing': 10, 'font-style': 'italic', ...center, opacity: 0.55 });

    const pin = mapPin(A, overlay, 'Kolmannskuppe', 'BEI LÜDERITZ', gold, 'left');

    // Railway + glowing diamond emblem anchored near Kolmannskuppe
    const gemWrap = group(A, overlay, { opacity: 0 });
    path(A, gemWrap, 'M-110 46 H110 M-110 66 H110', { stroke: '#fff4dc', 'stroke-width': 4, opacity: 0.9 });
    for (let x = -90; x <= 90; x += 30) {
      path(A, gemWrap, `M${x} 38 V74`, { stroke: '#d6a45c', 'stroke-width': 5.5 });
    }
    diamond(A, gemWrap, 0, -4, 1.35, gold, `gem-glow-${shot.id}`);

    // Clean floating header directly over full-bleed map (no box)
    box(A, ui, 82, 212, 68, 5, orange);
    kicker(A, ui, 'NAMIB-WÜSTE · SÜDNAMIBIA', 82, 268, gold);
    label(A, ui, 'Kolmannskuppe', 77, 368, 92, { ...wide, fill: '#ffffff' });

    // Floating editorial year counter (no heavy panel)
    const yearWrap = group(A, ui);
    const yearText = label(A, yearWrap, '2026', 80, 1298, 124, {
      ...wide, fill: gold, 'paint-order': 'stroke', stroke: '#091522', 'stroke-width': 10,
    });
    label(A, yearWrap, 'APRIL · ERSTER DIAMANTENFUND', 84, 1348, 28, {
      fill: '#ffffff', 'font-weight': 700, 'letter-spacing': 3, 'paint-order': 'stroke', stroke: '#091522', 'stroke-width': 6,
    });
    label(A, ui, 'Kartendaten: Natural Earth', 84, 1405, 23, { fill: muted, opacity: 0.8 });

    return { cam, lblNam, lblZaf, lblAtl, pin, yearText, gemWrap };
  },
  update({ cam, lblNam, lblZaf, lblAtl, pin, yearText, gemWrap }, t, A, shot) {
    const progress = A.ease('inOutSine', (t - shot.start) / 3.2);
    const [kx, ky] = africaMap.points.kolmanskop;
    const cx = A.lerp(africaMap.points.namibiaCenter[0], kx + 45, progress);
    const cy = A.lerp(africaMap.points.namibiaCenter[1], ky + 12, progress);
    const zoom = A.lerp(1.35, 2.75, progress);
    const screen = cam([cx, cy], zoom, 920);

    setPos(lblNam, [screen(africaMap.points.kolmanskop)[0] + 150, screen(africaMap.points.kolmanskop)[1] - 185]);
    setPos(lblZaf, [screen(africaMap.points.kapstadt)[0] + 195, screen(africaMap.points.kapstadt)[1] - 125]);
    setPos(lblAtl, screen(africaMap.points.atlanticLabel));

    const pt = screen(africaMap.points.kolmanskop);
    setPos(pin.g, pt);
    const ring = 24 + 14 * ((t * 1.1) % 1);
    pin.pulse.setAttribute('r', ring.toFixed(1));
    pin.pulse.setAttribute('fill-opacity', (0.28 * (1 - ((t * 1.1) % 1))).toFixed(2));

    const yProg = A.ease('out', (t - shot.params.yearAt + 0.65) / 1.45);
    yearText.textContent = String(Math.round(A.lerp(2026, 1908, yProg)));

    const gProg = A.ease('out', (t - shot.params.gemAt + 0.25) / 0.42);
    gemWrap.setAttribute('opacity', gProg);
    const pulse = 1 + 0.06 * Math.sin(t * 7);
    gemWrap.setAttribute('transform', `translate(${(pt[0] + 180).toFixed(1)} ${(pt[1] + 165).toFixed(1)}) scale(${((0.6 + 0.4 * gProg) * pulse).toFixed(3)})`);
  },
});

// 3. FULL-BLEED VECTOR SEA ROUTE — Kapstadt → Lüderitz (~1.000 KM)
register('route', {
  build(root, p, A, shot) {
    const { svg, overlay, ui, cam } = vectorMapStage(root, A, shot);
    addGlow(A, svg, `route-glow-${shot.id}`, 6);

    const lblNam = label(A, overlay, 'NAMIBIA', 0, 0, 32, { fill: '#573b16', 'font-weight': 800, 'letter-spacing': 7, ...center, opacity: 0.8 });
    const lblZaf = label(A, overlay, 'SÜDAFRIKA', 0, 0, 30, { fill: '#4f4434', 'font-weight': 700, 'letter-spacing': 6, ...center, opacity: 0.72 });
    const lblAtl = label(A, overlay, 'ATLANTIK', 0, 0, 30, { fill: '#5f87ab', 'font-weight': 600, 'letter-spacing': 10, 'font-style': 'italic', ...center, opacity: 0.55 });

    // Glowing dashed sea route
    const routeHalo = path(A, overlay, '', { stroke: blue, 'stroke-width': 12, opacity: 0.28, filter: `url(#route-glow-${shot.id})` });
    const routeLine = path(A, overlay, '', { stroke: gold, 'stroke-width': 6.5, 'stroke-dasharray': '16 12' });
    const arrowHead = path(A, overlay, '', { stroke: gold, 'stroke-width': 7 });

    // Small crisp ship silhouette sailing along the dashed arc
    const ship = group(A, overlay, { opacity: 0 });
    path(A, ship, 'M-28 4 H28 L20 18 H-22 Z', { fill: '#ffffff', stroke: '#091522', 'stroke-width': 2.5 });
    box(A, ship, -14, -10, 26, 14, '#e2e8f0', { rx: 2, stroke: '#091522', 'stroke-width': 2 });
    box(A, ship, -6, -22, 10, 12, orange, { rx: 1 });

    const pStart = mapPin(A, overlay, 'Kapstadt', 'TRINKWASSER', '#ff9a83', 'left');
    const pEnd = mapPin(A, overlay, 'Lüderitz', 'KOLMANNSKUPPE', gold, 'left');

    // Clean floating header directly over full-bleed map
    box(A, ui, 82, 212, 68, 5, blue);
    kicker(A, ui, 'VERSORGUNG PER SCHIFF', 82, 268, blue);
    label(A, ui, 'Wasser aus Kapstadt', 77, 368, 84, { ...wide, fill: '#ffffff' });

    // Floating distance callout directly on dark Atlantic (no box border)
    const stat = group(A, ui);
    label(A, stat, '~1.000 KM', 80, 1295, 112, {
      ...wide, fill: gold, 'paint-order': 'stroke', stroke: '#091522', 'stroke-width': 10,
    });
    label(A, stat, 'PER SCHIFF AN DIE NAMIB-KÜSTE', 84, 1346, 29, {
      fill: blue, 'font-weight': 750, 'letter-spacing': 3, 'paint-order': 'stroke', stroke: '#091522', 'stroke-width': 6,
    });
    label(A, ui, 'Kartendaten: Natural Earth', 84, 1405, 23, { fill: muted, opacity: 0.8 });

    return { cam, lblNam, lblZaf, lblAtl, routeHalo, routeLine, arrowHead, ship, pStart, pEnd, stat };
  },
  update({ cam, lblNam, lblZaf, lblAtl, routeHalo, routeLine, arrowHead, ship, pStart, pEnd, stat }, t, A, shot) {
    const progress = A.ease('inOutSine', (t - shot.start) / 2.6);
    const midX = (africaMap.points.kapstadt[0] + africaMap.points.kolmanskop[0]) / 2 - 25;
    const midY = (africaMap.points.kapstadt[1] + africaMap.points.kolmanskop[1]) / 2 - 10;
    const screen = cam([midX, midY], A.lerp(2.05, 2.28, progress), 890);

    setPos(lblNam, [screen(africaMap.points.kolmanskop)[0] + 150, screen(africaMap.points.kolmanskop)[1] - 185]);
    setPos(lblZaf, [screen(africaMap.points.kapstadt)[0] + 195, screen(africaMap.points.kapstadt)[1] - 125]);
    setPos(lblAtl, screen(africaMap.points.atlanticLabel));

    const [sx, sy] = screen(africaMap.points.kapstadt);
    const [ex, ey] = screen(africaMap.points.kolmanskop);
    setPos(pStart.g, [sx, sy]);
    setPos(pEnd.g, [ex, ey]);

    const q = A.ease('out', (t - shot.params.routeAt + 0.15) / 2.0);
    const cx = Math.min(sx, ex) - 210;
    const cy = (sy + ey) / 2 + 10;
    const u = 1 - q;
    const bx = u * u * sx + 2 * u * q * cx + q * q * ex;
    const by = u * u * sy + 2 * u * q * cy + q * q * ey;
    const cqx = A.lerp(sx, cx, q);
    const cqy = A.lerp(sy, cy, q);
    const d = `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cqx.toFixed(1)} ${cqy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
    routeHalo.setAttribute('d', d);
    routeLine.setAttribute('d', d);

    if (q > 0.1) {
      const tx = 2 * u * (cx - sx) + 2 * q * (ex - cx);
      const ty = 2 * u * (cy - sy) + 2 * q * (ey - cy);
      const ang = Math.atan2(ty, tx);
      const a1x = bx - 26 * Math.cos(ang - 0.5);
      const a1y = by - 26 * Math.sin(ang - 0.5);
      const a2x = bx - 26 * Math.cos(ang + 0.5);
      const a2y = by - 26 * Math.sin(ang + 0.5);
      arrowHead.setAttribute('d', `M${a1x.toFixed(1)} ${a1y.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}L${a2x.toFixed(1)} ${a2y.toFixed(1)}`);
      arrowHead.setAttribute('opacity', A.clamp(q * 3));

      // Place ship smoothly near the midpoint/head of the drawn route
      const sq = Math.max(0, q - 0.14);
      const su = 1 - sq;
      const shx = su * su * sx + 2 * su * sq * cx + sq * sq * ex;
      const shy = su * su * sy + 2 * su * sq * cy + sq * sq * ey;
      ship.setAttribute('opacity', A.clamp(q * 2.5));
      ship.setAttribute('transform', `translate(${(shx - 42).toFixed(1)} ${shy.toFixed(1)})`);
    } else {
      arrowHead.setAttribute('opacity', 0);
      ship.setAttribute('opacity', 0);
    }

    appear(A, stat, t, shot.params.routeAt + 0.15, 0.36);
  },
});

// 4. BOOM — Editorial triptych using REAL historical photos of Kolmannskuppe (no grid, no generic boxes)
register('boom', {
  build(root, p, A, shot) {
    root.style.background = 'radial-gradient(ellipse at 50% 25%, #1d1a16, #0b111c 75%)';
    const svg = svgFor(root, A);
    const defs = A.svgEl('defs', {}, svg);

    box(A, svg, 82, 198, 68, 5, gold);
    kicker(A, svg, 'DIAMANTENRAUSCH · AB 1908', 82, 254, gold);
    label(A, svg, 'Luxus mitten im Sand', 77, 352, 84, { ...wide, fill: '#ffffff' });

    const items = [
      { key: 'villas', num: '01', title: 'LUXUSVILLEN', sub: 'Architektur nach deutschem Vorbild', color: gold, y: 424, focal: '50% 62%' },
      { key: 'ice', num: '02', title: 'EISFABRIK', sub: 'Täglich frisches Stangeneis in der Wüste', color: blue, y: 742, focal: '50% 55%' },
      { key: 'hospital', num: '03', title: 'RÖNTGENSTATION', sub: 'Eine der ersten im südlichen Afrika', color: orange, y: 1060, focal: '50% 45%' },
    ];

    const strips = items.map((item, i) => {
      const m = A.media(shot, item.key);
      const g = group(A, svg);
      const clipId = `strip-${shot.id}-${i}`;
      const clip = A.svgEl('clipPath', { id: clipId }, defs);
      box(A, clip, 64, item.y, 952, 282, '#fff', { rx: 16 });

      const inner = group(A, g, { 'clip-path': `url(#${clipId})` });
      A.svgEl('image', {
        href: m.src,
        x: 64, y: item.y - 35, width: 952, height: 360,
        preserveAspectRatio: 'xMidYMid slice',
        style: 'filter:contrast(1.08) saturate(0.95)',
      }, inner);

      // Left-to-right cinema gradient so photo shines on the right and editorial text pops on the left
      const gradId = `sg-${shot.id}-${i}`;
      const grad = A.svgEl('linearGradient', { id: gradId, x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
      A.svgEl('stop', { offset: '0%', 'stop-color': '#09111d', 'stop-opacity': 0.94 }, grad);
      A.svgEl('stop', { offset: '56%', 'stop-color': '#09111d', 'stop-opacity': 0.78 }, grad);
      A.svgEl('stop', { offset: '100%', 'stop-color': '#09111d', 'stop-opacity': 0.16 }, grad);
      box(A, inner, 64, item.y, 952, 282, `url(#${gradId})`);

      // Crisp left accent bar
      box(A, inner, 64, item.y, 10, 282, item.color);

      label(A, inner, item.num, 102, item.y + 82, 34, { fill: item.color, 'font-weight': 800, 'letter-spacing': 3 });
      label(A, inner, item.title, 100, item.y + 162, 62, { ...wide, fill: '#ffffff', 'letter-spacing': -2 });
      label(A, inner, item.sub, 102, item.y + 216, 31, { fill: ink, opacity: 0.9 });
      if (m.credit) {
        label(A, inner, `Foto: ${m.credit}`, 992, item.y + 260, 20, { fill: '#e2e8f0', opacity: 0.78, 'text-anchor': 'end' });
      }
      box(A, g, 64, item.y, 952, 282, 'none', { rx: 16, stroke: '#ffffff', 'stroke-opacity': 0.14, 'stroke-width': 1.5 });
      return g;
    });

    addFilmGrain(A, svg, shot.id, 0.05);
    return { strips };
  },
  update({ strips }, t, A, shot) {
    const times = [shot.params.villaAt, shot.params.iceAt, shot.params.xrayAt];
    strips.forEach((s, i) => {
      const q = A.ease('out', (t - (times[i] - 0.14)) / 0.36);
      s.setAttribute('opacity', q);
      s.setAttribute('transform', `translate(${((1 - q) * 36).toFixed(1)} 0)`);
    });
  },
});

// 5. X-RAY — Cinematic medical radiograph + anatomical skeleton + target reticles + SCHMUGGEL-CHECK
register('xray', {
  build(root, p, A, shot) {
    root.style.background = 'radial-gradient(ellipse at 50% 52%, #0c263a, #050c15 74%)';
    const svg = svgFor(root, A);
    const defs = A.svgEl('defs', {}, svg);
    addGlow(A, svg, `xray-glow-${shot.id}`, 7);
    addGlow(A, svg, `xray-gem-${shot.id}`, 9);

    // Subtle lightbox glow behind radiograph
    const filmGlow = A.svgEl('radialGradient', { id: `fg-${shot.id}`, cx: '50%', cy: '50%', r: '50%' }, defs);
    A.svgEl('stop', { offset: '0%', 'stop-color': '#22d3ee', 'stop-opacity': 0.16 }, filmGlow);
    A.svgEl('stop', { offset: '65%', 'stop-color': '#0ea5e9', 'stop-opacity': 0.05 }, filmGlow);
    A.svgEl('stop', { offset: '100%', 'stop-color': '#050c15', 'stop-opacity': 0 }, filmGlow);
    circle(A, svg, 540, 895, 480, { fill: `url(#fg-${shot.id})` });

    // Alert red wash that fades in at COMEDY_DROP
    const alertGlow = A.svgEl('radialGradient', { id: `ag-${shot.id}`, cx: '50%', cy: '54%', r: '48%' }, defs);
    A.svgEl('stop', { offset: '0%', 'stop-color': '#ef4444', 'stop-opacity': 0.24 }, alertGlow);
    A.svgEl('stop', { offset: '100%', 'stop-color': '#ef4444', 'stop-opacity': 0 }, alertGlow);
    const alertLayer = circle(A, svg, 540, 920, 480, { fill: `url(#ag-${shot.id})`, opacity: 0 });

    // Editorial header
    box(A, svg, 82, 198, 68, 5, blue);
    kicker(A, svg, 'RÖNTGEN IN DER WÜSTE', 82, 254, blue);
    const hTitle = label(A, svg, 'Topmoderne Medizin?', 77, 352, 84, { ...wide, fill: '#ffffff' });

    // Medical radiograph film corners & telemetry (clean, no heavy square box)
    const film = group(A, svg);
    const corners = 'M116 470 V424 H162 M964 470 V424 H918 M116 1278 V1324 H162 M964 1278 V1324 H918';
    path(A, film, corners, { stroke: '#7dd3fc', 'stroke-width': 3, opacity: 0.65 });
    label(A, film, 'R', 142, 482, 34, { fill: '#7dd3fc', 'font-weight': 700, opacity: 0.65 });
    label(A, film, 'L', 938, 482, 34, { fill: '#7dd3fc', 'font-weight': 700, opacity: 0.65, 'text-anchor': 'end' });
    label(A, film, 'KOLMANNSKUPPE · 65 kV · AP', 142, 1304, 22, { fill: '#7dd3fc', 'letter-spacing': 3, opacity: 0.55 });
    // Minimal millimeter scale ticks on right edge
    let ticks = '';
    for (let y = 560; y <= 1180; y += 24) {
      const len = (y - 560) % 120 === 0 ? 22 : 10;
      ticks += `M${952 - len} ${y}H952`;
    }
    path(A, film, ticks, { stroke: '#7dd3fc', 'stroke-width': 1.5, opacity: 0.35 });

    // Smooth anatomical torso & glowing radiograph skeleton
    const body = group(A, film, { transform: 'translate(540 890)' });

    // Soft organic human silhouette (head, neck, sloping shoulders, torso, arms, hips)
    path(A, body, 'M0 -345 C42 -345 64 -308 60 -260 C56 -222 42 -202 36 -184 C64 -168 134 -152 158 -114 C178 -80 184 40 176 140 L132 142 C132 62 126 -24 116 -64 C112 22 108 118 118 220 C122 276 112 340 106 378 H34 L18 242 H-18 L-34 378 H-106 C-112 340 -122 276 -118 220 C-108 118 -112 22 -116 -64 C-126 -24 -132 62 -132 142 L-176 140 C-184 40 -178 -80 -158 -114 C-134 -152 -64 -168 -36 -184 C-42 -202 -56 -222 -60 -260 C-64 -308 -42 -345 0 -345 Z',
      { fill: '#0e344d', 'fill-opacity': 0.52, stroke: '#67e8f9', 'stroke-opacity': 0.42, 'stroke-width': 3 });

    // Glowing X-ray skeleton inside
    const bones = group(A, body, { filter: `url(#xray-glow-${shot.id})`, opacity: 0.85 });
    // Cranium outline
    path(A, bones, 'M0 -326 C30 -326 46 -298 42 -260 C38 -232 22 -214 0 -214 C-22 -214 -38 -232 -42 -260 C-46 -298 -30 -326 0 -326 Z',
      { fill: '#bae6fd', 'fill-opacity': 0.14, stroke: '#e0f2fe', 'stroke-width': 2.5 });
    // Clavicles (collarbones)
    path(A, bones, 'M-8 -142 C-42 -156 -88 -152 -118 -128 M8 -142 C42 -156 88 -152 118 -128',
      { stroke: '#e0f2fe', 'stroke-width': 5.5, opacity: 0.85 });
    // Spine vertebrae
    for (let y = -188; y <= 145; y += 26) {
      box(A, bones, -10, y, 20, 14, '#e0f2fe', { rx: 4, opacity: y < 20 ? 0.72 : 0.48 });
    }
    // Sternum
    path(A, bones, 'M-7 -132 H7 L5 -12 H-5 Z', { fill: '#e0f2fe', opacity: 0.52 });
    // 7 curved rib pairs
    const ribSpecs = [
      [-122, 62, 12], [-98, 80, 14], [-72, 92, 16], [-46, 98, 17], [-20, 96, 18], [6, 86, 16], [32, 70, 14],
    ];
    for (const [ry, w, drop] of ribSpecs) {
      path(A, bones, `M-12 ${ry} C${-w * 0.55} ${ry - 14} ${-w} ${ry + 4} ${-w * 0.86} ${ry + drop + 10}`,
        { stroke: '#e0f2fe', 'stroke-width': 5.5, opacity: 0.74 });
      path(A, bones, `M12 ${ry} C${w * 0.55} ${ry - 14} ${w} ${ry + 4} ${w * 0.86} ${ry + drop + 10}`,
        { stroke: '#e0f2fe', 'stroke-width': 5.5, opacity: 0.74 });
    }
    // Pelvis (hip wings)
    path(A, bones, 'M-22 152 C-66 128 -106 154 -96 206 C-88 242 -50 250 -24 226 M22 152 C66 128 106 154 96 206 C88 242 50 250 24 226',
      { fill: '#bae6fd', 'fill-opacity': 0.12, stroke: '#e0f2fe', 'stroke-width': 4.5, opacity: 0.65 });

    // Glowing scan beam
    const beamGrad = A.svgEl('linearGradient', { id: `beam-${shot.id}`, x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
    A.svgEl('stop', { offset: '0%', 'stop-color': '#38bdf8', 'stop-opacity': 0 }, beamGrad);
    A.svgEl('stop', { offset: '50%', 'stop-color': '#67e8f9', 'stop-opacity': 0.65 }, beamGrad);
    A.svgEl('stop', { offset: '100%', 'stop-color': '#38bdf8', 'stop-opacity': 0 }, beamGrad);
    const beam = group(A, film);
    box(A, beam, 130, -32, 820, 64, `url(#beam-${shot.id})`);
    path(A, beam, 'M130 0 H950', { stroke: '#e0f2fe', 'stroke-width': 2.5, opacity: 0.9 });

    // 3 glowing diamonds hidden in stomach + rotating target reticle
    const gems = group(A, body, { opacity: 0 });
    circle(A, gems, 0, 96, 118, { fill: gold, opacity: 0.14 });
    const reticle = group(A, gems, { transform: 'translate(0 96)' });
    circle(A, reticle, 0, 0, 108, { fill: 'none', stroke: red, 'stroke-width': 2.5, 'stroke-dasharray': '14 10', opacity: 0.85 });
    path(A, reticle, 'M-126 0 H-92 M92 0 H126 M0 -126 V-92 M0 92 V126', { stroke: red, 'stroke-width': 3 });

    diamond(A, gems, -44, 78, 0.72, gold, `xray-gem-${shot.id}`);
    diamond(A, gems, 40, 68, 0.78, '#ffe666', `xray-gem-${shot.id}`);
    diamond(A, gems, 0, 132, 0.75, gold, `xray-gem-${shot.id}`);

    // Editorial double-border red stamp SCHMUGGEL-CHECK
    const stamp = group(A, svg, { opacity: 0, transform: 'translate(540 580) rotate(-5)' });
    box(A, stamp, -324, -56, 648, 112, '#1f070c', { rx: 10, 'fill-opacity': 0.92, stroke: red, 'stroke-width': 5 });
    box(A, stamp, -312, -44, 624, 88, 'none', { rx: 6, stroke: red, 'stroke-opacity': 0.55, 'stroke-width': 2 });
    label(A, stamp, 'SCHMUGGEL-CHECK', 0, 20, 48, { ...wide, ...center, fill: red, 'letter-spacing': 3 });

    note(A, svg, 'Illustration · schematische Darstellung', 82, 1372);
    addFilmGrain(A, svg, shot.id, 0.06);
    return { beam, gems, reticle, stamp, body, alertLayer, hTitle };
  },
  update({ beam, gems, reticle, stamp, body, alertLayer, hTitle }, t, A, shot) {
    const scanY = 510 + 700 * (0.5 + 0.5 * Math.sin((t - shot.start) * 2.2));
    beam.setAttribute('transform', `translate(0 ${scanY.toFixed(1)})`);

    const dropQ = A.ease('out', (t - shot.params.dropAt) / 0.35);
    const zoom = 1 + 0.16 * dropQ;
    body.setAttribute('transform', `translate(540 ${(890 - 44 * dropQ).toFixed(1)}) scale(${zoom.toFixed(3)})`);
    alertLayer.setAttribute('opacity', dropQ);
    if (dropQ > 0.2) hTitle.textContent = 'Gegen Schmuggel!';

    const gemQ = A.ease('out', (t - shot.params.gemsAt + 0.15) / 0.35);
    gems.setAttribute('opacity', gemQ);
    reticle.setAttribute('transform', `translate(0 96) rotate(${((t - shot.start) * 24).toFixed(1)})`);

    const stampQ = A.ease('out', (t - shot.params.dropAt - 0.12) / 0.28);
    stamp.setAttribute('opacity', stampQ);
    const sScale = 1.18 - 0.18 * stampQ;
    stamp.setAttribute('transform', `translate(540 578) rotate(-5) scale(${sScale.toFixed(3)})`);
  },
});

// 6. DECLINE — Full-bleed Kolmannskuppe wide photo (dark sepia cinema grade) + minimalist timeline 1908 → 1956
register('decline', {
  build(root, p, A, shot) {
    const image = photoLayer(root, { focal: '55% 42%' }, A, shot);
    image.style.filter = 'contrast(1.12) saturate(0.55) sepia(0.32) brightness(0.42)';
    const svg = svgFor(root, A);
    scrim(A, svg, `dec-${shot.id}`, [[0, 0.84], [0.26, 0.55], [0.55, 0.58], [0.80, 0.86], [1, 0.98]]);

    box(A, svg, 82, 208, 68, 5, orange);
    kicker(A, svg, 'DER NIEDERGANG', 82, 264, gold);
    label(A, svg, 'Die Stadt leert sich', 77, 362, 88, { ...wide, fill: '#ffffff' });

    // Oversized editorial background year typography
    const bigYear = label(A, svg, '1956', 540, 1105, 310, {
      ...wide, ...center, fill: gold, opacity: 0.14, 'letter-spacing': -12,
    });

    // Minimalist horizontal timeline directly on dark photo
    const railY = 720;
    path(A, svg, `M130 ${railY} H920`, { stroke: '#ffffff', 'stroke-opacity': 0.24, 'stroke-width': 4 });
    const fillLine = path(A, svg, `M130 ${railY} H130`, { stroke: gold, 'stroke-width': 6 });

    [[130, '1908', 'Fund'], [525, '1928', 'Funde im Süden'], [920, '1956', 'Verlassen']].forEach(([x, yr, desc], i) => {
      circle(A, svg, x, railY, i === 2 ? 16 : 12, { fill: i === 2 ? gold : orange, stroke: '#09111c', 'stroke-width': 4 });
      label(A, svg, yr, x, 672, i === 2 ? 48 : 40, { ...center, fill: i === 2 ? gold : '#ffffff', 'font-weight': 800 });
      label(A, svg, desc, x, 778, 28, { ...center, fill: ink, opacity: 0.88 });
    });

    // Clean floating statement (no bulky rectangle panel)
    const statement = group(A, svg);
    label(A, statement, '1956', 82, 1048, 128, { ...wide, fill: gold });
    label(A, statement, 'Die letzte Tür schließt.', 84, 1134, 54, { fill: '#ffffff', 'font-weight': 750, 'letter-spacing': -1.2 });
    label(A, statement, 'Kolmannskuppe wird zur Geisterstadt.', 84, 1194, 36, { fill: ink, opacity: 0.88 });

    const credit = shot.media.photo.credit;
    label(A, svg, `Quelle: Geological Survey of Namibia · Foto: ${credit}`, 84, 1378, 23, { fill: muted, opacity: 0.85 });
    addFilmGrain(A, svg, shot.id, 0.055);
    return { image, fillLine, statement, bigYear };
  },
  update({ image, fillLine, statement, bigYear }, t, A, shot) {
    const p = A.clamp((t - shot.start) / (shot.end - shot.start));
    image.style.transform = `scale(${(1 + 0.09 * p).toFixed(3)})`;
    const q = A.ease('out', (t - shot.start) / 1.8);
    fillLine.setAttribute('d', `M130 720 H${(130 + 790 * q).toFixed(1)}`);
    appear(A, statement, t, shot.start + 0.75, 0.38);
    bigYear.setAttribute('opacity', (0.04 + 0.12 * q).toFixed(3));
  },
});
