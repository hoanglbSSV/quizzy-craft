/* radar-track (riêng tập Pentagon Release 08) – màn radar minh hoạ hồ sơ DOW-UAP-D165 (2023), dùng lại nhiều lần với trạng thái khác nhau.
   8 chấm phát hiện (cách nhau 12 giây radar), nối thành đường, đường bẻ 39° ngược chiều kim đồng hồ sau ~48 giây.
   Vị trí chấm là SƠ ĐỒ (không phải toạ độ thật). Bảng số bên phải đọc từ số chấm đang hiện.
   params:
     mode        "track" | "gaps" (khoảng mù 12 s giữa các lần quét) | "split" (8 chấm có thể là nhiều mục tiêu) | "flood" (màn radar bị "ngập" báo cáo giả – 1952)
     t0, step    chấm i hiện ở t0 + i*step (step lớn → chỉ chấm đầu)
     counterAt   bảng số bắt đầu hiện (mặc định ngay)
     connectAt   nối các chấm     distAt, distLabel   thước quãng đường
     turnAt      làm nổi chỗ bẻ hướng + đường dự kiến thẳng   angleAt, angleLabel
     gapAt, blindAt   (gaps)      splitAt, ghostAt (split)      floodAt, floodDur (flood)
     zoom, zoomAt  phóng vào đường bay     flicker   chấm nhấp nháy
     stampText, stampAt   dấu chữ đỏ      label (tag trên), note (dòng nhỏ dưới) */
