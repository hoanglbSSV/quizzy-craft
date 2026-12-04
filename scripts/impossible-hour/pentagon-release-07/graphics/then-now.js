/* then-now (riêng tập Pentagon Release 07) – v56, v70–v71: hai cột đối chiếu 1949/1953 ↔ 2026, mỗi cột có năm + câu trích,
   các dòng "điểm chung" hiện ở giữa; tuỳ chọn gộp thành một câu chốt (mergeText) ở mergeAt.
   params: left {year, quote, sub, at, hand?}, right {year, quote, sub, at}, common[{text, at}], mergeAt, mergeText */
(function () {
  DOC_GFX['then-now'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 96, op: 0.03 });
      const col = (d, x, right) => {
        const g = A.el('', root); g.style.cssText = `position:absolute;left:${x}px;top:300px;width:700px;opacity:0;text-align:${right ? 'right' : 'left'}`;
        const y = A.el('', g, d.year || ''); y.style.cssText = `font:700 150px/1 ${A.titleFont};letter-spacing:.02em;color:${right ? A.pal.ink : '#D9CFB6'}`;
        const q = A.el('', g, d.quote || ''); q.style.cssText = d.hand
          ? `margin-top:26px;font:italic 600 64px/1.1 Georgia, 'Times New Roman', serif;color:${A.pal.accent}`
          : `margin-top:26px;font:600 50px/1.2 ${A.monoFont};color:${A.pal.ink}`;
        const s = A.el('', g, d.sub || ''); s.style.cssText = `margin-top:18px;font:500 24px/1.3 ${A.monoFont};letter-spacing:.1em;color:${A.pal.muted}`;
        return g;
      };
      S.L = col(p.left || {}, 160, false);
      S.R = col(p.right || {}, 1060, true);
      S.line = A.el('', root); S.line.style.cssText = `position:absolute;left:959px;top:300px;width:3px;height:420px;background:rgba(255,255,255,.2);transform-origin:top;transform:scaleY(0)`;
      S.common = (p.common || []).map((c, i) => { const e = A.el('', root, c.text); e.style.cssText = `position:absolute;left:0;right:0;top:${760 + i * 62}px;text-align:center;font:700 46px/1 ${A.titleFont};letter-spacing:.05em;color:${A.pal.warn};opacity:0`; return { c, e }; });
      if (p.mergeAt != null) { S.merge = A.el('', root, p.mergeText || ''); S.merge.style.cssText = `position:absolute;left:0;right:0;top:440px;text-align:center;font:700 170px/1 ${A.titleFont};letter-spacing:.03em;color:${A.pal.ink};text-shadow:0 6px 30px #000;opacity:0`; }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      const mq = S.merge ? A.clamp((t - p.mergeAt) / 0.5) : 0;
      const lq = A.clamp((t - ((p.left || {}).at ?? shot.start + 0.2)) / 0.5), rq = A.clamp((t - ((p.right || {}).at ?? shot.start + 0.8)) / 0.5);
      S.L.style.opacity = String(lq * (1 - 0.8 * mq)); S.L.style.transform = `translateX(${(1 - A.ease('out', lq)) * -60 + mq * 120}px)`;
      S.R.style.opacity = String(rq * (1 - 0.8 * mq)); S.R.style.transform = `translateX(${(1 - A.ease('out', rq)) * 60 - mq * 120}px)`;
      S.line.style.transform = `scaleY(${A.ease('out', Math.min(lq, rq)) * (1 - mq)})`;
      S.common.forEach(({ c, e }) => { A.fade(e, (t - c.at) / 0.35); e.style.opacity = String(Number(e.style.opacity) * (1 - mq)); });
      if (S.merge) { S.merge.style.opacity = String(mq); S.merge.style.transform = `scale(${1.25 - 0.25 * A.ease('out', mq)})`; }
    },
  };
})();
