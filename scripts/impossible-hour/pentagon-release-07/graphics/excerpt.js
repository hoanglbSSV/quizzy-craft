/* excerpt (chép từ tập Pentagon Release 08, dùng trong Release 07) – thẻ trích dẫn đặt chữ lại (KHÔNG giả trang tài liệu): mã tài liệu nhỏ phía trên,
   câu trích hiện dần, bút dạ quang vàng quét qua cụm quan trọng đúng lúc giọng đọc tới.
   mode "quote":    params tag, pre, mark, post, at, markAt, markDur, small
   mode "redacted": params tag, at, lines[{bar: 0..1 độ dài vạch đen, label?, labelAt?} | {text, blur, revealAt?, markAt?}]
                    (minh hoạ "dòng không bị bôi đen": chữ mờ tới revealAt rồi rõ dần + tô vàng ở markAt) */
(function () {
  const HL = 'rgba(255,216,74,0.92)';
  DOC_GFX['excerpt'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 120, op: 0.025 });
      const card = (S.card = A.el('', root));
      const w = p.mode === 'redacted' ? 1260 : 1380;
      card.style.cssText = `position:absolute;left:${(1920 - w) / 2}px;top:${p.mode === 'redacted' ? 290 : 250}px;width:${w}px;box-sizing:border-box;padding:64px 80px 70px;background:#ECE5D2;color:#1b1914;box-shadow:0 30px 80px rgba(0,0,0,.7), inset 0 0 140px rgba(120,96,50,.22);border-left:10px solid ${A.pal.accent}`;
      const tag = A.el('', card, p.tag || '');
      tag.style.cssText = `font:600 24px/1 ${A.monoFont};letter-spacing:.2em;color:${A.pal.accent};margin-bottom:38px`;
      if (p.mode === 'redacted') {
        S.rows = (p.lines || []).map((ln) => {
          const row = A.el('', card); row.style.cssText = `position:relative;${ln.text ? '' : 'height:50px;'}margin-bottom:16px`;
          if (ln.text) {
            const tx = A.el('', row); tx.style.cssText = `font:600 36px/1.35 ${A.monoFont};color:#1b1914`;
            const sp = A.el('', tx, ln.text); sp.style.cssText = `background-image:linear-gradient(${HL},${HL});background-repeat:no-repeat;background-size:0% 90%;background-position:0 60%;padding:0 4px`;
            return { ln, tx, sp };
          }
          const bar = A.el('', row); bar.style.cssText = `position:absolute;left:0;top:4px;height:42px;width:${(ln.bar || 0.7) * 100}%;background:#0c0c0c`;
          let lab = null;
          if (ln.label) { lab = A.el('', row, ln.label); lab.style.cssText = `position:absolute;left:24px;top:14px;font:700 26px/1 ${A.monoFont};letter-spacing:.14em;color:${A.pal.warn};opacity:0`; }
          return { ln, bar, lab };
        });
      } else {
        const tx = (S.tx = A.el('', card));
        tx.style.cssText = `font:500 ${p.small ? 46 : 64}px/1.38 ${A.monoFont};color:#1b1914`;
        S.pre = A.el('', tx); S.pre.style.display = 'inline';
        S.mark = A.el('', tx); S.mark.style.cssText = `display:inline;font-weight:700;background-image:linear-gradient(${HL},${HL});background-repeat:no-repeat;background-position:0 60%;background-size:0% 88%;padding:0 4px`;
        S.post = A.el('', tx); S.post.style.display = 'inline';
        S.full = (p.pre || '') + (p.mark || '') + (p.post || '');
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, t0 = p.at ?? shot.start;
      const q = A.clamp((t - t0) / 0.5), k = A.clamp((t - shot.start) / Math.max(1, shot.end - shot.start));
      S.card.style.opacity = String(q);
      S.card.style.transform = `translateY(${(1 - A.ease('out', q)) * 30}px) scale(${1 + 0.03 * A.ease('inOutSine', k)})`;
      if (p.mode === 'redacted') {
        S.rows.forEach((r, i) => {
          const rq = A.clamp((t - t0 - 0.1 - i * 0.08) / 0.3);
          if (r.bar) { r.bar.style.transformOrigin = 'left'; r.bar.style.transform = `scaleX(${A.ease('out', rq)})`; if (r.lab) A.fade(r.lab, (t - (r.ln.labelAt ?? 1e9)) / 0.3); return; }
          r.tx.style.opacity = String(rq);
          const rv = r.ln.revealAt != null ? A.clamp((t - r.ln.revealAt) / 0.9) : 0;
          r.sp.style.filter = r.ln.blur ? `blur(${(1 - rv) * 9}px)` : 'none';
          const mq = r.ln.markAt != null ? A.ease('inOut', (t - r.ln.markAt) / 1.2) : 0;
          r.sp.style.backgroundSize = `${mq * 100}% 90%`;
        });
        return;
      }
      // chữ gõ nhanh trong 0.9s đầu, phần mark luôn có (để bút dạ quét)
      const n = Math.round(S.full.length * A.clamp((t - t0) / 0.9));
      const pre = p.pre || '', mark = p.mark || '', post = p.post || '';
      S.pre.textContent = pre.slice(0, n);
      S.mark.textContent = mark.slice(0, Math.max(0, n - pre.length));
      S.post.textContent = post.slice(0, Math.max(0, n - pre.length - mark.length));
      const mq = A.ease('inOut', (t - (p.markAt ?? t0 + 1)) / (p.markDur || 1.2));
      S.mark.style.backgroundSize = `${mq * 100}% 88%`;
    },
  };
})();
