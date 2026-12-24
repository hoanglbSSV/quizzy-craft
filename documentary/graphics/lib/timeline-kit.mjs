// Deterministic GSAP Timeline kit cho mọi module DOC_GFX trong engine documentary/.
//
// QUY ƯỚC BẮT BUỘC (tương thích 100% với --snap, --part, tua ngược và tools/virtual-clock.js):
//   1. Luôn dựng timeline bằng createTimeline() trong build(), ở trạng thái paused: true.
//   2. Luôn dùng .fromTo(target, fromVars, toVars, at) thay vì .from() chồng chéo, để mọi thuộc tính
//      có trạng thái đầu/cuối tường minh khi nhảy thẳng tới bất kỳ khung nào.
//   3. Đặt trạng thái khởi tạo (t = 0) trước hoặc ngay sau khi dựng timeline bằng kit.seek(0) —
//      tránh phụ thuộc vào thứ tự chạy tuần tự của frame trước.
//   4. Trong update(S, t, A, shot), CHỈ gọi kit.seekShot(t, shot) (bên trong gọi
//      tl.time(Math.max(0, Math.min(dur, localT)), true) + chạy syncHooks thuần).
//   5. Không dùng gsap.delayedCall, setTimeout, CSS transition/animation hay Math.random().
//
// Ví dụ ngắn:
//   import { createTimeline, EASES, revealStagger, drawPath, countNumber } from './lib/timeline-kit.mjs';
//   // trong build(root, p, A, shot):
//   const kit = createTimeline({ duration: shot.end - shot.start });
//   revealStagger(kit, [titleEl, subEl], { at: 0.15, stagger: 0.12, y: 24, ease: EASES.editorial });
//   drawPath(kit, routePath, { at: 0.4, duration: 1.4 });
//   countNumber(kit, statEl, { from: 0, to: 1340, at: 0.5, duration: 1.2, format: (v) => `${A.fmtNum(Math.round(v))} km` });
//   kit.seek(0);
//   return { kit };
//   // trong update(S, t, A, shot):
//   S.kit.seekShot(t, shot);

import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

let registered = false;
let cachedEases = null;

export function ensureGsap() {
  if (!registered) {
    gsap.registerPlugin(CustomEase, DrawSVGPlugin, MotionPathPlugin);
    // Tắt lagSmoothing để đồng hồ ảo / seek rời rạc không bị nội suy lệch nhịp.
    gsap.ticker.lagSmoothing(0);
    registered = true;
  }
  if (!cachedEases) {
    cachedEases = Object.freeze({
      // Ra nhanh, hãm mềm kiểu biên tập tài liệu (tương đương cubic-bezier(.22,.9,.30,1))
      editorial: CustomEase.create('docEditorial', 'M0,0 C0.22,0.9 0.30,1 1,1'),
      // Dứt khoát cho badge / label / pin
      snappy: CustomEase.create('docSnappy', 'M0,0 C0.16,1 0.3,1 1,1'),
      // Camera đẩy/kéo mượt hai đầu, không khựng
      camera: CustomEase.create('docCamera', 'M0,0 C0.42,0 0.18,1 1,1'),
      // Chuẩn GSAP có sẵn
      out: 'power3.out',
      inOut: 'power2.inOut',
      linear: 'none',
    });
  }
  return cachedEases;
}

export const EASES = ensureGsap();
export { gsap, CustomEase, DrawSVGPlugin, MotionPathPlugin };

/**
 * Đổi mốc thời gian trong params (đã được doc.mjs compile thành giây tuyệt đối)
 * sang giây cục bộ tính từ đầu shot. Nếu thiếu/ngoài shot → dùng fallback.
 */
export function localTime(spec, shot, fallback = 0) {
  if (typeof spec !== 'number' || !Number.isFinite(spec)) return fallback;
  // Giá trị đã là giây tuyệt đối trong khoảng shot
  if (spec >= shot.start - 1e-3 && spec <= shot.end + 1e-3) {
    return Math.max(0, spec - shot.start);
  }
  // Giá trị nhỏ kiểu offset cục bộ (khi dùng trong test/preview)
  const dur = Math.max(0, shot.end - shot.start);
  if (spec >= 0 && spec <= dur) return spec;
  return fallback;
}

/**
 * Tạo bộ điều khiển GSAP timeline xác định cho một shot DOC_GFX.
 * @param {{ duration?: number, ease?: string }} [options]
 */
export function createTimeline({ duration = null, ease = 'power3.out' } = {}) {
  ensureGsap();
  const tl = gsap.timeline({
    paused: true,
    defaults: { ease, immediateRender: false },
  });
  const syncHooks = [];
  const fixedDuration = typeof duration === 'number' && Number.isFinite(duration) ? Math.max(0, duration) : null;

  function onSync(fn) {
    syncHooks.push(fn);
    return fn;
  }

  function seek(localT, maxDur = fixedDuration) {
    const bound = maxDur != null ? maxDur : Math.max(tl.duration(), 0);
    const clamped = Math.max(0, Math.min(bound, Number.isFinite(localT) ? localT : 0));
    tl.time(clamped, true);
    for (let i = 0; i < syncHooks.length; i++) syncHooks[i](clamped);
    return clamped;
  }

  function seekShot(t, shot) {
    const dur = Math.max(0, (shot.end ?? 0) - (shot.start ?? 0));
    return seek(t - (shot.start ?? 0), dur);
  }

  function reset() {
    return seek(0);
  }

  return { tl, seek, seekShot, reset, onSync };
}

