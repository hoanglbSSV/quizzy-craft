/* silent-contact (riêng tập Roswell/Airl) – minh hoạ "cuộc trò chuyện không tiếng" được KỂ trong Alien Interview.
   Dùng trên ảnh nền shot (`bg` a16/a01, motion "hold") – a/b là toạ độ đầu y tá / đầu Airl trong khung 1920×1080.
   mode:
     "silent"  – đồng hồ âm thanh phẳng giữa hai người (không có tiếng), rồi sóng ý nghĩ nối hai đầu
     "link"    – sóng ý nghĩ từ Airl chạy sang y tá (mặc định)
     "bridge"  – các dấu "?" từ ngoài khung đi qua y tá rồi mới tới Airl (cô là cây cầu duy nhất)
     "closed"  – vòng kín quanh hai người; người quan sát bên ngoài không vào được
   params: a, b, at, connectAt, revealAt, leftLabel, rightLabel, centerLabel, centerSub, centerPos, outsideLabel, claim
   Mọi mốc là "@từ" (compile đổi ra giây). Nhãn trung thực: đây là minh hoạ một lời kể chưa kiểm chứng. */
(function () {
  DOC_GFX['silent-contact'] = {
    build(root, p, A) {
      const S = { p, mode: p.mode || 'link' };
      const a = p.a || [490, 150], b = p.b || [1400, 205];
      S.a = a; S.b = b;
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      svg.style.cssText = 'position:absolute;inset:0;overflow:visible';
      const defs = A.svgEl('defs', {}, svg);
      const f = A.svgEl('filter', { id: 'scGlow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
      A.svgEl('feGaussianBlur', { stdDeviation: 7, result: 'b' }, f);
      const m = A.svgEl('feMerge', {}, f); A.svgEl('feMergeNode', { in: 'b' }, m); A.svgEl('feMergeNode', { in: 'SourceGraphic' }, m);
      const g = A.pal.warn;

      // quầng sáng quanh hai đầu
      S.halos = [a, b].map(([x, y]) => A.svgEl('circle', { cx: x, cy: y, r: 70, fill: 'none', stroke: g, 'stroke-width': 3, filter: 'url(#scGlow)' }, svg));
      S.rings = [a, b].map(([x, y]) => [0, 1, 2].map(() => A.svgEl('circle', { cx: x, cy: y, r: 70, fill: 'none', stroke: g, 'stroke-width': 2 }, svg)));

      // đường ý nghĩ (cung) từ Airl (b) sang y tá (a)
      const mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) + (p.sag ?? 230);
      S.curve = { x0: b[0], y0: b[1], cx: mx, cy: my, x1: a[0], y1: a[1] };
      S.link = A.svgEl('path', { d: `M ${b[0]} ${b[1]} Q ${mx} ${my} ${a[0]} ${a[1]}`, fill: 'none', stroke: g, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-opacity': 0.75, filter: 'url(#scGlow)' }, svg);
      S.pulses = [0, 1, 2, 3].map(() => A.svgEl('circle', { r: 11, fill: g, filter: 'url(#scGlow)' }, svg));

      // nhãn đầu người (chữ nhỏ + đường dẫn)
      const tag = (txt, [x, y], side) => {
        const ln = A.svgEl('path', { d: `M ${x} ${y + 80} L ${x} ${y + 150}`, stroke: A.pal.ink, 'stroke-width': 2, fill: 'none' }, svg);
        const e = A.el('', root, txt);
        e.style.cssText = `position:absolute;left:${x - 220}px;top:${y + 156}px;width:440px;text-align:center;font:700 34px/1 ${A.titleFont};letter-spacing:.12em;color:${A.pal.ink};text-shadow:0 2px 14px #000,0 0 30px #000`;
        return { ln, e };
      };
      S.tags = [tag(p.leftLabel || 'THE NURSE', a), tag(p.rightLabel || 'AIRL', b)];

      // chữ giữa
      const cp = p.centerPos || [960, 640];
      S.center = A.el('', root, p.centerLabel || '');
      S.center.style.cssText = `position:absolute;left:${cp[0] - 520}px;top:${cp[1]}px;width:1040px;text-align:center;font:700 64px/1.05 ${A.titleFont};letter-spacing:.04em;color:${g};text-shadow:0 0 26px rgba(0,0,0,.95),0 2px 10px #000`;
      S.centerSub = A.el('', root, p.centerSub || '');
      S.centerSub.style.cssText = `position:absolute;left:${cp[0] - 520}px;top:${cp[1] + 82}px;width:1040px;text-align:center;font:500 24px/1.3 ${A.monoFont};letter-spacing:.18em;color:${A.pal.ink};text-shadow:0 2px 12px #000`;

      if (S.mode === 'silent') {
        // đồng hồ âm thanh: các vạch gần như phẳng
        const x0 = 690, x1 = 1230, y = (p.meterY || 520);
        S.meterBox = A.svgEl('g', {}, svg);
        A.svgEl('rect', { x: x0 - 30, y: y - 70, width: x1 - x0 + 60, height: 140, rx: 10, fill: 'rgba(5,8,10,.72)', stroke: A.pal.muted, 'stroke-width': 1.5 }, S.meterBox);
        S.bars = [];
        for (let x = x0; x <= x1; x += 18) S.bars.push(A.svgEl('rect', { x, y: y - 2, width: 8, height: 4, fill: A.pal.ink }, S.meterBox));
        const lab = A.svgEl('text', { x: x0 - 10, y: y - 40, fill: A.pal.muted, 'font-family': A.monoFont, 'font-size': 20, 'letter-spacing': 3 }, S.meterBox); lab.textContent = 'AUDIO LEVEL';
        S.db = A.svgEl('text', { x: x1 + 10, y: y + 52, fill: A.pal.accent, 'font-family': A.monoFont, 'font-size': 22, 'text-anchor': 'end', 'letter-spacing': 2 }, S.meterBox); S.db.textContent = 'NO SPEECH';
        S.rng = A.rng(7);
        S.noise = S.bars.map(() => S.rng());
      }

      if (S.mode === 'bridge') {
        S.qs = [0, 1, 2, 3, 4].map((i) => {
          const e = A.el('', root, '?');
          e.style.cssText = `position:absolute;left:0;top:0;width:60px;text-align:center;font:700 74px/1 ${A.titleFont};color:${A.pal.ink};text-shadow:0 0 18px #000`;
          return { e, y0: 360 + i * 110 };
        });
        S.outside = A.el('', root, p.outsideLabel || 'EVERYONE ELSE');
        S.outside.style.cssText = `position:absolute;left:40px;top:${300}px;width:320px;font:700 26px/1.2 ${A.monoFont};letter-spacing:.14em;color:${A.pal.muted};text-shadow:0 2px 10px #000`;
      }

      if (S.mode === 'closed') {
        const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + 300;
        S.loop = A.svgEl('ellipse', { cx, cy, rx: (b[0] - a[0]) / 2 + 280, ry: 470, fill: 'none', stroke: g, 'stroke-width': 4, 'stroke-dasharray': '18 12', filter: 'url(#scGlow)' }, svg);
        const ox = p.observer?.[0] ?? 1840, oy = p.observer?.[1] ?? 930;
        S.obs = A.svgEl('g', { fill: 'none', stroke: A.pal.ink, 'stroke-width': 4 }, svg);
        A.svgEl('circle', { cx: ox, cy: oy - 70, r: 26 }, S.obs);
        A.svgEl('path', { d: `M ${ox - 48} ${oy + 20} Q ${ox} ${oy - 50} ${ox + 48} ${oy + 20}` }, S.obs);
        S.probe = A.svgEl('path', { d: `M ${ox - 40} ${oy - 80} L ${ox - 260} ${oy - 230}`, stroke: A.pal.accent, 'stroke-width': 4, 'stroke-dasharray': '10 10', fill: 'none' }, svg);
        S.block = A.svgEl('path', { d: `M ${ox - 290} ${oy - 260} l 40 40 M ${ox - 250} ${oy - 260} l -40 40`, stroke: A.pal.accent, 'stroke-width': 7, fill: 'none' }, svg);
        S.obsLab = A.el('', root, p.outsideLabel || 'OUTSIDE OBSERVER');
        S.obsLab.style.cssText = `position:absolute;left:${ox - 420}px;top:${oy + 34}px;width:440px;text-align:right;font:700 26px/1.2 ${A.monoFont};letter-spacing:.14em;color:${A.pal.ink};text-shadow:0 2px 10px #000`;
      }

      S.caption = A.el('', root, p.claim || '');
      S.caption.style.cssText = `position:absolute;left:140px;top:1000px;width:1640px;text-align:center;font:400 24px/1.2 ${A.bodyFont};color:${A.pal.muted};text-shadow:0 2px 8px #000`;
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, at = p.at ?? shot.start, connect = p.connectAt ?? at + 1, reveal = p.revealAt ?? connect + 1;
      const [a, b] = [S.a, S.b];
      // nhãn hai người
      S.tags.forEach(({ ln, e }, i) => { A.drawOn(ln, (t - at - i * 0.15) / 0.5); A.fade(e, (t - at - 0.2 - i * 0.15) / 0.5); });
      // quầng sáng: Airl sáng trước, y tá sáng khi sóng tới
      const lit = [A.clamp((t - connect - 1.1) / 0.6), A.clamp((t - connect + 0.2) / 0.6)];
      S.halos.forEach((h, i) => { h.style.opacity = String(lit[i] * (0.55 + 0.25 * Math.sin((t - connect) * 2.4 + i))); h.setAttribute('r', 66 + 6 * Math.sin((t - connect) * 1.7 + i)); });
      S.rings.forEach((rs, i) => rs.forEach((r, k) => {
        const q = ((((t - connect) / 2.4) + k / 3) % 1 + 1) % 1;
        r.setAttribute('r', 70 + 150 * q);
        r.style.opacity = t >= connect ? String(lit[i] * 0.45 * (1 - q)) : '0';
      }));
      // sóng ý nghĩ
      A.drawOn(S.link, (t - connect) / 1.1);
      const c = S.curve;
      S.pulses.forEach((d, k) => {
        const q = ((((t - connect - 0.6) / 2.2) + k / 4) % 1 + 1) % 1;
        const u = Math.max(0, q), x = (1 - u) * (1 - u) * c.x0 + 2 * (1 - u) * u * c.cx + u * u * c.x1, y = (1 - u) * (1 - u) * c.y0 + 2 * (1 - u) * u * c.cy + u * u * c.y1;
        d.setAttribute('cx', x); d.setAttribute('cy', y);
        d.style.opacity = t >= connect + 0.6 ? String(0.9 * Math.sin(Math.PI * u)) : '0';
      });
      // chữ giữa
      if (p.centerLabel) { A.pop(S.center, (t - (p.centerAt ?? connect) - 0.2) / 0.45); A.fade(S.centerSub, (t - (p.centerAt ?? connect) - 0.6) / 0.5); }
      A.fade(S.caption, (t - reveal) / 0.6);

      if (S.mode === 'silent') {
        A.fade(S.meterBox, (t - at) / 0.4);
        S.bars.forEach((r, i) => { const h = 3 + 3 * S.noise[i] * (0.5 + 0.5 * Math.sin(t * 9 + i)); r.setAttribute('height', h); r.setAttribute('y', (p.meterY || 520) - h / 2); });
        S.db.style.opacity = String(A.clamp((t - at - 0.6) / 0.3) * (0.6 + 0.4 * Math.sin(t * 5)));
        // khi sóng ý nghĩ xuất hiện, đồng hồ mờ đi
        S.meterBox.style.opacity = String(A.clamp((t - at) / 0.4) * (1 - 0.6 * A.clamp((t - connect) / 0.8)));
      }
      if (S.mode === 'bridge') {
        A.fade(S.outside, (t - at) / 0.5);
        S.qs.forEach(({ e, y0 }, i) => {
          const q = A.clamp((t - at - 0.3 - i * 0.45) / 1.6), u = A.ease('inOut', q);
          const x = A.lerp(60, a[0] - 30, u), y = A.lerp(y0, a[1] + 10, u);
          e.style.transform = `translate(${x}px,${y}px) scale(${1 - 0.6 * u})`;
          e.style.opacity = String(A.clamp(q * 4) * (1 - A.clamp((q - 0.85) / 0.15)));
        });
      }
      if (S.mode === 'closed') {
        A.fade(S.loop, (t - connect) / 0.8); S.loop.setAttribute('stroke-dashoffset', String(-(t - connect) * 24));
        A.fade(S.obs, (t - reveal + 0.3) / 0.5);
        A.fade(S.obsLab, (t - reveal) / 0.5);
        A.fade(S.probe, (t - reveal - 0.2) / 0.5); S.probe.setAttribute('stroke-dashoffset', String(-(t - reveal) * 30));
        A.pop(S.block, (t - reveal - 1.0) / 0.35);
      }
    },
  };
})();
