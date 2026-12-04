/* ridge-flight (riêng tập Pentagon Release 07) – motif chính của tập: sống núi + hẻm núi lúc chạng vạng (vẽ bằng code, SƠ ĐỒ minh hoạ
   theo lời khai trong DOW-UAP-D176 / FBI-UAP-D043 – không phải ảnh, không theo tỉ lệ thật).
   Vật thể: tam giác đen mờ, KHÔNG có đèn (tài liệu không nhắc đèn).
   mode "flight"   (v02, v06, v14–v19, v74): 3 pha theo lời – bay thẳng đứng lên từ sau sống núi → lơ lửng → lao vào hẻm núi.
                   params: riseAt, riseDur (1.6), hoverAt (chỉ để hiện nhãn pha), dropAt, dropDur (0.9), heightAt (thước 200–300 ft),
                           track (khung bám mục tiêu + nhãn pha), trace (vệt đường bay nét đứt), audio (bảng âm thanh phẳng ở góc phải dưới),
                           audioLabel, labels {rise, hover, drop}, start "below"|"hover" (bắt đầu đã lơ lửng – cho cảnh nối tiếp)
   mode "sensors"  (v13): cảm biến chính trên giá ba chân quay sang TRÁI (hướng khác), vật thể nhô lên bên PHẢI.
                   params: sensorsAt, riseAt, handAt (2 nhãn: binoculars / handheld thermal)
   mode "distance" (v33): đã biết độ cao trên sống núi (✓) – chưa biết khoảng cách tới người quan sát (?).
                   params: knownAt, unknownAt
   mode "nine"     (v29): lưới 3×3 khung cùng một nền sống núi, tam giác đặt ở 9 vị trí dọc đường bay (minh hoạ cách hồ sơ FBI trình bày).
                   params: at, step (0.14), sameAt (sống núi cả 9 khung sáng lên = cùng một nền) */
