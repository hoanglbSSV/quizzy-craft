import { back, cue, out, progress } from './motion.js';
import { glyphMask, measure, rng, sizeForCap, svg } from './lettering.js';

/* 80,000,000 xếp bằng thanh khoai tây chiên; dấu phẩy là giọt tương cà. */
const NUMBER = '80,000,000';
const BASELINE = 790;
const FRY_PITCH = 21;
const FRY_WIDTH = 16;

function friesFor(mask, random) {
  const fries = [];
  for (let x = FRY_PITCH / 2, column = 0; x < mask.width; x += FRY_PITCH, column++) {
    let runStart = null;
    for (let y = -mask.ascent - 4; y <= mask.descent + 4; y += 2) {
      const filled = mask.inside(x, y) && mask.inside(x - 4, y) && mask.inside(x + 4, y);
      if (filled && runStart === null) runStart = y;
      if (!filled && runStart !== null) {
        const length = y - runStart;
        if (length >= 14) {
          // Khoai thật không dài 400px: chia thanh dài thành nhiều khúc.
          const pieces = Math.max(1, Math.round(length / (95 + random() * 45)));
          const step = length / pieces;
          for (let i = 0; i < pieces; i++) {
            const top = runStart + i * step + (i ? 2 : 0);
            const bottom = runStart + (i + 1) * step - (i < pieces - 1 ? 2 : 0);
            fries.push({ x, top, bottom, column });
          }
        }
        runStart = null;
      }
    }
  }
  return fries;
}

export function createScene(root, words, estimate) {
  root.innerHTML = `
    <p class="hook-eyebrow"><span>EVERY</span> <span>SINGLE</span> <span>DAY</span></p>
    <svg class="hook-art" viewBox="0 0 1920 1080" aria-label="80,000,000">
      <defs>
        <linearGradient id="fry-fill" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#FFE7A3"/>
          <stop offset="0.38" stop-color="#FFC53D"/>
          <stop offset="1" stop-color="#E8950F"/>
        </linearGradient>
      </defs>
    </svg>
    <p class="hook-caption"><span>PEOPLE</span> <span>EAT</span> <span class="hot">FAST</span> <span class="hot">FOOD</span></p>`;

  const art = root.querySelector('.hook-art');
  const random = rng(80);
  const size = Math.min(sizeForCap('0', 400), sizeForCap('0', 400) * 1640 / measure(NUMBER, sizeForCap('0', 400)).width);
  const total = measure(NUMBER, size).width;
  const masks = {};
  let penX = (1920 - total) / 2;

  const over = cue(words, estimate, 'over');
  const count = cue(words, estimate, 'eighty million');
  const span = Math.max(0.9, count.end - count.start - 0.35);

  const fries = [];
  const drops = [];
  const trays = [];
  let digitIndex = 0;
  for (const char of NUMBER) {
    const advance = measure(char, size).width;
    if (char === ',') {
      const at = fries.length ? fries.at(-1).land + 0.08 : count.start;
      drops.push({ x: penX + advance * 0.5, at, group: svg('g', { class: 'ketchup' }, art) });
    } else {
      masks[char] ??= glyphMask(char, size, 0.5);
      const shadow = svg('text', { x: penX, y: BASELINE, 'font-size': size, class: 'fry-tray' }, art);
      shadow.textContent = char;
      trays.push({ node: shadow, at: digitIndex === 0 ? count.start - 0.32 : count.start + (digitIndex - 1) * span / 6 });
      const start = digitIndex === 0 ? count.start - 0.32 : count.start + (digitIndex - 1) * span / 6;
      for (const fry of friesFor(masks[char], random)) {
        const height = fry.bottom - fry.top + random() * 6;
        const group = svg('g', { class: 'fry' }, art);
        svg('rect', {
          x: -FRY_WIDTH / 2, y: -height / 2, width: FRY_WIDTH, height, rx: 4, fill: 'url(#fry-fill)',
        }, group);
        const lift = -(fry.top + fry.bottom) / 2 / masks[char].ascent;
        fries.push({
          group,
          x: penX + fry.x + (random() - 0.5) * 3,
          y: BASELINE + (fry.top + fry.bottom) / 2,
          rest: (random() - 0.5) * 4,
          spin: (random() - 0.5) * 70,
          drop: 780 + random() * 320,
          land: start + fry.column * 0.016 + lift * 0.16 + random() * 0.09,
        });
      }
      digitIndex++;
    }
    penX += advance;
  }
  for (const drop of drops) {
    drop.y = BASELINE - 12;
    svg('path', {
      d: 'M0-62C22-40 40-16 40 8C40 34 22 52 0 52S-40 34-40 8C-40-16-22-40 0-62Z',
      fill: 'var(--accent-red)',
    }, drop.group);
    svg('path', { d: 'M-18 4c0-12 6-22 14-30', fill: 'none', stroke: '#FF8A8A', 'stroke-width': 7, 'stroke-linecap': 'round' }, drop.group);
  }

  const eyebrow = root.querySelector('.hook-eyebrow');
  const eyebrowWords = [...eyebrow.children].map((element, i) => ({
    element, at: cue(words, estimate, ['every', 'single', 'day'][i]).start,
  }));
  const caption = [...root.querySelector('.hook-caption').children].map((element, i) => ({
    element, at: cue(words, estimate, ['people', 'eat', 'fast', 'food'][i]).start,
  }));
  const settle = over.start - 0.2;
  const FALL = 0.42;

  return (localTime) => {
    for (const { element, at } of eyebrowWords) {
      const pop = progress(localTime, at - 0.06, 0.4);
      element.style.opacity = out(pop);
      element.style.transform = 'translateY(' + (1 - back(pop)) * 60 + 'px)';
    }
    const rise = out(progress(localTime, settle, 0.55));
    eyebrow.style.transform = 'translateY(' + (-rise * 345) + 'px) scale(' + (1 - rise * 0.42) + ')';

    for (const tray of trays) tray.node.style.opacity = out(progress(localTime, tray.at - 0.1, 0.5));
    for (const fry of fries) {
      const fall = progress(localTime, fry.land - FALL, FALL);
      if (fall <= 0) { fry.group.style.visibility = 'hidden'; continue; }
      fry.group.style.visibility = 'visible';
      const bounce = progress(localTime, fry.land, 0.24);
      const y = fry.y - (1 - fall * fall) * fry.drop - 12 * Math.sin(Math.PI * bounce) * (1 - bounce);
      const angle = fry.rest + fry.spin * (1 - fall);
      fry.group.setAttribute('transform', 'translate(' + fry.x + ' ' + y + ') rotate(' + angle + ')');
    }

    for (const drop of drops) {
      const fall = progress(localTime, drop.at - 0.3, 0.3);
      if (fall <= 0) { drop.group.style.visibility = 'hidden'; continue; }
      drop.group.style.visibility = 'visible';
      const splat = progress(localTime, drop.at, 0.35);
      const stretch = fall < 1 ? 1.25 : 1 + 0.35 * Math.sin(Math.PI * splat) * (1 - splat);
      const y = drop.y - (1 - fall * fall) * 700;
      drop.group.setAttribute('transform', 'translate(' + drop.x + ' ' + y + ') scale('
        + (fall < 1 ? 0.82 : stretch) + ' ' + (fall < 1 ? stretch : 2 - stretch) + ')');
    }

    for (const { element, at } of caption) {
      const pop = progress(localTime, at - 0.04, 0.32);
      element.style.opacity = out(pop);
      element.style.transform = 'translateY(' + (1 - out(pop)) * 30 + 'px)';
    }
  };
}
