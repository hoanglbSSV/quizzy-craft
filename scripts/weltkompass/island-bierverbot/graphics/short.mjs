import {
  appear, box, center, circle, drafting, footageTitle, gold, green, group, heading, ink, kicker,
  label, marker, muted, note, panel, path, photoLayer, photoScene, red, scrim, setPoint, small,
  svgFor, wide, worldMap,
} from '../../tools/short-art.mjs';

const register = (name, module) => { window.DOC_GFX[`island-bierverbot-${name}`] = module; };

function bottle(A, root, x, y, color, wine = false) {
  const g = group(A, root, { transform: `translate(${x} ${y})` });
  path(A, g, 'M-18-112h36v56q0 12 24 29q10 7 10 22v87q0 13-12 13h-80q-12 0-12-13V-5q0-15 10-22q24-17 24-29z',
    { fill: wine ? '#612631' : '#263d55', stroke: color, 'stroke-width': 5 });
  box(A, g, -19, -122, 38, 20, color, { rx: 2 });
  box(A, g, -47, 15, 94, 36, color, { opacity: 0.65 });
}
function pint(A, root, x, y, scale = 1, fill = '#c67924') {
  const g = group(A, root, { transform: `translate(${x} ${y}) scale(${scale})` });
  path(A, g, 'M-62-108h124L46 92q0 8-13 8h-66q-13 0-13-8z', { fill: '#273b4d', stroke: '#ffda96', 'stroke-width': 5 });
  const drink = path(A, g, 'M-56-45h112L43 88q0 6-10 6h-66q-10 0-10-6z', { fill });
  path(A, g, 'M-58-53q9-17 22-12q18-22 39-8q26-13 42 10q11-2 14 9l-2 18h-114z', { fill: '#fff0cc' });
  return { g, drink };
}

register('photo', photoScene({ color: gold, titles: ['74 JAHRE', 'BIER VERBOTEN'], tag: 'ISLAND', coverTag: 'WELTKOMPASS  /  ISLAND' }));
register('hold', footageTitle());

register('hook', {
  build(root, p, A, shot) {
    const svg = svgFor(root, A);
    scrim(A, svg, `beer-hook-${shot.id}`, [[0, 0.86], [0.28, 0.43], [0.48, 0.02], [0.66, 0.73], [1, 0.97]]);
    kicker(A, svg, 'WELTKOMPASS  /  ISLAND', 83, 231);
    const cards = [81, 393, 705].map((x, i) => {
      const card = group(A, svg);
      const inner = group(A, card, { transform: `translate(${x} 0)` });
      panel(A, inner, 0, 281, 293, 186, i === 2 ? red : green);
      label(A, inner, ['WODKA', 'WEIN', 'BIER'][i], 146, 362, 45, { ...center, 'letter-spacing': -1.8 });
      label(A, inner, i === 2 ? 'VERBOTEN' : 'ERLAUBT', 146, 421, 28, { ...center, fill: i === 2 ? red : green, 'letter-spacing': 2 });
      return card;
    });
    const copy = group(A, svg);
    label(A, copy, 'BIER VERBOTEN', 78, 1132, 119, { ...wide, fill: gold });
    label(A, copy, 'WODKA LEGAL?', 81, 1237, 99, wide);
    return { cards, copy };
  },
  update({ cards, copy }, t, A, shot) {
    const times = [shot.start - 0.18, shot.params.wine, shot.params.beer];
    cards.forEach((card, i) => appear(A, card, t, times[i], 0.29));
    appear(A, copy, t, shot.start + 0.06);
  },
});

