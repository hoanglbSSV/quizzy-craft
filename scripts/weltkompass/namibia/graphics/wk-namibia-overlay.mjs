import { addText, easeOut } from '../../../../documentary/profiles/weltkompass/graphics/wk-kit.mjs';

const shadow = 'text-shadow:0 2px 20px rgba(0,0,0,.55)';

window.DOC_GFX['wk-namibia-overlay'] = {
  build(root, p, A, shot) {
    const { pal } = A;
    const parts = [];
    const text = (value, x, y, size, weight, color = pal.ink, width = 1620) =>
      addText(root, value, x, y, `width:${width}px;font:${weight} ${size}px/1.12 var(--family);color:${color};${shadow}`);
    if (p.mode === 'lexicon') {
      text(p.heading, 135, 135, 46, 700);
      p.items.forEach(([word, meaning], i) => {
        const x = 135 + i * 430;
        parts.push({ at: p.times[i], nodes: [
          text(word, x, 716, 100, 700, pal.ink, 400),
          text(meaning, x + 4, 830, 32, 600, pal.accent, 400),
        ] });
      });
    } else if (p.mode === 'river') {
      const water = '#a4e4e4';
      text(p.heading, 135, 115, 66, 700);
      text('Fließweg · schematisch', 140, 201, 25, 600, water);
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);
      const route = A.svgEl('path', {
        d: 'M 154 738 C 377 704 450 665 609 691 S 882 752 1044 715 S 1211 660 1356 655',
        fill: 'none', stroke: water, 'stroke-width': 6, 'stroke-linecap': 'round',
      }, svg);
      const arrow = A.svgEl('path', {
        d: 'M -21 -14 L 0 0 L -21 14', fill: 'none', stroke: water, 'stroke-width': 6,
        'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }, svg);
      const length = route.getTotalLength();
      p.items.forEach(([name, note], i) => {
        const x = i === 0 ? 140 : 1175;
        parts.push({ at: shot.start + 0.25 + i * 1.15, nodes: [
          text(name, x, 788, 49, 700, pal.ink, 620),
          text(note, x, 853, 31, 550, pal.ink, 620),
        ] });
      });
      credit(root, p.credit, pal.ink);
      return { parts, route, length, arrow };
    } else {
      text('Windkraft bei Lüderitz · Archivaufnahme 2017', 135, 121, 28, 600);
      text(p.heading, 135, 660, 56, 700);
      const [[date, status]] = p.items;
      parts.push({ at: shot.start + 0.30, nodes: [
        text(date, 132, 737, 94, 700, pal.accent),
        text(status, 138, 855, 34, 600),
      ] });
      credit(root, p.credit, pal.ink);
    }
    return { parts };
  },
  update(state, t, A, shot) {
    for (const { at, nodes } of state.parts) {
      const progress = easeOut((t - at) / 0.45);
      for (const node of nodes) {
        node.style.opacity = progress;
        node.style.transform = `translateY(${(1 - progress) * 14}px)`;
      }
    }
    if (state.route) {
      const q = easeOut((t - shot.start - 0.27) / 1.65);
      A.drawOn(state.route, q);
      const point = state.route.getPointAtLength(state.length * q);
      const prior = state.route.getPointAtLength(Math.max(0, state.length * q - 4));
      const degrees = Math.atan2(point.y - prior.y, point.x - prior.x) * 180 / Math.PI;
      state.arrow.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${degrees})`);
      state.arrow.setAttribute('opacity', Math.min(1, q * 8));
    }
  },
};

function credit(root, name, color) {
  if (name) addText(root, `Foto: ${name}`, 920, 982,
    `width:865px;text-align:right;font:500 20px var(--family);color:${color};${shadow}`);
}
