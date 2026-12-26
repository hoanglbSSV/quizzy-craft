/* Đồ họa chuyên biệt cho Wilde Typen · Krake Otto (Stromausfall in Coburg · 9:16 Zero Outro Loop).
   - 100 % an toàn UI Shorts: mọi nhãn, chữ nhấn, phụ đề và credit giữ cách mép trái/phải >= 44–56 px, không bao giờ tràn mép phải.
   - Phụ đề Plus Jakarta Sans 800 viền đen dày (không hộp đen nặng nề), tự động highlight vàng #FFD600 đúng các từ khóa trong kịch bản.
   - Hiệu ứng điện: flicker + blackout trên clip bể thủy cung & bóng đèn thật, spark flash khi Kurzschluss, nhãn COBURG · DEUTSCHLAND góc trên trái,
     và bộ chữ chốt hài khô KURZSCHLUSS. / LICHT AUS. / PROBLEM GELÖST. đồng bộ đúng từng từ Whisper. */
(() => {
  const KEYWORDS = new Set([
    'niemals', 'coburg', 'strom', 'krake', 'otto', 'grelle', 'licht',
    'wasserstrahl', 'scheinwerfer', 'kurzschluss', 'problem', 'gelöst',
    'neun', 'gehirne', 'null', 'respekt',
  ]);
  const norm = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    /* Phụ đề an toàn UI Shorts (cách đáy 390px, cách mép trái/phải 56px, tránh xa nút phải) */
    .portrait #caps {
      inset: auto 56px 390px;
      text-align: center;
    }
    .portrait #caps > span {
      display: inline-block;
      max-width: 968px;
      padding: 0;
      border-radius: 0;
      background: none;
      font: 800 62px/1.18 'Plus Jakarta Sans', sans-serif;
      letter-spacing: -.005em;
      word-spacing: .1em;
      color: #ffffff;
      -webkit-text-stroke: 12px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #07080a, 0 18px 34px rgba(0, 0, 0, .92);
    }
    .portrait #caps .active-word,
    .portrait #caps .ko-kw {
      color: #FFD600;
    }

    /* Credit nguồn gọn ở mép dưới trái — tránh cụm nút Like/Comment/Share bên phải */
    .portrait .src {
      left: 44px;
      right: auto;
      bottom: 320px;
      max-width: 640px;
      text-align: left;
      font: 700 20px/1.25 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 248, 236, .78);
      text-shadow: 0 2px 8px rgba(0, 0, 0, .95);
    }
    .portrait .chip {
      top: 170px;
      left: 44px;
      max-width: 560px;
      background: rgba(10, 12, 16, .80);
      border: 2px solid rgba(255, 255, 255, .20);
      color: #fff8ec;
    }

    /* Dải tối nhẹ trên & dưới để chữ nổi bật trên nền nước sáng */
    .wt-top {
      height: 540px;
      background: linear-gradient(180deg, rgba(6, 10, 16, .72), rgba(6, 10, 16, .24) 60%, transparent);
    }
    .ko-bot-grad {
      position: absolute;
      inset: auto 0 0;
      height: 620px;
      background: linear-gradient(0deg, rgba(5, 8, 12, .78), rgba(5, 8, 12, .26) 56%, transparent);
      pointer-events: none;
    }

    /* Chữ nhấn Anton siêu đậm, luôn căn giữa trong khung an toàn 48px mỗi bên */
    .wt-pop {
      left: 48px;
      right: 48px;
      color: #FFD600;
      line-height: 0.96;
      letter-spacing: .02em;
      -webkit-text-stroke: 15px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 11px 0 #07080a, 0 22px 42px rgba(0, 0, 0, .90);
    }
    .wt-pop .w { color: #ffffff; }
    .wt-pop .y { color: #FFD600; }
    .wt-pop .r { color: #ff3126; }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 18px; }

    /* Nhãn địa điểm COBURG · DEUTSCHLAND góc trên trái (không tràn mép phải) */
    .ko-loc {
      position: absolute;
      top: 164px;
      left: 44px;
      max-width: 620px;
      display: inline-flex;
      align-items: center;
      gap: 14px;
      padding: 13px 26px 13px 20px;
      border-radius: 14px;
      border: 3px solid rgba(255, 214, 0, .72);
      background: rgba(8, 12, 18, .86);
      box-shadow: 0 12px 30px rgba(0, 0, 0, .68);
      opacity: 0;
      z-index: 6;
    }
    .ko-loc-dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #FFD600;
      box-shadow: 0 0 12px rgba(255, 214, 0, .9);
      flex: none;
    }
    .ko-loc b {
      font: 800 30px/1 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .09em;
      color: #ffffff;
      text-transform: uppercase;
      white-space: nowrap;
    }

    /* Hiệu ứng chập điện / cúp điện thật trên footage thật */
    .ko-blackout {
      position: absolute;
      inset: 0;
      background: #030508;
      opacity: 0;
      pointer-events: none;
      z-index: 3;
    }
    .ko-spark {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 42%, rgba(255, 250, 220, .95), rgba(140, 215, 255, .55) 38%, rgba(255, 214, 0, .18) 65%, transparent 100%);
      opacity: 0;
      pointer-events: none;
      z-index: 4;
    }

    /* Bộ chữ 3 nhịp hài khô: KURZSCHLUSS. / LICHT AUS. / PROBLEM GELÖST. */
    .ko-stack {
      position: absolute;
      left: 48px;
      right: 48px;
      top: 320px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      z-index: 7;
      pointer-events: none;
    }
    .ko-stack-line {
      font: 400 126px/.94 Anton, Impact, sans-serif;
      letter-spacing: .025em;
      color: #FFD600;
      text-align: center;
      -webkit-text-stroke: 15px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 10px 0 #07080a, 0 22px 42px rgba(0, 0, 0, .92);
      opacity: 0;
    }
    .ko-stack-line.white {
      color: #ffffff;
    }

    /* Huy hiệu 9 GEHIRNE căn giữa trên thoáng */
    .ko-brains {
      position: absolute;
      left: 48px;
      right: 48px;
      top: 250px;
      text-align: center;
      opacity: 0;
      z-index: 7;
      pointer-events: none;
    }
    .ko-brains-pill {
      display: inline-flex;
      align-items: baseline;
      gap: 22px;
      padding: 18px 42px 20px;
      border-radius: 26px;
      background: rgba(8, 12, 18, .88);
      border: 5px solid #FFD600;
      box-shadow: 0 18px 46px rgba(0, 0, 0, .82);
    }
    .ko-brains-num {
      font: 400 132px/.88 Anton, Impact, sans-serif;
      color: #FFD600;
      -webkit-text-stroke: 8px #07080a;
      paint-order: stroke fill;
    }
    .ko-brains-lbl {
      font: 400 84px/.92 Anton, Impact, sans-serif;
      letter-spacing: .04em;
      color: #ffffff;
      -webkit-text-stroke: 6px #07080a;
      paint-order: stroke fill;
    }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    const spans = [...caps.querySelectorAll('span span')];
    for (let i = 0; i < spans.length; i++) {
      const w = norm(spans[i].textContent);
      const prev = norm(spans[i - 1]?.textContent);
      if (KEYWORDS.has(w) || (w === 'aus' && (prev === 'strom' || prev === 'licht'))) {
        spans[i].classList.add('ko-kw');
      }
    }
  }
  let capObserver = null;
  function ensureCapObserver() {
    if (capObserver) return;
    const caps = document.querySelector('#caps');
    if (!caps) return;
    capObserver = new MutationObserver(() => paintCaptionKeywords());
    capObserver.observe(caps, { childList: true, subtree: true });
    paintCaptionKeywords();
  }

  const baseGfx = window.DOC_GFX['wt-stickers'];

  function buildCustom(root, item, api) {
    if (item.kind === 'botGrad') {
      const el = api.el('ko-bot-grad', root);
      return { item, el };
    }
    if (item.kind === 'locBadge') {
      const el = api.el('ko-loc', root);
      api.el('ko-loc-dot', el);
      api.el('b', el, item.text || 'COBURG · DEUTSCHLAND');
      return { item, el };
    }
    if (item.kind === 'blackout') {
      const dark = api.el('ko-blackout', root);
      const spark = api.el('ko-spark', root);
      return { item, dark, spark };
    }
    if (item.kind === 'deadpanStack') {
      const wrap = api.el('ko-stack', root);
      if (item.y) wrap.style.top = `${item.y}px`;
      const lines = (item.lines || []).map((ln) => {
        const el = api.el(`ko-stack-line ${ln.white ? 'white' : ''}`, wrap, ln.text);
        if (ln.size) el.style.fontSize = `${ln.size}px`;
        return { ln, el };
      });
      return { item, wrap, lines };
    }
    if (item.kind === 'brainBadge') {
      const el = api.el('ko-brains', root);
      const pill = api.el('ko-brains-pill', el);
      api.el('ko-brains-num', pill, item.num || '9');
      api.el('ko-brains-lbl', pill, item.label || 'GEHIRNE');
      return { item, el };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'botGrad') return;

    if (f.kind === 'locBadge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      const k = api.clamp(dt / 0.24);
      s.el.style.opacity = k;
      s.el.style.transform = `translateX(${api.lerp(-28, 0, api.ease('out', k))}px)`;
      return;
    }

    if (f.kind === 'blackout') {
      const dt = t - f.at;
      if (dt < 0) {
        s.dark.style.opacity = 0;
        s.spark.style.opacity = 0;
        return;
      }
      // Chế độ flicker-out: chớp sáng/tối nhanh 0.28s rồi sập tối
      if (f.mode === 'sparkOff') {
        // Bóng đèn chập điện (Kurzschluss) → tia sáng chớp 0.16s, rồi ở offAt thì phụt tối hẳn (Licht aus)
        const sp = dt < 0.16 ? (1 - dt / 0.16) * 0.92 : (dt > 0.20 && dt < 0.28 ? 0.55 : 0);
        s.spark.style.opacity = sp;
        const offDt = t - (f.offAt ?? (f.at + 0.5));
        if (offDt < 0) {
          // Chập chờn trước khi tắt hẳn
          s.dark.style.opacity = (dt > 0.16 && dt < 0.20) ? 0.65 : 0;
        } else {
          // Phụt tắt hoàn toàn (đen 0.92)
          s.dark.style.opacity = api.clamp(offDt / 0.08) * (f.maxDark ?? 0.92);
        }
      } else {
        // Bể thủy cung sập điện: chớp đèn 3 nhịp rồi sầm tối 0.78
        let dark = 0;
        if (dt < 0.07) dark = 0.72;
        else if (dt < 0.13) dark = 0.12;
        else if (dt < 0.20) dark = 0.82;
        else if (dt < 0.25) dark = 0.25;
        else dark = api.lerp(0.55, f.maxDark ?? 0.76, api.clamp((dt - 0.25) / 0.25));
        s.dark.style.opacity = dark;
        s.spark.style.opacity = dt < 0.06 ? 0.28 : 0;
      }
      return;
    }

    if (f.kind === 'deadpanStack') {
      for (const { ln, el } of s.lines) {
        const dt = t - ln.at;
        if (dt < 0) { el.style.opacity = 0; continue; }
        api.pop(el, dt / 0.22, { from: 0.65, dy: 24 });
        el.style.opacity = api.clamp(dt / 0.08);
      }
      return;
    }

    if (f.kind === 'brainBadge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      api.pop(s.el, dt / 0.28, { from: 0.62, dy: -22 });
      s.el.style.opacity = api.clamp(dt / 0.10);
      return;
    }
  }

  window.DOC_GFX['krake-otto'] = {
    build(root, params, api, shot) {
      ensureCapObserver();
      return {
        base: baseGfx.build(root, { fx: params.fx || [], stickers: params.stickers || [] }, api, shot),
        custom: (params.custom || []).map((item) => buildCustom(root, item, api)),
      };
    },
    update(state, t, api, shot) {
      ensureCapObserver();
      baseGfx.update(state.base, t, api, shot);
      for (const item of state.custom) updateCustom(item, t, api);
      paintCaptionKeywords();
    },
  };
})();
