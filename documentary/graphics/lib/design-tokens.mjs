// Nguồn chuẩn thẩm mỹ trung lập kênh cho Graphic B-roll Kit (documentary/graphics/).
// - Khóa cứng 3 theme in ấn mặc định: `atlas-editorial`, `field-journal`, `archival-dark`.
// - Hỗ trợ kênh chủ đề mới đăng ký theme qua `registerTheme(name, tokens)` hoặc truyền trực tiếp
//   `params.themeOverrides` trong JSON (`bg`, `surface`, `accent`, `ink`, `displayFont`, `sansFont`, `monoFont`...).
// - Nguyên tắc: KHÔNG hộp SaaS, KHÔNG glassmorphism, KHÔNG nền xanh navy + amber glow, KHÔNG nền ô vuông.

const SVG_NS = 'http://www.w3.org/2000/svg';

export const FONTS = Object.freeze({
  display: "'Barlow Condensed', 'Anton', sans-serif",
  displayImpact: "'Anton', 'Barlow Condensed', sans-serif",
  sans: "'Montserrat', 'Inter', sans-serif",
  mono: "'JetBrains Mono', ui-monospace, 'Cascadia Mono', monospace",
});

export const THEMES = Object.freeze({
  // Mặc định cho WeltKompass — bản đồ in châu Âu sáng, sạch, mực than + cam tín hiệu
  'atlas-editorial': Object.freeze({
    id: 'atlas-editorial',
    isDark: false,
    ocean: '#C7D6DC',
    oceanDeep: '#BDD0D8',
    land: '#E2DACB',
    landContext: '#ECE6DA',
    focus: '#F2541B',
    highlight: '#D97B1E',
    route: '#161B1E',
    routeAlt: '#E04A1C',
    ink: '#161B1E',
    muted: '#424D54',
    coast: '#7E949E',
    border: 'rgba(22, 27, 30, 0.28)',
    hairline: 'rgba(22, 27, 30, 0.24)',
    haloLand: '#E2DACB',
    haloOcean: '#C7D6DC',
    haloFocus: '#F2541B',
    countryLabel: 'rgba(22, 27, 30, 0.64)',
    coastalEcho: ['rgba(22, 27, 30, 0.14)', 'rgba(22, 27, 30, 0.08)', 'rgba(22, 27, 30, 0.035)'],
    scaleDark: '#161B1E',
    scaleLight: '#F4F0E8',
    grainOpacity: 0.036,
    exposure: 1.08,
    fogColor: '#C7D6DC',
    displayFont: FONTS.display,
    sansFont: FONTS.sans,
    monoFont: FONTS.mono,
  }),

  // Mặc định cho Wilde Typen (Shorts / Long) — nhật ký điền dã giấy ấm + xanh lá dịu + cam/vàng
  'field-journal': Object.freeze({
    id: 'field-journal',
    isDark: false,
    ocean: '#C8DCE3',
    oceanDeep: '#BED4DC',
    land: '#D5DEC9',
    landContext: '#EDE7D6',
    focus: '#E8501A',
    highlight: '#FFD600',
    route: '#1B201C',
    routeAlt: '#E8501A',
    ink: '#1B201C',
    muted: '#3D4740',
    coast: '#79949C',
    border: 'rgba(27, 32, 28, 0.26)',
    hairline: 'rgba(27, 32, 28, 0.24)',
    haloLand: '#D5DEC9',
    haloOcean: '#C8DCE3',
    haloFocus: '#E8501A',
    countryLabel: 'rgba(27, 32, 28, 0.62)',
    coastalEcho: ['rgba(27, 32, 28, 0.13)', 'rgba(27, 32, 28, 0.075)', 'rgba(27, 32, 28, 0.032)'],
    scaleDark: '#1B201C',
    scaleLight: '#F5F1E6',
    grainOpacity: 0.038,
    exposure: 1.06,
    fogColor: '#C8DCE3',
    displayFont: FONTS.displayImpact,
    sansFont: FONTS.sans,
    monoFont: FONTS.mono,
  }),

  // Chỉ dùng cho cảnh đêm / hầm ngầm / chiến thuật — than chì trung tính, tuyệt đối không xanh navy
  'archival-dark': Object.freeze({
    id: 'archival-dark',
    isDark: true,
    ocean: '#181A1B',
    oceanDeep: '#141617',
    land: '#262A2C',
    landContext: '#202426',
    focus: '#FF5C1A',
    highlight: '#E6B84C',
    route: '#FF5C1A',
    routeAlt: '#EDE8DE',
    ink: '#EDE8DE',
    muted: '#A8A399',
    coast: '#4E5457',
    border: 'rgba(237, 232, 222, 0.18)',
    hairline: 'rgba(237, 232, 222, 0.22)',
    haloLand: '#262A2C',
    haloOcean: '#181A1B',
    haloFocus: '#181A1B',
    countryLabel: 'rgba(237, 232, 222, 0.58)',
    coastalEcho: ['rgba(237, 232, 222, 0.08)', 'rgba(237, 232, 222, 0.045)', 'rgba(237, 232, 222, 0.02)'],
    scaleDark: '#EDE8DE',
    scaleLight: '#181A1B',
    grainOpacity: 0.034,
    exposure: 1.0,
    fogColor: '#181A1B',
    displayFont: FONTS.display,
    sansFont: FONTS.sans,
    monoFont: FONTS.mono,
  }),
});

