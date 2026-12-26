/* Wilde Typen Long-form EP01: Orca vs. Weißer Hai — Custom 16:9 Documentary Graphics (1920×1080)
 * Pure deterministic functions of time t (compatible with documentary/player.js & virtual-clock).
 */
(() => {
  window.DOC_GFX = window.DOC_GFX || {};

  // Inject Anton + Plus Jakarta Sans + JetBrains Mono + Barlow Condensed styles once
  if (!document.getElementById('orca-gfx-styles')) {
    const st = document.createElement('style');
    st.id = 'orca-gfx-styles';
    st.textContent = `
      @font-face { font-family:'Anton'; font-weight:400; font-display:block; src:url(../fonts/kinetic-editorial/anton-latin.woff2) format('woff2'); }
      @font-face { font-family:'Plus Jakarta Sans'; font-weight:400 800; font-display:block; src:url(../fonts/kinetic-editorial/plus-jakarta-sans-latin.woff2) format('woff2'); }
      .og-wrap { position:absolute; inset:0; overflow:hidden; pointer-events:none; font-family:'Plus Jakarta Sans','Inter',sans-serif; color:#f5f7fa; }
      .og-wrap, .og-wrap * { box-sizing:border-box; }
      .og-scanline { position:absolute; inset:0; background:repeating-linear-gradient(0deg, rgba(120,210,255,0.03) 0 2px, transparent 2px 6px); opacity:.7; }
      .og-tw { position:absolute; left:84px; top:68px; padding:12px 22px; background:rgba(6,12,20,0.84); border-left:5px solid #e8382c;
        font:700 24px/1.2 'JetBrains Mono',monospace; letter-spacing:.12em; text-transform:uppercase; color:#f4f7fb;
        box-shadow:0 10px 30px rgba(0,0,0,.5); backdrop-filter:blur(4px); }
      .og-tw .cur { display:inline-block; width:12px; height:22px; background:#ffb627; vertical-align:-3px; margin-left:6px; }
      .og-badge { position:absolute; right:84px; top:68px; padding:10px 18px; background:rgba(6,12,20,0.78); border:1px solid rgba(255,182,39,.45);
        border-radius:4px; font:700 18px/1 'JetBrains Mono',monospace; letter-spacing:.16em; text-transform:uppercase; color:#ffb627; }
      .og-stats { position:absolute; left:84px; bottom:110px; display:flex; gap:24px; }
      .og-stat { padding:18px 28px; background:rgba(7,14,24,0.86); border-top:4px solid #ffb627; border-radius:4px; min-width:240px;
        box-shadow:0 16px 40px rgba(0,0,0,.55); }
      .og-stat.warn { border-top-color:#e8382c; }
      .og-stat .val { font:400 58px/1 'Anton',sans-serif; letter-spacing:.02em; color:#fff; }
      .og-stat.warn .val { color:#ff5447; }
      .og-stat .lbl { margin-top:8px; font:700 18px/1.2 'JetBrains Mono',monospace; letter-spacing:.12em; text-transform:uppercase; color:#9eb3c8; }
      .og-lower { position:absolute; left:84px; bottom:96px; padding:18px 30px; background:rgba(6,12,20,0.86); border-left:6px solid #ffb627;
        max-width:980px; box-shadow:0 18px 46px rgba(0,0,0,.6); }
      .og-lower .k { font:700 18px/1 'JetBrains Mono',monospace; letter-spacing:.18em; text-transform:uppercase; color:#ffb627; margin-bottom:8px; }
      .og-lower .m { font:400 52px/1.05 'Anton',sans-serif; letter-spacing:.02em; text-transform:uppercase; color:#fff; }
      .og-lower .s { margin-top:8px; font:600 24px/1.25 'Plus Jakarta Sans',sans-serif; color:#c8d6e5; }
      .og-stamp { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center; }
      .og-stamp .big { font:400 128px/0.96 'Anton',sans-serif; letter-spacing:.03em; text-transform:uppercase; color:#fff;
        text-shadow:0 10px 40px rgba(0,0,0,.85), 0 0 2px #000; }
      .og-stamp .big.red { color:#ff4238; }
      .og-stamp .big.gold { color:#ffd13b; }
      .og-stamp .sub { margin-top:16px; font:700 28px/1.2 'JetBrains Mono',monospace; letter-spacing:.18em; text-transform:uppercase; color:#dbe6f2;
        background:rgba(6,12,20,0.82); padding:10px 24px; display:inline-block; border-radius:4px; }
      .og-panel { position:absolute; background:rgba(7,14,24,0.88); border:1px solid rgba(110,180,235,0.28); border-radius:8px;
        box-shadow:0 24px 60px rgba(0,0,0,.65); }
      .og-mono { font-family:'JetBrains Mono',monospace; }
      .og-anton { font-family:'Anton',sans-serif; }
    `;
    document.head.appendChild(st);
  }

  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function mk(tag, cls, parent, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* =========================================================================
   * 1. ORCA-CINEMA: Documentary overlays over video/photo (typewriter, stats,
   *    lower-third, stamp, titleCard, chapterCard)
   * ========================================================================= */
  window.DOC_GFX['orca-cinema'] = {
    build(root, p, api, shot) {
      p = p || {};
      const wrap = mk('div', 'og-wrap', root);
      const st = { wrap };

      // Optional atmospheric color grade
      if (p.grade) {
        const g = mk('div', '', wrap);
        g.style.cssText = `position:absolute;inset:0;background:${p.grade};mix-blend-mode:multiply;opacity:${p.gradeOp ?? 0.55};`;
      }

      // Subtle documentary corner frame / scanline for investigative look
      if (p.hudFrame) {
        const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
        const col = 'rgba(255,255,255,0.22)';
        const corners = [
          'M 54 104 V 54 H 104', 'M 1816 54 H 1866 V 104',
          'M 54 976 V 1026 H 104', 'M 1816 1026 H 1866 V 976',
        ];
        for (const d of corners) api.svgEl('path', { d, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg);
      }

      if (p.badge) {
        st.badge = mk('div', 'og-badge', wrap, p.badge);
        st.badge.style.opacity = '0';
      }

      if (p.typewriter) {
        st.tw = mk('div', 'og-tw', wrap);
        st.twTxt = mk('span', '', st.tw);
        st.twCur = mk('span', 'cur', st.tw);
        st.tw.style.opacity = '0';
      }

      if (p.stats?.length) {
        st.statsWrap = mk('div', 'og-stats', wrap);
        st.stats = p.stats.map((item) => {
          const card = mk('div', 'og-stat' + (item.warn ? ' warn' : ''), st.statsWrap);
          const val = mk('div', 'val', card, item.val);
          const lbl = mk('div', 'lbl', card, item.lbl);
          card.style.opacity = '0';
          return { item, card, val, lbl };
        });
      }

      if (p.lower) {
        st.lower = mk('div', 'og-lower', wrap);
        if (p.lower.color) st.lower.style.borderLeftColor = p.lower.color;
        if (p.lower.k) mk('div', 'k', st.lower, p.lower.k);
        mk('div', 'm', st.lower, p.lower.m);
        if (p.lower.s) mk('div', 's', st.lower, p.lower.s);
        st.lower.style.opacity = '0';
      }

      if (p.stamp) {
        st.stamp = mk('div', 'og-stamp', wrap);
        const big = mk('div', 'big ' + (p.stamp.color || ''), st.stamp, p.stamp.text);
        if (p.stamp.size) big.style.fontSize = p.stamp.size + 'px';
        if (p.stamp.sub) mk('div', 'sub', st.stamp, p.stamp.sub);
        st.stamp.style.opacity = '0';
      }

      if (p.titleCard) {
        const tc = mk('div', '', wrap);
        tc.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 50%,rgba(4,10,18,0.45),rgba(3,7,13,0.88) 78%);';
        const svg = api.svgEl('svg', { viewBox: '0 0 420 110', style: 'position:relative;width:420px;height:110px;margin-bottom:18px;' }, tc);
        // Port (left-bent fin) & Starboard (right-bent fin) minimalist icons
        st.finL = api.svgEl('path', { d: 'M 145 96 C 148 56, 134 26, 98 16 C 118 38, 120 68, 108 96 Z', fill: '#ff4238' }, svg);
        st.finR = api.svgEl('path', { d: 'M 275 96 C 272 56, 286 26, 322 16 C 302 38, 300 68, 312 96 Z', fill: '#ffb627' }, svg);
        api.svgEl('line', { x1: 60, y1: 98, x2: 360, y2: 98, stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 2 }, svg);
        st.tcKicker = mk('div', 'og-mono', tc, p.titleCard.kicker || 'WILDE TYPEN · DOKUMENTATION');
        st.tcKicker.style.cssText = 'font-size:22px;font-weight:700;letter-spacing:.38em;color:#ffb627;text-transform:uppercase;margin-bottom:16px;opacity:0;';
        st.tcMain = mk('div', 'og-anton', tc, p.titleCard.title || 'PORT & STARBOARD');
        st.tcMain.style.cssText = 'font-size:152px;line-height:0.95;letter-spacing:.05em;color:#ffffff;text-shadow:0 12px 46px rgba(0,0,0,.9);opacity:0;';
        st.tcRule = mk('div', '', tc);
        st.tcRule.style.cssText = 'width:540px;height:5px;background:linear-gradient(90deg,#ff4238,#ffb627);margin:24px 0 22px;transform:scaleX(0);';
        st.tcSub = mk('div', '', tc, p.titleCard.sub || 'WIE ZWEI ORCAS DIE WEISSEN HAIE SÜDAFRIKAS VERTRIEBEN');
        st.tcSub.style.cssText = 'font-size:26px;font-weight:700;letter-spacing:.14em;color:#d6e2ee;text-transform:uppercase;opacity:0;';
        st.tc = tc;
      }

      if (p.chapterCard) {
        const cc = mk('div', '', wrap);
        cc.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 160px;background:linear-gradient(90deg,rgba(4,9,16,0.92) 0%,rgba(4,9,16,0.72) 60%,rgba(4,9,16,0.35) 100%);';
        st.ccNum = mk('div', 'og-mono', cc, p.chapterCard.kicker);
        st.ccNum.style.cssText = 'font-size:24px;font-weight:700;letter-spacing:.32em;color:#ffb627;text-transform:uppercase;opacity:0;';
        st.ccRule = mk('div', '', cc);
        st.ccRule.style.cssText = 'width:260px;height:5px;background:#ff4238;margin:22px 0 26px;transform-origin:0 50%;transform:scaleX(0);';
        st.ccTitle = mk('div', 'og-anton', cc, p.chapterCard.title);
        st.ccTitle.style.cssText = 'font-size:112px;line-height:1.0;letter-spacing:.02em;text-transform:uppercase;color:#fff;max-width:1400px;text-shadow:0 8px 34px rgba(0,0,0,.8);opacity:0;';
        st.ccSub = mk('div', '', cc, p.chapterCard.sub || '');
        st.ccSub.style.cssText = 'margin-top:22px;font-size:30px;font-weight:600;color:#b8cade;max-width:1100px;opacity:0;';
        st.cc = cc;
      }

      return st;
    },

    render(st, t, dur, shot) {
      const p = shot.params || {};
      if (st.badge) {
        const q = easeOut(clamp((t - 0.15) / 0.35));
        st.badge.style.opacity = q;
      }
      if (st.tw) {
        const tw = p.typewriter;
        const t0 = tw.at ?? 0.25;
        const speed = tw.cps ?? 26;
        const q = clamp((t - t0) / 0.2);
        st.tw.style.opacity = q;
        const n = Math.floor(Math.max(0, t - t0) * speed);
        st.twTxt.textContent = tw.text.slice(0, n);
        st.twCur.style.opacity = (Math.floor(t * 3.5) % 2 === 0 && n <= tw.text.length + 14) ? '1' : '0';
      }
      if (st.stats) {
        for (const s of st.stats) {
          const t0 = s.item.at ?? 0.3;
          const q = easeOut(clamp((t - t0) / 0.42));
          s.card.style.opacity = q;
          s.card.style.transform = `translateY(${lerp(28, 0, q)}px)`;
          if (s.item.countTo != null && t >= t0) {
            const v = Math.round(lerp(0, s.item.countTo, easeOut(clamp((t - t0) / 0.9))));
            s.val.textContent = (s.item.pre || '') + v.toLocaleString('de-DE') + (s.item.post || '');
          }
        }
      }
      if (st.lower) {
        const t0 = p.lower.at ?? 0.35;
        const t1 = p.lower.until ?? dur;
        const qIn = easeOut(clamp((t - t0) / 0.45));
        const qOut = t > t1 - 0.35 ? 1 - clamp((t - (t1 - 0.35)) / 0.35) : 1;
        st.lower.style.opacity = qIn * qOut;
        st.lower.style.transform = `translateX(${lerp(-48, 0, qIn)}px)`;
      }
      if (st.stamp) {
        const t0 = p.stamp.at ?? 0.1;
        const t1 = p.stamp.until ?? dur;
        const q = easeOut(clamp((t - t0) / 0.26));
        const qOut = t > t1 - 0.3 ? 1 - clamp((t - (t1 - 0.3)) / 0.3) : 1;
        st.stamp.style.opacity = (t >= t0 ? q : 0) * qOut;
        st.stamp.style.transform = `translate(-50%,-50%) scale(${lerp(1.42, 1.0, q)})`;
      }
      if (st.tc) {
        const q1 = easeOut(clamp(t / 0.45));
        const q2 = easeOut(clamp((t - 0.25) / 0.55));
        const q3 = easeOut(clamp((t - 0.65) / 0.5));
        st.tcKicker.style.opacity = q1;
        st.tcMain.style.opacity = q2;
        st.tcMain.style.transform = `scale(${lerp(0.92, 1.0, q2)})`;
        st.tcRule.style.transform = `scaleX(${q2})`;
        st.tcSub.style.opacity = q3;
        st.finL.style.opacity = q1;
        st.finR.style.opacity = q1;
        st.finL.setAttribute('transform', `translate(${lerp(-24, 0, q1)},0)`);
        st.finR.setAttribute('transform', `translate(${lerp(24, 0, q1)},0)`);
      }
      if (st.cc) {
        const q1 = easeOut(clamp(t / 0.38));
        const q2 = easeOut(clamp((t - 0.18) / 0.48));
        const q3 = easeOut(clamp((t - 0.42) / 0.45));
        st.ccNum.style.opacity = q1;
        st.ccRule.style.transform = `scaleX(${q1})`;
        st.ccTitle.style.opacity = q2;
        st.ccTitle.style.transform = `translateY(${lerp(24, 0, q2)}px)`;
        st.ccSub.style.opacity = q3;
      }
    },
  };

  /* =========================================================================
   * 2. ORCA-CASEFILE: Cold Open Forensic X-Ray + Gansbaai Victims Counter
   * ========================================================================= */
  window.DOC_GFX['orca-casefile'] = {
    build(root, p, api, shot) {
      p = p || {};
      const mode = p.mode || 'xray';
      const wrap = mk('div', 'og-wrap', root);
      wrap.style.background = mode === 'xray'
        ? 'radial-gradient(ellipse at 50% 48%, #0a1f33 0%, #050d16 74%)'
        : 'radial-gradient(ellipse at 52% 50%, #0b1826 0%, #04090f 80%)';
      api.grid(wrap, { step: 64, op: 0.06, color: '110,200,255' });
      mk('div', 'og-scanline', wrap);

      const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
      const st = { mode, svg, wrap };

      // Top forensic header bar
      const hdr = mk('div', 'og-mono', wrap);
      hdr.style.cssText = 'position:absolute;left:84px;right:84px;top:52px;display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid rgba(110,200,255,0.28);font-size:20px;font-weight:700;letter-spacing:.18em;color:#7cc8f8;';
      hdr.innerHTML = mode === 'xray'
        ? `<span>FALLAKTE #2017-GB · OBDUKTIONSBERICHT</span><span style="color:#ff4c42;">STATUS: ANOMALIE</span>`
        : `<span>GANSBAAI KÜSTEN-RADAR · MAI 2017</span><span style="color:#ff4c42;">SERIENFUNDE BESTÄTIGT</span>`;

      if (mode === 'xray') {
        // Real photo tinted X-ray blue inside forensic frame + crisp vector overlay
        const img = api.media(shot, 'shark');
        if (img) {
          img.style.cssText = 'position:absolute;left:220px;top:170px;width:1480px;height:740px;object-fit:contain;filter:grayscale(1) contrast(1.45) brightness(0.75) sepia(1) hue-rotate(175deg) saturate(3.2);opacity:0.42;mix-blend-mode:screen;';
          wrap.insertBefore(img, svg);
        }
        // Clean anatomical Great White Shark ventral/lateral X-ray outline
        st.sharkOutline = api.svgEl('path', {
          d: 'M 250 565 C 330 485, 520 420, 760 400 C 820 320, 865 235, 920 205 C 915 280, 935 365, 995 398 C 1220 412, 1410 465, 1555 510 L 1705 340 C 1690 435, 1665 500, 1640 545 C 1670 605, 1695 660, 1715 730 L 1555 595 C 1390 645, 1180 688, 920 692 C 820 694, 710 685, 620 672 L 520 795 C 535 725, 540 680, 520 658 C 390 638, 305 608, 250 565 Z',
          fill: 'rgba(28,120,190,0.14)', stroke: '#55c6ff', 'stroke-width': 3.5, 'stroke-linejoin': 'round',
        }, svg);
        // Spine & ribs faint X-ray ticks
        st.spine = api.svgEl('path', { d: 'M 410 545 Q 900 505 1545 548', fill: 'none', stroke: 'rgba(130,220,255,0.35)', 'stroke-width': 5, 'stroke-dasharray': '14 10' }, svg);
        // Pectoral fin marker
        api.svgEl('path', { d: 'M 650 645 L 555 775 L 765 670', fill: 'rgba(85,198,255,0.12)', stroke: 'rgba(85,198,255,0.55)', 'stroke-width': 2 }, svg);
        // Missing Liver Cavity (glowing dashed contour)
        st.cavity = api.svgEl('path', {
          d: 'M 655 585 C 745 555, 965 558, 1085 592 C 1035 648, 795 658, 655 628 Z',
          fill: 'rgba(255,66,56,0.22)', stroke: '#ff4238', 'stroke-width': 3, 'stroke-dasharray': '10 8', opacity: 0,
        }, svg);
        // Surgical incision line between pectoral fins
        st.cut = api.svgEl('path', {
          d: 'M 605 636 C 725 654, 885 660, 1065 636',
          fill: 'none', stroke: '#ff3428', 'stroke-width': 7, 'stroke-linecap': 'round',
        }, svg);
        // Scan laser vertical line
        st.scan = api.svgEl('rect', { x: 220, y: 170, width: 6, height: 740, fill: '#5ee3ff', opacity: 0.7 }, svg);
        st.scanGlow = api.svgEl('rect', { x: 180, y: 170, width: 50, height: 740, fill: 'rgba(94,227,255,0.12)', opacity: 0.7 }, svg);

        // Callout 1: PRÄZISER SCHNITT
        st.c1Line = api.svgEl('path', { d: 'M 835 652 L 895 775 L 1220 775', fill: 'none', stroke: '#ff4238', 'stroke-width': 3.5 }, svg);
        st.c1Box = mk('div', 'og-panel', wrap);
        st.c1Box.style.cssText = 'left:910px;top:724px;padding:14px 24px;border-color:#ff4238;opacity:0;';
        st.c1Box.innerHTML = `<div class="og-anton" style="font-size:38px;color:#ff4c42;letter-spacing:.04em;">PRÄZISER SCHNITT</div><div class="og-mono" style="font-size:18px;color:#dbe8f5;">ZWISCHEN DEN BRUSTFLOSSEN · REST INTAKT</div>`;

        // Callout 2: 1 ORGAN FEHLT
        st.c2Line = api.svgEl('path', { d: 'M 870 595 L 990 305 L 1380 305', fill: 'none', stroke: '#ffb627', 'stroke-width': 3.5 }, svg);
        st.c2Box = mk('div', 'og-panel', wrap);
        st.c2Box.style.cssText = 'left:1010px;top:248px;padding:16px 26px;border-color:#ffb627;opacity:0;';
        st.c2Box.innerHTML = `<div class="og-mono" style="font-size:18px;color:#ffb627;letter-spacing:.16em;">FEHLENDES ORGAN</div><div class="og-anton" style="font-size:48px;color:#fff;letter-spacing:.03em;">CHIRURGISCH ENTFERNT</div>`;
      } else {
        // VICTIMS COUNTER ON GANSBAAI COASTLINE
        // Stylized South Africa Western Cape / Gansbaai coastline
        api.svgEl('path', {
          d: 'M 0 0 H 1920 V 355 C 1690 365, 1480 430, 1295 455 C 1150 475, 1020 560, 880 578 C 720 600, 610 535, 520 495 C 405 445, 290 505, 175 445 C 110 410, 50 385, 0 360 Z',
          fill: '#131d29', stroke: '#3c5a78', 'stroke-width': 3,
        }, svg);
        // Ocean bathymetry rings
        api.svgEl('path', { d: 'M 0 510 C 260 610, 620 715, 960 695 C 1340 672, 1620 555, 1920 520', fill: 'none', stroke: 'rgba(85,180,240,0.16)', 'stroke-width': 2, 'stroke-dasharray': '8 8' }, svg);
        api.svgEl('path', { d: 'M 0 680 C 340 770, 740 855, 1140 825 C 1480 798, 1710 695, 1920 675', fill: 'none', stroke: 'rgba(85,180,240,0.11)', 'stroke-width': 2 }, svg);
        // Labels on map
        const mapLabels = [
          [260, 315, 'KAPSTADT'], [720, 415, 'WALKER BAY'], [935, 495, 'GANSBAAI'], [1395, 340, 'DYER ISLAND REGION'],
        ];
        for (const [x, y, txt] of mapLabels) {
          const el = api.svgEl('text', { x, y, fill: '#7ea2c2', 'font-family': 'JetBrains Mono', 'font-size': 22, 'font-weight': 700, 'letter-spacing': 3 }, svg);
          el.textContent = txt;
        }
        const victims = [
          { x: 915, y: 585, id: 'OPFER #1', date: '03. MAI 2017 · 4,9 m', at: 0.4 },
          { x: 1035, y: 552, id: 'OPFER #2', date: '04. MAI 2017 · 3,4 m', at: 2.8 },
          { x: 845, y: 618, id: 'OPFER #3', date: '07. MAI 2017 · 4,2 m', at: 5.0 },
          { x: 1125, y: 525, id: 'OPFER #4', date: 'MAI 2017 · LEBER FEHLT', at: 7.0 },
        ];
        st.victims = victims.map((v) => {
          const g = api.svgEl('g', { opacity: 0 }, svg);
          const ring = api.svgEl('circle', { cx: v.x, cy: v.y, r: 18, fill: 'none', stroke: '#ff3b30', 'stroke-width': 3.5 }, g);
          const dot = api.svgEl('circle', { cx: v.x, cy: v.y, r: 10, fill: '#ff3b30' }, g);
          const tag = api.svgEl('text', { x: v.x + 24, y: v.y + 6, fill: '#fff', 'font-family': 'Anton', 'font-size': 30, 'letter-spacing': 1 }, g);
          tag.textContent = v.id;
          return { v, g, ring, dot };
        });

        // Big counter card bottom-left
        st.card = mk('div', 'og-panel', wrap);
        st.card.style.cssText = 'left:84px;bottom:92px;width:620px;padding:28px 34px;border-left:8px solid #ff3b30;';
        st.cTitle = mk('div', 'og-anton', st.card, 'SEINE LEBER.');
        st.cTitle.style.cssText = 'font-size:82px;line-height:0.98;color:#ff4238;letter-spacing:.03em;';
        st.cCount = mk('div', 'og-mono', st.card, 'REGISTRIERTE OPFER: 1');
        st.cCount.style.cssText = 'margin-top:14px;font-size:26px;font-weight:700;color:#ffb627;letter-spacing:.1em;';
        st.cNote = mk('div', '', st.card, 'Gleicher chirurgischer Schnitt · Gleiches fehlendes Organ');
        st.cNote.style.cssText = 'margin-top:10px;font-size:22px;color:#cddbe8;';
      }
      return st;
    },

    render(st, t, dur, shot, api) {
      if (st.mode === 'xray') {
        const sx = lerp(220, 1680, (t % 4.5) / 4.5);
        st.scan.setAttribute('x', sx);
        st.scanGlow.setAttribute('x', sx - 44);
        const qCut = clamp((t - 2.6) / 1.4);
        api.drawOn(st.cut, easeInOut(qCut));
        const qC1 = clamp((t - 3.6) / 0.65);
        api.drawOn(st.c1Line, easeOut(qC1));
        st.c1Box.style.opacity = easeOut(clamp((t - 4.0) / 0.4));
        const qCav = easeOut(clamp((t - 6.8) / 0.7));
        st.cavity.setAttribute('opacity', String(qCav * (0.7 + 0.3 * Math.sin(t * 6))));
        const qC2 = clamp((t - 7.2) / 0.65);
        api.drawOn(st.c2Line, easeOut(qC2));
        st.c2Box.style.opacity = easeOut(clamp((t - 7.6) / 0.4));
      } else {
        let count = 0;
        for (const item of st.victims) {
          if (t >= item.v.at) {
            count++;
            const u = t - item.v.at;
            item.g.setAttribute('opacity', String(easeOut(clamp(u / 0.35))));
            const ph = (u * 0.9) % 1;
            item.ring.setAttribute('r', String(14 + ph * 44));
            item.ring.setAttribute('opacity', String(1 - ph));
          } else {
            item.g.setAttribute('opacity', '0');
          }
        }
        st.cCount.textContent = `GANSBAAI · OPFER #${Math.max(1, count)} BESTÄTIGT`;
      }
    },
  };

  /* =========================================================================
   * 3. ORCA-GPS-MAP: Act 1 South Africa GPS Panic Escape + Sighting Chart
   * ========================================================================= */
  window.DOC_GFX['orca-gps-map'] = {
    build(root, p, api, shot) {
      p = p || {};
      const mode = p.mode || 'map';
      const wrap = mk('div', 'og-wrap', root);
      wrap.style.background = 'radial-gradient(ellipse at 50% 45%, #091b2e 0%, #040b14 82%)';
      api.grid(wrap, { step: 72, op: 0.06, color: '90,190,255' });
      const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
      const st = { mode, svg, wrap };

      if (mode === 'map') {
        // Southern Africa Landmass (Cape Town -> Gansbaai -> Mossel Bay -> Port Elizabeth -> Durban -> Mozambique)
        api.svgEl('path', {
          d: 'M 0 0 H 1920 V 185 C 1810 235, 1730 330, 1650 420 C 1565 515, 1490 615, 1385 695 C 1270 785, 1110 835, 920 845 C 745 855, 590 835, 465 820 C 375 810, 325 755, 295 660 C 260 545, 230 390, 200 220 L 180 0 Z',
          fill: '#14202e', stroke: '#4c759a', 'stroke-width': 3.5,
        }, svg);
        // Country border Mozambique hint
        api.svgEl('path', { d: 'M 1500 0 C 1525 140, 1595 235, 1710 315', fill: 'none', stroke: 'rgba(130,175,215,0.32)', 'stroke-width': 2.5, 'stroke-dasharray': '10 8' }, svg);

        // Cities / Key marine zones
        const pts = [
          { x: 350, y: 760, n: 'KAPSTADT', dx: -165, dy: -12, col: '#9cc2e4' },
          { x: 465, y: 822, n: 'GANSBAAI', dx: -40, dy: -32, col: '#ffb627', big: true },
          { x: 750, y: 840, n: 'MOSSEL BAY', dx: -45, dy: -26, col: '#9cc2e4' },
          { x: 1080, y: 822, n: 'PORT ELIZABETH', dx: -60, dy: -26, col: '#8aa9c5' },
          { x: 1470, y: 600, n: 'DURBAN', dx: -120, dy: -12, col: '#8aa9c5' },
          { x: 1710, y: 310, n: 'MOSAMBIK', dx: -195, dy: -20, col: '#ffcf54', big: true },
        ];
        for (const pt of pts) {
          api.svgEl('circle', { cx: pt.x, cy: pt.y, r: pt.big ? 8 : 5, fill: pt.col }, svg);
          const tx = api.svgEl('text', {
            x: pt.x + pt.dx, y: pt.y + pt.dy, fill: pt.col,
            'font-family': pt.big ? 'Anton' : 'JetBrains Mono', 'font-size': pt.big ? 32 : 20, 'letter-spacing': 2,
          }, svg);
          tx.textContent = pt.n;
        }

        // Generate 24 GPS-tagged Great White Sharks starting around Gansbaai, fleeing deep/east/Mozambique
        const rand = api.rng(201705);
        st.sharks = [];
        for (let i = 0; i < 24; i++) {
          const sx = 445 + (rand() - 0.5) * 95;
          const sy = 855 + (rand() - 0.5) * 65;
          const goFar = i % 3 === 0;
          const ex = goFar ? lerp(1550, 1840, rand()) : lerp(760, 1520, rand());
          const ey = goFar ? lerp(310, 560, rand()) : lerp(875, 1020, rand());
          const mx = (sx + ex) * 0.5 + (goFar ? 140 : 40);
          const my = Math.min(1040, Math.max(sy, ey) + (goFar ? 180 : 65));
          const path = api.svgEl('path', {
            d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
            fill: 'none', stroke: 'rgba(64,218,255,0.42)', 'stroke-width': 2.5, 'stroke-dasharray': '6 6',
          }, svg);
          const dot = api.svgEl('circle', { cx: sx, cy: sy, r: 6.5, fill: '#40daff' }, svg);
          st.sharks.push({ sx, sy, mx, my, ex, ey, path, dot, delay: rand() * 1.4 });
        }

        // 2 Crimson Orca markers entering Gansbaai from southwest
        st.orcas = [0, 1].map((k) => {
          const g = api.svgEl('g', {}, svg);
          const ring = api.svgEl('circle', { cx: 0, cy: 0, r: 22, fill: 'none', stroke: '#ff382e', 'stroke-width': 3.5 }, g);
          const core = api.svgEl('circle', { cx: 0, cy: 0, r: 12, fill: '#ff382e' }, g);
          return { g, ring, core, offset: k === 0 ? [-18, -10] : [18, 12] };
        });

        // Header + Legend Panel
        const hdr = mk('div', 'og-panel', wrap);
        hdr.style.cssText = 'left:74px;top:64px;padding:22px 30px;border-left:6px solid #40daff;';
        hdr.innerHTML = `
          <div class="og-mono" style="font-size:18px;letter-spacing:.2em;color:#40daff;font-weight:700;">GPS-TELEMETRIE · SÜDAFRIKA (2017)</div>
          <div class="og-anton" style="font-size:48px;line-height:1.05;margin-top:6px;letter-spacing:.02em;">MASSENFLUCHT DER WEISSEN HAIE</div>
          <div class="og-mono" style="margin-top:14px;font-size:18px;display:flex;gap:26px;color:#c5d8ea;">
            <span><b style="color:#40daff;">●</b> MARKIERTE WEISSE HAIE</span>
            <span><b style="color:#ff382e;">●</b> PORT &amp; STARBOARD</span>
          </div>`;
        st.distBox = mk('div', 'og-panel', wrap);
        st.distBox.style.cssText = 'left:74px;top:276px;padding:18px 26px;border-color:#ff382e;opacity:0;';
        st.distVal = mk('div', 'og-anton', st.distBox, '0 KM');
        st.distVal.style.cssText = 'font-size:58px;color:#ff4c42;line-height:1;';
        mk('div', 'og-mono', st.distBox, 'FLUCHTDISTANZ BIS MOSAMBIK · MONATELANG WEG').style.cssText = 'font-size:16px;color:#d6e4f0;margin-top:6px;';
      } else {
        // SIGHTINGS PLUNGE LINE CHART (2010–2020)
        const box = mk('div', 'og-panel', wrap);
        box.style.cssText = 'left:120px;top:110px;right:120px;bottom:120px;padding:42px 54px;border-color:rgba(120,190,255,0.28);';
        mk('div', 'og-mono', box, 'LANGZEITDATEN · GANSBAAI (SÜDAFRIKA)').style.cssText = 'font-size:20px;color:#ffb627;letter-spacing:.22em;font-weight:700;';
        mk('div', 'og-anton', box, 'WEISSE HAIE: SICHTUNGEN PRO JAHR (TREND)').style.cssText = 'font-size:58px;margin-top:6px;letter-spacing:.02em;';

        const cs = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
        const x0 = 250, x1 = 1690, y0 = 840, y1 = 330;
        // Horizontal gridlines
        for (let k = 0; k <= 4; k++) {
          const y = lerp(y0, y1, k / 4);
          api.svgEl('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: 'rgba(150,200,240,0.16)', 'stroke-width': 2 }, cs);
          const tEl = api.svgEl('text', { x: x0 - 24, y: y + 8, 'text-anchor': 'end', fill: '#8ca9c4', 'font-family': 'JetBrains Mono', 'font-size': 22 }, cs);
          tEl.textContent = (k * 25) + '%';
        }
        // Years 2010..2020 (schematic documentary trend based on Towner et al. 2022)
        const data = [
          [2010, 0.88], [2011, 0.94], [2012, 0.86], [2013, 0.92], [2014, 0.89],
          [2015, 0.84], [2016, 0.78], [2017, 0.36], [2018, 0.14], [2019, 0.04], [2020, 0.02],
        ];
        const pts = data.map(([yr, v], i) => {
          const x = lerp(x0, x1, i / (data.length - 1));
          const y = lerp(y0, y1, v);
          const lbl = api.svgEl('text', { x, y: y0 + 44, 'text-anchor': 'middle', fill: yr === 2017 ? '#ff4c42' : '#9bb6cf', 'font-family': 'JetBrains Mono', 'font-size': 24, 'font-weight': 700 }, cs);
          lbl.textContent = String(yr);
          return [x, y, yr];
        });
        // 2017 vertical danger marker
        const x2017 = pts[7][0];
        st.vLine = api.svgEl('line', { x1: x2017, y1: y1 - 20, x2: x2017, y2: y0, stroke: '#ff382e', 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: 0 }, cs);
        st.vTag = mk('div', 'og-panel', wrap);
        st.vTag.style.cssText = `left:${x2017 - 20}px;top:308px;padding:12px 20px;border-color:#ff382e;background:rgba(40,8,10,0.92);opacity:0;`;
        st.vTag.innerHTML = `<div class="og-anton" style="font-size:32px;color:#ff4c42;">MAI 2017</div><div class="og-mono" style="font-size:17px;color:#fff;">PORT &amp; STARBOARD TREFFEN EIN</div>`;

        const dPath = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
        st.curve = api.svgEl('path', { d: dPath, fill: 'none', stroke: '#40daff', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, cs);
        st.zeroBadge = mk('div', 'og-panel', wrap);
        st.zeroBadge.style.cssText = 'right:165px;bottom:235px;padding:18px 28px;border:2px solid #ff382e;background:rgba(30,8,10,0.92);opacity:0;';
        st.zeroBadge.innerHTML = `<div class="og-anton" style="font-size:64px;color:#ff4c42;line-height:1;">NAHEZU 0</div><div class="og-mono" style="font-size:18px;color:#dbe8f5;margin-top:6px;">FAST ÜBER NACHT VERSCHWUNDEN</div>`;
        // Note: schematic indicator
        mk('div', 'og-mono', wrap, 'SCHEMATISCHER VERLAUF NACH STUDIENDATEN (TOWNER ET AL., 2022)').style.cssText = 'position:absolute;left:174px;bottom:140px;font-size:16px;color:#7e9bb6;';
      }
      return st;
    },

    render(st, t, dur, shot, api) {
      if (st.mode === 'map') {
        // Orcas approach Gansbaai between 0.5s and 3.5s
        const qOrca = easeOut(clamp((t - 0.5) / 3.0));
        const ox = lerp(190, 465, qOrca), oy = lerp(1030, 845, qOrca);
        const ph = (t * 1.1) % 1;
        for (const o of st.orcas) {
          o.g.setAttribute('transform', `translate(${ox + o.offset[0]},${oy + o.offset[1]})`);
          o.ring.setAttribute('r', String(14 + ph * 38));
          o.ring.setAttribute('opacity', String(1 - ph));
        }
        // Sharks panic & scatter once Orcas arrive (~2.8s onward)
        for (const sh of st.sharks) {
          const u = easeInOut(clamp((t - 2.8 - sh.delay) / 6.5));
          const inv = 1 - u;
          const cx = inv * inv * sh.sx + 2 * inv * u * sh.mx + u * u * sh.ex;
          const cy = inv * inv * sh.sy + 2 * inv * u * sh.my + u * u * sh.ey;
          sh.dot.setAttribute('cx', cx.toFixed(1));
          sh.dot.setAttribute('cy', cy.toFixed(1));
          api.drawOn(sh.path, u);
        }
        const qDist = easeOut(clamp((t - 4.2) / 0.6));
        st.distBox.style.opacity = qDist;
        const km = Math.round(lerp(0, 1000, easeOut(clamp((t - 4.2) / 5.5))));
        st.distVal.textContent = `> ${km.toLocaleString('de-DE')} KM`;
      } else {
        const qCurve = easeInOut(clamp((t - 0.4) / Math.min(5.2, dur * 0.65)));
        api.drawOn(st.curve, qCurve);
        const q2017 = easeOut(clamp((t - 2.6) / 0.5));
        st.vLine.setAttribute('opacity', String(q2017));
        st.vTag.style.opacity = q2017;
        st.zeroBadge.style.opacity = easeOut(clamp((t - 4.4) / 0.5));
      }
    },
  };

  /* =========================================================================
   * 4. ORCA-DOSSIER: Act 2 Port & Starboard Fins + Scale Comparison + Prey Ladder
   * ========================================================================= */
  window.DOC_GFX['orca-dossier'] = {
    build(root, p, api, shot) {
      p = p || {};
      const mode = p.mode || 'fins';
      const wrap = mk('div', 'og-wrap', root);
      wrap.style.background = 'radial-gradient(ellipse at 50% 45%, #0c1c2b 0%, #050a10 80%)';
      api.grid(wrap, { step: 64, op: 0.055, color: '130,200,255' });
      const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
      const st = { mode, svg, wrap };

      if (mode === 'fins') {
        mk('div', 'og-mono', wrap, 'IDENTIFIKATIONS-DOSSIER · SÜDAFRIKA').style.cssText = 'position:absolute;left:96px;top:62px;font-size:22px;color:#ffb627;letter-spacing:.26em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'PORT & STARBOARD · DAS UNVERWECHSELBARE MERKMAL').style.cssText = 'position:absolute;left:96px;top:98px;font-size:64px;letter-spacing:.02em;';

        // Left card: PORT (fin collapsed LEFT / Backbord)
        st.leftCard = mk('div', 'og-panel', wrap);
        st.leftCard.style.cssText = 'left:96px;top:216px;width:828px;height:750px;padding:38px 42px;border-top:6px solid #ff4238;opacity:0;';
        st.leftCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <span class="og-anton" style="font-size:76px;color:#ff4c42;letter-spacing:.03em;">PORT</span>
            <span class="og-mono" style="font-size:22px;color:#ff9b95;font-weight:700;">BACKBORD · LINKS ◄</span>
          </div>
          <div style="margin-top:12px;font-size:24px;color:#b8cde0;">Rückenflosse deutlich nach <b style="color:#fff;">LINKS</b> abgeknickt</div>
          <svg viewBox="0 0 740 420" style="position:relative;width:740px;height:420px;margin-top:26px;">
            <line x1="40" y1="360" x2="700" y2="360" stroke="rgba(120,200,255,0.35)" stroke-width="3"/>
            <line x1="370" y1="50" x2="370" y2="360" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-dasharray="8 8"/>
            <!-- Dorsal back & collapsed-left fin (rear/front silhouette view) -->
            <path d="M 190 360 C 215 295, 290 265, 370 265 C 450 265, 525 295, 550 360 Z" fill="#131c26" stroke="#6fa8d6" stroke-width="3"/>
            <path d="M 335 270 C 315 190, 260 120, 165 95 C 225 145, 265 205, 290 272 Z" fill="#ff4238" fill-opacity="0.28" stroke="#ff4238" stroke-width="5"/>
            <path d="M 355 120 Q 280 95 215 110" fill="none" stroke="#ffb627" stroke-width="4" stroke-dasharray="6 6"/>
            <polygon points="205,112 228,98 225,124" fill="#ffb627"/>
            <text x="155" y="68" fill="#ffb627" font-family="JetBrains Mono" font-size="22" font-weight="700">KNICK NACH LINKS</text>
            <text x="410" y="96" fill="#7c9db8" font-family="JetBrains Mono" font-size="18">NORMAL-ACHSE</text>
          </svg>
          <div class="og-mono" style="margin-top:24px;display:flex;justify-content:space-between;padding-top:18px;border-top:1px solid rgba(255,255,255,0.14);font-size:21px;color:#d6e4f0;">
            <span>MÄNNCHEN · AUSGEWACHSEN</span><span style="color:#ffb627;">~9 m · ~6 t</span>
          </div>`;

        // Right card: STARBOARD (fin collapsed RIGHT / Steuerbord)
        st.rightCard = mk('div', 'og-panel', wrap);
        st.rightCard.style.cssText = 'right:96px;top:216px;width:828px;height:750px;padding:38px 42px;border-top:6px solid #ffb627;opacity:0;';
        st.rightCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <span class="og-anton" style="font-size:76px;color:#ffb627;letter-spacing:.03em;">STARBOARD</span>
            <span class="og-mono" style="font-size:22px;color:#ffe08c;font-weight:700;">► STEUERBORD · RECHTS</span>
          </div>
          <div style="margin-top:12px;font-size:24px;color:#b8cde0;">Rückenflosse deutlich nach <b style="color:#fff;">RECHTS</b> abgeknickt</div>
          <svg viewBox="0 0 740 420" style="position:relative;width:740px;height:420px;margin-top:26px;">
            <line x1="40" y1="360" x2="700" y2="360" stroke="rgba(120,200,255,0.35)" stroke-width="3"/>
            <line x1="370" y1="50" x2="370" y2="360" stroke="rgba(255,255,255,0.22)" stroke-width="2" stroke-dasharray="8 8"/>
            <path d="M 190 360 C 215 295, 290 265, 370 265 C 450 265, 525 295, 550 360 Z" fill="#131c26" stroke="#6fa8d6" stroke-width="3"/>
            <path d="M 405 270 C 425 190, 480 120, 575 95 C 515 145, 475 205, 450 272 Z" fill="#ffb627" fill-opacity="0.28" stroke="#ffb627" stroke-width="5"/>
            <path d="M 385 120 Q 460 95 525 110" fill="none" stroke="#ff4238" stroke-width="4" stroke-dasharray="6 6"/>
            <polygon points="535,112 512,98 515,124" fill="#ff4238"/>
            <text x="395" y="68" fill="#ff4c42" font-family="JetBrains Mono" font-size="22" font-weight="700">KNICK NACH RECHTS</text>
            <text x="195" y="96" fill="#7c9db8" font-family="JetBrains Mono" font-size="18">NORMAL-ACHSE</text>
          </svg>
          <div class="og-mono" style="margin-top:24px;display:flex;justify-content:space-between;padding-top:18px;border-top:1px solid rgba(255,255,255,0.14);font-size:21px;color:#d6e4f0;">
            <span>MÄNNCHEN · SOLO-REKORD 2023</span><span style="color:#ffb627;">~9 m · ~6 t</span>
          </div>`;
      } else if (mode === 'scale') {
        // SIZE & MASS COMPARISON: GREAT WHITE (5m / 2t) vs ORCA MALE (9m / 6t)
        mk('div', 'og-mono', wrap, 'GRÖSSEN- & MASSENVERGLEICH').style.cssText = 'position:absolute;left:108px;top:72px;font-size:22px;color:#ffb627;letter-spacing:.26em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'DER KÖNIG DER MEERE — IM SCHATTEN DES ORCAS').style.cssText = 'position:absolute;left:108px;top:108px;font-size:66px;letter-spacing:.02em;';

        // Meter scale ruler
        for (let m = 0; m <= 9; m++) {
          const x = 160 + m * 175;
          api.svgEl('line', { x1: x, y1: 230, x2: x, y2: 880, stroke: 'rgba(130,200,255,0.12)', 'stroke-width': 2 }, svg);
          const lbl = api.svgEl('text', { x, y: 920, 'text-anchor': 'middle', fill: '#7f9db8', 'font-family': 'JetBrains Mono', 'font-size': 22 }, svg);
          lbl.textContent = m + ' m';
        }
        // Orca silhouette (9m = 1575px from x=160 to 1735)
        st.orcaG = api.svgEl('g', { opacity: 0 }, svg);
        const orcaBody = api.svgEl('g', { transform: 'translate(0,48)' }, st.orcaG);
        api.svgEl('path', {
          d: 'M 160 440 C 230 335, 450 280, 740 285 L 860 155 C 875 215, 895 270, 955 295 C 1220 315, 1450 375, 1610 420 L 1735 345 C 1705 415, 1695 450, 1735 510 L 1595 462 C 1390 525, 1080 555, 760 548 L 620 635 C 625 578, 615 552, 575 542 C 370 532, 225 500, 160 440 Z',
          fill: '#101822', stroke: '#ffb627', 'stroke-width': 4,
        }, orcaBody);
        // Orca eye patch + belly white markings
        api.svgEl('ellipse', { cx: 345, cy: 395, rx: 52, ry: 20, fill: '#f2f7fc', opacity: 0.9 }, orcaBody);
        api.svgEl('path', { d: 'M 215 475 C 390 525, 680 538, 1090 512 C 980 482, 740 492, 480 475 Z', fill: '#f2f7fc', opacity: 0.85 }, orcaBody);

        // Great White Shark silhouette (5m = 875px from x=160 to 1035)
        st.sharkG = api.svgEl('g', { opacity: 0 }, svg);
        const sharkBody = api.svgEl('g', { transform: 'translate(0,32)' }, st.sharkG);
        api.svgEl('path', {
          d: 'M 160 742 C 230 688, 360 658, 515 655 L 585 575 C 588 618, 602 648, 635 660 C 765 668, 865 696, 945 722 L 1035 645 C 1018 702, 1012 732, 1035 802 L 945 758 C 845 785, 700 802, 545 804 L 465 865 C 472 825, 468 806, 445 798 C 320 792, 225 775, 160 742 Z',
          fill: '#1c3248', stroke: '#40daff', 'stroke-width': 4,
        }, sharkBody);

        // Stat callouts right side
        st.orcaBadge = mk('div', 'og-panel', wrap);
        st.orcaBadge.style.cssText = 'right:96px;top:240px;padding:22px 30px;border-left:6px solid #ffb627;opacity:0;';
        st.orcaBadge.innerHTML = `<div class="og-anton" style="font-size:52px;color:#ffb627;line-height:1;">ORCA · 9 m · 6 TONNEN</div><div class="og-mono" style="font-size:20px;color:#d6e4f0;margin-top:8px;">3× SCHWERER ALS DER WEISSE HAI</div>`;

        st.sharkBadge = mk('div', 'og-panel', wrap);
        st.sharkBadge.style.cssText = 'right:96px;top:675px;padding:22px 30px;border-left:6px solid #40daff;opacity:0;';
        st.sharkBadge.innerHTML = `<div class="og-anton" style="font-size:52px;color:#40daff;line-height:1;">WEISSER HAI · 5 m · 2 TONNEN</div><div class="og-mono" style="font-size:20px;color:#d6e4f0;margin-top:8px;">BIS ZU 300 ZÄHNE · SPITZENRAUBTIER</div>`;
      } else {
        // PREY ESCALATION LADDER (Siebenkiemerhai -> Bronzehai -> Weißer Hai)
        mk('div', 'og-mono', wrap, 'SPEZIALISIERUNG · BEUTELISTE').style.cssText = 'position:absolute;left:104px;top:72px;font-size:22px;color:#ffb627;letter-spacing:.26em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'VOM JÄGER ZUM HAISPEZIALISTEN').style.cssText = 'position:absolute;left:104px;top:108px;font-size:68px;letter-spacing:.02em;';

        const tiers = [
          { num: '01', name: 'SIEBENKIEMERHAI', sub: 'Erste dokumentierte Beute (False Bay)', col: '#40daff', at: 0.4, imgKey: 'sevengill' },
          { num: '02', name: 'BRONZEHAI', sub: 'Bis 3 Meter · Küstenräuber Südafrikas', col: '#ffb627', at: 2.0, imgKey: 'bronze' },
          { num: '03', name: 'WEISSER HAI', sub: 'ENDGEGNER · 5 Meter · 2 Tonnen', col: '#ff4238', at: 3.6, imgKey: 'gw' },
        ];
        st.cards = tiers.map((tr, i) => {
          const card = mk('div', 'og-panel', wrap);
          card.style.cssText = `left:${104 + i * 586}px;top:248px;width:540px;height:700px;overflow:hidden;border-top:7px solid ${tr.col};opacity:0;display:flex;flex-direction:column;`;
          const mediaBox = mk('div', '', card);
          mediaBox.style.cssText = 'height:380px;background:#0a1826;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;';
          const im = tr.imgKey ? api.media(shot, tr.imgKey) : null;
          if (im) {
            im.style.cssText = 'width:100%;height:100%;object-fit:cover;';
            mediaBox.appendChild(im);
          } else {
            mediaBox.innerHTML = `<svg viewBox="0 0 400 220" style="position:relative;width:360px;height:200px;"><path d="M 35 120 C 85 88, 175 78, 255 95 L 345 65 C 335 95, 330 115, 345 148 L 260 128 C 185 145, 95 142, 35 120 Z" fill="#173852" stroke="#40daff" stroke-width="3"/><text x="200" y="195" text-anchor="middle" fill="#67c8f0" font-family="JetBrains Mono" font-size="16">NOTORYNCHUS CEPEDIANUS</text></svg>`;
          }
          const body = mk('div', '', card);
          body.style.cssText = 'padding:30px 32px;flex:1;display:flex;flex-direction:column;justify-content:space-between;';
          body.innerHTML = `
            <div>
              <div class="og-mono" style="font-size:22px;color:${tr.col};font-weight:700;letter-spacing:.2em;">STUFE ${tr.num}</div>
              <div class="og-anton" style="font-size:54px;line-height:1.02;margin-top:10px;color:#fff;">${tr.name}</div>
              <div style="margin-top:14px;font-size:24px;line-height:1.35;color:#c2d4e6;">${tr.sub}</div>
            </div>
            <div class="og-mono" style="font-size:18px;color:${tr.col};letter-spacing:.15em;padding-top:14px;border-top:1px solid rgba(255,255,255,0.14);">ZIELORGAN: LEBER</div>`;
          return { tr, card };
        });
      }
      return st;
    },

    render(st, t) {
      if (st.mode === 'fins') {
        const q1 = easeOut(clamp((t - 0.5) / 0.55));
        const q2 = easeOut(clamp((t - 2.6) / 0.55));
        st.leftCard.style.opacity = q1;
        st.leftCard.style.transform = `translateY(${lerp(36, 0, q1)}px)`;
        st.rightCard.style.opacity = q2;
        st.rightCard.style.transform = `translateY(${lerp(36, 0, q2)}px)`;
      } else if (st.mode === 'scale') {
        const q1 = easeOut(clamp((t - 0.3) / 0.7));
        const q2 = easeOut(clamp((t - 1.4) / 0.7));
        st.sharkG.setAttribute('opacity', String(q1));
        st.sharkG.setAttribute('transform', `translate(${lerp(-90, 0, q1)},0)`);
        st.sharkBadge.style.opacity = q1;
        st.orcaG.setAttribute('opacity', String(q2));
        st.orcaG.setAttribute('transform', `translate(${lerp(-140, 0, q2)},0)`);
        st.orcaBadge.style.opacity = q2;
      } else {
        for (const c of st.cards) {
          const q = easeOut(clamp((t - c.tr.at) / 0.5));
          c.card.style.opacity = q;
          c.card.style.transform = `translateY(${lerp(42, 0, q)}px)`;
        }
      }
    },
  };

  /* =========================================================================
   * 5. ORCA-TACTICS: Act 3 Top-Down Pincer + 180° Tonic Immobility + Stopwatch
   * ========================================================================= */
  window.DOC_GFX['orca-tactics'] = {
    build(root, p, api, shot) {
      p = p || {};
      const mode = p.mode || 'pincer';
      const wrap = mk('div', 'og-wrap', root);
      const st = { mode, wrap };

      if (mode === 'pincer') {
        wrap.style.background = 'radial-gradient(ellipse at 50% 50%, #072235 0%, #030c14 82%)';
        api.grid(wrap, { step: 80, op: 0.07, color: '80,200,255' });
        const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
        // Sonar rings centered on arena
        for (const r of [140, 280, 420]) {
          api.svgEl('circle', { cx: 960, cy: 560, r, fill: 'none', stroke: 'rgba(80,210,255,0.16)', 'stroke-width': 2, 'stroke-dasharray': '10 10' }, svg);
        }
        // Dashed pincer trajectory trails
        st.trail1 = api.svgEl('path', { d: 'M 320 790 C 460 320, 960 220, 1230 430 C 1320 500, 1210 680, 1045 645', fill: 'none', stroke: '#ffb627', 'stroke-width': 5, 'stroke-dasharray': '12 10' }, svg);
        st.trail2 = api.svgEl('path', { d: 'M 1590 880 C 1390 780, 1180 690, 995 575', fill: 'none', stroke: '#ff4238', 'stroke-width': 6 }, svg);

        // Shark top-down icon (center arena, circling tightly)
        st.shark = api.svgEl('g', {}, svg);
        api.svgEl('path', { d: 'M 72 0 C 42 -18, 5 -22, -32 -14 L -68 -48 L -55 -10 C -74 -5, -88 -2, -108 0 L -132 -28 L -118 0 L -132 28 L -108 0 C -88 2, -74 5, -55 10 L -68 48 L -32 14 C 5 22, 42 18, 72 0 Z', fill: '#40daff', stroke: '#ffffff', 'stroke-width': 2.5 }, st.shark);

        // Orca 1 (PORT — Herder)
        st.orca1 = api.svgEl('g', {}, svg);
        api.svgEl('path', { d: 'M 95 0 C 58 -28, 0 -32, -55 -20 L -90 -58 L -75 -14 C -105 -6, -125 -3, -148 0 L -175 -38 L -158 0 L -175 38 L -148 0 C -125 3, -105 6, -75 14 L -90 58 L -55 20 C 0 32, 58 28, 95 0 Z', fill: '#11161d', stroke: '#ffb627', 'stroke-width': 4 }, st.orca1);
        api.svgEl('ellipse', { cx: 48, cy: -14, rx: 14, ry: 5, fill: '#fff' }, st.orca1);
        api.svgEl('ellipse', { cx: 48, cy: 14, rx: 14, ry: 5, fill: '#fff' }, st.orca1);

        // Orca 2 (STARBOARD — Flank Rammer)
        st.orca2 = api.svgEl('g', {}, svg);
        api.svgEl('path', { d: 'M 95 0 C 58 -28, 0 -32, -55 -20 L -90 -58 L -75 -14 C -105 -6, -125 -3, -148 0 L -175 -38 L -158 0 L -175 38 L -148 0 C -125 3, -105 6, -75 14 L -90 58 L -55 20 C 0 32, 58 28, 95 0 Z', fill: '#11161d', stroke: '#ff4238', 'stroke-width': 4 }, st.orca2);
        api.svgEl('ellipse', { cx: 48, cy: -14, rx: 14, ry: 5, fill: '#fff' }, st.orca2);
        api.svgEl('ellipse', { cx: 48, cy: 14, rx: 14, ry: 5, fill: '#fff' }, st.orca2);

        // Impact shockwave ring
        st.impact = api.svgEl('circle', { cx: 960, cy: 560, r: 10, fill: 'none', stroke: '#ff4238', 'stroke-width': 8, opacity: 0 }, svg);

        // Header + Phase labels
        const hdr = mk('div', 'og-panel', wrap);
        hdr.style.cssText = 'left:76px;top:58px;padding:20px 30px;border-left:6px solid #ffb627;';
        hdr.innerHTML = `<div class="og-mono" style="font-size:18px;color:#ffb627;letter-spacing:.22em;font-weight:700;">TAKTIK-SIMULATION · TOP-DOWN ANSICHT</div><div class="og-anton" style="font-size:52px;margin-top:4px;letter-spacing:.02em;">DIE ZANGENBEWEGUNG</div>`;

        st.phase = mk('div', 'og-panel', wrap);
        st.phase.style.cssText = 'right:76px;bottom:92px;padding:20px 30px;border-left:6px solid #ff4238;min-width:520px;';
        st.pStep = mk('div', 'og-mono', st.phase, 'PHASE 1 · EINKREISEN');
        st.pStep.style.cssText = 'font-size:19px;color:#ffb627;font-weight:700;letter-spacing:.18em;';
        st.pTxt = mk('div', 'og-anton', st.phase, 'ORCA 1 ZWINGT DEN HAI IN ENGE KREISE');
        st.pTxt.style.cssText = 'font-size:38px;margin-top:6px;color:#fff;';
      } else if (mode === 'tonic') {
        // 180° FLIP -> TONISCHE IMMOBILITÄT (STARRE)
        wrap.style.background = 'radial-gradient(ellipse at 50% 48%, #101b29 0%, #05080d 80%)';
        api.grid(wrap, { step: 64, op: 0.055, color: '255,90,80' });
        const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);

        mk('div', 'og-mono', wrap, 'BIOLOGISCHE SCHWACHSTELLE · KONSTRUKTIONSFEHLER').style.cssText = 'position:absolute;left:96px;top:64px;font-size:21px;color:#ff4c42;letter-spacing:.24em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'TONISCHE IMMOBILITÄT (STARRE)').style.cssText = 'position:absolute;left:96px;top:100px;font-size:74px;color:#fff;letter-spacing:.02em;';

        // Rotation arc indicator around shark center (740, 560)
        st.arc = api.svgEl('path', { d: 'M 740 310 A 250 250 0 1 1 740 810', fill: 'none', stroke: '#ffb627', 'stroke-width': 5, 'stroke-dasharray': '14 10' }, svg);
        st.degTxt = api.svgEl('text', { x: 740, y: 278, 'text-anchor': 'middle', fill: '#ffb627', 'font-family': 'Anton', 'font-size': 48 }, svg);
        st.degTxt.textContent = '0°';

        // Great White Shark group centered at (740, 560) that rotates 0° -> 180°
        st.sharkG = api.svgEl('g', { transform: 'translate(740,560)' }, svg);
        api.svgEl('path', {
          d: 'M -410 10 C -340 -52, -195 -88, -25 -92 L 50 -185 C 55 -135, 72 -98, 110 -86 C 245 -76, 350 -42, 435 -14 L 525 -102 C 505 -38, 498 -6, 525 78 L 435 28 C 330 62, 175 82, 5 84 L -80 155 C -72 110, -76 88, -102 78 C -235 72, -340 50, -410 10 Z',
          fill: '#1b3146', stroke: '#55c6ff', 'stroke-width': 4,
        }, st.sharkG);
        // Brain pulse node inside shark head
        st.brain = api.svgEl('circle', { cx: -255, cy: -16, r: 22, fill: '#ff382e', opacity: 0 }, st.sharkG);
        st.brainRing = api.svgEl('circle', { cx: -255, cy: -16, r: 34, fill: 'none', stroke: '#ff382e', 'stroke-width': 4, opacity: 0 }, st.sharkG);
        // Gill slits
        for (let g = 0; g < 5; g++) {
          api.svgEl('line', { x1: -155 + g * 18, y1: -24, x2: -150 + g * 18, y2: 34, stroke: '#55c6ff', 'stroke-width': 3.5 }, st.sharkG);
        }

        // Right status telemetry column
        const panel = mk('div', 'og-panel', wrap);
        panel.style.cssText = 'right:96px;top:240px;width:540px;padding:34px 36px;border-left:6px solid #ff382e;';
        st.statusTitle = mk('div', 'og-anton', panel, 'NORMALE SCHWIMMLAGE');
        st.statusTitle.style.cssText = 'font-size:46px;line-height:1.05;color:#40daff;';
        st.statusDesc = mk('div', '', panel, 'Ständiges Schwimmen presst Sauerstoff durch die Kiemen.');
        st.statusDesc.style.cssText = 'margin-top:14px;font-size:23px;line-height:1.4;color:#c9d8e8;';

        // O2 Oxygen bar
        const o2Wrap = mk('div', '', panel);
        o2Wrap.style.cssText = 'margin-top:34px;';
        o2Wrap.innerHTML = `<div class="og-mono" style="display:flex;justify-content:space-between;font-size:20px;font-weight:700;"><span>KIEMEN-SAUERSTOFF (O₂)</span><span id="og-o2v" style="color:#40daff;">100%</span></div>`;
        st.o2Val = o2Wrap.querySelector('#og-o2v');
        const barBg = mk('div', '', o2Wrap);
        barBg.style.cssText = 'margin-top:10px;height:22px;background:rgba(255,255,255,0.1);border-radius:4px;overflow:hidden;';
        st.o2Bar = mk('div', '', barBg);
        st.o2Bar.style.cssText = 'height:100%;width:100%;background:#40daff;';

        st.alertBox = mk('div', 'og-mono', panel, '⚠ GEHIRN IN STARRE · BEI VOLLEM BEWUSSTSEIN · ERSTICKUNGSTOD');
        st.alertBox.style.cssText = 'margin-top:34px;padding:18px 20px;background:rgba(255,56,46,0.18);border:2px solid #ff382e;border-radius:6px;font-size:19px;font-weight:700;line-height:1.4;color:#ff867e;opacity:0;';
      } else {
        // STOPWATCH: STARBOARD SOLO 2023 (< 2 MINUTEN)
        const overlay = mk('div', '', wrap);
        overlay.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(6,12,20,0.42),rgba(4,8,14,0.86) 80%);';
        const box = mk('div', 'og-panel', wrap);
        box.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%);padding:48px 84px;text-align:center;border:2px solid rgba(255,66,56,0.65);background:rgba(6,11,18,0.88);';
        mk('div', 'og-mono', box, 'JUNI 2023 · MOSSEL BAY · STARBOARD SOLO').style.cssText = 'font-size:24px;color:#ffb627;letter-spacing:.26em;font-weight:700;';
        st.clock = mk('div', 'og-mono', box, '00:00.0');
        st.clock.style.cssText = 'font-size:184px;font-weight:700;line-height:1.05;color:#fff;margin:16px 0;text-shadow:0 0 42px rgba(255,66,56,0.45);';
        st.clockSub = mk('div', 'og-anton', box, '2,5 METER WEISSER HAI · OHNE PARTNER');
        st.clockSub.style.cssText = 'font-size:44px;color:#ff4c42;letter-spacing:.05em;';
        // Progress bar under clock
        const pb = mk('div', '', box);
        pb.style.cssText = 'margin-top:24px;height:10px;background:rgba(255,255,255,0.14);border-radius:5px;overflow:hidden;';
        st.clockBar = mk('div', '', pb);
        st.clockBar.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#ffb627,#ff382e);';
      }
      return st;
    },

    render(st, t, dur, shot, api) {
      if (st.mode === 'pincer') {
        // Phase 1 (0..6s): Orca 1 circles shark; Phase 2 (6..11s): Orca 2 rockets in & rams!
        const ang = t * 1.15;
        const sr = lerp(95, 42, clamp(t / 7));
        const sx = 960 + Math.cos(ang) * sr;
        const sy = 560 + Math.sin(ang) * sr;
        const sDeg = (ang * 180 / Math.PI) + 90;
        st.shark.setAttribute('transform', `translate(${sx.toFixed(1)},${sy.toFixed(1)}) rotate(${sDeg.toFixed(1)})`);

        const o1Ang = ang - 1.1;
        const o1x = 960 + Math.cos(o1Ang) * 240;
        const o1y = 560 + Math.sin(o1Ang) * 210;
        const o1Deg = (o1Ang * 180 / Math.PI) + 90;
        st.orca1.setAttribute('transform', `translate(${o1x.toFixed(1)},${o1y.toFixed(1)}) rotate(${o1Deg.toFixed(1)})`);

        const qRam = easeInOut(clamp((t - 5.2) / 4.2));
        const o2x = lerp(1640, sx + 92, qRam);
        const o2y = lerp(890, sy + 52, qRam);
        const o2Deg = Math.atan2(sy - 890, sx - 1640) * 180 / Math.PI;
        st.orca2.setAttribute('transform', `translate(${o2x.toFixed(1)},${o2y.toFixed(1)}) rotate(${o2Deg.toFixed(1)})`);

        api.drawOn(st.trail1, clamp(t / 5.5));
        api.drawOn(st.trail2, qRam);

        if (t >= 9.1) {
          const u = clamp((t - 9.1) / 0.9);
          st.impact.setAttribute('cx', sx.toFixed(1));
          st.impact.setAttribute('cy', sy.toFixed(1));
          st.impact.setAttribute('r', String(20 + u * 210));
          st.impact.setAttribute('opacity', String(1 - u));
        } else {
          st.impact.setAttribute('opacity', '0');
        }

        if (t < 5.2) {
          st.pStep.textContent = 'PHASE 1 · EINKREISEN';
          st.pTxt.textContent = 'ORCA 1 ZWINGT DEN HAI IN ENGE KREISE';
        } else if (t < 9.0) {
          st.pStep.textContent = 'PHASE 2 · ZANGENBEWEGUNG';
          st.pTxt.textContent = 'ORCA 2 RAMMT VON DER SEITE & UNTEN';
        } else {
          st.pStep.textContent = 'PHASE 3 · AUFPRALL';
          st.pTxt.textContent = 'ZIEL: DEN HAI AUF DEN RÜCKEN DREHEN';
          st.pTxt.style.color = '#ff4c42';
        }
      } else if (st.mode === 'tonic') {
        const qFlip = easeInOut(clamp((t - 1.2) / 3.2));
        const deg = lerp(0, 180, qFlip);
        st.sharkG.setAttribute('transform', `translate(740,560) rotate(${deg.toFixed(1)})`);
        st.degTxt.textContent = Math.round(deg) + '°';
        api.drawOn(st.arc, qFlip);

        const locked = qFlip > 0.88;
        const o2 = Math.round(lerp(100, 12, easeInOut(clamp((t - 4.4) / 7.5))));
        st.o2Val.textContent = o2 + '%';
        st.o2Bar.style.width = o2 + '%';
        st.o2Bar.style.background = o2 < 45 ? '#ff382e' : (o2 < 75 ? '#ffb627' : '#40daff');
        st.o2Val.style.color = o2 < 45 ? '#ff4c42' : '#40daff';

        if (locked) {
          st.statusTitle.textContent = 'KOPFÜBER · STARRE AKTIV';
          st.statusTitle.style.color = '#ff4c42';
          st.statusDesc.textContent = 'Der Hai kann keinen einzigen Muskel mehr bewegen – Sauerstoffzufuhr bricht ab.';
          const pulse = 0.55 + 0.45 * Math.sin(t * 7);
          st.brain.setAttribute('opacity', String(pulse));
          st.brainRing.setAttribute('opacity', String(pulse));
          st.brainRing.setAttribute('r', String(26 + ((t * 1.3) % 1) * 32));
          st.alertBox.style.opacity = easeOut(clamp((t - 4.5) / 0.6));
        } else {
          st.brain.setAttribute('opacity', '0');
          st.brainRing.setAttribute('opacity', '0');
          st.alertBox.style.opacity = '0';
        }
      } else {
        // Stopwatch counts 00:00.0 -> 01:58.4 across the cue
        const stopAt = Math.min(dur - 2.2, 10.5);
        const q = clamp((t - 0.5) / Math.max(2, stopAt - 0.5));
        const secTotal = lerp(0, 118.4, q);
        const mm = Math.floor(secTotal / 60);
        const ss = secTotal % 60;
        st.clock.textContent = `${String(mm).padStart(2, '0')}:${ss.toFixed(1).padStart(4, '0')}`;
        st.clockBar.style.width = (q * 100).toFixed(1) + '%';
        if (q >= 0.99) {
          st.clock.style.color = '#ff4238';
          st.clockSub.textContent = 'UNTER 2 MINUTEN · LEBER HERAUSGELÖST';
        }
      }
    },
  };

  /* =========================================================================
   * 6. ORCA-LIVER-XRAY: Act 4 Biochemistry 30% Liver Squalene + Culture Spread
   * ========================================================================= */
  window.DOC_GFX['orca-liver-xray'] = {
    build(root, p, api, shot) {
      p = p || {};
      const mode = p.mode || 'liver';
      const wrap = mk('div', 'og-wrap', root);
      wrap.style.background = 'radial-gradient(ellipse at 50% 45%, #0a1f30 0%, #040a11 82%)';
      api.grid(wrap, { step: 64, op: 0.055, color: '255,190,60' });
      const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
      const st = { mode, svg, wrap };

      if (mode === 'liver') {
        mk('div', 'og-mono', wrap, 'BIOCHEMIE · ENERGIE-ANALYSE').style.cssText = 'position:absolute;left:96px;top:62px;font-size:22px;color:#ffb627;letter-spacing:.26em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'WARUM NUR DIE LEBER? DER SCHWIMMENDE ÖLTANK').style.cssText = 'position:absolute;left:96px;top:98px;font-size:66px;letter-spacing:.02em;';

        // Background tinted real Great White photo
        const img = api.media(shot, 'shark');
        if (img) {
          img.style.cssText = 'position:absolute;left:70px;top:210px;width:1180px;height:620px;object-fit:contain;filter:grayscale(1) contrast(1.4) brightness(0.6) sepia(1) hue-rotate(175deg) saturate(2.5);opacity:0.32;mix-blend-mode:screen;';
          wrap.insertBefore(img, svg);
        }

        // Crisp Shark Anatomy silhouette (cleanly framed left of right-side metric stack)
        const sg = api.svgEl('g', { transform: 'translate(-55,0) scale(0.92,1)' }, svg);
        api.svgEl('path', {
          d: 'M 155 565 C 245 478, 440 422, 665 408 L 775 268 C 778 335, 800 392, 855 415 C 1035 432, 1185 478, 1300 520 L 1430 375 C 1405 462, 1396 508, 1430 622 L 1300 578 C 1155 628, 955 662, 715 664 L 605 765 C 618 708, 612 674, 578 660 C 400 652, 245 622, 155 565 Z',
          fill: 'rgba(30,105,165,0.16)', stroke: '#5cc8ff', 'stroke-width': 3.5,
        }, sg);

        // Giant glowing bilobed Shark Liver running across ventral cavity
        st.liverGlow = api.svgEl('path', {
          d: 'M 475 565 C 585 522, 835 522, 1025 568 C 965 628, 695 645, 475 612 Z',
          fill: 'rgba(255,182,39,0.58)', stroke: '#ffd644', 'stroke-width': 5, opacity: 0,
        }, sg);
        st.liverCall = api.svgEl('path', { d: 'M 640 575 L 745 790 L 1220 790', fill: 'none', stroke: '#ffd644', 'stroke-width': 4 }, svg);

        // Right metric stack
        const stack = mk('div', '', wrap);
        stack.style.cssText = 'position:absolute;right:84px;top:235px;width:470px;display:flex;flex-direction:column;gap:22px;';
        st.m1 = mk('div', 'og-panel', stack);
        st.m1.style.cssText = 'position:relative;padding:24px 28px;border-left:6px solid #ffd644;opacity:0;';
        st.m1Val = mk('div', 'og-anton', st.m1, '0%');
        st.m1Val.style.cssText = 'font-size:82px;color:#ffd644;line-height:0.95;';
        mk('div', 'og-mono', st.m1, 'DES GESAMTEN KÖRPERGEWICHTS').style.cssText = 'font-size:18px;color:#dbe8f5;margin-top:8px;';

        st.m2 = mk('div', 'og-panel', stack);
        st.m2.style.cssText = 'position:relative;padding:24px 28px;border-left:6px solid #40daff;opacity:0;';
        st.m2.innerHTML = `<div class="og-anton" style="font-size:48px;color:#40daff;line-height:1;">SQUALEN (PURE ENERGIE)</div><div style="font-size:21px;color:#c9d8e8;margin-top:8px;">Extrem energiereiches Fett · Schwimmender Öltank</div>`;

        st.m3 = mk('div', 'og-panel', stack);
        st.m3.style.cssText = 'position:relative;padding:24px 28px;border-left:6px solid #ff4238;opacity:0;';
        st.m3.innerHTML = `<div class="og-anton" style="font-size:46px;color:#fff;line-height:1;">KEINE GRÄTEN · KEINE HAUT</div><div class="og-mono" style="font-size:18px;color:#ffb627;margin-top:8px;">ENERGIERIEGEL IN KLEINWAGEN-GRÖSSE</div>`;
      } else {
        // ORCA CULTURE SPREAD NETWORK
        mk('div', 'og-mono', wrap, 'SOZIALES LERNEN · SÜDAFRIKA').style.cssText = 'position:absolute;left:96px;top:64px;font-size:22px;color:#ffb627;letter-spacing:.26em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'ORCA-KULTUR: DAS WISSEN VERBREITET SICH').style.cssText = 'position:absolute;left:96px;top:100px;font-size:68px;letter-spacing:.02em;';

        const nodes = [
          { x: 460, y: 575, r: 102, lbl: 'PORT &\nSTARBOARD', sub: 'URSPRUNGS-DUO', col: '#ff4238', at: 0.2 },
          { x: 1010, y: 385, r: 92, lbl: 'MOSSEL BAY\nPOD', sub: 'BEOBACHTET 2022', col: '#ffb627', at: 2.2 },
          { x: 1080, y: 765, r: 92, lbl: 'KÜSTEN-\nPODS', sub: 'GEMEINSAME JAGD', col: '#ffb627', at: 3.4 },
          { x: 1560, y: 565, r: 98, lbl: 'NÄCHSTE\nGENERATION', sub: 'WEITERGABE', col: '#40daff', at: 4.8 },
        ];
        const links = [[0, 1], [0, 2], [1, 3], [2, 3]];
        st.links = links.map(([a, b]) => {
          const pth = api.svgEl('path', {
            d: `M ${nodes[a].x} ${nodes[a].y} L ${nodes[b].x} ${nodes[b].y}`,
            fill: 'none', stroke: '#ffb627', 'stroke-width': 4, 'stroke-dasharray': '12 10',
          }, svg);
          return { pth, at: nodes[b].at - 0.6 };
        });
        st.nodes = nodes.map((nd) => {
          const g = api.svgEl('g', { opacity: 0 }, svg);
          const ring = api.svgEl('circle', { cx: nd.x, cy: nd.y, r: nd.r + 18, fill: 'none', stroke: nd.col, 'stroke-width': 3, opacity: 0.5 }, g);
          api.svgEl('circle', { cx: nd.x, cy: nd.y, r: nd.r, fill: '#0b1826', stroke: nd.col, 'stroke-width': 5 }, g);
          const lines = nd.lbl.split('\n');
          lines.forEach((ln, k) => {
            const tx = api.svgEl('text', { x: nd.x, y: nd.y + (k - (lines.length - 1) / 2) * 32 + 10, 'text-anchor': 'middle', fill: '#fff', 'font-family': 'Anton', 'font-size': 30 }, g);
            tx.textContent = ln;
          });
          const sb = api.svgEl('text', { x: nd.x, y: nd.y + nd.r + 36, 'text-anchor': 'middle', fill: nd.col, 'font-family': 'JetBrains Mono', 'font-size': 19, 'font-weight': 700 }, g);
          sb.textContent = nd.sub;
          return { nd, g, ring };
        });
      }
      return st;
    },

    render(st, t, dur, shot, api) {
      if (st.mode === 'liver') {
        const qLiv = easeOut(clamp((t - 1.2) / 1.0));
        st.liverGlow.setAttribute('opacity', String(qLiv * (0.78 + 0.22 * Math.sin(t * 4.5))));
        api.drawOn(st.liverCall, easeOut(clamp((t - 2.0) / 0.8)));
        const q1 = easeOut(clamp((t - 2.2) / 0.5));
        st.m1.style.opacity = q1;
        st.m1Val.textContent = `BIS ${Math.round(lerp(0, 30, easeOut(clamp((t - 2.2) / 1.4))))}%`;
        st.m2.style.opacity = easeOut(clamp((t - 5.0) / 0.5));
        st.m3.style.opacity = easeOut(clamp((t - 7.8) / 0.5));
      } else {
        for (const lk of st.links) api.drawOn(lk.pth, easeOut(clamp((t - lk.at) / 0.8)));
        for (const n of st.nodes) {
          const q = easeOut(clamp((t - n.nd.at) / 0.55));
          n.g.setAttribute('opacity', String(q));
          const ph = (t * 0.7) % 1;
          n.ring.setAttribute('r', String(n.nd.r + 8 + ph * 28));
          n.ring.setAttribute('opacity', String((1 - ph) * 0.65 * q));
        }
      }
    },
  };

  /* =========================================================================
   * 7. ORCA-ECOSYSTEM: Act 5 Cascade + Largest Dolphin Twist + YouTube Endscreen
   * ========================================================================= */
  window.DOC_GFX['orca-ecosystem'] = {
    build(root, p, api, shot) {
      p = p || {};
      const mode = p.mode || 'cascade';
      const wrap = mk('div', 'og-wrap', root);
      const st = { mode, wrap };

      if (mode === 'cascade') {
        wrap.style.background = 'radial-gradient(ellipse at 50% 45%, #0c1f2e 0%, #040a11 82%)';
        api.grid(wrap, { step: 72, op: 0.055, color: '100,200,255' });
        const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
        mk('div', 'og-mono', wrap, 'DOMINO-EFFEKT · KÜSTEN-ÖKOSYSTEM SÜDAFRIKA').style.cssText = 'position:absolute;left:96px;top:64px;font-size:22px;color:#ffb627;letter-spacing:.24em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'ZWEI WALE BAUEN EINE GANZE KÜSTE UM').style.cssText = 'position:absolute;left:96px;top:100px;font-size:68px;letter-spacing:.02em;';

        // Flow arrows
        st.a1 = api.svgEl('path', { d: 'M 640 540 L 890 380', fill: 'none', stroke: '#ffb627', 'stroke-width': 6 }, svg);
        st.a2 = api.svgEl('path', { d: 'M 640 580 L 890 735', fill: 'none', stroke: '#40daff', 'stroke-width': 6 }, svg);

        st.cLeft = mk('div', 'og-panel', wrap);
        st.cLeft.style.cssText = 'left:96px;top:375px;width:540px;padding:36px 38px;border-left:8px solid #ff4238;opacity:0;';
        st.cLeft.innerHTML = `<div class="og-mono" style="font-size:20px;color:#ff4c42;font-weight:700;">AUSLÖSER</div><div class="og-anton" style="font-size:64px;margin-top:8px;line-height:1;">WEISSER HAI ↓</div><div style="font-size:24px;color:#c9d8e8;margin-top:12px;">Spitzenraubtier verschwindet monatelang aus Gansbaai.</div>`;

        st.cTop = mk('div', 'og-panel', wrap);
        st.cTop.style.cssText = 'left:900px;top:245px;width:910px;padding:32px 38px;border-left:8px solid #ffb627;opacity:0;';
        st.cTop.innerHTML = `<div class="og-mono" style="font-size:20px;color:#ffb627;font-weight:700;">FOLGE #1</div><div class="og-anton" style="font-size:58px;margin-top:6px;line-height:1;">ROBBENKOLONIEN EXPLODIEREN ↑↑</div><div style="font-size:23px;color:#c9d8e8;margin-top:10px;">Ohne ihren Hauptfeind vermehren sich Kap-Pelzrobben ungebremst.</div>`;

        st.cBot = mk('div', 'og-panel', wrap);
        st.cBot.style.cssText = 'left:900px;top:600px;width:910px;padding:32px 38px;border-left:8px solid #40daff;opacity:0;';
        st.cBot.innerHTML = `<div class="og-mono" style="font-size:20px;color:#40daff;font-weight:700;">FOLGE #2</div><div class="og-anton" style="font-size:58px;margin-top:6px;line-height:1;">BRONZEHAIE ÜBERNEHMEN DAS REVIER ↑</div><div style="font-size:23px;color:#c9d8e8;margin-top:10px;">Kleinere Haiarten rücken sofort in die leere Nische nach.</div>`;
      } else if (mode === 'dolphin') {
        const bg = mk('div', '', wrap);
        bg.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(6,16,28,0.52),rgba(4,9,16,0.88) 80%);';
        const box = mk('div', 'og-panel', wrap);
        box.style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%);width:1280px;padding:54px 68px;text-align:center;border-top:7px solid #40daff;';
        mk('div', 'og-mono', box, 'BIOLOGISCHE TAXONOMIE · FAMILIE: DELPHINIDAE').style.cssText = 'font-size:22px;color:#40daff;letter-spacing:.26em;font-weight:700;';
        st.strike = mk('div', 'og-anton', box, '„KILLERWAL“');
        st.strike.style.cssText = 'margin-top:20px;font-size:84px;color:#9eb3c8;text-decoration:line-through;text-decoration-color:#ff382e;text-decoration-thickness:8px;opacity:0;';
        st.reveal = mk('div', 'og-anton', box, 'DER GRÖSSTE DELFIN DER WELT');
        st.reveal.style.cssText = 'margin-top:18px;font-size:108px;line-height:1.0;color:#ffd13b;text-shadow:0 8px 34px rgba(0,0,0,.85);opacity:0;';
        st.sub = mk('div', 'og-mono', box, 'ORCINUS ORCA · BIS 9 METER · VERWANDT MIT DEM GROSSEN TÜMMLER');
        st.sub.style.cssText = 'margin-top:22px;font-size:22px;color:#dce8f4;letter-spacing:.12em;opacity:0;';
      } else {
        // YOUTUBE 16:9 END SCREEN (with clean left video card + right subscribe circle safe zones)
        const ov = mk('div', '', wrap);
        ov.style.cssText = 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,10,18,0.68) 0%,rgba(4,10,18,0.86) 100%);';
        mk('div', 'og-mono', wrap, 'WILDE TYPEN · NÄCHSTES KAPITEL').style.cssText = 'position:absolute;left:110px;top:86px;font-size:24px;color:#ffb627;letter-spacing:.3em;font-weight:700;';
        mk('div', 'og-anton', wrap, 'WAS DELFINE WIRKLICH IM OZEAN ABZIEHEN →').style.cssText = 'position:absolute;left:110px;top:128px;font-size:74px;color:#fff;letter-spacing:.02em;';

        // Left YouTube End-Screen Video Element Frame (exact 16:9 card slot: 640×360)
        st.vidSlot = mk('div', 'og-panel', wrap);
        st.vidSlot.style.cssText = 'left:110px;top:300px;width:740px;height:416px;border:3px solid #ffb627;overflow:hidden;opacity:0;';
        const im = api.media(shot, 'dolphin');
        if (im) {
          im.style.cssText = 'width:100%;height:100%;object-fit:cover;filter:brightness(0.75);';
          st.vidSlot.appendChild(im);
        }
        const tag = mk('div', '', st.vidSlot);
        tag.style.cssText = 'position:absolute;left:24px;bottom:24px;right:24px;padding:16px 22px;background:rgba(5,10,18,0.86);border-left:5px solid #ffb627;';
        tag.innerHTML = `<div class="og-mono" style="font-size:17px;color:#ffb627;font-weight:700;">NÄCHSTES VIDEO</div><div class="og-anton" style="font-size:38px;color:#fff;margin-top:4px;">DELFINE: DIE DUNKLEN TRICKS DER MEERE</div>`;

        // Right Subscribe safe ring hint
        st.subSlot = mk('div', '', wrap);
        st.subSlot.style.cssText = 'position:absolute;right:210px;top:348px;width:320px;height:320px;border-radius:50%;border:3px dashed rgba(255,182,39,0.55);background:rgba(6,14,24,0.65);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;opacity:0;';
        st.subSlot.innerHTML = `<div class="og-anton" style="font-size:48px;color:#ffb627;letter-spacing:.04em;">WILDE TYPEN</div><div class="og-mono" style="font-size:18px;color:#cfe0f0;margin-top:10px;letter-spacing:.16em;">ABONNIEREN</div>`;
      }
      return st;
    },

    render(st, t, dur, shot, api) {
      if (st.mode === 'cascade') {
        st.cLeft.style.opacity = easeOut(clamp((t - 0.3) / 0.5));
        api.drawOn(st.a1, easeOut(clamp((t - 1.5) / 0.7)));
        st.cTop.style.opacity = easeOut(clamp((t - 2.0) / 0.55));
        api.drawOn(st.a2, easeOut(clamp((t - 4.0) / 0.7)));
        st.cBot.style.opacity = easeOut(clamp((t - 4.5) / 0.55));
      } else if (st.mode === 'dolphin') {
        st.strike.style.opacity = easeOut(clamp((t - 0.6) / 0.45));
        const qRev = easeOut(clamp((t - 2.2) / 0.55));
        st.reveal.style.opacity = qRev;
        st.reveal.style.transform = `scale(${lerp(0.86, 1.0, qRev)})`;
        st.sub.style.opacity = easeOut(clamp((t - 3.2) / 0.5));
      } else {
        const q1 = easeOut(clamp((t - 0.4) / 0.6));
        const q2 = easeOut(clamp((t - 0.9) / 0.6));
        st.vidSlot.style.opacity = q1;
        st.vidSlot.style.transform = `translateY(${lerp(24, 0, q1)}px)`;
        st.subSlot.style.opacity = q2;
      }
    },
  };

  // Wire documentary/player.js update(state, globalT, api, shot) -> render(state, localT, dur, shot, api)
  for (const name of ['orca-cinema', 'orca-casefile', 'orca-gps-map', 'orca-dossier', 'orca-tactics', 'orca-liver-xray', 'orca-ecosystem']) {
    const mod = window.DOC_GFX[name];
    if (mod && mod.render && !mod.update) {
      mod.update = (st, globalT, api, shot) => {
        const u = Math.max(0, globalT - shot.start);
        const dur = Math.max(0.01, shot.end - shot.start);
        mod.render(st, u, dur, shot, api);
      };
    }
  }
})();
