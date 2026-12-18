// kinetic-atlas (v2) – 2–3 dữ kiện nối bằng một đường cam trên nền atlas. GIỚI HẠN: profile.budget.maxUses (8/tập), không hai shot liền.
// Dùng cho so sánh 2–3 mốc/số ngắn khi không có B-roll phù hợp; số đơn lẻ → wk-big-stat, ảnh tư liệu → wk-photo-card.
// params: { heading, index:"FAKT 05", items:[["90 %","Anteil …"], …], variant:0..3, note }
import { addText, contours, easeOut, makeRule, revealWords } from './wk-kit.mjs';

const LAYOUT = [[[158, 485], [836, 480], [1320, 590]], [[160, 424], [641, 594], [1124, 764]], [[160, 420], [848, 630], [1335, 785]], [[162, 451], [725, 515], [1272, 596]]];

window.DOC_GFX['kinetic-atlas'] = {
  build(root, p, A) {
    const pal = A.pal, index = Number(String(p.index || '').replace(/\D/g, '') || 0), variant = (p.variant ?? index) % 4;
    root.style.background = `radial-gradient(ellipse at 67% 43%, ${pal.bgSoft} 0%, ${pal.bg} 56%, ${pal.desk} 100%)`;
    const draw = contours(root, pal.accent, variant);
    const heading = revealWords(root, p.heading || '', 146, 176, `width:1500px;font:680 78px/.98 var(--family);letter-spacing:-.05em;color:${pal.ink}`);
    addText(root, p.index || 'WELTKOMPASS', 149, 106, `font:660 22px var(--family);letter-spacing:.2em;color:${pal.accent}`);
    const rule = makeRule(root, 150, 310, 360, pal.accent);
    const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0' }, root);
    const pos = LAYOUT[variant];
    const entries = (p.items || []).slice(0, 3).map(([name, detail], i) => {
      const [x, y] = pos[i];
      const block = addText(root, '', x, y, `width:460px;color:${pal.ink}`);
      const tag = document.createElement('div'); tag.textContent = name;
      tag.style.cssText = `font:680 ${name.length > 14 ? 50 : 82}px/.92 var(--family);letter-spacing:-.055em;color:${i === 0 ? pal.ink : pal.accent}`;
      const body = document.createElement('div'); body.textContent = detail;
      body.style.cssText = `margin-top:19px;font:450 30px/1.25 var(--family);max-width:430px;color:${pal.muted}`;
      block.append(tag, body);
      const dot = A.svgEl('circle', { cx: x + 4, cy: y - 26, r: 5, fill: pal.accent }, svg);
      return { block, dot, x, y };
    });
    const a = entries[0], b = entries.at(-1);
    const d = variant === 1 ? `M ${a.x + 4} ${a.y - 26} H ${b.x - 83} Q ${b.x + 4} ${a.y - 26} ${b.x + 4} ${b.y - 26}`
      : variant === 3 ? `M ${a.x + 4} ${a.y - 26} L ${b.x - 103} ${b.y - 26} H ${b.x + 4}`
        : `M ${a.x + 4} ${a.y - 26} C ${a.x + 405} ${a.y - 158} ${b.x - 205} ${b.y - 76} ${b.x + 4} ${b.y - 26}`;
    const curve = A.svgEl('path', { d, fill: 'none', stroke: pal.accent, 'stroke-width': 2, opacity: 0.6 }, svg);
    if (p.note) addText(root, p.note, 150, 969, `font:470 21px var(--family);color:${pal.muted}`);
    return { draw, heading, rule, entries, curve };
  },
  update(S, t, A, shot) {
    const u = t - shot.start;
    S.draw(u + shot.start * 0.07);
    S.heading(u);
    S.rule((u - 0.18) / 0.95);
    A.drawOn(S.curve, easeOut((u - 0.52) / 1.6));
    S.entries.forEach(({ block, dot }, i) => {
      const q = easeOut((u - 0.32 - i * 0.58) / 1.1);
      block.style.opacity = q; block.style.transform = `translateY(${(1 - q) * 42}px)`; dot.style.opacity = q;
    });
  },
};
