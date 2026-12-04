/* vault-section (riêng tập Pentagon Release 08) – mặt cắt minh hoạ hầm ngầm đề xuất trong DOW-UAP-D172 (v05, v13, v19).
   Dựng theo lời: mặt đất + ô vị trí → hầm chìm xuống → tường dày → lớp đất phủ → (tuỳ chọn) chuyển sang trạng thái "chỉ là kế hoạch"
   (nét đứt, màu nhạt) + dấu đỏ. Tỉ lệ mang tính sơ đồ, không phải bản vẽ kỹ thuật.
   params: at, areaAt, undergroundAt, wallsAt, earthAt, plannedAt, stampAt, stampText, areaLabel, wallLabel, earthLabel, siteLabel, compact */
(function () {
  DOC_GFX['vault-section'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 96, op: 0.045 });
      const svg = (S.svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root));
      svg.style.cssText = 'position:absolute;inset:0';
      const G = 430; // mặt đất
      const vx = 560, vw = 800, vy = 620, vh = 260, wt = 34; // hầm
      S.vx = vx; S.vw = vw; S.vy = vy; S.vh = vh;
      // đất
      S.soil = A.svgEl('rect', { x: 0, y: G, width: 1920, height: 1080 - G, fill: '#17130e' }, svg);
      S.ground = A.svgEl('path', { d: `M 0 ${G} L 1920 ${G}`, stroke: '#C9A46A', 'stroke-width': 4, fill: 'none' }, svg);
      // lớp đất phủ (vạch chéo) phía trên hầm
      const defs = A.svgEl('defs', {}, svg);
      const pat = A.svgEl('pattern', { id: 'vs-hatch', width: 22, height: 22, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      A.svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 22, stroke: '#8a6a3c', 'stroke-width': 3 }, pat);
      S.earth = A.svgEl('rect', { x: vx - 40, y: G + 4, width: vw + 80, height: vy - G - 8, fill: 'url(#vs-hatch)', opacity: 0 }, svg);
      // hầm: khung ngoài (tường dày) + lòng hầm
      S.outer = A.svgEl('rect', { x: vx, y: vy, width: vw, height: vh, fill: '#5d6066', stroke: '#E8ECEF', 'stroke-width': 3 }, svg);
      S.inner = A.svgEl('rect', { x: vx + wt, y: vy + wt, width: vw - 2 * wt, height: vh - 2 * wt, fill: '#0b0d11', stroke: 'none' }, svg);
      S.outline = A.svgEl('rect', { x: vx, y: vy, width: vw, height: vh, fill: 'none', stroke: A.pal.accent, 'stroke-width': 5, 'stroke-dasharray': '22 14', opacity: 0 }, svg);
      // ô vị trí trên mặt đất
      S.site = A.svgEl('path', { d: `M ${vx} ${G - 70} L ${vx} ${G} M ${vx + vw} ${G - 70} L ${vx + vw} ${G}`, stroke: A.pal.warn, 'stroke-width': 4, fill: 'none' }, svg);
      const lab = (txt, x, y, size, color, anchor = 'start') => { const e = A.el('', root, txt || ''); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;font:700 ${size}px/1.05 ${A.titleFont};letter-spacing:.05em;color:${color};white-space:nowrap;opacity:0;${anchor === 'middle' ? 'transform-origin:center;translate:-50% 0' : ''}`; return e; };
      S.lSite = lab(p.siteLabel || 'NORTH LAS VEGAS', vx, G - 130, 40, A.pal.warn);
      S.lArea = lab(p.areaLabel || '', vx + vw / 2, vy + vh / 2 - 34, p.compact ? 0 : 64, A.pal.ink, 'middle');
      S.lWall = lab(p.wallLabel || '', vx + vw + 50, vy + vh - 60, 36, A.pal.ink);
      S.lEarth = lab(p.earthLabel || '', vx + vw + 50, G + 40, 36, '#d8b77f');
      // mũi tên chỉ tường + thước đất
      S.wallArrow = A.svgEl('path', { d: `M ${vx + vw + 40} ${vy + vh - 40} L ${vx + vw - wt / 2} ${vy + vh - 40}`, stroke: A.pal.ink, 'stroke-width': 3, fill: 'none' }, svg);
      S.earthRule = A.svgEl('path', { d: `M ${vx + vw + 30} ${G + 6} L ${vx + vw + 30} ${vy - 6} M ${vx + vw + 18} ${G + 6} L ${vx + vw + 42} ${G + 6} M ${vx + vw + 18} ${vy - 6} L ${vx + vw + 42} ${vy - 6}`, stroke: '#d8b77f', 'stroke-width': 3, fill: 'none' }, svg);
      if (p.stampText) {
        S.stamp = A.el('', root, p.stampText);
        S.stamp.style.cssText = `position:absolute;left:960px;top:${vy + vh / 2}px;white-space:nowrap;padding:14px 30px;border:8px solid ${A.pal.accent};border-radius:12px;font:700 84px/1 ${A.titleFont};letter-spacing:.06em;color:${A.pal.accent};background:rgba(10,13,18,.82);opacity:0`;
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, t0 = p.at ?? shot.start;
      const g = A.clamp((t - t0) / 0.6);
      S.svg.style.opacity = String(g);
      A.drawOn(S.ground, g);
      const sq = A.clamp((t - (p.areaAt ?? t0)) / 0.5);
      A.drawOn(S.site, sq); A.fade(S.lSite, sq);
      // hầm chìm xuống từ mặt đất
      const u = A.ease('inOut', (t - (p.undergroundAt ?? t0)) / 0.9);
      const dy = (1 - u) * (S.vy - 430 + S.vh);
      [S.outer, S.inner, S.outline].forEach((e) => e.setAttribute('transform', `translate(0 ${-dy})`));
      S.outer.style.opacity = String(A.clamp(u * 3));
      S.inner.style.opacity = String(A.clamp(u * 3));
      S.lArea.style.opacity = String(A.clamp((t - (p.areaAt ?? 1e9)) / 0.4) * A.clamp(u * 2));
      S.lArea.style.transform = `translateY(${-dy}px)`;
      // tường dày: lòng hầm co lại, tường sáng lên
      const w = A.clamp((t - (p.wallsAt ?? 1e9)) / 0.6);
      S.outer.setAttribute('fill', w > 0 ? '#8c9098' : '#5d6066');
      A.drawOn(S.wallArrow, w); A.fade(S.lWall, w);
      const e = A.clamp((t - (p.earthAt ?? 1e9)) / 0.8);
      S.earth.setAttribute('opacity', String(0.85 * e)); A.drawOn(S.earthRule, e); A.fade(S.lEarth, e);
      // chỉ là kế hoạch
      const pl = A.clamp((t - (p.plannedAt ?? 1e9)) / 0.7);
      S.outer.style.opacity = String(A.clamp(u * 3) * (1 - 0.8 * pl));
      S.inner.style.opacity = String(A.clamp(u * 3) * (1 - 0.8 * pl));
      S.earth.setAttribute('opacity', String(0.85 * e * (1 - 0.6 * pl)));
      S.outline.setAttribute('opacity', String(pl));
      S.lArea.style.opacity = String(Number(S.lArea.style.opacity) * (1 - pl));
      if (S.stamp) { const s = A.clamp((t - p.stampAt) / 0.18); S.stamp.style.opacity = String(s); S.stamp.style.transform = `translate(-50%,-50%) rotate(-6deg) scale(${2.1 - 1.1 * s})`; }
    },
  };
})();