/* ============================================================================
 * PRESET CHUYỂN ĐỘNG BIÊN TẬP (mọi preset đều dùng .fromTo() xác định 100%)
 * ========================================================================== */

/**
 * Camera 2.5D push / pan / tilt nhẹ cho wrapper HTML hoặc SVG <g>.
 */
export function cameraMove(kit, target, {
  at = 0,
  duration = 4,
  from = { scale: 1, x: 0, y: 0, rotation: 0 },
  to = { scale: 1.08, x: 0, y: 0, rotation: 0 },
  transformOrigin = '50% 50%',
  ease = EASES.camera,
} = {}) {
  const f = { scale: 1, x: 0, y: 0, rotation: 0, ...from };
  const t = { scale: f.scale, x: f.x, y: f.y, rotation: f.rotation, ...to };
  gsap.set(target, { transformOrigin, x: f.x, y: f.y, scale: f.scale, rotation: f.rotation });
  kit.tl.fromTo(
    target,
    { x: f.x, y: f.y, scale: f.scale, rotation: f.rotation, transformOrigin },
    { x: t.x, y: t.y, scale: t.scale, rotation: t.rotation, transformOrigin, duration, ease, immediateRender: false },
    at,
  );
  return kit;
}

/**
 * Staggered editorial reveal (mờ dần + trượt nhẹ + scale tinh tế) cho danh sách phần tử.
 */
export function revealStagger(kit, targets, {
  at = 0,
  duration = 0.58,
  stagger = 0.1,
  x = 0,
  y = 22,
  scale = 1,
  fromOpacity = 0,
  toOpacity = 1,
  ease = EASES.editorial,
} = {}) {
  const list = Array.isArray(targets) ? targets.filter(Boolean) : (targets ? [targets] : []);
  if (!list.length) return kit;
  gsap.set(list, { opacity: fromOpacity, x, y, scale });
  kit.tl.fromTo(
    list,
    { opacity: fromOpacity, x, y, scale },
    { opacity: toOpacity, x: 0, y: 0, scale: 1, duration, stagger, ease, immediateRender: false },
    at,
  );
  return kit;
}

/**
 * Vẽ dần nét SVG path bằng DrawSVGPlugin hoặc pathLength="1" (an toàn cả khi cha đang display:none).
 * Mặc định dùng engine: 'dashoffset' (ổn định tuyệt đối ở mọi môi trường headless), có thể bật 'drawSVG'.
 */
export function drawPath(kit, pathEl, {
  at = 0,
  duration = 1.2,
  from = 0,
  to = 1,
  ease = EASES.editorial,
  engine = 'dashoffset',
  revealOpacity = true,
} = {}) {
  if (!pathEl) return kit;
  if (engine === 'drawSVG') {
    const startSpec = `${(from * 100).toFixed(2)}%`;
    const endSpec = `${(to * 100).toFixed(2)}%`;
    gsap.set(pathEl, { drawSVG: startSpec, ...(revealOpacity ? { opacity: 0 } : {}) });
    if (revealOpacity) {
      kit.tl.fromTo(pathEl, { opacity: 0 }, { opacity: 1, duration: Math.min(0.12, duration * 0.2), ease: 'none', immediateRender: false }, at);
    }
    kit.tl.fromTo(pathEl, { drawSVG: startSpec }, { drawSVG: endSpec, duration, ease, immediateRender: false }, at);
    return kit;
  }

  // Chế độ dashoffset + pathLength="1": không phụ thuộc getBBox() khi DOM chưa hiển thị
  pathEl.setAttribute('pathLength', '1');
  pathEl.setAttribute('stroke-dasharray', '1 1');
  const startOff = 1 - from;
  const endOff = 1 - to;
  gsap.set(pathEl, { attr: { 'stroke-dashoffset': startOff }, ...(revealOpacity ? { opacity: 0 } : {}) });
  if (revealOpacity) {
    kit.tl.fromTo(pathEl, { opacity: 0 }, { opacity: 1, duration: Math.min(0.12, duration * 0.2), ease: 'none', immediateRender: false }, at);
  }
  kit.tl.fromTo(
    pathEl,
    { attr: { 'stroke-dashoffset': startOff } },
    { attr: { 'stroke-dashoffset': endOff }, duration, ease, immediateRender: false },
    at,
  );
  return kit;
}

/**
 * Đếm số mượt, đồng bộ qua onSync nên 100% chính xác khi seek(t, true) tiến/lùi hay --snap.
 */
export function countNumber(kit, node, {
  from = 0,
  to = 100,
  at = 0,
  duration = 1.1,
  ease = EASES.out,
  format = (v) => String(Math.round(v)),
} = {}) {
  if (!node) return kit;
  const state = { value: from };
  let lastText = null;
  const sync = () => {
    const text = format(state.value);
    if (text !== lastText) {
      node.textContent = text;
      lastText = text;
    }
  };
  kit.tl.fromTo(
    state,
    { value: from },
    { value: to, duration, ease, immediateRender: false },
    at,
  );
  kit.onSync(sync);
  sync();
  return kit;
}
