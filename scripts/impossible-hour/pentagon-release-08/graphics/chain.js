/* chain (riêng tập Pentagon Release 08) – chuỗi thẻ nối bằng chỉ đỏ kiểu bảng ghim điều tra: mỗi thẻ hiện đúng lúc lời nhắc tới,
   chỉ đỏ kéo từ thẻ trước sang. v16: DIA → Bigelow → kế hoạch hầm → vật liệu sinh học; v39: CENTCOM → AARO → Release 08.
   params: nodes[{label, sub, at, hot?}] (hot = thẻ cuối nhấn đỏ) */
(function () {
  DOC_GFX['chain'] = {
    build(root, p, A) {
      const S = { p, n: [] };
      const nodes = p.nodes || [], k = nodes.length, w = k > 3 ? 360 : 440, gap = k > 3 ? 90 : 150, x0 = (1920 - (k * w + (k - 1) * gap)) / 2, y = 470;
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      nodes.forEach((nd, i) => {
        const x = x0 + i * (w + gap), rot = [-2, 1.5, -1, 2][i % 4];
        const c = A.el('', root); c.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;min-height:200px;box-sizing:border-box;padding:34px 30px;background:${nd.hot ? '#2a0c0e' : '#ECE5D2'};border:${nd.hot ? `4px solid ${A.pal.accent}` : 'none'};box-shadow:0 20px 50px rgba(0,0,0,.6);transform:rotate(${rot}deg);opacity:0`;
        const l = A.el('', c, nd.label); l.style.cssText = `font:700 ${k > 3 ? 54 : 62}px/1 ${A.titleFont};letter-spacing:.03em;color:${nd.hot ? A.pal.accent : '#1b1914'}`;
        const s = A.el('', c, nd.sub || ''); s.style.cssText = `margin-top:16px;font:600 26px/1.25 ${A.monoFont};color:${nd.hot ? A.pal.ink : '#3a2e1c'}`;
        const pin = A.el('', c); pin.style.cssText = `position:absolute;left:50%;top:-14px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:${A.pal.accent};box-shadow:0 4px 8px rgba(0,0,0,.6)`;
        let str = null;
        if (i > 0) { const px = x0 + (i - 1) * (w + gap) + w / 2, cx = x + w / 2; str = A.svgEl('path', { d: `M ${px} ${y} Q ${(px + cx) / 2} ${y + 60} ${cx} ${y}`, stroke: A.pal.accent, 'stroke-width': 4, fill: 'none' }, svg); }
        S.n.push({ nd, c, str });
      });
      return S;
    },
    update(S, t, A) {
      S.n.forEach(({ nd, c, str }) => {
        const q = A.clamp((t - nd.at) / 0.45);
        c.style.opacity = String(A.clamp(q * 2));
        c.style.translate = `0 ${(1 - A.back(q)) * 50}px`;
        if (str) A.drawOn(str, (t - nd.at + 0.35) / 0.5);
      });
    },
  };
})();
