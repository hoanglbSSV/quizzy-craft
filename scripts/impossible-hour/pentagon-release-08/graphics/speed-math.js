/* speed-math (riêng tập Pentagon Release 08) – v27: phép tính 38,5 dặm ÷ 84 giây × 3.600 = ≈ 1.650 mph viết ra từng dòng theo lời đọc,
   gạch chân rồi kết quả bật ra lớn (để người xem tự kiểm được con số).
   params: steps[{text, at}], result {text, at} */
(function () {
  DOC_GFX['speed-math'] = {
    build(root, p, A) {
      const S = { p, lines: [] };
      A.grid(root, { step: 96, op: 0.045 });
      const x = 560;
      (p.steps || []).forEach((s, i) => { const e = A.el('', root, s.text); e.style.cssText = `position:absolute;left:${x}px;top:${280 + i * 110}px;font:600 78px/1 ${A.monoFont};color:${A.pal.ink};white-space:nowrap;opacity:0`; S.lines.push({ s, e }); });
      const yR = 280 + (p.steps || []).length * 110 + 20;
      S.rule = A.el('', root); S.rule.style.cssText = `position:absolute;left:${x}px;top:${yR}px;width:900px;height:6px;background:${A.pal.warn};transform-origin:left;transform:scaleX(0)`;
      S.res = A.el('', root, p.result ? p.result.text : ''); S.res.style.cssText = `position:absolute;left:${x}px;top:${yR + 40}px;font:700 150px/1 ${A.titleFont};letter-spacing:.02em;color:${A.pal.accent};white-space:nowrap;opacity:0;transform-origin:left center`;
      return S;
    },
    update(S, t, A) {
      S.lines.forEach(({ s, e }) => { const q = A.clamp((t - s.at) / 0.35); e.style.opacity = String(q); e.style.translate = `${(1 - A.ease('out', q)) * 30}px 0`; });
      const r = S.p.result; if (!r) return;
      S.rule.style.transform = `scaleX(${A.ease('inOut', (t - r.at + 0.5) / 0.5)})`;
      const q = A.clamp((t - r.at) / 0.4); S.res.style.opacity = String(q); S.res.style.transform = `scale(${0.8 + 0.2 * A.back(q)})`;
    },
  };
})();