(function () {
  const G = '#6CFFA0', GD = 'rgba(108,255,160,', CX = 760, CY = 620, R = 360;
  const PTS = (() => {
    const out = [], d = 78, a0 = (20 * Math.PI) / 180, a1 = (59 * Math.PI) / 180;
    let x = 495, y = 795;
    for (let i = 0; i < 8; i++) { out.push([x, y]); const a = i < 4 ? a0 : a1; x += d * Math.cos(a); y -= d * Math.sin(a); }
    return out;
  })();
  DOC_GFX['radar-track'] = {
    build(root, p, A) {
      const S = { p };
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root);
      svg.style.cssText = 'position:absolute;inset:0';
      S.svg = svg;
      const defs = A.svgEl('defs', {}, svg);
      const cp = A.svgEl('clipPath', { id: 'rt-clip' }, defs); A.svgEl('circle', { cx: CX, cy: CY, r: R }, cp);
      const grad = A.svgEl('radialGradient', { id: 'rt-bg' }, defs);
      A.svgEl('stop', { offset: '0%', 'stop-color': '#0c2a1b' }, grad); A.svgEl('stop', { offset: '100%', 'stop-color': '#04100a' }, grad);
      S.scope = A.svgEl('g', {}, svg);
      S.disc = A.svgEl('circle', { cx: CX, cy: CY, r: R, fill: 'url(#rt-bg)', stroke: G, 'stroke-width': 3, 'stroke-opacity': 0.7 }, S.scope);
      for (let k = 1; k <= 3; k++) A.svgEl('circle', { cx: CX, cy: CY, r: (R * k) / 4, fill: 'none', stroke: G, 'stroke-opacity': 0.18, 'stroke-width': 2 }, S.scope);
      A.svgEl('path', { d: `M ${CX - R} ${CY} L ${CX + R} ${CY} M ${CX} ${CY - R} L ${CX} ${CY + R}`, stroke: G, 'stroke-opacity': 0.18, 'stroke-width': 2 }, S.scope);
      const inner = (S.inner = A.svgEl('g', { 'clip-path': 'url(#rt-clip)' }, S.scope));
      S.zoomG = A.svgEl('g', {}, inner);
      // vệt quét
      S.sweep = A.svgEl('g', {}, inner);
      for (let k = 0; k < 14; k++) {
        const a = (-k * 2.2 * Math.PI) / 180;
        A.svgEl('path', { d: `M ${CX} ${CY} L ${CX + R * Math.cos(a)} ${CY + R * Math.sin(a)} L ${CX + R * Math.cos(a - 0.04)} ${CY + R * Math.sin(a - 0.04)} Z`, fill: G, 'fill-opacity': 0.16 * (1 - k / 14) }, S.sweep);
      }
      A.svgEl('path', { d: `M ${CX} ${CY} L ${CX + R} ${CY}`, stroke: G, 'stroke-width': 3, 'stroke-opacity': 0.9 }, S.sweep);
      // đường dự kiến thẳng (khi bẻ hướng) + cung góc
      const [bx, by] = PTS[4], ex = bx + 260 * Math.cos((20 * Math.PI) / 180), ey = by - 260 * Math.sin((20 * Math.PI) / 180);
      S.proj = A.svgEl('path', { d: `M ${bx} ${by} L ${ex} ${ey}`, stroke: A.pal.ink, 'stroke-width': 3, 'stroke-dasharray': '10 10', fill: 'none', opacity: 0 }, S.zoomG);
      const ra = 110, ax0 = bx + ra * Math.cos((20 * Math.PI) / 180), ay0 = by - ra * Math.sin((20 * Math.PI) / 180), ax1 = bx + ra * Math.cos((59 * Math.PI) / 180), ay1 = by - ra * Math.sin((59 * Math.PI) / 180);
      S.arc = A.svgEl('path', { d: `M ${ax0} ${ay0} A ${ra} ${ra} 0 0 0 ${ax1} ${ay1}`, stroke: A.pal.warn, 'stroke-width': 5, fill: 'none', opacity: 0 }, S.zoomG);
      S.bendRing = A.svgEl('circle', { cx: bx, cy: by, r: 26, fill: 'none', stroke: A.pal.warn, 'stroke-width': 4, opacity: 0 }, S.zoomG);
      // đường nối
      S.line = A.svgEl('path', { d: 'M ' + PTS.map((q) => q.join(' ')).join(' L '), stroke: G, 'stroke-width': 4, fill: 'none', opacity: 0 }, S.zoomG);
      // thước quãng đường
      const [x0, y0] = PTS[0], [x7, y7] = PTS[7];
      S.dist = A.svgEl('path', { d: `M ${x0 - 30} ${y0 + 40} L ${x7 + 60} ${y7 + 10}`, stroke: A.pal.warn, 'stroke-width': 3, 'stroke-dasharray': '4 8', fill: 'none', opacity: 0 }, S.zoomG);
      // chấm
      const grp = [0, 0, 0, 1, 1, 1, 2, 2], gcol = [G, '#FFD84A', '#7FD7FF'];
      S.blips = PTS.map(([x, y], i) => ({ c: A.svgEl('circle', { cx: x, cy: y, r: 11, fill: G }, S.zoomG), halo: A.svgEl('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: G, 'stroke-width': 3 }, S.zoomG), g: gcol[grp[i]] }));
      // chấm giả (split/flood)
      const rnd = A.rng(p.mode === 'flood' ? 52 : 23);
      S.ghosts = Array.from({ length: p.mode === 'flood' ? 90 : 12 }, () => {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * R * 0.95;
        return { c: A.svgEl('circle', { cx: CX + rr * Math.cos(a), cy: CY + rr * Math.sin(a), r: 7 + rnd() * 5, fill: p.mode === 'flood' ? A.pal.accent : '#9fb3a8', opacity: 0 }, S.zoomG), d: rnd(), ph: rnd() * 6 };
      });
      // bảng số
      const panel = (S.panel = A.el('', root));
      panel.style.cssText = `position:absolute;left:1220px;top:300px;width:620px;font:600 30px/1 ${A.monoFont};color:${G};opacity:0`;
      const tag = A.el('', panel, p.label || ''); tag.style.cssText = `font:600 22px/1.3 ${A.monoFont};letter-spacing:.14em;color:${A.pal.muted};margin-bottom:34px;white-space:normal`;
      const row = (k) => { const r = A.el('', panel); r.style.cssText = 'display:flex;justify-content:space-between;border-bottom:1px solid rgba(108,255,160,.25);padding:14px 0;opacity:0'; A.el('', r, k).style.color = A.pal.muted; const v = A.el('', r, ''); v.style.cssText = `font:700 44px/1 ${A.titleFont};letter-spacing:.04em`; return { r, v }; };
      if (p.mode === 'flood') { S.rContacts = row('SCOPE STATUS'); }
      else { S.rDet = row('DETECTIONS'); S.rTime = row('ELAPSED'); S.rAlt = row('ALTITUDE'); S.rDist = row('DISTANCE'); S.rTurn = row('HEADING CHANGE'); }
      // timeline khoảng mù (gaps)
      if (p.mode === 'gaps') {
        const tl = (S.tl = A.el('', root)); tl.style.cssText = 'position:absolute;left:1220px;top:820px;width:600px;height:120px;opacity:0';
        S.gapEls = [];
        for (let i = 0; i < 7; i++) { const gEl = A.el('', tl); gEl.style.cssText = `position:absolute;left:${(i / 7) * 600 + 6}px;top:20px;width:${600 / 7 - 12}px;height:46px;background:#000;border:1px solid rgba(255,255,255,.15);opacity:0`; S.gapEls.push(gEl); }
        for (let i = 0; i < 8; i++) { const tk = A.el('', tl); tk.style.cssText = `position:absolute;left:${(i / 7) * 600 - 3}px;top:8px;width:6px;height:70px;background:${G}`; const tx = A.el('', tl, `${i * 12}s`); tx.style.cssText = `position:absolute;left:${(i / 7) * 600}px;top:84px;translate:-50% 0;font:600 20px/1 ${A.monoFont};color:${A.pal.muted}`; }
        S.blindLab = A.el('', tl, 'NO DATA BETWEEN SWEEPS'); S.blindLab.style.cssText = `position:absolute;left:0;top:-44px;font:700 28px/1 ${A.titleFont};letter-spacing:.1em;color:${A.pal.warn};opacity:0`;
      }
      if (p.distLabel) { S.distLab = A.el('', root, p.distLabel); S.distLab.style.cssText = `position:absolute;left:${(x0 + x7) / 2 + 40}px;top:${(y0 + y7) / 2 + 60}px;font:700 50px/1 ${A.titleFont};color:${A.pal.warn};letter-spacing:.04em;opacity:0;white-space:nowrap`; }
      if (p.angleLabel) { S.angLab = A.el('', root, p.angleLabel); S.angLab.style.cssText = `position:absolute;left:${bx + 150}px;top:${by - 150}px;font:700 64px/1 ${A.titleFont};color:${A.pal.warn};letter-spacing:.04em;opacity:0;white-space:nowrap`; }
      if (p.stampText) { S.stamp = A.el('', root, p.stampText); S.stamp.style.cssText = `position:absolute;left:${CX}px;top:${CY}px;white-space:nowrap;padding:12px 28px;border:8px solid ${A.pal.accent};border-radius:12px;font:700 96px/1 ${A.titleFont};letter-spacing:.06em;color:${A.pal.accent};background:rgba(10,13,18,.78);opacity:0`; }
      if (p.note) { S.note = A.el('', root, p.note); S.note.style.cssText = `position:absolute;left:1220px;top:1010px;font:500 22px/1.2 ${A.bodyFont};color:${A.pal.muted};opacity:0`; }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, st = shot.start, q0 = A.clamp((t - st) / 0.5);
      S.svg.style.opacity = String(q0);
      S.sweep.setAttribute('transform', `rotate(${((t * 120) % 360).toFixed(2)} ${CX} ${CY})`);
      // zoom
      if (p.zoom) { const z = 1 + (p.zoom - 1) * A.ease('inOut', (t - (p.zoomAt ?? st)) / 1.4); const [fx, fy] = PTS[4]; S.zoomG.setAttribute('transform', `translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`); }
      // chấm
      const t0 = p.t0 ?? st, step = p.step ?? 0.3;
      let shown = 0;
      const split = A.clamp((t - (p.splitAt ?? 1e9)) / 0.6);
      S.blips.forEach((b, i) => {
        const ta = t0 + i * step, a = t - ta;
        if (a < 0) { b.c.setAttribute('opacity', 0); b.halo.setAttribute('opacity', 0); return; }
        shown++;
        let o = 0.55 + 0.45 * Math.exp(-a * 1.2);
        if (p.flicker) o *= 0.65 + 0.35 * Math.abs(Math.sin(t * 5 + i * 1.7));
        b.c.setAttribute('opacity', o.toFixed(3)); b.c.setAttribute('fill', split > 0 ? b.g : G);
        b.c.setAttribute('r', (11 + 4 * split).toFixed(1));
        const h = A.clamp(a / 0.8); b.halo.setAttribute('r', (11 + 40 * h).toFixed(1)); b.halo.setAttribute('opacity', (0.8 * (1 - h)).toFixed(3));
      });
      // nối, quãng đường, bẻ hướng
      const cq = A.clamp((t - (p.connectAt ?? 1e9)) / 1.0);
      S.line.setAttribute('opacity', String(cq > 0 ? 1 - split * 0.85 : 0)); A.drawOn(S.line, cq);
      if (split > 0) S.line.setAttribute('stroke-dasharray', '6 14');
      const dq = A.clamp((t - (p.distAt ?? 1e9)) / 0.6);
      S.dist.setAttribute('opacity', String(dq)); if (S.distLab) A.fade(S.distLab, dq);
      const tq = A.clamp((t - (p.turnAt ?? 1e9)) / 0.7);
      S.proj.setAttribute('opacity', String(tq * 0.8)); S.bendRing.setAttribute('opacity', String(tq));
      const aq = A.clamp((t - (p.angleAt ?? p.turnAt ?? 1e9)) / 0.6);
      S.arc.setAttribute('opacity', String(aq)); A.drawOn(S.arc, aq); if (S.angLab) A.fade(S.angLab, aq);
      // chấm giả
      const gq = p.mode === 'flood' ? (t - (p.floodAt ?? 1e9)) / (p.floodDur || 3) : (t - (p.ghostAt ?? 1e9)) / 1.2;
      S.ghosts.forEach((g) => { const on = gq >= g.d ? 1 : 0; g.c.setAttribute('opacity', (on * (0.45 + 0.4 * Math.abs(Math.sin(t * 3 + g.ph)))).toFixed(3)); });
      if (p.mode === 'flood') { const fq = A.clamp(gq); S.disc.setAttribute('stroke', fq > 0.3 ? A.pal.accent : G); }
      // bảng số
      const pq = A.clamp((t - (p.counterAt ?? st)) / 0.4);
      S.panel.style.opacity = String(Math.max(q0 * 0.85, pq));
      const showRow = (r, q, v) => { if (!r) return; r.r.style.opacity = String(A.clamp(q)); if (v != null) r.v.textContent = v; };
      if (p.mode === 'flood') { const n = Math.round(S.ghosts.length * A.clamp(gq)); showRow(S.rContacts, pq, n > S.ghosts.length * 0.5 ? 'SATURATED' : n ? 'FALSE CONTACTS' : 'NORMAL'); }
      else {
        showRow(S.rDet, pq * (shown > 0), `${shown} / 8`);
        showRow(S.rTime, pq * (shown > 0), `${Math.max(0, shown - 1) * 12} S`);
        showRow(S.rAlt, pq * (shown > 0), '55–70K FT');
        showRow(S.rDist, dq, '38.5 MI');
        showRow(S.rTurn, aq, '39° CCW');
      }
      // khoảng mù
      if (S.tl) {
        const gp = A.clamp((t - (p.gapAt ?? 1e9)) / 0.5); S.tl.style.opacity = String(gp);
        S.gapEls.forEach((e, i) => { e.style.opacity = String(A.clamp((t - (p.gapAt ?? 1e9) - 0.3 - i * 0.12) / 0.3)); });
        const bq = A.clamp((t - (p.blindAt ?? 1e9)) / 0.5); S.blindLab.style.opacity = String(bq);
        S.inner.setAttribute('opacity', String(1 - 0.55 * bq * (0.5 + 0.5 * Math.cos(t * 2.1))));
      }
      if (S.stamp) { const s = A.clamp((t - p.stampAt) / 0.18); S.stamp.style.opacity = String(s); S.stamp.style.transform = `translate(-50%,-50%) rotate(-7deg) scale(${2.1 - 1.1 * s})`; }
      if (S.note) A.fade(S.note, (t - st - 0.5) / 0.4);
    },
  };
})();
