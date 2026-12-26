/* Đồ họa chuyên biệt cho Wilde Typen Short · Escobars Nilpferde in Kolumbien (9:16).
   - Cố định 100 % vị trí Badge góc trên (căn giữa phía trên, top: 158px, không nhảy vị trí, không tràn mép).
   - Chữ nhấn lớn (wt-pop) đặt gọn tại y=318px (trên Cinema Frame y=632..1220, 0% lặp chữ với Badge & Phụ đề).
   - Bản đồ SVG hoạt ảnh mượt tuyến bay USA -> Kolumbien (khớp 100% v027 tập Long EP02) trên Cinema Frame s03.
   - Dòng Quelle: chỉ hiện cho nguồn CC BY-SA, nền đen bán trong suốt góc dưới trái (bottom: 312px). */
(() => {
  const KEYWORDS = new Set([
    'kolumbien', '160', 'nilpferde', 'mann', '80ern', 'pablo', 'escobar',
    'vier', 'usa', 'privatzoo', '1993', 'schwer', 'feind', 'dürre',
    'paradies', 'los',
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
    .portrait #caps .npa-kw {
      color: #FFD600;
    }

    /* Dòng Quelle cố định góc dưới trái — nền đen bán trong suốt chống chìm trên nền sáng */
    .portrait .src {
      left: 44px;
      right: auto;
      bottom: 312px;
      max-width: 720px;
      padding: 6px 14px;
      border-radius: 9px;
      background: rgba(3, 7, 13, .52);
      border: 1px solid rgba(255, 255, 255, .14);
      box-shadow: 0 4px 14px rgba(0, 0, 0, .55);
      text-align: left;
      font: 700 18px/1.25 'Plus Jakarta Sans', sans-serif;
      color: rgba(255, 255, 255, .88);
      -webkit-text-stroke: 2px rgba(3, 7, 13, .82);
      paint-order: stroke fill;
      text-shadow: 0 2px 6px rgba(0, 0, 0, .98);
    }

    .wt-top {
      height: 500px;
      background: linear-gradient(180deg, rgba(4, 10, 18, .78), rgba(4, 10, 18, .22) 60%, transparent);
    }
    .npa-bot-grad {
      position: absolute;
      inset: auto 0 0;
      height: 600px;
      background: linear-gradient(0deg, rgba(4, 9, 15, .84), rgba(4, 9, 15, .26) 54%, transparent);
      pointer-events: none;
    }

    /* Chữ nhấn lớn Anton căn giữa phía trên Cinema Frame */
    .wt-pop {
      left: 44px;
      right: 44px;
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

    /* Cố định 1 tọa độ duy nhất cho tất cả Badge (top: 158px, căn giữa an toàn) */
    .npa-badge {
      position: absolute;
      top: 158px;
      left: 50%;
      max-width: 900px;
      display: inline-flex;
      align-items: center;
      gap: 16px;
      padding: 15px 34px 15px 24px;
      border-radius: 16px;
      border: 3.5px solid #FFD600;
      background: rgba(5, 11, 20, .92);
      box-shadow: 0 14px 36px rgba(0, 0, 0, .78);
      opacity: 0;
      z-index: 6;
      transform: translateX(-50%);
    }
    .npa-badge-dot {
      width: 15px;
      height: 15px;
      border-radius: 50%;
      background: #FFD600;
      box-shadow: 0 0 12px rgba(255, 214, 0, .95);
      flex: none;
    }
    .npa-badge.accent {
      border-color: #ff4238;
    }
    .npa-badge.accent .npa-badge-dot {
      background: #ff4238;
      box-shadow: 0 0 14px rgba(255, 66, 56, .95);
    }
    .npa-badge .npa-badge-txt {
      font: 800 38px/1 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .08em;
      color: #ffffff;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .npa-badge.accent .npa-badge-txt {
      color: #FFD600;
    }

    /* Khung Bản đồ USA -> Kolumbien khớp đúng vị trí Cinema Frame (1044×588 tại y=632) */
    .npa-map {
      position: absolute;
      left: 18px;
      top: 632px;
      width: 1044px;
      height: 588px;
      border-radius: 12px;
      overflow: hidden;
      background: radial-gradient(ellipse at 50% 45%, #11263b 0%, #071320 78%, #040b14 100%);
      border: 3px solid rgba(255, 214, 0, .72);
      box-shadow: 0 20px 56px rgba(0, 0, 0, .86);
      z-index: 5;
      pointer-events: none;
    }
    .npa-map svg {
      width: 100%;
      height: 100%;
      display: block;
    }
  `;
  document.head.append(style);

  function paintCaptionKeywords() {
    const caps = document.querySelector('#caps');
    if (!caps) return;
    for (const sp of caps.querySelectorAll('span span')) {
      if (KEYWORDS.has(norm(sp.textContent))) sp.classList.add('npa-kw');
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
      return { item, el: api.el('npa-bot-grad', root) };
    }
    if (item.kind === 'badge') {
      const cls = item.accent ? 'npa-badge accent' : 'npa-badge';
      const el = api.el(cls, root);
      api.el('npa-badge-dot', el);
      api.el('npa-badge-txt', el, item.text || 'SÜDAMERIKA');
      return { item, el };
    }
    if (item.kind === 'usaColombiaMap') {
      const el = api.el('npa-map', root);
      const svg = api.svgEl('svg', { viewBox: '0 0 1044 588' }, el);

      // Subtle coordinate grid
      for (let x = 80; x < 1044; x += 96) {
        api.svgEl('line', { x1: x, y1: 0, x2: x, y2: 588, stroke: 'rgba(130,200,255,0.08)', 'stroke-width': 1.5 }, svg);
      }
      for (let y = 70; y < 588; y += 90) {
        api.svgEl('line', { x1: 0, y1: y, x2: 1044, y2: y, stroke: 'rgba(130,200,255,0.08)', 'stroke-width': 1.5 }, svg);
      }

      // Stylized Americas land silhouettes (North America -> Central America -> South America)
      api.svgEl('path', {
        d: 'M 72 28 L 490 22 L 542 86 L 510 158 L 430 202 L 380 238 L 352 222 L 306 244 L 258 214 L 190 226 L 138 170 L 82 118 Z',
        fill: '#1b354d', stroke: '#4c7ba3', 'stroke-width': 2.5,
      }, svg);
      // Central America bridge
      api.svgEl('path', {
        d: 'M 306 244 L 368 278 L 430 318 L 484 352 L 520 356 L 528 338 L 474 322 L 414 274 L 352 222 Z',
        fill: '#1b354d', stroke: '#4c7ba3', 'stroke-width': 2,
      }, svg);
      // South America + Highlighted Colombia
      api.svgEl('path', {
        d: 'M 520 356 L 635 330 L 760 390 L 840 475 L 800 584 L 542 584 L 496 472 L 508 394 Z',
        fill: '#1b354d', stroke: '#4c7ba3', 'stroke-width': 2.5,
      }, svg);
      // Colombia highlighted bright red-orange
      const colShape = api.svgEl('path', {
        d: 'M 520 356 L 612 336 L 642 384 L 614 446 L 548 456 L 514 416 Z',
        fill: 'rgba(255, 66, 56, 0.42)', stroke: '#ff4238', 'stroke-width': 3.5,
      }, svg);

      // Flight arc: USA (290, 146) -> Kolumbien (572, 396)
      const route = api.svgEl('path', {
        d: 'M 290 146 Q 535 162 572 396',
        fill: 'none', stroke: '#FFD600', 'stroke-width': 7, 'stroke-linecap': 'round',
        'stroke-dasharray': '14 10',
      }, svg);
      const routeSolid = api.svgEl('path', {
        d: 'M 290 146 Q 535 162 572 396',
        fill: 'none', stroke: '#FFD600', 'stroke-width': 6, 'stroke-linecap': 'round',
        pathLength: '1', 'stroke-dasharray': '1 1', 'stroke-dashoffset': '1',
      }, svg);

      // Origin pin: USA
      api.svgEl('circle', { cx: 290, cy: 146, r: 15, fill: '#ffffff', stroke: '#050b14', 'stroke-width': 5 }, svg);
      const usaBox = api.svgEl('g', {}, svg);
      api.svgEl('rect', { x: 112, y: 110, width: 152, height: 64, rx: 10, fill: 'rgba(5,11,20,0.92)', stroke: '#ffffff', 'stroke-width': 3 }, usaBox);
      api.svgEl('text', { x: 188, y: 154, 'text-anchor': 'middle', fill: '#ffffff', 'font-family': 'Anton', 'font-size': 42, 'letter-spacing': 2 }, usaBox).textContent = 'USA';

      // Destination pin: KOLUMBIEN
      const destGroup = api.svgEl('g', { opacity: 0 }, svg);
      api.svgEl('circle', { cx: 572, cy: 396, r: 28, fill: 'rgba(255,66,56,0.34)' }, destGroup);
      api.svgEl('circle', { cx: 572, cy: 396, r: 14, fill: '#ff4238', stroke: '#FFD600', 'stroke-width': 4 }, destGroup);
      api.svgEl('rect', { x: 612, y: 356, width: 326, height: 86, rx: 12, fill: 'rgba(5,11,20,0.94)', stroke: '#FFD600', 'stroke-width': 3.5 }, destGroup);
      api.svgEl('text', { x: 775, y: 400, 'text-anchor': 'middle', fill: '#FFD600', 'font-family': 'Anton', 'font-size': 42, 'letter-spacing': 2 }, destGroup).textContent = 'KOLUMBIEN';
      api.svgEl('text', { x: 775, y: 430, 'text-anchor': 'middle', fill: '#ffffff', 'font-family': 'Plus Jakarta Sans', 'font-size': 20, 'font-weight': 800, 'letter-spacing': 1.5 }, destGroup).textContent = '4 NILPFERDE · PRIVATZOO';

      // Top-right label inside map
      api.svgEl('rect', { x: 632, y: 30, width: 374, height: 54, rx: 8, fill: 'rgba(5,11,20,0.88)', stroke: 'rgba(255,214,0,0.55)', 'stroke-width': 2 }, svg);
      api.svgEl('text', { x: 819, y: 65, 'text-anchor': 'middle', fill: '#FFD600', 'font-family': 'Plus Jakarta Sans', 'font-size': 22, 'font-weight': 800, 'letter-spacing': 2 }, svg).textContent = 'IMPORT-ROUTE · 1980ER';

      // Arrowhead marker moving along curve
      const dot = api.svgEl('circle', { cx: 290, cy: 146, r: 12, fill: '#FFD600', stroke: '#050b14', 'stroke-width': 3.5 }, svg);

      return { item, el, route, routeSolid, destGroup, colShape, dot };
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
      const sc = api.lerp(0.88, 1.0, api.ease('out', k));
      s.el.style.opacity = k;
      s.el.style.transform = `translateX(-50%) scale(${sc})`;
      return;
    }

    if (f.kind === 'usaColombiaMap') {
      const dt = Math.max(0, t - f.at);
      const q = api.ease('inOut', api.clamp(dt / 1.15));
      s.routeSolid.setAttribute('stroke-dashoffset', String(1 - q));
      s.route.setAttribute('opacity', String(0.25 + 0.35 * q));
      // Quadratic bezier point along M(290,146) Q(535,162) (572,396)
      const u = 1 - q;
      const px = u * u * 290 + 2 * u * q * 535 + q * q * 572;
      const py = u * u * 146 + 2 * u * q * 162 + q * q * 396;
      s.dot.setAttribute('cx', px.toFixed(1));
      s.dot.setAttribute('cy', py.toFixed(1));
      const destK = api.ease('out', api.clamp((dt - 0.72) / 0.35));
      s.destGroup.setAttribute('opacity', String(destK));
      s.colShape.setAttribute('fill', `rgba(255, 66, 56, ${(0.18 + 0.34 * destK).toFixed(2)})`);
    }
  }

  window.DOC_GFX['nilpferd-panzer-afrikas-short'] = {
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