// Kho theme tùy chỉnh do kênh mới đăng ký qua registerTheme()
const CUSTOM_THEMES = new Map();

function applyTokenAliases(base, overrides) {
  if (!overrides || typeof overrides !== 'object') return base;
  const o = overrides;
  const merged = { ...base, ...o };
  // Alias trung lập kênh để JSON ngắn gọn: bg → ocean/oceanDeep, surface → land, accent → focus
  if (o.bg) {
    if (!o.ocean) merged.ocean = o.bg;
    if (!o.oceanDeep) merged.oceanDeep = o.bg;
    if (!o.haloOcean) merged.haloOcean = o.bg;
    if (!o.fogColor) merged.fogColor = o.bg;
  }
  if (o.surface) {
    if (!o.land) merged.land = o.surface;
    if (!o.haloLand) merged.haloLand = o.surface;
  }
  if (o.accent) {
    if (!o.focus) merged.focus = o.accent;
  }
  if (o.ink && !o.scaleDark) merged.scaleDark = o.ink;
  return merged;
}

/**
 * Đăng ký theme riêng cho một kênh chủ đề mới mà không cần sửa code lõi của Kit.
 * @param {string} name - tên theme (vd. "zero-margin-print", "history-sepia")
 * @param {object} tokens - chỉ cần ghi các khóa cần đổi so với `base` (`atlas-editorial` | `field-journal` | `archival-dark`)
 */
export function registerTheme(name, tokens = {}) {
  if (!name || typeof name !== 'string') throw new Error('registerTheme cần tên theme hợp lệ');
  const base = THEMES[tokens.extends] || (tokens.isDark ? THEMES['archival-dark'] : THEMES['atlas-editorial']);
  const built = Object.freeze({ ...applyTokenAliases(base, tokens), id: name });
  CUSTOM_THEMES.set(name, built);
  return built;
}

/**
 * Tra cứu theme chuẩn + áp `themeOverrides` từ JSON (nếu có).
 * Giữ tương thích ngược: "light" → atlas-editorial, "dark" → archival-dark.
 */
export function resolveTheme(themeId, channelId = '', overrides = null) {
  let base = null;
  if (themeId && CUSTOM_THEMES.has(themeId)) base = CUSTOM_THEMES.get(themeId);
  else if (themeId && THEMES[themeId]) base = THEMES[themeId];
  else if (themeId === 'light') base = THEMES['atlas-editorial'];
  else if (themeId === 'dark') base = THEMES['archival-dark'];
  else if (String(channelId).toLowerCase().includes('wilde')) base = THEMES['field-journal'];
  else base = THEMES['atlas-editorial'];
  return overrides ? applyTokenAliases(base, overrides) : base;
}

// Vùng an toàn YouTube Shorts (1080×1920): tránh top 10% (< 192px), bottom 22% (> 1495px) và cột icon phải (> 925px ở nửa dưới)
export const SHORTS_SAFE_ZONE = Object.freeze({
  top: 192,
  bottom: 1495,
  left: 64,
  rightUpper: 1016,
  rightLower: 920,
  lowerSplitY: 820,
});

