/* dot-field (chép từ tập Pentagon Release 08, dùng trong Release 07) – đếm bằng hình: N biểu tượng hiện dần thành lưới, nhãn số lớn bên dưới.
   v04: 40 tài liệu + 3 video ("extra"); v63: ~1.500 báo cáo, 250 trong đó đổi màu đỏ ("hi").
   params: shape "doc"|"dot", total, at, dur, label, extra {n, shape:"play", at, label}, hi {n, at, label, idx?: [chỉ số ô], color?: "accent"|"warn"|"paper"}
   (bản tập 07 thêm hi.idx = làm nổi đúng các ô chỉ định, hi.color = màu ô nổi) */
(function () {
  DOC_GFX['dot-field'] = {
    build(root, p, A) {
      const S = { p, items: [] };
      const dense = p.shape === 'dot';
      const cols = dense ? 60 : 10, cell = dense ? 22 : 74, total = p.total || 0;
      const rows = Math.ceil(total / cols), gw = cols * cell, x0 = (1920 - gw - (p.extra ? 3 * 110 + 60 : 0)) / 2, y0 = dense ? 250 : 270;
      const box = (S.box = A.el('', root)); box.style.cssText = 'position:absolute;inset:0';
      for (let i = 0; i < total; i++) {
        const e = A.el('', box), cx = x0 + (i % cols) * cell, cy = y0 + Math.floor(i / cols) * cell;
        e.style.cssText = dense
          ? `position:absolute;left:${cx}px;top:${cy}px;width:14px;height:14px;border-radius:50%;background:${A.pal.ink};opacity:0`
          : `position:absolute;left:${cx}px;top:${cy}px;width:52px;height:64px;border-radius:4px 14px 4px 4px;background:#D9CFB6;box-shadow:inset 0 -14px 0 rgba(0,0,0,.08);opacity:0`;
        S.items.push(e);
      }
      S.gridH = rows * cell;
      if (p.extra) {
        S.extra = [];
        for (let i = 0; i < p.extra.n; i++) {
          const e = A.el('', box, '▶'); e.style.cssText = `position:absolute;left:${x0 + gw + 60 + i * 110}px;top:${y0 + cell}px;width:92px;height:92px;border-radius:14px;background:${A.pal.accent};color:#fff;font:700 40px/92px ${A.bodyFont};text-align:center;opacity:0`;
          S.extra.push(e);
        }
        S.exLab = A.el('', root, p.extra.label || ''); S.exLab.style.cssText = `position:absolute;left:${x0 + gw + 60}px;top:${y0 + cell + 120}px;width:330px;font:700 46px/1.05 ${A.titleFont};color:${A.pal.accent};letter-spacing:.03em;opacity:0`;
      }
      S.lab = A.el('', root, p.label || ''); S.lab.style.cssText = `position:absolute;left:${x0}px;top:${y0 + S.gridH + 30}px;font:700 64px/1 ${A.titleFont};color:${A.pal.ink};letter-spacing:.03em;opacity:0;white-space:nowrap`;
      if (p.hi) { S.hiLab = A.el('', root, p.hi.label || ''); S.hiLab.style.cssText = `position:absolute;left:${x0}px;top:${y0 + S.gridH + 110}px;font:700 56px/1 ${A.titleFont};color:${p.hi.color === 'paper' ? '#D9CFB6' : A.pal[p.hi.color || 'accent']};letter-spacing:.03em;opacity:0;white-space:nowrap`; }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, t0 = p.at ?? shot.start, d = p.dur || 1.2, n = S.items.length;
      const hiN = p.hi ? (p.hi.idx ? p.hi.idx.length : p.hi.n) : 0, hiC = p.hi ? (p.hi.color === 'paper' ? '#D9CFB6' : A.pal[p.hi.color || 'accent']) : null, hiSet = p.hi && p.hi.idx ? new Set(p.hi.idx) : null, hq = p.hi ? A.clamp((t - p.hi.at) / 0.8) : 0;
      S.items.forEach((e, i) => {
        const q = A.clamp((t - t0 - (i / n) * d) / 0.25);
        e.style.opacity = String(q);
        if (p.hi) { const k = hiSet ? hiSet.has(i) && hq > 0 : i >= n - hiN && (i - (n - hiN)) / hiN <= hq; const base = p.shape === 'dot' ? A.pal.ink : '#D9CFB6'; e.style.background = k ? hiC : base; e.style.transform = k && hiSet ? `translateY(${-14 * A.ease('out', hq)}px)` : 'none'; e.style.opacity = String(q * (k || hq === 0 ? 1 : 0.45)); }
        else e.style.transform = `translateY(${(1 - A.ease('out', q)) * -16}px)`;
      });
      A.fade(S.lab, (t - t0 - d * 0.5) / 0.4);
      if (S.hiLab) A.fade(S.hiLab, (t - p.hi.at) / 0.4);
      if (S.extra) { S.extra.forEach((e, i) => A.pop(e, (t - p.extra.at - i * 0.15) / 0.4)); A.fade(S.exLab, (t - p.extra.at - 0.3) / 0.4); }
    },
  };
})();
