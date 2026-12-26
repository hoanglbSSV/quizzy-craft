/* Đồ họa chuyên biệt cho Wilde Typen · Der Panda (5 Momente / Fehler der Evolution · 9:16 Loop).
   - Logo WILDE TYPEN góc trên trái cố định; 5 badge (#1 KEIN SCHMERZ .. #5 VOLL-SERVICE) cố định 1 tọa độ duy nhất góc trên phải (top: 130px; right: 44px), gọn trong vùng an toàn mép phải.
   - Bố cục 3 vùng tách biệt trên Cinema Frame (0 % che chủ thể).
   - Phụ đề Plus Jakarta Sans 800 ở dải dưới an toàn (bottom: 405px), tự động tô vàng #FFD600 từ khóa đắt giá. */
(() => {
  const KEYWORDS = new Set([
    'panda', 'baum', 'nichts', 'passiert', 'raubtiers', 'zwölf', 'stunden', 'bambus',
    'zwillinge', 'nur', 'eins', 'kampf', 'hügel', 'nasser', 'sack',
    'null', 'instinkt', 'eile', 'trotzdem', 'schützen', 'uhr',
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
      font: 800 62px/1.18 'Plus Jakarta Sans', sans-serif;
      letter-spacing: -.005em;
      word-spacing: .10em;
      color: #ffffff;
      -webkit-text-stroke: 12px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #07080a, 0 18px 34px rgba(0, 0, 0, .94);
    }
    .portrait #caps .active-word,
    .portrait #caps .pd-kw {
      color: #FFD600;
    }

    .wt-top {
      height: 500px;
      background: linear-gradient(180deg, rgba(8, 7, 6, .72), rgba(8, 7, 6, .20) 64%, transparent);
    }
    .pd-bot-grad {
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

    /* Logo kênh WILDE TYPEN góc trên trái cố định */
    .pd-brand {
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
    .pd-brand-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff3a1, #FFD600 55%, #d68d00);
      box-shadow: 0 0 12px rgba(255, 214, 0, .65);
      flex: none;
    }
    .pd-brand b {
      font: 400 31px/1 Anton, Impact, sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
    }
    .pd-brand b em {
      font-style: normal;
      color: #FFD600;
    }

    /* 5 Badge cố định 1 tọa độ duy nhất góc trên phải (căn phải an toàn không bao giờ tràn mép) */
    .pd-badge {
      position: absolute;
      top: 130px;
      right: 44px;
      max-width: 560px;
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
    .pd-badge-num {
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
    .pd-badge.alert .pd-badge-num {
      background: #ff2e24;
      color: #ffffff;
    }
    .pd-badge-txt {
      font: 400 32px/1 Anton, Impact, sans-serif;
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
      if (KEYWORDS.has(norm(span.textContent))) span.classList.add('pd-kw');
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
    if (item.kind === 'botGrad') return { item, el: api.el('pd-bot-grad', root) };
    if (item.kind === 'brand') {
      const el = api.el('pd-brand', root);
      api.el('pd-brand-dot', el);
      const b = document.createElement('b');
      b.innerHTML = 'WILDE <em>TYPEN</em>';
      el.append(b);
      return { item, el };
    }
    if (item.kind === 'factBadge') {
      const el = api.el(`pd-badge ${item.alert ? 'alert' : ''}`, root);
      api.el('pd-badge-num', el, item.num);
      api.el('pd-badge-txt', el, item.label);
      return { item, el };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'factBadge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      api.pop(s.el, api.clamp(dt / 0.22), { from: 0.74, dy: -22 });
      s.el.style.opacity = api.clamp(dt / 0.08);
    }
  }

  window.DOC_GFX['panda'] = {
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
