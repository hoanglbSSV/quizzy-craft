/* Đồ họa chuyên biệt cho Wilde Typen · Krähe & Maske (Seamless Loop 9:16).
   Gồm: nguồn đẩy sát mép trái (.portrait .src), callout đỏ/trắng viền đen dày,
   HUD quét khuôn mặt màu đỏ (faceHud), bộ đếm 1 → 17 JAHRE (yearCounter),
   dấu đóng đỏ GESUCHT đập rung (wantedStamp), nhãn Quelle: Univ. of Washington mép trái (leftSource). */
(() => {
  const style = document.createElement('style');
  style.textContent = `
    /* Đẩy nguồn sát mép trái màn hình tránh cụm nút Like/Comment/Share bên phải Shorts */
    .portrait .src {
      left: 44px;
      right: auto;
      bottom: 315px;
      max-width: 680px;
      text-align: left;
      font: 700 20px/1.25 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 248, 236, .86);
      text-shadow: 0 2px 8px rgba(0, 0, 0, .95);
    }
    .portrait .chip {
      top: 170px;
      left: 44px;
      color: #fff;
      background: rgba(14, 11, 8, .76);
      border: 1px solid rgba(255, 255, 255, .2);
    }
    .wt-top {
      height: 620px;
      background: linear-gradient(180deg, rgba(8, 6, 6, .76), rgba(8, 6, 6, .28) 58%, transparent);
    }
    .wt-pop {
      left: 46px;
      right: 46px;
      color: #ff2e2e;
      line-height: 0.98;
      letter-spacing: .02em;
      -webkit-text-stroke: 14px #090808;
      paint-order: stroke fill;
      text-shadow: 0 10px 0 #090808, 0 20px 42px rgba(0, 0, 0, .85);
    }
    .wt-pop .w { color: #ffffff; }
    .wt-pop .y { color: #ffd600; }
    .wt-pop .r { color: #ff2b2b; }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 22px; }

    /* Nhãn nguồn khoa học cố định sát mép trái dưới */
    .km-source {
      position: absolute;
      left: 44px;
      bottom: 356px;
      padding: 10px 18px;
      border-left: 5px solid #ff2e2e;
      border-radius: 6px;
      background: rgba(10, 10, 12, .78);
      font: 700 26px/1.15 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .02em;
      color: #fff8ec;
      text-shadow: 0 2px 8px rgba(0, 0, 0, .9);
      opacity: 0;
    }

    /* HUD quét khuôn mặt màu đỏ */
    .km-hud {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0;
    }
    .km-hud-box {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 610px;
      height: 650px;
      margin-left: -305px;
      margin-top: -395px;
      border: 2px solid rgba(255, 42, 42, .45);
      box-shadow: inset 0 0 42px rgba(255, 30, 30, .20), 0 0 26px rgba(255, 30, 30, .28);
      background: radial-gradient(circle at 50% 45%, rgba(255, 30, 30, .06), rgba(255, 20, 20, .14));
      overflow: hidden;
    }
    .km-hud-corner {
      position: absolute;
      width: 58px;
      height: 58px;
      border-color: #ff2a2a;
      border-style: solid;
      border-width: 0;
      filter: drop-shadow(0 0 10px rgba(255, 36, 36, .9));
    }
    .km-hud-corner.tl { left: -2px; top: -2px; border-top-width: 9px; border-left-width: 9px; }
    .km-hud-corner.tr { right: -2px; top: -2px; border-top-width: 9px; border-right-width: 9px; }
    .km-hud-corner.bl { left: -2px; bottom: -2px; border-bottom-width: 9px; border-left-width: 9px; }
    .km-hud-corner.br { right: -2px; bottom: -2px; border-bottom-width: 9px; border-right-width: 9px; }
    .km-hud-scan {
      position: absolute;
      left: 0;
      right: 0;
      height: 8px;
      background: linear-gradient(90deg, transparent, #ff3232 20%, #fff2f2 50%, #ff3232 80%, transparent);
      box-shadow: 0 0 26px 8px rgba(255, 38, 38, .75);
    }
    .km-hud-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(255, 46, 46, .12) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 46, 46, .12) 1px, transparent 1px);
      background-size: 56px 56px;
    }
    .km-hud-tag {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, 278px);
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 13px 26px;
      border: 3px solid #ff2e2e;
      border-radius: 10px;
      background: rgba(16, 6, 6, .88);
      font: 800 32px/1 'Plus Jakarta Sans', monospace;
      letter-spacing: .12em;
      color: #ff4545;
      text-transform: uppercase;
      box-shadow: 0 10px 30px rgba(0, 0, 0, .75), 0 0 22px rgba(255, 36, 36, .35);
      white-space: nowrap;
    }
    .km-hud-dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #ff2a2a;
      box-shadow: 0 0 14px #ff2a2a;
    }
    .km-hud-meta {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-305px, -448px);
      font: 700 24px/1 'Plus Jakarta Sans', monospace;
      letter-spacing: .14em;
      color: #ff5e5e;
      text-shadow: 0 2px 10px #000;
    }

    /* Bộ đếm 1 → 17 JAHRE */
    .km-counter {
      position: absolute;
      left: 44px;
      right: 44px;
      top: 390px;
      text-align: center;
      opacity: 0;
    }
    .km-counter-num {
      display: block;
      font: 400 310px/.88 Anton, Impact, sans-serif;
      color: #ffd600;
      -webkit-text-stroke: 16px #090808;
      paint-order: stroke fill;
      text-shadow: 0 14px 0 #090808, 0 26px 52px rgba(0, 0, 0, .88);
      letter-spacing: .01em;
    }
    .km-counter-label {
      display: inline-block;
      margin-top: 14px;
      padding: 10px 34px 12px;
      border-radius: 14px;
      background: #e11d1d;
      border: 4px solid #fff8ec;
      font: 400 84px/1 Anton, Impact, sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
      box-shadow: 0 14px 36px rgba(0, 0, 0, .75);
    }

    /* Đóng dấu đỏ GESUCHT đập mạnh */
    .km-stamp-wrap {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }
    .km-stamp {
      opacity: 0;
      padding: 26px 56px 22px;
      border: 14px solid #e61c1c;
      border-radius: 18px;
      background: rgba(18, 4, 4, .72);
      box-shadow: inset 0 0 0 5px rgba(255, 92, 92, .45), 0 24px 60px rgba(0, 0, 0, .85), 0 0 48px rgba(230, 28, 28, .48);
      text-align: center;
      transform-origin: center center;
    }
    .km-stamp strong {
      display: block;
      font: 400 176px/.88 Anton, Impact, sans-serif;
      letter-spacing: .09em;
      color: #ff2828;
      -webkit-text-stroke: 6px #190202;
      paint-order: stroke fill;
      text-shadow: 0 6px 24px rgba(255, 20, 20, .55);
    }
    .km-stamp small {
      display: block;
      margin-top: 10px;
      font: 800 32px/1 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .24em;
      color: #fff3e6;
      text-transform: uppercase;
    }
    .km-flash {
      position: absolute;
      inset: 0;
      background: rgba(255, 32, 32, .42);
      opacity: 0;
      pointer-events: none;
    }
  `;
  document.head.append(style);

  const baseGfx = window.DOC_GFX['wt-stickers'];

  function buildCustom(root, item, api) {
    if (item.kind === 'leftSource') {
      const el = api.el('km-source', root, item.text || 'Quelle: Univ. of Washington');
      return { item, el };
    }
    if (item.kind === 'faceHud') {
      const el = api.el('km-hud', root);
      const meta = api.el('km-hud-meta', el, 'REC ● FACIAL-ID // UW-STUDY');
      const box = api.el('km-hud-box', el);
      api.el('km-hud-grid', box);
      for (const c of ['tl', 'tr', 'bl', 'br']) api.el(`km-hud-corner ${c}`, box);
      const scan = api.el('km-hud-scan', box);
      const tag = api.el('km-hud-tag', el);
      const dot = api.el('km-hud-dot', tag);
      const label = document.createElement('span');
      label.textContent = 'SCANNING FACE…';
      tag.append(label);
      return { item, el, box, scan, tag, dot, label, meta };
    }
    if (item.kind === 'yearCounter') {
      const el = api.el('km-counter', root);
      const num = api.el('km-counter-num', el, '1');
      const lbl = api.el('km-counter-label', el, item.label || 'JAHRE SPÄTER');
      return { item, el, num, lbl };
    }
    if (item.kind === 'wantedStamp') {
      const flash = api.el('km-flash', root);
      const wrap = api.el('km-stamp-wrap', root);
      const stamp = api.el('km-stamp', wrap);
      const main = document.createElement('strong');
      main.textContent = item.text || 'GESUCHT';
      const sub = document.createElement('small');
      sub.textContent = item.sub || 'FEIND #1 · AN KINDER WEITERGEGEBEN';
      stamp.append(main, sub);
      return { item, wrap, stamp, flash };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'leftSource') {
      const k = api.clamp((t - f.at) / 0.22);
      s.el.style.opacity = k;
      s.el.style.transform = `translateX(${api.lerp(-24, 0, api.ease('out', k))}px)`;
      return;
    }
    if (f.kind === 'faceHud') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      const enter = api.ease('out', api.clamp(dt / 0.26));
      s.el.style.opacity = enter;
      const sc = api.lerp(1.28, 1.0, enter);
      s.box.style.transform = `scale(${sc})`;
      // Thanh laser quét lên xuống mượt theo đồng hồ ảo
      const scanPos = (Math.sin(dt * 5.2 - Math.PI / 2) * 0.5 + 0.5) * 630;
      s.scan.style.top = `${scanPos}px`;
      const locked = dt >= (f.lockAfter ?? 0.62);
      s.label.textContent = locked ? 'GESICHT GESPEICHERT!' : 'SCANNING FACE…';
      s.tag.style.color = locked ? '#ffffff' : '#ff4545';
      s.tag.style.background = locked ? 'rgba(215, 22, 22, .92)' : 'rgba(16, 6, 6, .88)';
      s.dot.style.opacity = Math.floor(dt * 8) % 2 === 0 ? 1 : 0.25;
      return;
    }
    if (f.kind === 'yearCounter') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      const dur = f.duration ?? 1.05;
      const p = api.clamp(dt / dur);
      const eased = 1 - Math.pow(1 - p, 2.2);
      const val = Math.max(1, Math.min(f.to ?? 17, Math.round(1 + ((f.to ?? 17) - 1) * eased)));
      s.num.textContent = String(val);
      s.el.style.opacity = api.clamp(dt / 0.14);
      // Chốt nảy nhẹ khi chạm số 17
      let scale = 1;
      if (p < 0.16) scale = api.lerp(0.65, 1.0, api.ease('out', p / 0.16));
      else if (dt >= dur) {
        const hit = api.clamp((dt - dur) / 0.26);
        scale = 1 + 0.16 * Math.sin(hit * Math.PI) * (1 - hit * 0.4);
      }
      s.el.style.transform = `scale(${scale})`;
      s.num.style.color = dt >= dur ? '#ff2e2e' : '#ffd600';
      return;
    }
    if (f.kind === 'wantedStamp') {
      const dt = t - f.at;
      if (dt < 0) { s.stamp.style.opacity = 0; s.flash.style.opacity = 0; return; }
      const impact = api.clamp(dt / 0.14);
      const sc = api.lerp(2.75, 1.0, api.ease('out', impact));
      const settle = dt > 0.14 ? 1 + 0.05 * Math.sin(api.clamp((dt - 0.14) / 0.18) * Math.PI) : 1;
      s.stamp.style.opacity = api.clamp(dt / 0.05);
      s.stamp.style.transform = `translateY(${f.dy ?? -120}px) rotate(-11deg) scale(${sc * settle})`;
      // Flash đỏ ngắn ngay khoảnh khắc đập dấu
      s.flash.style.opacity = dt < 0.22 ? Math.max(0, 1 - dt / 0.22) : 0;
      return;
    }
  }

  window.DOC_GFX['kraehe-maske'] = {
    build(root, params, api, shot) {
      return {
        base: baseGfx.build(root, { fx: params.fx || [], stickers: params.stickers || [] }, api, shot),
        custom: (params.custom || []).map((item) => buildCustom(root, item, api)),
      };
    },
    update(state, t, api, shot) {
      baseGfx.update(state.base, t, api, shot);
      for (const item of state.custom) updateCustom(item, t, api);
    },
  };
})();
