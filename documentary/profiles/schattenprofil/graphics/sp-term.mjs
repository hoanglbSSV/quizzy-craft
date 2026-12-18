// sp-term – Trang định nghĩa kiểu sách tâm lý học (staggered reveal theo đúng mốc giọng đọc từng cột).
// params: { kicker, term, at, definition, defAt, steps: [{ code, label, desc, at }] }
import { at, editorialBackdrop, easeOut, el, mix, rgba, smooth } from './sp-kit.mjs';

window.DOC_GFX['sp-term'] = {
  build(root, p, A, shot) {
    const pal = A.pal;
    const accent = p.accent || pal.accent;
    editorialBackdrop(root, pal, !!shot.asset);

    const wrap = el(
      root,
      'position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 150px;transform-origin:left center'
    );

    const kicker = el(
      wrap,
      `font:700 20px var(--family);letter-spacing:.26em;text-transform:uppercase;color:${accent};margin-bottom:16px;opacity:0`,
      p.kicker || 'BEGRIFF · PSYCHOLOGIE'
    );
    const term = el(
      wrap,
      `font:700 104px/1.02 Georgia, 'Times New Roman', serif;letter-spacing:-.02em;color:${pal.ink};opacity:0;transform:translateY(16px)`,
      p.term || ''
    );
    const rule = el(
      wrap,
      `width:100%;max-width:1620px;height:1px;background:${rgba(pal.ink, 0.22)};margin:30px 0;transform-origin:left;transform:scaleX(0)`
    );
    const def = p.definition
      ? el(
          wrap,
          `max-width:1320px;font:400 36px/1.4 var(--family);color:${rgba(pal.ink, 0.84)};opacity:0;transform:translateY(12px)`,
          p.definition
        )
      : null;

    const stepsWrap = (p.steps && p.steps.length)
      ? el(
          wrap,
          `margin-top:50px;display:grid;grid-template-columns:repeat(${Math.min(4, p.steps.length)}, 1fr);gap:44px`
        )
      : null;

    const tTerm = at(p.at, shot, 0.14);
    const tDef = typeof p.defAt === 'number' ? p.defAt : tTerm + 0.35;

    const stepNodes = (p.steps || []).map((st, idx) => {
      const col = el(
        stepsWrap,
        `padding-top:22px;border-top:3px solid ${rgba(pal.ink, 0.28)};opacity:0;transform:translateY(18px)`
      );
      if (st.code) {
        el(col, `font:700 34px Georgia, 'Times New Roman', serif;color:${accent};margin-bottom:10px`, st.code);
      }
      el(col, `font:700 28px var(--family);color:${pal.ink};margin-bottom:8px`, st.label || '');
      if (st.desc) {
        el(col, `font:400 24px/1.4 var(--family);color:${pal.muted}`, st.desc);
      }
      const stepTime = typeof st.at === 'number' ? st.at : (tDef + 0.8 + idx * 1.4);
      return { col, stepTime, accent, mutedBorder: rgba(pal.ink, 0.32) };
    });

    const progress = el(
      root,
      `position:absolute;left:96px;bottom:54px;width:1728px;height:2px;background:${accent};transform-origin:left;transform:scaleX(0);opacity:0.75`
    );

    return { wrap, kicker, term, rule, def, stepNodes, progress, tTerm, tDef };
  },
  update(S, t, A, shot) {
    const u = t - shot.start;
    const dur = Math.max(0.1, shot.end - shot.start);
    const prog = Math.max(0, Math.min(1, u / dur));

    S.wrap.style.transform = `scale(${mix(1.0, 1.018, prog)})`;
    S.progress.style.transform = `scaleX(${prog})`;

    S.kicker.style.opacity = easeOut(u / 0.35);

    const kTerm = t - S.tTerm;
    const tq = easeOut(kTerm / 0.42);
    S.term.style.opacity = tq;
    S.term.style.transform = `translateY(${(1 - tq) * 16}px)`;
    S.rule.style.transform = `scaleX(${smooth((kTerm - 0.14) / 0.5)})`;

    if (S.def) {
      const dq = easeOut((t - S.tDef) / 0.45);
      S.def.style.opacity = dq;
      S.def.style.transform = `translateY(${(1 - dq) * 12}px)`;
    }

    // Xác định cột mới nhất đang được nói tới để nhấn viền đỏ sắc nét
    let activeIdx = -1;
    S.stepNodes.forEach((s, idx) => { if (t >= s.stepTime) activeIdx = idx; });

    S.stepNodes.forEach((s, idx) => {
      const sq = easeOut((t - s.stepTime) / 0.45);
      s.col.style.opacity = sq;
      s.col.style.transform = `translateY(${(1 - sq) * 18}px)`;
      s.col.style.borderTopColor = idx === activeIdx ? s.accent : s.mutedBorder;
    });
  },
};
