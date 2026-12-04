/* compartments (riêng tập Pentagon Release 07) – v42: "compartmentalized" – lưới ô kín (mỗi chương trình mật một ô, có khoá),
   ô A sáng (người gác một khu) không nhìn thấy ô B (thứ đang bay qua sống núi bên cạnh); vạch "không thông tin" giữa hai ô.
   params: at (lưới hiện), aAt, bAt, wallAt, aLabel, bLabel */
(function () {
  DOC_GFX['compartments'] = {
    build(root, p, A) {
      const S = { p, cells: [] };
      const cols = 6, rows = 3, cw = 230, ch = 150, gap = 22, x0 = (1920 - (cols * cw + (cols - 1) * gap)) / 2, y0 = 330;
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = x0 + c * (cw + gap), y = y0 + r * (ch + gap);
        const g = A.svgEl('g', { opacity: 0 }, svg);
        const rect = A.svgEl('rect', { x, y, width: cw, height: ch, fill: '#10141b', stroke: 'rgba(255,255,255,.14)', 'stroke-width': 2 }, g);
        // ổ khoá nhỏ
        A.svgEl('rect', { x: x + cw / 2 - 16, y: y + ch / 2 - 4, width: 32, height: 26, rx: 4, fill: 'none', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 3 }, g);
        A.svgEl('path', { d: `M ${x + cw / 2 - 10} ${y + ch / 2 - 4} L ${x + cw / 2 - 10} ${y + ch / 2 - 16} Q ${x + cw / 2} ${y + ch / 2 - 28} ${x + cw / 2 + 10} ${y + ch / 2 - 16} L ${x + cw / 2 + 10} ${y + ch / 2 - 4}`, fill: 'none', stroke: 'rgba(255,255,255,.28)', 'stroke-width': 3 }, g);
        S.cells.push({ g, rect, x, y, k: r * cols + c });
      }
      const A1 = S.cells[7], B1 = S.cells[10], W1 = S.cells[9];
      S.a = A1; S.b = B1;
      const lab = (cell, text, col) => { const e = A.el('', root, text); e.style.cssText = `position:absolute;left:${cell.x - 30}px;top:${cell.y + ch + 14}px;width:${cw + 60}px;text-align:center;font:700 30px/1.05 ${A.titleFont};letter-spacing:.04em;color:${col};opacity:0`; return e; };
      S.aLab = lab(A1, p.aLabel || 'SITE SECURITY', A.pal.ink);
      S.bLab = lab(B1, p.bLabel || 'FLIGHT TEST?', A.pal.warn);
      const wx = W1.x - gap / 2;
      S.wall = A.svgEl('path', { d: `M ${wx} ${y0 - 40} L ${wx} ${y0 + rows * (ch + gap) + 10}`, stroke: A.pal.accent, 'stroke-width': 8, fill: 'none' }, svg);
      S.wallLab = A.el('', root, 'NEED TO KNOW'); S.wallLab.style.cssText = `position:absolute;left:${wx + 20}px;top:${y0 - 80}px;font:600 28px/1 ${A.monoFont};letter-spacing:.2em;color:${A.pal.accent};opacity:0`;
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, at = p.at ?? shot.start;
      S.cells.forEach(({ g, k }) => g.setAttribute('opacity', A.clamp((t - at - k * 0.03) / 0.3).toFixed(3)));
      const aq = A.clamp((t - (p.aAt ?? 1e9)) / 0.4), bq = A.clamp((t - (p.bAt ?? 1e9)) / 0.4);
      S.a.rect.setAttribute('fill', aq > 0 ? `rgba(232,236,239,${(0.18 * aq).toFixed(3)})` : '#10141b');
      S.a.rect.setAttribute('stroke', aq > 0 ? A.pal.ink : 'rgba(255,255,255,.14)');
      S.b.rect.setAttribute('fill', bq > 0 ? `rgba(255,154,60,${(0.22 * bq).toFixed(3)})` : '#10141b');
      S.b.rect.setAttribute('stroke', bq > 0 ? A.pal.warn : 'rgba(255,255,255,.14)');
      A.fade(S.aLab, aq); A.fade(S.bLab, bq);
      const wq = A.clamp((t - (p.wallAt ?? 1e9)) / 0.5);
      A.drawOn(S.wall, wq); A.fade(S.wallLab, wq);
    },
  };
})();
