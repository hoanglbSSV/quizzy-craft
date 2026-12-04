/* two-sightings (riêng tập Pentagon Release 08) – v51: SƠ ĐỒ (không theo tỉ lệ) hai điểm nhìn thấy cùng lúc ngày 16/12/1953:
   trang trại gần Agoura (trong đất liền) và tổ bay Lockheed ngoài khơi gần Point Mugu; cả hai vật thể đều đi về phía TÂY (trái).
   params: aAt, bAt, westAt, aLabel, bLabel */
(function () {
  DOC_GFX['two-sightings'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 96, op: 0.04 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      // biển (dưới-trái) + đường bờ cách điệu
      S.sea = A.svgEl('path', { d: 'M 0 760 C 300 700, 520 760, 760 690 C 980 630, 1180 700, 1920 610 L 1920 1080 L 0 1080 Z', fill: '#0d1c2a', opacity: 0 }, svg);
      S.coast = A.svgEl('path', { d: 'M 0 760 C 300 700, 520 760, 760 690 C 980 630, 1180 700, 1920 610', stroke: '#5b7f99', 'stroke-width': 4, fill: 'none' }, svg);
      const lab = (txt, x, y, size, color) => { const e = A.el('', root, txt); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;font:700 ${size}px/1.1 ${A.titleFont};letter-spacing:.06em;color:${color};white-space:nowrap;opacity:0`; return e; };
      S.seaLab = lab('PACIFIC OCEAN', 120, 900, 34, '#5b7f99');
      S.landLab = lab('CALIFORNIA', 1500, 300, 34, A.pal.muted);
      S.compass = lab('N ↑   ← W', 1640, 940, 30, A.pal.muted);
      S.pts = [
        { x: 1240, y: 470, at: p.aAt, label: p.aLabel || 'AGOURA · THE RANCH' },
        { x: 640, y: 800, at: p.bAt, label: p.bLabel || 'OFF POINT MUGU · LOCKHEED CREW' },
      ].map((q) => ({ ...q, dot: A.svgEl('circle', { cx: q.x, cy: q.y, r: 16, fill: A.pal.accent, opacity: 0 }, svg), ring: A.svgEl('circle', { cx: q.x, cy: q.y, r: 16, fill: 'none', stroke: A.pal.accent, 'stroke-width': 3, opacity: 0 }, svg), arrow: A.svgEl('path', { d: `M ${q.x - 30} ${q.y - 60} L ${q.x - 360} ${q.y - 60} M ${q.x - 330} ${q.y - 80} L ${q.x - 360} ${q.y - 60} L ${q.x - 330} ${q.y - 40}`, stroke: A.pal.warn, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, svg), lab: lab(q.label, q.x + 34, q.y - 20, 40, A.pal.ink) }));
      return S;
    },
    update(S, t, A, shot) {
      const q0 = A.clamp((t - shot.start) / 0.6);
      S.sea.setAttribute('opacity', String(q0)); A.drawOn(S.coast, q0); A.fade(S.seaLab, q0); A.fade(S.landLab, q0); A.fade(S.compass, q0);
      S.pts.forEach((p, i) => {
        const q = A.clamp((t - (p.at ?? shot.start)) / 0.4);
        p.dot.setAttribute('opacity', String(q)); A.fade(p.lab, q);
        const r = t < (p.at ?? 0) ? 0 : ((t - (p.at ?? 0)) % 1.6) / 1.6; p.ring.setAttribute('r', (16 + 50 * r).toFixed(1)); p.ring.setAttribute('opacity', String(q * (1 - r)));
        A.drawOn(p.arrow, (t - (S.p.westAt ?? 1e9) - i * 0.3) / 0.7);
      });
    },
  };
})();
