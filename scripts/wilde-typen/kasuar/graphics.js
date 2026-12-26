/* Đồ họa chuyên biệt cho Wilde Typen Short · Der Kasuar (Format B · 9:16).
   - 8/10 cảnh chạy nền VIDEO 4K/1080p rừng mưa nhiệt đới thật + Documentary Evidence Card ảnh chụp thật 3K–6K Helmkasuar
     (100% đúng loài Casuarius casuarius, 0% AI) kết hợp SVG Motion Graphics dữ kiện khoa học (12 CM, 50 KM/H, 1,5 M, 23–32 HZ...).
   - Badge cố định 1 vị trí (top: 158px, căn giữa); Chữ nhấn lớn (y=328px, 0% lặp Badge/Phụ đề/Shot liền kề). */
(() => {
  const KEYWORDS = new Set([
    '12', 'cm', 'dolchkrallen', 'kasuar', '50', 'kmh', '15', 'meter',
    'helm', 'grollen', 'brustkorb', 'dinosaurier', 'weibchen', 'weiter',
    'brüten', '9', 'monate', 'kinderdienst', 'gefährlichste', 'vollzeitpapa',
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
    .portrait #caps .active-word, .portrait #caps .ks-kw { color: #FFD600; }
    .portrait .src {
      left: 44px; right: auto; bottom: 312px; max-width: 720px; padding: 6px 14px; border-radius: 9px;
      background: rgba(3, 7, 13, .52); border: 1px solid rgba(255, 255, 255, .14); box-shadow: 0 4px 14px rgba(0, 0, 0, .55);
      text-align: left; font: 700 18px/1.25 'Plus Jakarta Sans', sans-serif; color: rgba(255, 255, 255, .88);
      -webkit-text-stroke: 2px rgba(3, 7, 13, .82); paint-order: stroke fill; text-shadow: 0 2px 6px rgba(0, 0, 0, .98);
    }
    .wt-top { height: 500px; background: linear-gradient(180deg, rgba(4, 10, 18, .78), rgba(4, 10, 18, .22) 60%, transparent); }
    .ks-bot-grad { position: absolute; inset: auto 0 0; height: 600px; background: linear-gradient(0deg, rgba(4, 9, 15, .84), rgba(4, 9, 15, .26) 54%, transparent); pointer-events: none; }
    .wt-pop {
      left: 44px; right: 44px; color: #FFD600; line-height: 0.96; letter-spacing: .02em;
      -webkit-text-stroke: 15px #05080d; paint-order: stroke fill;
      text-shadow: 0 11px 0 #05080d, 0 22px 42px rgba(0, 0, 0, .90);
    }
    .wt-pop .w { color: #ffffff; } .wt-pop .y { color: #FFD600; } .wt-pop span { display: block; }
    .ks-badge {
      position: absolute; top: 158px; left: 50%; max-width: 900px; display: inline-flex; align-items: center; gap: 16px;
      padding: 15px 34px 15px 24px; border-radius: 16px; border: 3.5px solid #FFD600;
      background: rgba(5, 11, 20, .92); box-shadow: 0 14px 36px rgba(0, 0, 0, .78); opacity: 0; z-index: 6; transform: translateX(-50%);
    }
    .ks-badge-dot { width: 15px; height: 15px; border-radius: 50%; background: #FFD600; box-shadow: 0 0 12px rgba(255, 214, 0, .95); flex: none; }
    .ks-badge.accent { border-color: #ff4238; }
    .ks-badge.accent .ks-badge-dot { background: #ff4238; box-shadow: 0 0 14px rgba(255, 66, 56, .95); }
    .ks-badge .ks-badge-txt { font: 800 38px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .08em; color: #ffffff; text-transform: uppercase; white-space: nowrap; }
    .ks-badge.accent .ks-badge-txt { color: #FFD600; }

    /* Documentary Evidence Card đặt gọn trong vùng Cinema Frame (18, 632, 1044x588) để vẫn lộ viền video rừng mưa chuyển động thật */
    .ks-stage { position: absolute; left: 18px; top: 632px; width: 1044px; height: 588px; overflow: hidden; pointer-events: none; z-index: 4; }
    .ks-card {
      position: absolute; left: 50%; top: 50%; width: 830px; height: 486px; border-radius: 18px; overflow: hidden;
      border: 4px solid rgba(255, 214, 0, .92); background: #071018;
      box-shadow: 0 22px 54px rgba(0, 0, 0, .82), 0 0 0 2px rgba(5, 11, 20, .9);
      transform-origin: center center; opacity: 0;
    }
    .ks-card img { width: 100%; height: 100%; object-fit: cover; display: block; transform-origin: center center; }
    .ks-inset {
      position: absolute; right: 24px; top: 22px; width: 220px; height: 220px; border-radius: 16px; overflow: hidden;
      border: 3.5px solid #4fd2ff; box-shadow: 0 14px 36px rgba(0, 0, 0, .86); background: #071018; opacity: 0; z-index: 6;
    }
    .ks-inset img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .ks-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 7; }
    .ks-pill {
      position: absolute; right: 28px; bottom: 24px; padding: 10px 22px; border-radius: 12px;
      background: rgba(5, 11, 20, .90); border: 2.5px solid #FFD600;
      font: 800 26px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .07em; color: #FFD600;
      box-shadow: 0 10px 26px rgba(0, 0, 0, .75); opacity: 0; z-index: 8; white-space: nowrap;
    }
    .ks-pill.cyan { border-color: #4fd2ff; color: #4fd2ff; }
    .ks-pill.red { border-color: #ff4a3d; color: #ffffff; background: rgba(165, 24, 24, .92); }
    .ks-pill.green { border-color: #4ade80; color: #4ade80; }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    for (const sp of caps.querySelectorAll('span span')) {
      if (KEYWORDS.has(norm(sp.textContent))) sp.classList.add('ks-kw');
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
    if (item.kind === 'botGrad') return { item, el: api.el('ks-bot-grad', root) };
    if (item.kind === 'badge') {
      const el = api.el(item.accent ? 'ks-badge accent' : 'ks-badge', root);
      api.el('ks-badge-dot', el);
      api.el('ks-badge-txt', el, item.text || '#1 WAFFEN');
      return { item, el };
    }
    if (item.kind === 'docCard') {
      const stage = api.el('ks-stage', root);
      const card = api.el('ks-card', stage);
      if (item.w) card.style.width = `${item.w}px`;
      if (item.h) card.style.height = `${item.h}px`;
      const img = document.createElement('img');
      img.src = item.src;
      if (item.pos) img.style.objectPosition = item.pos;
      card.append(img);

      let inset = null;
      if (item.insetSrc) {
        inset = api.el('ks-inset', stage);
        const im2 = document.createElement('img');
        im2.src = item.insetSrc;
        if (item.insetPos) im2.style.objectPosition = item.insetPos;
        inset.append(im2);
      }

      let pill = null;
      if (item.pill) {
        pill = api.el(`ks-pill ${item.pillTone || ''}`, stage, item.pill);
        if (item.pillPos === 'top-left') { pill.style.right = 'auto'; pill.style.bottom = 'auto'; pill.style.left = '28px'; pill.style.top = '22px'; }
        if (item.pillPos === 'bottom-left') { pill.style.right = 'auto'; pill.style.left = '28px'; }
      }

      let svg = null;
      let rings = [];
      let bar = null;
      if (item.fxKind === 'bassWaves') {
        svg = api.svgEl('svg', { class: 'ks-svg', viewBox: '0 0 1044 588' }, stage);
        rings = [0, 1, 2].map(() => api.svgEl('circle', {
          cx: 522, cy: 330, r: 45, fill: 'none', stroke: '#4fd2ff', 'stroke-width': 6, opacity: 0,
        }, svg));
      } else if (item.fxKind === 'ruler12' || item.fxKind === 'speed50' || item.fxKind === 'height15' || item.fxKind === 'progress9') {
        svg = api.svgEl('svg', { class: 'ks-svg', viewBox: '0 0 1044 588' }, stage);
        api.svgEl('rect', { x: 28, y: 520, width: 320, height: 42, rx: 10, fill: 'rgba(5,11,20,0.88)', stroke: '#FFD600', 'stroke-width': 2.5 }, svg);
        bar = api.svgEl('rect', { x: 36, y: 528, width: 0, height: 26, rx: 6, fill: item.fxKind === 'progress9' ? '#4ade80' : '#FFD600' }, svg);
        const lbl = item.fxLabel || '';
        const tEl = api.svgEl('text', {
          x: 188, y: 548, 'text-anchor': 'middle', fill: '#05080d',
          'font-family': 'Plus Jakarta Sans', 'font-size': 20, 'font-weight': 800, 'letter-spacing': 1.5,
        }, svg);
        tEl.textContent = lbl;
      }
      return { item, stage, card, img, inset, pill, rings, bar };
    }
    if (item.kind === 'metricPill') {
      const stage = api.el('ks-stage', root);
      const pill = api.el(`ks-pill ${item.pillTone || ''}`, stage, item.text || '');
      if (item.pos === 'top-right') { pill.style.bottom = 'auto'; pill.style.top = '22px'; }
      return { item, stage, pill };
    }
    return { item };
  }

  function updateCustom(s, t, api, shot) {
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
    if (f.kind === 'metricPill') {
      const dt = t - f.at;
      const k = api.clamp(dt / 0.22);
      s.pill.style.opacity = k;
      s.pill.style.transform = `scale(${api.lerp(0.88, 1.0, api.ease('out', k))})`;
      return;
    }
    if (f.kind === 'docCard') {
      const dur = Math.max(0.5, shot.end - shot.start);
      const dt = Math.max(0, t - shot.start);
      const p = api.clamp(dt / dur);
      const enter = api.clamp(dt / 0.22);
      const easeIn = api.ease('out', enter);

      let tx = 0;
      let ty = 0;
      let rot = f.tilt || 0;
      let sc = api.lerp(0.92, 1.0, easeIn);

      if (f.motion === 'sprint') {
        tx = api.lerp(-32, 26, p);
        rot = api.lerp(-1.2, 0.8, p);
      } else if (f.motion === 'jump') {
        ty = api.lerp(24, -18, api.ease('out', p));
        sc = api.lerp(0.95, 1.03, p);
      } else if (f.motion === 'leave') {
        tx = api.lerp(-10, 78, api.ease('inOut', p));
        rot = api.lerp(0, 2.2, p);
      } else if (f.motion === 'bass') {
        const vib = Math.sin(dt * 34) * 3.2 * api.clamp(1 - Math.abs(p - 0.5) * 1.4);
        tx = vib;
        sc = api.lerp(0.96, 1.04, p);
      } else if (f.motion === 'warm') {
        sc = api.lerp(0.96, 1.05, p);
        ty = api.lerp(10, -6, p);
      } else {
        sc = api.lerp(0.96, 1.04, p);
      }

      s.card.style.opacity = easeIn;
      s.card.style.transform = `translate(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      s.img.style.transform = `scale(${api.lerp(1.02, 1.13, p).toFixed(4)})`;

      if (s.inset) {
        const ik = api.clamp((dt - 0.14) / 0.22);
        s.inset.style.opacity = ik;
        s.inset.style.transform = `scale(${api.lerp(0.84, 1.0, api.ease('out', ik))})`;
      }
      if (s.pill) {
        const pk = api.clamp((dt - 0.18) / 0.22);
        s.pill.style.opacity = pk;
        s.pill.style.transform = `translateY(${api.lerp(12, 0, api.ease('out', pk)).toFixed(1)}px)`;
      }
      if (s.bar) {
        const bk = api.clamp(dt / Math.min(1.1, dur * 0.7));
        s.bar.setAttribute('width', (304 * api.ease('out', bk)).toFixed(1));
      }
      if (s.rings.length) {
        s.rings.forEach((ring, i) => {
          const ph = ((dt * 1.25) + i * 0.33) % 1;
          ring.setAttribute('r', (44 + ph * 235).toFixed(1));
          ring.setAttribute('opacity', ((1 - ph) * 0.85).toFixed(3));
          ring.setAttribute('stroke-width', (6 - ph * 4).toFixed(2));
        });
      }
    }
  }

  window.DOC_GFX['kasuar'] = {
    build(root, params, api, shot) {
      ensureCapObserver();
      const base = baseGfx.build(root, params, api, shot);
      const custom = (params.custom || []).map((item) => buildCustom(root, item, api));
      return { base, custom };
    },
    update(state, t, api, shot) {
      baseGfx.update(state.base, t, api, shot);
      for (const s of state.custom) updateCustom(s, t, api, shot);
      paintCaptionKeywords();
    },
  };
})();
