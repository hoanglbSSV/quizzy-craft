/* vaso (riêng tập Fosa) – v11 phần đầu: "un vaso de espuma… vuelve del tamaño de un dedal. Cualquier cosa con aire dentro queda aplastada."
   params: cup, down, small, air, crush (mốc "@từ") */
(function () {
  const cupPath = (cx, by, h) => { const tw = h * 0.78, bw = h * 0.52; return `M ${cx - tw / 2} ${by - h} L ${cx + tw / 2} ${by - h} L ${cx + bw / 2} ${by} L ${cx - bw / 2} ${by} Z`; };
  DOC_GFX['vaso'] = {
    build(root, p, A) {
      const S = { p, CX: 640, BY: 820, H: 470 };
      A.grid(root, { step: 96, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      A.svgEl('line', { x1: 220, x2: 1060, y1: S.BY, y2: S.BY, stroke: 'rgba(232,236,239,.4)', 'stroke-width': 3 }, svg);
      S.ghost = A.svgEl('path', { d: cupPath(S.CX, S.BY, S.H), fill: 'none', stroke: 'rgba(232,236,239,.45)', 'stroke-width': 4, 'stroke-dasharray': '14 12' }, svg);
      S.cup = A.svgEl('path', { fill: '#eef1f3', stroke: '#fff', 'stroke-width': 4 }, svg);
      S.rim = A.svgEl('path', { fill: 'none', stroke: '#c3ccd3', 'stroke-width': 10 }, svg);
      S.cupL = A.svgEl('text', { x: S.CX, y: S.BY + 70, fill: A.pal.ink, 'font-size': 44, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, svg); S.cupL.textContent = 'VASO DE ESPUMA';
      S.smallL = A.svgEl('text', { x: S.CX + 140, y: S.BY - 60, fill: A.pal.warn, 'font-size': 52, 'font-family': A.titleFont, 'font-weight': 700 }, svg); S.smallL.textContent = '≈ UN DEDAL';
      // mũi tên áp lực ép vào cốc
      S.arrows = [];
      for (let i = 0; i < 8; i++) {
        const side = i < 4 ? -1 : 1, y = S.BY - 80 - (i % 4) * 100;
        const g = A.svgEl('g', {}, svg);
        A.svgEl('path', { d: 'M -70 0 L -18 0 M -30 -14 L -14 0 L -30 14', fill: 'none', stroke: A.pal.accent, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        S.arrows.push({ g, side, y });
      }
      // bong bóng khí (bên phải)
      S.bub = [];
      for (let i = 0; i < 5; i++) {
        const g = A.svgEl('g', {}, svg), x = 1260 + i * 120, y = 540 + (i % 2) * 70;
        A.svgEl('circle', { r: 44 - (i % 3) * 6, fill: 'rgba(160,210,240,.14)', stroke: '#bfe3f7', 'stroke-width': 4 }, g);
        A.svgEl('circle', { r: 9, cx: -14, cy: -14, fill: 'rgba(255,255,255,.65)' }, g);
        S.bub.push({ g, x, y });
      }
      S.airL = A.svgEl('text', { x: 1500, y: 720, fill: A.pal.ink, 'font-size': 46, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, svg); S.airL.textContent = 'AIRE DENTRO';
      S.crL = A.svgEl('text', { x: 1500, y: 780, fill: A.pal.accent, 'font-size': 56, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, svg); S.crL.textContent = 'APLASTADO';
      return S;
    },
    update(S, t, A) {
      const p = S.p;
      const a = A.clamp((t - p.cup) / 0.6), k = A.back(a);
      const sh = A.ease('inOut', (t - p.small + 0.4) / 1.3);
      const h = S.H * A.lerp(1, 0.24, sh) * A.lerp(0.6, 1, k) * (a > 0 ? 1 : 0);
      S.cup.setAttribute('d', cupPath(S.CX, S.BY, Math.max(1, h)));
      const tw = h * 0.78; S.rim.setAttribute('d', `M ${S.CX - tw / 2 - 6} ${S.BY - h} L ${S.CX + tw / 2 + 6} ${S.BY - h}`);
      S.cup.style.opacity = a; S.rim.style.opacity = a;
      S.ghost.style.opacity = 0.9 * A.clamp((t - p.small + 0.2) / 0.4);
      S.cupL.style.opacity = a * (1 - sh);
      S.smallL.style.opacity = A.clamp((t - p.small - 0.6) / 0.4);
      // áp lực: mũi tên ép vào, nhịp đập
      const ar = A.clamp((t - p.down) / 0.5);
      for (const o of S.arrows) {
        const half = (S.H * A.lerp(1, 0.24, sh)) * 0.4, x = S.CX + o.side * (half + 40 + 10 * Math.sin(t * 7 + o.y));
        const yy = S.BY - Math.min(S.BY - o.y, S.H * A.lerp(1, 0.24, sh) - 30);
        o.g.setAttribute('transform', `translate(${x} ${yy}) scale(${o.side < 0 ? 1 : -1} 1)`);
        o.g.style.opacity = ar * (1 - A.clamp((t - p.air) / 0.5));
      }
      // bong bóng: xuất hiện ở "aire", bẹp ở "aplastada"
      const ba = A.clamp((t - p.air) / 0.5), bc = A.ease('inOut', (t - p.crush) / 0.6);
      S.bub.forEach((b, i) => {
        const pop = A.back(A.clamp((t - p.air - i * 0.08) / 0.4));
        b.g.setAttribute('transform', `translate(${b.x} ${b.y + bc * 40}) scale(${pop * A.lerp(1, 1.5, bc)} ${pop * A.lerp(1, 0.14, bc)})`);
        b.g.style.opacity = A.clamp(pop) * A.lerp(1, 0.75, bc);
      });
      S.airL.style.opacity = ba * (1 - bc);
      S.crL.style.opacity = bc;
    },
  };
})();
