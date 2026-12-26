/* Đồ họa chuyên biệt cho Wilde Typen Short · Orcas vs. Weißer Hai (Port & Starboard · 9:16).
   - Thống nhất 100 % vị trí TẤT CẢ badge góc trên ("SÜDAFRIKA", "SCHOCKSTARRE", "NUR DIE LEBER", "UNTER 2 MIN.")
     về ĐÚNG 1 vị trí cố định (căn giữa phía trên, top: 176px, an toàn tuyệt đối không tràn mép).
   - Thẻ tư liệu Evidence Card (Picture-in-Picture) ảnh thật Port & Starboard vây lưng gập hiện gọn ~2 giây khi nhắc "abgeknickten Rückenflossen".
   - Dòng "Quelle: ..." cố định gọn góc dưới trái, chữ nhỏ bán trong suốt kèm viền + nền mờ nhẹ không bao giờ chìm trên nền sáng. */
(() => {
  const KEYWORDS = new Set([
    'weiße', 'haie', 'hauen', 'südafrika', 'port', 'starboard',
    'abgeknickten', 'rückenflossen', 'rücken', 'schockstarre',
    'chirurgischer', 'griff', 'leber', '2023', 'allein',
    'zwei', 'minuten', 'chef', 'ozean', 'schwarzweiß',
  ]);
  const norm = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    /* Phụ đề an toàn UI Shorts (cách đáy 390px, cách mép trái/phải 56px) */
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
      font: 800 60px/1.18 'Plus Jakarta Sans', sans-serif;
      letter-spacing: -.005em;
      word-spacing: .09em;
      color: #ffffff;
      -webkit-text-stroke: 12px #05080d;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #05080d, 0 18px 34px rgba(0, 0, 0, .92);
    }
    .portrait #caps .active-word,
    .portrait #caps .ops-kw {
      color: #FFD600;
    }

    /* Dòng Quelle cố định 1 vị trí góc dưới trái — nền đen bán trong suốt (opacity ~0.48) + bóng đổ chống chìm trên bọt nước trắng (đặc biệt 0:00–0:01) */
    .portrait .src {
      left: 44px;
      right: auto;
      bottom: 312px;
      max-width: 700px;
      padding: 6px 14px;
      border-radius: 9px;
      background: rgba(3, 7, 13, .50);
      border: 1px solid rgba(255, 255, 255, .14);
      box-shadow: 0 4px 14px rgba(0, 0, 0, .55);
      text-align: left;
      font: 700 18px/1.25 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 255, 255, .88);
      -webkit-text-stroke: 2px rgba(3, 7, 13, .82);
      paint-order: stroke fill;
      text-shadow: 0 2px 6px rgba(0, 0, 0, .98);
    }

    /* Gradient trên & dưới cho chữ và badge nổi bật trên đại dương */
    .wt-top {
      height: 480px;
      background: linear-gradient(180deg, rgba(4, 10, 18, .76), rgba(4, 10, 18, .22) 60%, transparent);
    }
    .ops-bot-grad {
      position: absolute;
      inset: auto 0 0;
      height: 600px;
      background: linear-gradient(0deg, rgba(4, 9, 15, .82), rgba(4, 9, 15, .26) 54%, transparent);
      pointer-events: none;
    }

    /* Chữ nhấn Hook Anton siêu đậm căn giữa an toàn */
    .wt-pop {
      left: 48px;
      right: 48px;
      color: #FFD600;
      line-height: 0.96;
      letter-spacing: .02em;
      -webkit-text-stroke: 15px #05080d;
      paint-order: stroke fill;
      text-shadow: 0 11px 0 #05080d, 0 22px 42px rgba(0, 0, 0, .90);
    }
    .wt-pop .w { color: #ffffff; }
    .wt-pop .y { color: #FFD600; }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 16px; }

    /* THỐNG NHẤT 100 % VỊ TRÍ TẤT CẢ BADGE GÓC TRÊN: cố định căn giữa phía trên (top: 176px, left: 50%), tuyệt đối không tràn mép */
    .ops-badge {
      position: absolute;
      top: 176px;
      left: 50%;
      max-width: 920px;
      display: inline-flex;
      align-items: center;
      gap: 16px;
      padding: 15px 34px 15px 24px;
      border-radius: 16px;
      border: 3.5px solid #FFD600;
      background: rgba(5, 11, 20, .90);
      box-shadow: 0 14px 36px rgba(0, 0, 0, .76);
      opacity: 0;
      z-index: 6;
      transform: translateX(-50%);
    }
    .ops-badge-dot {
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: #FFD600;
      box-shadow: 0 0 12px rgba(255, 214, 0, .95);
      flex: none;
    }
    .ops-badge.accent .ops-badge-dot {
      background: #ff3b28;
      box-shadow: 0 0 14px rgba(255, 59, 40, .95);
    }
    .ops-badge .ops-badge-txt {
      font: 800 38px/1 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .ops-badge.accent .ops-badge-txt {
      color: #FFD600;
    }

    /* Thẻ tư liệu Evidence Card (Picture-in-Picture) đặt gọn phía trên Cinema Frame s04 (y=276..668), KHÔNG che đàn Orca ở y=700..1288 */
    .ops-pip {
      position: absolute;
      left: 50%;
      top: 274px;
      width: 680px;
      padding: 12px;
      border-radius: 20px;
      background: rgba(6, 12, 22, .94);
      border: 3.5px solid rgba(255, 214, 0, .88);
      box-shadow: 0 20px 50px rgba(0, 0, 0, .86);
      opacity: 0;
      z-index: 7;
      pointer-events: none;
      transform: translateX(-50%);
    }
    .ops-pip-img {
      display: block;
      width: 100%;
      height: 326px;
      object-fit: cover;
      object-position: 50% 48%;
      border-radius: 12px;
      filter: contrast(1.08) saturate(1.10);
    }
    .ops-pip-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 10px;
      padding: 2px 4px 0;
    }
    .ops-pip-tag {
      font: 800 22px/1.1 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .06em;
      color: #FFD600;
      text-transform: uppercase;
    }
    .ops-pip-sub {
      font: 700 17px/1.1 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 255, 255, .86);
      letter-spacing: .03em;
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
      if (KEYWORDS.has(w) || (w === 'ab' && prev === 'hauen')) {
        spans[i].classList.add('ops-kw');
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
      return { item, el: api.el('ops-bot-grad', root) };
    }
    if (item.kind === 'opsBadge') {
      const cls = item.accent ? 'ops-badge accent' : 'ops-badge';
      const el = api.el(cls, root);
      api.el('ops-badge-dot', el);
      api.el('ops-badge-txt', el, item.text || 'SÜDAFRIKA');
      return { item, el };
    }
    if (item.kind === 'evidencePip') {
      const el = api.el('ops-pip', root);
      const img = document.createElement('img');
      img.className = 'ops-pip-img';
      img.src = item.src;
      img.alt = item.tag || 'Port & Starboard';
      el.append(img);
      const bar = api.el('ops-pip-bar', el);
      api.el('ops-pip-tag', bar, item.tag || 'PORT & STARBOARD');
      api.el('ops-pip-sub', bar, item.sub || 'ABGEKNICKTE RÜCKENFLOSSEN');
      return { item, el };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'botGrad') return;

    if (f.kind === 'opsBadge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      const k = api.clamp(dt / 0.20);
      const sc = api.lerp(0.88, 1.0, api.ease('out', k));
      s.el.style.opacity = k;
      s.el.style.transform = `translateX(-50%) scale(${sc})`;
      return;
    }

    if (f.kind === 'evidencePip') {
      const dtIn = t - f.at;
      const dtOut = (f.until ?? (f.at + 2.2)) - t;
      if (dtIn < 0 || dtOut < 0) { s.el.style.opacity = 0; return; }
      const kIn = api.clamp(dtIn / 0.22);
      const kOut = api.clamp(dtOut / 0.22);
      const op = Math.min(kIn, kOut);
      const dy = api.lerp(24, 0, api.ease('out', kIn));
      const sc = api.lerp(0.92, 1.0, api.ease('out', kIn));
      s.el.style.opacity = op;
      s.el.style.transform = `translateX(-50%) translateY(${dy}px) scale(${sc})`;
      return;
    }
  }

  window.DOC_GFX['orca-port-starboard'] = {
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
