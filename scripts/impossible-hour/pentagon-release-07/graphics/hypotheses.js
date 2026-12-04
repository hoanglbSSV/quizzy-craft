/* hypotheses (riêng tập Pentagon Release 07) – hàng thẻ viền mảnh (khác bộ hồ sơ kraft của tập 08).
   v07: 3 hồ sơ của tập; v36–v45: 4 giả thuyết (drone / dự án mật / đối thủ / chưa giải thích) – thẻ đang nói sáng lên, thẻ khác tối;
   v45: tam giác nằm NGOÀI mọi thẻ; v75: 3 khả năng bình thường; v79 (numbers): CTA số 1–2–3.
   params: cards[{num, label, sub, at}], focus[{i, at}] (i = -1 → bỏ làm nổi), strike[{i, at}] (gạch chéo mờ thẻ),
           outAt (tam giác "?" bên dưới), outLabel, numbers (số lớn), top (y của hàng thẻ, mặc định 360) */
(function () {
  DOC_GFX['hypotheses'] = {
    build(root, p, A) {
      const S = { p, c: [] };
      A.grid(root, { step: 96, op: 0.035 });
      const cards = p.cards || [], n = cards.length, w = n >= 4 ? 380 : 470, gap = n >= 4 ? 36 : 60, x0 = (1920 - (n * w + (n - 1) * gap)) / 2, y = p.top ?? 360;
      cards.forEach((c, i) => {
        const g = A.el('', root);
        g.style.cssText = `position:absolute;left:${x0 + i * (w + gap)}px;top:${y}px;width:${w}px;height:${p.numbers ? 400 : 330}px;box-sizing:border-box;padding:30px 32px;background:rgba(12,15,21,.9);border:2px solid rgba(255,255,255,.16);border-top:6px solid ${A.pal.muted};opacity:0`;
        const num = A.el('', g, c.num || String(i + 1).padStart(2, '0'));
        num.style.cssText = `font:700 ${p.numbers ? 150 : 34}px/1 ${p.numbers ? A.titleFont : A.monoFont};letter-spacing:.1em;color:${A.pal.muted};margin-bottom:${p.numbers ? 10 : 30}px`;
        const lab = A.el('', g, c.label || ''); lab.style.cssText = `font:700 ${n >= 4 ? 52 : 58}px/1.02 ${A.titleFont};letter-spacing:.02em;color:${A.pal.ink}`;
        const sub = A.el('', g, c.sub || ''); sub.style.cssText = `margin-top:18px;font:500 24px/1.35 ${A.monoFont};letter-spacing:.04em;color:${A.pal.muted}`;
        const x = A.el('', g); x.style.cssText = `position:absolute;inset:0;background:linear-gradient(to top right, transparent 49%, ${A.pal.accent} 49.5%, ${A.pal.accent} 50.5%, transparent 51%);opacity:0`;
        S.c.push({ c, g, num, x });
      });
      if (p.outAt != null) {
        const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0;pointer-events:none';
        S.out = A.svgEl('g', { opacity: 0 }, svg);
        A.svgEl('polygon', { points: '-90,30 90,30 0,-40', fill: '#040406', stroke: A.pal.warn, 'stroke-width': 3 }, S.out);
        const q = A.svgEl('text', { x: 0, y: 22, fill: A.pal.warn, 'font-size': 44, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'middle' }, S.out); q.textContent = '?';
        S.outLab = A.el('', root, p.outLabel || ''); S.outLab.style.cssText = `position:absolute;left:0;right:0;top:${(p.top ?? 360) + 470}px;text-align:center;font:600 30px/1 ${A.monoFont};letter-spacing:.14em;color:${A.pal.warn};opacity:0`;
        S.outY = (p.top ?? 360) + 410;
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      const foc = (p.focus || []).filter((x) => t >= x.at).pop();
      const fi = foc ? foc.i : -1, fq = foc ? A.clamp((t - foc.at) / 0.35) : 0;
      const oq = S.out ? A.clamp((t - p.outAt) / 0.5) : 0;
      S.c.forEach(({ c, g, num, x }, i) => {
        const q = A.clamp((t - (c.at ?? shot.start)) / 0.4), e = A.back(q);
        const on = fi === i, off = fi >= 0 && !on;
        g.style.opacity = String(A.clamp(q * 2) * (off ? 1 - 0.55 * fq : 1) * (1 - 0.45 * oq));
        g.style.transform = `translateY(${(1 - e) * 60 - (on ? 24 * fq : 0)}px) scale(${on ? 1 + 0.06 * fq : 1})`;
        g.style.borderTopColor = on ? A.pal.warn : A.pal.muted;
        num.style.color = on ? A.pal.warn : A.pal.muted;
        const st = (p.strike || []).find((s) => s.i === i);
        x.style.opacity = st ? String(0.85 * A.clamp((t - st.at) / 0.3)) : '0';
      });
      if (S.out) {
        S.out.setAttribute('opacity', oq.toFixed(3));
        S.out.setAttribute('transform', `translate(960 ${(S.outY + (1 - A.ease('out', oq)) * 60).toFixed(1)}) scale(${(0.8 + 0.2 * oq).toFixed(3)})`);
        A.fade(S.outLab, (t - p.outAt - 0.3) / 0.4);
      }
    },
  };
})();
