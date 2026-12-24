// stat-callout – Bố cục 1–2 con số lớn kiểu biên tập (chữ trần + hairline 1px + chú thích ngắn + tối đa 1 nguồn ở góc).
// Trung lập kênh (design-tokens.mjs + themeOverrides), 0 hộp thẻ bo góc / 0 border-left / 0 glassmorphism.
// Chạy độc lập trên nền giấy in HOẶC phủ trên B-roll `shot.bg` (tự động chọn độ tương phản mực sạch).
// Hỗ trợ mượt 1920×1080 (16:9) & 1080×1920 (9:16, safeZone: "shorts").
//
// params:
//   theme, themeOverrides, safeZone, debugSafeZone
//   kicker, title?, note (tối đa 1 nhãn nguồn ở góc)
//   stats : [{ value, unit?, prefix?, countTo?, decimals?, label, detail?, highlight?, bar?:0..1, barLabel?, at?, countDuration? }]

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
} from './lib/design-tokens.mjs';

function mkDiv(parent, css, text = null) {
  const el = document.createElement('div');
  el.style.cssText = css;
  if (text != null) el.textContent = text;
  if (parent) parent.append(el);
  return el;
}

window.DOC_GFX['stat-callout'] = {
  build(root, p, A, shot) {
    ensureEditorialFonts();
    const W = A.W || 1920;
    const H = A.H || 1080;
    const portrait = H > W;
    const shortsSafe = p.safeZone === 'shorts' || (portrait && p.safeZone !== false);
    const dur = Math.max(0.1, (shot.end ?? 6) - (shot.start ?? 0));
    const hasBgMedia = Boolean(shot.bg);
    const T = resolveTheme(p.theme || (hasBgMedia ? 'archival-dark' : undefined), A.P?.channelId || '', p.themeOverrides);
    const displayFont = T.displayFont || FONTS.display;
    const sansFont = T.sansFont || FONTS.sans;
    const monoFont = T.monoFont || FONTS.mono;

    if (p.note || p.source) {
      root.parentElement?.querySelector(':scope > .src')?.style.setProperty('display', 'none');
    }

    if (!hasBgMedia) {
      root.style.background = T.isDark ? T.ocean : T.landContext;
    } else {
      mkDiv(root, 'position:absolute;inset:0;background:rgba(16,18,19,0.56);pointer-events:none;');
    }
    root.style.overflow = 'hidden';

    const kit = createTimeline({ duration: dur, ease: EASES.editorial });

    const pad = portrait
      ? {
          left: shortsSafe ? SHORTS_SAFE_ZONE.left : 64,
          right: shortsSafe ? SHORTS_SAFE_ZONE.rightLower : W - 64,
          top: shortsSafe ? SHORTS_SAFE_ZONE.top + 24 : 110,
          bottom: shortsSafe ? SHORTS_SAFE_ZONE.bottom - 24 : H - 100,
        }
      : { left: 130, right: W - 130, top: 104, bottom: H - 84 };

    const contentW = pad.right - pad.left;
    const ink = hasBgMedia ? '#F5F0E6' : T.ink;
    const muted = hasBgMedia ? 'rgba(245,240,230,0.78)' : T.muted;
    const hairline = hasBgMedia ? 'rgba(245,240,230,0.28)' : T.hairline;

    // 1) KICKER / TIÊU ĐỀ NGẮN
    const topNodes = [];
    const topWrap = mkDiv(root, `position:absolute;left:${pad.left}px;top:${pad.top}px;width:${contentW}px;pointer-events:none;`);
    if (p.kicker) {
      topNodes.push(mkDiv(
        topWrap,
        `font:750 ${portrait ? 20 : 17}px/1.1 ${monoFont};letter-spacing:.22em;text-transform:uppercase;color:${T.focus};`,
        p.kicker,
      ));
    }
    if (p.title) {
      topNodes.push(mkDiv(
        topWrap,
        `margin-top:${p.kicker ? 12 : 0}px;font:700 ${portrait ? 54 : 52}px/1.02 ${displayFont};letter-spacing:-.01em;text-transform:uppercase;color:${ink};`,
        p.title,
      ));
    }
    revealStagger(kit, topNodes, { at: 0.06, duration: 0.46, stagger: 0.08, y: 12, ease: EASES.editorial });

    // 2) 1 HOẶC 2 CON SỐ LỚN BIÊN TẬP (CHỮ TRẦN + HAIRLINE 1PX)
    const rawStats = Array.isArray(p.stats) && p.stats.length
      ? p.stats.slice(0, 2)
      : [{ value: p.value ?? '0', unit: p.unit, countTo: p.countTo, label: p.label, detail: p.detail, bar: p.bar, barLabel: p.barLabel, highlight: true }];
    const isDual = rawStats.length === 2;

    const midTop = portrait ? pad.top + (p.title ? 200 : 120) : pad.top + (p.title ? 175 : 108);
    const midBottom = pad.bottom - 76;
    const gridCss = !portrait && isDual
      ? `position:absolute;left:${pad.left}px;top:${midTop}px;width:${contentW}px;height:${midBottom - midTop}px;display:grid;grid-template-columns:1fr 1fr;gap:88px;align-items:center;pointer-events:none;`
      : `position:absolute;left:${pad.left}px;top:${midTop}px;width:${contentW}px;height:${midBottom - midTop}px;display:flex;flex-direction:column;justify-content:center;gap:${isDual ? (portrait ? 78 : 56) : 0}px;pointer-events:none;`;

    const statWrap = mkDiv(root, gridCss);

    rawStats.forEach((st, i) => {
      const isHl = st.highlight ?? (i === 0);
      const valCol = st.color || (isHl ? T.focus : ink);
      const sAt = localTime(st.at, shot, 0.22 + i * 0.45);
      const sDur = st.countDuration ?? 0.85;
      const dec = Number(st.decimals || 0);

      const block = mkDiv(statWrap, 'min-width:0;');

      // Đường kẻ tóc 1px mở dần bằng scaleX
      const rule = mkDiv(block, `height:1.5px;width:100%;background:${isHl ? T.focus : hairline};transform-origin:left;margin-bottom:${isDual ? 24 : 30}px;`);
      gsap.set(rule, { scaleX: 0 });
      kit.tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: EASES.editorial, immediateRender: false }, sAt);

      // Số lớn tabular monospace
      const numSize = portrait
        ? (isDual ? 108 : 148)
        : (isDual ? 132 : 196);
      const numRow = mkDiv(
        block,
        `display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;font:700 ${numSize}px/0.94 ${monoFont};letter-spacing:-.045em;color:${valCol};font-variant-numeric:tabular-nums;`,
      );
      const mainSpan = document.createElement('span');
      mainSpan.textContent = String(st.value ?? '');
      numRow.append(mainSpan);
      if (st.unit) {
        const uSpan = document.createElement('span');
        uSpan.textContent = st.unit;
        uSpan.style.cssText = `font-size:0.42em;font-weight:700;letter-spacing:-.01em;color:${ink};opacity:0.86;`;
        numRow.append(uSpan);
      }

      // Nhãn chính + diễn giải ngắn
      const labelEl = st.label
        ? mkDiv(
            block,
            `margin-top:${isDual ? 18 : 24}px;font:750 ${portrait ? (isDual ? 30 : 36) : (isDual ? 30 : 36)}px/1.2 ${sansFont};color:${ink};max-width:${isDual ? 700 : 1120}px;`,
            st.label,
          )
        : null;
      const detailEl = st.detail
        ? mkDiv(
            block,
            `margin-top:10px;font:500 ${portrait ? 22 : 21}px/1.38 ${sansFont};color:${muted};max-width:${isDual ? 660 : 980}px;`,
            st.detail,
          )
        : null;

      revealStagger(kit, [numRow, labelEl, detailEl], { at: sAt + 0.06, duration: 0.48, stagger: 0.08, y: 16, ease: EASES.editorial });

      if (typeof st.countTo === 'number') {
        countNumber(kit, mainSpan, {
          from: st.countFrom ?? 0,
          to: st.countTo,
          at: sAt + 0.06,
          duration: sDur,
          format: (v) => `${st.prefix || ''}${A.fmtNum(dec ? v : Math.round(v), dec)}`,
        });
      }

      // Thanh tỉ lệ tối giản (tuỳ chọn, không hộp)
      if (typeof st.bar === 'number') {
        const frac = Math.max(0, Math.min(1, st.bar));
        const barWrap = mkDiv(block, 'margin-top:26px;max-width:560px;');
        const track = mkDiv(barWrap, `height:6px;width:100%;background:${hairline};`);
        const fill = mkDiv(track, `height:100%;width:${(frac * 100).toFixed(2)}%;background:${valCol};transform-origin:left;`);
        gsap.set(fill, { scaleX: 0 });
        kit.tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: sDur, ease: EASES.editorial, immediateRender: false }, sAt + 0.14);
        if (st.barLabel) {
          const bl = mkDiv(barWrap, `margin-top:8px;font:600 16px/1.2 ${monoFont};color:${muted};`, st.barLabel);
          revealStagger(kit, bl, { at: sAt + 0.25, duration: 0.4, y: 8 });
        }
      }
    });

    // 3) TỐI ĐA 1 NHÃN NGUỒN TRẦN Ở GÓC
    const srcText = p.note || p.source || '';
    if (srcText) {
      mkDiv(
        root,
        `position:absolute;left:${pad.left}px;top:${pad.bottom - 24}px;max-width:${contentW}px;font:500 ${portrait ? 16 : 15}px/1.2 ${monoFont};color:${muted};pointer-events:none;`,
        srcText,
      );
    }

    if (!hasBgMedia) addPaperGrain(root, T.grainOpacity);
    if (portrait && p.debugSafeZone) renderShortsSafeOverlay(root, W, H);

    kit.seek(0);
    return { kit };
  },

  update(S, t, A, shot) {
    S.kit.seekShot(t, shot);
  },
};
