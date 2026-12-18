// sp-chat – Giả lập màn hình WhatsApp Dark Mode thật ngoài đời, hỗ trợ mốc thời gian riêng cho từng tin nhắn & cột phân tích.
import { at, editorialBackdrop, easeOut, el, rgba } from './sp-kit.mjs';

window.DOC_GFX['sp-chat'] = {
  build(root, p, A, shot) {
    const pal = A.pal;
    const accent = p.accent || pal.accent;
    editorialBackdrop(root, pal, !!shot.asset);

    const layout = el(
      root,
      'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:76px;padding:0 120px'
    );

    const phone = el(
      layout,
      'width:780px;border-radius:18px;background:#0B141A;border:1px solid rgba(255,255,255,0.1);' +
        'box-shadow:0 28px 60px rgba(0,0,0,0.65);overflow:hidden;flex-shrink:0'
    );

    const bar = el(
      phone,
      'display:flex;align-items:center;gap:18px;padding:20px 28px;background:#1F2C34;border-bottom:1px solid rgba(255,255,255,0.06)'
    );
    el(
      bar,
      'width:44px;height:44px;border-radius:50%;background:#374151;display:flex;align-items:center;justify-content:center;' +
        'font:700 20px var(--family);color:#E5E7EB',
      String(p.header || 'M')[0].toUpperCase()
    );
    const headerInfo = el(bar, 'display:flex;flex-direction:column');
    const [namePart, timePart] = String(p.header || 'Mutter · Heute').split('·').map((s) => s.trim());
    el(headerInfo, 'font:600 24px var(--family);color:#E9EDEF', namePart || 'Kontakt');
    el(headerInfo, 'font:400 16px var(--family);color:#8696A0', timePart || 'zuletzt online heute');

    const body = el(phone, 'padding:30px 28px 36px;display:flex;flex-direction:column;gap:16px;min-height:420px');

    const t0 = at(p.at, shot, 0.25);
    let noteText = '';
    const items = (p.messages || []).map((m, idx) => {
      const right = m.side === 'right';
      if (m.flag) noteText = m.flag;
      const row = el(
        body,
        `display:flex;flex-direction:column;align-items:${right ? 'flex-end' : 'flex-start'};opacity:0;transform:translateY(14px)`
      );
      const bubble = el(
        row,
        `max-width:82%;padding:16px 20px 12px;border-radius:12px;` +
          (right
            ? 'border-top-right-radius:2px;background:#005C4B;color:#E9EDEF;'
            : `border-top-left-radius:2px;background:#202C33;color:#E9EDEF;${m.flag ? `border-left:4px solid ${accent};` : ''}`) +
          'font:400 26px/1.38 var(--family)'
      );
      el(bubble, '', m.text || '');
      if (m.time) {
        el(bubble, 'margin-top:6px;text-align:right;font:400 15px var(--family);color:rgba(233,237,239,0.58)', m.time + (right ? ' ✓✓' : ''));
      }
      const msgTime = typeof m.at === 'number' ? m.at : t0 + idx * 2.2;
      return { row, msgTime };
    });

    const side = el(layout, 'width:520px;display:flex;flex-direction:column;gap:18px;opacity:0;transform:translateX(16px)');
    el(side, `font:700 18px var(--family);letter-spacing:.22em;text-transform:uppercase;color:${accent}`, p.tag || 'ANALYSE');
    el(side, `width:56px;height:3px;background:${accent}`);
    el(
      side,
      `font:700 40px/1.2 Georgia, 'Times New Roman', serif;color:${pal.ink}`,
      noteText || 'Schuldgefühle statt direkter Forderung.'
    );
    el(
      side,
      `font:400 24px/1.45 var(--family);color:${rgba(pal.ink, 0.68)}`,
      p.noteDetail ?? 'Kein offener Vorwurf — nur ein leiser Satz, der dich innerlich sofort unter Druck setzt.'
    );

    const lastMsgTime = items.length ? items[items.length - 1].msgTime : t0;
    const tSide = typeof p.noteAt === 'number' ? p.noteAt : lastMsgTime + 1.2;

    return { phone, items, side, tSide };
  },
  update(S, t, A, shot) {
    const u = t - shot.start;
    S.phone.style.opacity = easeOut(u / 0.3);

    for (const item of S.items) {
      const q = easeOut((t - item.msgTime) / 0.38);
      item.row.style.opacity = q;
      item.row.style.transform = `translateY(${(1 - q) * 14}px)`;
    }
    const sq = easeOut((t - S.tSide) / 0.45);
    S.side.style.opacity = sq;
    S.side.style.transform = `translateX(${(1 - sq) * 16}px)`;
  },
};
