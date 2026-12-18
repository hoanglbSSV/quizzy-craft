(function () {
  DOC_GFX['rift-section'] = {
    build(root, p, A) {
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', 'aria-hidden': 'true' }, root);
      A.grid(root, { step: 100, op: 0.1, color: '153,178,197' });
      const addText = (text, x, y, size, color = A.pal.ink) => {
        const label = A.el('', root, text);
        label.style.cssText = `position:absolute;left:${x}px;top:${y}px;font:700 ${size}px/1.1 ${A.titleFont};color:${color}`;
        return label;
      };
      addText('WELTKOMPASS / ISLAND', 124, 98, 23, '#e8ae8b');
      addText(p.heading || 'Eine Zone aus Spalten', 124, 176, 79);
      addText('Schematischer Querschnitt · nicht maßstabsgetreu', 124, 935, 25, '#adbfcf');
      A.svgEl('rect', { x: 123, y: 420, width: 1674, height: 385, rx: 8, fill: '#142e48' }, svg);
      const crust = side => A.svgEl('path', {
        d: side === 'left'
          ? 'M 123 560 L 400 530 620 546 800 600 920 670 960 805 H 123 Z'
          : 'M 1797 540 L 1550 525 1330 545 1150 600 1032 667 960 805 H 1797 Z',
        fill: side === 'left' ? '#50606b' : '#3c5363', stroke: '#81929a', 'stroke-width': 2,
      }, svg);
      const layers = [crust('left'), crust('right')];
      const faults = ['M 611 546 L 715 723', 'M 810 604 L 898 755', 'M 1120 612 L 1040 777', 'M 1326 546 L 1240 703']
        .map(d => A.svgEl('path', { d, stroke: '#f1d4b7', 'stroke-width': 4, fill: 'none' }, svg));
      const leftArrow = A.svgEl('path', { d:'M755 456 H430 L462 430 M430 456 L462 482', stroke:A.pal.accent, 'stroke-width':7, fill:'none' }, svg);
      const rightArrow = A.svgEl('path', { d:'M1165 456 H1490 L1458 430 M1490 456 L1458 482', stroke:A.pal.accent, 'stroke-width':7, fill:'none' }, svg);
      const names = [
        addText('Nordamerikanische Platte', 168, 828, 31),
        addText('Eurasische Platte', 1465, 828, 31),
        addText('Riftzone', 882, 828, 34, '#f0aa7e'),
      ];
      return { layers, paths: [leftArrow, rightArrow, ...faults], names };
    },

    update(S, time, A, shot) {
      const elapsed = time - shot.start;
      const drift = A.seg(elapsed, 0.5, 2.8, 'inOutSine') * 20;
      S.layers[0].setAttribute('transform', `translate(${-drift} 0)`);
      S.layers[1].setAttribute('transform', `translate(${drift} 0)`);
      S.paths.forEach((path, index) => A.drawOn(path, A.seg(elapsed, 0.3 + index * 0.31, 0.8, 'out')));
      S.names.forEach((label, index) => { label.style.opacity = String(A.seg(elapsed, 0.55 + index * 0.4, 0.7, 'out')); });
    },
  };
})();
