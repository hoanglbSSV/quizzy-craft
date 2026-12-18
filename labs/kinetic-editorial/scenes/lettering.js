/* Công cụ dựng lettering đồ hoạ: đo glyph Anton bằng canvas, lấy mặt nạ chữ để rải vật thể
   (khoai tây, khối đường, hạt muối, giọt dầu) đúng theo hình chữ. Mọi thứ xác định (PRNG có seed). */

const NS = 'http://www.w3.org/2000/svg';
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });

export function svg(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (parent) parent.append(node);
  return node;
}

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fontOf = (size, family = 'Anton', weight = 400) => weight + ' ' + size + 'px ' + family;

/* Kích thước thật của chữ: width = advance; ascent/descent đo theo nét mực. */
export function measure(text, size, family, weight) {
  ctx.font = fontOf(size, family, weight);
  const m = ctx.measureText(text);
  return { width: m.width, ascent: m.actualBoundingBoxAscent, descent: m.actualBoundingBoxDescent };
}

/* Cỡ chữ để phần mực của `text` cao đúng `capHeight` px. */
export function sizeForCap(text, capHeight) {
  return capHeight / (measure(text, 100).ascent / 100);
}

/* Mặt nạ chữ. Gốc toạ độ: x = mép trái advance, y = baseline (lên trên là âm).
   inside(x, y) cho biết điểm có nằm trong nét chữ không. */
export function glyphMask(text, size, scale = 0.5) {
  const m = measure(text, size);
  const pad = 6;
  canvas.width = Math.ceil(m.width * scale) + pad * 2;
  canvas.height = Math.ceil((m.ascent + m.descent) * scale) + pad * 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = fontOf(size * scale);
  ctx.fillStyle = '#000';
  ctx.fillText(text, pad, pad + m.ascent * scale);
  const { width, height } = canvas;
  const alpha = ctx.getImageData(0, 0, width, height).data;
  const inside = (x, y) => {
    const px = Math.round(pad + x * scale);
    const py = Math.round(pad + (y + m.ascent) * scale);
    if (px < 0 || py < 0 || px >= width || py >= height) return false;
    return alpha[(py * width + px) * 4 + 3] > 127;
  };
  return { ...m, inside };
}
