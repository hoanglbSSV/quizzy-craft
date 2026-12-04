/* thermal-compare (riêng tập Pentagon Release 07) – v23: minh hoạ ẢNH NHIỆT (bảng màu "iron": tím → đỏ → cam → trắng).
   Trái: máy bay thông thường – điểm nóng trắng ở động cơ/ống xả. Phải: vật thể theo lời khai – ấm hơn môi trường nhưng ĐỀU khắp bề mặt.
   Hình hoàn toàn là sơ đồ minh hoạ (hồ sơ không có ảnh nhiệt được công bố).
   params: leftAt, rightAt, evenAt (nhãn "EVEN HEAT · NO HOT SPOT"), leftLabel, rightLabel, only "right" (chỉ vẽ panel phải, căn giữa) */
(function () {
  let uid = 0;
  DOC_GFX['thermal-compare'] = {
    build(root, p, A) {
      const S = { p };
      const id = 'tc' + ++uid;
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      const defs = A.svgEl('defs', {}, svg);
      const blur = A.svgEl('filter', { id: id + 'b', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); A.svgEl('feGaussianBlur', { stdDeviation: 10 }, blur);
      const hot = A.svgEl('radialGradient', { id: id + 'h' }, defs);
      [[0, '#ffffff'], [0.25, '#fff2a8'], [0.55, '#ff9a1f'], [1, 'rgba(200,30,90,0)']].forEach(([o, c]) => A.svgEl('stop', { offset: o, 'stop-color': c }, hot));
      const panel = (cx, w, lab) => {
        const g = A.svgEl('g', { opacity: 0 }, svg);
        const cp = A.svgEl('clipPath', { id: id + 'c' + cx }, defs); A.svgEl('rect', { x: cx - w / 2, y: 250, width: w, height: 560 }, cp);
        A.svgEl('rect', { x: cx - w / 2, y: 250, width: w, height: 560, fill: '#1a0830', stroke: 'rgba(255,255,255,.18)', 'stroke-width': 2 }, g);
        const bgG = A.svgEl('g', { 'clip-path': `url(#${id}c${cx})` }, g);
        // nhiễu nền nhẹ (seed cố định)
        const r = A.rng(cx);
        for (let i = 0; i < 60; i++) A.svgEl('circle', { cx: cx - w / 2 + r() * w, cy: 250 + r() * 560, r: 20 + r() * 60, fill: '#2d0b48', opacity: 0.5 }, bgG);
        const t = A.el('', root, lab); t.style.cssText = `position:absolute;left:${cx - w / 2}px;top:830px;width:${w}px;text-align:center;font:700 44px/1 ${A.titleFont};letter-spacing:.05em;color:${A.pal.ink};opacity:0`;
        return { g, t };
      };
      const two = p.only !== 'right';
      if (two) {
        S.L = panel(560, 720, p.leftLabel || 'TYPICAL AIRCRAFT');
        const g = A.svgEl('g', { transform: 'translate(560 530)' }, S.L.g);
        A.svgEl('path', { d: 'M -260 0 L 220 -14 L 250 0 L 220 14 Z M -40 -6 L 60 -170 L 110 -170 L 60 -6 Z M -40 6 L 60 170 L 110 170 L 60 6 Z M -230 -4 L -200 -70 L -175 -70 L -190 -4 Z M -230 4 L -200 70 L -175 70 L -190 4 Z', fill: '#b0205a', filter: `url(#${id}b)` }, g);
        A.svgEl('path', { d: 'M -260 0 L 220 -14 L 250 0 L 220 14 Z M -40 -6 L 60 -170 L 110 -170 L 60 -6 Z M -40 6 L 60 170 L 110 170 L 60 6 Z', fill: '#d2346a' }, g);
        S.hotspots = [[-262, 0], [10, -70], [10, 70]].map(([x, y], i) => A.svgEl('circle', { cx: x, cy: y, r: i ? 46 : 74, fill: `url(#${id}h)`, opacity: 0 }, g));
        S.hotLab = A.el('', root, 'ENGINE HOT SPOTS'); S.hotLab.style.cssText = `position:absolute;left:230px;top:280px;font:600 26px/1 ${A.monoFont};letter-spacing:.14em;color:#fff2a8;opacity:0`;
      }
      const cx = two ? 1360 : 960;
      S.R = panel(cx, 720, p.rightLabel || 'AS DESCRIBED');
      const tri = A.svgEl('g', { transform: `translate(${cx} 540)` }, S.R.g);
      A.svgEl('polygon', { points: '-250,90 250,90 0,-140', fill: '#ff7a2a', filter: `url(#${id}b)`, opacity: 0.9 }, tri);
      A.svgEl('polygon', { points: '-230,82 230,82 0,-126', fill: '#f2612c' }, tri);
      S.even = A.el('', root, 'WARMER THAN AMBIENT · EVEN'); S.even.style.cssText = `position:absolute;left:${cx - 360}px;top:280px;width:720px;text-align:center;font:600 26px/1 ${A.monoFont};letter-spacing:.12em;color:#ffd7a8;opacity:0`;
      // thang màu
      const scale = A.el('', root); scale.style.cssText = `position:absolute;left:${two ? 1730 : 1400}px;top:300px;width:22px;height:460px;background:linear-gradient(#ffffff,#fff2a8,#ff9a1f,#d2346a,#5a0f6e,#1a0830);opacity:0`;
      const s1 = A.el('', root, 'HOT'), s2 = A.el('', root, 'COLD');
      [s1, s2].forEach((e, i) => { e.style.cssText = `position:absolute;left:${two ? 1764 : 1434}px;top:${i ? 740 : 296}px;font:600 22px/1 ${A.monoFont};letter-spacing:.12em;color:${A.pal.muted};opacity:0`; });
      S.scale = [scale, s1, s2];
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      if (S.L) {
        const q = A.clamp((t - (p.leftAt ?? shot.start + 0.2)) / 0.5);
        S.L.g.setAttribute('opacity', q.toFixed(3)); A.fade(S.L.t, q);
        S.hotspots.forEach((h, i) => h.setAttribute('opacity', (A.clamp((t - (p.leftAt ?? shot.start) - 0.5 - i * 0.15) / 0.4) * (0.85 + 0.15 * Math.sin(t * 7 + i))).toFixed(3)));
        A.fade(S.hotLab, (t - (p.leftAt ?? shot.start) - 0.8) / 0.4);
      }
      const r = A.clamp((t - (p.rightAt ?? shot.start + 0.2)) / 0.5);
      S.R.g.setAttribute('opacity', r.toFixed(3)); A.fade(S.R.t, r);
      A.fade(S.even, (t - (p.evenAt ?? 1e9)) / 0.4);
      S.scale.forEach((e) => A.fade(e, (t - shot.start - 0.3) / 0.5));
    },
  };
})();
