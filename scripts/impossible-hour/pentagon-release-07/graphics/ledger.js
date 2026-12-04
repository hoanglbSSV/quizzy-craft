/* ledger (chép từ tập Pentagon Release 08, dùng trong Release 07) – bảng đối chiếu "điều hồ sơ cho thấy / không cho thấy".
   v20: 2 cột ✓ / ✕; v36 (big): ONE OBJECT vs SEVERAL TARGETS, giá trị cực lớn; v45 (fields): SIZE / SPEED / IDENTITY = "—".
   params: columns[{head, items[{text, at, mark?:"check"|"x"|"q", value?}]}], big, fields  (bản tập 07 thêm mark "q" = dấu ? xám: chưa biết) */
(function () {
  DOC_GFX['ledger'] = {
    build(root, p, A) {
      const S = { p, rows: [], heads: [] };
      A.grid(root, { step: 96, op: 0.045 });
      const cols = p.columns || [], k = cols.length, w = k === 1 ? 1100 : 760, gap = 120, x0 = (1920 - (k * w + (k - 1) * gap)) / 2, top = 300;
      cols.forEach((c, ci) => {
        const x = x0 + ci * (w + gap);
        const h = A.el('', root, c.head); h.style.cssText = `position:absolute;left:${x}px;top:${top}px;width:${w}px;font:700 ${p.big ? 72 : 60}px/1 ${A.titleFont};letter-spacing:.04em;color:${A.pal.ink};border-bottom:5px solid ${ci === 1 ? A.pal.accent : A.pal.warn};padding-bottom:16px;opacity:0`;
        S.heads.push({ h, at: Math.min(...c.items.map((it) => it.at)) - 0.4 });
        c.items.forEach((it, i) => {
          const r = A.el('', root); r.style.cssText = `position:absolute;left:${x}px;top:${top + (p.big ? 150 : 130) + i * (p.fields ? 130 : 120)}px;width:${w}px;display:flex;align-items:center;gap:26px;opacity:0`;
          let ic = null;
          if (it.mark) { ic = A.el('', r, it.mark === 'x' ? '✕' : it.mark === 'q' ? '?' : '✓'); ic.style.cssText = `flex:none;width:${p.big ? 96 : 66}px;height:${p.big ? 96 : 66}px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 ${p.big ? 56 : 40}px/1 ${A.bodyFont};color:#0a0d12;background:${it.mark === 'x' ? A.pal.accent : it.mark === 'q' ? A.pal.muted : A.pal.warn}`; }
          const tx = A.el('', r, it.text); tx.style.cssText = `flex:1;font:700 ${p.big ? 110 : p.fields ? 76 : 52}px/1.05 ${p.big || p.fields ? A.titleFont : A.bodyFont};letter-spacing:.02em;color:${A.pal.ink}`;
          let val = null;
          if (it.value != null) { val = A.el('', r, it.value); val.style.cssText = `font:700 96px/1 ${A.titleFont};color:${A.pal.accent};opacity:0`; }
          S.rows.push({ it, r, val, dir: ci === 1 ? 1 : -1 });
        });
      });
      return S;
    },
    update(S, t, A) {
      S.heads.forEach(({ h, at }) => { const q = A.clamp((t - at) / 0.4); h.style.opacity = String(q); h.style.translate = `0 ${(1 - A.ease('out', q)) * -20}px`; });
      S.rows.forEach(({ it, r, val, dir }) => {
        const q = A.back(A.clamp((t - it.at) / 0.45));
        r.style.opacity = String(A.clamp((t - it.at) / 0.2)); r.style.translate = `${(1 - q) * 40 * dir}px 0`;
        if (val) { const v = A.clamp((t - it.at - 0.35) / 0.16); val.style.opacity = String(v); val.style.transform = `scale(${1.8 - 0.8 * v}) rotate(-6deg)`; }
      });
    },
  };
})();
