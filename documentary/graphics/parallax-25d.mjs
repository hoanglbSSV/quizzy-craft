// parallax-25d – Module Hybrid 2.5D (ảnh chụp thật tách lớp BG + FG cutout + khí quyển + chú thích chữ trần 45°).
// Diễn hoạt xác định 100% bằng timeline-kit.mjs (GSAP tl.time(u, true)) & chuẩn thẩm mỹ từ design-tokens.mjs.
// Chạy mượt cả 1920×1080 (16:9) và 1080×1920 (9:16, hỗ trợ safeZone: "shorts").
//
// Khai báo shot:
//   { "kind": "graphic", "graphic": "parallax-25d",
//     "media": { "bg": "<asset ảnh nền>", "fg": "<asset PNG tách nền>" },
//     "params": {
//       "theme": "atlas-editorial" | "field-journal" | "archival-dark",
//       "bgBlur": 2.5, "bgDesaturate": 0.25, "bgDim": 0.18,
//       "fgScale": 0.84, "fgAnchor": [0.54, 0.56], "fgShadow": true,
//       "camera": { "bgFrom": {scale:1.04,x:-18,y:0}, "bgTo": {scale:1.10,x:14,y:-6},
//                   "fgFrom": {scale:0.98,x:22,y:12}, "fgTo": {scale:1.12,x:-24,y:-10} },
//       "atmosphere": { "grain": 0.036, "dust": 36, "lightWash": "top-left" },
//       "kicker": "...", "title": "...", "subtitle": "...", "note": "...",
//       "annotations": [
//         { "x": 0.52, "y": 0.38, "name": "...", "sub": "...", "at": "@từ", "dir": "tr", "space": "fg" }
//       ]
//     }
//   }

