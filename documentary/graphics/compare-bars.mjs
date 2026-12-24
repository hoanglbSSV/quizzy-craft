// compare-bars – Biểu đồ so sánh thanh ngang / cột dọc phong cách tạp chí in (d3-scale + design-tokens + timeline-kit).
// Trung lập kênh (hỗ trợ theme + themeOverrides), 0 hộp thẻ / 0 border-left / 0 glassmorphism, số tabular monospace.
// Chạy mượt cả 1920×1080 (16:9) và 1080×1920 (9:16, safeZone: "shorts").
//
// params:
//   theme, themeOverrides, safeZone, debugSafeZone
//   orientation : "horizontal" (mặc định) | "vertical"
//   kicker, title, subtitle, note (tối đa 1 dòng nguồn ở góc)
//   max         : trần trục số (tuỳ chọn; mặc định tự tính theo d3-scale .nice())
//   unit        : "€" | "km" | "m" | "%" ... (tuỳ chọn)
//   prefix      : "≈ " ... (tuỳ chọn)
//   decimals    : số chữ số thập phân (mặc định 0)
//   items       : [{ label, sub?, value, display?, highlight?, color?, at?, countDuration? }]

import { scaleLinear } from 'd3-scale';
import {
  EASES,
  countNumber,
  createTimeline,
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

window.DOC_GFX['compare-bars'] = {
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

    const bgSurface = T.isDark ? T.ocean : T.landContext;
    root.style.background = bgSurface;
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

    // 1) TIÊU ĐỀ BIÊN TẬP TRẦN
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
        `margin-top:${p.kicker ? 10 : 0}px;white-space:pre-line;font:700 ${portrait ? 64 : 68}px/0.98 ${displayFont};letter-spacing:-.01em;text-transform:uppercase;color:${T.ink};max-width:${portrait ? contentW : 1380}px;`,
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
    revealStagger(kit, headerNodes, { at: 0.06, duration: 0.5, stagger: 0.08, y: 14, ease: EASES.editorial });

    // 2) BIỂU ĐỒ DÙNG D3-SCALE (SVG SẮC NÉT, ĐƯỜNG KẺ TÓC 1PX)
    const items = Array.isArray(p.items) ? p.items : [];
    const maxVal = Number(p.max) > 0
      ? Number(p.max)
      : Math.max(1, ...items.map((d) => Number(d.value) || 0));
    const orient = p.orientation === 'vertical' ? 'vertical' : 'horizontal';
    const unit = p.unit || '';
    const prefix = p.prefix || '';
    const dec = Number(p.decimals || 0);
    const fmtVal = (v) => `${prefix}${A.fmtNum(dec ? v : Math.round(v), dec)}${unit ? ' ' + unit : ''}`;

    const chartTop = pad.top + (p.subtitle ? (portrait ? 255 : 225) : (portrait ? 190 : 168));
    const chartBottom = pad.bottom - 58;
    const chartH = Math.max(240, chartBottom - chartTop);

    const svg = svgNode('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, root);
    svg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;pointer-events:none;overflow:visible;`;

    if (orient === 'horizontal') {
      const labelW = portrait ? 0 : Math.min(410, contentW * 0.28);
      const valPad = portrait ? 160 : 220;
      const x0 = pad.left + labelW;
      const x1 = pad.right - valPad;
      const xScale = scaleLinear().domain([0, maxVal]).nice(4).range([x0, x1]);
      const ticks = xScale.ticks(4);

      // Đường kẻ tóc tham chiếu đứng + mốc số mono
      const axisG = svgNode('g', {}, svg);
      for (const tk of ticks) {
        const tx = xScale(tk);
        svgNode('line', {
          x1: tx.toFixed(1),
          y1: chartTop,
          x2: tx.toFixed(1),
          y2: chartBottom - 26,
          stroke: T.hairline,
          'stroke-width': tk === 0 ? 1.4 : 0.9,
          'stroke-dasharray': tk === 0 ? null : '3 5',
        }, axisG);
        const tl = svgNode('text', {
          x: tx.toFixed(1),
          y: chartBottom - 4,
          'text-anchor': tk === 0 ? 'start' : 'middle',
          fill: T.muted,
          'font-family': monoFont,
          'font-size': portrait ? 16 : 15,
          'font-weight': 600,
        }, axisG);
        tl.textContent = A.fmtNum(tk, dec);
      }

      const n = Math.max(1, items.length);
      const slotH = (chartH - 42) / n;
      const barH = Math.min(portrait ? 38 : 42, slotH * (portrait ? 0.34 : 0.44));

      items.forEach((it, i) => {
        const cy = chartTop + slotH * (i + 0.5);
        const val = Math.max(0, Number(it.value) || 0);
        const targetW = Math.max(2, xScale(val) - x0);
        const isHl = Boolean(it.highlight);
        const barColor = it.color || (isHl ? T.focus : T.ink);
        const iAt = localTime(it.at, shot, 0.28 + i * 0.24);
        const iDur = it.countDuration ?? 0.78;

        const rowG = svgNode('g', {}, svg);

        // Đường hairline ngăn hàng mảnh
        if (i > 0) {
          svgNode('line', {
            x1: pad.left,
            y1: (chartTop + slotH * i).toFixed(1),
            x2: pad.right,
            y2: (chartTop + slotH * i).toFixed(1),
            stroke: T.hairline,
            'stroke-width': 0.8,
            opacity: 0.55,
          }, rowG);
        }

        // Nhãn hàng (trái ở 16:9, ngay trên thanh ở 9:16 để tận dụng chiều ngang)
        const lblX = portrait ? x0 : pad.left;
        const lblY = portrait ? cy - barH / 2 - 14 : (it.sub ? cy - 6 : cy + 6);
        const nameEl = svgNode('text', {
          x: lblX,
          y: lblY.toFixed(1),
          fill: isHl ? T.focus : T.ink,
          'font-family': sansFont,
          'font-size': portrait ? 24 : 23,
          'font-weight': isHl ? 800 : 700,
        }, rowG);
        nameEl.textContent = it.label || '';

        if (it.sub) {
          const subEl = svgNode('text', {
            x: lblX,
            y: (portrait ? cy + barH / 2 + 24 : cy + 20).toFixed(1),
            fill: T.muted,
            'font-family': sansFont,
            'font-size': portrait ? 17 : 16,
            'font-weight': 500,
          }, rowG);
          subEl.textContent = it.sub;
        }

        // Rãnh nền siêu mảnh (không bo góc nặng)
        const barY = cy - barH / 2;
        svgNode('rect', {
          x: x0,
          y: barY.toFixed(1),
          width: Math.max(0, x1 - x0).toFixed(1),
          height: barH.toFixed(1),
          fill: T.hairline,
          opacity: 0.36,
        }, rowG);

        // Thanh dữ liệu chính (nở theo d3-scale bằng GSAP .fromTo)
        const barEl = svgNode('rect', {
          x: x0,
          y: barY.toFixed(1),
          width: 0,
          height: barH.toFixed(1),
          fill: barColor,
        }, rowG);

        // Con số tabular monospace cuối thanh
        const valEl = svgNode('text', {
          x: (x0 + targetW + 18).toFixed(1),
          y: (cy + (portrait ? 9 : 8)).toFixed(1),
          fill: isHl ? T.focus : T.ink,
          'font-family': monoFont,
          'font-size': portrait ? 28 : 26,
          'font-weight': 700,
        }, rowG);
        valEl.textContent = it.display || fmtVal(val);

        gsap.set(rowG, { opacity: 0 });
        kit.tl.fromTo(rowG, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: EASES.editorial, immediateRender: false }, iAt);
        kit.tl.fromTo(
          barEl,
          { attr: { width: 0 } },
          { attr: { width: targetW }, duration: iDur, ease: EASES.editorial, immediateRender: false },
          iAt,
        );

        if (!it.display) {
          countNumber(kit, valEl, {
            from: 0,
            to: val,
            at: iAt,
            duration: iDur,
            format: fmtVal,
          });
        }
      });
    } else {
      // CỘT DỌC (VERTICAL)
      const axisLeft = pad.left + 86;
      const yTop = chartTop + 36;
      const yBot = chartBottom - 82;
      const yScale = scaleLinear().domain([0, maxVal]).nice(4).range([yBot, yTop]);
      const ticks = yScale.ticks(4);

      for (const tk of ticks) {
        const ty = yScale(tk);
        svgNode('line', {
          x1: axisLeft,
          y1: ty.toFixed(1),
          x2: pad.right,
          y2: ty.toFixed(1),
          stroke: T.hairline,
          'stroke-width': tk === 0 ? 1.5 : 0.9,
          'stroke-dasharray': tk === 0 ? null : '3 5',
        }, svg);
        const tl = svgNode('text', {
          x: axisLeft - 14,
          y: (ty + 5).toFixed(1),
          'text-anchor': 'end',
          fill: T.muted,
          'font-family': monoFont,
          'font-size': 15,
          'font-weight': 600,
        }, svg);
        tl.textContent = A.fmtNum(tk, dec);
      }

      const n = Math.max(1, items.length);
      const plotW = pad.right - axisLeft;
      const colSlot = plotW / n;
      const colW = Math.min(140, colSlot * 0.56);

      items.forEach((it, i) => {
        const cx = axisLeft + colSlot * (i + 0.5);
        const val = Math.max(0, Number(it.value) || 0);
        const topY = yScale(val);
        const colH = Math.max(2, yBot - topY);
        const isHl = Boolean(it.highlight);
        const barColor = it.color || (isHl ? T.focus : T.ink);
        const iAt = localTime(it.at, shot, 0.28 + i * 0.24);
        const iDur = it.countDuration ?? 0.78;

        const colG = svgNode('g', {}, svg);
        const barEl = svgNode('rect', {
          x: (cx - colW / 2).toFixed(1),
          y: yBot.toFixed(1),
          width: colW.toFixed(1),
          height: 0,
          fill: barColor,
        }, colG);

        const valEl = svgNode('text', {
          x: cx.toFixed(1),
          y: (topY - 14).toFixed(1),
          'text-anchor': 'middle',
          fill: isHl ? T.focus : T.ink,
          'font-family': monoFont,
          'font-size': portrait ? 24 : 25,
          'font-weight': 700,
        }, colG);
        valEl.textContent = it.display || fmtVal(val);

        const nameEl = svgNode('text', {
          x: cx.toFixed(1),
          y: (yBot + 34).toFixed(1),
          'text-anchor': 'middle',
          fill: isHl ? T.focus : T.ink,
          'font-family': sansFont,
          'font-size': portrait ? 20 : 21,
          'font-weight': isHl ? 800 : 700,
        }, colG);
        nameEl.textContent = it.label || '';

        if (it.sub) {
          const subEl = svgNode('text', {
            x: cx.toFixed(1),
            y: (yBot + 58).toFixed(1),
            'text-anchor': 'middle',
            fill: T.muted,
            'font-family': sansFont,
            'font-size': 15,
            'font-weight': 500,
          }, colG);
          subEl.textContent = it.sub;
        }

        gsap.set(colG, { opacity: 0 });
        kit.tl.fromTo(colG, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: EASES.editorial, immediateRender: false }, iAt);
        kit.tl.fromTo(
          barEl,
          { attr: { y: yBot, height: 0 } },
          { attr: { y: topY, height: colH }, duration: iDur, ease: EASES.editorial, immediateRender: false },
          iAt,
        );
        if (!it.display) {
          countNumber(kit, valEl, { from: 0, to: val, at: iAt, duration: iDur, format: fmtVal });
        }
      });
    }

    // 3) DUY NHẤT 1 DÒNG NGUỒN TRẦN Ở GÓC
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
