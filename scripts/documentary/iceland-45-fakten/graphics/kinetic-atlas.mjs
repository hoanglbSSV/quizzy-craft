import { addText, contours, easeOut, makeRule, revealWords } from './editorial.mjs';

window.DOC_GFX['kinetic-atlas'] = {
  build(root, p, A) {
    const index = Number(p.index?.replace(/\D/g, '') || 0);
    const hook = p.hook === true;
    const variant = hook ? 0 : (p.variant ?? index % 4);
    root.style.background = 'radial-gradient(ellipse at 67% 43%, #213d50 0%, #0b1c2c 56%, #081420 100%)';
    const draw = contours(root, variant);
    const heading = revealWords(root, p.heading, 146, hook ? 236 : 176,
      `width:1500px;font:${hook ? 680 : 640} ${hook ? 102 : 78}px/.98 var(--family);letter-spacing:-.057em;color:#f8ecda`);
    addText(root, p.index || 'WELTKOMPASS / KAPITELVORSCHAU', 149, 106,
      'font:660 22px var(--family);letter-spacing:.20em;color:#f0a67c');
    const rule = makeRule(root, 150, hook ? 380 : 310, hook ? 800 : 360);
    const swiss = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    swiss.setAttribute('viewBox', '0 0 1920 1080');
    root.append(swiss);
    const positions = hook ? [[164, 462], [1027, 687]]
      : variant === 0 ? [[158,485],[836,480],[1320,590]]
        : variant === 1 ? [[160,424],[641,594],[1124,764]]
          : variant === 2 ? [[160,420],[848,630],[1335,785]]
            : [[162,451],[725,515],[1272,596]];
    const entries = p.items.map(([name, detail], i) => {
      const [x, y] = positions[i];
      const block = addText(root, '', x, y, `width:${hook ? 700 : 460}px;color:#faf0df`);
      const tag = document.createElement('div');
      tag.textContent = name;
      tag.style.cssText = `font:660 ${(name.length > 14 ? 50 : hook ? 106 : 82)}px/.91 var(--family);letter-spacing:-.062em;color:${i === 0 ? '#fff2df' : '#f19561'}`;
      const body = document.createElement('div');
      body.textContent = detail;
      body.style.cssText = `margin-top:19px;font:430 ${hook ? 34 : 30}px/1.25 var(--family);max-width:430px;color:#bdd0dd`;
      block.append(tag, body);
      const dot = A.svgEl('circle', { cx:x+4, cy:y-26, r:5, fill:'#ed7938' }, swiss);
      return { block, dot, x, y };
    });
    const first = entries[0];
    const last = entries.at(-1);
    const connector = variant === 1
      ? `M ${first.x+4} ${first.y-26} H ${last.x-83} Q ${last.x+4} ${first.y-26} ${last.x+4} ${last.y-26}`
      : variant === 3
        ? `M ${first.x+4} ${first.y-26} L ${last.x-103} ${last.y-26} H ${last.x+4}`
        : `M ${first.x+4} ${first.y-26} C ${first.x+405} ${first.y-158} ${last.x-205} ${last.y-76} ${last.x+4} ${last.y-26}`;
    const curve = A.svgEl('path', {
      d: connector,
      fill:'none',stroke:'#ed7938','stroke-width':1.8,opacity:.52,
    }, swiss);
    const dial = !hook && variant === 2
      ? A.svgEl('path', { d:'M 1360 380 A 241 241 0 1 1 1340 821',fill:'none',stroke:'#88a4b8','stroke-width':1.5,opacity:.49 }, swiss)
      : null;
    if (p.note) addText(root, p.note, 150, 969, 'font:470 21px var(--family);color:#adc2cf');
    return { draw, heading, rule, entries, curve, dial };
  },
  update(state, t, A, shot) {
    const elapsed = t - shot.start;
    state.draw(elapsed + shot.start * .07);
    state.heading(elapsed);
    state.rule((elapsed - .18) / .95);
    A.drawOn(state.curve, easeOut((elapsed - .52) / 1.6));
    if (state.dial) A.drawOn(state.dial, easeOut((elapsed - .75) / 2.2));
    state.entries.forEach(({ block, dot }, i) => {
      const reveal = easeOut((elapsed - .32 - i * .58) / 1.1);
      block.style.opacity = reveal;
      block.style.transform = `translateY(${(1 - reveal) * 42}px)`;
      dot.style.opacity = reveal;
    });
  },
};