const island = [-21.9, 64.15];
const spain = [-3.7, 40.4];
register('map', {
  build(root, p, A, shot) {
    const { svg, cam, overlay } = worldMap(root, A, shot, 476, 745);
    const trade = p.mode === 'trade';
    heading(A, svg, 'NORDATLANTIK', [trade ? 'Fisch und Wein' : 'Island']);
    const route = path(A, overlay, '', { stroke: gold, 'stroke-width': 6, 'stroke-dasharray': '11 10' });
    const home = marker(A, overlay, trade ? 'Island' : 'Reykjavík', gold);
    const away = trade ? marker(A, overlay, 'Spanien', '#ff9a83') : null;
    const year = group(A, svg);
    if (trade) {
      panel(A, year, 81, 1253, 908, 122, '#816844');
      label(A, year, '1922', 114, 1332, 59, { ...wide, fill: gold });
      label(A, year, 'Spanischer Wein erlaubt', 320, 1328, 44, { fill: ink });
    } else {
      note(A, svg, 'NASA Blue Marble', 83, 1378);
    }
    return { cam, route, home, away, year };
  },
  update({ cam, route, home, away, year }, t, A, shot) {
    const progress = A.ease('inOutSine', (t - shot.start) / 2.0);
    if (!away) {
      const screen = cam([-20.3, 63.6], 6 + 4 * progress);
      setPoint(home, screen(island));
      return;
    }
    const screen = cam([-15, 54.2], 4.6 + 0.25 * progress);
    const [x, y] = screen(island);
    const [tx, ty] = screen(spain);
    const q = A.ease('out', (t - shot.start + 0.09) / 1.9);
    setPoint(home, [x, y]);
    setPoint(away, [tx, ty]);
    route.setAttribute('d', `M${x} ${y}Q${x - 134 * q} ${y + 120 * q} ${A.lerp(x, tx, q)} ${A.lerp(y, ty, q)}`);
    appear(A, year, t, shot.params.focus - 0.30);
  },
});

register('timeline', {
  build(root, p, A) {
    const svg = drafting(root, A, '#252b39');
    const mode = p.mode;
    const years = mode === 'end';
    heading(A, svg, 'ISLAND · PROHIBITION', [mode === 'law' ? 'Bier bleibt verboten' : 'Das Alkoholverbot']);
    const railY = 740;
    box(A, svg, 126, railY - 3, 825, 6, '#38485d', { rx: 3 });
    const fill = box(A, svg, 126, railY - 4, 0, 8, gold, { rx: 4 });
    [[126, '1915'], [204, '1922'], [349, '1935'], [950, '1989']].forEach(([x, year], i) => {
      circle(A, svg, x, railY, 13, { fill: i === 3 ? green : gold, stroke: '#0f172a', 'stroke-width': 4 });
      label(A, svg, year, x, i === 1 ? 698 : 820, 41, { ...center, 'letter-spacing': -1.5 });
    });
    const card = group(A, svg);
    panel(A, card, 79, 964, 920, 291, years ? green : '#465870');
    label(A, card, mode === 'law' ? '1935' : years ? '74 JAHRE' : '1915', 114, 1075, 105, { ...wide, fill: years ? green : gold });
    label(A, card, mode === 'law' ? 'Spirituosen wieder erlaubt' : years ? 'Bis zum 1. März 1989' : 'Alkoholverbot tritt in Kraft', 120, 1156, 48, { 'letter-spacing': -1 });
    const extra = mode === 'law' ? label(A, card, 'Bier über 2,25 % bleibt verboten', 122, 1224, 40, { fill: red }) : null;
    note(A, svg, 'Quelle: Universität Island');
    return { fill, card, extra };
  },
  update({ fill, card, extra }, t, A, shot) {
    const mode = shot.params.mode;
    const q = A.ease('out', (t - shot.start) / 1.22);
    fill.setAttribute('width', mode === 'end' ? 824 * q : mode === 'law' ? 223 * q : 24 * q);
    appear(A, card, t, shot.params.years ?? shot.start + 0.12);
    if (extra) extra.setAttribute('opacity', A.ease('out', (t - shot.params.beer) / 0.28));
  },
});

