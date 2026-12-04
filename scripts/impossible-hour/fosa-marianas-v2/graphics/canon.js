/* canon (riêng tập Fosa) – v15: la fosa mide >2.500 km de largo y ~70 de ancho; el Gran Cañón tiene menos de 2 km de profundidad.
   params: len, wid, canon, fosa (mốc "@từ") */
(function () {
  DOC_GFX['canon'] = {
    build(root, p, A) {
      const S = { p, X0: 220, W: 1380, Y: 330, K: 0.552, DK: 40, BY: 560 };
      A.grid(root, { step: 96, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      const T = (x, y, s, o = {}) => { const e = A.svgEl('text', { x, y, fill: o.fill || A.pal.ink, 'font-size': o.size || 46, 'font-family': o.body ? A.bodyFont : A.titleFont, 'font-weight': o.w || 700, 'text-anchor': o.a || 'middle', 'letter-spacing': 1 }, svg); e.textContent = s; return e; };
      S.bar = A.svgEl('rect', { x: S.X0, y: S.Y - 19.5, width: 0, height: 39, rx: 6, fill: A.pal.accent }, svg);
      S.tick0 = A.svgEl('line', { x1: S.X0, x2: S.X0, y1: S.Y - 70, y2: S.Y + 70, stroke: A.pal.ink, 'stroke-width': 3 }, svg);
      S.tick1 = A.svgEl('line', { x1: S.X0 + S.W, x2: S.X0 + S.W, y1: S.Y - 70, y2: S.Y + 70, stroke: A.pal.ink, 'stroke-width': 3 }, svg);
      S.len = T(S.X0 + S.W / 2, S.Y - 56, '> 2.500 km de largo', { size: 56 });
      S.br = A.svgEl('path', { d: `M ${S.X0 + S.W + 36} ${S.Y - 21} h 16 V ${S.Y + 21} h -16`, fill: 'none', stroke: A.pal.warn, 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': '1 1' }, svg);
      S.wid = T(S.X0 + S.W + 70, S.Y + 12, '≈ 70 km', { size: 40, fill: A.pal.warn, a: 'start' });
      S.wid2 = T(S.X0 + S.W + 70, S.Y + 50, 'de ancho', { size: 28, fill: A.pal.muted, a: 'start', body: true, w: 500 });
      A.svgEl('line', { x1: 220, x2: 1700, y1: S.BY, y2: S.BY, stroke: 'rgba(232,236,239,.55)', 'stroke-width': 3 }, svg);
      S.c1 = A.svgEl('rect', { x: 560, y: S.BY, width: 190, height: 0, fill: '#c9a46b' }, svg);
      S.c2 = A.svgEl('rect', { x: 1170, y: S.BY, width: 190, height: 0, fill: '#3b7ea6' }, svg);
      S.l1 = T(655, S.BY - 22, 'GRAN CAÑÓN', { size: 40 }); S.l1b = T(655, S.BY + 80 * 1 + 60, '< 2 km', { size: 52, fill: '#c9a46b' });
      S.l2 = T(1265, S.BY - 22, 'LA FOSA', { size: 40 }); S.l2b = T(1265, S.BY + 437 + 60, '≈ 11 km', { size: 52, fill: A.pal.accent });
      return S;
    },
    update(S, t, A) {
      const p = S.p, q = A.ease('out', (t - p.len) / 1.6);
      S.bar.setAttribute('width', S.W * q);
      for (const e of [S.tick0, S.len]) e.style.opacity = A.clamp((t - p.len) / 0.3);
      S.tick1.style.opacity = q > 0.97 ? 1 : 0;
      A.drawOn(S.br, (t - p.wid) / 0.6); for (const e of [S.wid, S.wid2]) e.style.opacity = A.clamp((t - p.wid - 0.3) / 0.4);
      const c = A.ease('out', (t - p.canon) / 0.9), f = A.ease('out', (t - p.fosa) / 1.4);
      S.c1.setAttribute('height', 80 * c); S.c2.setAttribute('height', 437 * f);
      S.l1.style.opacity = A.clamp((t - p.canon) / 0.3); S.l1b.style.opacity = A.clamp((t - p.canon - 0.8) / 0.3);
      S.l2.style.opacity = A.clamp((t - p.fosa) / 0.3); S.l2b.style.opacity = A.clamp((t - p.fosa - 1.2) / 0.3);
    },
  };
})();
