/* Đồ họa chuyên biệt cho Wilde Typen · Der Pinguin (Format C · ~13.0s).
   - Logo WILDE TYPEN cố định góc trên trái; toàn bộ badge (RAUBVOGEL · JAGDFLUG · ABFAHRT!) cố định 1 tọa độ duy nhất góc trên phải (top: 130px; right: 44px), gọn trong vùng an toàn mép phải.
   - Đổi sắc thái thị giác rõ rệt giữa 2 nửa: nửa đầu đỏ-cam uy lực (trailer), nửa sau vàng hài khô (#FFD600).
   - Dòng Quelle: chỉ bật cho nguồn CC BY 3.0 bắt buộc ghi công, có nền đen bán trong suốt góc dưới trái không bị chìm trên nền tuyết sáng.
   - Phụ đề Plus Jakarta Sans 800 ở dải dưới an toàn (bottom: 405px), highlight vàng #FFD600 các từ khóa đắt giá. */
(() => {
  const KEYWORDS = new Set([
    'steinadler', '2', 'metern', 'spannweite', 'wanderfalke', '320', 'kmh',
    'pinguin', 'null', 'flugstunden', 'frack', 'rutscht', 'bauch',
  ]);
  const norm = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    .portrait #caps {
      inset: auto 56px 405px;
      text-align: center;
    }
    .portrait #caps > span {
      display: inline-block;
      max-width: 968px;
      padding: 0;
      border-radius: 0;
      background: none;
      font: 800 64px/1.18 'Plus Jakarta Sans', sans-serif;
      letter-spacing: -.005em;
      word-spacing: .10em;
      color: #ffffff;
      -webkit-text-stroke: 12px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #07080a, 0 18px 34px rgba(0, 0, 0, .94);
    }
    .portrait #caps .active-word,
    .portrait #caps .pg-kw {
      color: #FFD600;
    }

    /* Dòng Quelle: nhất quán góc dưới trái với nền bán trong suốt để rõ trên nền tuyết sáng & né cụm nút Shorts góc dưới phải */
    .portrait .src {
      left: 44px !important;
      right: auto !important;
      top: auto !important;
      bottom: 248px !important;
      padding: 6px 14px !important;
      border-radius: 10px !important;
      background: rgba(3, 7, 13, 0.54) !important;
      color: rgba(255, 255, 255, 0.90) !important;
      font: 600 22px/1.2 'Plus Jakarta Sans', sans-serif !important;
      text-shadow: 0 2px 6px rgba(0, 0, 0, 0.85) !important;
    }

    .wt-top {
      height: 500px;
      background: linear-gradient(180deg, rgba(8, 7, 6, .72), rgba(8, 7, 6, .18) 64%, transparent);
    }
    .pg-bot-grad {
      position: absolute;
      inset: auto 0 0;
      height: 560px;
      background: linear-gradient(0deg, rgba(6, 6, 8, .78), rgba(6, 6, 8, .22) 56%, transparent);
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
    .wt-pop span + span { margin-top: 14px; }

    /* Logo kênh WILDE TYPEN cố định góc trên trái */
    .pg-brand {
      position: absolute;
      top: 132px;
      left: 40px;
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 10px 20px 10px 14px;
      border-radius: 999px;
      border: 3px solid rgba(255, 214, 0, .82);
      background: rgba(12, 11, 9, .86);
      box-shadow: 0 10px 26px rgba(0, 0, 0, .64);
      pointer-events: none;
      z-index: 6;
    }
    .pg-brand-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff3a1, #FFD600 55%, #d68d00);
      box-shadow: 0 0 12px rgba(255, 214, 0, .65);
      flex: none;
    }
    .pg-brand b {
      font: 400 31px/1 Anton, Impact, sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
    }
    .pg-brand b em {
      font-style: normal;
      color: #FFD600;
    }

    /* Badge cố định 1 tọa độ duy nhất góc trên phải (gọn trong vùng an toàn mép phải) */
    .pg-badge {
      position: absolute;
      top: 130px;
      right: 44px;
      max-width: 540px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 13px 24px 13px 18px;
      border-radius: 18px;
      background: rgba(14, 12, 10, .88);
      border: 3px solid rgba(255, 214, 0, .72);
      box-shadow: 0 12px 32px rgba(0, 0, 0, .72);
      opacity: 0;
      z-index: 6;
    }
    .pg-badge.epic {
      border-color: rgba(255, 64, 46, .85);
      background: rgba(22, 10, 10, .90);
    }
    .pg-badge-bar {
      width: 10px;
      height: 36px;
      border-radius: 6px;
      background: #FFD600;
      flex: none;
    }
    .pg-badge.epic .pg-badge-bar {
      background: #ff3126;
    }
    .pg-badge-txt {
      font: 400 34px/1 Anton, Impact, sans-serif;
      letter-spacing: .04em;
      color: #fff8ec;
      text-transform: uppercase;
      white-space: nowrap;
    }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    for (const span of caps.querySelectorAll('span span')) {
      if (KEYWORDS.has(norm(span.textContent))) span.classList.add('pg-kw');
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
    if (item.kind === 'botGrad') return { item, el: api.el('pg-bot-grad', root) };
    if (item.kind === 'brand') {
      const el = api.el('pg-brand', root);
      api.el('pg-brand-dot', el);
      const b = document.createElement('b');
      b.innerHTML = 'WILDE <em>TYPEN</em>';
      el.append(b);
      return { item, el };
    }
    if (item.kind === 'badge') {
      const el = api.el(`pg-badge ${item.epic ? 'epic' : ''}`, root);
      api.el('pg-badge-bar', el);
      api.el('pg-badge-txt', el, item.text);
      return { item, el };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'badge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      api.pop(s.el, api.clamp(dt / 0.22), { from: 0.78, dy: -20 });
      s.el.style.opacity = api.clamp(dt / 0.08);
    }
  }

  window.DOC_GFX['pinguin'] = {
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
