// Tiện ích chuyển động thuần theo thời gian t (không trạng thái) + tra mốc từ VO.
const { gsap } = window;

export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const prog = (t, start, dur) => clamp((t - start) / dur);
export const lerp = (a, b, p) => a + (b - a) * p;
export const mix = (a, b, p) => a.map((v, i) => lerp(v, b[i], p));
export const E = {
  out: gsap.parseEase('power3.out'),
  out2: gsap.parseEase('power2.out'),
  in: gsap.parseEase('power2.in'),
  in3: gsap.parseEase('power3.in'),
  inOut: gsap.parseEase('power2.inOut'),
  inOut3: gsap.parseEase('power3.inOut'),
  expoOut: gsap.parseEase('expo.out'),
  expoInOut: gsap.parseEase('expo.inOut'),
  back: gsap.parseEase('back.out(1.7)'),
  backSoft: gsap.parseEase('back.out(1.2)'),
  elastic: gsap.parseEase('elastic.out(1, 0.45)'),
};
/** Dao động tắt dần bắt đầu tại `start` (dùng cho rung, nảy). */
export function ring(t, start, freq = 6, decay = 7) {
  if (t < start) return 0;
  const x = t - start;
  return Math.sin(x * freq * Math.PI * 2) * Math.exp(-x * decay);
}
/** Bật vào: 0 → 1 có vọt (back) trong `dur` giây. */
export const pop = (t, start, dur = 0.45) => E.back(prog(t, start, dur));

/** Hex → rgb nội suy. */
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function tint(a, b, p) {
  const [x, y] = [hex(a), hex(b)];
  return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(p)))).join(',') + ')';
}

const norm = (s) => s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** Tạo hàm tra mốc: cue('hương vị đậm đà') → {s, e} (giây tuyệt đối). Thử lần lượt các cách viết. */
export function makeCue(words) {
  const list = words.flatMap((w) => norm(w.w).map((tok) => ({ tok, s: w.s, e: w.e })));
  return (...phrases) => {
    for (const p of phrases) {
      const q = norm(p);
      const i = list.findIndex((_, k) => q.every((tok, o) => list[k + o]?.tok === tok));
      if (i !== -1) return { s: list[i].s, e: list[i + q.length - 1].e };
    }
    throw new Error('Không tìm thấy từ trong VO: ' + phrases.join(' / '));
  };
}

/* ---------- SVG ---------- */
export const NS = 'http://www.w3.org/2000/svg';
export function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.append(e);
  return e;
}
export function group(parent, html, attrs = {}) {
  const g = el('g', attrs, parent);
  g.innerHTML = html;
  return g;
}
export const tf = (x = 0, y = 0, s = 1, r = 0, sy = s) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(4)} ${sy.toFixed(4)})`;
export function show(node, o) {
  node.style.opacity = o;
  node.style.visibility = o <= 0.001 ? 'hidden' : 'visible';
}
