import { addText, contours, easeOut, makeRule, revealWords } from './editorial.mjs';

const treatments = {
  coast: { left:144,top:613, size:112, flavor:0, bg:'linear-gradient(8deg,#051721ed,transparent 74%),linear-gradient(90deg,#0815219c,transparent 75%)' },
  archive: { left:913,top:431,size:90,flavor:1,bg:'linear-gradient(90deg,#07131c40,#0b171de3 52%,#091420f2 100%)' },
  city: { left:149,top:583,size:104,flavor:2,bg:'linear-gradient(12deg,#071723f3,#0b1b2879 48%,transparent 82%)' },
  sky: { left:145,top:421,size:103,flavor:3,bg:'linear-gradient(90deg,#07121ed1,#0a172674 60%,transparent),linear-gradient(0deg,#081522c9,transparent 67%)' },
};

window.DOC_GFX['chapter-editorial'] = {
  build(root,p) {
    root.dataset.wkScene = 'chapter';
    const layout = treatments[p.treatment];
    root.style.background = layout.bg;
    const draw = contours(root, layout.flavor, p.treatment === 'archive' ? .59 : .40);
    const num = addText(root, p.kicker, layout.left, layout.top-89,
      'font:650 24px var(--family);letter-spacing:.27em;color:#ffad80');
    const line = makeRule(root, layout.left, layout.top-39, p.treatment === 'archive' ? 575 : 410);
    const name = revealWords(root,p.title,layout.left,layout.top,
      `width:${p.treatment === 'archive' ? 885 : 1620}px;font:670 ${layout.size}px/.91 var(--family);letter-spacing:-.058em;color:#ffefdc;text-shadow:0 7px 43px #0b111e`);
    const subtitle = addText(root,p.subtitle,layout.left+4,layout.top + (p.treatment === 'archive' ? 207 : 126),
      'font:430 35px/1.14 var(--family);max-width:900px;color:#e1e9e9');
    const ticks = addText(root, 'WELTKOMPASS / ISLAND', 144, 97,
      'font:650 20px var(--family);letter-spacing:.18em;color:#f7deca;text-shadow:0 2px 8px #000');
    return {draw,num,line,name,subtitle,ticks};
  },
  update(state,t,A,shot) {
    const u = t-shot.start;
    state.draw(t * .55);
    state.name(u - .29);
    state.num.style.opacity = easeOut(u / .38);
    state.line((u - .12) / 1.06);
    const q=easeOut((u-.98)/.65);
    state.subtitle.style.opacity=q;
    state.subtitle.style.transform=`translateY(${(1-q)*19}px)`;
  },
};
