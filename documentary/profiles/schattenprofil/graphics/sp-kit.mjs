// Helper dùng chung cho đồ họa kênh Schattenprofil (phong cách Editorial / Film-Noir Đức).
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { const p = clamp(t); return p * p * (3 - 2 * p); };

export function easeOut(progress) {
  const p = clamp(progress);
  return 1 - Math.pow(1 - p, 3);
}

export const rgb = (hex) => {
  const n = parseInt(String(hex || '#0C0D0E').replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgba = (hex, a) => `rgba(${rgb(hex).join(',')},${a})`;

export function el(parent, css, text) {
  const e = document.createElement('div');
  e.style.cssText = css;
  if (text != null) e.textContent = text;
  parent.append(e);
  return e;
}

export function at(spec, shot, fallback = 0.22) {
  if (typeof spec === 'number' && Number.isFinite(spec)) return spec;
  return shot.start + fallback;
}

// Nền kiểu giấy/phim tài liệu Đức: tối mờ tự nhiên (không lưới caro, không glow neon).
// Nếu shot có ảnh/B-roll nền phía sau thì hạ độ mờ để footage xuyên nhẹ qua lớp phim.
const GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.055'/%3E%3C/svg%3E\")";

export function editorialBackdrop(root, pal, hasMedia = false) {
  const baseOpacity = hasMedia ? 0.62 : 1.0;
  el(
    root,
    `position:absolute;inset:0;background:` +
      `linear-gradient(180deg, ${rgba(pal.bg, baseOpacity * 0.9)} 0%, ${rgba('#070809', Math.min(0.95, baseOpacity + 0.12))} 100%)`
  );
  // Lớp hạt phim 35mm rất mảnh tạo cảm giác vật lý, không trơn nhựa
  el(root, `position:absolute;inset:0;background-image:${GRAIN_SVG};pointer-events:none;mix-blend-mode:overlay`);
  // Khung biên tập mảnh ở mép trên/dưới kiểu tạp chí ARTE/ZEIT
  el(root, `position:absolute;left:96px;right:96px;top:54px;height:1px;background:${rgba(pal.ink, 0.14)}`);
  el(root, `position:absolute;left:96px;right:96px;bottom:54px;height:1px;background:${rgba(pal.ink, 0.14)}`);
}
