/* Đồ họa chuyên biệt cho Wilde Typen Short · Der Biber (9:16).
   - Badge cố định 1 vị trí (top: 158px, căn giữa).
   - Chữ nhấn lớn (y=328px, 0% lặp Badge/Phụ đề).
   - Hiệu ứng sóng âm mảnh SVG (soundWaves) trên ảnh/video loa thật đặt ngoài trời (100% ảnh/video thật, 0% AI). */
(() => {
  const KEYWORDS = new Set([
    'geräusch', 'eisenhaltigen', 'zähnen', 'biber', '850', 'meter', 'dämme',
    'reflex', 'lautsprecher', 'wasserplätschern', 'äste', 'schlamm', 'box',
    'komplett', 'fluss', 'see', 'wasser', 'ruhe',
  ]);
  const norm = (s) => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    .portrait #caps { inset: auto 56px 390px; text-align: center; }
    .portrait #caps > span {
      display: inline-block; max-width: 968px; padding: 0; border-radius: 0; background: none;
      font: 800 60px/1.18 'Plus Jakarta Sans', sans-serif; letter-spacing: -.005em; word-spacing: .09em;
      color: #ffffff; -webkit-text-stroke: 12px #05080d; paint-order: stroke fill;
      text-shadow: 0 8px 0 #05080d, 0 18px 34px rgba(0, 0, 0, .92);
    }
    .portrait #caps .active-word, .portrait #caps .bb-kw { color: #FFD600; }
    .portrait .src {
      left: 44px; right: auto; bottom: 312px; max-width: 720px; padding: 6px 14px; border-radius: 9px;
      background: rgba(3, 7, 13, .52); border: 1px solid rgba(255, 255, 255, .14); box-shadow: 0 4px 14px rgba(0, 0, 0, .55);
      text-align: left; font: 700 18px/1.25 'Plus Jakarta Sans', sans-serif; color: rgba(255, 255, 255, .88);
      -webkit-text-stroke: 2px rgba(3, 7, 13, .82); paint-order: stroke fill; text-shadow: 0 2px 6px rgba(0, 0, 0, .98);
    }
    .wt-top { height: 500px; background: linear-gradient(180deg, rgba(4, 10, 18, .78), rgba(4, 10, 18, .22) 60%, transparent); }
    .bb-bot-grad { position: absolute; inset: auto 0 0; height: 600px; background: linear-gradient(0deg, rgba(4, 9, 15, .84), rgba(4, 9, 15, .26) 54%, transparent); pointer-events: none; }
    .wt-pop {
      left: 44px; right: 44px; color: #FFD600; line-height: 0.96; letter-spacing: .02em;
      -webkit-text-stroke: 15px #05080d; paint-order: stroke fill;
      text-shadow: 0 11px 0 #05080d, 0 22px 42px rgba(0, 0, 0, .90);
    }
    .wt-pop .w { color: #ffffff; } .wt-pop .y { color: #FFD600; } .wt-pop span { display: block; }
    .bb-badge {
      position: absolute; top: 158px; left: 50%; max-width: 900px; display: inline-flex; align-items: center; gap: 16px;
      padding: 15px 34px 15px 24px; border-radius: 16px; border: 3.5px solid #FFD600;
      background: rgba(5, 11, 20, .92); box-shadow: 0 14px 36px rgba(0, 0, 0, .78); opacity: 0; z-index: 6; transform: translateX(-50%);
    }
    .bb-badge-dot { width: 15px; height: 15px; border-radius: 50%; background: #FFD600; box-shadow: 0 0 12px rgba(255, 214, 0, .95); flex: none; }
    .bb-badge.accent { border-color: #ff4238; }
    .bb-badge.accent .bb-badge-dot { background: #ff4238; box-shadow: 0 0 14px rgba(255, 66, 56, .95); }
    .bb-badge .bb-badge-txt { font: 800 38px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .08em; color: #ffffff; text-transform: uppercase; white-space: nowrap; }
    .bb-badge.accent .bb-badge-txt { color: #FFD600; }
    .bb-waves { position: absolute; left: 18px; top: 632px; width: 1044px; height: 588px; pointer-events: none; z-index: 5; }
    .bb-waves svg { width: 100%; height: 100%; display: block; }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    for (const sp of caps.querySelectorAll('span span')) {
      if (KEYWORDS.has(norm(sp.textContent))) sp.classList.add('bb-kw');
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
    if (item.kind === 'botGrad') return { item, el: api.el('bb-bot-grad', root) };
    if (item.kind === 'badge') {
      const el = api.el(item.accent ? 'bb-badge accent' : 'bb-badge', root);
      api.el('bb-badge-dot', el);
      api.el('bb-badge-txt', el, item.text || 'DER BIBER');
      return { item, el };
    }
    if (item.kind === 'soundWaves') {
      const el = api.el('bb-waves', root);
      const svg = api.svgEl('svg', { viewBox: '0 0 1044 588' }, el);
      const rings = [0, 1, 2].map(() => api.svgEl('circle', {
        cx: 522, cy: 405, r: 40, fill: 'none', stroke: '#4fd2ff', 'stroke-width': 5, opacity: 0,
      }, svg));
      // Subtle top-right pill inside frame: AUDIO: WASSERPLÄTSCHERN
      api.svgEl('rect', { x: 564, y: 24, width: 452, height: 52, rx: 10, fill: 'rgba(5,11,20,0.86)', stroke: '#4fd2ff', 'stroke-width': 2.5 }, svg);
      api.svgEl('text', { x: 790, y: 58, 'text-anchor': 'middle', fill: '#4fd2ff', 'font-family': 'Plus Jakarta Sans', 'font-size': 22, 'font-weight': 800, 'letter-spacing': 2 }, svg).textContent = '🔊 AUDIO: WASSERPLÄTSCHERN';
      return { item, el, rings };
    }
    return { item };
  }

  function updateCustom(s, t, api) {
    const f = s.item;
    if (f.kind === 'botGrad') return;
    if (f.kind === 'badge') {
      const dt = t - f.at;
      if (dt < 0) { s.el.style.opacity = 0; return; }
      const k = api.clamp(dt / 0.18);
      s.el.style.opacity = k;
      s.el.style.transform = `translateX(-50%) scale(${api.lerp(0.88, 1.0, api.ease('out', k))})`;
      return;
    }
    if (f.kind === 'soundWaves') {
      const dt = Math.max(0, t - f.at);
      s.rings.forEach((ring, i) => {
        const ph = ((dt * 1.15) + i * 0.33) % 1;
        ring.setAttribute('r', (46 + ph * 220).toFixed(1));
        ring.setAttribute('opacity', ((1 - ph) * 0.85).toFixed(3));
        ring.setAttribute('stroke-width', (5.5 - ph * 3.5).toFixed(2));
      });
    }
  }

  window.DOC_GFX['biber'] = {
    build(root, params, api, shot) {
      ensureCapObserver();
      const base = baseGfx.build(root, params, api, shot);
      const custom = (params.custom || []).map((item) => buildCustom(root, item, api));
      return { base, custom };
    },
    update(state, t, api, shot) {
      baseGfx.update(state.base, t, api, shot);
      for (const s of state.custom) updateCustom(s, t, api);
      paintCaptionKeywords();
    },
  };
})();
