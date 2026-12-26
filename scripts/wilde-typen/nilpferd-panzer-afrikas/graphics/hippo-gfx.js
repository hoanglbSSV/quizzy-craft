/* Wilde Typen Long-form EP02: Das Nilpferd (Der Panzer Afrikas) — Custom 16:9 Documentary Graphics (1920×1080)
 * Pure deterministic functions of time t (compatible with documentary/player.js & virtual-clock).
 */
(() => {
  window.DOC_GFX = window.DOC_GFX || {};

  if (!document.getElementById('hippo-gfx-styles')) {
    const st = document.createElement('style');
    st.id = 'hippo-gfx-styles';
    st.textContent = `
      @font-face { font-family:'Anton'; font-weight:400; font-display:block; src:url(../fonts/kinetic-editorial/anton-latin.woff2) format('woff2'); }
      @font-face { font-family:'Plus Jakarta Sans'; font-weight:400 800; font-display:block; src:url(../fonts/kinetic-editorial/plus-jakarta-sans-latin.woff2) format('woff2'); }
      .hg-wrap { position:absolute; inset:0; overflow:hidden; pointer-events:none; font-family:'Plus Jakarta Sans','Inter',sans-serif; color:#f6f7f9; }
      .hg-wrap, .hg-wrap * { box-sizing:border-box; }
      .hg-tw { position:absolute; left:84px; top:68px; padding:12px 24px; background:rgba(7,12,18,0.86); border-left:5px solid #e8382c;
        font:700 24px/1.2 'JetBrains Mono',monospace; letter-spacing:.12em; text-transform:uppercase; color:#f5f7fb;
        box-shadow:0 12px 32px rgba(0,0,0,.55); backdrop-filter:blur(4px); }
      .hg-tw .cur { display:inline-block; width:12px; height:22px; background:#ffb627; vertical-align:-3px; margin-left:6px; }
      .hg-badge { position:absolute; right:84px; top:68px; padding:11px 20px; background:rgba(7,12,18,0.82); border:1.5px solid rgba(255,182,39,.55);
        border-radius:4px; font:700 19px/1 'JetBrains Mono',monospace; letter-spacing:.16em; text-transform:uppercase; color:#ffb627;
        box-shadow:0 8px 24px rgba(0,0,0,.45); }
      .hg-stats { position:absolute; left:84px; bottom:108px; display:flex; gap:24px; }
      .hg-stat { padding:18px 28px; background:rgba(7,12,18,0.88); border-top:4px solid #ffb627; border-radius:4px; min-width:250px;
        box-shadow:0 16px 40px rgba(0,0,0,.6); }
      .hg-stat.warn { border-top-color:#e8382c; }
      .hg-stat .val { font:400 60px/1 'Anton',sans-serif; letter-spacing:.02em; color:#fff; }
      .hg-stat.warn .val { color:#ff5447; }
      .hg-stat .lbl { margin-top:8px; font:700 18px/1.2 'JetBrains Mono',monospace; letter-spacing:.12em; text-transform:uppercase; color:#a4b8cc; }
      .hg-lower { position:absolute; left:84px; bottom:94px; padding:20px 32px; background:rgba(7,12,18,0.88); border-left:6px solid #ffb627;
        max-width:1040px; box-shadow:0 18px 46px rgba(0,0,0,.65); }
      .hg-lower .k { font:700 19px/1 'JetBrains Mono',monospace; letter-spacing:.18em; text-transform:uppercase; color:#ffb627; margin-bottom:8px; }
      .hg-lower .m { font:400 54px/1.05 'Anton',sans-serif; letter-spacing:.02em; text-transform:uppercase; color:#fff; }
      .hg-lower .s { margin-top:8px; font:600 25px/1.28 'Plus Jakarta Sans',sans-serif; color:#cedae6; }
      .hg-stamp { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); text-align:center; width:88%; }
      .hg-stamp .big { font:400 128px/0.96 'Anton',sans-serif; letter-spacing:.03em; text-transform:uppercase; color:#fff;
        text-shadow:0 10px 40px rgba(0,0,0,.9), 0 0 2px #000; }
      .hg-stamp .big.red { color:#ff4238; }
      .hg-stamp .big.gold { color:#ffd13b; }
      .hg-stamp .sub { margin-top:16px; font:700 28px/1.25 'JetBrains Mono',monospace; letter-spacing:.16em; text-transform:uppercase; color:#e2ecf6;
        background:rgba(7,12,18,0.86); padding:10px 26px; display:inline-block; border-radius:4px; border:1px solid rgba(255,255,255,0.16); }
      .hg-panel { position:absolute; background:rgba(8,14,22,0.90); border:1px solid rgba(255,182,39,0.28); border-radius:10px;
        box-shadow:0 24px 64px rgba(0,0,0,.7); }
      .hg-mono { font-family:'JetBrains Mono',monospace; }
      .hg-anton { font-family:'Anton',sans-serif; }
      .hg-grid { position:absolute; inset:0; background:
        radial-gradient(ellipse 80% 70% at 50% 42%, #132232 0%, #070e17 75%, #04080e 100%); }
      .hg-grid::after { content:''; position:absolute; inset:0; opacity:.22;
        background-image:linear-gradient(rgba(255,255,255,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.06) 1px,transparent 1px);
        background-size:64px 64px; }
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
   * 1. HIPPO-CINEMA: Documentary overlays + Title/Chapter Cards
   * ========================================================================= */
  window.DOC_GFX['hippo-cinema'] = {
    build(root, p, api) {
      p = p || {};
      const wrap = mk('div', 'hg-wrap', root);
      const st = { wrap, p };

      if (p.hudFrame) {
        const svg = api.svgEl('svg', { viewBox: '0 0 1920 1080' }, wrap);
        const col = 'rgba(255,255,255,0.22)';
        for (const d of [
          'M 54 104 V 54 H 104', 'M 1816 54 H 1866 V 104',
          'M 54 976 V 1026 H 104', 'M 1816 1026 H 1866 V 976',
        ]) api.svgEl('path', { d, fill: 'none', stroke: col, 'stroke-width': 2.5 }, svg);
      }

      if (p.badge) {
        st.badge = mk('div', 'hg-badge', wrap, p.badge);
        st.badge.style.opacity = '0';
      }

      if (p.typewriter) {
        st.tw = mk('div', 'hg-tw', wrap);
        st.twTxt = mk('span', '', st.tw);
        st.twCur = mk('span', 'cur', st.tw);
        st.tw.style.opacity = '0';
      }

      if (p.stats?.length) {
        st.statsWrap = mk('div', 'hg-stats', wrap);
        st.stats = p.stats.map((item) => {
          const card = mk('div', 'hg-stat' + (item.warn ? ' warn' : ''), st.statsWrap);
          mk('div', 'val', card, item.val);
          mk('div', 'lbl', card, item.lbl);
          card.style.opacity = '0';
          return { item, card };
        });
      }

      if (p.lower) {
        st.lower = mk('div', 'hg-lower', wrap);
        if (p.lower.color) st.lower.style.borderLeftColor = p.lower.color;
        if (p.lower.k) mk('div', 'k', st.lower, p.lower.k);
        mk('div', 'm', st.lower, p.lower.m);
        if (p.lower.s) mk('div', 's', st.lower, p.lower.s);
        st.lower.style.opacity = '0';
      }

      if (p.stamp) {
        st.stamp = mk('div', 'hg-stamp', wrap);
        const big = mk('div', 'big ' + (p.stamp.color || ''), st.stamp, p.stamp.text);
        if (p.stamp.size) big.style.fontSize = p.stamp.size + 'px';
        if (p.stamp.sub) mk('div', 'sub', st.stamp, p.stamp.sub);
        st.stamp.style.opacity = '0';
      }

      if (p.titleCard) {
        const tc = mk('div', '', wrap);
        tc.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 50%,rgba(6,10,16,0.48),rgba(4,7,12,0.90) 78%);';
        // Minimalist geometric jaw/tusks emblem
        const svg = api.svgEl('svg', { viewBox: '0 0 420 96', style: 'position:relative;width:420px;height:96px;margin-bottom:14px;' }, tc);
        api.svgEl('path', { d: 'M 120 76 L 154 22 L 170 76 Z', fill: '#ffb627' }, svg);
        api.svgEl('path', { d: 'M 300 76 L 266 22 L 250 76 Z', fill: '#ffb627' }, svg);
        api.svgEl('path', { d: 'M 86 78 L 334 78', stroke: '#ff4238', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
        st.tcKicker = mk('div', 'hg-mono', tc, p.titleCard.kicker || 'WILDE TYPEN · DOKUMENTATION');
        st.tcKicker.style.cssText = 'font-size:23px;font-weight:700;letter-spacing:.36em;color:#ffb627;text-transform:uppercase;margin-bottom:14px;opacity:0;';
        st.tcMain = mk('div', 'hg-anton', tc, p.titleCard.title || 'DER PANZER AFRIKAS');
        st.tcMain.style.cssText = 'font-size:150px;line-height:0.95;letter-spacing:.04em;color:#ffffff;text-shadow:0 12px 46px rgba(0,0,0,.92);opacity:0;';
        st.tcRule = mk('div', '', tc);
        st.tcRule.style.cssText = 'width:580px;height:5px;background:linear-gradient(90deg,#ff4238,#ffb627);margin:24px 0 22px;transform:scaleX(0);';
        st.tcSub = mk('div', '', tc, p.titleCard.sub || 'WARUM SELBST LÖWEN UND KROKODILE VOR DEM NILPFERD FLIEHEN');
        st.tcSub.style.cssText = 'font-size:27px;font-weight:700;letter-spacing:.12em;color:#dce6f0;text-transform:uppercase;opacity:0;';
      }

      if (p.chapterCard) {
        const cc = mk('div', '', wrap);
        cc.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 150px;background:linear-gradient(90deg,rgba(5,9,15,0.93) 0%,rgba(5,9,15,0.74) 60%,rgba(5,9,15,0.36) 100%);';
        st.ccNum = mk('div', 'hg-mono', cc, p.chapterCard.kicker);
        st.ccNum.style.cssText = 'font-size:25px;font-weight:700;letter-spacing:.30em;color:#ffb627;text-transform:uppercase;opacity:0;';
        st.ccRule = mk('div', '', cc);
        st.ccRule.style.cssText = 'width:260px;height:5px;background:#ff4238;margin:22px 0 26px;transform-origin:0 50%;transform:scaleX(0);';
        st.ccTitle = mk('div', 'hg-anton', cc, p.chapterCard.title);
        st.ccTitle.style.cssText = 'font-size:112px;line-height:1.0;letter-spacing:.02em;text-transform:uppercase;color:#fff;max-width:1460px;text-shadow:0 8px 34px rgba(0,0,0,.85);opacity:0;';
        st.ccSub = mk('div', '', cc, p.chapterCard.sub || '');
        st.ccSub.style.cssText = 'margin-top:22px;font-size:31px;font-weight:600;color:#c0d2e4;max-width:1180px;opacity:0;';
      }

      return st;
    },
    update(st, globalT, api, shot) {
      const p = st.p || {};
      const t = Math.max(0, globalT - (shot?.start ?? 0));
      const dur = Math.max(0.1, (shot?.end ?? 10) - (shot?.start ?? 0));
      const out = t > dur - 0.35 ? clamp((dur - t) / 0.35) : 1;

      if (st.badge) {
        const a = easeOut(clamp((t - 0.15) / 0.32)) * out;
        st.badge.style.opacity = String(a);
        st.badge.style.transform = `translateY(${lerp(-14, 0, easeOut(clamp((t - 0.15) / 0.32)))}px)`;
      }
      if (st.tw) {
        const at = p.typewriter.at ?? 0.25;
        const txt = p.typewriter.text || '';
        const cps = p.typewriter.cps ?? 28;
        const a = clamp((t - at) / 0.2) * out;
        st.tw.style.opacity = String(a);
        const n = Math.floor(Math.max(0, t - at) * cps);
        st.twTxt.textContent = txt.slice(0, Math.min(txt.length, n));
        st.twCur.style.opacity = (Math.floor(t * 2.6) % 2 === 0 && n <= txt.length + 14) ? '1' : '0';
      }
      if (st.stats) {
        for (const s of st.stats) {
          const at = s.item.at ?? 0.2;
          const k = easeOut(clamp((t - at) / 0.4));
          s.card.style.opacity = String(k * out);
          s.card.style.transform = `translateY(${lerp(28, 0, k)}px)`;
        }
      }
      if (st.lower) {
        const at = p.lower.at ?? 0.25;
        const until = p.lower.until ?? dur;
        const kIn = easeOut(clamp((t - at) / 0.42));
        const kOut = t > until - 0.35 ? clamp((until - t) / 0.35) : 1;
        st.lower.style.opacity = String(kIn * kOut * out);
        st.lower.style.transform = `translateX(${lerp(-36, 0, kIn)}px)`;
      }
      if (st.stamp) {
        const at = p.stamp.at ?? 0.15;
        const k = easeOut(clamp((t - at) / 0.26));
        st.stamp.style.opacity = String(k * out);
        st.stamp.style.transform = `translate(-50%,-50%) scale(${lerp(1.26, 1.0, k)})`;
      }
      if (st.tcMain) {
        const k1 = easeOut(clamp((t - 0.12) / 0.45));
        const k2 = easeOut(clamp((t - 0.32) / 0.55));
        const k3 = easeOut(clamp((t - 0.65) / 0.50));
        const k4 = easeOut(clamp((t - 0.90) / 0.50));
        st.tcKicker.style.opacity = String(k1 * out);
        st.tcMain.style.opacity = String(k2 * out);
        st.tcMain.style.transform = `scale(${lerp(0.94, 1.0, k2)})`;
        st.tcRule.style.transform = `scaleX(${k3})`;
        st.tcSub.style.opacity = String(k4 * out);
      }
      if (st.ccTitle) {
        const k1 = easeOut(clamp((t - 0.10) / 0.38));
        const k2 = easeOut(clamp((t - 0.25) / 0.45));
        const k3 = easeOut(clamp((t - 0.35) / 0.50));
        const k4 = easeOut(clamp((t - 0.62) / 0.50));
        st.ccNum.style.opacity = String(k1 * out);
        st.ccRule.style.transform = `scaleX(${k2})`;
        st.ccTitle.style.opacity = String(k3 * out);
        st.ccTitle.style.transform = `translateX(${lerp(-28, 0, k3)}px)`;
        st.ccSub.style.opacity = String(k4 * out);
      }
    },
  };

  /* =========================================================================
   * 2. HIPPO-EVIDENCE: Crisp 16:9 Documentary Field Frame
   *    Uses deterministic shot.bg (pre-framed 1180×664 at x=84,y=174 inside 1920×1080)
   *    so player.js awaits exact video seek on every Puppeteer render frame!
   * ========================================================================= */
  window.DOC_GFX['hippo-evidence'] = {
    build(root, p) {
      p = p || {};
      const wrap = mk('div', 'hg-wrap', root);

      // Frame border only — interior stays transparent so deterministic shot.bg video shines through crisply
      const frame = mk('div', '', wrap);
      frame.style.cssText = 'position:absolute;left:84px;top:174px;width:1180px;height:664px;border:2.5px solid rgba(255,182,39,0.72);border-radius:6px;box-shadow:0 24px 64px rgba(0,0,0,0.65);pointer-events:none;';

      // Top bar over evidence screen
      const topBar = mk('div', 'hg-mono', wrap, p.kicker || 'FELDAUFNAHME · VERHALTENSBEWEIS');
      topBar.style.cssText = 'position:absolute;left:84px;top:98px;font-size:21px;font-weight:700;letter-spacing:.22em;color:#ffb627;text-transform:uppercase;display:flex;align-items:center;gap:14px;';

      const recDot = mk('span', '', topBar);
      recDot.style.cssText = 'width:12px;height:12px;border-radius:50%;background:#ff4238;display:inline-block;order:-1;box-shadow:0 0 12px #ff4238;';

      // Right info dossier column (x=1304..1836)
      const info = mk('div', 'hg-panel', wrap);
      info.style.cssText = 'left:1304px;top:174px;width:532px;height:664px;padding:38px 34px;display:flex;flex-direction:column;justify-content:space-between;';

      const head = mk('div', '', info);
      mk('div', 'hg-mono', head, p.tag || 'BEOBACHTUNG').style.cssText = 'font-size:18px;font-weight:700;letter-spacing:.2em;color:#ff5447;margin-bottom:14px;';
      mk('div', 'hg-anton', head, p.title || '').style.cssText = 'font-size:56px;line-height:1.02;letter-spacing:.02em;color:#ffffff;text-transform:uppercase;';
      mk('div', '', head).style.cssText = 'width:110px;height:4px;background:#ffb627;margin:22px 0;';
      mk('div', '', head, p.desc || '').style.cssText = 'font-size:25px;font-weight:500;line-height:1.42;color:#d2dfec;';

      const bulletsWrap = mk('div', '', info);
      bulletsWrap.style.cssText = 'display:flex;flex-direction:column;gap:14px;';
      const bullets = (p.bullets || []).map((b) => {
        const row = mk('div', '', bulletsWrap);
        row.style.cssText = 'padding:14px 18px;background:rgba(255,255,255,0.05);border-left:4px solid #ffb627;border-radius:4px;opacity:0;';
        mk('div', 'hg-mono', row, b.k).style.cssText = 'font-size:15px;font-weight:700;letter-spacing:.14em;color:#ffb627;text-transform:uppercase;';
        mk('div', '', row, b.v).style.cssText = 'font-size:22px;font-weight:700;color:#fff;margin-top:4px;';
        return row;
      });

      const foot = mk('div', 'hg-mono', wrap, p.note || 'DOKUMENTIERTE NATURAUFNAHME · OHNE ORIGINALTON');
      foot.style.cssText = 'position:absolute;left:84px;bottom:92px;font-size:18px;font-weight:600;letter-spacing:.12em;color:#8fa6bc;text-transform:uppercase;';

      return { frame, info, bullets };
    },
    update(st, globalT, api, shot) {
      const t = Math.max(0, globalT - (shot?.start ?? 0));
      const dur = Math.max(0.1, (shot?.end ?? 10) - (shot?.start ?? 0));
      const out = t > dur - 0.3 ? clamp((dur - t) / 0.3) : 1;
      const k = easeOut(clamp(t / 0.45));
      st.frame.style.opacity = String(k * out);
      st.info.style.opacity = String(easeOut(clamp((t - 0.15) / 0.45)) * out);
      st.bullets.forEach((b, i) => {
        const kb = easeOut(clamp((t - (0.45 + i * 0.45)) / 0.38));
        b.style.opacity = String(kb * out);
        b.style.transform = `translateX(${lerp(20, 0, kb)}px)`;
      });
    },
  };

  /* =========================================================================
   * 3. HIPPO-COMPARE: Animated Data Charts (Deaths, Weight/Skin, Speed, Bite Force)
   * ========================================================================= */
  window.DOC_GFX['hippo-compare'] = {
    build(root, p) {
      p = p || {};
      const wrap = mk('div', 'hg-wrap', root);
      mk('div', 'hg-grid', wrap);

      const header = mk('div', '', wrap);
      header.style.cssText = 'position:absolute;left:96px;top:76px;right:96px;';
      mk('div', 'hg-mono', header, p.kicker || 'FAKTENCHECK · AFRIKA').style.cssText = 'font-size:21px;font-weight:700;letter-spacing:.26em;color:#ffb627;text-transform:uppercase;margin-bottom:10px;';
      mk('div', 'hg-anton', header, p.title || '').style.cssText = 'font-size:74px;line-height:1;letter-spacing:.02em;color:#fff;text-transform:uppercase;';
      if (p.sub) mk('div', '', header, p.sub).style.cssText = 'margin-top:12px;font-size:26px;font-weight:600;color:#a8bdd2;';

      const mode = p.mode || 'deaths';
      const st = { mode, bars: [] };

      if (mode === 'deaths' || mode === 'bite') {
        const items = mode === 'deaths' ? [
          { name: 'NILPFERD', val: 500, label: '~500 / JAHR', color: '#ff4238', sub: 'Tödlichstes Großsäugetier Afrikas', max: 540 },
          { name: 'LÖWE', val: 200, label: '~200 / JAHR', color: '#ffb627', sub: 'Durchschnittliche Schätzung Afrika', max: 540 },
          { name: 'HYÄNE & LEOPARD', val: 45, label: '< 50 / JAHR', color: '#587896', sub: 'Deutlich seltener tödlich', max: 540 },
          { name: 'WEISSER HAI', val: 10, label: '~5–10 / JAHR', color: '#3b97c9', sub: 'Weltweit pro Jahr', max: 540 },
        ] : [
          { name: 'NILPFERD', val: 8100, label: '~8.100 NEWTON', color: '#ff4238', sub: '150° Kieferöffnung · 50 cm Eckzähne', max: 8600 },
          { name: 'LÖWE (AUSGEWACHSEN)', val: 2900, label: '~2.900 NEWTON', color: '#ffb627', sub: 'Fast dreimal schwächer als das Nilpferd', max: 8600 },
          { name: 'MENSCH', val: 720, label: '~720 NEWTON', color: '#5b7692', sub: 'Zum Vergleich: rund elffach schwächer', max: 8600 },
        ];

        const box = mk('div', 'hg-panel', wrap);
        box.style.cssText = 'left:96px;top:276px;right:96px;bottom:108px;padding:48px 56px;display:flex;flex-direction:column;justify-content:space-around;';
        for (const it of items) {
          const row = mk('div', '', box);
          const top = mk('div', '', row);
          top.style.cssText = 'display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;';
          const left = mk('div', '', top);
          mk('span', 'hg-anton', left, it.name).style.cssText = 'font-size:40px;letter-spacing:.03em;color:#fff;margin-right:18px;';
          mk('span', '', left, it.sub).style.cssText = 'font-size:21px;font-weight:600;color:#93aac0;';
          const num = mk('div', 'hg-anton', top, it.label);
          num.style.cssText = `font-size:46px;color:${it.color};opacity:0;`;

          const track = mk('div', '', row);
          track.style.cssText = 'width:100%;height:34px;background:rgba(255,255,255,0.08);border-radius:6px;overflow:hidden;';
          const fill = mk('div', '', track);
          fill.style.cssText = `height:100%;width:0%;background:linear-gradient(90deg,${it.color}bb,${it.color});border-radius:6px;box-shadow:0 0 24px ${it.color}55;`;
          st.bars.push({ fill, num, pct: (it.val / it.max) * 100 });
        }
      } else if (mode === 'mass') {
        const cards = [
          { k: 'GEWICHT (BULLE)', big: '1,5 – 3,0 T', sub: 'Locker so schwer wie 1 bis 2 moderne VW Golf — fast reine Muskelmasse & dichte Knochen.', col: '#ffb627' },
          { k: 'HAUTPANZER', big: 'BIS 5 CM', sub: 'Lederartige Schutzschicht — dicker als das Profil eines schweren Lkw-Reifens.', col: '#ff4238' },
          { k: 'SPRINT AN LAND', big: '30 KM/H', sub: 'Schneller als ein normaler Mensch sprinten kann — und erstaunlich wendig.', col: '#40c9ff' },
        ];
        const row = mk('div', '', wrap);
        row.style.cssText = 'position:absolute;left:96px;right:96px;top:292px;bottom:118px;display:grid;grid-template-columns:repeat(3,1fr);gap:34px;';
        st.cards = cards.map((c) => {
          const el = mk('div', 'hg-panel', row);
          el.style.cssText = `position:relative;padding:44px 36px;border-top:6px solid ${c.col};display:flex;flex-direction:column;justify-content:space-between;opacity:0;`;
          mk('div', 'hg-mono', el, c.k).style.cssText = `font-size:20px;font-weight:700;letter-spacing:.18em;color:${c.col};`;
          mk('div', 'hg-anton', el, c.big).style.cssText = 'font-size:94px;line-height:1;color:#fff;margin:20px 0;';
          mk('div', '', el, c.sub).style.cssText = 'font-size:25px;font-weight:600;line-height:1.4;color:#cbd8e6;';
          return el;
        });
      }

      if (p.foot) {
        const ft = mk('div', 'hg-mono', wrap, p.foot);
        ft.style.cssText = 'position:absolute;left:96px;bottom:52px;font-size:17px;color:#7f96ad;letter-spacing:.1em;';
      }
      return st;
    },
    update(st, globalT, api, shot) {
      const t = Math.max(0, globalT - (shot?.start ?? 0));
      const dur = Math.max(0.1, (shot?.end ?? 10) - (shot?.start ?? 0));
      const out = t > dur - 0.3 ? clamp((dur - t) / 0.3) : 1;
      if (st.bars?.length) {
        st.bars.forEach((b, i) => {
          const k = easeOut(clamp((t - (0.35 + i * 0.45)) / 0.9));
          b.fill.style.width = `${(b.pct * k).toFixed(2)}%`;
          b.num.style.opacity = String(easeOut(clamp((t - (0.75 + i * 0.45)) / 0.4)) * out);
        });
      }
      if (st.cards?.length) {
        st.cards.forEach((el, i) => {
          const k = easeOut(clamp((t - (0.25 + i * 0.65)) / 0.5));
          el.style.opacity = String(k * out);
          el.style.transform = `translateY(${lerp(36, 0, k)}px)`;
        });
      }
    },
  };

  /* =========================================================================
   * 4. HIPPO-ANATOMY: Underwater Punting, Hipposudorsäure Chemistry, 150° Jaw X-Ray
   * ========================================================================= */
  window.DOC_GFX['hippo-anatomy'] = {
    build(root, p, api, shot) {
      p = p || {};
      const wrap = mk('div', 'hg-wrap', root);
      mk('div', 'hg-grid', wrap);
      const mode = p.mode || 'punting';
      const st = { mode };

      const header = mk('div', '', wrap);
      header.style.cssText = 'position:absolute;left:96px;top:68px;right:96px;';
      mk('div', 'hg-mono', header, p.kicker || 'BIOLOGIE & BIOMECHANIK').style.cssText = 'font-size:21px;font-weight:700;letter-spacing:.26em;color:#ffb627;text-transform:uppercase;margin-bottom:8px;';
      mk('div', 'hg-anton', header, p.title || '').style.cssText = 'font-size:70px;line-height:1;color:#fff;text-transform:uppercase;';

      if (mode === 'punting') {
        const stage = mk('div', 'hg-panel', wrap);
        stage.style.cssText = 'left:96px;top:220px;right:96px;bottom:104px;overflow:hidden;background:linear-gradient(180deg,#12293e 0%,#0b2033 24%,#061826 68%,#1f1811 86%,#14100b 100%);';
        const svg = api.svgEl('svg', { viewBox: '0 0 1728 756', style: 'width:100%;height:100%;' }, stage);
        // Water surface line
        api.svgEl('path', { d: 'M 0 185 Q 216 170 432 185 T 864 185 T 1296 185 T 1728 185', fill: 'none', stroke: '#4fd2ff', 'stroke-width': 3.5, opacity: 0.75 }, svg);
        api.svgEl('text', { x: 42, y: 162, fill: '#7ce0ff', 'font-family': 'JetBrains Mono', 'font-size': 20, 'font-weight': 700, 'letter-spacing': 3 }, svg).textContent = 'WASSEROBERFLÄCHE · 0 M';
        // Riverbed
        api.svgEl('path', { d: 'M 0 620 Q 420 605 864 624 T 1728 616 L 1728 756 L 0 756 Z', fill: '#2a2118', stroke: '#735a40', 'stroke-width': 2 }, svg);
        api.svgEl('text', { x: 42, y: 690, fill: '#d6b692', 'font-family': 'JetBrains Mono', 'font-size': 20, 'font-weight': 700, 'letter-spacing': 3 }, svg).textContent = 'FLUSSBODEN · ABSTOSSEN & JOGGEN ("PUNTING")';
        // Hop trajectory arc (dashed)
        st.arc = api.svgEl('path', { d: 'M 220 550 Q 430 390 640 550 Q 850 390 1060 550 Q 1270 390 1480 550', fill: 'none', stroke: '#ffb627', 'stroke-width': 4, 'stroke-dasharray': '12 10', opacity: 0.85 }, svg);
        // Stylized dense-bone hippo silhouette moving along hops
        st.hippo = api.svgEl('g', {}, svg);
        api.svgEl('ellipse', { cx: 0, cy: 0, rx: 108, ry: 58, fill: '#35495c', stroke: '#ffb627', 'stroke-width': 3 }, st.hippo);
        api.svgEl('ellipse', { cx: 102, cy: -10, rx: 52, ry: 38, fill: '#3e556b', stroke: '#ffb627', 'stroke-width': 3 }, st.hippo);
        api.svgEl('circle', { cx: 118, cy: -22, r: 5, fill: '#fff' }, st.hippo);
        // Legs
        api.svgEl('rect', { x: -72, y: 38, width: 26, height: 42, rx: 10, fill: '#2c3d4d' }, st.hippo);
        api.svgEl('rect', { x: 38, y: 38, width: 26, height: 42, rx: 10, fill: '#2c3d4d' }, st.hippo);
        // Gravity arrow
        api.svgEl('path', { d: 'M 0 -92 L 0 -64 M -12 -74 L 0 -62 L 12 -74', fill: 'none', stroke: '#ff4238', 'stroke-width': 4, 'stroke-linecap': 'round' }, st.hippo);
        api.svgEl('text', { x: 0, y: -104, 'text-anchor': 'middle', fill: '#ff6961', 'font-family': 'JetBrains Mono', 'font-size': 18, 'font-weight': 700 }, st.hippo).textContent = 'HOHE KNOCHENDICHTE ↓';

        // Callout card top-right inside panel
        const badge = mk('div', '', stage);
        badge.style.cssText = 'position:absolute;right:40px;top:36px;padding:20px 28px;background:rgba(5,12,20,0.86);border-left:5px solid #ffb627;border-radius:6px;';
        mk('div', 'hg-mono', badge, 'LUFT ANHALTEN').style.cssText = 'font-size:16px;font-weight:700;color:#ffb627;letter-spacing:.18em;';
        mk('div', 'hg-anton', badge, 'BIS ZU 5 MINUTEN').style.cssText = 'font-size:46px;color:#fff;margin-top:4px;';
        mk('div', '', badge, 'Nasenlöcher & Ohren schließen automatisch').style.cssText = 'font-size:20px;color:#b8cde0;margin-top:4px;';
      } else if (mode === 'bloodsweat') {
        // Left: real close-up photo of pink hippo skin; Right: 3-stage chemistry card
        const left = mk('div', 'hg-panel', wrap);
        left.style.cssText = 'left:96px;top:228px;width:780px;height:730px;overflow:hidden;border:2px solid rgba(255,90,90,0.45);';
        if (shot.media?.skin?.url) {
          const img = mk('img', '', left);
          img.src = shot.media.skin.url;
          img.style.cssText = 'width:100%;height:100%;object-fit:cover;';
          st.photo = img;
        }
        const tag = mk('div', 'hg-mono', left, 'KEIN BLUT · SONDERN HAUTSEKRET');
        tag.style.cssText = 'position:absolute;left:24px;bottom:24px;padding:10px 18px;background:rgba(8,12,18,0.88);border-left:4px solid #ff4238;font-size:18px;font-weight:700;color:#fff;letter-spacing:.14em;';

        const right = mk('div', 'hg-panel', wrap);
        right.style.cssText = 'left:912px;top:228px;right:96px;height:730px;padding:42px 44px;display:flex;flex-direction:column;justify-content:space-between;';
        const chemHead = mk('div', '', right);
        mk('div', 'hg-mono', chemHead, 'ENTDECKT 2004 · JAPANISCHE CHEMIKER').style.cssText = 'font-size:18px;font-weight:700;letter-spacing:.18em;color:#ffb627;';
        mk('div', 'hg-anton', chemHead, 'HIPPOSUDORSÄURE').style.cssText = 'font-size:66px;color:#ff5c54;margin-top:6px;';

        // Color oxidation progress bar: Farblos -> Knallrot -> Bräunlich
        const oxWrap = mk('div', '', right);
        mk('div', 'hg-mono', oxWrap, 'FARBWANDEL AN DER LUFT (WENIGE MINUTEN)').style.cssText = 'font-size:16px;font-weight:700;color:#9eb5ca;letter-spacing:.14em;margin-bottom:12px;';
        const oxBar = mk('div', '', oxWrap);
        oxBar.style.cssText = 'height:40px;border-radius:8px;background:linear-gradient(90deg,#dce8f0 0%,#ff3b30 50%,#7a3a26 100%);position:relative;border:1px solid rgba(255,255,255,0.22);';
        st.oxDot = mk('div', '', oxBar);
        st.oxDot.style.cssText = 'position:absolute;top:-6px;width:16px;height:52px;background:#fff;border:3px solid #000;border-radius:4px;left:0%;';
        const oxLbl = mk('div', 'hg-mono', oxWrap);
        oxLbl.style.cssText = 'display:flex;justify-content:space-between;margin-top:8px;font-size:16px;color:#c9d8e6;font-weight:700;';
        oxLbl.innerHTML = '<span>FARBLOS</span><span>KNALLROT</span><span>BRÄUNLICH</span>';

        // 2 chemical shields
        const shields = mk('div', '', right);
        shields.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:22px;';
        st.shields = [
          { k: '1. UV-SCHUTZ', m: 'SONNENCREME', s: 'Blockiert aggressive afrikanische UV-Strahlung', col: '#ffb627' },
          { k: '2. ANTIBIOTIKUM', m: 'KEIM-KILLER', s: 'Schützt offene Wunden im trüben Flusswasser', col: '#3ad195' },
        ].map((sh) => {
          const card = mk('div', '', shields);
          card.style.cssText = `padding:24px;background:rgba(255,255,255,0.05);border-top:5px solid ${sh.col};border-radius:6px;opacity:0;`;
          mk('div', 'hg-mono', card, sh.k).style.cssText = `font-size:16px;font-weight:700;color:${sh.col};letter-spacing:.14em;`;
          mk('div', 'hg-anton', card, sh.m).style.cssText = 'font-size:40px;color:#fff;margin:8px 0;';
          mk('div', '', card, sh.s).style.cssText = 'font-size:21px;color:#cad7e4;line-height:1.35;';
          return card;
        });
      } else if (mode === 'jaw') {
        // Real Hippo Skull + 150° animated protractor + 50 cm ivory tusk measurement
        const left = mk('div', 'hg-panel', wrap);
        left.style.cssText = 'left:96px;top:220px;width:1020px;height:744px;overflow:hidden;background:#05080d;border:2px solid rgba(255,182,39,0.45);';
        if (shot.media?.skull?.url) {
          const img = mk('img', '', left);
          img.src = shot.media.skull.url;
          img.style.cssText = 'width:100%;height:100%;object-fit:cover;filter:contrast(1.12);';
          st.photo = img;
        }
        const svg = api.svgEl('svg', { viewBox: '0 0 1020 744', style: 'position:absolute;inset:0;width:100%;height:100%;' }, left);
        // Protractor arc from hinge (290, 410)
        st.jawArc = api.svgEl('path', { d: 'M 290 410 L 580 180 A 370 370 0 0 1 595 620 Z', fill: 'rgba(255,66,56,0.20)', stroke: '#ff4238', 'stroke-width': 3.5, 'stroke-dasharray': '10 6' }, svg);
        api.svgEl('circle', { cx: 290, cy: 410, r: 9, fill: '#ffb627', stroke: '#000', 'stroke-width': 3 }, svg);
        st.degTxt = api.svgEl('text', { x: 430, y: 422, fill: '#ffd13b', 'font-family': 'Anton', 'font-size': 78, stroke: '#000', 'stroke-width': 4, 'paint-order': 'stroke' }, svg);
        st.degTxt.textContent = '150°';

        const right = mk('div', 'hg-panel', wrap);
        right.style.cssText = 'left:1152px;top:220px;right:96px;height:744px;padding:42px 38px;display:flex;flex-direction:column;justify-content:space-between;';
        const specs = [
          { k: 'KIEFERÖFFNUNG', v: '150 GRAD', s: 'Fast dreimal so weit wie ein menschlicher Kiefer (~50°)', c: '#ff4238' },
          { k: 'UNTERE ECKZÄHNE', v: 'BIS 50 CM', s: 'Massives Elfenbein — wachsen lebenslang nach & schleifen sich selbst scharf', c: '#ffb627' },
          { k: 'ZWECK DER DOLCHE', v: 'REINE WAFFE', s: 'Zum Grasfressen völlig unnötig — ausschließlich für Revierkämpfe', c: '#4fd2ff' },
        ];
        st.specs = specs.map((sp) => {
          const c = mk('div', '', right);
          c.style.cssText = `padding:24px 26px;background:rgba(255,255,255,0.045);border-left:5px solid ${sp.c};border-radius:6px;opacity:0;`;
          mk('div', 'hg-mono', c, sp.k).style.cssText = `font-size:17px;font-weight:700;color:${sp.c};letter-spacing:.16em;`;
          mk('div', 'hg-anton', c, sp.v).style.cssText = 'font-size:58px;color:#fff;line-height:1.02;margin:6px 0;';
          mk('div', '', c, sp.s).style.cssText = 'font-size:22px;font-weight:600;color:#cad8e6;line-height:1.35;';
          return c;
        });
      }
      return st;
    },
    update(st, globalT, api, shot) {
      const t = Math.max(0, globalT - (shot?.start ?? 0));
      const dur = Math.max(0.1, (shot?.end ?? 10) - (shot?.start ?? 0));
      const out = t > dur - 0.3 ? clamp((dur - t) / 0.3) : 1;
      if (st.mode === 'punting' && st.hippo) {
        const prog = (t / Math.max(4, dur)) % 1;
        const x = lerp(210, 1490, prog);
        const hop = Math.abs(Math.sin(prog * Math.PI * 3));
        const y = 535 - hop * 135;
        st.hippo.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(-hop * 8).toFixed(1)})`);
      }
      if (st.mode === 'bloodsweat') {
        if (st.photo) st.photo.style.transform = `scale(${lerp(1.02, 1.12, clamp(t / dur)).toFixed(4)})`;
        if (st.oxDot) st.oxDot.style.left = `${(easeInOut(clamp((t - 0.5) / (dur * 0.65))) * 94).toFixed(1)}%`;
        st.shields?.forEach((s, i) => {
          const k = easeOut(clamp((t - (1.2 + i * 1.1)) / 0.5));
          s.style.opacity = String(k * out);
          s.style.transform = `translateY(${lerp(24, 0, k)}px)`;
        });
      }
      if (st.mode === 'jaw') {
        if (st.photo) st.photo.style.transform = `scale(${lerp(1.0, 1.09, clamp(t / dur)).toFixed(4)})`;
        const deg = Math.round(lerp(20, 150, easeOut(clamp((t - 0.3) / 1.8))));
        if (st.degTxt) st.degTxt.textContent = `${deg}°`;
        if (st.jawArc) st.jawArc.style.opacity = String(easeOut(clamp((t - 0.2) / 0.9)) * out);
        st.specs?.forEach((s, i) => {
          const k = easeOut(clamp((t - (0.4 + i * 0.9)) / 0.5));
          s.style.opacity = String(k * out);
          s.style.transform = `translateX(${lerp(24, 0, k)}px)`;
        });
      }
    },
  };

  /* =========================================================================
   * 5. HIPPO-COLOMBIA: Escobar Timeline & Exponential Growth Chart (4 -> 160+)
   * ========================================================================= */
  window.DOC_GFX['hippo-colombia'] = {
    build(root, p, api) {
      p = p || {};
      const wrap = mk('div', 'hg-wrap', root);
      mk('div', 'hg-grid', wrap);

      const header = mk('div', '', wrap);
      header.style.cssText = 'position:absolute;left:96px;top:68px;right:96px;';
      mk('div', 'hg-mono', header, p.kicker || 'SÜDAMERIKA · RÍO MAGDALENA').style.cssText = 'font-size:21px;font-weight:700;letter-spacing:.26em;color:#ffb627;text-transform:uppercase;margin-bottom:8px;';
      mk('div', 'hg-anton', header, p.title || 'VON 4 AUF ÜBER 160 WILDE NILPFERDE').style.cssText = 'font-size:70px;line-height:1;color:#fff;text-transform:uppercase;';

      const panel = mk('div', 'hg-panel', wrap);
      panel.style.cssText = 'left:96px;top:220px;right:96px;bottom:100px;padding:36px 48px;';
      const svg = api.svgEl('svg', { viewBox: '0 0 1632 660', style: 'width:100%;height:100%;' }, panel);

      // Axes & grid
      for (let i = 0; i <= 4; i++) {
        const y = 550 - i * 115;
        api.svgEl('line', { x1: 110, y1: y, x2: 1520, y2: y, stroke: 'rgba(255,255,255,0.12)', 'stroke-width': 1.5 }, svg);
        const lbl = api.svgEl('text', { x: 92, y: y + 7, 'text-anchor': 'end', fill: '#8fa6bd', 'font-family': 'JetBrains Mono', 'font-size': 20, 'font-weight': 700 }, svg);
        lbl.textContent = String(i * 45);
      }

      const pts = [
        { yr: '1980er', v: 4, x: 180, y: 540, note: '4 Tiere importiert' },
        { yr: '1993', v: 4, x: 460, y: 540, note: 'Zurückgelassen' },
        { yr: '2007', v: 16, x: 760, y: 509, note: 'Erste Ausbreitung' },
        { yr: '2016', v: 55, x: 1060, y: 409, note: 'Río Magdalena' },
        { yr: '2020', v: 98, x: 1290, y: 299, note: 'Doppeltes Tempo' },
        { yr: 'HEUTE', v: 165, x: 1480, y: 128, note: '160+ wilde Tiere' },
      ];

      const dLine = pts.map((pt, i) => `${i ? 'L' : 'M'} ${pt.x} ${pt.y}`).join(' ');
      const dArea = `${dLine} L ${pts.at(-1).x} 550 L ${pts[0].x} 550 Z`;
      const defs = api.svgEl('defs', {}, svg);
      const grad = api.svgEl('linearGradient', { id: 'colArea', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
      api.svgEl('stop', { offset: '0%', 'stop-color': '#ff4238', 'stop-opacity': '0.45' }, grad);
      api.svgEl('stop', { offset: '100%', 'stop-color': '#ff4238', 'stop-opacity': '0.02' }, grad);

      const area = api.svgEl('path', { d: dArea, fill: 'url(#colArea)', opacity: 0 }, svg);
      const path = api.svgEl('path', { d: dLine, fill: 'none', stroke: '#ff4238', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      const totalLen = 1850;
      path.setAttribute('stroke-dasharray', String(totalLen));
      path.setAttribute('stroke-dashoffset', String(totalLen));

      const dots = pts.map((pt, idx) => {
        const g = api.svgEl('g', { opacity: 0 }, svg);
        api.svgEl('circle', { cx: pt.x, cy: pt.y, r: 12, fill: '#ffb627', stroke: '#070e17', 'stroke-width': 4 }, g);
        const yTxt = api.svgEl('text', { x: pt.x, y: 608, 'text-anchor': 'middle', fill: '#d6e3f0', 'font-family': 'JetBrains Mono', 'font-size': 21, 'font-weight': 700 }, g);
        yTxt.textContent = pt.yr;
        const vTxt = api.svgEl('text', { x: pt.x, y: pt.y - 24, 'text-anchor': 'middle', fill: pt.yr === 'HEUTE' ? '#ff5447' : '#ffffff', 'font-family': 'Anton', 'font-size': pt.yr === 'HEUTE' ? 54 : 34 }, g);
        vTxt.textContent = pt.yr === 'HEUTE' ? '160+' : String(pt.v);
        const noteY = idx <= 1 ? pt.y - 66 : (pt.yr === 'HEUTE' ? pt.y + 44 : pt.y + 40);
        const nTxt = api.svgEl('text', { x: pt.yr === 'HEUTE' ? pt.x - 16 : pt.x, y: noteY, 'text-anchor': 'middle', fill: '#a9bfd4', 'font-family': 'Plus Jakarta Sans', 'font-size': 19, 'font-weight': 600 }, g);
        nTxt.textContent = pt.note;
        return g;
      });

      const factors = mk('div', '', panel);
      factors.style.cssText = 'position:absolute;left:156px;top:64px;padding:22px 28px;background:rgba(6,13,22,0.92);border-left:5px solid #ffb627;border-radius:6px;opacity:0;';
      mk('div', 'hg-mono', factors, 'PERFEKTES PARADIES IN KOLUMBIEN').style.cssText = 'font-size:17px;font-weight:700;color:#ffb627;letter-spacing:.16em;margin-bottom:8px;';
      mk('div', '', factors, '• Keine brutale Dürre · Ganzjährig Nahrung<br>• Kein einziges ebenbürtiges Raubtier<br>• Fast doppelte Vermehrungsrate wie in Afrika').style.cssText = 'font-size:22px;font-weight:600;line-height:1.48;color:#dde7f2;';

      return { path, area, dots, factors, totalLen };
    },
    update(st, globalT, api, shot) {
      const t = Math.max(0, globalT - (shot?.start ?? 0));
      const dur = Math.max(0.1, (shot?.end ?? 10) - (shot?.start ?? 0));
      const pLine = easeInOut(clamp((t - 0.3) / Math.min(4.8, dur * 0.55)));
      st.path.setAttribute('stroke-dashoffset', String(st.totalLen * (1 - pLine)));
      st.area.setAttribute('opacity', String(pLine * 0.9));
      st.dots.forEach((d, i) => {
        const at = 0.35 + (i / (st.dots.length - 1)) * Math.min(4.6, dur * 0.52);
        d.setAttribute('opacity', String(easeOut(clamp((t - at) / 0.35))));
      });
      st.factors.style.opacity = String(easeOut(clamp((t - 1.6) / 0.6)));
    },
  };

  /* =========================================================================
   * 6. HIPPO-ENDSCREEN: Clean Bridge to EP01 (Port & Starboard)
   * ========================================================================= */
  window.DOC_GFX['hippo-endscreen'] = {
    build(root, p, api, shot) {
      p = p || {};
      const wrap = mk('div', 'hg-wrap', root);
      const scrim = mk('div', '', wrap);
      scrim.style.cssText = 'position:absolute;inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(4,12,22,0.42),rgba(3,7,14,0.92) 80%);';

      const top = mk('div', '', wrap);
      top.style.cssText = 'position:absolute;left:96px;right:96px;top:76px;text-align:center;';
      mk('div', 'hg-mono', top, 'WILDE TYPEN · NÄCHSTE DOKUMENTATION').style.cssText = 'font-size:22px;font-weight:700;letter-spacing:.32em;color:#ffb627;margin-bottom:10px;';
      mk('div', 'hg-anton', top, 'PORT & STARBOARD: DIE ORCAS, DIE WEISSE HAIE VERTREIBEN').style.cssText = 'font-size:66px;line-height:1.02;color:#fff;text-shadow:0 8px 32px rgba(0,0,0,.85);';

      // Left YouTube End Screen Video Slot (safe for YouTube Studio overlay element)
      const leftSlot = mk('div', 'hg-panel', wrap);
      leftSlot.style.cssText = 'left:120px;top:290px;width:720px;height:405px;border:3px solid rgba(255,182,39,0.72);overflow:hidden;display:flex;align-items:center;justify-content:center;background:rgba(5,12,22,0.75);';
      if (shot.media?.orca?.url) {
        const img = mk('img', '', leftSlot);
        img.src = shot.media.orca.url;
        img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.42;';
      }
      const lTxt = mk('div', '', leftSlot);
      lTxt.style.cssText = 'position:relative;text-align:center;padding:24px;';
      mk('div', 'hg-mono', lTxt, '▶ HIER KLICKEN').style.cssText = 'font-size:22px;font-weight:700;color:#ffb627;letter-spacing:.24em;margin-bottom:10px;';
      mk('div', 'hg-anton', lTxt, '2 ORCAS VS. WEISSE HAIE').style.cssText = 'font-size:48px;color:#fff;';

      // Right Subscribe / Channel CTA Slot
      const rightSlot = mk('div', 'hg-panel', wrap);
      rightSlot.style.cssText = 'right:120px;top:290px;width:540px;height:405px;border:2px solid rgba(255,255,255,0.22);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px;text-align:center;background:rgba(5,12,22,0.82);';
      mk('div', 'hg-anton', rightSlot, 'WILDE TYPEN').style.cssText = 'font-size:60px;color:#ffb627;letter-spacing:.05em;';
      mk('div', '', rightSlot, 'Echte Natur · Überraschende Fakten').style.cssText = 'font-size:24px;font-weight:600;color:#c9d8e6;margin-top:12px;';
      mk('div', 'hg-mono', rightSlot, 'ABONNIEREN FÜR MEHR').style.cssText = 'margin-top:26px;padding:12px 24px;background:#e62e24;color:#fff;font-size:19px;font-weight:700;letter-spacing:.18em;border-radius:6px;';

      return { top, leftSlot, rightSlot };
    },
    update(st, globalT, api, shot) {
      const t = Math.max(0, globalT - (shot?.start ?? 0));
      const k = easeOut(clamp(t / 0.6));
      st.top.style.opacity = String(k);
      st.leftSlot.style.opacity = String(easeOut(clamp((t - 0.25) / 0.55)));
      st.rightSlot.style.opacity = String(easeOut(clamp((t - 0.45) / 0.55)));
    },
  };
})();
