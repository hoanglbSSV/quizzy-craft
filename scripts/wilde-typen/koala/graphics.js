(() => {
  const base = window.DOC_GFX['wt-stickers'];
  const KEYWORDS = new Set(['aussterben', 'giftig', '20', 'stunden', 'glatt', 'verhungert', 'kot', 'starterpaket']);
  const normalize = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  const style = document.createElement('style');
  style.textContent = `
    .portrait #caps {
      inset: auto 165px 500px 65px;
      text-align: center;
    }
    .portrait #caps > span {
      padding: 14px 28px 17px;
      border-radius: 18px;
      background: rgba(12, 10, 8, .86);
      border: 2px solid rgba(255, 248, 236, .16);
      box-shadow: 0 12px 36px rgba(0, 0, 0, .55);
      font: 800 58px/1.18 'Plus Jakarta Sans', sans-serif;
      letter-spacing: .01em;
      word-spacing: .14em;
      color: #fff8ec;
    }
    .portrait #caps .active-word {
      color: #FFD600;
      text-shadow: 0 3px 16px rgba(255, 214, 0, .35);
    }
    .portrait #caps .wt-kw {
      color: #FFD600;
      text-shadow: 0 3px 18px rgba(255, 214, 0, .42);
    }
    .portrait .src {
      bottom: 390px;
      right: 56px;
      font-size: 16px;
      color: rgba(255, 248, 236, .58);
    }
    .portrait .chip {
      top: 168px;
      left: 68px;
    }
    .wt-pop {
      left: 52px;
      right: 52px;
      color: #FFD600;
      letter-spacing: .035em;
      -webkit-text-stroke: 11px #0b0907;
      paint-order: stroke fill;
      text-shadow: 0 7px 0 #0b0907, 0 16px 34px rgba(0, 0, 0, .65);
      line-height: 1.08;
    }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 14px; }
    .wt-pop .w { color: #ffffff; }
    .wt-pop small {
      margin-bottom: 18px;
      -webkit-text-stroke: 0;
      text-shadow: 0 3px 14px rgba(0, 0, 0, .9);
      letter-spacing: .18em;
    }
    .wt-stat b {
      color: #FFD600;
      letter-spacing: .03em;
      -webkit-text-stroke: 11px #0b0907;
      paint-order: stroke fill;
      text-shadow: 0 7px 0 #0b0907, 0 16px 34px rgba(0, 0, 0, .65);
    }
    .wt-sticker-copy strong { color: #FFD600; letter-spacing: .03em; }
    .wt-top {
      height: 680px;
      background: linear-gradient(180deg, rgba(8, 10, 8, .66), rgba(8, 10, 8, .28) 54%, transparent);
    }
  `;
  document.head.append(style);

  function highlightKeywords() {
    const capSpan = document.querySelector('#caps > span');
    if (!capSpan) return;
    for (const span of capSpan.querySelectorAll('span')) {
      const kw = KEYWORDS.has(normalize(span.textContent || ''));
      if (kw !== span.classList.contains('wt-kw')) span.classList.toggle('wt-kw', kw);
    }
  }

  window.DOC_GFX['wt-koala'] = {
    build(root, params, api, shot) {
      return base.build(root, params, api, shot);
    },
    update(state, t, api, shot) {
      base.update(state, t, api, shot);
      highlightKeywords();
    },
  };
})();
