// sp-quote – Trích dẫn kiểu báo chí Đức (Editorial), hỗ trợ staggered reveal theo đúng nhịp giọng đọc.
// params: { badge, kicker, quote, at, sub, subAt, sub2, sub2At }
import { at, editorialBackdrop, easeOut, el, mix, rgba, smooth } from './sp-kit.mjs';

window.DOC_GFX['sp-quote'] = {
  build(root, p, A, shot) {
    const pal = A.pal;
    const accent = p.accent || pal.accent;
    editorialBackdrop(root, pal, !!(shot.bg || shot.asset));

    const meta = el(
      root,
      `position:absolute;left:96px;top:68px;right:96px;display:flex;justify-content:space-between;align-items:center;` +
        `font:600 18px var(--family);letter-spacing:.2em;text-transform:uppercase;color:${pal.muted};opacity:0`
    );
    el(meta, `color:${accent}`, p.badge || 'DOSSIER');
    el(meta, '', p.kicker || 'VERDECKTER NARZISSMUS');

    const wrap = el(
      root,
      'position:absolute;left:160px;right:180px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:center;transform-origin:left center'
    );

    const bar = el(
      wrap,
      `position:absolute;left:-44px;top:50%;transform:translateY(-50%) scaleY(0);width:4px;height:340px;background:${accent};transform-origin:top`
    );

    const quoteBox = el(
      wrap,
      `font:700 84px/1.14 Georgia, 'Times New Roman', serif;letter-spacing:-.015em;color:${pal.ink};max-width:1440px`
    );

    const words = String(p.quote || '').split(/\s+/).filter(Boolean).map((w, i) => {
      if (i) quoteBox.append(' ');
      const span = document.createElement('span');
      span.textContent = w;
      span.style.cssText = 'display:inline-block;opacity:0;transform:translateY(16px)';
      quoteBox.append(span);
      return span;
    });

    const sub = p.sub
      ? el(
          wrap,
          `margin-top:36px;max-width:1180px;font:400 33px/1.4 var(--family);color:${rgba(pal.ink, 0.78)};opacity:0;transform:translateY(12px)`,
          p.sub
        )
      : null;

    const sub2 = p.sub2
      ? el(
          wrap,
          `margin-top:18px;max-width:1180px;padding-left:20px;border-left:3px solid ${accent};` +
            `font:600 31px/1.38 var(--family);color:${pal.ink};opacity:0;transform:translateY(12px)`,
          p.sub2
        )
      : null;

    // Đường tiến độ mảnh dưới đáy tạo nhịp động tinh tế chống đứng hình
    const progress = el(
      root,
      `position:absolute;left:96px;bottom:54px;width:1728px;height:2px;background:${accent};transform-origin:left;transform:scaleX(0);opacity:0.75`
    );

    const tQuote = at(p.at, shot, 0.25);
    const defaultSubAt = tQuote + Math.min(1.6, words.length * 0.08 + 0.35);
    const tSub = typeof p.subAt === 'number' ? p.subAt : defaultSubAt;
    const tSub2 = typeof p.sub2At === 'number' ? p.sub2At : tSub + 2.6;

    return { meta, wrap, bar, words, sub, sub2, progress, tQuote, tSub, tSub2 };
  },
  update(S, t, A, shot) {
    const u = t - shot.start;
    const dur = Math.max(0.1, shot.end - shot.start);
    const prog = Math.max(0, Math.min(1, u / dur));

    S.meta.style.opacity = easeOut(u / 0.35);
    S.bar.style.transform = `translateY(-50%) scaleY(${smooth(u / 0.55)})`;
    // Subtle slow drift để khung hình không bao giờ chết cứng
    S.wrap.style.transform = `scale(${mix(1.0, 1.022, prog)})`;
    S.progress.style.transform = `scaleX(${prog})`;

    const kq = t - S.tQuote;
    S.words.forEach((span, i) => {
      const q = easeOut((kq - i * 0.09) / 0.36);
      span.style.opacity = q;
      span.style.transform = `translateY(${(1 - q) * 16}px)`;
    });

    if (S.sub) {
      const sq = easeOut((t - S.tSub) / 0.48);
      S.sub.style.opacity = sq;
      S.sub.style.transform = `translateY(${(1 - sq) * 12}px)`;
    }
    if (S.sub2) {
      const s2q = easeOut((t - S.tSub2) / 0.48);
      S.sub2.style.opacity = s2q;
      S.sub2.style.transform = `translateY(${(1 - s2q) * 12}px)`;
    }
  },
};
