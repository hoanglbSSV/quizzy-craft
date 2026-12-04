/* airl-profile (riêng tập Roswell/Airl) – sơ đồ vẽ TỪ LỜI MÔ TẢ trong sách, không phải mẫu vật/giải phẫu thật.
   mode:
     "outline"  (v50) – Airl ≈1.2 m cạnh dáng người lớn ≈1.7 m (mốc so sánh), thước đo dâng lên + số đếm.  params: at, detailAt (thước), childAt, finalAt
     "face"     (v52) – mặt lớn; mũi / miệng / tai (nét mờ kiểu người) lần lượt bị gạch đúng từ; mắt đen lại.  params: at, noseAt, mouthAt, earsAt, eyesAt
     "eyes"     (v53/v54) – mắt người chớp đều (đếm số lần) bên cạnh mắt "như mô tả" không bao giờ khép.  params: at, detailAt, finalAt, question
     "digits"   (v55) – bàn tay ba ngón, từng ngón sáng + số đếm 1-2-3.  params: at, marks[3], finalAt
     "vessel"   (v61–v63) – thân = "vessel", ý thức (quả cầu sáng) trong ngực; phase "in" | "out" (tách khỏi thân) | "question" (thân HAY ý thức?)
   chung: headline, detail, caption */
(function () {
  const BODY = 'M 630 536 L 613 572 L 605 685 L 695 685 L 687 572 L 670 536 M 613 578 L 560 681 L 552 731 M 687 578 L 740 681 L 748 731 M 617 686 L 600 826 L 577 836 M 683 686 L 700 826 L 723 836 M 552 731 L 540 749 M 552 731 L 552 754 M 552 731 L 564 749 M 748 731 L 736 749 M 748 731 L 748 754 M 748 731 L 760 749';
  const HAND = 'M 570 820 L 570 705 Q 475 643 474 574 L 476 440 Q 476 407 498 407 Q 521 407 522 440 L 531 543 L 543 354 Q 545 321 568 321 Q 591 321 590 354 L 590 526 L 618 389 Q 625 359 647 365 Q 670 371 662 405 L 639 591 Q 666 645 659 701 L 659 820';
  const FACE = 'M 650 302 C 526 302 459 379 470 498 C 476 582 536 650 609 704 L 611 791 M 650 302 C 774 302 841 379 830 498 C 824 582 764 650 691 704 L 689 791 M 609 704 Q 650 737 691 704 M 611 791 L 550 819 M 689 791 L 750 819';
  const EYES_FACE = 'M 505 476 Q 560 463 604 526 Q 539 537 505 476 Z M 795 476 Q 740 463 696 526 Q 761 537 795 476 Z';

  DOC_GFX['airl-profile'] = {
    build(root, p, A) {
      const S = { p, mode: p.mode || 'outline' };
      A.grid(root, { step: 120, op: 0.025 });
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root); svg.style.cssText = 'position:absolute;inset:0;overflow:visible';
      const defs = A.svgEl('defs', {}, svg);
      const f = A.svgEl('filter', { id: 'apGlow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
      A.svgEl('feGaussianBlur', { stdDeviation: 6, result: 'b' }, f);
      const mg = A.svgEl('feMerge', {}, f); A.svgEl('feMergeNode', { in: 'b' }, mg); A.svgEl('feMergeNode', { in: 'SourceGraphic' }, mg);
      const G = (tf, w = 5, col = A.pal.ink) => A.svgEl('g', { transform: tf, fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      const txt = (s, css) => { const e = A.el('', root, s); e.style.cssText = 'position:absolute;' + css; return e; };
      const T = A.titleFont, M = A.monoFont, B = A.bodyFont, g = A.pal.warn;

      S.title = txt(p.headline || 'THE DESCRIBED FIGURE', `left:140px;top:140px;font:700 84px/1.05 ${T};color:${A.pal.ink}`);
      S.caption = txt(p.caption || 'Illustration from a written description, not a measured specimen', `left:140px;top:990px;width:1640px;font:400 26px/1.2 ${B};color:${A.pal.muted}`);
      const RX = 1180;

      if (S.mode === 'outline') {
        const ground = 900, pxm = 330, sA = (1.2 * pxm) / 532;
        S.ground = A.svgEl('path', { d: `M 360 ${ground} L 1150 ${ground}`, stroke: A.pal.muted, 'stroke-width': 2, fill: 'none' }, svg);
        // thước
        S.ruler = G('', 2, A.pal.muted);
        A.svgEl('path', { d: `M 430 ${ground} L 430 ${ground - 1.8 * pxm}` }, S.ruler);
        for (let m = 0; m <= 1.75; m += 0.25) {
          const y = ground - m * pxm, big = Math.abs(m % 0.5) < 1e-6;
          A.svgEl('path', { d: `M 430 ${y} L ${big ? 456 : 444} ${y}` }, S.ruler);
          if (big && m > 0) { const l = A.svgEl('text', { x: 418, y: y + 8, fill: A.pal.muted, stroke: 'none', 'font-family': M, 'font-size': 22, 'text-anchor': 'end' }, S.ruler); l.textContent = `${m.toFixed(1)} m`; }
        }
        // người lớn (mốc so sánh) – nét đứt mờ
        const top = ground - 1.7 * pxm;
        S.human = G('', 4, A.pal.muted); S.human.setAttribute('stroke-dasharray', '10 9');
        A.svgEl('circle', { cx: 650, cy: top + 48, r: 46 }, S.human);
        A.svgEl('path', { d: `M 562 ${top + 128} Q 650 ${top + 100} 738 ${top + 128} L 722 ${top + 340} L 578 ${top + 340} Z M 600 ${top + 340} L 588 ${ground} M 700 ${top + 340} L 712 ${ground} M 566 ${top + 136} L 528 ${top + 360} M 734 ${top + 136} L 772 ${top + 360}` }, S.human);
        S.humanLab = txt('ADULT ≈ 1.7 m · SCALE REFERENCE', `left:500px;top:${top - 78}px;width:300px;text-align:center;font:500 20px/1.2 ${M};letter-spacing:.08em;color:${A.pal.muted}`);
        // Airl
        S.fig = G(`translate(${960 - 650 * sA} ${ground - 836 * sA}) scale(${sA})`, 5 / sA);
        A.svgEl('ellipse', { cx: 650, cy: 420, rx: 105, ry: 116 }, S.fig);
        A.svgEl('path', { d: BODY }, S.fig);
        S.figEyes = A.svgEl('path', { d: 'M 590 420 Q 600 395 630 440 Q 600 460 590 420 Z M 710 420 Q 700 395 670 440 Q 700 460 710 420 Z', fill: '#000', stroke: g }, S.fig);
        S.airlTop = ground - 1.2 * pxm;
        S.bar = A.svgEl('rect', { x: 424, y: ground, width: 12, height: 0, fill: g, filter: 'url(#apGlow)' }, svg);
        S.mark = A.svgEl('path', { d: `M 436 ${S.airlTop} L 1080 ${S.airlTop}`, stroke: g, 'stroke-width': 3, 'stroke-dasharray': '12 8', fill: 'none' }, svg);
        S.num = txt('', `left:${RX}px;top:330px;width:620px;font:700 190px/0.9 ${T};color:${g};font-variant-numeric:tabular-nums`);
        S.numSub = txt(p.detail || '≈ 4 FT', `left:${RX + 6}px;top:520px;width:620px;font:700 54px/1 ${T};letter-spacing:.06em;color:${A.pal.ink}`);
        S.child = txt(p.childLabel || 'ROUGHLY CHILD-SIZED', `left:${RX + 6}px;top:610px;width:620px;font:700 42px/1.1 ${T};letter-spacing:.06em;color:${A.pal.ink};border-left:6px solid ${A.pal.accent};padding-left:18px`);
        S.lab = txt('FROM A WRITTEN DESCRIPTION', `left:${RX + 6}px;top:720px;width:620px;font:500 22px/1.3 ${M};letter-spacing:.12em;color:${A.pal.muted}`);
      }

      if (S.mode === 'face') {
        const s = 1.18, cx = 640;
        S.fig = G(`translate(${cx - 650 * s} ${540 - 560 * s}) scale(${s})`, 5 / s);
        A.svgEl('path', { d: FACE }, S.fig);
        S.figEyes = A.svgEl('path', { d: EYES_FACE, fill: A.pal.bg, stroke: g }, S.fig);
        S.ghost = {};
        const gh = (k, d) => { S.ghost[k] = A.svgEl('path', { d, stroke: A.pal.muted, 'stroke-dasharray': '6 7', 'stroke-width': 3 / s }, S.fig); };
        gh('nose', 'M 650 545 L 636 604 Q 650 614 664 604'); gh('mouth', 'M 604 652 Q 650 672 696 652'); gh('ears', 'M 470 452 Q 428 496 470 552 M 830 452 Q 872 496 830 552');
        S.cross = {};
        const cr = (k, x, y) => { S.cross[k] = A.svgEl('path', { d: `M ${x - 26} ${y - 26} L ${x + 26} ${y + 26} M ${x + 26} ${y - 26} L ${x - 26} ${y + 26}`, stroke: A.pal.accent, 'stroke-width': 7 / s }, S.fig); };
        cr('nose', 650, 584); cr('mouth', 650, 660); cr('ears', 448, 500); S.cross.ears2 = A.svgEl('path', { d: 'M 826 474 L 878 526 M 878 474 L 826 526', stroke: A.pal.accent, 'stroke-width': 7 / s }, S.fig);
        S.rows = [['nose', 'NO VISIBLE NOSE'], ['mouth', 'NO MOUTH'], ['ears', 'NO EARS']].map(([k, s2], i) => {
          const e = txt('', `left:${RX}px;top:${330 + i * 100}px;width:640px;display:flex;align-items:center;gap:22px;font:700 60px/1 ${T};letter-spacing:.03em;color:${A.pal.ink}`);
          const x = A.el('', e, '✕'); x.style.cssText = `flex:none;width:58px;height:58px;border-radius:50%;background:${A.pal.accent};color:#0a0d12;font:700 34px/58px ${B};text-align:center`;
          A.el('', e, s2); return { k, e };
        });
        S.eyeRow = txt('LARGE BLACK EYES', `left:${RX}px;top:680px;width:640px;font:700 66px/1 ${T};color:${g}`);
        S.eyeSub = txt('NO VISIBLE WHITES', `left:${RX + 4}px;top:756px;width:640px;font:500 26px/1 ${M};letter-spacing:.16em;color:${A.pal.ink}`);
      }

      if (S.mode === 'eyes') {
        const eye = (cx, cy, w, h) => `M ${cx - w} ${cy} Q ${cx} ${cy - h} ${cx + w} ${cy} Q ${cx} ${cy + h} ${cx - w} ${cy} Z`;
        // mắt người
        const hx = 560, hy = 540;
        const cp = A.svgEl('clipPath', { id: 'apEyeClip' }, defs); A.svgEl('path', { d: eye(hx, hy, 210, 150) }, cp);
        S.human = A.svgEl('g', {}, svg);
        A.svgEl('path', { d: eye(hx, hy, 210, 150), fill: '#d9d4c7', stroke: 'none' }, S.human);
        A.svgEl('circle', { cx: hx, cy: hy, r: 70, fill: '#4c6a6a' }, S.human);
        A.svgEl('circle', { cx: hx, cy: hy, r: 30, fill: '#050505' }, S.human);
        A.svgEl('circle', { cx: hx + 22, cy: hy - 24, r: 9, fill: '#fff', 'fill-opacity': 0.85 }, S.human);
        const lidG = A.svgEl('g', { 'clip-path': 'url(#apEyeClip)' }, S.human);
        S.lid = A.svgEl('rect', { x: hx - 220, y: hy - 160, width: 440, height: 0, fill: A.pal.bgSoft || '#141a1c' }, lidG);
        S.lidLine = A.svgEl('path', { d: `M ${hx - 210} ${hy} L ${hx + 210} ${hy}`, stroke: A.pal.ink, 'stroke-width': 4, fill: 'none' }, lidG);
        A.svgEl('path', { d: eye(hx, hy, 210, 150), fill: 'none', stroke: A.pal.ink, 'stroke-width': 5 }, S.human);
        S.hx = hx; S.hy = hy;
        // mắt như mô tả
        const ax = 1360, ay = 540;
        S.airl = A.svgEl('g', {}, svg);
        A.svgEl('path', { d: `M ${ax - 230} ${ay - 40} Q ${ax - 40} ${ay - 190} ${ax + 210} ${ay - 70} Q ${ax + 120} ${ay + 150} ${ax - 230} ${ay - 40} Z`, fill: '#020203', stroke: g, 'stroke-width': 5, filter: 'url(#apGlow)' }, S.airl);
        S.sheen = A.svgEl('ellipse', { cx: ax + 40, cy: ay - 70, rx: 46, ry: 16, fill: '#fff', 'fill-opacity': 0.18, transform: `rotate(-14 ${ax + 40} ${ay - 70})` }, S.airl);
        S.hLab = txt('HUMAN EYE', `left:${hx - 300}px;top:${hy + 190}px;width:600px;text-align:center;font:700 44px/1 ${T};letter-spacing:.08em;color:${A.pal.ink}`);
        S.aLab = txt('AS DESCRIBED', `left:${ax - 300}px;top:${ay + 190}px;width:600px;text-align:center;font:700 44px/1 ${T};letter-spacing:.08em;color:${g}`);
        S.hCount = txt('', `left:${hx - 300}px;top:${hy + 250}px;width:600px;text-align:center;font:500 24px/1 ${M};letter-spacing:.14em;color:${A.pal.muted}`);
        S.aCount = txt(p.detail || 'NO EYELIDS DESCRIBED', `left:${ax - 300}px;top:${ay + 250}px;width:600px;text-align:center;font:500 24px/1 ${M};letter-spacing:.14em;color:${A.pal.ink}`);
        S.q = txt(p.question || '', `left:160px;top:300px;width:1600px;text-align:center;font:700 70px/1 ${T};letter-spacing:.04em;color:${g};text-shadow:0 0 24px #000`);
      }

      if (S.mode === 'digits') {
        const s = 1.25;
        S.fig = G(`translate(${640 - 568 * s} ${560 - 570 * s}) scale(${s})`, 5 / s);
        A.svgEl('path', { d: HAND }, S.fig);
        S.tips = [[497, 392], [566, 305], [647, 349]].map(([x, y]) => A.svgEl('circle', { cx: x, cy: y, r: 13, fill: g, stroke: 'none', filter: 'url(#apGlow)' }, S.fig));
        S.num = txt('', `left:${RX}px;top:300px;width:600px;font:700 260px/0.9 ${T};color:${g};font-variant-numeric:tabular-nums`);
        S.numSub = txt(p.detail || 'DIGITS ON EACH HAND AND FOOT', `left:${RX + 6}px;top:560px;width:600px;font:700 48px/1.1 ${T};letter-spacing:.04em;color:${A.pal.ink}`);
        S.lab = txt(p.finalLabel || 'DELICATE · LITTLE VISIBLE MUSCLE', `left:${RX + 6}px;top:700px;width:600px;font:500 24px/1.3 ${M};letter-spacing:.12em;color:${A.pal.muted}`);
      }

      if (S.mode === 'vessel') {
        const s = 1.0, bx = 560;
        S.fig = G(`translate(${bx - 650 * s} ${70}) scale(${s})`, 5);
        A.svgEl('ellipse', { cx: 650, cy: 420, rx: 105, ry: 116 }, S.fig);
        A.svgEl('path', { d: BODY }, S.fig);
        A.svgEl('path', { d: 'M 590 420 Q 600 395 630 440 Q 600 460 590 420 Z M 710 420 Q 700 395 670 440 Q 700 460 710 420 Z', fill: '#000', stroke: g }, S.fig);
        S.bracket = A.svgEl('path', { d: `M ${bx - 210} 360 L ${bx - 240} 360 L ${bx - 240} 920 L ${bx - 210} 920`, stroke: A.pal.accent, 'stroke-width': 4, fill: 'none' }, svg);
        S.c0 = [bx, 70 + 620]; S.c1 = [1250, 470];
        S.path = A.svgEl('path', { d: `M ${S.c0[0]} ${S.c0[1]} Q ${(S.c0[0] + S.c1[0]) / 2} ${S.c1[1] - 260} ${S.c1[0]} ${S.c1[1]}`, stroke: g, 'stroke-width': 2, 'stroke-dasharray': '4 10', fill: 'none', 'stroke-opacity': 0.6 }, svg);
        S.orb = A.svgEl('g', {}, svg);
        S.orbRing = A.svgEl('circle', { cx: 0, cy: 0, r: 40, fill: g, 'fill-opacity': 0.12, stroke: g, 'stroke-width': 4, filter: 'url(#apGlow)' }, S.orb);
        A.svgEl('circle', { cx: 0, cy: 0, r: 12, fill: g, filter: 'url(#apGlow)' }, S.orb);
        S.bodyLab = txt(p.bodyLabel || 'A VESSEL', `left:${bx - 240}px;top:932px;width:480px;text-align:center;font:700 40px/1 ${T};letter-spacing:.08em;color:${A.pal.ink}`);
        S.orbLab = txt(p.orbLabel || 'THE ONE COMMUNICATING', `left:${S.c1[0] - 330}px;top:${S.c1[1] + 90}px;width:660px;text-align:center;font:700 52px/1.05 ${T};letter-spacing:.04em;color:${g}`);
        S.orbSub = txt(p.orbSub || 'DESCRIBED AS A SPIRITUAL BEING', `left:${S.c1[0] - 330}px;top:${S.c1[1] + 160}px;width:660px;text-align:center;font:500 22px/1.3 ${M};letter-spacing:.14em;color:${A.pal.muted}`);
        S.or = txt(p.orText || 'OR', `left:${(bx + S.c1[0]) / 2 - 100}px;top:640px;width:200px;text-align:center;font:700 96px/1 ${T};color:${A.pal.accent}`);
      }
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, at = p.at ?? shot.start, detail = p.detailAt ?? at + 1, final = p.finalAt ?? detail + 1.5;
      A.fade(S.title, (t - shot.start - 0.1) / 0.4);
      A.fade(S.caption, (t - shot.start - 0.8) / 0.6);

      if (S.mode === 'outline') {
        A.fade(S.ground, (t - shot.start) / 0.4); A.fade(S.ruler, (t - shot.start) / 0.5);
        A.fade(S.human, (t - at) / 0.6); A.fade(S.humanLab, (t - at - 0.3) / 0.5);
        A.fade(S.fig, (t - at - 0.2) / 0.6); A.fade(S.figEyes, (t - at - 0.6) / 0.4);
        const q = A.ease('out', A.clamp((t - detail) / 1.3)), h = (900 - S.airlTop) * q;
        S.bar.setAttribute('y', 900 - h); S.bar.setAttribute('height', h); S.bar.style.opacity = q > 0 ? '1' : '0';
        A.fade(S.mark, (t - detail - 1.1) / 0.4);
        S.num.textContent = t >= detail ? `${(1.2 * q).toFixed(1)} m` : '';
        A.fade(S.numSub, (t - detail - 1.2) / 0.5);
        A.pop(S.child, (t - (p.childAt ?? at + 0.5)) / 0.45, { from: 0.85 });
        A.fade(S.lab, (t - final) / 0.6);
      }

      if (S.mode === 'face') {
        A.fade(S.fig, (t - at) / 0.6);
        const ks = { nose: p.noseAt ?? detail, mouth: p.mouthAt ?? detail + 0.5, ears: p.earsAt ?? detail + 1 };
        for (const k of ['nose', 'mouth', 'ears']) {
          const ta = ks[k];
          S.ghost[k].style.opacity = String(A.clamp((t - ta + 0.5) / 0.3) * (1 - 0.65 * A.clamp((t - ta - 0.4) / 0.4)));
          A.drawOn(S.cross[k], (t - ta - 0.15) / 0.3);
          if (k === 'ears') A.drawOn(S.cross.ears2, (t - ta - 0.25) / 0.3);
        }
        S.rows.forEach(({ k, e }) => A.pop(e, (t - ks[k]) / 0.4, { from: 0.8 }));
        const eq = A.clamp((t - (p.eyesAt ?? final)) / 0.6);
        S.figEyes.setAttribute('fill', eq > 0.5 ? '#000' : A.pal.bg);
        S.figEyes.style.filter = eq > 0 ? `drop-shadow(0 0 ${12 * eq}px ${A.pal.warn})` : 'none';
        A.pop(S.eyeRow, (t - (p.eyesAt ?? final)) / 0.45, { from: 0.85 }); A.fade(S.eyeSub, (t - (p.eyesAt ?? final) - 0.4) / 0.5);
      }

      if (S.mode === 'eyes') {
        A.fade(S.human, (t - at) / 0.5); A.fade(S.hLab, (t - at - 0.2) / 0.5);
        A.fade(S.airl, (t - detail) / 0.6); A.fade(S.aLab, (t - detail - 0.2) / 0.5); A.fade(S.aCount, (t - detail - 0.6) / 0.5);
        const per = 2.3, d = 0.26, u = Math.max(0, t - at - 0.6), ph = u % per;
        const b = t > at + 0.6 && ph < d ? Math.sin(Math.PI * ph / d) : 0;
        S.lid.setAttribute('height', 160 * 2 * b * 0.55 + 0.01);
        S.lid.setAttribute('y', S.hy - 160);
        S.lidLine.setAttribute('d', `M ${S.hx - 210} ${S.hy - 160 + 320 * b * 0.55} L ${S.hx + 210} ${S.hy - 160 + 320 * b * 0.55}`);
        S.lidLine.style.opacity = b > 0.02 ? '1' : '0';
        const n = t > at + 0.6 ? Math.floor(u / per) + 1 : 0;
        S.hCount.textContent = `BLINKS: ${n}`; A.fade(S.hCount, (t - at - 0.6) / 0.3);
        S.sheen.setAttribute('cx', 1400 + 14 * Math.sin((t - detail) * 0.8));
        A.pop(S.q, (t - final) / 0.45, { from: 0.85 });
      }

      if (S.mode === 'digits') {
        A.fade(S.fig, (t - at) / 0.6);
        const ms = p.marks || [detail, detail + 0.35, detail + 0.7];
        let n = 0;
        S.tips.forEach((c, i) => { const q = A.clamp((t - ms[i]) / 0.25); c.style.opacity = String(q); if (t >= ms[i]) n = i + 1; });
        S.num.textContent = n ? String(n) : '';
        S.num.style.transform = `scale(${1 + 0.12 * (1 - A.clamp((t - ms[Math.max(0, n - 1)]) / 0.25))})`;
        A.fade(S.numSub, (t - ms[0] - 0.2) / 0.5);
        A.fade(S.lab, (t - final) / 0.6);
      }

      if (S.mode === 'vessel') {
        const phase = p.phase || 'in';
        const outQ = phase === 'in' ? 0 : phase === 'question' ? 1 : A.ease('inOut', A.clamp((t - detail) / 1.6));
        A.fade(S.fig, (t - shot.start - 0.1) / 0.6);
        S.fig.style.opacity = String(A.clamp((t - shot.start - 0.1) / 0.6) * (1 - 0.6 * outQ));
        if (phase === 'in') A.drawOn(S.bracket, (t - detail) / 0.8); else A.fade(S.bracket, (t - shot.start) / 0.4);
        A.fade(S.bodyLab, (t - (phase === 'in' ? detail : shot.start) - 0.3) / 0.5);
        const [x0, y0] = S.c0, [x1, y1] = S.c1, cx = (x0 + x1) / 2, cy = y1 - 260;
        const x = (1 - outQ) ** 2 * x0 + 2 * (1 - outQ) * outQ * cx + outQ ** 2 * x1, y = (1 - outQ) ** 2 * y0 + 2 * (1 - outQ) * outQ * cy + outQ ** 2 * y1;
        S.orb.setAttribute('transform', `translate(${x} ${y})`);
        S.orb.style.opacity = String(A.clamp((t - (phase === 'in' ? at : shot.start)) / 0.6));
        S.orbRing.setAttribute('r', 40 + 6 * Math.sin((t - shot.start) * 2.2) + 26 * outQ);
        S.path.style.opacity = phase === 'in' ? '0' : String(0.7 * A.clamp((t - detail) / 0.5));
        const labT = phase === 'out' ? detail + 1.4 : shot.start + 0.3;
        if (phase === 'in') { S.orbLab.style.opacity = '0'; S.orbSub.style.opacity = '0'; }
        else { A.fade(S.orbLab, (t - labT) / 0.5); A.fade(S.orbSub, (t - labT - 0.3) / 0.5); }
        if (phase === 'question') A.pop(S.or, (t - final) / 0.45, { from: 0.6 }); else S.or.style.opacity = '0';
      }
    },
  };
})();
