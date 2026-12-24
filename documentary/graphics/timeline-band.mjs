// timeline-band – Dòng thời gian chia mốc năm kiểu tạp chí in (ngang cho 16:9, dọc cho 9:16).
// Trung lập kênh (design-tokens.mjs + themeOverrides), 0 hộp thẻ bo góc / 0 border-left / 0 glassmorphism.
// Mỗi mốc mở dần đúng theo `at` ("@từ" hoặc giây) qua timeline-kit.mjs xác định.
//
// params:
//   theme, themeOverrides, safeZone, debugSafeZone
//   orientation : "auto" (mặc định: 16:9 ngang, 9:16 dọc) | "horizontal" | "vertical"
//   kicker, title, subtitle, note
//   items       : [{ year, title, detail?, highlight?, at? }]

import {
  EASES,
  createTimeline,
  drawPath,
  gsap,
  localTime,
  revealStagger,
} from './lib/timeline-kit.mjs';
import {
  FONTS,
  SHORTS_SAFE_ZONE,
  addPaperGrain,
  ensureEditorialFonts,
  renderShortsSafeOverlay,
  resolveTheme,
  svgNode,
} from './lib/design-tokens.mjs';

function mkDiv(parent, css, text = null) {
  const el = document.createElement('div');
  el.style.cssText = css;
  if (text != null) el.textContent = text;
  if (parent) parent.append(el);
  return el;
}