(function () {
  const NR = [[0, 760], [180, 720], [380, 700], [560, 712], [760, 676], [960, 652], [1120, 640], [1280, 652], [1420, 690], [1500, 760], [1575, 965], [1645, 772], [1730, 706], [1880, 690], [1920, 700]];
  const FR = [[0, 650], [260, 610], [520, 628], [820, 585], [1100, 600], [1380, 575], [1650, 620], [1920, 600]];
  const H = [1120, 430], START = [1120, 735], C1 = [1500, 410], END = [1585, 1030];
  const poly = (pts) => 'M ' + pts.map((p) => p.join(' ')).join(' L ');
  let uid = 0;

  // vị trí theo tiến trình u ∈ [0,1] trên toàn đường bay (dùng cho mode nine): 0–0.35 bay lên, 0.35–0.7 lơ lửng, 0.7–1 lao xuống
  function pathAt(u) {
    if (u <= 0.35) { const q = u / 0.35; return [H[0], START[1] + (H[1] - START[1]) * q]; }
    if (u <= 0.7) return H.slice();
    const q = (u - 0.7) / 0.3, a = 1 - q;
    return [a * a * H[0] + 2 * a * q * C1[0] + q * q * END[0], a * a * H[1] + 2 * a * q * C1[1] + q * q * END[1]];
  }

  function scene(A, svg, opt = {}) {
    const id = 'rf' + ++uid;
    const defs = A.svgEl('defs', {}, svg);
    const g = A.svgEl('linearGradient', { id: id + 'sky', x1: 0, y1: 0, x2: 0, y2: 700, gradientUnits: 'userSpaceOnUse' }, defs);
    [[0, '#080c18'], [0.5, '#221d36'], [0.78, '#5c3540'], [1, '#b45f48']].forEach(([o, c]) => A.svgEl('stop', { offset: o, 'stop-color': c }, g));
    A.svgEl('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: `url(#${id}sky)` }, svg);
    if (!opt.noStars) {
      const r = A.rng(7);
      for (let i = 0; i < 70; i++) A.svgEl('circle', { cx: r() * 1920, cy: r() * 420, r: 0.8 + r() * 1.6, fill: '#fff', opacity: (0.15 + r() * 0.45).toFixed(2) }, svg);
    }
    A.svgEl('path', { d: poly(FR) + ' L 1920 1080 L 0 1080 Z', fill: '#1b1727' }, svg);
    const tri = A.svgEl('g', {}, svg);
    const sc = opt.triScale || 1;
    A.svgEl('polygon', { points: `${-72 * sc},${16 * sc} ${72 * sc},${16 * sc} 0,${-22 * sc}`, fill: '#040406', stroke: 'rgba(255,190,150,0.16)', 'stroke-width': 1.5 }, tri);
    A.svgEl('path', { d: `M ${-60 * sc} ${16 * sc} L ${60 * sc} ${16 * sc}`, stroke: 'rgba(255,255,255,0.08)', 'stroke-width': 2 }, tri);
    A.svgEl('path', { d: poly(NR) + ' L 1920 1080 L 0 1080 Z', fill: '#06070b' }, svg);
    const rim = A.svgEl('path', { d: poly(NR), fill: 'none', stroke: 'rgba(255,165,110,0.38)', 'stroke-width': 2.5 }, svg);
    return { tri, rim };
  }
  const place = (el, x, y, op) => { el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); el.setAttribute('opacity', op.toFixed(3)); };
  const chip = (A, root, text, css) => { const e = A.el('', root, text); e.style.cssText = `position:absolute;padding:10px 18px;background:rgba(6,8,12,.78);border-left:5px solid ${A.pal.warn};font:600 28px/1 ${A.monoFont};letter-spacing:.12em;color:${A.pal.ink};white-space:nowrap;opacity:0;${css}`; return e; };

  DOC_GFX['ridge-flight'] = {
    build(root, p, A) {
      const S = { p, mode: p.mode || 'flight' };
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      if (S.mode === 'nine') {
        svg.remove();
        const bg = A.el('', root); bg.style.cssText = `position:absolute;inset:0;background:${A.pal.bg}`;
        const fw = 450, fh = 253, gap = 24, x0 = (1920 - (3 * fw + 2 * gap)) / 2, y0 = 205;
        S.frames = [];
        for (let i = 0; i < 9; i++) {
          const box = A.el('', root); box.style.cssText = `position:absolute;left:${x0 + (i % 3) * (fw + gap)}px;top:${y0 + Math.floor(i / 3) * (fh + gap)}px;width:${fw}px;height:${fh}px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.6);outline:2px solid rgba(255,255,255,.12);opacity:0`;
          const s = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: fw, height: fh }, box); s.style.cssText = `position:absolute;left:0;top:0;width:${fw}px;height:${fh}px;overflow:hidden`;
          const sc = scene(A, s, { triScale: 1.5 });
          const [x, y] = pathAt(i / 8);
          place(sc.tri, x, y, 1);
          const num = A.el('', box, String(i + 1)); num.style.cssText = `position:absolute;left:10px;top:8px;font:700 30px/1 ${A.monoFont};color:${A.pal.ink};text-shadow:0 2px 6px #000`;
          S.frames.push({ box, rim: sc.rim });
        }
        return S;
      }
      const sc = scene(A, svg);
      S.tri = sc.tri; S.rim = sc.rim; S.svg = svg;
      if (p.trace) S.trace = A.svgEl('path', { d: `M ${START[0]} ${START[1]} L ${H[0]} ${H[1]} Q ${C1[0]} ${C1[1]} ${END[0]} ${END[1]}`, fill: 'none', stroke: A.pal.warn, 'stroke-width': 3, 'stroke-dasharray': '10 12', opacity: 0.6 }, svg);
      if (S.trace) svg.insertBefore(S.trace, S.tri);
      if (p.track || S.mode === 'flight') {
        S.box = A.svgEl('g', { opacity: 0 }, svg);
        const c = 26, w = 110, h = 66;
        [[-w, -h, 1, 1], [w, -h, -1, 1], [-w, h, 1, -1], [w, h, -1, -1]].forEach(([x, y, dx, dy]) => A.svgEl('path', { d: `M ${x + dx * c} ${y} L ${x} ${y} L ${x} ${y + dy * c}`, stroke: A.pal.warn, 'stroke-width': 3, fill: 'none' }, S.box));
        S.phase = A.el('', root, ''); S.phase.style.cssText = `position:absolute;font:600 30px/1 ${A.monoFont};letter-spacing:.1em;color:${A.pal.warn};text-shadow:0 2px 8px #000;white-space:nowrap;opacity:0;transform:translateX(-50%)`;
      }
      if (p.heightAt != null || S.mode === 'distance') {
        S.hb = A.svgEl('path', { d: `M 1300 640 L 1325 640 L 1325 ${H[1]} L 1300 ${H[1]}`, stroke: A.pal.ink, 'stroke-width': 4, fill: 'none' }, svg);
        S.hbLab = A.el('', root, S.mode === 'distance' ? '200–300 FT ABOVE THE RIDGE  ✓' : '200–300 FT'); S.hbLab.style.cssText = `position:absolute;left:1350px;top:${(640 + H[1]) / 2 - 24}px;font:700 48px/1 ${A.titleFont};letter-spacing:.04em;color:${A.pal.ink};text-shadow:0 2px 10px #000;white-space:nowrap;opacity:0`;
      }
      if (p.audio) {
        const a = A.el('', root); a.style.cssText = `position:absolute;left:1470px;top:860px;width:380px;height:120px;background:rgba(6,8,12,.8);border:1px solid rgba(255,255,255,.14);opacity:0`;
        const lab = A.el('', a, 'AUDIO'); lab.style.cssText = `position:absolute;left:16px;top:12px;font:600 20px/1 ${A.monoFont};letter-spacing:.2em;color:${A.pal.muted}`;
        const lab2 = A.el('', a, p.audioLabel || 'NONE REPORTED'); lab2.style.cssText = `position:absolute;right:16px;top:12px;font:600 20px/1 ${A.monoFont};letter-spacing:.14em;color:${A.pal.warn}`;
        const s = A.svgEl('svg', { viewBox: '0 0 380 120', width: 380, height: 120 }, a); s.style.cssText = 'position:absolute;left:0;top:0;width:380px;height:120px';
        S.wave = A.svgEl('path', { d: 'M 16 78 L 364 78', stroke: A.pal.ink, 'stroke-width': 2.5, fill: 'none' }, s);
        S.audioBox = a;
      }
      if (S.mode === 'sensors') {
        const g = (S.sens = A.svgEl('g', { opacity: 0 }, svg));
        A.svgEl('polygon', { points: '440,800 0,560 0,900', fill: 'rgba(255,176,32,0.12)', stroke: 'rgba(255,176,32,0.4)', 'stroke-width': 2 }, g);
        A.svgEl('path', { d: 'M 470 812 L 420 1000 M 470 812 L 470 1010 M 470 812 L 525 1000', stroke: '#9aa4ae', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
        A.svgEl('rect', { x: 420, y: 770, width: 120, height: 60, rx: 8, fill: '#2a313b', stroke: '#9aa4ae', 'stroke-width': 3 }, g);
        A.svgEl('rect', { x: 398, y: 784, width: 28, height: 32, fill: '#9aa4ae' }, g);
        S.sensLab = chip(A, root, 'MAIN SENSORS  ←  POINTED ELSEWHERE', 'left:150px;top:520px');
        S.hand = [chip(A, root, 'BINOCULARS', 'left:1320px;top:760px'), chip(A, root, 'HANDHELD THERMAL SCOPE', 'left:1320px;top:830px')];
      }
      if (S.mode === 'distance') {
        const g = (S.agents = A.svgEl('g', { opacity: 0 }, svg));
        A.svgEl('path', { d: 'M 0 900 Q 380 850 760 930 L 760 1080 L 0 1080 Z', fill: '#020204' }, g);
        [[300, 862], [372, 866]].forEach(([x, y], i) => {
          A.svgEl('circle', { cx: x, cy: y - 78, r: 15, fill: '#020204', stroke: 'rgba(255,165,110,.35)', 'stroke-width': 2 }, g);
          A.svgEl('path', { d: `M ${x - 22} ${y} L ${x - 18} ${y - 60} Q ${x} ${y - 70} ${x + 18} ${y - 60} L ${x + 22} ${y} Z`, fill: '#020204', stroke: 'rgba(255,165,110,.35)', 'stroke-width': 2 }, g);
        });
        S.dist = A.svgEl('path', { d: `M 345 770 L ${H[0] - 80} ${H[1] + 20}`, stroke: A.pal.warn, 'stroke-width': 4, 'stroke-dasharray': '14 12', fill: 'none' }, svg);
        S.q = A.el('', root, 'DISTANCE TO WITNESSES: ?'); S.q.style.cssText = `position:absolute;left:520px;top:520px;font:700 54px/1 ${A.titleFont};letter-spacing:.04em;color:${A.pal.warn};text-shadow:0 2px 12px #000;white-space:nowrap;opacity:0;transform:rotate(-19deg);transform-origin:0 0`;
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      if (S.mode === 'nine') {
        const at = p.at ?? shot.start, st = p.step || 0.14;
        const sq = p.sameAt != null ? A.clamp((t - p.sameAt) / 0.5) : 0;
        S.frames.forEach(({ box, rim }, i) => {
          const q = A.clamp((t - at - i * st) / 0.3);
          box.style.opacity = String(q); box.style.transform = `scale(${0.92 + 0.08 * A.ease('out', q)})`;
          rim.setAttribute('stroke', sq > 0 ? `rgba(255,176,32,${(0.38 + 0.6 * sq).toFixed(2)})` : 'rgba(255,165,110,0.38)');
          rim.setAttribute('stroke-width', String(2.5 + 6 * sq));
        });
        return;
      }
      // vị trí vật thể theo pha
      const riseAt = p.riseAt ?? (p.start === 'hover' ? -1e9 : shot.start + 0.3), rd = p.riseDur || 1.6, dd = p.dropDur || 0.9;
      let x = H[0], y, vis = 1, phase = '';
      const rq = A.ease('inOutSine', (t - riseAt) / rd);
      y = START[1] + (H[1] - START[1]) * rq;
      if (t < riseAt) vis = 0;
      const L = p.labels || {};
      phase = rq < 1 ? (L.rise || 'VERTICAL ASCENT · ≈10 S') : (L.hover || 'HOVER · ≈20 S');
      if (p.hoverAt != null && t < p.hoverAt && rq >= 1) phase = L.rise || 'VERTICAL ASCENT · ≈10 S';
      let dq = 0;
      if (p.dropAt != null && t >= p.dropAt) {
        dq = A.clamp((t - p.dropAt) / dd);
        const q = Math.pow(dq, 2.2), a = 1 - q;
        x = a * a * H[0] + 2 * a * q * C1[0] + q * q * END[0]; y = a * a * H[1] + 2 * a * q * C1[1] + q * q * END[1];
        phase = L.drop || 'INTO THE CANYON · 2–3 S';
      }
      place(S.tri, x, y, vis);
      if (S.trace) A.drawOn(S.trace, p.dropAt != null ? 0.45 * rq + 0.55 * dq : 0.45 * rq);
      if (S.box) {
        const bq = A.clamp((t - riseAt - 0.4) / 0.3) * (1 - A.clamp((dq - 0.35) / 0.2));
        S.box.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        S.box.setAttribute('opacity', (p.track === false ? 0 : bq).toFixed(3));
        S.phase.textContent = phase;
        S.phase.style.left = x + 'px'; S.phase.style.top = (y + 88) + 'px';
        S.phase.style.opacity = String(p.track === false ? 0 : bq);
      }
      if (S.hb) {
        const hAt = S.mode === 'distance' ? (p.knownAt ?? shot.start + 0.4) : p.heightAt;
        const hq = A.clamp((t - hAt) / 0.5) * (1 - A.clamp(dq * 4));
        A.drawOn(S.hb, hq); A.fade(S.hbLab, hq * 1.4 - 0.4);
      }
      if (S.wave) {
        A.fade(S.audioBox, (t - shot.start - 0.3) / 0.4);
        let d = 'M 16 78';
        for (let i = 1; i <= 58; i++) { const xx = 16 + i * 6; d += ` L ${xx} ${(78 + 0.8 * Math.sin(xx * 0.9 + t * 9)).toFixed(1)}`; }
        S.wave.setAttribute('d', d);
      }
      if (S.sens) {
        const sq = A.clamp((t - (p.sensorsAt ?? shot.start + 0.2)) / 0.5);
        S.sens.setAttribute('opacity', sq.toFixed(3)); A.fade(S.sensLab, sq);
        S.hand.forEach((e, i) => A.pop(e, (t - (p.handAt ?? 1e9) - i * 0.5) / 0.35));
      }
      if (S.agents) {
        S.agents.setAttribute('opacity', A.clamp((t - shot.start) / 0.4).toFixed(3));
        const uq = A.clamp((t - (p.unknownAt ?? 1e9)) / 0.7);
        A.drawOn(S.dist, uq); A.fade(S.q, (uq - 0.6) / 0.4);
      }
    },
  };
})();
