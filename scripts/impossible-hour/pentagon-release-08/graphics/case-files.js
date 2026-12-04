/* case-files (riêng tập Pentagon Release 08) – motif chính của tập: 4 tập hồ sơ kraft xếp hàng trên bàn.
   Mỗi tập có tab "FILE 0N", tên, mã tài liệu; bật ra lần lượt; có thể đóng dấu chữ đỏ; có thể làm nổi một tập (các tập khác tối đi).
   params: folders[{num, label, sub, at, stamp?, stampAt?}], focus[{i, at}] (i = -1 → bỏ làm nổi), numbers (số lớn trên tab cho CTA) */
(function () {
  const KRAFT = '#C9A46A', KRAFT_D = '#A8844E', INK = '#1f1910';
  DOC_GFX['case-files'] = {
    build(root, p, A) {
      const S = { p, f: [] };
      const n = (p.folders || []).length, w = 360, gap = 44, x0 = (1920 - (n * w + (n - 1) * gap)) / 2, y = 400;
      (p.folders || []).forEach((f, i) => {
        const g = A.el('', root);
        g.style.cssText = `position:absolute;left:${x0 + i * (w + gap)}px;top:${y}px;width:${w}px;height:470px;transform-origin:50% 100%`;
        const tab = A.el('', g, (p.numbers ? '' : 'FILE ') + f.num);
        tab.style.cssText = `position:absolute;left:24px;top:-58px;height:60px;padding:0 28px;border-radius:12px 12px 0 0;background:${KRAFT_D};font:700 ${p.numbers ? 52 : 34}px/60px ${A.titleFont};letter-spacing:.08em;color:${INK}`;
        const body = A.el('', g);
        body.style.cssText = `position:absolute;inset:0;border-radius:4px 12px 12px 12px;background:linear-gradient(170deg, ${KRAFT}, ${KRAFT_D});box-shadow:0 24px 60px rgba(0,0,0,.65), inset 0 0 60px rgba(90,60,20,.35);padding:56px 34px;box-sizing:border-box`;
        const lab = A.el('', body, f.label || ''); lab.style.cssText = `font:700 58px/1.02 ${A.titleFont};color:${INK};letter-spacing:.02em;border-bottom:4px solid ${INK};padding-bottom:16px`;
        const sub = A.el('', body, f.sub || ''); sub.style.cssText = `margin-top:20px;font:600 24px/1.3 ${A.monoFont};letter-spacing:.08em;color:#3a2e1c`;
        let st = null;
        if (f.stamp) {
          st = A.el('', g, f.stamp);
          st.style.cssText = `position:absolute;left:50%;top:62%;white-space:nowrap;padding:10px 22px;border:7px solid ${A.pal.accent};border-radius:10px;font:700 ${f.stamp.length > 9 ? 50 : 64}px/1 ${A.titleFont};letter-spacing:.06em;color:${A.pal.accent};opacity:0;background:rgba(236,229,210,.25)`;
        }
        S.f.push({ f, g, st });
      });
      return S;
    },
    update(S, t, A, shot) {
      const foc = (S.p.focus || []).filter((x) => t >= x.at).pop();
      const fi = foc ? foc.i : -1, fq = foc ? A.clamp((t - foc.at) / 0.4) : 0;
      S.f.forEach(({ f, g, st }, i) => {
        const q = A.clamp((t - (f.at ?? shot.start)) / 0.45), e = A.back(q);
        const on = fi === i, off = fi >= 0 && !on;
        const lift = on ? -40 * fq : 0, sc = on ? 1 + 0.1 * fq : 1;
        g.style.opacity = String(A.clamp(q * 2) * (off ? 1 - 0.6 * fq : 1));
        g.style.transform = `translateY(${(1 - e) * 120 + lift}px) rotate(${(i - 1.5) * 1.2 * (1 - fq * on)}deg) scale(${sc})`;
        g.style.zIndex = on ? 5 : 1;
        if (st) { const sq = A.clamp((t - f.stampAt) / 0.16); st.style.opacity = String(sq * 0.92); st.style.transform = `translate(-50%,-50%) rotate(-10deg) scale(${2 - sq})`; }
      });
    },
  };
})();
