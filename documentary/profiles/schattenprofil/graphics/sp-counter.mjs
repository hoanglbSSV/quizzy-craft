// sp-counter – Bảng đối chiếu phản đòn kiểu báo chí: hiện NICHT SAGEN trước, đến đúng mốc thoại mới trượt khối giấy ngà RUHIGE GRENZE lên.
// params: { kicker, avoidLabel, avoid, avoidAt, replyLabel, reply, replyAt, note, noteAt }
import { at, editorialBackdrop, easeOut, el, mix, rgba } from './sp-kit.mjs';

window.DOC_GFX['sp-counter'] = {
  build(root, p, A, shot) {
    const pal = A.pal;
    const accent = p.accent || pal.accent;
    editorialBackdrop(root, pal, !!shot.asset);

    const wrap = el(
      root,
      'position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 160px;transform-origin:left center'
    );

    const kicker = el(
      wrap,
      `font:700 20px var(--family);letter-spacing:.26em;text-transform:uppercase;color:${pal.muted};margin-bottom:28px;opacity:0`,
      p.kicker || 'GEGENREAKTION · KLARE GRENZE'
    );

    const avoidBox = p.avoid
      ? el(
          wrap,
          `padding:18px 0 24px 28px;border-left:3px solid ${accent};margin-bottom:34px;opacity:0;transform:translateY(14px)`
        )
      : null;
    if (avoidBox) {
      el(avoidBox, `font:700 17px var(--family);letter-spacing:.2em;color:${accent};margin-bottom:8px`, p.avoidLabel ?? 'NICHT SAGEN');
      el(
        avoidBox,
        `font:400 34px/1.34 Georgia, 'Times New Roman', serif;color:${rgba(pal.ink, 0.72)};text-decoration:line-through;text-decoration-color:${accent}`,
        p.avoid
      );
    }

    const replyBox = el(
      wrap,
      `padding:44px 52px;background:${pal.paper};border-left:8px solid ${accent};` +
        `box-shadow:0 24px 54px rgba(0,0,0,0.45);opacity:0;transform:translateY(26px)`
    );
    el(replyBox, 'font:700 17px var(--family);letter-spacing:.22em;color:#57534E;margin-bottom:16px', p.replyLabel ?? 'RUHIGE GRENZE · DEINE ANTWORT');

    const replyText = el(replyBox, `font:700 46px/1.24 Georgia, 'Times New Roman', serif;color:#111214`);
    const replyWords = String(p.reply || '').split(/\s+/).filter(Boolean).map((w, i) => {
      if (i) replyText.append(' ');
      const sp = document.createElement('span');
      sp.textContent = w;
      sp.style.cssText = 'display:inline-block;opacity:0;transform:translateY(10px)';
      replyText.append(sp);
      return sp;
    });

    const note = p.note
      ? el(
          wrap,
          `margin-top:26px;font:500 26px/1.35 var(--family);color:${pal.muted};opacity:0;transform:translateY(10px)`,
          p.note
        )
      : null;

    const progress = el(
      root,
      `position:absolute;left:96px;bottom:54px;width:1728px;height:2px;background:${accent};transform-origin:left;transform:scaleX(0);opacity:0.75`
    );

    const dur = Math.max(1, shot.end - shot.start);
    const tAvoid = at(p.avoidAt ?? p.at, shot, 0.2);
    const tReply = typeof p.replyAt === 'number' ? p.replyAt : shot.start + dur * 0.42;
    const tNote = typeof p.noteAt === 'number' ? p.noteAt : Math.min(shot.end - 2.2, tReply + 4.0);

    return { wrap, kicker, avoidBox, replyBox, replyWords, note, progress, tAvoid, tReply, tNote };
  },
  update(S, t, A, shot) {
    const u = t - shot.start;
    const dur = Math.max(0.1, shot.end - shot.start);
    const prog = Math.max(0, Math.min(1, u / dur));

    S.wrap.style.transform = `scale(${mix(1.0, 1.018, prog)})`;
    S.progress.style.transform = `scaleX(${prog})`;
    S.kicker.style.opacity = easeOut(u / 0.35);

    const rq = easeOut((t - S.tReply) / 0.5);
    if (S.avoidBox) {
      const aq = easeOut((t - S.tAvoid) / 0.42);
      // Khi câu phản đòn bật lên, câu bẫy dịu xuống một chút để mắt dồn hoàn toàn vào khối giấy ngà
      S.avoidBox.style.opacity = aq * mix(1.0, 0.52, rq);
      S.avoidBox.style.transform = `translateY(${(1 - aq) * 14}px)`;
    }

    S.replyBox.style.opacity = rq;
    S.replyBox.style.transform = `translateY(${(1 - rq) * 26}px)`;

    const kr = t - S.tReply - 0.1;
    S.replyWords.forEach((sp, i) => {
      const wq = easeOut((kr - i * 0.065) / 0.3);
      sp.style.opacity = wq;
      sp.style.transform = `translateY(${(1 - wq) * 10}px)`;
    });

    if (S.note) {
      const nq = easeOut((t - S.tNote) / 0.45);
      S.note.style.opacity = nq;
      S.note.style.transform = `translateY(${(1 - nq) * 10}px)`;
    }
  },
};
