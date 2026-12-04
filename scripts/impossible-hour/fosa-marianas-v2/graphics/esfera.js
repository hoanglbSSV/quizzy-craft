/* esfera (riêng tập Fosa) – v11 phần sau: "los submarinos… no son largos y elegantes, sino esferas gruesas de metal: la forma que mejor reparte la fuerza del agua."
   params: sub, largos, esf, reparte (mốc "@từ") */
(function () {
  DOC_GFX['esfera'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 96, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      const arrow = (parent, col) => { const g = A.svgEl('g', {}, parent); A.svgEl('path', { d: 'M 0 0 L 52 0 M 38 -14 L 54 0 L 38 14', fill: 'none', stroke: col, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); return g; };
      // trái: tàu dài
      S.LX = 520; S.LY = 520;
      S.lg = A.svgEl('g', {}, svg);
      S.hull = A.svgEl('path', { fill: '#cfd8de', stroke: '#fff', 'stroke-width': 4 }, S.lg);
      S.fin = A.svgEl('path', { d: `M ${S.LX + 250} ${S.LY - 60} L ${S.LX + 300} ${S.LY - 110} L ${S.LX + 310} ${S.LY - 60} Z`, fill: '#9fb0bb' }, S.lg);
      S.la = [];
      for (let i = 0; i < 10; i++) { const top = i < 5, x = S.LX - 240 + (i % 5) * 120; const g = arrow(S.lg, A.pal.accent); S.la.push({ g, x, top }); }
      S.x = A.svgEl('path', { d: `M ${S.LX - 90} ${S.LY - 90} L ${S.LX + 90} ${S.LY + 90} M ${S.LX + 90} ${S.LY - 90} L ${S.LX - 90} ${S.LY + 90}`, fill: 'none', stroke: A.pal.accent, 'stroke-width': 18, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, S.lg);
      S.lL = A.svgEl('text', { x: S.LX, y: S.LY + 220, fill: A.pal.ink, 'font-size': 50, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, S.lg); S.lL.textContent = 'LARGO Y ELEGANTE';
      // phải: cầu dày
      S.RX = 1400; S.RY = 520; S.R = 150;
      S.rg = A.svgEl('g', {}, svg);
      S.ring = A.svgEl('circle', { cx: S.RX, cy: S.RY, r: S.R, fill: '#1a2733', stroke: '#d6dee4', 'stroke-width': 30 }, S.rg);
      A.svgEl('circle', { cx: S.RX, cy: S.RY, r: S.R - 30, fill: 'none', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 3 }, S.rg);
      A.svgEl('circle', { cx: S.RX + 40, cy: S.RY - 30, r: 26, fill: '#3b6c8c', stroke: '#9fc4dc', 'stroke-width': 5 }, S.rg);
      S.ra = [];
      for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2; S.ra.push({ g: arrow(S.rg, A.pal.warn), ang }); }
      S.rL = A.svgEl('text', { x: S.RX, y: S.RY + 300, fill: A.pal.ink, 'font-size': 50, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, S.rg); S.rL.textContent = 'ESFERA DE METAL GRUESO';
      S.rS = A.svgEl('text', { x: S.RX, y: S.RY + 350, fill: A.pal.warn, 'font-size': 36, 'font-family': A.bodyFont, 'font-weight': 600, 'text-anchor': 'middle' }, S.rg); S.rS.textContent = 'la fuerza se reparte por igual';
      return S;
    },
    update(S, t, A) {
      const p = S.p;
      // tàu dài: hiện ở "submarinos", bị ép ở "largos/elegantes"
      const a = A.clamp((t - p.sub) / 0.5), sq = A.ease('inOut', (t - p.largos - 0.5) / 1.0);
      const pinch = 46 * sq, L = 300, Hh = 70;
      S.hull.setAttribute('d', `M ${S.LX - L} ${S.LY} C ${S.LX - L} ${S.LY - Hh}, ${S.LX - L + 60} ${S.LY - Hh}, ${S.LX - L + 90} ${S.LY - Hh}
        Q ${S.LX} ${S.LY - Hh + pinch} ${S.LX + L - 90} ${S.LY - Hh} C ${S.LX + L - 30} ${S.LY - Hh}, ${S.LX + L} ${S.LY - 30}, ${S.LX + L} ${S.LY}
        C ${S.LX + L} ${S.LY + 30}, ${S.LX + L - 30} ${S.LY + Hh}, ${S.LX + L - 90} ${S.LY + Hh} Q ${S.LX} ${S.LY + Hh - pinch} ${S.LX - L + 90} ${S.LY + Hh}
        C ${S.LX - L + 60} ${S.LY + Hh}, ${S.LX - L} ${S.LY + Hh}, ${S.LX - L} ${S.LY} Z`);
      S.lg.style.opacity = a * A.lerp(1, 0.55, A.clamp((t - p.esf) / 0.6));
      const la = A.clamp((t - p.largos) / 0.4);
      for (const o of S.la) {
        const mid = 1 - Math.abs(o.x - S.LX) / 300, y = o.top ? S.LY - Hh - 80 + pinch * mid * 0.6 + 6 * Math.sin(t * 8 + o.x) : S.LY + Hh + 80 - pinch * mid * 0.6 - 6 * Math.sin(t * 8 + o.x);
        o.g.setAttribute('transform', `translate(${o.x} ${y}) rotate(${o.top ? 90 : -90})`);
        o.g.style.opacity = la;
      }
      A.drawOn(S.x, (t - p.largos - 1.3) / 0.5); S.x.style.opacity = t > p.largos + 1.3 ? 1 : 0;
      S.lL.style.opacity = A.clamp((t - p.largos) / 0.4);
      // cầu: hiện ở "esferas", mũi tên đều ở "reparte"
      const b = A.back(A.clamp((t - p.esf) / 0.6));
      S.rg.style.opacity = A.clamp((t - p.esf) / 0.3);
      S.ring.setAttribute('r', S.R * A.lerp(0.6, 1, b));
      const ra = A.clamp((t - p.esf - 0.6) / 0.5), pulse = t > p.reparte ? Math.sin((t - p.reparte) * 6) * 10 : 0;
      for (const o of S.ra) {
        const d = S.R + 80 + pulse;
        o.g.setAttribute('transform', `translate(${S.RX + Math.cos(o.ang) * d} ${S.RY + Math.sin(o.ang) * d}) rotate(${(o.ang * 180) / Math.PI + 180})`);
        o.g.style.opacity = ra;
      }
      S.rL.style.opacity = A.clamp((t - p.esf - 0.3) / 0.4);
      S.rS.style.opacity = A.clamp((t - p.reparte) / 0.4);
    },
  };
})();
