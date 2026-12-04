/* versus (riêng tập Fosa) – v42: robots vs humanos; mỗi dòng hiện đúng lúc giọng đọc nói tới.
   params: left {title, items:[{text, at, ok}]}, right {…}; ok=true → dấu tích (xanh), false → dấu X (đỏ) */
(function () {
  DOC_GFX['versus'] = {
    build(root, p, A) {
      const S = { p, cols: [] };
      A.grid(root, { step: 96, op: 0.05 });
      [[p.left, 120], [p.right, 1020]].forEach(([c, x0]) => {
        const col = { c, head: A.el('', root, c.title), rows: [] };
        col.head.style.cssText = `position:absolute;left:${x0}px;top:230px;width:780px;font:700 92px/1 ${A.titleFont};letter-spacing:.03em;text-transform:uppercase;color:${A.pal.ink};border-bottom:5px solid ${A.pal.accent};padding-bottom:14px`;
        c.items.forEach((it, i) => {
          const row = A.el('', root); row.style.cssText = `position:absolute;left:${x0}px;top:${380 + i * 120}px;width:780px;display:flex;align-items:center;gap:22px;opacity:0`;
          const ic = A.el('', row, it.ok ? '✓' : '✕'); ic.style.cssText = `flex:none;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 40px/1 ${A.bodyFont};color:#0a0d12;background:${it.ok ? '#6FE3A5' : A.pal.accent}`;
          const tx = A.el('', row, it.text); tx.style.cssText = `font:600 44px/1.15 ${A.bodyFont};color:${A.pal.ink}`;
          col.rows.push({ row, it });
        });
        S.cols.push(col);
      });
      return S;
    },
    update(S, t, A, shot) {
      S.cols.forEach((col, k) => {
        const t0 = col.c.at ?? shot.start; col.head.style.opacity = A.clamp((t - t0) / 0.4); col.head.style.transform = `translateY(${(1 - A.ease('out', (t - t0) / 0.4)) * -20}px)`;
        for (const r of col.rows) { const q = A.back(A.clamp((t - r.it.at) / 0.45)); r.row.style.opacity = A.clamp((t - r.it.at) / 0.2); r.row.style.transform = `translateX(${(1 - q) * (k ? 40 : -40)}px)`; }
      });
    },
  };
})();
