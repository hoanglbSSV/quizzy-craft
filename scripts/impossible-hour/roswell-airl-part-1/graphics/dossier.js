/* dossier (riêng tập Roswell/Airl) – một trang giấy minh hoạ (rõ là đồ hoạ, không giả tài liệu thật): tiêu đề mono,
   các dòng chữ gõ dần đúng lúc giọng đọc nói tới, dòng có thể kèm dấu ✕ ("NO RECORDS"), con dấu đỏ đập xuống ở từ chốt.
   params: heading, lines[{text, at, mark?: "x"|"check", dur?}], stamp {text, at}, side "left"|"center", tag (chữ nhỏ trên trang)
   Nội dung là DIỄN GIẢI (paraphrase) – shot phải có note ghi rõ. */
(function () {
  const PAPER = '#E6DFCD', INK = '#1d1b17';
  DOC_GFX['dossier'] = {
    build(root, p, A) {
      const S = { p, lines: [] };
      A.grid(root, { step: 120, op: 0.03 });
      const w = 1080, h = 820, x = p.side === 'left' ? 160 : (1920 - w) / 2, y = 140;
      S.page = A.el('', root);
      S.page.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;box-sizing:border-box;padding:70px 84px;background:${PAPER};color:${INK};box-shadow:0 30px 70px rgba(0,0,0,.75), inset 0 0 120px rgba(120,100,60,.3);transform-origin:50% 60%`;
      const tag = A.el('', S.page, p.tag || 'ILLUSTRATIVE PARAPHRASE');
      tag.style.cssText = `font:600 22px/1 ${A.monoFont};letter-spacing:.24em;color:${A.pal.accent};margin-bottom:26px`;
      const hd = A.el('', S.page, p.heading || '');
      hd.style.cssText = `font:700 64px/1.05 ${A.titleFont};letter-spacing:.02em;color:${INK};padding-bottom:20px;border-bottom:3px solid ${INK};margin-bottom:34px`;
      (p.lines || []).forEach((ln) => {
        const row = A.el('', S.page); row.style.cssText = 'display:flex;align-items:flex-start;gap:20px;margin-bottom:26px';
        let mk = null;
        if (ln.mark) {
          mk = A.el('', row, ln.mark === 'x' ? '✕' : '✓');
          mk.style.cssText = `flex:none;width:46px;height:46px;margin-top:2px;border-radius:50%;background:${ln.mark === 'x' ? A.pal.accent : '#3c7a5a'};color:#f4efe2;font:700 28px/46px ${A.bodyFont};text-align:center;opacity:0`;
        }
        const tx = A.el('', row); tx.style.cssText = `font:500 38px/1.3 ${A.monoFont};color:${INK};white-space:pre-wrap`;
        S.lines.push({ ln, tx, mk });
      });
      if (p.stamp) {
        S.stamp = A.el('', root, p.stamp.text);
        S.stamp.style.cssText = `position:absolute;left:${x + w - 560}px;top:${y + h - 270}px;width:520px;text-align:center;padding:14px 0;border:9px solid ${A.pal.accent};border-radius:14px;font:700 120px/1 ${A.titleFont};letter-spacing:.1em;color:${A.pal.accent};opacity:0;background:rgba(230,223,205,.0)`;
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      const q = A.clamp((t - shot.start) / 0.6), k = A.clamp((t - shot.start) / Math.max(1, shot.end - shot.start));
      S.page.style.opacity = String(q);
      S.page.style.transform = `translateY(${(1 - A.ease('out', q)) * 40}px) rotate(${-0.8 + 0.4 * k}deg) scale(${1 + 0.035 * A.ease('inOutSine', k)})`;
      S.lines.forEach(({ ln, tx, mk }) => {
        const d = ln.dur ?? Math.min(1.6, 0.035 * ln.text.length), n = Math.round(ln.text.length * A.clamp((t - ln.at) / d));
        tx.textContent = ln.text.slice(0, n) + (n > 0 && n < ln.text.length ? '▌' : '');
        if (mk) { const mq = A.clamp((t - ln.at - d) / 0.25); mk.style.opacity = String(mq); mk.style.transform = `scale(${1.6 - 0.6 * mq})`; }
      });
      if (S.stamp) {
        const sq = A.clamp((t - p.stamp.at) / 0.18);
        S.stamp.style.opacity = String(sq * 0.9);
        S.stamp.style.transform = `rotate(-9deg) scale(${2.2 - 1.2 * sq})`;
      }
    },
  };
})();
