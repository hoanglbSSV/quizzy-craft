/* sky-sighting (riêng tập Pentagon Release 08) – minh hoạ mô tả nhân chứng trên nền ảnh bầu trời (bg).
   mode "hover" (v49–v50, Kelly Johnson 1953): vật thể elip tối hiện ra, đứng yên (đồng hồ "phút" chạy), rồi lao về TÂY (trái) và biến mất.
   mode "formation" (v59, 1947): 9 đĩa sáng xếp hàng bay ngang trời (trái → phải) trong `dur` giây.
   params: mode, at, holdAt, holdLabel, exitAt (hover) · count, at, dur (formation) */
(function () {
  DOC_GFX['sky-sighting'] = {
    build(root, p, A) {
      const S = { p };
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      const defs = A.svgEl('defs', {}, svg);
      const blur = A.svgEl('filter', { id: 'ss-blur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs); A.svgEl('feGaussianBlur', { stdDeviation: 3 }, blur);
      const glow = A.svgEl('filter', { id: 'ss-glow', x: '-100%', y: '-100%', width: '300%', height: '300%' }, defs); A.svgEl('feGaussianBlur', { stdDeviation: 6 }, glow);
      if (p.mode === 'formation') {
        S.discs = Array.from({ length: p.count || 9 }, (_, i) => {
          const g = A.svgEl('g', {}, svg);
          A.svgEl('ellipse', { cx: 0, cy: 0, rx: 30, ry: 9, fill: '#fff8e0', opacity: 0.55, filter: 'url(#ss-glow)' }, g);
          A.svgEl('ellipse', { cx: 0, cy: 0, rx: 22, ry: 6, fill: '#fffdf2' }, g);
          return { g, i };
        });
      } else {
        S.x = 1180; S.y = 330;
        S.trail = A.svgEl('path', { d: '', stroke: 'rgba(20,18,16,.55)', 'stroke-width': 18, 'stroke-linecap': 'round', fill: 'none', filter: 'url(#ss-blur)' }, svg);
        S.obj = A.svgEl('ellipse', { cx: S.x, cy: S.y, rx: 70, ry: 17, fill: '#14120f', filter: 'url(#ss-blur)', opacity: 0 }, svg);
        S.ring = A.svgEl('circle', { cx: S.x, cy: S.y, r: 120, fill: 'none', stroke: A.pal.accent, 'stroke-width': 4, opacity: 0 }, svg);
        S.clock = A.el('', root, ''); S.clock.style.cssText = `position:absolute;left:${S.x + 150}px;top:${S.y - 40}px;font:700 40px/1.1 ${A.titleFont};letter-spacing:.06em;color:${A.pal.ink};text-shadow:0 2px 10px rgba(0,0,0,.8);opacity:0;white-space:nowrap`;
        S.west = A.el('', root, '← WEST'); S.west.style.cssText = `position:absolute;left:160px;top:${S.y - 30}px;font:700 52px/1 ${A.titleFont};letter-spacing:.08em;color:${A.pal.warn};text-shadow:0 2px 10px rgba(0,0,0,.8);opacity:0`;
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, t0 = p.at ?? shot.start;
      if (S.discs) {
        const d = p.dur || 4.5, n = S.discs.length;
        S.discs.forEach(({ g, i }) => {
          const u = (t - t0) / d, x = -200 + (u * 2400) - i * 120, y = 300 - i * 14 + Math.sin(t * 3 + i) * 6;
          const flash = 0.6 + 0.4 * Math.abs(Math.sin(t * 6 + i * 0.9));
          g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(8 * Math.sin(t * 2 + i)).toFixed(2)})`);
          g.setAttribute('opacity', (t >= t0 ? flash : 0).toFixed(3));
        });
        return;
      }
      const a = A.clamp((t - t0) / 1.0);
      const ex = p.exitAt != null ? A.clamp((t - p.exitAt) / 1.1) : 0, e = ex * ex * ex;
      const x = S.x - e * 1500, y = S.y - e * 40;
      S.obj.setAttribute('cx', x.toFixed(1)); S.obj.setAttribute('cy', y.toFixed(1));
      S.obj.setAttribute('opacity', String(a * (1 - A.clamp((ex - 0.75) / 0.25))));
      S.trail.setAttribute('d', ex > 0 ? `M ${S.x} ${S.y} L ${x.toFixed(1)} ${y.toFixed(1)}` : '');
      S.trail.setAttribute('opacity', String(A.clamp(ex * 3) * (1 - A.clamp((t - p.exitAt - 1.2) / 1.0))));
      const hq = A.clamp((t - (p.holdAt ?? 1e9)) / 0.4) * (1 - A.clamp(ex * 4));
      S.ring.setAttribute('opacity', String(hq)); S.ring.setAttribute('r', (110 + 8 * Math.sin(t * 2.4)).toFixed(1));
      // không đếm phút giả – hồ sơ chỉ nói "several minutes"
      S.clock.textContent = p.holdLabel || 'STATIONARY';
      S.clock.style.opacity = String(hq);
      A.fade(S.west, ex * 3);
    },
  };
})();
