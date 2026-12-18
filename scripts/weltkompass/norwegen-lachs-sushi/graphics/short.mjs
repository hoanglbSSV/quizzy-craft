import {
  appear, black, blue, box, center, circle, drafting, fish, footageTitle, gold, group, heading, ink, kicker,
  label, marker, note, panel, path, photoScene, red, salmon, scrim, setPoint, small, svgFor, wide, worldMap,
} from '../../tools/short-art.mjs';

const register = (name, module) => { window.DOC_GFX[`norwegen-lachs-sushi-${name}`] = module; };

function nigiri(A, root, x, y, scale = 1, tuna = false) {
  const piece = group(A, root, { transform: `translate(${x} ${y}) scale(${scale})` });
  path(A, piece, 'M-101 2q0-40 43-43H56q44 3 44 43v39q0 32-36 38H-64q-37-6-37-38z',
    { fill: '#efeadc', stroke: '#fff6e4', 'stroke-width': 5 });
  path(A, piece, 'M-133-4q18-52 66-57l128-6q45 1 67 38l5 27q-20 12-48-1q-18-15-45-1q-21 13-51 3q-22-12-53 1q-33 13-69-4z',
    { fill: tuna ? '#b74e58' : '#f08a6b', stroke: tuna ? '#e28b93' : '#ffd1b3', 'stroke-width': 5 });
  path(A, piece, 'M-100-26q29-19 50-18m9 20q31-19 56-24m4 24q30-19 58-22m4 24 19-8',
    { stroke: tuna ? '#d47381' : '#ffd8c4', 'stroke-width': 7 });
  for (const [u, v] of [[-70, 19], [-53, 47], [-29, 17], [-9, 39], [15, 60], [41, 27], [70, 55], [74, 14]]) {
    path(A, piece, `M${u} ${v}l8 4`, { stroke: '#a8a398', 'stroke-width': 4, opacity: 0.66 });
  }
  return piece;
}

register('photo', photoScene({ color: gold, titles: ['LACHS-SUSHI', 'WARUM NORWEGEN?'], tag: 'JAPAN', coverTag: 'WELTKOMPASS  /  NORWEGEN' }));
register('hold', footageTitle());

register('hook', {
  build(root, p, A, shot) {
    const svg = svgFor(root, A);
    scrim(A, svg, `sushi-hook-${shot.id}`, [[0, 0.55], [0.26, 0.07], [0.43, 0.05], [0.71, 0.88], [1, 0.99]]);
    kicker(A, svg, 'WELTKOMPASS  /  NORWEGEN', 82, 274, gold);
    const copy = group(A, svg);
    label(A, copy, 'LACHS-SUSHI', 78, 1087, 135, { ...wide, fill: gold });
    label(A, copy, 'WARUM NORWEGEN?', 86, 1177, 72, { ...wide, 'letter-spacing': -3 });
    const stamp = group(A, svg);
    const diagonal = group(A, stamp, { transform: 'translate(619 1242) rotate(-6)' });
    panel(A, diagonal, 0, 0, 350, 87, red);
    label(A, diagonal, 'DAMALS SELTEN', 175, 56, 31, { ...center, fill: red, 'letter-spacing': 1.5 });
    return { copy, stamp };
  },
  update({ copy, stamp }, t, A, shot) {
    appear(A, copy, t, shot.start + 0.12);
    appear(A, stamp, t, shot.params.cross);
  },
});

register('fish', {
  build(root, p, A) {
    const svg = drafting(root, A, '#253344');
    heading(A, svg, 'JAPAN · VOR DEN 1980ERN', ['Wilder Pazifiklachs'], salmon);
    circle(A, svg, 540, 814, 300, { fill: '#1a3248', stroke: '#49627a', 'stroke-dasharray': '6 12', 'stroke-width': 3 });
    path(A, svg, 'M190 815h700m-350-335v666', { stroke: '#48637b', 'stroke-width': 2 });
    fish(A, svg, 558, 808, 1.88);
    const warning = group(A, svg);
    path(A, warning, 'M807 1014l64-102 64 102z', { fill: gold, stroke: '#0f172a', 'stroke-width': 5 });
    label(A, warning, '!', 871, 998, 67, { ...center, fill: black });
    panel(A, warning, 82, 1156, 914, 133);
    label(A, warning, 'Sorge vor Parasiten', 109, 1240, 53, { ...wide, fill: gold });
    return { warning };
  },
  update: ({ warning }, t, A, shot) => appear(A, warning, t, shot.params.accent),
});

register('choice', {
  build(root, p, A) {
    const svg = drafting(root, A);
    heading(A, svg, 'JAPAN · FISCH AUF DEM TELLER', ['Eine Frage der Küche'], salmon);
    const tiles = [80, 567].map((x, i) => {
      const tile = group(A, svg);
      const card = group(A, tile, { transform: `translate(${x} 0)` });
      panel(A, card, 0, 614, 432, 529);
      if (i) {
        nigiri(A, card, 218, 806, 1.18, true);
      } else {
        path(A, card, 'M97 795h214l58-40M98 795q1 96 104 96q105 0 109-96',
          { stroke: '#c0cbd8', fill: '#26344a', 'stroke-width': 8 });
        fish(A, card, 210, 771, 0.6);
        path(A, card, 'M144 715q-19-28 7-50m50 50q-19-28 7-50', { stroke: '#ffd199', 'stroke-width': 5 });
      }
      label(A, card, i ? 'Thunfisch' : 'Lachs', 216, 1006, 63, center);
      label(A, card, i ? 'Für Sushi' : 'Oft gegart', 216, 1072, 36, { ...center, ...small });
      return tile;
    });
    return { tiles };
  },
  update({ tiles }, t, A, shot) {
    tiles.forEach((tile, i) => appear(A, tile, t, shot.start + i * 0.16));
  },
});