/**
 * Nạp font biên tập cục bộ (Montserrat + Anton; Barlow Condensed & JetBrains Mono đã có trong documentary/fonts.css).
 */
let fontsInjected = false;
export function ensureEditorialFonts() {
  if (fontsInjected || typeof document === 'undefined') return;
  fontsInjected = true;
  if (document.getElementById('doc-editorial-fonts')) return;
  const style = document.createElement('style');
  style.id = 'doc-editorial-fonts';
  style.textContent = `
    @font-face {
      font-family: 'Montserrat';
      font-style: normal;
      font-weight: 300 900;
      font-display: block;
      src: url('../fonts/montserrat/Montserrat-VF.ttf') format('truetype');
    }
    @font-face {
      font-family: 'Anton';
      font-style: normal;
      font-weight: 400;
      font-display: block;
      src: url('../fonts/kinetic-editorial/anton-latin.woff2') format('woff2');
    }
  `;
  document.head.append(style);
}

let cachedGrainUrl = null;
function grainDataUrl() {
  if (cachedGrainUrl) return cachedGrainUrl;
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  let seed = 42197;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cachedGrainUrl = cv.toDataURL('image/png');
  return cachedGrainUrl;
}

export function addPaperGrain(root, opacity = 0.036) {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;inset:0;pointer-events:none;background-image:url(${grainDataUrl()});background-size:256px 256px;opacity:${opacity};mix-blend-mode:multiply;`;
  root.append(el);
  return el;
}

export function svgNode(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v != null) el.setAttribute(k, String(v));
  }
  if (parent) parent.append(el);
  return el;
}

/**
 * Chú thích chuẩn bản đồ in & phim tài liệu: chấm mực nhỏ + đường dẫn gấp khúc 45° (1.2px) + chữ trần gạch chân mảnh (0 hộp nền).
 */
export function createLeaderCallout(svgParent, {
  name,
  sub = '',
  theme,
  color = null,
  fontSize = 23,
  subSize = 15,
  primary = true,
  haloColor = null,
  strongSub = false,
} = {}) {
  const ink = theme.ink;
  const muted = strongSub ? ink : theme.muted;
  const dotCol = color || (primary ? theme.focus : ink);
  const halo = haloColor || (theme.isDark ? theme.ocean : theme.haloLand);
  const sans = theme.sansFont || FONTS.sans;
  const mono = theme.monoFont || FONTS.mono;

  const g = svgNode('g', {}, svgParent);
  const ring = svgNode('circle', { r: primary ? 11 : 8, fill: 'none', stroke: dotCol, 'stroke-width': 1.2, opacity: 0.45 }, g);
  const leaderCasing = svgNode('path', { fill: 'none', stroke: halo, 'stroke-width': strongSub ? 3.8 : 3.0, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.92 }, g);
  const leader = svgNode('path', { fill: 'none', stroke: ink, 'stroke-width': 1.35, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.92 }, g);
  const dot = svgNode('circle', { r: primary ? 4.8 : 3.6, fill: dotCol, stroke: halo, 'stroke-width': 2.0 }, g);

  const labelG = svgNode('g', {}, g);
  const nameEl = svgNode('text', {
    x: 0,
    y: 0,
    fill: ink,
    'font-family': sans,
    'font-size': fontSize,
    'font-weight': primary ? 800 : 750,
    'letter-spacing': '-0.01em',
    'paint-order': 'stroke',
    stroke: halo,
    'stroke-width': strongSub ? 6.0 : 4.8,
    'stroke-linejoin': 'round',
  }, labelG);
  nameEl.textContent = String(name || '');

  let subEl = null;
  if (sub) {
    subEl = svgNode('text', {
      x: 0,
      y: subSize + 10,
      fill: muted,
      opacity: strongSub ? 0.96 : 1,
      'font-family': mono,
      'font-size': subSize,
      'font-weight': strongSub ? 700 : 600,
      'letter-spacing': '0.04em',
      'paint-order': 'stroke',
      stroke: halo,
      'stroke-width': strongSub ? 5.2 : 3.8,
      'stroke-linejoin': 'round',
    }, labelG);
    subEl.textContent = String(sub);
  }

  const nameW = String(name || '').length * fontSize * 0.62;
  const subW = sub ? String(sub).length * subSize * 0.66 : 0;
  const textW = Math.round(Math.max(82, nameW, subW));
  const textH = sub ? Math.round(fontSize + subSize + 18) : Math.round(fontSize + 8);

  function layout(px, py, dir = 'tr', arm = 28, shelf = 18) {
    dot.setAttribute('cx', px.toFixed(1));
    dot.setAttribute('cy', py.toFixed(1));
    ring.setAttribute('cx', px.toFixed(1));
    ring.setAttribute('cy', py.toFixed(1));

    const sx = dir.includes('l') ? -1 : 1;
    const sy = dir === 'r' || dir === 'l' ? 0 : (dir.includes('b') ? 1 : -1);
    const startOff = primary ? 8 : 6.5;
    const mag = Math.hypot(sx, sy) || 1;
    const x0 = px + (sx / mag) * startOff;
    const y0 = py + (sy / mag) * startOff;
    const elbowX = px + sx * arm;
    const elbowY = py + sy * arm;
    const endX = elbowX + sx * (shelf + textW);

    const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} H ${endX.toFixed(1)}`;
    leaderCasing.setAttribute('d', d);
    leader.setAttribute('d', d);

    const anchor = sx < 0 ? 'end' : 'start';
    const textStartX = elbowX + sx * shelf;
    const textBaseY = elbowY - 7;
    nameEl.setAttribute('x', textStartX.toFixed(1));
    nameEl.setAttribute('y', textBaseY.toFixed(1));
    nameEl.setAttribute('text-anchor', anchor);

    if (subEl) {
      subEl.setAttribute('x', textStartX.toFixed(1));
      subEl.setAttribute('y', (elbowY + subSize + 6).toFixed(1));
      subEl.setAttribute('text-anchor', anchor);
    }

    const minX = Math.min(textStartX, endX);
    return { x: minX, y: textBaseY - fontSize, w: textW, h: textH };
  }

  return { g, dot, ring, leader, labelG, nameEl, subEl, textW, textH, layout };
}

