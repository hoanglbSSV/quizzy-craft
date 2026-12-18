// wk-chapter – thẻ mở chương trên nền B-roll: kicker "KAPITEL 2" + vạch cam + tiêu đề lớn + phụ đề.
// Shot nên có "chapterMark" (→ timestamps.txt). params: { kicker:"KAPITEL 2", title:"Feuer und Eis", subtitle:"…", place:"WELTKOMPASS / ISLAND" }
import { addText, easeOut, makeRule, revealWords, scrim, smooth } from './wk-kit.mjs';

window.DOC_GFX['wk-chapter'] = {
  build(root, p, A) {
    const pal = A.pal, x = 150, y = 560;
    const sc = scrim(root, pal.bg, 'bottom', 0.95), side = scrim(root, pal.bg, 'left', 0.55);
    const place = addText(root, p.place || 'WELTKOMPASS', x, 104, `font:650 20px var(--family);letter-spacing:.2em;color:${pal.ink};opacity:.85`);
    const kicker = addText(root, p.kicker || '', x, y - 84, `font:650 26px var(--family);letter-spacing:.26em;color:${pal.accent}`);
    const rule = makeRule(root, x, y - 36, 420, pal.accent);
    const title = revealWords(root, p.title || '', x, y, `width:1620px;font:700 128px/.94 var(--family);letter-spacing:-.05em;color:${pal.ink}`);
    const sub = p.subtitle ? addText(root, p.subtitle, x + 4, y + 158, `max-width:1100px;font:450 38px/1.2 var(--family);color:${pal.ink};opacity:0`) : null;
    return { sc, side, place, kicker, rule, title, sub };
  },
  update(S, t, A, shot) {
    const u = t - shot.start;
    S.sc.style.opacity = S.side.style.opacity = smooth(u / 0.6);
    S.place.style.opacity = 0.85 * easeOut((u - 0.1) / 0.5);
    S.kicker.style.opacity = easeOut((u - 0.15) / 0.45);
    S.rule((u - 0.2) / 1.0);
    S.title(u - 0.35);
    if (S.sub) { const q = easeOut((u - 1.0) / 0.6); S.sub.style.opacity = q * 0.92; S.sub.style.transform = `translateY(${(1 - q) * 18}px)`; }
  },
};