const oslo = [10.75, 59.92];
const tokyo = [139.75, 35.68];
register('route', {
  build(root, p, A, shot) {
    const { svg, cam, overlay } = worldMap(root, A, shot, 473, 735);
    heading(A, svg, 'HANDELSDELEGATION', ['Project Japan'], blue);
    const travelMask = A.svgEl('clipPath', { id: `route-${shot.id}` }, A.svgEl('defs', {}, svg));
    const travel = box(A, travelMask, 0, 0, 0, 1920, 'white');
    const route = path(A, overlay, '', { stroke: salmon, 'stroke-width': 7, 'stroke-dasharray': '14 10', 'clip-path': `url(#route-${shot.id})` });
    const plane = path(A, overlay, 'M-26 4l18-6 12-21 7-1-5 20 18-3 5 4-22 13-9 18-7 1 1-17-15 4z',
      { fill: gold, stroke: black, 'stroke-width': 2 });
    const home = marker(A, overlay, 'Oslo', blue);
    const away = marker(A, overlay, 'Tokio', salmon, 'right');
    const year = group(A, svg);
    label(A, year, '1985', 84, 1362, 134, { ...wide, fill: gold });
    label(A, year, 'Norwegen → Japan', 399, 1333, 52, { fill: ink });
    note(A, svg, 'Route schematisch · NASA Blue Marble', 404, 1385);
    return { cam, route, home, away, plane, year, travel };
  },
  update({ cam, route, home, away, plane, year, travel }, t, A, shot) {
    const recent = A.ease('inOutSine', (t - shot.start) / 1.35);
    const screen = cam([A.lerp(59, 74, recent), 53], A.lerp(2.55, 2.59, recent));
    const [x, y] = screen(oslo);
    const [tx, ty] = screen(tokyo);
    setPoint(home, [x, y]);
    setPoint(away, [tx, ty]);
    const arc = `M${x} ${y}Q${(x + tx) / 2} ${Math.min(y, ty) - 270} ${tx} ${ty}`;
    route.setAttribute('d', arc);
    const q = A.ease('inOutSine', (t - shot.start + 0.04) / (shot.end - shot.start - 0.28));
    const length = route.getTotalLength();
    const point = route.getPointAtLength(q * length);
    const behind = route.getPointAtLength(Math.max(0, q * length - 2));
    const ahead = route.getPointAtLength(Math.min(length, q * length + 2));
    const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI) + 12;
    travel.setAttribute('width', point.x + 6);
    plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
    appear(A, year, t, shot.params.year);
  },
});

register('skepsis', {
  build(root, p, A) {
    const svg = drafting(root, A, '#332b3c');
    heading(A, svg, 'DAS ANGEBOT IN JAPAN', ['Roher Zuchtlachs?'], salmon);
    const card = group(A, svg);
    panel(A, card, 142, 630, 805, 527, '#76555d');
    nigiri(A, card, 540, 813, 1.46);
    const stamp = group(A, svg);
    const slanted = group(A, stamp, { transform: 'translate(216 977) rotate(-5)' });
    panel(A, slanted, 0, 0, 652, 131, red);
    label(A, slanted, 'ERST MAL SKEPSIS', 326, 86, 54, { ...center, fill: red, 'letter-spacing': 0.7 });
    const why = group(A, svg);
    label(A, why, 'Lachs galt vielen als Fisch zum Grillen.', 83, 1295, 42, small);
    return { card, stamp, why };
  },
  update({ card, stamp, why }, t, A, shot) {
    appear(A, card, t, shot.start - 0.13);
    appear(A, stamp, t, shot.params.reveal);
    appear(A, why, t, shot.params.grill - 0.20);
  },
});

register('deal', {
  build(root, p, A) {
    const svg = drafting(root, A, '#203d54');
    heading(A, svg, 'MARKTDURCHBRUCH', ['Ein Deal in Japan'], blue);
    label(A, svg, '1992', 75, 726, 211, { ...wide, fill: gold });
    const copy = group(A, svg);
    panel(A, copy, 83, 819, 910, 205, '#4a7192');
    label(A, copy, 'Nichirei', 118, 908, 73, wide);
    label(A, copy, 'Japanischer Tiefkühlkonzern', 120, 980, 40, small);
    const result = group(A, svg);
    panel(A, result, 83, 1090, 910, 222, salmon);
    nigiri(A, result, 811, 1196, 0.62);
    label(A, result, 'Für Sushi und Sashimi', 119, 1223, 59, { ...wide, fill: salmon, 'letter-spacing': -2 });
    note(A, svg, 'Quelle: The Japan Times / Japan Up Close');
    return { copy, result };
  },
  update({ copy, result }, t, A, shot) {
    appear(A, copy, t, shot.params.name);
    appear(A, result, t, shot.params.sushi);
  },
});
