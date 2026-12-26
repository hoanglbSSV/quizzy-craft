/* Đồ họa chuyên biệt cho Wilde Typen · Das Känguru (5 Momente · Zero Outro Loop 9:16).
   - 5 thẻ góc trên phải gọn <= 14 ký tự (#1 GYM-BRO .. #5 KEIN ZURÜCK), căn lề an toàn không tràn mép phải.
   - Hỗ trợ cả Cinema Frame ngang (bảo toàn 100 % độ nét & chủ thể cho clip YouTube/Commons/đối tượng trải ngang) lẫn Full 9:16 (cho clip 4K/1080p sắc nét).
   - Phụ đề Plus Jakarta Sans 800 viền đen dày ở dải dưới an toàn (y ~ 1380–1515 px), tự động highlight vàng #FFD600 các từ khóa đắt giá.
   - Hỗ trợ hộp nhãn mảnh 'Wilde Typen' (nền đen bán trong suốt opacity ~0.60) che vừa khít watermark góc nếu clip nguồn có logo nhỏ. */
(() => {
  const KEYWORDS = new Set([
    'fitnessstudio', 'geduld', 'straße', 'boxkämpfe', 'schwanz',
    'beinen', 'gruseliger', 'brusttief', 'wasser', 'unterzutauchen',
    'muskeln', 'türsteher', 'pferd', 'rückwärts', 'körperlich', 'unmöglich',
  ]);
  const norm = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    .portrait #caps {
      inset: auto 56px 400px;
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
      word-spacing: .10em;
      color: #ffffff;
      -webkit-text-stroke: 12px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #07080a, 0 18px 34px rgba(0, 0, 0, .92);
    }
    .portrait #caps .active-word,
    .portrait #caps .kg-kw {
      color: #FFD600;
    }

    .portrait .src {
      left: 44px;
      right: auto;
      bottom: 320px;
      max-width: 640px;
      text-align: left;
      font: 700 20px/1.25 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 248, 236, .76);
      text-shadow: 0 2px 8px rgba(0, 0, 0, .95);
    }

    .wt-top {
      height: 520px;
      background: linear-gradient(180deg, rgba(8, 7, 6, .70), rgba(8, 7, 6, .18) 65%, transparent);
    }
    .kg-bot-grad {
      position: absolute;
      inset: auto 0 0;
      height: 580px;
      background: linear-gradient(0deg, rgba(6, 6, 8, .76), rgba(6, 6, 8, .22) 56%, transparent);
      pointer-events: none;
    }

    .wt-pop {
      left: 48px;
      right: 48px;
      color: #FFD600;
      line-height: 0.96;
      letter-spacing: .02em;
      -webkit-text-stroke: 14px #080808;
      paint-order: stroke fill;
      text-shadow: 0 10px 0 #080808, 0 20px 40px rgba(0, 0, 0, .90);
    }
    .wt-pop .w { color: #ffffff; }
    .wt-pop .y { color: #FFD600; }
    .wt-pop .r { color: #ff3126; }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 16px; }

    /* Logo WILDE TYPEN góc trên trái */
    .kg-brand {
      position: absolute;
      top: 132px;
      left: 40px;
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 10px 20px 10px 14px;
      border-radius: 999px;
      border: 3px solid rgba(255, 214, 0, .78);
      background: rgba(12, 11, 9, .84);
      box-shadow: 0 10px 26px rgba(0, 0, 0, .62);
      pointer-events: none;
      z-index: 6;
    }
    .kg-brand-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff3a1, #FFD600 55%, #d68d00);
      box-shadow: 0 0 12px rgba(255, 214, 0, .65);
      flex: none;
    }
    .kg-brand b {
      font: 400 31px/1 Anton, Impact, sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
    }
    .kg-brand b em {
      font-style: normal;
      color: #FFD600;
    }

    /* Thẻ #1..#5 gọn góc trên phải (<= 14 ký tự, căn lề phải 44px không bao giờ tràn mép) */
    .kg-badge {
      position: absolute;
      top: 130px;
      right: 44px;
      max-width: 540px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 22px 9px 11px;
      border-radius: 18px;
      background: rgba(14, 12, 10, .88);
      border: 3px solid rgba(255, 255, 255, .26);
      box-shadow: 0 12px 32px rgba(0, 0, 0, .70);
      opacity: 0;
      z-index: 6;
    }
    .kg-badge-num {
      display: grid;
      place-items: center;
      min-width: 56px;
      height: 52px;
      padding: 0 11px;
      border-radius: 12px;
      background: #FFD600;
      color: #110e09;
      font: 400 38px/1 Anton, Impact, sans-serif;
      letter-spacing: .03em;
    }
    .kg-badge.alert .kg-badge-num {
      background: #ff2e24;
      color: #ffffff;
    }
    .kg-badge-txt {
      font: 400 32px/1 Anton, Impact, sans-serif;
      letter-spacing: .04em;
      color: #fff8ec;
      text-transform: uppercase;
      white-space: nowrap;
    }

    /* Hộp nhãn mảnh 'Wilde Typen' che vừa khít watermark góc nguồn (opacity ~0.60) */
    .kg-wm-cover {
      position: absolute;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 6px 16px;
      border-radius: 8px;
      background: rgba(8, 8, 10, 0.62);
      border: 1px solid rgba(255, 255, 255, 0.16);
      font: 700 22px/1 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .08em;
      color: rgba(255, 255, 255, 0.88);
      text-transform: uppercase;
      white-space: nowrap;
      pointer-events: none;
      z-index: 5;
    }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    for (const span of caps.querySelectorAll('span span')) {
      if (KEYWORDS.has(norm(span.textContent))) span.classList.add('kg-kw');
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
    if (item.kind === 'botGrad') return { item, el: api.el('kg-bot-grad', root) };
    if (item.kind === 'brand') {
      const el = api.el('kg-brand', root);
      api.el('kg-brand-dot', el);
      const b = document.createElement('b');
      b.innerHTML = 'WILDE <em>TYPEN</em>';
      el.append(b);
      return { item, el };
    }
    if (item.kind === 'factBadge') {
      const el = api.el(`kg-badge ${item.alert ? 'alert' : ''}`, root);
      api.el('kg-badge-num', el, item.num);
      api.el('kg-badge-txt', el, item.label);
      return { item, el };
    }
    if (item.kind === 'wmCover') {
      const el = api.el('kg-wm-cover', root, item.text || 'Wilde Typen');
      if (item.x != null) el.style.left = `${item.x}px`;
      if (item.y != null) el.style.top = `${item.y}px`;
      if (item.w != null) el.style.minWidth = `${item.w}px`;
      if (item.h != null) el.style.minHeight = `${item.h}px`;
      return { item, el };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'factBadge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      api.pop(s.el, api.clamp(dt / 0.24), { from: 0.72, dy: -24 });
      s.el.style.opacity = api.clamp(dt / 0.10);
    }
  }

  window.DOC_GFX['kaenguru'] = {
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
