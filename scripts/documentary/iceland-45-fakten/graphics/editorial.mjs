import { clamp, mix, smooth } from './webgl-stage.mjs';

export function addText(root, content, x, y, style = '') {
  const node = document.createElement('div');
  node.textContent = content;
  node.style.cssText = `position:absolute;left:${x}px;top:${y}px;pointer-events:none;${style}`;
  root.append(node);
  return node;
}

// Evaluate cubic-bezier(.22,.9,.30,1) as a function of timeline progress.
export function easeOut(progress) {
  const p = clamp(progress);
  const cubic = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 11; i++) {
    const middle = (low + high) * .5;
    if (cubic(middle, .22, .30) < p) low = middle;
    else high = middle;
  }
  return p === 0 ? 0 : p === 1 ? 1 : cubic((low + high) * .5, .9, 1);
}

export function revealWords(root, text, x, y, style) {
  const node = addText(root, '', x, y, style);
  const letters = [];
  text.split(' ').forEach((word, index) => {
    if (index) node.append(' ');
    const span = document.createElement('span');
    span.style.whiteSpace = 'nowrap';
    for (const char of word) {
      const letter = document.createElement('span');
      letter.textContent = char;
      letter.style.cssText = 'display:inline-block';
      span.append(letter);
      letters.push(letter);
    }
    node.append(span);
  });
  return elapsed => {
    letters.forEach((letter, i) => {
      const q = easeOut((elapsed - .07 - i * .023) / .62);
      letter.style.opacity = q;
      letter.style.transform = `translateY(${mix(35, 0, q)}px)`;
      letter.style.clipPath = `inset(0 0 ${(1 - q) * 86}% 0)`;
    });
  };
}

export function contours(root, flavor = 0, alpha = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:${alpha}`;
  root.append(canvas);
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  return function draw(t) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = .75;
    ctx.strokeStyle = 'rgba(173,193,208,.12)';
    ctx.beginPath();
    for (let x = 50; x < width; x += 48) { ctx.moveTo(x, 36); ctx.lineTo(x, 504); }
    for (let y = 36; y < height; y += 42) { ctx.moveTo(50, y); ctx.lineTo(912, y); }
    ctx.stroke();
    const cx = (flavor % 2 ? 667 : 771) + 10 * Math.sin(t * .28);
    const cy = 215 + 31 * (flavor % 4) + 13 * Math.cos(t * .24);
    for (let i = 0; i < 17; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 90; k++) {
        const a = k / 90 * Math.PI * 2;
        const r = 29 + 14.2 * i + Math.sin(a * 3 + i * .21 + t * .38) * (14 + .8 * i)
          + Math.cos(a * 5 - t * .19 + flavor) * 5;
        const x = cx + r * 1.17 * Math.cos(a);
        const y = cy + r * .81 * Math.sin(a);
        if (k) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = i % 5 === 0 ? 'rgba(237,121,56,.39)' : 'rgba(180,205,213,.18)';
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(237,121,56,.48)';
    for (const point of [[50,36],[910,36],[50,504],[910,504]]) ctx.fillRect(...point, 2, 2);
  };
}

export function makeRule(root, x, y, width) {
  const rule = addText(root, '', x, y, `width:${width}px;height:2px;background:#ed7938;transform-origin:left`);
  return time => { rule.style.transform = `scaleX(${smooth(time)})`; };
}