register('reason', {
  build(root, p, A) {
    const svg = drafting(root, A, '#2d2b3c');
    heading(A, svg, 'ARGUMENT DER BEFÜRWORTER', ['Billiges Bier?']);
    panel(A, svg, 85, 628, 415, 527);
    panel(A, svg, 580, 628, 415, 527);
    pint(A, svg, 291, 808, 1.15);
    bottle(A, svg, 786, 808, '#b7d3e9');
    label(A, svg, 'Bier', 291, 1002, 55, center);
    label(A, svg, 'Schnaps', 786, 1002, 55, center);
    label(A, svg, 'Günstig', 291, 1094, 45, { ...center, fill: gold });
    label(A, svg, 'Teurer', 786, 1094, 45, { ...center, fill: muted });
    const copy = group(A, svg);
    label(A, copy, 'Befürchtung: mehr Alkoholkonsum', 85, 1303, 41, { fill: gold });
    return { copy };
  },
  update: ({ copy }, t, A, shot) => appear(A, copy, t, shot.params.beer),
});

register('mix', {
  build(root, p, A) {
    const svg = drafting(root, A, '#382a30');
    heading(A, svg, 'DIE IDEE IN DER KNEIPE', ['Und die Lösung?'], gold);
    const question = group(A, svg);
    circle(A, question, 540, 860, 222, { fill: '#2b2937', stroke: '#866745', 'stroke-width': 3 });
    label(A, question, '?', 540, 972, 302, { ...wide, ...center, fill: gold });
    const components = group(A, svg);
    pint(A, components, 243, 760, 1.1, '#e3ae50');
    bottle(A, components, 526, 760, '#bcd9e0');
    const { drink } = pint(A, components, 845, 760, 1.22);
    label(A, components, '+', 385, 775, 58, { ...center, fill: gold });
    label(A, components, '=', 684, 775, 58, { ...center, fill: gold });
    label(A, components, 'Leichtbier', 243, 940, 41, center);
    label(A, components, 'Schnaps', 526, 940, 41, center);
    const result = group(A, svg);
    panel(A, result, 81, 1021, 918, 229, '#987144');
    label(A, result, 'BJÓRLÍKI', 540, 1127, 114, { ...wide, ...center, fill: gold });
    label(A, result, 'Ersatzbier', 540, 1200, 44, { ...small, ...center });
    return { components, question, result, drink };
  },
  update({ components, question, result, drink }, t, A, shot) {
    const qIcons = appear(A, components, t, shot.params.mix - 0.16);
    question.setAttribute('opacity', 1 - qIcons);
    const q = appear(A, result, t, shot.params.name);
    drink.setAttribute('opacity', 0.48 + 0.52 * q);
  },
});

register('date', {
  build(root, p, A, shot) {
    const image = photoLayer(root, { focal: 'center 45%' }, A, shot);
    const svg = svgFor(root, A);
    scrim(A, svg, `release-${shot.id}`, [[0, 0.57], [0.27, 0.07], [0.43, 0.04], [0.66, 0.72], [1, 0.98]]);
    kicker(A, svg, 'ISLAND · MODERNES SYMBOLBILD', 83, 264);
    const day = group(A, svg);
    panel(A, day, 82, 1019, 914, 271, green);
    box(A, day, 82, 1019, 914, 18, green, { rx: 6 });
    label(A, day, '1. MÄRZ 1989', 540, 1152, 108, { ...wide, ...center });
    label(A, day, 'BIERVERBOT AUFGEHOBEN', 540, 1230, 33, { ...center, fill: green, 'letter-spacing': 2.5 });
    note(A, svg, `Foto: ${shot.media.photo.credit}`);
    return { image, day };
  },
  update({ image, day }, t, A, shot) {
    image.style.transform = `scale(${1 + 0.12 * A.clamp((t - shot.start) / (shot.end - shot.start))})`;
    appear(A, day, t, shot.params.dateReveal - 0.38, 0.32);
  },
});
