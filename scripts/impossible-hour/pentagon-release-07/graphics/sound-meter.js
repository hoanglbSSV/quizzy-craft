/* sound-meter (riêng tập Pentagon Release 07) – motif âm thanh của tập: "absolute acoustic silence".
   mode "flat" (v01, v20): sóng âm dao động rồi tắt hẳn thành đường phẳng ở flatAt (đường phẳng giữ nguyên tới hết shot).
                params: flatAt, label (chữ nhỏ dưới đường), startFlat (true = phẳng từ đầu)
   mode "bars" (v22): thanh "độ ồn" MINH HOẠ (không có số dB – không đo đạc) cho từng loại máy bay, hàng cuối = vật thể: thanh rỗng + "SILENT (REPORTED)".
                params: rows[{label, level 0..1, at, hot?}], note
   Mọi dao động tính từ t (hàm thuần), không random. */
(function () {
  DOC_GFX['sound-meter'] = {
    build(root, p, A) {
      const S = { p, mode: p.mode || 'flat' };
      A.grid(root, { step: 96, op: 0.04 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      if (S.mode === 'bars') {
        S.rows = (p.rows || []).map((r, i) => {
          const y = 330 + i * 150, x = 700, w = 980;
          const lab = A.el('', root, r.label); lab.style.cssText = `position:absolute;left:${x - 40}px;top:${y + 14}px;translate:-100% 0;font:700 46px/1 ${A.titleFont};letter-spacing:.04em;color:${r.hot ? A.pal.warn : A.pal.ink};white-space:nowrap;opacity:0`;
          A.svgEl('rect', { x, y, width: w, height: 76, fill: 'none', stroke: 'rgba(255,255,255,.16)', 'stroke-width': 2 }, svg);
          const segs = [];
          const n = 28;
          for (let k = 0; k < n; k++) segs.push(A.svgEl('rect', { x: x + 6 + k * (w - 12) / n, y: y + 8, width: (w - 12) / n - 6, height: 60, fill: k > n * 0.75 ? A.pal.accent : k > n * 0.5 ? A.pal.warn : '#9aa4ae', opacity: 0 }, svg));
          let zero = null;
          if (r.hot) { zero = A.el('', root, 'SILENT  (REPORTED)'); zero.style.cssText = `position:absolute;left:${x + 30}px;top:${y + 16}px;font:700 46px/1 ${A.titleFont};letter-spacing:.06em;color:${A.pal.warn};opacity:0`; }
          return { r, lab, segs, zero };
        });
        return S;
      }
      S.wave = A.svgEl('path', { d: '', stroke: A.pal.ink, 'stroke-width': 5, fill: 'none', 'stroke-linejoin': 'round' }, svg);
      S.glow = A.svgEl('path', { d: '', stroke: A.pal.warn, 'stroke-width': 14, fill: 'none', opacity: 0.18 }, svg);
      svg.insertBefore(S.glow, S.wave);
      S.lab = A.el('', root, p.label || ''); S.lab.style.cssText = `position:absolute;left:0;right:0;top:700px;text-align:center;font:600 30px/1 ${A.monoFont};letter-spacing:.3em;color:${A.pal.muted};opacity:0`;
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      if (S.mode === 'bars') {
        S.rows.forEach(({ r, lab, segs, zero }) => {
          A.fade(lab, (t - r.at) / 0.3);
          const on = A.clamp((t - r.at) / 0.6), lvl = (r.level || 0) * (0.94 + 0.06 * Math.sin(t * 17 + r.at * 3));
          segs.forEach((s, k) => s.setAttribute('opacity', (k / segs.length < lvl * on ? 0.92 : 0).toFixed(2)));
          if (zero) A.fade(zero, (t - r.at - 0.3) / 0.4);
        });
        return;
      }
      const fAt = p.startFlat ? -1e9 : (p.flatAt ?? shot.start + 1), f = A.clamp((t - fAt) / 0.6);
      const amp = (1 - A.ease('out', f)) * A.clamp((t - shot.start) / 0.3);
      let d = '';
      for (let i = 0; i <= 240; i++) {
        const x = 160 + i * 6.66, env = Math.sin((i / 240) * Math.PI);
        const y = 540 + amp * env * (90 * Math.sin(i * 0.31 + t * 11) * Math.sin(i * 0.047 + t * 2.3) + 40 * Math.sin(i * 0.9 + t * 23));
        d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      S.wave.setAttribute('d', d); S.glow.setAttribute('d', d);
      S.glow.setAttribute('opacity', (0.18 + 0.25 * f).toFixed(2));
      A.fade(S.lab, (t - fAt - 0.4) / 0.5);
    },
  };
})();
