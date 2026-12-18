// Bộ công cụ dùng chung cho thư viện đồ hoạ WeltKompass v2 (import từ các module .mjs, esbuild bundle khi compile).
// Không phải module đồ hoạ (không đăng ký DOC_GFX). Mọi hàm vẽ là hàm thuần của thời gian.

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { const p = clamp(t); return p * p * (3 - 2 * p); };

// cubic-bezier(.22,.9,.30,1) theo tiến độ 0..1 – chuyển động "editorial" ra nhanh, dừng mềm
export function easeOut(progress) {
  const p = clamp(progress);
  if (p === 0 || p === 1) return p;
  const cubic = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
  let lo = 0, hi = 1;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (cubic(m, 0.22, 0.30) < p) lo = m; else hi = m; }
  return cubic((lo + hi) / 2, 0.9, 1);
}

export const rgb = (hex) => { const n = parseInt(String(hex).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgba = (hex, a) => `rgba(${rgb(hex).join(',')},${a})`;

export function addText(root, content, x, y, style = '') {
  const node = document.createElement('div');
  node.textContent = content;
  node.style.cssText = `position:absolute;left:${x}px;top:${y}px;pointer-events:none;${style}`;
  root.append(node);
  return node;
}

// Tiêu đề hiện từng chữ cái (trượt lên + mở mặt nạ). Trả hàm (giây kể từ lúc bắt đầu) → cập nhật.
export function revealWords(root, text, x, y, style, { stagger = 0.022, dur = 0.6 } = {}) {
  const node = addText(root, '', x, y, style);
  const letters = [];
  String(text).split(' ').forEach((word, i) => {
    if (i) node.append(' ');
    const w = document.createElement('span'); w.style.whiteSpace = 'nowrap';
    for (const ch of word) { const l = document.createElement('span'); l.textContent = ch; l.style.display = 'inline-block'; w.append(l); letters.push(l); }
    node.append(w);
  });
  const update = (u) => letters.forEach((l, i) => {
    const q = easeOut((u - i * stagger) / dur);
    l.style.opacity = q; l.style.transform = `translateY(${mix(0.32, 0, q)}em)`;
  });
  update.node = node;
  return update;
}

export function makeRule(root, x, y, width, color, thickness = 2) {
  const r = addText(root, '', x, y, `width:${width}px;height:${thickness}px;background:${color};transform-origin:left;transform:scaleX(0)`);
  return (q) => { r.style.transform = `scaleX(${smooth(q)})`; };
}

// Lớp tối có chuyển sắc đặt sau chữ trên nền footage (không viền, không hộp): side = left | right | bottom
export function scrim(root, color, side = 'left', strength = 0.9) {
  const c = (a) => rgba(color, a * strength);
  const g = side === 'bottom'
    ? `linear-gradient(0deg, ${c(0.94)} 0%, ${c(0.72)} 30%, ${c(0)} 62%)`
    : `linear-gradient(${side === 'left' ? 90 : 270}deg, ${c(0.94)} 0%, ${c(0.80)} 32%, ${c(0.35)} 55%, ${c(0)} 74%)`;
  return addText(root, '', 0, 0, `width:1920px;height:1080px;background:${g}`);
}

// Đường đồng mức chuyển động chậm (nhận diện "atlas" của kênh) – trên canvas, màu nhấn theo palette
export function contours(root, accent, flavor = 0, alpha = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 960; canvas.height = 540;
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:${alpha}`;
  root.append(canvas);
  const ctx = canvas.getContext('2d'), acc = rgb(accent).join(',');
  return (t) => {
    ctx.clearRect(0, 0, 960, 540);
    ctx.lineWidth = 0.75; ctx.strokeStyle = 'rgba(173,193,208,.10)'; ctx.beginPath();
    for (let x = 50; x < 960; x += 48) { ctx.moveTo(x, 36); ctx.lineTo(x, 504); }
    for (let y = 36; y < 540; y += 42) { ctx.moveTo(50, y); ctx.lineTo(912, y); }
    ctx.stroke();
    const cx = (flavor % 2 ? 667 : 771) + 10 * Math.sin(t * 0.28), cy = 215 + 31 * (flavor % 4) + 13 * Math.cos(t * 0.24);
    for (let i = 0; i < 17; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 90; k++) {
        const a = (k / 90) * Math.PI * 2;
        const r = 29 + 14.2 * i + Math.sin(a * 3 + i * 0.21 + t * 0.38) * (14 + 0.8 * i) + Math.cos(a * 5 - t * 0.19 + flavor) * 5;
        const x = cx + r * 1.17 * Math.cos(a), y = cy + r * 0.81 * Math.sin(a);
        if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = i % 5 === 0 ? `rgba(${acc},.42)` : 'rgba(180,205,213,.16)';
      ctx.stroke();
    }
  };
}

// "≈ 4.700 km²" → {pre:"≈ ", value:4700, dec:0, post:" km²", group:true}; số năm "2023" giữ nguyên không chấm nhóm
export function parseStat(txt) {
  const m = String(txt).match(/^(\D*?)(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,(\d+))?(.*)$/);
  if (!m) return null;
  return { pre: m[1], value: Number(m[2].replace(/[.\s]/g, '')) + (m[3] ? Number('0.' + m[3]) : 0), dec: m[3] ? m[3].length : 0, post: m[4], group: /[.\s]/.test(m[2]) };
}
export const formatStat = (s, v, lang = 'de') => s.pre + v.toLocaleString(lang === 'en' ? 'en-US' : 'de-DE', { minimumFractionDigits: s.dec, maximumFractionDigits: s.dec, useGrouping: s.group }) + s.post;

// mốc thời gian trong params: số = giây tuyệt đối (doc.mjs đã đổi "@từ"/"s+1.2"), thiếu → đầu shot + mặc định
export const at = (v, shot, dflt = 0.3) => (typeof v === 'number' && v > shot.start - 1e-3 && v < shot.end + 1e-3 ? v : shot.start + dflt);
