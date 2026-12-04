/* nieve (riêng tập Fosa) – v17: nieve marina cayendo despacio sobre la oscuridad; aparece al nombrarla.   params: at (mốc bắt đầu cảnh tuyết), peak (mốc dày nhất) */
(function () {
  DOC_GFX['nieve'] = {
    build(root, p, A) {
      const cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; cv.style.cssText = 'position:absolute;inset:0';
      root.append(cv);
      const r = A.rng(4242);
      const fl = Array.from({ length: 260 }, () => ({ x: r(), y: r(), s: 1.5 + r() * 5.5, v: 22 + r() * 70, w: r() * 6.28, a: 0.25 + r() * 0.6, k: r() }));
      return { p, cv, ctx: cv.getContext('2d'), fl };
    },
    update(S, t, A, shot) {
      const { ctx, fl, p } = S, at = p.at ?? shot.start, peak = p.peak ?? at + 3;
      ctx.clearRect(0, 0, 1920, 1080);
      const dens = A.clamp((t - at) / Math.max(0.5, peak - at)), n = Math.floor(fl.length * (0.12 + 0.88 * dens));
      for (let i = 0; i < n; i++) {
        const f = fl[i], y = ((f.y * 1180 + f.v * (t - shot.start)) % 1180) - 50, x = (f.x * 1920 + Math.sin(t * 0.5 + f.w) * 24 + 1920) % 1920;
        ctx.fillStyle = `rgba(${f.k > 0.7 ? '220,235,245' : '190,215,235'},${f.a})`;
        ctx.beginPath(); ctx.ellipse(x, y, f.s, f.s * (0.6 + 0.4 * f.k), f.w, 0, 6.2832); ctx.fill();
      }
    },
  };
})();
