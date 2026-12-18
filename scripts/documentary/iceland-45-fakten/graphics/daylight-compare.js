(function () {
  DOC_GFX['daylight-compare'] = {
    build(root, params, A) {
      A.grid(root, { step: 120, op: 0.1, color: '153,178,197' });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', 'aria-hidden': 'true' }, root);
      const text = (copy, x, y, size, weight, color = A.pal.ink) => {
        const el = A.el('', root, copy);
        el.style.cssText = `position:absolute;left:${x}px;top:${y}px;
          font:${weight} ${size}px/1.1 ${A.bodyFont};color:${color}`;
        return el;
      };
      text('WELTKOMPASS / ISLAND', 136, 96, 24, 700, A.pal.accent);
      text('Zwei Sonnenwenden in Reykjavík', 136, 177, 84, 700);
      text('Tageslicht · Sonnenaufgang bis Sonnenuntergang', 140, 301, 36, 500, '#b8cbd7');
      const x0 = 140;
      const fullWidth = 1638;
      const hourWidth = fullWidth / 24;
      for (const hour of [0, 6, 12, 18, 24]) {
        const x = x0 + hour * hourWidth;
        A.svgEl('line', { x1:x, y1:404, x2:x, y2:813, stroke:'#3b5569', 'stroke-width':2 }, svg);
        text(`${hour} h`, x - (hour === 24 ? 42 : 0), 836, 25, 500, '#a9bdcc');
      }
      const durations = [
        { label:'21. Dezember 2026', value:'4 h 07 min', hours:4 + 7 / 60, color:'#b9d8e5' },
        { label:'21. Juni 2026', value:'21 h 08 min', hours:21 + 8 / 60, color:A.pal.accent },
      ];
      const bars = durations.map((day, i) => {
        const y = 514 + i * 206;
        text(day.label, x0, y - 61, 32, 650);
        const bg = A.svgEl('rect', { x:x0, y, width:fullWidth, height:52, rx:9, fill:'#22394d' }, svg);
        bg.setAttribute('opacity', '0.92');
        const fill = A.svgEl('rect', { x:x0, y, width:0, height:52, rx:9, fill:day.color }, svg);
        const label = text(day.value, x0 + day.hours * hourWidth + 21, y + 6, 34, 700);
        return { fill, label, width: day.hours * hourWidth, delay: i === params.first ? .2 : 1.05 };
      });
      text('Bürgerliche Dämmerung ist in der Tageslichtdauer nicht enthalten.', 140, 929, 25, 500, '#a9bdcc');
      return bars;
    },

    update(bars, time, A, shot) {
      const elapsed = time - shot.start;
      for (const bar of bars) {
        const p = A.seg(elapsed, bar.delay, 1.18, 'out');
        bar.fill.setAttribute('width', String(bar.width * p));
        bar.label.style.opacity = String(A.seg(elapsed, bar.delay + .72, .55, 'out'));
      }
    },
  };
})();
