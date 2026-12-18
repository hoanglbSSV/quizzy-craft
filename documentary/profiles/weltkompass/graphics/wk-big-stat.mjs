// wk-big-stat – con số và nguồn trên nền B-roll hoặc ảnh full-bleed.
// params: { value:"90 %", label:"…", kicker:"FAKT 05 · ENERGIE", side:"left"|"right",
//           source:"…" (mặc định = nguồn của shot từ sourceIds; nhãn nguồn góc trên của engine được ẩn để không lặp),
//           bar:0..1, barLabel:"von 100 %", comparison:[{ label, fraction }], at:"@từ" }
import { gsap } from 'gsap';
import { at, easeOut, formatStat, parseStat, revealWords, rgba, smooth } from './wk-kit.mjs';

const el = (parent, css, text) => { const e = document.createElement('div'); e.style.cssText = css; if (text != null) e.textContent = text; parent.append(e); return e; };
const barEase = gsap.parseEase('power2.out');

window.DOC_GFX['wk-big-stat'] = {
  build(root, p, A, shot) {
    const pal = A.pal, right = p.side === 'right';
    el(root, `position:absolute;inset:0;background:linear-gradient(to ${right ? 'left' : 'right'},`
      + `${rgba(pal.bg, 0.65)}, ${rgba(pal.bg, 0.57)} 52%, ${rgba(pal.bg, 0.50)})`);
    const col = el(root, `position:absolute;top:0;height:1080px;width:860px;${right ? 'right' : 'left'}:150px;display:flex;flex-direction:column;justify-content:center;align-items:${right ? 'flex-end' : 'flex-start'};text-align:${right ? 'right' : 'left'}`);
    const kicker = p.kicker ? el(col, `font:650 24px var(--family);letter-spacing:.22em;color:${pal.accent};margin-bottom:10px`, p.kicker) : null;
    const st = parseStat(p.value);
    const num = el(col, `font:700 236px/1 var(--family);letter-spacing:-.05em;color:${pal.ink};white-space:nowrap;font-variant-numeric:tabular-nums`);
    const main = document.createElement('span'), unit = document.createElement('span');
    unit.style.cssText = `font-size:.36em;font-weight:650;letter-spacing:-.01em;color:${pal.accent};margin-left:.12em`;
    num.append(main, unit);
    if (st) { unit.textContent = st.post.trim(); st.post = ''; } else main.textContent = p.value;
    const labelBox = el(col, 'position:relative;width:860px;height:0;margin-top:22px');
    const label = revealWords(labelBox, p.label || '', 0, 0, `position:relative;width:820px;${right ? 'margin-left:auto' : ''};font:500 46px/1.16 var(--family);letter-spacing:-.012em;color:${pal.ink}`, { stagger: 0.012, dur: 0.5 });
    label.node.style.position = 'relative'; labelBox.style.height = 'auto';
    const rows = p.comparison ?? (p.bar == null ? [] : [{ fraction: p.bar, label: p.barLabel }]);
    const bars = rows.map(({ label, fraction }, index) => {
      const row = el(col, `width:600px;margin-top:${index ? '14' : '28'}px`);
      if (label) el(row, `font:600 22px var(--family);color:${pal.ink};margin-bottom:8px`, label);
      const track = el(row, `height:9px;border-radius:5px;background:${rgba(pal.ink, 0.24)}`);
      const fill = el(track, `height:100%;width:${100 * Math.max(0, Math.min(1, +fraction))}%;border-radius:inherit;`
        + `${right ? 'margin-left:auto;' : ''}transform-origin:${right ? 'right' : 'left'};background:${index ? pal.ink : pal.accent}`);
      return { row, fill };
    });
    const source = p.source ?? shot.source;
    const foot = source ? el(col, 'margin-top:32px') : null;
    let rule = null, src = null;
    if (foot) {
      rule = el(foot, `width:120px;height:2px;background:${pal.accent};transform-origin:${right ? 'right' : 'left'};${right ? 'margin-left:auto' : ''}`);
      src = el(foot, `margin-top:14px;font:500 22px var(--family);color:${pal.muted}`, `${A.P.look.sourceLabel || 'Quelle'}: ${source}`);
      const engineSrc = root.parentElement && root.parentElement.querySelector(':scope > .src');
      if (engineSrc && !p.source) engineSrc.style.display = 'none';
    }
    return { kicker, num, main, st, label, rule, src, bars, t0: at(p.at, shot, 0.35) };
  },
  update(S, t, A, shot) {
    const u = t - shot.start, k = t - S.t0;
    if (S.kicker) { const q = easeOut((u - 0.1) / 0.5); S.kicker.style.opacity = q; S.kicker.style.transform = `translateY(${(1 - q) * 14}px)`; }
    const q = easeOut(k / 1.4);   // đếm số
    S.num.style.opacity = easeOut(k / 0.3); S.num.style.transform = `translateY(${(1 - easeOut(k / 0.6)) * 26}px)`;
    if (S.st) S.main.textContent = formatStat(S.st, S.st.value * q, A.lang);
    S.label(k - 0.45);
    if (S.rule) S.rule.style.transform = `scaleX(${smooth((k - 0.8) / 0.7)})`;
    if (S.src) S.src.style.opacity = easeOut((k - 0.95) / 0.5);
    // GSAP easing is driven by the shot clock so seeks and resumed renders match.
    for (const [i, { row, fill }] of S.bars.entries()) {
      const elapsed = k - 0.35 - i * 0.12;
      row.style.opacity = easeOut(elapsed / 0.35);
      fill.style.transform = `scaleX(${barEase(Math.max(0, Math.min(1, elapsed / 1.05)))})`;
    }
  },
};
