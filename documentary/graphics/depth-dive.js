/* depth-dive – lặn xuống (hoặc bay lên): nước tối dần, thước độ sâu trôi, bộ đếm mét chạy, mốc hiện khi đi qua.
   Dùng lại cho mọi câu chuyện "xuống sâu / lên cao" (đổi unit, from/to, marks, colors).
   params:
     from, to        độ sâu đầu/cuối (vd 0 → 10935)
     t0, t1          mốc bắt đầu/kết thúc lặn (vd "@El punto", "@metros")
     unit            "m" (mặc định)
     tick            khoảng giữa vạch lớn (mặc định 1000)
     marks           [{depth, label, sub?}] – nhãn bám thước, hiện khi đi tới
     counterLabel    dòng nhỏ dưới bộ đếm (vd "bajo la superficie")
     finalLabel      dòng chữ lớn hiện khi tới đáy (vd "Challenger Deep"), finalAt (mặc định t1)
     colors          {top:"#1d5a7a", bottom:"#020407"}  – màu nước ở mặt / ở đáy */
(function () {
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, q) => a.map((v, i) => Math.round(v + (b[i] - v) * q));
  DOC_GFX['depth-dive'] = {
    build(root, p, A) {
      const S = { p, from: p.from ?? 0, to: p.to ?? 1000, unit: p.unit || 'm', tick: p.tick || 1000, k: p.pxPerUnit || 0.2 };
      S.top = hex((p.colors && p.colors.top) || '#1d5a7a'); S.bot = hex((p.colors && p.colors.bottom) || '#020407');
      S.bg = A.el('', root); S.bg.style.cssText = 'position:absolute;inset:0';
      S.rays = A.el('', root); S.rays.style.cssText = 'position:absolute;inset:-10% 0 40% 0;background:repeating-linear-gradient(100deg,rgba(255,255,255,.07) 0 40px,transparent 40px 140px);filter:blur(18px);mix-blend-mode:screen';
      A.grid(root, { step: 96, op: 0.045 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      // thước bên phải: vạch trôi theo độ sâu, kim cố định ở giữa
      const RX = 1480;
      S.ruler = A.svgEl('g', {}, svg);
      const lo = Math.min(S.from, S.to), hi = Math.max(S.from, S.to);
      for (let d = Math.floor(lo / (S.tick / 5)) * (S.tick / 5); d <= hi + S.tick; d += S.tick / 5) {
        const big = Math.abs(d % S.tick) < 1e-6, y = d * S.k;
        A.svgEl('line', { x1: RX, x2: RX + (big ? 70 : 34), y1: y, y2: y, stroke: `rgba(232,236,239,${big ? 0.75 : 0.32})`, 'stroke-width': big ? 3 : 2 }, S.ruler);
        if (big) { const tx = A.svgEl('text', { x: RX + 90, y: y + 12, fill: 'rgba(232,236,239,.75)', 'font-size': 34, 'font-family': A.titleFont, 'font-weight': 700 }, S.ruler); tx.textContent = A.fmtNum(d) + ' ' + S.unit; }
      }
      A.svgEl('line', { x1: RX, x2: RX, y1: lo * S.k - 2000, y2: hi * S.k + 2000, stroke: 'rgba(232,236,239,.35)', 'stroke-width': 2 }, S.ruler);
      // kim chỉ độ sâu hiện tại
      A.svgEl('path', { d: `M ${RX - 18} 540 l -30 -18 v 36 z`, fill: A.pal.accent }, svg);
      A.svgEl('line', { x1: RX - 46, x2: RX + 80, y1: 540, y2: 540, stroke: A.pal.accent, 'stroke-width': 3 }, svg);
      // nhãn mốc
      S.marks = (p.marks || []).map((m) => {
        const g = A.svgEl('g', {}, S.ruler);
        A.svgEl('circle', { cx: RX, cy: m.depth * S.k, r: 9, fill: A.pal.accent }, g);
        const t = A.svgEl('text', { x: RX - 80, y: m.depth * S.k + 12, fill: A.pal.ink, 'font-size': 40, 'font-family': A.titleFont, 'font-weight': 700, 'text-anchor': 'end' }, g); t.textContent = String(m.label || '').toUpperCase();
        if (m.sub) { const s2 = A.svgEl('text', { x: RX - 80, y: m.depth * S.k + 50, fill: A.pal.muted, 'font-size': 26, 'font-family': A.bodyFont, 'text-anchor': 'end' }, g); s2.textContent = m.sub; }
        return { m, g };
      });
      // bộ đếm lớn bên trái
      S.box = A.el('', root); S.box.style.cssText = 'position:absolute;left:150px;top:50%;transform:translateY(-50%)';
      S.num = A.el('', S.box); S.num.style.cssText = `font:700 250px/0.9 ${A.titleFont};color:${A.pal.ink};font-variant-numeric:tabular-nums;white-space:nowrap;text-shadow:0 8px 40px rgba(0,0,0,.6)`;
      S.lab = A.el('', S.box, p.counterLabel || ''); S.lab.style.cssText = `margin-top:18px;font:500 42px/1.2 ${A.bodyFont};color:${A.pal.muted}`;
      S.fin = A.el('', S.box, p.finalLabel || ''); S.fin.style.cssText = `margin-top:26px;display:inline-block;padding:12px 30px;background:${A.pal.accent};color:#fff;font:700 58px/1 ${A.titleFont};letter-spacing:.04em;text-transform:uppercase;opacity:0;transform-origin:0 50%`;
      if (!p.finalLabel) S.fin.style.display = 'none';
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, t0 = p.t0 ?? shot.start, t1 = p.t1 ?? shot.end;
      const q = A.ease('inOutSine', (t - t0) / Math.max(0.1, t1 - t0));
      const d = A.lerp(S.from, S.to, q), frac = A.clamp((d - Math.min(S.from, S.to)) / Math.max(1, Math.abs(S.to - S.from)));
      const c1 = mix(S.top, S.bot, Math.pow(frac, 0.55)), c2 = mix(S.top, S.bot, Math.min(1, Math.pow(frac, 0.55) + 0.35));
      S.bg.style.background = `linear-gradient(180deg, rgb(${c1}) 0%, rgb(${c2}) 100%)`;
      S.rays.style.opacity = A.clamp(1 - frac * 6) * 0.9;
      S.rays.style.transform = `translateX(${Math.sin(t * 0.25) * 40}px)`;
      S.ruler.setAttribute('transform', `translate(0 ${540 - d * S.k})`);
      S.num.textContent = A.fmtNum(Math.round(d)) + ' ' + S.unit;
      for (const o of S.marks) { const passed = A.clamp(((S.to >= S.from ? d - o.m.depth : o.m.depth - d) + S.tick * 0.25) / (S.tick * 0.25)); o.g.style.opacity = 0.25 + 0.75 * passed; }
      if (p.finalLabel) A.pop(S.fin, (t - (p.finalAt ?? t1)) / 0.5, { from: 0.6 });
    },
  };
})();
