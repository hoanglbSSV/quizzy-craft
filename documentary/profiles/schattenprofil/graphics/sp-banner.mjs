// sp-banner – Thẻ tiêu đề / cầu nối đè lên B-roll thật bằng flex-column chuẩn (tuyệt đối không bao giờ đè chữ kicker/title).
// params: { kicker, title, sub, kickerAt, titleAt, align: "center"|"left" }
import { at, easeOut, el, rgba, smooth } from './sp-kit.mjs';

window.DOC_GFX['sp-banner'] = {
  build(root, p, A, shot) {
    const pal = A.pal;
    const accent = p.accent || pal.accent;
    const left = p.align === 'left';

    // Scrim tối vừa phải để B-roll quay thật phía sau vẫn rõ đẹp mà chữ đọc sắc nét
    el(
      root,
      `position:absolute;inset:0;background:` +
        `linear-gradient(180deg, rgba(8,9,11,0.34) 0%, rgba(8,9,11,0.52) 52%, rgba(8,9,11,0.70) 100%)`
    );

    const stack = el(
      root,
      `position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;` +
        `align-items:${left ? 'flex-start' : 'center'};text-align:${left ? 'left' : 'center'};` +
        `padding:0 160px;gap:26px`
    );

    const kicker = p.kicker
      ? el(
          stack,
          `padding:8px 18px;background:${accent};color:${pal.ink};` +
            `font:700 22px/1 var(--family);letter-spacing:.22em;text-transform:uppercase;opacity:0;transform:translateY(14px)`,
          p.kicker
        )
      : null;

    const title = el(
      stack,
      `max-width:1440px;font:700 96px/1.08 Georgia, 'Times New Roman', serif;letter-spacing:-.02em;color:${pal.ink};` +
        `text-shadow:0 10px 34px rgba(0,0,0,0.65);opacity:0;transform:translateY(20px)`,
      p.title || ''
    );

    const rule = el(
      stack,
      `width:140px;height:4px;background:${accent};transform:scaleX(0);transform-origin:${left ? 'left' : 'center'}`
    );

    const sub = p.sub
      ? el(
          stack,
          `max-width:1080px;font:400 32px/1.38 var(--family);color:${rgba(pal.ink, 0.84)};opacity:0;transform:translateY(12px)`,
          p.sub
        )
      : null;

    const tKicker = at(p.kickerAt ?? p.at, shot, 0.4);
    const tTitle = typeof p.titleAt === 'number' ? p.titleAt : tKicker + 0.35;
    const tSub = typeof p.subAt === 'number' ? p.subAt : tTitle + 0.45;

    return { kicker, title, rule, sub, tKicker, tTitle, tSub };
  },
  update(S, t) {
    if (S.kicker) {
      const kq = easeOut((t - S.tKicker) / 0.42);
      S.kicker.style.opacity = kq;
      S.kicker.style.transform = `translateY(${(1 - kq) * 14}px)`;
    }
    const tq = easeOut((t - S.tTitle) / 0.48);
    S.title.style.opacity = tq;
    S.title.style.transform = `translateY(${(1 - tq) * 20}px)`;
    S.rule.style.transform = `scaleX(${smooth((t - S.tTitle - 0.2) / 0.45)})`;
    if (S.sub) {
      const sq = easeOut((t - S.tSub) / 0.42);
      S.sub.style.opacity = sq;
      S.sub.style.transform = `translateY(${(1 - sq) * 12}px)`;
    }
  },
};
