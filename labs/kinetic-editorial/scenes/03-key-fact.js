import { back, cue, out, progress } from './motion.js';
import { measure, rng, sizeForCap, svg } from './lettering.js';

/* 1,200 là ly nước trong suốt, chất lỏng đỏ dâng trong lòng chữ (ống hút cắm vào số 1).
   10 MIN: số 1 là chữ, số 0 là mặt đồng hồ bấm giờ, nêm đỏ quét theo "ten minutes". */
const BASE = 800;
const CAP = 440;
const LEFT = 112;
const WATCH_CAP = 320;
const WATCH_LEFT = 1300;

export function createScene(root, words, estimate) {
  root.innerHTML = `
    <p class="fact-eyebrow"><span>ONE</span> <span>AVERAGE</span> <span class="ink">COMBO</span> <span class="ink">MEAL</span></p>
    <p class="fact-over">OVER</p>
    <p class="fact-unit">KCAL</p>
    <p class="fact-less">LESS THAN</p>
    <p class="fact-min">MIN</p>
    <svg class="fact-art" viewBox="0 0 1920 1080" aria-label="Over 1,200 kcal in less than 10 minutes">
      <defs><clipPath id="glass-clip"></clipPath></defs>
      <g class="straw"></g>
      <g class="glass"></g>
      <g class="watch"></g>
    </svg>`;
  const art = root.querySelector('.fact-art');
  const random = rng(1200);

  const size = Math.min(sizeForCap('1,200', CAP), sizeForCap('1,200', CAP) * 1060 / measure('1,200', sizeForCap('1,200', CAP)).width);
  const width = measure('1,200', size).width;
  const cap = measure('1,200', size).ascent;
  const number = (parent, attrs) => {
    const text = svg('text', { x: LEFT, y: BASE, 'font-size': size, ...attrs }, parent);
    text.textContent = '1,200';
    return text;
  };
  number(art.querySelector('#glass-clip'));
  const glass = art.querySelector('.glass');
  const back1 = number(glass, { class: 'glass-fill' });
  const liquid = svg('g', { 'clip-path': 'url(#glass-clip)' }, glass);
  const liquidBody = svg('path', { class: 'liquid' }, liquid);
  const liquidDeep = svg('path', { class: 'liquid-deep' }, liquid);
  const bubbles = Array.from({ length: 22 }, () => ({
    node: svg('circle', { class: 'bubble', r: 4 + random() * 7 }, liquid),
    x: LEFT + random() * width, speed: 90 + random() * 120, phase: random(),
  }));
  const shine = svg('g', { 'clip-path': 'url(#glass-clip)', class: 'glass-shine' }, glass);
  for (let x = LEFT - 200; x < LEFT + width; x += 260) {
    svg('path', { d: 'M' + x + ' ' + (BASE + 20) + 'l' + (CAP * 0.5) + ' -' + (CAP + 60) + 'h34l-' + (CAP * 0.5) + ' ' + (CAP + 60) + 'Z' }, shine);
  }
  const outline = number(glass, { class: 'glass-outline' });

  // Ống hút cắm vào đầu số 1.
  const lastZero = LEFT + measure('1,20', size).width;
  const zeroWidth = measure('0', size).width;
  const straw = art.querySelector('.straw');
  const strawX = lastZero + zeroWidth * 0.62;
  const strawTop = BASE - cap - 190;
  const strawBody = svg('g', { transform: 'rotate(14 ' + strawX + ' ' + (BASE - cap) + ')' }, straw);
  svg('rect', { x: strawX - 15, y: strawTop, width: 30, height: 330, rx: 6, class: 'straw-body' }, strawBody);
  for (let y = strawTop + 18; y < strawTop + 320; y += 46) {
    svg('path', { d: 'M' + (strawX - 15) + ' ' + y + 'l30 -16v20l-30 16Z', class: 'straw-stripe' }, strawBody);
  }

  // Đồng hồ "10".
  const watch = art.querySelector('.watch');
  const oneSize = sizeForCap('1', WATCH_CAP);
  const oneAdvance = measure('1', oneSize).width;
  const watchOne = svg('text', { x: WATCH_LEFT, y: BASE, 'font-size': oneSize, class: 'watch-one' }, watch);
  watchOne.textContent = '1';
  const R = WATCH_CAP / 2;
  const cx = WATCH_LEFT + oneAdvance + 26 + R;
  const cy = BASE - R;
  const dial = svg('g', {}, watch);
  svg('rect', { x: cx - 20, y: cy - R - 40, width: 40, height: 36, class: 'watch-ink' }, dial);
  svg('rect', { x: cx - 38, y: cy - R - 62, width: 76, height: 26, rx: 7, class: 'watch-button' }, dial);
  svg('rect', { x: cx + R * 0.7 - 14, y: cy - R * 0.86 - 22, width: 28, height: 30, rx: 5, class: 'watch-button',
    transform: 'rotate(42 ' + (cx + R * 0.7) + ' ' + (cy - R * 0.86) + ')' }, dial);
  svg('circle', { cx, cy, r: R - 23, class: 'watch-face' }, dial);
  const wedge = svg('path', { class: 'watch-wedge' }, dial);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const r1 = R - 52, r2 = R - (i % 3 ? 66 : 84);
    svg('path', {
      d: 'M' + (cx + Math.sin(a) * r1) + ' ' + (cy - Math.cos(a) * r1) + 'L' + (cx + Math.sin(a) * r2) + ' ' + (cy - Math.cos(a) * r2),
      class: 'watch-tick',
    }, dial);
  }
  const hand = svg('path', { class: 'watch-hand' }, dial);
  svg('circle', { cx, cy, r: 14, class: 'watch-hub' }, dial);

  const eyebrow = [...root.querySelector('.fact-eyebrow').children].map((element, i) => ({
    element, at: cue(words, estimate, ['one', 'average', 'combo', 'meal'][i]).start,
  }));
  const overLabel = root.querySelector('.fact-over');
  const unit = root.querySelector('.fact-unit');
  unit.style.left = (LEFT + measure('1,', size).width + 8) + 'px';
  const less = root.querySelector('.fact-less');
  const min = root.querySelector('.fact-min');
  const combo = cue(words, estimate, 'combo meal', 'combo');
  const over = cue(words, estimate, 'over');
  const calories = cue(words, estimate, 'twelve hundred calories', 'calories');
  const lessCue = cue(words, estimate, 'less than', 'less');
  const minutes = cue(words, estimate, 'ten minutes', 'minutes');
  const showText = (element, at, localTime, dy = 30) => {
    const p = progress(localTime, at, 0.35);
    element.style.opacity = out(p);
    element.style.transform = 'translateY(' + (1 - out(p)) * dy + 'px)';
  };

  return (localTime) => {
    for (const { element, at } of eyebrow) showText(element, at - 0.05, localTime);

    const draw = progress(localTime, combo.start - 0.1, 0.9);
    glass.style.opacity = draw > 0 ? 1 : 0;
    outline.style.strokeDashoffset = 2600 * (1 - out(draw));
    back1.style.opacity = 0.75 * out(progress(localTime, combo.start + 0.5, 0.5));
    shine.style.opacity = 0.55 * out(progress(localTime, combo.start + 0.6, 0.5));
    showText(overLabel, over.start, localTime);

    const strawIn = back(progress(localTime, over.start + 0.1, 0.45));
    straw.style.opacity = strawIn > 0 ? 1 : 0;
    straw.setAttribute('transform', 'translate(0 ' + (1 - strawIn) * -320 + ')');

    const level = out(progress(localTime, calories.start - 0.25, calories.end - calories.start + 0.5));
    const surface = BASE + 70 - level * (cap + 90);
    liquid.style.opacity = level > 0 ? 1 : 0;
    const swell = 1 - level * 0.6;
    let top = 'M' + (LEFT - 20) + ' ' + (BASE + 40) + 'V' + surface;
    for (let x = LEFT - 20; x <= LEFT + width + 40; x += 30) {
      top += 'L' + x + ' ' + (surface + Math.sin(x / 70 + localTime * 7) * 9 * swell);
    }
    liquidBody.setAttribute('d', top + 'V' + (BASE + 40) + 'Z');
    liquidDeep.setAttribute('d', 'M' + LEFT + ' ' + (BASE + 40) + 'V' + (BASE + 70 - 130 * level) + 'H' + (LEFT + width) + 'V' + (BASE + 40) + 'Z');
    for (const bubble of bubbles) {
      const y = BASE - ((localTime * bubble.speed + bubble.phase * 400) % 420);
      bubble.node.setAttribute('cx', bubble.x + Math.sin(localTime * 3 + bubble.phase * 9) * 6);
      bubble.node.setAttribute('cy', y);
      bubble.node.style.opacity = level > 0.05 && y > surface + 14 ? 0.55 : 0;
    }
    showText(unit, calories.end - 0.2, localTime);

    const dropOne = back(progress(localTime, lessCue.start, 0.45));
    watchOne.style.opacity = dropOne > 0 ? 1 : 0;
    watchOne.setAttribute('transform', 'translate(0 ' + (1 - dropOne) * -260 + ')');
    const ring = back(progress(localTime, lessCue.start + 0.12, 0.5));
    dial.style.opacity = ring > 0 ? 1 : 0;
    dial.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') scale(' + Math.max(0, ring) + ') translate(' + -cx + ' ' + -cy + ')');
    showText(less, lessCue.start, localTime);
    showText(min, minutes.start + 0.1, localTime);

    const sweep = progress(localTime, minutes.start - 0.1, Math.max(0.6, minutes.end - minutes.start + 0.2));
    const angle = Math.PI * 2 * out(sweep) * 0.9999;
    const r = R - 40;
    const ex = cx + Math.sin(angle) * r, ey = cy - Math.cos(angle) * r;
    wedge.setAttribute('d', sweep > 0
      ? 'M' + cx + ' ' + cy + 'V' + (cy - r) + 'A' + r + ' ' + r + ' 0 ' + (angle > Math.PI ? 1 : 0) + ' 1 ' + ex + ' ' + ey + 'Z' : '');
    const handR = R - 58;
    hand.setAttribute('d', 'M' + cx + ' ' + cy + 'L' + (cx + Math.sin(angle) * handR) + ' ' + (cy - Math.cos(angle) * handR));
  };
}
