// Chữ tách từng ký tự (SVG <text>) để xếp thành dòng, vòng tròn, rơi/bật từng chữ.
import { el } from './motion.js';

const BASE = 200; // cỡ chữ gốc của mọi <text>; kích thước thật = scale
let ctx;
function advance(ch, family, weight) {
  ctx ??= document.createElement('canvas').getContext('2d');
  ctx.font = `${weight} ${BASE}px ${family}`;
  return ctx.measureText(ch).width;
}

/**
 * Tạo bộ chữ. Trả về { letters: [{ch, node, w}], width(size, tracking) }.
 * w = độ rộng (advance) ở cỡ BASE; ký tự trắng không tạo node.
 */
export function makeWord(parent, text, { family = 'Anton', weight = 400, fill = '#fff', cls = '' } = {}) {
  const letters = [...text].map((ch) => {
    const w = advance(ch, family, weight);
    if (ch === ' ') return { ch, node: null, w };
    const node = el('text', {
      'font-family': family, 'font-weight': weight, 'font-size': BASE, 'text-anchor': 'middle',
      fill, class: cls,
    }, parent);
    node.textContent = ch;
    node.style.visibility = 'hidden';
    return { ch, node, w };
  });
  return {
    letters,
    width: (size, tracking = 0) => letters.reduce((a, l) => a + l.w * size / BASE + tracking, -tracking),
  };
}

/** Vị trí từng chữ trên một dòng căn giữa tại cx, chân chữ ở baseline. */
export function lineLayout(word, cx, baseline, size, tracking = 0) {
  const s = size / BASE;
  let x = cx - word.width(size, tracking) / 2;
  return word.letters.map((l) => {
    const w = l.w * s;
    const p = { x: x + w / 2, y: baseline, r: 0, s };
    x += w + tracking;
    return p;
  });
}

/** Vị trí từng chữ trên vòng tròn bán kính R (chân chữ nằm trên vòng, đọc theo chiều kim đồng hồ). */
export function ringLayout(word, cx, cy, R, theta0, size, tracking = 0) {
  const s = size / BASE;
  let arc = 0;
  return word.letters.map((l) => {
    const w = l.w * s;
    const th = theta0 + (arc + w / 2) / R;
    arc += w + tracking;
    return { x: cx + R * Math.sin(th), y: cy - R * Math.cos(th), r: (th * 180) / Math.PI, s };
  });
}
/** Cỡ chữ để cả từ phủ kín đúng một vòng bán kính R. */
export function ringSize(word, R, tracking = 0) {
  const n = word.letters.length;
  const base = word.letters.reduce((a, l) => a + l.w, 0);
  return ((2 * Math.PI * R - tracking * n) / base) * BASE;
}

/** Đặt trạng thái 1 chữ. */
export function place(l, { x, y, r = 0, s = 1, sx = 1, sy = 1, skew = 0, o = 1 }) {
  if (!l.node) return;
  l.node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) skewX(${skew.toFixed(2)}) scale(${(s * sx).toFixed(4)} ${(s * sy).toFixed(4)})`);
  l.node.style.opacity = o;
  l.node.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
}
export const hideWord = (word) => word.letters.forEach((l) => l.node && (l.node.style.visibility = 'hidden'));
