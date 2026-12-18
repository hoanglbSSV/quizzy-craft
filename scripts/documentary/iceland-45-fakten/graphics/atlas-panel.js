(function () {
  DOC_GFX['atlas-panel'] = {
    build(root, p, A) {
      A.grid(root, { step: 120, op: 0.12, color: '153,178,197' });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', 'aria-hidden': 'true' }, root);
      const addText = (copy, x, y, css) => {
        const el = A.el('', root, copy);
        el.style.cssText = `position:absolute;left:${x}px;top:${y}px;font-family:${A.bodyFont};color:${A.pal.ink};${css}`;
        return el;
      };
      A.svgEl('path', { d: 'M 110 112 V 82 H 142 M 1778 998 H 1810 V 968', fill: 'none', stroke: A.pal.accent, 'stroke-width': 3 }, svg);
      addText('WELTKOMPASS / ISLAND', 162, 82, 'font-size:22px;font-weight:700;letter-spacing:.19em');
      if (p.index) addText(p.index, 1640, 82, `width:140px;text-align:right;font-size:22px;color:${A.pal.accent};font-weight:700;letter-spacing:.14em`);
      addText(p.heading, 140, 188, 'max-width:1560px;font-size:78px;line-height:1.06;font-weight:700;letter-spacing:-.035em');
      const steps = p.items || [];
      const gap = 24;
      const width = (1640 - gap * (steps.length - 1)) / steps.length;
      const isPath = p.mode === 'path';
      const points = steps.map((_, i) => 140 + i * (width + gap) + (isPath ? 32 : 0));
      const line = A.svgEl('path', {
        d: isPath ? `M ${points[0]} 840 H ${points.at(-1)}` : 'M 140 862 H 1780',
        stroke: A.pal.accent, 'stroke-width': 4, fill: 'none',
      }, svg);
      const cards = steps.map((step, i) => {
        const card = A.el('', root);
        card.style.cssText = `position:absolute;left:${140 + i * (width + gap)}px;top:430px;width:${width}px;height:356px;
          box-sizing:border-box;border:1px solid rgba(180,202,220,.25);border-top:3px solid ${A.pal.accent};
          padding:41px 34px;background:#0b1a2a;display:flex;flex-direction:column;justify-content:space-between`;
        const number = A.el('', card, step[0]);
        const large = step[0].length < 12;
        number.style.cssText = `font:700 ${large ? 71 : 52}px/1.05 ${A.titleFont};letter-spacing:-.035em;color:${A.pal.ink}`;
        const detail = A.el('', card, step[1]);
        detail.style.cssText = `font:500 34px/1.24 ${A.bodyFont};color:#adc0cd`;
        return card;
      });
      const pins = isPath ? points.map(x => A.svgEl('circle', {
        cx: x, cy: 840, r: 8, fill: A.pal.accent, stroke: A.pal.bg, 'stroke-width': 3,
      }, svg)) : [];
      if (p.note) addText(p.note, 140, 923, 'font-size:24px;color:#adc0cd;max-width:1560px');
      return { cards, pins, line };
    },

    update(S, time, A, shot) {
      const elapsed = time - shot.start;
      A.drawOn(S.line, A.clamp(elapsed / 1.4));
      S.cards.forEach((card, i) => {
        const reveal = A.seg(elapsed, i * 0.42, 0.64, 'out');
        card.style.opacity = String(reveal);
        card.style.transform = `translateY(${(1 - reveal) * 24}px)`;
        if (S.pins[i]) S.pins[i].style.opacity = String(reveal);
      });
    },
  };
})();
