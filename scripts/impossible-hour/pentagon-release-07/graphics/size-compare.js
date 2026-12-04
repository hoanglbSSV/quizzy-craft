/* size-compare (riêng tập Pentagon Release 07) – v18: sải cánh 13–15 ft (memo AARO) so với ô tô gia đình (~15 ft) và người (~6 ft), cùng tỉ lệ.
   Tam giác nhìn từ trên xuống; thước đo bật theo lời; tuỳ chọn dải FBI 9–15 ft (nét đứt).
   params: triAt, spanAt, carAt, fbiAt, triLabel, fbiLabel, carLabel, personLabel  (1 ft = 48 px) */
(function () {
  const FT = 48;
  DOC_GFX['size-compare'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: FT * 2, op: 0.05 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, root); svg.style.cssText = 'position:absolute;inset:0';
      const x0 = 560, ground = 960;
      // tam giác (nhìn từ trên), sải 14 ft (giữa khoảng 13–15)
      const span = 14 * FT, depth = 7 * FT, ty = 240;
      S.tri = A.svgEl('polygon', { points: `${x0},${ty + depth} ${x0 + span},${ty + depth} ${x0 + span / 2},${ty}`, fill: '#050507', stroke: 'rgba(255,190,150,.4)', 'stroke-width': 3, opacity: 0 }, svg);
      S.tri.style.transformOrigin = `${x0 + span / 2}px ${ty + depth / 2}px`; S.tri.style.transformBox = 'view-box';
      // thước 13–15 ft
      const ry = ty + depth + 40;
      S.rule = A.svgEl('path', { d: `M ${x0 - FT / 2} ${ry - 18} L ${x0 - FT / 2} ${ry + 18} M ${x0 - FT / 2} ${ry} L ${x0 + span + FT / 2} ${ry} M ${x0 + span + FT / 2} ${ry - 18} L ${x0 + span + FT / 2} ${ry + 18}`, stroke: A.pal.warn, 'stroke-width': 5, fill: 'none' }, svg);
      S.ruleLab = A.el('', root, p.triLabel || 'WINGSPAN 13–15 FT' + String.fromCharCode(10) + '≈ 4–4.5 M · AARO MEMO'); S.ruleLab.style.cssText = `position:absolute;left:${x0 + span + 90}px;top:${ry - 70}px;font:700 50px/1.05 ${A.titleFont};letter-spacing:.03em;color:${A.pal.warn};width:620px;white-space:pre-line;opacity:0`;
      S.fbi = A.svgEl('path', { d: `M ${x0 + span / 2 - 4.5 * FT} ${ry + 46} L ${x0 + span / 2 + 7.5 * FT} ${ry + 46}`, stroke: A.pal.muted, 'stroke-width': 5, fill: 'none', 'stroke-dasharray': '16 10', opacity: 0 }, svg);
      S.fbiLab = A.el('', root, p.fbiLabel || 'FBI STATEMENT: 9–15 FT'); S.fbiLab.style.cssText = `position:absolute;left:${x0 + span + 90}px;top:${ry + 60}px;font:600 30px/1 ${A.monoFont};letter-spacing:.08em;color:${A.pal.muted};opacity:0`;
      // ô tô (nhìn ngang) dài 15 ft, cao ~4.8 ft
      const cl = 15 * FT, ch = 4.8 * FT, cx = x0 - FT / 2;
      S.car = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('path', { d: `M ${cx} ${ground - 0.9 * FT} L ${cx} ${ground - 2.6 * FT} Q ${cx + 0.4 * FT} ${ground - 3 * FT} ${cx + 2.6 * FT} ${ground - 3.1 * FT} L ${cx + 4.6 * FT} ${ground - ch} L ${cx + 10.4 * FT} ${ground - ch} L ${cx + 12.6 * FT} ${ground - 3.1 * FT} Q ${cx + cl} ${ground - 2.9 * FT} ${cx + cl} ${ground - 2 * FT} L ${cx + cl} ${ground - 0.9 * FT} Z`, fill: '#2a313b', stroke: '#9aa4ae', 'stroke-width': 3 }, S.car);
      [2.8, 12.2].forEach((w) => A.svgEl('circle', { cx: cx + w * FT, cy: ground - 1.05 * FT, r: 1.1 * FT, fill: '#11151b', stroke: '#9aa4ae', 'stroke-width': 3 }, S.car));
      // người cao 6 ft
      const px = cx - 2.2 * FT, hh = 6 * FT;
      A.svgEl('circle', { cx: px, cy: ground - hh + 0.45 * FT, r: 0.45 * FT, fill: '#2a313b', stroke: '#9aa4ae', 'stroke-width': 3 }, S.car);
      A.svgEl('path', { d: `M ${px - 0.7 * FT} ${ground} L ${px - 0.55 * FT} ${ground - hh + FT} Q ${px} ${ground - hh + 0.8 * FT} ${px + 0.55 * FT} ${ground - hh + FT} L ${px + 0.7 * FT} ${ground} Z`, fill: '#2a313b', stroke: '#9aa4ae', 'stroke-width': 3 }, S.car);
      A.svgEl('path', { d: `M 200 ${ground} L 1720 ${ground}`, stroke: 'rgba(255,255,255,.3)', 'stroke-width': 3 }, S.car);
      S.carLab = A.el('', root, p.carLabel || 'FAMILY CAR ≈ 15 FT'); S.carLab.style.cssText = `position:absolute;left:${cx + 4 * FT}px;top:${ground + 20}px;font:600 30px/1 ${A.monoFont};letter-spacing:.08em;color:${A.pal.ink};opacity:0`;
      S.pLab = A.el('', root, p.personLabel || 'PERSON 6 FT'); S.pLab.style.cssText = `position:absolute;left:${px - 110}px;top:${ground + 20}px;font:600 30px/1 ${A.monoFont};letter-spacing:.08em;color:${A.pal.ink};opacity:0;white-space:nowrap`;
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p;
      const q = A.back(A.clamp((t - (p.triAt ?? shot.start + 0.2)) / 0.5));
      S.tri.setAttribute('opacity', A.clamp(q * 2).toFixed(3)); S.tri.style.transform = `scale(${0.6 + 0.4 * q})`;
      const sq = A.clamp((t - (p.spanAt ?? shot.start + 0.8)) / 0.6);
      A.drawOn(S.rule, sq); A.fade(S.ruleLab, (sq - 0.5) * 2);
      const cq = A.clamp((t - (p.carAt ?? 1e9)) / 0.5);
      S.car.setAttribute('opacity', cq.toFixed(3)); S.car.setAttribute('transform', `translate(${((1 - A.ease('out', cq)) * -80).toFixed(1)} 0)`);
      A.fade(S.carLab, cq); A.fade(S.pLab, cq);
      const fq = A.clamp((t - (p.fbiAt ?? 1e9)) / 0.4);
      S.fbi.setAttribute('opacity', fq.toFixed(3)); A.fade(S.fbiLab, fq);
    },
  };
})();
