import { back, cue, out, progress } from './motion.js';
import { glyphMask, measure, rng, sizeForCap, svg } from './lettering.js';

/* Burger bị cắn rồi bóc lớp (trái); bên phải ba lettering: SUGAR xếp từ khối đường,
   TRANS FATS là dầu chảy nhỏ giọt, SODIUM do hạt muối rắc từ lọ tụ thành rồi chuyển đỏ. */
const X0 = 790;
const W = 1040;
const SUGAR_BASE = 400, SUGAR_CAP = 214;
const FAT_BASE = 618, FAT_CAP = 160;
const SALT_BASE = 972, SALT_CAP = 176;
const CUBE = 19;

const fitSize = (text, cap) => {
  const size = sizeForCap(text, cap);
  return Math.min(size, size * W / measure(text, size).width);
};

export function createScene(root, words, estimate) {
  const layers = document.getElementById('icon-burger-exploded');
  root.innerHTML = `
    <div class="takeaway-night" aria-hidden="true"></div>
    <svg class="anatomy-burger" viewBox="${layers.getAttribute('viewBox')}" aria-hidden="true">
      <defs><mask id="bite-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="660" height="660">
        <rect width="660" height="660" fill="#fff"/>
        <circle cx="486" cy="206" fill="#000"/><circle cx="448" cy="178" fill="#000"/><circle cx="512" cy="250" fill="#000"/>
      </mask></defs>
      ${layers.innerHTML}
    </svg>
    <p class="takeaway-eyebrow">ULTRA-PROCESSED</p>
    <svg class="takeaway-art" viewBox="0 0 1920 1080" aria-label="Sugar, trans fats, sodium">
      <defs>
        <g id="sugar-cube" stroke="var(--primary-navy)" stroke-width="1.6" stroke-linejoin="round">
          <path fill="#E4EAF1" d="M0 0l9-9h${CUBE}l-9 9Z"/>
          <path fill="#AFBCCD" d="M${CUBE} 0l9-9v${CUBE}l-9 9Z"/>
          <path fill="#FFFFFF" d="M0 0h${CUBE}v${CUBE}H0Z"/>
        </g>
        <linearGradient id="oil-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#FFD670"/>
          <stop offset="0.45" stop-color="#F5A511"/>
          <stop offset="1" stop-color="#B35A00"/>
        </linearGradient>
        <filter id="oil-goo" filterUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur"/>
          <feColorMatrix in="blur" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -7" result="goo"/>
          <feComposite in="SourceGraphic" in2="goo" operator="atop"/>
        </filter>
        <clipPath id="oil-pour"><rect x="0" y="0" width="1920" height="0"/></clipPath>
        <clipPath id="oil-shape"></clipPath>
      </defs>
      <g class="sugar"></g>
      <g class="oil" clip-path="url(#oil-pour)"><g filter="url(#oil-goo)" class="oil-body"></g><g class="oil-shine" clip-path="url(#oil-shape)"></g></g>
      <path class="salt"/>
      <g class="shaker"><g class="shaker-tilt">
        <rect x="-36" y="-128" width="72" height="96" rx="16" class="shaker-glass"/>
        <path d="M-38-34h76l-8 34h-60Z" class="shaker-cap"/>
        <circle cx="-14" cy="-10" r="4" class="shaker-hole"/><circle cx="0" cy="-12" r="4" class="shaker-hole"/><circle cx="14" cy="-10" r="4" class="shaker-hole"/>
      </g></g>
    </svg>`;
  for (const layer of root.querySelectorAll('.anatomy-burger [id]')) {
    if (layer.closest('defs')) continue;
    layer.dataset.layer = layer.id;
    layer.removeAttribute('id');
  }
  root.querySelector('[data-layer="layer-bun-top"]').setAttribute('mask', 'url(#bite-mask)');
  const bites = [...root.querySelectorAll('#bite-mask circle')].map((node, i) => ({ node, r: [54, 40, 44][i] }));
  const art = root.querySelector('.takeaway-art');
  const random = rng(404);

  // SUGAR: lưới khối đường theo mặt nạ chữ; vẽ từ dưới lên, trái sang phải để mặt bên che đúng.
  const sugarSize = fitSize('SUGAR', SUGAR_CAP);
  const sugarMask = glyphMask('SUGAR', sugarSize, 0.5);
  const sugarLeft = X0;
  const cells = [];
  for (let y = -sugarMask.ascent + CUBE / 2; y < 0; y += CUBE) {
    for (let x = CUBE / 2; x < sugarMask.width; x += CUBE) {
      const corners = [[-6, -6], [6, -6], [-6, 6], [6, 6]].filter(([dx, dy]) => sugarMask.inside(x + dx, y + dy)).length;
      if (sugarMask.inside(x, y) && corners >= 3) cells.push({ x: sugarLeft + x - CUBE / 2, y: SUGAR_BASE + y - CUBE / 2, col: x / sugarMask.width });
    }
  }
  cells.sort((a, b) => b.y - a.y || a.x - b.x);
  const sugarGroup = art.querySelector('.sugar');
  const rows = Math.ceil(sugarMask.ascent / CUBE);
  const sugar = cue(words, estimate, 'ultra processed sugar', 'sugar');
  const sugarWord = cue(words, estimate, 'sugar');
  const cubes = cells.map((cell) => {
    const row = Math.round((SUGAR_BASE - cell.y) / CUBE);
    return {
      ...cell,
      node: svg('use', { href: '#sugar-cube' }, sugarGroup),
      land: sugarWord.start - 0.5 + (row / rows) * 0.36 + cell.col * 0.26 + random() * 0.06,
      spin: (random() - 0.5) * 90,
    };
  });

  // TRANS FATS: chữ dầu + giọt chảy, lọc "goo" cho chữ và giọt dính vào nhau.
  const fatSize = fitSize('TRANS FATS', FAT_CAP);
  const fatMask = glyphMask('TRANS FATS', fatSize, 0.5);
  const oilBody = art.querySelector('.oil-body');
  const fatText = (parent, attrs = {}) => {
    const text = svg('text', { x: X0, y: FAT_BASE, 'font-size': fatSize, ...attrs }, parent);
    text.textContent = 'TRANS FATS';
    return text;
  };
  fatText(oilBody, { fill: 'url(#oil-fill)' });
  fatText(art.querySelector('#oil-shape'));
  const shine = art.querySelector('.oil-shine');
  svg('path', { d: 'M' + X0 + ' ' + (FAT_BASE - FAT_CAP * 0.78) + 'H' + (X0 + W) + 'v14H' + X0 + 'Z', class: 'oil-gloss' }, shine);
  svg('path', { d: 'M' + X0 + ' ' + (FAT_BASE - FAT_CAP * 0.6) + 'H' + (X0 + W) + 'v5H' + X0 + 'Z', class: 'oil-gloss' }, shine);
  const drips = [];
  for (let tries = 0; drips.length < 11 && tries < 400; tries++) {
    const x = random() * fatMask.width;
    if (!fatMask.inside(x - 8, -4) || !fatMask.inside(x + 8, -4)) continue;
    if (drips.some((drip) => Math.abs(drip.x - x) < 60)) continue;
    drips.push({ x, width: 13 + random() * 9, length: 26 + random() * 64, delay: random() * 0.5, node: svg('path', { fill: '#C96A00' }, oilBody) });
  }
  const pourRect = art.querySelector('#oil-pour rect');
  const fats = cue(words, estimate, 'trans fats', 'trans');

  // SODIUM: hạt muối rắc từ lọ, bay vào đúng vị trí trong chữ.
  const saltSize = fitSize('SODIUM', SALT_CAP);
  const saltMask = glyphMask('SODIUM', saltSize, 0.5);
  const massive = cue(words, estimate, 'massive');
  const sodium = cue(words, estimate, 'sodium');
  const shakeStart = massive.start + 0.1;
  const shakeEnd = Math.max(shakeStart + 1.1, sodium.start + 0.45);
  const mouthY = SALT_BASE - saltMask.ascent - 46;
  const sweep = (t) => X0 - 30 + (W + 60) * progress(t, shakeStart, shakeEnd - shakeStart);
  const grains = [];
  for (let tries = 0; grains.length < 1900 && tries < 60000; tries++) {
    const x = random() * saltMask.width;
    const y = -random() * saltMask.ascent;
    if (!saltMask.inside(x, y)) continue;
    const tx = X0 + x, ty = SALT_BASE + y;
    const spawn = shakeStart + ((tx - X0 + 30) / (W + 60)) * (shakeEnd - shakeStart) - 0.04 + random() * 0.1;
    grains.push({ tx, ty, sx: tx + (random() - 0.5) * 34, spawn, fall: 0.18 + (ty - mouthY) / 900, size: 3 + random() * 3 });
  }
  const salt = art.querySelector('.salt');
  const shaker = art.querySelector('.shaker');
  const tilt = art.querySelector('.shaker-tilt');

  const night = root.querySelector('.takeaway-night');
  const burger = root.querySelector('.anatomy-burger');
  const eyebrow = root.querySelector('.takeaway-eyebrow');
  const bite = cue(words, estimate, 'bite');
  const ultra = cue(words, estimate, 'ultra');
  const moves = [
    { layer: 'layer-soda-sugar', at: sugar.start, x: 10, y: -102 },
    { layer: 'layer-cheese', at: fats.start, x: 0, y: 12 },
    { layer: 'layer-patty', at: fats.start, x: 0, y: 67 },
    { layer: 'layer-bun-bottom', at: fats.start + 0.06, x: 0, y: 120 },
    { layer: 'layer-bun-top', at: sodium.start - 0.6, x: 0, y: -93 },
  ].map((move) => ({ ...move, element: root.querySelector('[data-layer="' + move.layer + '"]') }));
  const redAt = sodium.start + 0.5;

  return (localTime) => {
    const dark = out(progress(localTime, massive.start - 0.15, 0.5));
    night.style.opacity = dark;
    root.classList.toggle('night', dark > 0.5);

    const park = out(progress(localTime, ultra.start - 0.4, 0.7));
    burger.style.transform = 'translate(' + (1 - park) * 560 + 'px,' + (1 - park) * -20 + 'px) scale(' + (1.3 - 0.3 * park) + ')';
    for (const [i, { node, r }] of bites.entries()) {
      node.setAttribute('r', r * back(progress(localTime, bite.start - 0.1 + i * 0.05, 0.22)));
    }
    for (const move of moves) {
      const split = back(progress(localTime, move.at, 0.62));
      move.element.setAttribute('transform', 'translate(' + move.x * split + ' ' + move.y * split + ')');
    }

    const label = progress(localTime, ultra.start - 0.05, 0.4);
    eyebrow.style.opacity = out(label);
    eyebrow.style.transform = 'translateY(' + (1 - out(label)) * 26 + 'px)';

    for (const cube of cubes) {
      const fall = progress(localTime, cube.land - 0.32, 0.32);
      if (fall <= 0) { cube.node.style.visibility = 'hidden'; continue; }
      cube.node.style.visibility = 'visible';
      const bounce = progress(localTime, cube.land, 0.2);
      const y = cube.y - (1 - fall * fall) * 520 - 7 * Math.sin(Math.PI * bounce) * (1 - bounce);
      cube.node.setAttribute('transform', 'translate(' + cube.x + ' ' + y + ') rotate(' + cube.spin * (1 - fall) + ' ' + CUBE / 2 + ' ' + CUBE / 2 + ')');
    }

    const pour = out(progress(localTime, fats.start - 0.25, 0.55));
    pourRect.setAttribute('y', FAT_BASE - FAT_CAP - 30);
    pourRect.setAttribute('height', (FAT_CAP + 140) * pour);
    for (const drip of drips) {
      const grow = out(progress(localTime, fats.start + 0.15 + drip.delay, 1.3));
      const length = drip.length * grow;
      const x = X0 + drip.x, w = drip.width, blob = w * 0.62;
      drip.node.setAttribute('d', grow <= 0 ? '' : 'M' + (x - w / 2) + ' ' + (FAT_BASE - 12) + 'h' + w + 'v' + length
        + 'a' + blob + ' ' + blob + ' 0 1 1 -' + w + ' 0Z');
    }

    const enter = out(progress(localTime, shakeStart - 0.3, 0.3));
    const leave = progress(localTime, shakeEnd, 0.35);
    const mx = sweep(localTime) + leave * 260;
    shaker.style.opacity = enter > 0 && leave < 1 ? 1 : 0;
    shaker.setAttribute('transform', 'translate(' + mx + ' ' + (mouthY - (1 - enter) * 420 - leave * leave * 500) + ')');
    tilt.setAttribute('transform', 'rotate(' + (8 * Math.sin(localTime * 38)) + ')');

    let d = '';
    for (const g of grains) {
      const u = progress(localTime, g.spawn, g.fall);
      if (u <= 0) continue;
      const x = g.sx + (g.tx - g.sx) * u;
      const y = mouthY + (g.ty - mouthY) * u * u;
      d += 'M' + x.toFixed(1) + ' ' + (y - g.size).toFixed(1) + 'l' + g.size + ' ' + g.size + 'l-' + g.size + ' ' + g.size + 'l-' + g.size + ' -' + g.size + 'Z';
    }
    salt.setAttribute('d', d);
    const red = out(progress(localTime, redAt, 0.3));
    const mix = (a, b) => Math.round(a + (b - a) * red);
    salt.style.fill = 'rgb(' + mix(255, 230) + ' ' + mix(248, 57) + ' ' + mix(240, 70) + ')';
    const shock = progress(localTime, redAt, 0.6);
    salt.setAttribute('transform', 'translate(' + Math.sin(shock * Math.PI * 7) * (1 - shock) * 14 * (shock > 0 ? 1 : 0) + ' 0)');
  };
}