window.DOC_GFX['timeline-band'] = {
  build(root, p, A, shot) {
    ensureEditorialFonts();
    const W = A.W || 1920;
    const H = A.H || 1080;
    const portrait = H > W;
    const shortsSafe = p.safeZone === 'shorts' || (portrait && p.safeZone !== false);
    const dur = Math.max(0.1, (shot.end ?? 6) - (shot.start ?? 0));
    const T = resolveTheme(p.theme, A.P?.channelId || '', p.themeOverrides);
    const displayFont = T.displayFont || FONTS.display;
    const sansFont = T.sansFont || FONTS.sans;
    const monoFont = T.monoFont || FONTS.mono;

    if (p.note || p.source) {
      root.parentElement?.querySelector(':scope > .src')?.style.setProperty('display', 'none');
    }

    root.style.background = T.isDark ? T.ocean : T.landContext;
    root.style.overflow = 'hidden';

    const kit = createTimeline({ duration: dur, ease: EASES.editorial });

    const pad = portrait
      ? {
          left: shortsSafe ? SHORTS_SAFE_ZONE.left : 64,
          right: shortsSafe ? SHORTS_SAFE_ZONE.rightLower : W - 64,
          top: shortsSafe ? SHORTS_SAFE_ZONE.top + 16 : 96,
          bottom: shortsSafe ? SHORTS_SAFE_ZONE.bottom - 20 : H - 96,
        }
      : { left: 120, right: W - 120, top: 88, bottom: H - 76 };

    const contentW = pad.right - pad.left;

    // 1) HEADER BIÊN TẬP TRẦN
    const headerNodes = [];
    const header = mkDiv(root, `position:absolute;left:${pad.left}px;top:${pad.top}px;width:${contentW}px;pointer-events:none;`);
    if (p.kicker) {
      headerNodes.push(mkDiv(
        header,
        `font:750 ${portrait ? 20 : 17}px/1.1 ${monoFont};letter-spacing:.2em;text-transform:uppercase;color:${T.focus};`,
        p.kicker,
      ));
    }
    if (p.title) {
      headerNodes.push(mkDiv(
        header,
        `margin-top:${p.kicker ? 10 : 0}px;white-space:pre-line;font:700 ${portrait ? 64 : 68}px/0.98 ${displayFont};letter-spacing:-.01em;text-transform:uppercase;color:${T.ink};`,
        p.title,
      ));
    }
    if (p.subtitle) {
      headerNodes.push(mkDiv(
        header,
        `margin-top:12px;padding-top:12px;border-top:1px solid ${T.hairline};font:500 ${portrait ? 23 : 21}px/1.34 ${sansFont};color:${T.muted};max-width:${portrait ? contentW : 1120}px;`,
        p.subtitle,
      ));
    }
    revealStagger(kit, headerNodes, { at: 0.06, duration: 0.48, stagger: 0.08, y: 14, ease: EASES.editorial });

    // 2) TRỤC THỜI GIAN IN ẤN (NGANG 16:9 / DỌC 9:16)
    const items = Array.isArray(p.items) ? p.items : [];
    const vertical = p.orientation === 'vertical' || (p.orientation !== 'horizontal' && portrait);

    const svg = svgNode('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, root);
    svg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;pointer-events:none;overflow:visible;`;

    if (!vertical) {
      // BỐ CỤC NGANG KIỂU TẠP CHÍ IN (16:9)
      const axisY = Math.round(H * 0.56);
      const x0 = pad.left;
      const x1 = pad.right;

      // Đường ray hairline mờ + đường mực chính chạy dần theo thời gian
      svgNode('line', { x1, y1: axisY, x2: x0, y2: axisY, stroke: T.hairline, 'stroke-width': 2 }, svg);
      const progressLine = svgNode('path', {
        d: `M ${x0} ${axisY} H ${x1}`,
        fill: 'none',
        stroke: T.ink,
        'stroke-width': 2.2,
      }, svg);

      const n = Math.max(1, items.length);
      const lastAt = items.length
        ? localTime(items[items.length - 1].at, shot, 0.35 + (items.length - 1) * 0.55)
        : 1.5;
      drawPath(kit, progressLine, { at: 0.2, duration: Math.max(0.9, lastAt + 0.35), ease: EASES.editorial });

      // Vạch chia phụ tinh tế dọc trục
      const subTicks = Math.min(48, n * 8);
      for (let k = 0; k <= subTicks; k++) {
        const tx = x0 + (k / subTicks) * (x1 - x0);
        svgNode('line', {
          x1: tx.toFixed(1),
          y1: axisY - 5,
          x2: tx.toFixed(1),
          y2: axisY + 5,
          stroke: T.hairline,
          'stroke-width': 1,
        }, svg);
      }

      const slotW = (x1 - x0) / n;
      items.forEach((it, i) => {
        const cx = x0 + slotW * i + Math.min(40, slotW * 0.14);
        const colW = Math.max(180, slotW - 32);
        const isHl = Boolean(it.highlight);
        const col = isHl ? T.focus : T.ink;
        const iAt = localTime(it.at, shot, 0.35 + i * 0.52);

        // Chấm mốc + vạch dọc hairline lên năm
        const tickG = svgNode('g', {}, svg);
        svgNode('line', { x1: cx, y1: axisY - 36, x2: cx, y2: axisY + 24, stroke: col, 'stroke-width': isHl ? 2.2 : 1.3 }, tickG);
        svgNode('circle', {
          cx,
          cy: axisY,
          r: isHl ? 8 : 5.5,
          fill: isHl ? T.focus : (T.isDark ? T.ocean : T.landContext),
          stroke: col,
          'stroke-width': 2.4,
        }, tickG);

        gsap.set(tickG, { opacity: 0 });
        kit.tl.fromTo(tickG, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: EASES.snappy, immediateRender: false }, iAt);

        // Năm (tabular monospace) nằm ngay trên trục
        const yearBox = mkDiv(
          root,
          `position:absolute;left:${cx - 2}px;top:${axisY - 102}px;width:${colW}px;font:700 ${isHl ? 50 : 44}px/1 ${monoFont};letter-spacing:-.03em;color:${col};font-variant-numeric:tabular-nums;pointer-events:none;`,
          String(it.year ?? ''),
        );

        // Tiêu đề + mô tả ngắn nằm gọn dưới trục (0 hộp nền)
        const bodyBox = mkDiv(
          root,
          `position:absolute;left:${cx - 2}px;top:${axisY + 34}px;width:${colW}px;pointer-events:none;`,
        );
        mkDiv(
          bodyBox,
          `font:800 24px/1.2 ${sansFont};color:${isHl ? T.focus : T.ink};`,
          it.title || '',
        );
        if (it.detail) {
          mkDiv(
            bodyBox,
            `margin-top:8px;font:500 18px/1.38 ${sansFont};color:${T.muted};`,
            it.detail,
          );
        }

        revealStagger(kit, [yearBox, bodyBox], { at: iAt, duration: 0.48, stagger: 0.08, y: 14, ease: EASES.editorial });
      });
    } else {
      // BỐ CỤC DỌC KIỂU TẠP CHÍ IN (9:16 SHORTS)
      const topY = pad.top + (p.subtitle ? 250 : 185);
      const botY = pad.bottom - 72;
      const axisX = pad.left + 158;

      svgNode('line', { x1: axisX, y1: topY, x2: axisX, y2: botY, stroke: T.hairline, 'stroke-width': 2 }, svg);
      const progressLine = svgNode('path', {
        d: `M ${axisX} ${topY} V ${botY}`,
        fill: 'none',
        stroke: T.ink,
        'stroke-width': 2.2,
      }, svg);

      const n = Math.max(1, items.length);
      const lastAt = items.length
        ? localTime(items[items.length - 1].at, shot, 0.35 + (items.length - 1) * 0.52)
        : 1.5;
      drawPath(kit, progressLine, { at: 0.2, duration: Math.max(0.9, lastAt + 0.35), ease: EASES.editorial });

      const slotH = (botY - topY) / n;
      items.forEach((it, i) => {
        const cy = topY + slotH * i + 26;
        const isHl = Boolean(it.highlight);
        const col = isHl ? T.focus : T.ink;
        const iAt = localTime(it.at, shot, 0.35 + i * 0.5);

        const tickG = svgNode('g', {}, svg);
        svgNode('line', { x1: axisX - 18, y1: cy, x2: axisX + 22, y2: cy, stroke: col, 'stroke-width': isHl ? 2 : 1.3 }, tickG);
        svgNode('circle', {
          cx: axisX,
          cy,
          r: isHl ? 8.5 : 6,
          fill: isHl ? T.focus : (T.isDark ? T.ocean : T.landContext),
          stroke: col,
          'stroke-width': 2.4,
        }, tickG);

        gsap.set(tickG, { opacity: 0 });
        kit.tl.fromTo(tickG, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: EASES.snappy, immediateRender: false }, iAt);

        const yearBox = mkDiv(
          root,
          `position:absolute;left:${pad.left}px;top:${cy - 22}px;width:132px;text-align:right;font:700 34px/1 ${monoFont};letter-spacing:-.03em;color:${col};font-variant-numeric:tabular-nums;pointer-events:none;`,
          String(it.year ?? ''),
        );

        const bodyW = pad.right - (axisX + 34);
        const bodyBox = mkDiv(
          root,
          `position:absolute;left:${axisX + 34}px;top:${cy - 18}px;width:${bodyW}px;pointer-events:none;`,
        );
        mkDiv(bodyBox, `font:800 26px/1.18 ${sansFont};color:${isHl ? T.focus : T.ink};`, it.title || '');
        if (it.detail) {
          mkDiv(bodyBox, `margin-top:6px;font:500 20px/1.32 ${sansFont};color:${T.muted};`, it.detail);
        }

        revealStagger(kit, [yearBox, bodyBox], { at: iAt, duration: 0.46, stagger: 0.06, y: 12, ease: EASES.editorial });
      });
    }

    // 3) DUY NHẤT 1 DÒNG NGUỒN TRẦN
    const srcText = p.note || p.source || '';
    if (srcText) {
      mkDiv(
        root,
        `position:absolute;left:${pad.left}px;top:${pad.bottom - 24}px;max-width:${contentW}px;font:500 ${portrait ? 16 : 15}px/1.2 ${monoFont};color:${T.muted};pointer-events:none;`,
        srcText,
      );
    }

    addPaperGrain(root, T.grainOpacity);
    if (portrait && p.debugSafeZone) renderShortsSafeOverlay(root, W, H);

    kit.seek(0);
    return { kit };
  },

  update(S, t, A, shot) {
    S.kit.seekShot(t, shot);
  },
};