export function renderShortsSafeOverlay(root, W = 1080, H = 1920) {
  const svg = svgNode('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, root);
  svg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;pointer-events:none;z-index:20;`;
  const fill = 'rgba(220, 38, 38, 0.16)';
  const stroke = 'rgba(220, 38, 38, 0.72)';
  svgNode('rect', { x: 0, y: 0, width: W, height: SHORTS_SAFE_ZONE.top, fill }, svg);
  svgNode('line', { x1: 0, y1: SHORTS_SAFE_ZONE.top, x2: W, y2: SHORTS_SAFE_ZONE.top, stroke, 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
  svgNode('rect', { x: 0, y: SHORTS_SAFE_ZONE.bottom, width: W, height: H - SHORTS_SAFE_ZONE.bottom, fill }, svg);
  svgNode('line', { x1: 0, y1: SHORTS_SAFE_ZONE.bottom, x2: W, y2: SHORTS_SAFE_ZONE.bottom, stroke, 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
  svgNode('rect', { x: 925, y: SHORTS_SAFE_ZONE.lowerSplitY, width: W - 925, height: SHORTS_SAFE_ZONE.bottom - SHORTS_SAFE_ZONE.lowerSplitY, fill }, svg);
  svgNode('line', { x1: 925, y1: SHORTS_SAFE_ZONE.lowerSplitY, x2: 925, y2: SHORTS_SAFE_ZONE.bottom, stroke, 'stroke-width': 2, 'stroke-dasharray': '8 6' }, svg);
  for (const [x, y, txt] of [
    [24, 174, 'YT SHORTS TOP UNSAFE (10%)'],
    [24, SHORTS_SAFE_ZONE.bottom + 34, 'YT SHORTS BOTTOM UI + CAPTIONS (22%)'],
    [912, SHORTS_SAFE_ZONE.lowerSplitY + 28, 'RIGHT RAIL'],
  ]) {
    const t = svgNode('text', {
      x, y, fill: 'rgba(185, 28, 28, 0.92)', 'font-family': FONTS.mono, 'font-size': 16, 'font-weight': 700,
      'text-anchor': x > 800 ? 'end' : 'start',
    }, svg);
    t.textContent = txt;
  }
  return svg;
}
