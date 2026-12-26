/* Đồ họa chuyên biệt cho Wilde Typen · Das Erdmännchen (Format B · ~23.5s).
   - Logo WILDE TYPEN cố định góc trên trái; toàn bộ 5 Badge (#1 WACHSAM · #2 SPÄHER · #3 TRAINING · #4 HIERARCHIE · #5 PLATZ EINS) cố định 1 tọa độ duy nhất góc trên phải (top: 130px; right: 44px), gọn trong vùng an toàn mép phải.
   - Phụ đề Plus Jakarta Sans 800 ở dải dưới an toàn (bottom: 405px), highlight vàng #FFD600 các từ khóa đắt giá. */
(() => {
  const KEYWORDS = new Set([
    'niedlich', 'knallharter', 'profi', 'trupp', 'profitrupp',
    'erdmännchen', 'schmiere', 'warnrufen', 'adler', 'schlangen',
    'skorpiongift', 'nachwuchs', 'entschärfte', 'bewaffnete', 'beute',
    'strenges', 'alpha', 'paar', 'alphapaar', 'widersetzt', 'sofort', 'raus',
    'knopfaugen', 'sonnenbad', 'spitzenreiter', 'eiskalten', 'machtkämpfen', 'clan',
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
      word-spacing: .09em;
      color: #ffffff;
      -webkit-text-stroke: 12px #07080a;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #07080a, 0 18px 34px rgba(0, 0, 0, .94);
    }
    .portrait #caps .active-word,
    .portrait #caps .em-kw {
      color: #FFD600;
    }

    .wt-top {
      height: 500px;
      background: linear-gradient(180deg, rgba(10, 8, 5, .74), rgba(10, 8, 5, .20) 64%, transparent);
    }
    .em-bot-grad {
      position: absolute;
      inset: auto 0 0;
      height: 560px;
      background: linear-gradient(0deg, rgba(8, 6, 4, .78), rgba(8, 6, 4, .22) 56%, transparent);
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

    .em-brand {
      position: absolute;
      top: 132px;
      left: 40px;
      display: flex;
      align-items: center;
      gap: 11px;
      padding: 10px 20px 10px 14px;
      border-radius: 999px;
      border: 3px solid rgba(255, 214, 0, .82);
      background: rgba(14, 11, 8, .86);
      box-shadow: 0 10px 26px rgba(0, 0, 0, .64);
      pointer-events: none;
      z-index: 6;
    }
    .em-brand-dot {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, #fff3a1, #FFD600 55%, #d68d00);
      box-shadow: 0 0 12px rgba(255, 214, 0, .65);
      flex: none;
    }
    .em-brand b {
      font: 400 31px/1 Anton, Impact, sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
    }
    .em-brand b em {
      font-style: normal;
      color: #FFD600;
    }

    .em-badge {
      position: absolute;
      top: 130px;
      right: 44px;
      max-width: 540px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 13px 24px 13px 18px;
      border-radius: 18px;
      background: rgba(16, 12, 8, .88);
      border: 3px solid rgba(255, 214, 0, .74);
      box-shadow: 0 12px 32px rgba(0, 0, 0, .72);
      opacity: 0;
      z-index: 6;
    }
    .em-badge.warn {
      border-color: rgba(255, 72, 60, .86);
      background: rgba(28, 10, 10, .90);
    }
    .em-badge-bar {
      width: 10px;
      height: 36px;
      border-radius: 6px;
      background: #FFD600;
      flex: none;
    }
    .em-badge.warn .em-badge-bar {
      background: #ff483c;
    }
    .em-badge-txt {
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
      if (KEYWORDS.has(norm(span.textContent))) span.classList.add('em-kw');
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
    if (item.kind === 'botGrad') return { item, el: api.el('em-bot-grad', root) };
    if (item.kind === 'brand') {
      const el = api.el('em-brand', root);
      api.el('em-brand-dot', el);
      const b = document.createElement('b');
      b.innerHTML = 'WILDE <em>TYPEN</em>';
      el.append(b);
      return { item, el };
    }
    if (item.kind === 'badge') {
      const el = api.el(`em-badge ${item.warn ? 'warn' : ''}`, root);
      api.el('em-badge-bar', el);
      api.el('em-badge-txt', el, item.text);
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

  window.DOC_GFX['erdmaennchen'] = {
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
