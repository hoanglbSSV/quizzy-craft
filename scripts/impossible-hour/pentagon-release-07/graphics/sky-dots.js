/* sky-dots (riêng tập Pentagon Release 07) – chấm sáng trên nền ảnh trời (bg), minh hoạ lời nhân chứng thời 1949–1953.
   mode "singly"    (v62–v63, thư 1949): từng vật thể hiện MỘT (không theo nhóm), tất cả đi cùng một hướng (trái → phải);
                    params: groups[{n, at, label}] (nhóm 2 hiện thêm, đếm cộng dồn), dirAt (mũi tên "same direction"), step (0.45)
   mode "descend"   (v55, 1953 Prince George): một ánh sáng hạ dần xuống tới vạch "≈150 FT", nhãn "UNIDENTIFIED".
                    params: at, dur (2.4), levelAt, label, levelLabel
   mode "formation" (v61, Arnold 1947): 9 vật thể sáng xếp hàng bay ngang trời trong `dur` giây. params: count, at, dur
   Chỉ là minh hoạ (không vị trí/độ sáng thật). */
(function () {
  let uid = 0;
  DOC_GFX['sky-dots'] = {
    build(root, p, A) {
      const S = { p, mode: p.mode || 'singly' };
      const id = 'sd' + ++uid;
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      const defs = A.svgEl('defs', {}, svg);
      const glow = A.svgEl('filter', { id: id + 'g', x: '-200%', y: '-200%', width: '500%', height: '500%' }, defs); A.svgEl('feGaussianBlur', { stdDeviation: 8 }, glow);
      const light = (r = 9) => { const g = A.svgEl('g', { opacity: 0 }, svg); A.svgEl('circle', { r: r * 2.6, fill: '#fff3c8', opacity: 0.5, filter: `url(#${id}g)` }, g); A.svgEl('circle', { r, fill: '#fffbea' }, g); return g; };
      if (S.mode === 'singly') {
        const r = A.rng(49);
        S.items = [];
        (p.groups || []).forEach((gr, gi) => { for (let k = 0; k < gr.n; k++) S.items.push({ g: light(8), gi, k, y: 170 + r() * 330, x0: 160 + r() * 700 }); });
        S.count = A.el('', root, ''); S.count.style.cssText = `position:absolute;left:120px;top:780px;font:700 110px/1 ${A.titleFont};color:${A.pal.ink};text-shadow:0 4px 20px #000;opacity:0`;
        S.cLab = A.el('', root, ''); S.cLab.style.cssText = `position:absolute;left:124px;top:900px;font:600 30px/1.2 ${A.monoFont};letter-spacing:.12em;color:${A.pal.ink};text-shadow:0 2px 10px #000;opacity:0`;
        S.dir = A.svgEl('path', { d: 'M 1100 620 L 1700 620 M 1650 590 L 1700 620 L 1650 650', stroke: A.pal.warn, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, svg);
        S.dirLab = A.el('', root, 'ALL IN THE SAME DIRECTION'); S.dirLab.style.cssText = `position:absolute;left:1100px;top:650px;font:700 44px/1 ${A.titleFont};letter-spacing:.05em;color:${A.pal.warn};text-shadow:0 2px 10px #000;opacity:0`;
      } else if (S.mode === 'descend') {
        S.l = light(12);
        S.level = A.svgEl('path', { d: 'M 700 760 L 1500 760', stroke: A.pal.warn, 'stroke-width': 3, 'stroke-dasharray': '18 12', opacity: 0 }, svg);
        S.lvLab = A.el('', root, p.levelLabel || '≈ 150 FT'); S.lvLab.style.cssText = `position:absolute;left:1520px;top:735px;font:700 50px/1 ${A.titleFont};color:${A.pal.warn};text-shadow:0 2px 10px #000;opacity:0`;
        S.lab = A.el('', root, p.label || 'UNIDENTIFIED'); S.lab.style.cssText = `position:absolute;left:1160px;top:640px;font:600 30px/1 ${A.monoFont};letter-spacing:.2em;color:${A.pal.ink};text-shadow:0 2px 10px #000;opacity:0`;
      } else {
        S.items = Array.from({ length: p.count || 9 }, (_, i) => ({ g: light(7), i }));
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      if (S.mode === 'singly') {
        const st = p.step || 0.45;
        let shown = 0;
        S.items.forEach((it) => {
          const gr = p.groups[it.gi], t0 = gr.at + it.k * st, u = t - t0;
          const op = A.clamp(u / 0.3) * (1 - A.clamp((u - 3.2) / 0.6));
          if (u >= 0) shown++;
          it.g.setAttribute('opacity', (op * (0.75 + 0.25 * Math.sin(t * 5 + it.k))).toFixed(3));
          it.g.setAttribute('transform', `translate(${(it.x0 + Math.max(0, u) * 210).toFixed(1)} ${(it.y - Math.max(0, u) * 8).toFixed(1)})`);
        });
        const g = (p.groups || []).filter((x) => t >= x.at).pop();
        S.count.textContent = String(shown); S.cLab.textContent = g ? g.label || '' : '';
        A.fade(S.count, shown ? 1 : 0); A.fade(S.cLab, shown ? 1 : 0);
        const dq = A.clamp((t - (p.dirAt ?? 1e9)) / 0.5); A.drawOn(S.dir, dq); A.fade(S.dirLab, dq);
        return;
      }
      if (S.mode === 'descend') {
        const t0 = p.at ?? shot.start + 0.2, q = A.ease('inOutSine', (t - t0) / (p.dur || 2.4));
        S.l.setAttribute('opacity', (A.clamp((t - t0) / 0.4) * (0.8 + 0.2 * Math.sin(t * 6))).toFixed(3));
        S.l.setAttribute('transform', `translate(1100 ${(200 + q * 545).toFixed(1)})`);
        const lq = A.clamp((t - (p.levelAt ?? t0 + 1.5)) / 0.4);
        S.level.setAttribute('opacity', lq.toFixed(3)); A.fade(S.lvLab, lq);
        A.fade(S.lab, (t - t0 - (p.dur || 2.4)) / 0.4);
        return;
      }
      const t0 = p.at ?? shot.start, d = p.dur || 4.5;
      S.items.forEach(({ g, i }) => {
        const u = (t - t0) / d, x = -150 + u * 2300 - i * 120, y = 320 - i * 14 + Math.sin(t * 3 + i) * 5;
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        g.setAttribute('opacity', (t >= t0 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 6 + i * 0.9)) : 0).toFixed(3));
      });
    },
  };
})();
