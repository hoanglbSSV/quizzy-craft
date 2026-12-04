/* source-chain (riêng tập Roswell/Airl) – "chuỗi hồ sơ": mỗi mắt xích nguồn là một thẻ giấy ghim lên bảng, nối bằng dây đỏ vẽ dần,
   có con dấu (REPORTED / CLAIMED / PUBLISHED…). Đây là bản đồ đường đi của lời kể, KHÔNG phải xác thực.
   params: tag (tiêu đề), nodes[{label, detail, at, stamp?, stampAt?}], mode "chain" | "timeline",
           gaps[{i, text, at}] (nhãn giữa thẻ i-1 và i, mode timeline), fadeAt (thẻ càng xa nguồn càng mờ), broken (dây đứt nét),
           footer (chuỗi; "" để ẩn) */
(function () {
  const PAPER = '#E6DFCD', INK = '#1d1b17', SUB = '#5a5345';
  DOC_GFX['source-chain'] = {
    build(root, p, A) {
      const S = { p, cards: [], links: [], gaps: [] };
      A.grid(root, { step: 120, op: 0.03 });
      S.stage = A.el('', root); S.stage.style.cssText = 'position:absolute;inset:0;transform-origin:50% 55%';
      const st = S.stage;
      S.tag = A.el('', st, p.tag || 'FOLLOW THE SOURCE');
      S.tag.style.cssText = `position:absolute;left:140px;top:150px;width:1640px;font:700 84px/1.05 ${A.titleFont};letter-spacing:.02em;color:${A.pal.ink}`;
      S.tagRule = A.el('', st); S.tagRule.style.cssText = `position:absolute;left:140px;top:252px;width:160px;height:6px;background:${A.pal.accent};transform-origin:0 50%`;

      const nodes = p.nodes || [], n = Math.max(1, nodes.length), timeline = p.mode === 'timeline';
      const gap = n > 4 ? 40 : 70, width = Math.min(460, (1640 - (n - 1) * gap) / n);
      const total = n * width + (n - 1) * gap, left0 = 960 - total / 2;
      const top = timeline ? 340 : 380, height = n > 4 ? 300 : 330;
      const rng = A.rng(nodes.length * 13 + (p.tag || '').length);
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, st); svg.style.cssText = 'position:absolute;inset:0;overflow:visible';
      if (timeline) {
        S.axis = A.svgEl('path', { d: `M ${left0 - 40} 790 L ${left0 + total + 40} 790`, stroke: A.pal.muted, 'stroke-width': 3, fill: 'none' }, svg);
      }
      nodes.forEach((node, i) => {
        const x = left0 + i * (width + gap), rot = (rng() - 0.5) * 4.5;
        const card = A.el('', st);
        card.style.cssText = `position:absolute;left:${x}px;top:${top}px;width:${width}px;height:${height}px;box-sizing:border-box;padding:46px 30px 26px;background:${PAPER};color:${INK};box-shadow:0 18px 40px rgba(0,0,0,.65), inset 0 0 60px rgba(120,100,60,.25);border-radius:3px;overflow:hidden`;
        const ord = A.el('', card, `FILE ${String(i + 1).padStart(2, '0')}`);
        ord.style.cssText = `font:600 22px/1 ${A.monoFont};letter-spacing:.2em;color:${A.pal.accent};margin-bottom:22px`;
        const lab = A.el('', card, node.label);
        lab.style.cssText = `font:700 ${n > 4 ? 46 : 58}px/1.0 ${A.titleFont};letter-spacing:.01em;color:${INK};overflow-wrap:anywhere`;
        const det = A.el('', card, node.detail || '');
        det.style.cssText = `margin-top:18px;font:500 ${n > 4 ? 24 : 28}px/1.3 ${A.monoFont};color:${SUB}`;
        let stamp = null;
        if (node.stamp) {
          stamp = A.el('', card, node.stamp);
          stamp.style.cssText = `position:absolute;right:18px;bottom:22px;padding:6px 14px;border:4px solid ${A.pal.accent};border-radius:6px;font:700 ${n > 4 ? 26 : 32}px/1 ${A.titleFont};letter-spacing:.12em;color:${A.pal.accent};opacity:0;mix-blend-mode:multiply`;
        }
        const pin = A.svgEl('circle', { cx: x + width / 2, cy: top + 18, r: 11, fill: A.pal.accent, stroke: '#300', 'stroke-width': 2 }, svg);
        const c = { card, det, stamp, node, rot, pin, px: x + width / 2, py: top + 18, i };
        if (timeline) {
          c.tick = A.svgEl('circle', { cx: x + width / 2, cy: 790, r: 9, fill: A.pal.warn }, svg);
          c.drop = A.svgEl('path', { d: `M ${x + width / 2} ${top + height} L ${x + width / 2} 780`, stroke: A.pal.muted, 'stroke-width': 2, 'stroke-dasharray': '4 6', fill: 'none' }, svg);
        }
        S.cards.push(c);
        if (i) {
          const pr = S.cards[i - 1], sag = 46;
          const line = A.svgEl('path', { d: `M ${pr.px} ${pr.py} Q ${(pr.px + c.px) / 2} ${pr.py + sag} ${c.px} ${c.py}`, fill: 'none', stroke: A.pal.accent, 'stroke-width': 4, 'stroke-dasharray': p.broken ? '10 10' : 'none' }, svg);
          S.links.push({ line, from: nodes[i - 1].at, to: node.at });
        }
      });
      // pin vẽ sau dây cho nằm trên
      S.cards.forEach((c) => svg.appendChild(c.pin));
      (p.gaps || []).forEach((gp) => {
        const L = S.cards[gp.i - 1], R = S.cards[gp.i]; if (!L || !R) return;
        const e = A.el('', st, gp.text);
        e.style.cssText = `position:absolute;left:${(L.px + R.px) / 2 - 200}px;top:${timeline ? 812 : top + height + 30}px;width:400px;text-align:center;font:700 44px/1 ${A.titleFont};letter-spacing:.06em;color:${A.pal.warn}`;
        S.gaps.push({ e, at: gp.at });
      });
      const foot = p.footer ?? 'A map of how the account reached readers – not authentication.';
      S.footer = A.el('', st, foot);
      S.footer.style.cssText = `position:absolute;left:140px;top:${timeline ? 900 : 880}px;width:1640px;font:400 28px/1.35 ${A.bodyFont};color:${A.pal.muted}`;
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, nodes = p.nodes || [], first = nodes[0]?.at ?? shot.start;
      // camera chậm: đẩy nhẹ suốt shot
      const k = A.clamp((t - shot.start) / Math.max(1, shot.end - shot.start));
      S.stage.style.transform = `scale(${1 + 0.045 * A.ease('inOutSine', k)})`;
      A.fade(S.tag, (t - shot.start - 0.1) / 0.4);
      S.tagRule.style.transform = `scaleX(${A.ease('out', A.clamp((t - shot.start - 0.2) / 0.6))})`;
      if (S.axis) A.drawOn(S.axis, (t - shot.start - 0.1) / Math.max(0.8, (nodes[nodes.length - 1]?.at ?? first) - shot.start));
      const fadeQ = p.fadeAt != null ? A.clamp((t - p.fadeAt) / 1.2) : 0;
      S.cards.forEach((c) => {
        const q = A.clamp((t - c.node.at) / 0.55), e = A.back(q);
        const dim = 1 - fadeQ * Math.min(0.75, c.i * 0.24);
        c.card.style.opacity = String(A.clamp(q * 2.5) * dim);
        c.card.style.filter = fadeQ > 0 && c.i ? `blur(${(fadeQ * c.i * 1.1).toFixed(2)}px)` : 'none';
        c.card.style.transform = `translateY(${(1 - e) * -60}px) rotate(${c.rot + (1 - e) * 6}deg) scale(${1 + (1 - e) * 0.06})`;
        A.fade(c.det, (t - c.node.at - 0.3) / 0.5);
        c.pin.style.opacity = String(A.clamp((t - c.node.at - 0.35) / 0.15) * dim);
        if (c.stamp) {
          const sa = c.node.stampAt ?? c.node.at + 0.8, sq = A.clamp((t - sa) / 0.22);
          c.stamp.style.opacity = String(sq * 0.92);
          c.stamp.style.transform = `rotate(-8deg) scale(${1.8 - 0.8 * sq})`;
        }
        if (c.tick) { A.fade(c.tick, (t - c.node.at) / 0.3); A.fade(c.drop, (t - c.node.at - 0.2) / 0.5); }
      });
      S.links.forEach(({ line, from, to }) => { const q = (t - from - 0.5) / Math.max(0.5, to - from - 0.3); if (p.broken) A.fade(line, q); else A.drawOn(line, q); });
      S.gaps.forEach(({ e, at }) => A.pop(e, (t - at) / 0.4));
      A.fade(S.footer, (t - first - 1.0) / 0.6);
    },
  };
})();
