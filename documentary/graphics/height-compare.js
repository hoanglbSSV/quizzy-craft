/* height-compare – so sánh một độ sâu/độ cao lớn bằng vật quen thuộc, mỗi vật hiện đúng lúc giọng đọc nhắc tới.
   Cột nước (mặt → đáy) + trục số bên trái; các cột vật thể mọc từ đáy lên.
   params:
     total       chiều cao cột (vd 10935)          unit "m"
     surface     nhãn mặt trên (vd "SUPERFICIE")    bottom  nhãn đáy (vd "FONDO")
     items: [
       {type:"mountain", label, value, at, note?:{text, at}}       núi mọc lên; note = khoảng còn thiếu tới mặt (tự tính)
       {type:"stack", label, value, count, at, shape:"block"|"tower"}  xếp chồng count lần, đếm "× n"
       {type:"arrow", label, at, icon:"plane", flipAt?, flipLabel?}  mũi tên toàn cột (vd "altura de un avión"), lật xuống ở flipAt
     ]
     darkAt      mốc bóng tối tràn từ trên xuống (tuỳ chọn)
     tickStep    khoảng vạch trục (mặc định 2000) */
(function () {
  const PLANE = 'M -46 -6 L -10 -6 L 10 -34 L 22 -34 L 10 -6 L 34 -6 L 44 -18 L 52 -18 L 46 0 L 52 18 L 44 18 L 34 6 L 10 6 L 22 34 L 10 34 L -10 6 L -46 6 Q -54 0 -46 -6 Z';
  DOC_GFX['height-compare'] = {
    build(root, p, A) {
      const S = { p, Y0: 300, Y1: 1000, X0: 300, X1: 1760 };
      const hasArrow = p.items.some((i) => i.type === 'arrow'), CX1 = hasArrow ? S.X1 - 230 : S.X1;   // chừa làn bên phải cho mũi tên
      const k = (S.Y1 - S.Y0) / p.total; S.k = k;
      A.grid(root, { step: 96, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root); S.svg = svg;
      const defs = A.svgEl('defs', {}, svg);
      const lg = A.svgEl('linearGradient', { id: 'hc-water', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      A.svgEl('stop', { offset: 0, 'stop-color': '#1b4f6e', 'stop-opacity': 0.75 }, lg);
      A.svgEl('stop', { offset: 1, 'stop-color': '#04080d', 'stop-opacity': 0.9 }, lg);
      const cols = p.items.filter((i) => i.type !== 'arrow'), n = cols.length, gap = 60, w = (CX1 - S.X0 - gap * (n - 1)) / n;
      S.water = A.svgEl('rect', { x: S.X0, y: S.Y0, width: S.X1 - S.X0, height: S.Y1 - S.Y0, fill: 'url(#hc-water)' }, svg);
      // trục số
      S.axis = A.svgEl('g', {}, svg);
      for (let v = 0; v <= p.total; v += p.tickStep || 2000) {
        const y = S.Y0 + v * k;
        A.svgEl('line', { x1: S.X0 - 30, x2: S.X0 - 8, y1: y, y2: y, stroke: 'rgba(232,236,239,.6)', 'stroke-width': 2 }, S.axis);
        const tx = A.svgEl('text', { x: S.X0 - 44, y: y + 11, fill: 'rgba(232,236,239,.75)', 'font-size': 30, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'end' }, S.axis); tx.textContent = A.fmtNum(v);
      }
      A.svgEl('line', { x1: S.X0, x2: S.X1, y1: S.Y0, y2: S.Y0, stroke: 'rgba(232,236,239,.7)', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, svg);
      A.svgEl('line', { x1: S.X0, x2: S.X1 + 60, y1: S.Y1, y2: S.Y1, stroke: A.pal.accent, 'stroke-width': 4 }, svg);
      const lab = (x, y, txt, o = {}) => { const e = A.svgEl('text', { x, y, fill: o.fill || A.pal.ink, 'font-size': o.size || 34, 'font-family': o.body ? A.bodyFont : A.titleFont, 'font-weight': o.weight || 700, 'text-anchor': o.anchor || 'middle', 'letter-spacing': o.ls || 1 }, o.parent || svg); e.textContent = txt; return e; };
      if (p.surface) lab(S.X1 + 20, S.Y0 + 11, p.surface, { anchor: 'start', size: 30, fill: 'rgba(232,236,239,.8)' });
      if (p.bottom) lab(S.X1 + 70, S.Y1 + 11, p.bottom, { anchor: 'start', size: 34, fill: A.pal.accent });
      S.lab = lab;
      // cột vật thể
      S.items = []; let ci = 0;
      for (const it of p.items) {
        const g = A.svgEl('g', {}, svg), o = { it, g };
        if (it.type === 'arrow') {
          const ax = S.X1 - 110;
          o.line = A.svgEl('line', { x1: ax, x2: ax, y1: S.Y1, y2: S.Y0, stroke: A.pal.warn, 'stroke-width': 5, 'stroke-dasharray': '1 1', pathLength: 1 }, g);
          o.plane = A.svgEl('path', { d: PLANE, fill: A.pal.warn }, g);
          o.t = lab(0, 0, it.label, { anchor: 'middle', size: 38, fill: A.pal.warn, parent: g });
          o.t.setAttribute('transform', `translate(${ax - 34} ${(S.Y0 + S.Y1) / 2}) rotate(-90)`);
          o.ax = ax;
        } else {
          const x = S.X0 + ci * (w + gap) + 40, cw = w - 80; ci++;
          o.x = x; o.w = cw;
          o.head = lab(x + cw / 2, S.Y0 - 30, String(it.label).toUpperCase(), { size: 38, parent: g, ls: 2 });
          if (it.type === 'mountain') {
            o.shape = A.svgEl('path', { fill: 'rgba(214,222,228,.92)' }, g);
            o.snow = A.svgEl('path', { fill: '#fff' }, g);
            o.val = lab(x + cw / 2, S.Y1 - 24, A.fmtNum(it.value) + ' ' + (p.unit || 'm'), { size: 40, fill: '#0a0d12', parent: g });
            if (it.note) {
              o.ng = A.svgEl('g', {}, g);
              const top = S.Y1 - it.value * k;
              o.br = A.svgEl('path', { d: `M ${x + cw - 6} ${S.Y0 + 2} h 18 V ${top} h -18`, fill: 'none', stroke: A.pal.accent, 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': '1 1' }, o.ng);
              o.nv = lab(x + cw / 2, (S.Y0 + top) / 2 + 2, A.fmtNum(p.total - it.value) + ' ' + (p.unit || 'm'), { size: 48, fill: A.pal.accent, parent: o.ng });
              o.nt = lab(x + cw / 2, (S.Y0 + top) / 2 + 38, it.note.text, { size: 28, fill: A.pal.ink, body: true, weight: 500, parent: o.ng });
            }
          } else {
            const bh = it.value * k; o.blocks = [];
            for (let i = 0; i < it.count; i++) {
              const y = S.Y1 - (i + 1) * bh, bw = it.shape === 'tower' ? cw * 0.42 : cw * 0.34, bx = x + (cw - bw) / 2;
              const d = it.shape === 'tower'
                ? `M ${bx} ${y + bh} L ${bx + bw / 2} ${y + 2} L ${bx + bw} ${y + bh} Z`
                : `M ${bx} ${y + bh} V ${y + bh * 0.18} L ${bx + bw / 2} ${y + 1} L ${bx + bw} ${y + bh * 0.18} V ${y + bh} Z`;
              o.blocks.push(A.svgEl('path', { d, fill: i % 2 ? 'rgba(214,222,228,.95)' : 'rgba(176,190,200,.95)', stroke: 'rgba(10,13,18,.5)', 'stroke-width': 1.5 }, g));
            }
            o.cnt = lab(x + cw / 2, S.Y1 + 58, '', { size: 46, parent: g });
          }
        }
        S.items.push(o);
      }
      S.dark = A.svgEl('rect', { x: 0, y: 0, width: 1920, height: 0, fill: '#000' }, svg);
      return S;
    },
    update(S, t, A) {
      const p = S.p, k = S.k;
      for (const o of S.items) {
        const it = o.it, a = t - it.at;
        o.g.style.opacity = a < 0 ? 0.0 : 1;
        if (it.type === 'mountain') {
          const q = A.ease('out', a / 1.1), hgt = it.value * k * q, top = S.Y1 - hgt, x = o.x, w = o.w;
          o.shape.setAttribute('d', `M ${x} ${S.Y1} L ${x + w * 0.42} ${top + 6} L ${x + w * 0.5} ${top} L ${x + w * 0.62} ${top + hgt * 0.08} L ${x + w} ${S.Y1} Z`);
          o.snow.setAttribute('d', `M ${x + w * 0.42} ${top + 6} L ${x + w * 0.5} ${top} L ${x + w * 0.62} ${top + hgt * 0.08} L ${x + w * 0.56} ${top + hgt * 0.06} L ${x + w * 0.5} ${top + hgt * 0.1} L ${x + w * 0.46} ${top + hgt * 0.05} Z`);
          o.val.style.opacity = A.clamp((a - 0.8) / 0.4);
          if (o.ng) { const b = t - it.note.at; o.ng.style.opacity = b < 0 ? 0 : 1; A.drawOn(o.br, b / 0.6); o.nv.style.opacity = A.clamp((b - 0.3) / 0.3); o.nt.style.opacity = A.clamp((b - 0.5) / 0.3); }
        } else if (it.type === 'stack') {
          const per = Math.min(0.16, 1.6 / it.count);
          o.blocks.forEach((b, i) => { const q = A.clamp((a - i * per) / 0.25); b.style.opacity = q; b.style.transform = `translateY(${(1 - A.ease('out', q)) * -60}px)`; });
          const shown = Math.min(it.count, Math.max(0, Math.floor(a / per) + 1));
          o.cnt.textContent = a < 0 ? '' : `${A.fmtNum(it.value)} ${p.unit || 'm'} × ${shown}`;
        } else if (it.type === 'arrow') {
          const q = A.ease('inOut', a / 1.0), flip = it.flipAt != null ? A.ease('inOut', (t - it.flipAt) / 1.0) : 0;
          A.drawOn(o.line, q);
          const yUp = A.lerp(S.Y1, S.Y0, q), y = A.lerp(yUp, S.Y1, flip);
          o.plane.setAttribute('transform', `translate(${o.ax} ${y - (1 - flip) * 50 + flip * -40}) rotate(${A.lerp(-90, 90, flip)}) scale(1.25)`);
          o.plane.style.opacity = A.clamp(a / 0.3);
          o.t.style.opacity = A.clamp((a - 0.5) / 0.4);
          if (it.flipLabel && flip > 0.5) o.t.textContent = it.flipLabel;
          // các cột khác mờ đi khi lật
          for (const o2 of S.items) if (o2 !== o) o2.g.style.opacity = (t - o2.it.at < 0 ? 0 : 1) * (1 - 0.6 * flip);
        }
      }
      if (p.darkAt != null) { const q = A.ease('inOut', (t - p.darkAt) / 1.4); S.dark.setAttribute('height', 1080 * q); S.dark.setAttribute('opacity', 0.85 * q); }
    },
  };
})();
