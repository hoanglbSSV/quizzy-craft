import { back, cue, out, progress } from './motion.js';
import { glyphMask, measure, rng, sizeForCap, svg } from './lettering.js';

/* Chữ ghép thành burger: CHEAP = vỏ bánh trên (uốn vòm), FAST = miếng thịt (trượt nhanh),
   ENGINEERED = vỏ bánh dưới (vẽ nét bản vẽ kỹ thuật rồi mới tô). */
const CX = 960;
const W = 1120;
const TOP_BASE = 468;
const PATTY_CAP = 160;
const PATTY_BASE = TOP_BASE + 44 + PATTY_CAP;
const BOTTOM_CAP = 116;
const BOTTOM_BASE = PATTY_BASE + 30 + BOTTOM_CAP;

function flat(parent, text, cap, base, width, attrs = {}) {
  const size = sizeForCap(text, cap);
  return svg('text', {
    x: CX - width / 2, y: base, 'font-size': size, textLength: width, lengthAdjust: 'spacingAndGlyphs', ...attrs,
  }, parent);
}

export function createScene(root, words, estimate) {
  root.innerHTML = `<svg class="word-burger" viewBox="0 0 1920 1080" aria-label="Cheap, fast, engineered">
    <defs>
      <clipPath id="patty-clip"></clipPath>
      <clipPath id="bottom-fill-clip"><rect x="0" y="0" width="0" height="1080"/></clipPath>
    </defs>
    <ellipse class="burger-shadow" cx="${CX}" cy="${BOTTOM_BASE + 46}" rx="560" ry="26"/>
    <g class="layer-bottom"></g>
    <g class="layer-patty"></g>
    <path class="lettuce" d=""/>
    <g class="layer-top"></g>
  </svg>`;
  const art = root.querySelector('.word-burger');
  const random = rng(2);

  // CHEAP: từng chữ cao thấp theo vòm bánh, hạt mè nằm trong nét chữ.
  const topLayer = art.querySelector('.layer-top');
  const topSize = sizeForCap('CHEAP', 300);
  const topWidth = measure('CHEAP', topSize).width;
  const kx = (W * 0.94) / topWidth;
  let pen = CX - (W * 0.94) / 2;
  const letters = [];
  for (const [i, char] of [...'CHEAP'].entries()) {
    const advance = measure(char, topSize).width;
    const centre = (pen + advance * kx / 2 - CX) / (W * 0.47);
    const sy = 0.46 + 0.54 * Math.sqrt(Math.max(0, 1 - centre * centre * 0.9));
    const group = svg('g', {}, topLayer);
    const inner = svg('g', { transform: 'translate(' + pen + ' ' + TOP_BASE + ') scale(' + kx + ' ' + sy + ')' }, group);
    svg('text', { class: 'bun-letter', 'font-size': topSize, x: 0, y: 0 }, inner);
    inner.lastChild.textContent = char;
    const mask = glyphMask(char, topSize, 0.4);
    for (let seeds = 0, tries = 0; seeds < 3 && tries < 200; tries++) {
      const x = random() * advance;
      const y = -mask.ascent * (0.42 + random() * 0.45);
      if (![[0, 0], [-16, 0], [16, 0], [0, -14], [0, 14]].every(([dx, dy]) => mask.inside(x + dx, y + dy))) continue;
      svg('ellipse', {
        class: 'sesame', cx: pen + x * kx, cy: TOP_BASE + y * sy, rx: 10, ry: 4.6,
        transform: 'rotate(' + (random() * 70 - 35) + ' ' + (pen + x * kx) + ' ' + (TOP_BASE + y * sy) + ')',
      }, group);
      seeds++;
    }
    letters.push({ group, delay: i * 0.055, drop: 620 + i * 40 });
    pen += advance * kx;
  }

  // Xà lách.
  const lettuce = art.querySelector('.lettuce');
  let wave = 'M' + (CX - W * 0.5) + ' ' + (TOP_BASE + 6);
  for (let x = CX - W * 0.5; x <= CX + W * 0.5; x += 40) {
    wave += 'Q' + (x + 20) + ' ' + (TOP_BASE + 46 + (x % 80 ? 4 : -4)) + ' ' + (x + 40) + ' ' + (TOP_BASE + 22);
  }
  lettuce.setAttribute('d', wave + 'L' + (CX + W * 0.5) + ' ' + (TOP_BASE + 6) + 'Z');

  // FAST: miếng thịt nghiêng, vân nướng cắt theo hình chữ.
  const pattyLayer = art.querySelector('.layer-patty');
  const pattyMove = svg('g', {}, pattyLayer);
  const streaks = svg('g', { class: 'speed-streaks' }, pattyMove);
  const streakLines = [0.18, 0.38, 0.6, 0.8].map((f) => svg('path', {
    d: 'M0 0', 'data-y': PATTY_BASE - PATTY_CAP * f,
  }, streaks));
  const patty = svg('g', { transform: 'skewX(-9) translate(' + Math.tan(9 * Math.PI / 180) * PATTY_BASE + ' 0)' }, pattyMove);
  const pattyText = flat(patty, 'FAST', PATTY_CAP, PATTY_BASE, W * 0.98, { class: 'patty-letter' });
  pattyText.textContent = 'FAST';
  const clip = art.querySelector('#patty-clip');
  const clipText = flat(clip, 'FAST', PATTY_CAP, PATTY_BASE, W * 0.98);
  clipText.textContent = 'FAST';
  const grill = svg('g', { 'clip-path': 'url(#patty-clip)', class: 'grill' }, patty);
  for (let x = CX - W * 0.55; x < CX + W * 0.6; x += 74) {
    svg('path', { d: 'M' + x + ' ' + (PATTY_BASE + 10) + 'l70 -' + (PATTY_CAP + 30) }, grill);
  }

  // ENGINEERED: khung bản vẽ → nét → tô.
  const bottomLayer = art.querySelector('.layer-bottom');
  const guides = svg('g', { class: 'blueprint' }, bottomLayer);
  const left = CX - W * 0.45, right = CX + W * 0.45, capY = BOTTOM_BASE - BOTTOM_CAP;
  const guidePaths = [
    'M' + (left - 70) + ' ' + capY + 'H' + (right + 70),
    'M' + (left - 70) + ' ' + BOTTOM_BASE + 'H' + (right + 70),
    'M' + left + ' ' + (capY - 50) + 'V' + (BOTTOM_BASE + 50),
    'M' + right + ' ' + (capY - 50) + 'V' + (BOTTOM_BASE + 50),
    'M' + (left + 14) + ' ' + (capY - 30) + 'H' + (right - 14) + 'M' + (left + 30) + ' ' + (capY - 42) + 'l-16 12 16 12M' + (right - 30) + ' ' + (capY - 42) + 'l16 12-16 12',
  ].map((d) => svg('path', { d, pathLength: 1 }, guides));
  const marks = [[left, capY], [right, capY], [left, BOTTOM_BASE], [right, BOTTOM_BASE]]
    .map(([cx, cy]) => svg('circle', { cx, cy, r: 9 }, guides));
  const outline = flat(bottomLayer, 'ENGINEERED', BOTTOM_CAP, BOTTOM_BASE, W * 0.9, { class: 'blueprint-letter' });
  outline.textContent = 'ENGINEERED';
  const fillRect = art.querySelector('#bottom-fill-clip rect');
  const filled = flat(bottomLayer, 'ENGINEERED', BOTTOM_CAP, BOTTOM_BASE, W * 0.9, {
    class: 'bun-letter', 'clip-path': 'url(#bottom-fill-clip)',
  });
  filled.textContent = 'ENGINEERED';

  const shadow = art.querySelector('.burger-shadow');
  const cheap = cue(words, estimate, 'cheap').start;
  const fast = cue(words, estimate, 'fast').start;
  const engineered = cue(words, estimate, 'engineered');
  const beats = [cue(words, estimate, 'beg').start, cue(words, estimate, 'more').start];

  return (localTime) => {
    for (const { group, delay, drop } of letters) {
      const fall = progress(localTime, cheap - 0.3 + delay, 0.3);
      const settle = progress(localTime, cheap + delay, 0.4);
      const squash = 0.16 * Math.sin(Math.PI * settle) * (1 - settle);
      group.style.opacity = fall > 0 ? 1 : 0;
      group.setAttribute('transform', 'translate(0 ' + (-(1 - fall * fall) * drop) + ') '
        + 'translate(0 ' + TOP_BASE + ') scale(1 ' + (1 - squash) + ') translate(0 ' + -TOP_BASE + ')');
    }

    const leaf = back(progress(localTime, fast - 0.05, 0.4));
    lettuce.setAttribute('transform', 'translate(' + CX + ' 0) scale(' + Math.max(0, leaf) + ' 1) translate(' + -CX + ' 0)');

    const slide = progress(localTime, fast - 0.22, 0.3);
    const settlePatty = progress(localTime, fast + 0.08, 0.45);
    const x = -1500 * (1 - out(slide)) + 34 * Math.sin(Math.PI * settlePatty) * (1 - settlePatty);
    pattyLayer.style.opacity = slide > 0 ? 1 : 0;
    pattyMove.setAttribute('transform', 'translate(' + x + ' 0)');
    const trail = (1 - out(progress(localTime, fast + 0.02, 0.5))) * (slide > 0 ? 1 : 0);
    streakLines.forEach((line, i) => {
      const y = line.dataset.y;
      const start = CX - W * 0.5 - 40 - i * 26;
      line.setAttribute('d', trail > 0.03 ? 'M' + start + ' ' + y + 'H' + (start - trail * (300 + i * 70)) : '');
    });

    const draw = progress(localTime, engineered.start - 0.25, 0.6);
    for (const [i, path] of guidePaths.entries()) {
      path.style.strokeDashoffset = 1 - out(progress(localTime, engineered.start - 0.3 + i * 0.05, 0.4));
    }
    const fill = out(progress(localTime, engineered.start + 0.35, 0.5));
    fillRect.setAttribute('x', left - 20);
    fillRect.setAttribute('width', (right - left + 40) * fill);
    const fade = 1 - out(progress(localTime, engineered.end + 0.15, 0.5));
    guides.style.opacity = draw > 0 ? fade : 0;
    marks.forEach((mark, i) => mark.setAttribute('r', 9 * back(progress(localTime, engineered.start - 0.2 + i * 0.06, 0.3))));
    outline.style.opacity = draw > 0 ? 1 : 0;
    outline.style.strokeDashoffset = 1400 * (1 - out(draw));
    filled.style.opacity = fill > 0 ? 1 : 0;

    const built = out(progress(localTime, cheap - 0.3, 3));
    shadow.setAttribute('rx', 560 * built);
    let pulse = 0;
    for (const beat of beats) {
      const p = progress(localTime, beat, 0.4);
      pulse += 0.035 * Math.sin(Math.PI * p) * (1 - p);
    }
    art.style.transform = 'scale(' + (1 + pulse) + ')';
  };
}
