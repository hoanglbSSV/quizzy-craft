/* Đồ họa chuyên biệt cho Wilde Typen · Das Nilpferd (5 Fakten · 9:16 Cinema Frame Seamless Loop).
   Bố cục 3 vùng tách biệt hoàn toàn (0 % che content):
   - Vùng mờ trên (y = 0..540 px): Logo WILDE TYPEN, thẻ #1..#5 và chữ nhấn lớn.
   - Vùng giữa (y = 540..1260 px): Khung điện ảnh giữ trọn 100 % cảnh đắt giá.
   - Vùng mờ dưới (y = 1280..1580 px): Phụ đề gọn 2–3 từ không nền hộp đen, tô vàng #FFD600 từ khóa. */
(() => {
  const KEYWORDS = new Set([
    'renn', 'kotpropeller', 'hautnah', 'krokodile', 'panik',
    'nicht', 'schwimmen', 'joggen', 'wassermelone', 'sekunde',
    'rosa', 'sonnencreme', 'panzer', 'afrikas', 'gefährlichste',
  ]);
  const norm = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    /* Phụ đề gọn trong dải nền mờ dưới khung video chính (y ~ 1340..1500 px) — 0 % che hình */
    .portrait #caps {
      inset: auto 52px 415px;
      text-align: center;
    }
    .portrait #caps > span {
      display: inline-block;
      padding: 0;
      border-radius: 0;
      background: none;
      font: 800 66px/1.18 'Plus Jakarta Sans', sans-serif;
      letter-spacing: -.005em;
      word-spacing: .12em;
      color: #ffffff;
      -webkit-text-stroke: 12px #080706;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #080706, 0 16px 32px rgba(0, 0, 0, .92);
    }
    .portrait #caps .active-word {
      color: #FFD600;
    }
    .portrait #caps .np-kw {
      color: #FFD600;
    }

    /* Nguồn gọn ở mép trái ngay dưới phụ đề, tránh cụm nút bên phải Shorts */
    .portrait .src {
      left: 44px;
      right: auto;
      bottom: 326px;
      max-width: 680px;
      text-align: left;
      font: 700 20px/1.25 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 248, 236, .76);
      text-shadow: 0 2px 8px rgba(0, 0, 0, .95);
    }
    .wt-top {
      height: 520px;
      background: linear-gradient(180deg, rgba(8, 7, 6, .68), rgba(8, 7, 6, .18) 65%, transparent);
    }
    .wt-pop {
      left: 42px;
      right: 42px;
      color: #FFD600;
      line-height: 0.96;
      letter-spacing: .02em;
      -webkit-text-stroke: 14px #090808;
      paint-order: stroke fill;
      text-shadow: 0 10px 0 #090808, 0 20px 38px rgba(0, 0, 0, .88);
    }
    .wt-pop .w { color: #ffffff; }
    .wt-pop .y { color: #FFD600; }
    .wt-pop .r { color: #ff3126; }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 14px; }

    /* Logo kênh WILDE TYPEN góc trên trái */
    .np-brand {
      position: absolute;
      top: 132px;
      left: 38px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 22px 10px 14px;
      border-radius: 999px;
      border: 3px solid rgba(255, 214, 0, .78);
      background: rgba(12, 11, 9, .84);
      box-shadow: 0 10px 26px rgba(0, 0, 0, .62);
      pointer-events: none;
      z-index: 6;
    }
    .np-brand-dot {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff3a1, #FFD600 55%, #d68d00);
      box-shadow: 0 0 12px rgba(255, 214, 0, .65);
      flex: none;
    }
    .np-brand b {
      font: 400 32px/1 Anton, Impact, sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
    }
    .np-brand b em {
      font-style: normal;
      color: #FFD600;
    }

    /* Thẻ đếm sự thật #1..#5 ở góc trên phải vùng an toàn */
    .np-badge {
      position: absolute;
      top: 130px;
      right: 44px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 9px 22px 9px 11px;
      border-radius: 18px;
      background: rgba(14, 12, 10, .86);
      border: 3px solid rgba(255, 255, 255, .24);
      box-shadow: 0 12px 32px rgba(0, 0, 0, .68);
      opacity: 0;
      z-index: 6;
    }
    .np-badge-num {
      display: grid;
      place-items: center;
      min-width: 60px;
      height: 54px;
      padding: 0 11px;
      border-radius: 12px;
      background: #FFD600;
      color: #110e09;
      font: 400 40px/1 Anton, Impact, sans-serif;
      letter-spacing: .03em;
    }
    .np-badge.alert .np-badge-num {
      background: #ff2e24;
      color: #ffffff;
    }
    .np-badge-txt {
      font: 400 32px/1 Anton, Impact, sans-serif;
      letter-spacing: .04em;
      color: #fff8ec;
      text-transform: uppercase;
      white-space: nowrap;
    }

    /* Flash ngắn khi ngoạm dưa hấu RẮC! */
    .np-flash {
      position: absolute;
      inset: 0;
      background: rgba(255, 240, 200, .38);
      opacity: 0;
      pointer-events: none;
    }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    for (const span of caps.querySelectorAll('span span')) {
      if (KEYWORDS.has(norm(span.textContent))) span.classList.add('np-kw');
    }
  }

  const baseGfx = window.DOC_GFX['wt-stickers'];

  function buildCustom(root, item, api) {
    if (item.kind === 'brand') {
      const el = api.el('np-brand', root);
      api.el('np-brand-dot', el);
      const b = document.createElement('b');
      b.innerHTML = 'WILDE <em>TYPEN</em>';
      el.append(b);
      return { item, el };
    }
    if (item.kind === 'factBadge') {
      const el = api.el(`np-badge ${item.alert ? 'alert' : ''}`, root);
      api.el('np-badge-num', el, item.num);
      api.el('np-badge-txt', el, item.label);
      return { item, el };
    }
    if (item.kind === 'flash') {
      const el = api.el('np-flash', root);
      return { item, el };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'brand') return;
    if (f.kind === 'factBadge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      const enter = api.clamp(dt / 0.24);
      api.pop(s.el, enter, { from: 0.72, dy: -26 });
      s.el.style.opacity = api.clamp(dt / 0.10);
      return;
    }
    if (f.kind === 'flash') {
      const dt = t - f.at;
      s.el.style.opacity = (dt >= 0 && dt < 0.18) ? (1 - dt / 0.18) : 0;
      return;
    }
  }

  window.DOC_GFX['nilpferd'] = {
    build(root, params, api, shot) {
      return {
        base: baseGfx.build(root, { fx: params.fx || [], stickers: params.stickers || [] }, api, shot),
        custom: (params.custom || []).map((item) => buildCustom(root, item, api)),
      };
    },
    update(state, t, api, shot) {
      baseGfx.update(state.base, t, api, shot);
      for (const item of state.custom) updateCustom(item, t, api);
      paintCaptionKeywords();
    },
  };
})();
