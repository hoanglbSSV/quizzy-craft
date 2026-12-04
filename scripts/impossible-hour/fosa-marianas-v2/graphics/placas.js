/* placas (riêng tập Fosa) – chương 2.
   mode "puzzle" (v13): mảng vỏ Trái Đất như mảnh ghép, trôi chậm, mũi tên chuyển động hiện dần.   params: t0, arrows
   mode "subduccion" (v14): mặt cắt – mảng Thái Bình Dương (cũ, nặng) húc vào mảng Mariana rồi chìm xuống; rãnh mở ra như vết thương.
     params: pac, mar, hit, sink, sub, wound  (mốc "@từ") */
(function () {
  const PL = [[[160, 200], [700, 150], [520, 480], [130, 500]], [[700, 150], [1250, 220], [980, 520], [520, 480]], [[1250, 220], [1760, 170], [1780, 560], [1400, 540], [980, 520]],
    [[130, 500], [520, 480], [560, 880], [140, 820]], [[520, 480], [980, 520], [1100, 930], [560, 880]], [[980, 520], [1400, 540], [1780, 560], [1700, 900], [1100, 930]]];
  const COL = ['#1f4a66', '#2a5a73', '#173c55', '#25536b', '#1b455f', '#2e5f78'];
  const DIR = [[-0.6, -0.3], [0.2, -0.7], [0.7, -0.2], [-0.7, 0.4], [0.1, 0.8], [0.8, 0.5]];
  const slab = (q, A) => {                       // đường tâm mảng cong dần xuống, trả về polygon
    const th = 0.62 * q, top = [], bot = []; let x = 0, y = 640, a = 0;
    for (let s = 0; s <= 2400; s += 24) {
      a = s < 900 ? 0 : th * Math.min(1, (s - 900) / 500);
      top.push([x + Math.sin(a) * 42, y - Math.cos(a) * 42]); bot.push([x - Math.sin(a) * 42, y + Math.cos(a) * 42]);
      x += Math.cos(a) * 24; y += Math.sin(a) * 24;
    }
    return top.concat(bot.reverse()).map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  };
  DOC_GFX['placas'] = {
    build(root, p, A) {
      const S = { p, mode: p.mode || 'puzzle' };
      A.grid(root, { step: 96, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      const defs = A.svgEl('defs', {}, svg), lg = A.svgEl('linearGradient', { id: 'pl-w', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      A.svgEl('stop', { offset: 0, 'stop-color': '#1b4f6e', 'stop-opacity': 0.55 }, lg); A.svgEl('stop', { offset: 1, 'stop-color': '#04080d', 'stop-opacity': 0.9 }, lg);
      const T = (x, y, s, o = {}) => { const e = A.svgEl('text', { x, y, fill: o.fill || A.pal.ink, 'font-size': o.size || 40, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': o.anchor || 'middle', 'letter-spacing': 2 }, svg); e.textContent = s; return e; };
      if (S.mode === 'puzzle') {
        S.pl = PL.map((p0, i) => {
          const pts = p0.map((q) => [q[0], q[1] + 60]);
          const g = A.svgEl('g', {}, svg);
          A.svgEl('polygon', { points: pts.map((q) => q.join(',')).join(' '), fill: COL[i], stroke: 'rgba(232,236,239,.55)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
          const cx = pts.reduce((n, q) => n + q[0], 0) / pts.length, cy = pts.reduce((n, q) => n + q[1], 0) / pts.length;
          const ar = A.svgEl('path', { d: 'M -60 0 L 60 0 M 36 -24 L 62 0 L 36 24', fill: 'none', stroke: A.pal.warn, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
          return { g, cx, cy, ar, d: DIR[i] };
        });
        return S;
      }
      S.water = A.svgEl('rect', { x: 0, y: 300, width: 1920, height: 780, fill: 'url(#pl-w)' }, svg);
      S.mant = A.svgEl('rect', { x: 0, y: 900, width: 1920, height: 180, fill: 'rgba(120,40,20,.35)' }, svg);
      S.slab = A.svgEl('polygon', { fill: '#5d7f92', stroke: '#b8cbd6', 'stroke-width': 3 }, svg);
      S.mar = A.svgEl('polygon', { points: '1010,430 1920,430 1920,700 1090,700', fill: '#3a5568', stroke: '#9db3c2', 'stroke-width': 3 }, svg);
      S.glow = A.svgEl('circle', { cx: 1010, cy: 560, r: 70, fill: 'rgba(224,24,24,.0)', stroke: A.pal.accent, 'stroke-width': 6 }, svg);
      S.arr = A.svgEl('path', { d: 'M 0 0 L 120 0 M 90 -26 L 122 0 L 90 26', fill: 'none', stroke: A.pal.warn, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(230 540)' }, svg);
      S.lP = T(480, 820, 'PLACA DEL PACÍFICO'); S.lP2 = T(480, 868, 'vieja y pesada', { size: 30, fill: A.pal.muted });
      S.lM = T(1500, 380, 'PLACA DE LAS MARIANAS');
      S.lS = T(1330, 900, 'SUBDUCCIÓN', { size: 80, fill: A.pal.warn }); S.lW = T(1010, 760, 'LA HERIDA', { size: 54, fill: A.pal.accent });
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      if (S.mode === 'puzzle') {
        const t0 = p.t0 ?? shot.start, ar = p.arrows ?? t0 + 1.6;
        S.pl.forEach((o, i) => {
          const u = t - t0, q = A.back(A.clamp((u - i * 0.12) / 0.5)), dr = Math.max(0, u) * 7;
          o.g.setAttribute('transform', `translate(${o.d[0] * dr} ${o.d[1] * dr}) translate(${o.cx} ${o.cy}) scale(${A.lerp(0.9, 1, q)}) translate(${-o.cx} ${-o.cy})`);
          o.g.style.opacity = A.clamp(q * 3);
          o.ar.setAttribute('transform', `translate(${o.cx} ${o.cy}) rotate(${Math.atan2(o.d[1], o.d[0]) * 57.3}) scale(${A.clamp((t - ar - i * 0.1) / 0.4)})`);
        });
        return;
      }
      const q = A.ease('inOut', (t - p.hit) / Math.max(1, p.sink - p.hit + 1.5));
      S.slab.setAttribute('points', slab(q, A));
      S.arr.style.opacity = A.clamp((t - p.hit) / 0.4) * (1 - q);
      S.arr.setAttribute('transform', `translate(${230 + q * 80} 540)`);
      const pop = (el, at, d = 0.4) => { el.style.opacity = A.clamp((t - at) / d); };
      pop(S.lP, p.pac); pop(S.lP2, p.pac + 0.3); pop(S.lM, p.mar); pop(S.lS, p.sub); S.lS.style.transform = `scale(${A.lerp(1.3, 1, A.ease('out', (t - p.sub) / 0.3))})`; S.lS.style.transformOrigin = '1330px 900px';
      const w = A.clamp((t - p.wound) / 0.5);
      S.glow.setAttribute('stroke-opacity', w * (0.6 + 0.4 * Math.sin(t * 6))); S.glow.setAttribute('r', 70 + 10 * Math.sin(t * 6)); S.lW.style.opacity = w;
      S.mant.style.opacity = A.clamp((t - p.sub) / 1.0);
    },
  };
})();
