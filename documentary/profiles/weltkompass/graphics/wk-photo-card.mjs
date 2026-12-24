// wk-photo-card – ảnh tư liệu (Commons…) trong khung nổi trên nền B-roll. Cách DUY NHẤT để ảnh tĩnh lên hình ở v2.
// Shot: { kind:"graphic", graphic:"wk-photo-card", bg:"<clip B-roll>", bgDim:0.5, media:{ photo:"<asset ảnh>" }, params:{…} }
// params: { kicker:"THINGVELLIR · 1930", title:"…", side:"left"|"right" (phía đặt ẢNH), focal:[x,y] (điểm giữ trong khung),
//           credit:"…" (mặc định lấy credit của asset ảnh), at:"@từ" (lúc ảnh vào) }
// Phẳng, không nghiêng: ảnh có viền sáng mảnh + bóng mềm lớn, đẩy rất chậm bên trong khung.
import { addText, at, easeOut, makeRule, revealWords, scrim, smooth } from './wk-kit.mjs';

const BOX_W = 940, BOX_H = 660, TOP = 210;

window.DOC_GFX['wk-photo-card'] = {
  build(root, p, A, shot) {
    const pal = A.pal, photoLeft = p.side !== 'right';
    const sc = scrim(root, pal.bg, photoLeft ? 'right' : 'left', 0.85);
    const img = A.media(shot, 'photo');
    const ar = img ? img.naturalWidth / img.naturalHeight : 4 / 3;
    const w = Math.round(ar >= BOX_W / BOX_H ? BOX_W : BOX_H * ar), h = Math.round(ar >= BOX_W / BOX_H ? BOX_W / ar : BOX_H);
    const x = photoLeft ? 150 : 1920 - 150 - w, y = TOP + Math.round((BOX_H - h) / 2);
    const card = addText(root, '', x, y, `width:${w}px;height:${h}px;overflow:hidden;background:${pal.bgSoft};`
      + 'outline:1px solid rgba(244,237,218,.55);outline-offset:-1px;box-shadow:0 40px 110px rgba(3,9,18,.62),0 8px 26px rgba(3,9,18,.45)');
    if (img) {
      const [fx, fy] = p.focal || [0.5, 0.5];
      img.style.cssText = `position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:${fx * 100}% ${fy * 100}%;transform-origin:${fx * 100}% ${fy * 100}%`;
      card.append(img);
    } else {
      const m = shot.media && shot.media.photo;
      card.style.cssText += `;display:flex;align-items:center;justify-content:center;font:600 24px var(--family);color:${pal.muted};outline:2px dashed ${pal.accent}`;
      card.textContent = `FOTO FEHLT · ${m ? m.file : 'media.photo'}`;
    }
    // cột chữ bên cạnh ảnh, căn đỉnh với ảnh
    const cx = photoLeft ? x + w + 72 : 150, cw = Math.max(420, (photoLeft ? 1920 - 150 - cx : x - 72 - 150));
    const col = `width:${cw}px`;
    const kicker = p.kicker ? addText(root, p.kicker, cx, y + 6, `${col};font:650 23px var(--family);letter-spacing:.2em;color:${pal.accent}`) : null;
    const rule = makeRule(root, cx, y + 52, 96, pal.accent);
    const title = revealWords(root, p.title || '', cx, y + 82, `${col};font:680 58px/1.06 var(--family);letter-spacing:-.03em;color:${pal.ink}`, { stagger: 0.014 });
    const credit = p.credit ?? (shot.media && shot.media.photo && shot.media.photo.credit);
    const prefix = p.creditPrefix || 'Foto';
    const cred = credit ? addText(root, `${prefix}: ${credit}`, photoLeft ? x : x, y + h + 18, `width:${w}px;font:500 19px var(--family);color:rgba(244,237,218,.72);text-align:${photoLeft ? 'left' : 'right'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis`) : null;
    return { sc, card, img, kicker, rule, title, cred, t0: at(p.at, shot, 0.25) };
  },
  update(S, t, A, shot) {
    const u = t - shot.start, k = t - S.t0, p = (t - shot.start) / (shot.end - shot.start);
    S.sc.style.opacity = smooth(u / 0.45);
    const q = easeOut(k / 0.9);
    S.card.style.opacity = smooth(k / 0.35);
    S.card.style.transform = `translateY(${(1 - q) * 46}px) scale(${1.035 - 0.035 * q})`;
    if (S.img) S.img.style.transform = `scale(${1.02 + 0.06 * smooth(p)})`;   // đẩy chậm trong khung
    if (S.kicker) S.kicker.style.opacity = easeOut((k - 0.35) / 0.5);
    S.rule((k - 0.45) / 0.7);
    S.title(k - 0.55);
    if (S.cred) S.cred.style.opacity = easeOut((k - 0.9) / 0.5) * 0.95;
  },
};
