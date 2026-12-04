/* scale-bars (chép từ tập Pentagon Release 08, dùng trong Release 07) – thanh so sánh có trục số, mỗi thanh mọc ra đúng lúc lời nhắc tới.
   v25 (vertical): độ cao máy bay chở khách vs dải 55.000–70.000 ft của đường bay; v29 (horizontal): Mach của jet / Concorde / đường bay / SR-71.
   params: orient "vertical"|"horizontal", unit, max, ticks[], rows[{label, value | band:[a,b], valueLabel, at, hot}] */
(function () {
  DOC_GFX['scale-bars'] = {
    build(root, p, A) {
      const S = { p, rows: [] };
      const V = p.orient === 'vertical', rows = p.rows || [], max = p.max || 1;
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      const tickLab = (txt, x, y, anchor) => { const e = A.svgEl('text', { x, y, fill: A.pal.muted, 'font-size': 26, 'font-family': A.monoFont, 'text-anchor': anchor }, svg); e.textContent = txt; };
      if (V) {
        const bx = 420, by = 900, h = 600; S.geo = { bx, by, h };
        for (const tv of p.ticks || []) { const y = by - (tv / max) * h; A.svgEl('path', { d: `M ${bx} ${y} L 1700 ${y}`, stroke: '#fff', 'stroke-opacity': 0.1, 'stroke-width': 2 }, svg); tickLab(`${A.fmtNum(tv, 0)} ${p.unit || ''}`, bx - 24, y + 9, 'end'); }
        rows.forEach((r, i) => {
          const x = 620 + i * 560, w = 300, lo = r.band ? r.band[0] : 0, hi = r.band ? r.band[1] : r.value;
          const y1 = by - (lo / max) * h, y2 = by - (hi / max) * h;
          const rect = A.svgEl('rect', { x, y: y2, width: w, height: y1 - y2, fill: r.hot ? A.pal.accent : '#9aa4ae', opacity: 0.9 }, svg);
          rect.style.transformOrigin = `${x}px ${y1}px`; rect.style.transformBox = 'view-box';
          const lab = A.el('', root, r.label); lab.style.cssText = `position:absolute;left:${x}px;top:${by + 16}px;width:${w + 160}px;font:700 34px/1.05 ${A.titleFont};letter-spacing:.04em;color:${r.hot ? A.pal.accent : A.pal.ink};opacity:0`;
          const val = A.el('', root, r.valueLabel || ''); val.style.cssText = `position:absolute;left:${x + w + 24}px;top:${(y1 + y2) / 2 - 26}px;font:700 50px/1 ${A.titleFont};color:${r.hot ? A.pal.accent : A.pal.ink};white-space:nowrap;opacity:0`;
          S.rows.push({ r, rect, lab, val, V });
        });
      } else {
        const bx = 560, w = 1180, y0 = 330, gap = 150; S.geo = { bx, w };
        for (const tv of p.ticks || []) { const x = bx + (tv / max) * w; A.svgEl('path', { d: `M ${x} ${y0 - 40} L ${x} ${y0 + rows.length * gap - 30}`, stroke: '#fff', 'stroke-opacity': 0.1, 'stroke-width': 2 }, svg); tickLab(`${p.unit || ''} ${tv}`, x, y0 + rows.length * gap + 10, 'middle'); }
        rows.forEach((r, i) => {
          const y = y0 + i * gap, len = (r.value / max) * w;
          const rect = A.svgEl('rect', { x: bx, y, width: len, height: 78, fill: r.hot ? A.pal.accent : '#9aa4ae', opacity: 0.9 }, svg);
          rect.style.transformOrigin = `${bx}px ${y}px`; rect.style.transformBox = 'view-box';
          const lab = A.el('', root, r.label); lab.style.cssText = `position:absolute;left:${bx - 30}px;top:${y + 18}px;translate:-100% 0;font:700 40px/1 ${A.titleFont};letter-spacing:.04em;color:${r.hot ? A.pal.accent : A.pal.ink};white-space:nowrap;opacity:0`;
          const val = A.el('', root, r.valueLabel || ''); val.style.cssText = `position:absolute;left:${bx + len + 22}px;top:${y + 14}px;font:700 50px/1 ${A.titleFont};color:${r.hot ? A.pal.accent : A.pal.ink};white-space:nowrap;opacity:0`;
          S.rows.push({ r, rect, lab, val, V });
        });
      }
      return S;
    },
    update(S, t, A) {
      S.rows.forEach(({ r, rect, lab, val, V }) => {
        const q = A.ease('out', (t - r.at) / 0.8);
        rect.style.transform = V ? `scaleY(${Math.max(0.001, q)})` : `scaleX(${Math.max(0.001, q)})`;
        rect.style.opacity = String(q > 0 ? 0.9 : 0);
        A.fade(lab, (t - r.at) / 0.3); A.fade(val, (t - r.at - 0.6) / 0.3);
      });
    },
  };
})();
