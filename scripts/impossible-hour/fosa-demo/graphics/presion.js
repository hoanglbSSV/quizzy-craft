/* presion (riêng tập Fosa) – v10: "Cada diez metros… una atmósfera más… más de mil veces… una tonelada sobre cada centímetro cuadrado… la uña de tu dedo meñique."
   params: start, fondo, mil, ton, cm, una  (mốc "@từ") */
(function () {
  DOC_GFX['presion'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 96, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      // --- pha A/B: cột nước + cầu lặn + lớp 10 m ---
      S.colG = A.svgEl('g', {}, svg);
      S.X = 520; S.YS = 290; S.K = 15.5;            // mặt nước y=290, 15.5 px/m (40 m ≈ 620 px)
      S.inner = A.svgEl('g', {}, S.colG);
      A.svgEl('rect', { x: S.X - 260, y: S.YS, width: 520, height: 11000 * S.K, fill: 'rgba(27,79,110,.35)' }, S.inner);
      S.slabs = [];
      for (let i = 1; i <= 4; i++) {
        const y = S.YS + i * 10 * S.K;
        const g = A.svgEl('g', {}, S.inner);
        A.svgEl('line', { x1: S.X - 260, x2: S.X + 260, y1: y, y2: y, stroke: 'rgba(232,236,239,.35)', 'stroke-width': 2, 'stroke-dasharray': '8 8' }, g);
        const t1 = A.svgEl('text', { x: S.X - 280, y: y + 10, fill: 'rgba(232,236,239,.7)', 'font-size': 30, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'end' }, g); t1.textContent = `${i * 10} m`;
        const t2 = A.svgEl('text', { x: S.X + 280, y: y + 12, fill: A.pal.warn, 'font-size': 38, 'font-family': A.titleFont, 'font-weight': 700 }, g); t2.textContent = '+1 atm';
        S.slabs.push({ g, t2, d: i * 10 });
      }
      A.svgEl('line', { x1: S.X - 300, x2: S.X + 300, y1: S.YS, y2: S.YS, stroke: 'rgba(232,236,239,.8)', 'stroke-width': 3 }, S.colG);
      const t0 = A.svgEl('text', { x: S.X - 280, y: S.YS + 10, fill: 'rgba(232,236,239,.7)', 'font-size': 30, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'end' }, S.colG); t0.textContent = '0 m';
      S.ball = A.svgEl('g', {}, S.colG);
      A.svgEl('circle', { r: 34, fill: '#c9d3da', stroke: '#fff', 'stroke-width': 4 }, S.ball);
      A.svgEl('circle', { r: 11, cx: 9, cy: -6, fill: '#1b3a4f' }, S.ball);
      // bộ đếm atm bên phải
      S.box = A.el('', root); S.box.style.cssText = 'position:absolute;left:1020px;top:50%;transform:translateY(-50%);width:820px';
      S.num = A.el('', S.box); S.num.style.cssText = `font:700 230px/0.9 ${A.titleFont};color:${A.pal.ink};white-space:nowrap;font-variant-numeric:tabular-nums;text-shadow:0 8px 40px rgba(0,0,0,.6)`;
      S.cap = A.el('', S.box, 'presión sobre ti'); S.cap.style.cssText = `margin-top:16px;font:500 42px/1.2 ${A.bodyFont};color:${A.pal.muted}`;
      // --- pha C/D: 1 tấn trên 1 cm² ---
      S.tg = A.svgEl('g', {}, svg);
      const CX = 960, BY = 760;
      A.svgEl('rect', { x: 360, y: BY, width: 1200, height: 140, fill: 'rgba(214,180,160,.18)' }, S.tg);
      A.svgEl('line', { x1: 360, x2: 1560, y1: BY, y2: BY, stroke: 'rgba(232,236,239,.5)', 'stroke-width': 3 }, S.tg);
      S.sq = A.svgEl('rect', { x: CX - 60, y: BY - 2, width: 120, height: 24, fill: A.pal.accent }, S.tg);
      S.sqL = A.svgEl('text', { x: CX, y: BY + 80, fill: A.pal.ink, 'font-size': 44, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, S.tg); S.sqL.textContent = '1 cm²';
      S.wt = A.svgEl('g', {}, S.tg);
      A.svgEl('path', { d: `M ${CX - 160} ${BY - 300} L ${CX + 160} ${BY - 300} L ${CX + 200} ${BY - 24} L ${CX - 200} ${BY - 24} Z`, fill: '#5a6672', stroke: '#9aa7b2', 'stroke-width': 4 }, S.wt);
      A.svgEl('rect', { x: CX - 70, y: BY - 360, width: 140, height: 70, rx: 30, fill: 'none', stroke: '#9aa7b2', 'stroke-width': 14 }, S.wt);
      const wl = A.svgEl('text', { x: CX, y: BY - 140, fill: '#fff', 'font-size': 92, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, S.wt); wl.textContent = '1 t';
      A.svgEl('rect', { x: CX - 20, y: BY - 24, width: 40, height: 24, fill: '#5a6672' }, S.wt);   // chân tì đúng lên 1 cm²
      S.nail = A.svgEl('path', { d: `M ${CX - 70} ${BY + 4} V ${BY - 70} Q ${CX} ${BY - 150} ${CX + 70} ${BY - 70} V ${BY + 4}`, fill: 'rgba(255,220,200,.10)', stroke: A.pal.warn, 'stroke-width': 6, pathLength: 1, 'stroke-dasharray': '1 1' }, S.tg);
      S.nailL = A.svgEl('text', { x: CX + 120, y: BY - 110, fill: A.pal.warn, 'font-size': 46, 'font-family': A.titleFont, 'font-weight': 700 }, S.tg); S.nailL.textContent = '≈ LA UÑA DEL MEÑIQUE';
      return S;
    },
    update(S, t, A) {
      const p = S.p;
      // pha A: 0 → 40 m, mỗi 10 m +1 atm
      const qa = A.ease('inOut', (t - p.start) / Math.max(1, p.fondo - p.start - 0.3));
      let depth = 40 * qa;
      // pha B: thu nhỏ ra toàn rãnh, số chạy tới > 1.000
      const qb = A.ease('inOut', (t - p.fondo) / Math.max(0.5, p.mil - p.fondo + 0.6));
      const zoom = A.lerp(1, 0.055, qb);
      depth = A.lerp(depth, 10935, qb);
      S.inner.setAttribute('transform', `translate(${S.X} ${S.YS}) scale(1 ${zoom}) translate(${-S.X} ${-S.YS})`);
      const by = S.YS + depth * S.K * zoom;
      S.ball.setAttribute('transform', `translate(${S.X} ${Math.min(by, 990)})`);
      for (const s of S.slabs) { const on = depth >= s.d ? A.clamp((depth - s.d) / 2) : 0; s.t2.style.opacity = on * (1 - qb); s.g.style.opacity = 1 - qb * 0.7; }
      const atm = 1 + Math.floor(depth / 10);
      const big = qb > 0.98 && t >= p.mil;
      S.num.textContent = big ? '> 1.000×' : `${A.fmtNum(atm)} atm`;
      S.cap.textContent = big ? 'la presión que sientes ahora' : 'presión sobre ti';
      S.num.style.color = big ? A.pal.accent : A.pal.ink;
      // chuyển sang pha C
      const qc = A.ease('inOut', (t - p.ton + 0.3) / 0.6);
      S.colG.style.opacity = 1 - qc; S.box.style.opacity = 1 - qc;
      S.tg.style.opacity = qc;
      // khối 1 tấn rơi xuống chạm đúng lúc nói "centímetro"
      const drop = A.clamp((t - p.ton) / Math.max(0.4, p.cm - p.ton));
      const yOff = -620 * (1 - drop * drop);
      const land = t - p.cm, bounce = land > 0 && land < 0.5 ? Math.sin(land * 30) * 10 * (1 - land / 0.5) : 0;
      S.wt.setAttribute('transform', `translate(0 ${yOff + bounce})`);
      S.sq.setAttribute('fill', land > 0 ? A.pal.accent : 'rgba(224,24,24,.55)');
      S.sqL.style.opacity = A.clamp((t - p.cm) / 0.3);
      // pha D: móng tay
      const qd = t - p.una;
      A.drawOn(S.nail, qd / 0.8); S.nail.style.opacity = qd > 0 ? 1 : 0;
      S.nailL.style.opacity = A.clamp((qd - 0.4) / 0.4);
      S.wt.style.opacity = 1 - 0.6 * A.clamp(qd / 0.5);
    },
  };
})();