import {
  EASES,
  cameraMove,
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
  createLeaderCallout,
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

window.DOC_GFX['parallax-25d'] = {
  build(root, p, A, shot) {
    ensureEditorialFonts();
    const W = A.W || 1920;
    const H = A.H || 1080;
    const portrait = H > W;
    const shortsSafe = p.safeZone === 'shorts' || (portrait && p.safeZone !== false);
    const dur = Math.max(0.1, (shot.end ?? 6) - (shot.start ?? 0));
    const T = resolveTheme(p.theme || 'archival-dark', A.P?.channelId || '', p.themeOverrides);

    if (p.note || p.source) {
      root.parentElement?.querySelector(':scope > .src')?.style.setProperty('display', 'none');
    }

    root.style.background = T.ocean;
    root.style.overflow = 'hidden';

    const kit = createTimeline({ duration: dur, ease: EASES.editorial });

    // 1) LỚP NỀN (BG — chuyển động chậm, có blur/desaturate nhẹ tạo chiều sâu quang học)
    const bgWrap = mkDiv(root, 'position:absolute;inset:-6%;width:112%;height:112%;pointer-events:none;overflow:hidden;');
    const bgImg = A.media(shot, 'bg');
    if (bgImg) {
      const filters = [];
      if (p.bgBlur) filters.push(`blur(${p.bgBlur}px)`);
      if (p.bgDesaturate) filters.push(`saturate(${(1 - p.bgDesaturate).toFixed(2)})`);
      if (p.bgBrightness != null) filters.push(`brightness(${p.bgBrightness})`);
      const [fx, fy] = p.bgFocal || [0.5, 0.5];
      bgImg.style.cssText = `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${fx * 100}% ${fy * 100}%;${filters.length ? `filter:${filters.join(' ')};` : ''}`;
      bgWrap.append(bgImg);
    }

    // Lớp dim / gradient phân tách nhẹ (tạo khoảng sạch cho chữ trần)
    const bgDim = p.bgDim ?? 0.22;
    if (bgDim > 0) {
      mkDiv(root, `position:absolute;inset:0;background:rgba(16,18,19,${bgDim});pointer-events:none;`);
    }

    // Ánh sáng khí quyển dịu (không loè loẹt)
    const atm = p.atmosphere || {};
    if (atm.lightWash !== false) {
      const dir = atm.lightWash === 'top-right' ? '85% 15%' : atm.lightWash === 'bottom' ? '50% 90%' : '18% 12%';
      mkDiv(
        root,
        `position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at ${dir}, rgba(255,244,224,0.14) 0%, rgba(255,244,224,0) 58%);`,
      );
    }

    // 2) LỚP CHỦ THỂ TÁCH NỀN (FG — parallax nhanh hơn BG tạo cảm giác 2.5D rõ rệt)
    const fgWrap = mkDiv(root, 'position:absolute;inset:0;pointer-events:none;');
    const fgImg = A.media(shot, 'fg');
    const [ax, ay] = p.fgAnchor || (portrait ? [0.5, 0.54] : [0.60, 0.54]);
    const fgScale = p.fgScale ?? (portrait ? 0.78 : 0.78);
    if (fgImg) {
      const ar = (fgImg.naturalWidth || 1000) / Math.max(1, fgImg.naturalHeight || 1000);
      const maxW = W * fgScale;
      const maxH = H * fgScale;
      const w = ar >= maxW / maxH ? maxW : maxH * ar;
      const h = ar >= maxW / maxH ? maxW / ar : maxH;
      const left = ax * W - w / 2;
      const top = ay * H - h / 2;
      const shadow = p.fgShadow !== false ? 'filter:drop-shadow(0 28px 42px rgba(0,0,0,0.48));' : '';
      fgImg.style.cssText = `position:absolute;left:${left.toFixed(1)}px;top:${top.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;object-fit:contain;${shadow}`;
      fgWrap.append(fgImg);
    }

    // 3) HẠT BỤI KHÍ QUYỂN MỊN (canvas 2D thuần theo t)
    const dustCount = atm.dust ?? 32;
    let dustCanvas = null;
    let dustCtx = null;
    let dustPts = [];
    if (dustCount > 0) {
      dustCanvas = document.createElement('canvas');
      dustCanvas.width = W;
      dustCanvas.height = H;
      dustCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';
      root.append(dustCanvas);
      dustCtx = dustCanvas.getContext('2d');
      const rng = A.rng(7711);
      dustPts = Array.from({ length: dustCount }, () => ({
        x: rng(),
        y: rng(),
        r: 0.7 + rng() * 1.9,
        vy: -0.004 - rng() * 0.008,
        vx: (rng() - 0.5) * 0.005,
        ph: rng() * Math.PI * 2,
      }));
    }

    // Chuyển động camera 2.5D khác tốc độ giữa BG & FG
    const cam = p.camera || {};
    const bgFrom = cam.bgFrom || { scale: 1.03, x: -16, y: 4 };
    const bgTo = cam.bgTo || { scale: 1.09, x: 14, y: -6 };
    const fgFrom = cam.fgFrom || { scale: 0.98, x: 24, y: 12 };
    const fgTo = cam.fgTo || { scale: 1.11, x: -28, y: -12 };

    cameraMove(kit, bgWrap, { at: 0, duration: dur, from: bgFrom, to: bgTo, ease: EASES.camera });
    cameraMove(kit, fgWrap, { at: 0, duration: dur, from: fgFrom, to: fgTo, ease: EASES.camera });

    // Theo dõi tham số parallax của FG bằng object số thuần để annotations bám chính xác điểm trên chủ thể
    const fgMotion = { scale: fgFrom.scale ?? 1, x: fgFrom.x ?? 0, y: fgFrom.y ?? 0 };
    kit.tl.fromTo(
      fgMotion,
      { scale: fgFrom.scale ?? 1, x: fgFrom.x ?? 0, y: fgFrom.y ?? 0 },
      { scale: fgTo.scale ?? 1, x: fgTo.x ?? 0, y: fgTo.y ?? 0, duration: dur, ease: EASES.camera, immediateRender: false },
      0,
    );

    // 4) SCIM MỀM CHỐNG CHÓI SAU CHỮ TIÊU ĐỀ (không tạo hộp)
    const inkColor = p.ink || (T.isDark || bgImg ? '#F5F0E6' : T.ink);
    const mutedColor = p.muted || (T.isDark || bgImg ? 'rgba(245,240,230,0.78)' : T.muted);
    const hairlineColor = T.isDark || bgImg ? 'rgba(245,240,230,0.28)' : T.hairline;
    const haloColor = T.isDark || bgImg ? 'rgba(18,20,21,0.88)' : T.haloLand;

    if (bgImg) {
      if (portrait) {
        mkDiv(root, 'position:absolute;inset:0 0 auto 0;height:480px;pointer-events:none;background:linear-gradient(180deg, rgba(16,18,19,0.76) 0%, rgba(16,18,19,0.34) 55%, rgba(16,18,19,0) 100%);');
      } else {
        mkDiv(root, 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg, rgba(16,18,19,0.78) 0%, rgba(16,18,19,0.38) 34%, rgba(16,18,19,0) 58%);');
      }
    }

    // 5) CHÚ THÍCH LEADER LINE 45° + CHỮ TRẦN (từ design-tokens.mjs)
    const ovSvg = svgNode('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, root);
    ovSvg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;pointer-events:none;overflow:visible;`;

    const calloutTheme = {
      ...T,
      isDark: Boolean(T.isDark || bgImg),
      ink: inkColor,
      muted: mutedColor,
      hairline: hairlineColor,
      ocean: haloColor,
      haloLand: haloColor,
    };

    const annItems = (p.annotations || []).map((ann, idx) => {
      const aAt = localTime(ann.at, shot, 0.45 + idx * 0.55);
      const co = createLeaderCallout(ovSvg, {
        name: ann.name || '',
        sub: ann.sub || '',
        theme: calloutTheme,
        color: ann.color || (ann.primary !== false ? T.focus : inkColor),
        fontSize: portrait ? 26 : 24,
        subSize: portrait ? 16 : 15,
        primary: ann.primary !== false,
        haloColor,
      });
      const state = { vis: 0 };
      kit.tl.fromTo(state, { vis: 0 }, { vis: 1, duration: 0.48, ease: EASES.snappy, immediateRender: false }, aAt);
      if (typeof ann.countTo === 'number' && co.subEl) {
        countNumber(kit, co.subEl, {
          from: ann.countFrom ?? 0,
          to: ann.countTo,
          at: aAt,
          duration: ann.countDuration ?? 0.9,
          format: (v) => `${ann.countPre || ''}${A.fmtNum(Math.round(v))}${ann.countPost || ''}`,
        });
      }
      return { ann, co, state, at: aAt };
    });

    // 6) LỚP CHỮ BIÊN TẬP TRẦN (kicker / title / subtitle / stats / 1 dòng nguồn)
    const safeTop = portrait && shortsSafe ? SHORTS_SAFE_ZONE.top + 16 : 74;
    const safeLeft = portrait && shortsSafe ? SHORTS_SAFE_ZONE.left : 86;
    const safeBottom = portrait && shortsSafe ? SHORTS_SAFE_ZONE.bottom : H - 52;
    const headerW = portrait ? (SHORTS_SAFE_ZONE.rightUpper - safeLeft) : 520;

    const uiNodes = [];
    if (p.kicker || p.title || p.subtitle) {
      const header = mkDiv(root, `position:absolute;left:${safeLeft}px;top:${safeTop}px;width:${headerW}px;pointer-events:none;`);
      if (p.kicker) {
        uiNodes.push(mkDiv(
          header,
          `font:700 ${portrait ? 18 : 16}px/1.1 ${FONTS.mono};letter-spacing:.18em;text-transform:uppercase;color:${T.focus};`,
          p.kicker,
        ));
      }
      if (p.title) {
        uiNodes.push(mkDiv(
          header,
          `margin-top:${p.kicker ? 8 : 0}px;white-space:pre-line;font:700 ${portrait ? 66 : 64}px/0.98 ${T.displayFont};letter-spacing:-.01em;text-transform:uppercase;color:${inkColor};text-shadow:0 4px 20px rgba(0,0,0,0.45);`,
          p.title,
        ));
      }
      if (p.subtitle) {
        uiNodes.push(mkDiv(
          header,
          `margin-top:10px;padding-top:10px;border-top:1px solid ${hairlineColor};font:500 ${portrait ? 22 : 19}px/1.35 ${FONTS.sans};color:${mutedColor};max-width:${portrait ? 780 : 450}px;`,
          p.subtitle,
        ));
      }
      revealStagger(kit, uiNodes, { at: 0.08, duration: 0.5, stagger: 0.08, y: 14, ease: EASES.editorial });
    }

    // Thống kê trần ngăn bằng 1px hairline
    if (Array.isArray(p.stats) && p.stats.length) {
      const statWrap = mkDiv(
        root,
        portrait
          ? `position:absolute;left:${safeLeft}px;width:${SHORTS_SAFE_ZONE.rightLower - safeLeft}px;top:${safeBottom - 160}px;display:grid;grid-template-columns:repeat(${Math.min(2, p.stats.length)}, minmax(0,1fr));gap:24px;pointer-events:none;`
          : `position:absolute;left:86px;bottom:108px;width:430px;display:flex;flex-direction:column;gap:20px;pointer-events:none;`,
      );
      p.stats.forEach((st, i) => {
        const row = mkDiv(statWrap, `padding-top:12px;border-top:1px solid ${hairlineColor};`);
        const valEl = mkDiv(
          row,
          `font:700 ${portrait ? 40 : 42}px/1.02 ${FONTS.mono};letter-spacing:-.03em;color:${st.color || (i === 0 ? T.focus : inkColor)};font-variant-numeric:tabular-nums;`,
          st.head || '',
        );
        if (st.sub) mkDiv(row, `margin-top:4px;font:500 ${portrait ? 18 : 17}px/1.3 ${FONTS.sans};color:${mutedColor};`, st.sub);
        const sAt = localTime(st.at, shot, 0.35 + i * 0.25);
        revealStagger(kit, row, { at: sAt, duration: 0.48, y: 12, ease: EASES.editorial });
        if (typeof st.countTo === 'number') {
          countNumber(kit, valEl, {
            from: st.countFrom ?? 0,
            to: st.countTo,
            at: sAt,
            duration: st.countDuration ?? 0.85,
            format: (v) => `${st.countPre || ''}${A.fmtNum(Math.round(v))}${st.countPost || ''}`,
          });
        }
      });
    }

    if (p.note || p.source) {
      mkDiv(
        root,
        portrait
          ? `position:absolute;left:${safeLeft}px;top:${safeBottom - 30}px;font:500 15px/1.2 ${FONTS.mono};color:${mutedColor};pointer-events:none;`
          : `position:absolute;left:86px;bottom:48px;font:500 15px/1.2 ${FONTS.mono};color:${mutedColor};pointer-events:none;`,
        p.note || p.source,
      );
    }

    // 7) SYNC HOOK: cập nhật bụi mịn & vị trí annotations bám parallax FG
    kit.onSync((localT) => {
      if (dustCtx) {
        dustCtx.clearRect(0, 0, W, H);
        const col = atm.dustColor || '245,238,224';
        const op = atm.dustOpacity ?? 0.26;
        for (const d of dustPts) {
          const x = (((d.x + d.vx * localT + 0.008 * Math.sin(localT * 0.4 + d.ph)) % 1) + 1) % 1;
          const y = (((d.y + d.vy * localT) % 1) + 1) % 1;
          const a = op * (0.45 + 0.55 * Math.sin(localT * 0.9 + d.ph * 2));
          dustCtx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
          dustCtx.beginPath();
          dustCtx.arc(x * W, y * H, d.r, 0, Math.PI * 2);
          dustCtx.fill();
        }
      }

      for (const item of annItems) {
        const { ann, co, state } = item;
        const baseX = ann.x * W;
        const baseY = ann.y * H;
        let sx = baseX;
        let sy = baseY;
        if (ann.space !== 'screen') {
          sx = W / 2 + (baseX - W / 2) * fgMotion.scale + fgMotion.x;
          sy = H / 2 + (baseY - H / 2) * fgMotion.scale + fgMotion.y;
        }
        co.g.style.opacity = state.vis.toFixed(3);
        const pulse = ((Math.max(0, localT - item.at) * 0.55) % 1);
        co.ring.setAttribute('r', (6 + pulse * 14).toFixed(1));
        co.ring.setAttribute('opacity', ((1 - pulse) * 0.45 * state.vis).toFixed(3));
        co.layout(sx, sy, ann.dir || (sx > W * 0.58 ? 'tl' : 'tr'), ann.arm ?? 32, ann.shelf ?? 20);
      }
    });

    addPaperGrain(root, atm.grain ?? T.grainOpacity);
    if (portrait && p.debugSafeZone) renderShortsSafeOverlay(root, W, H);

    kit.seek(0);
    return { kit };
  },

  update(S, t, A, shot) {
    S.kit.seekShot(t, shot);
  },
};
