(() => {
  const base = window.DOC_GFX['wt-stickers'];
  const style = document.createElement('style');
  style.textContent = `
    .portrait .src {
      bottom: 390px;
      right: 56px;
      font-size: 16px;
      color: rgba(255, 248, 236, .62);
    }
    .portrait .chip {
      top: 168px;
      left: 68px;
    }
    .wt-pop {
      left: 48px;
      right: 48px;
      color: #FFD600;
      letter-spacing: .035em;
      -webkit-text-stroke: 12px #0b0907;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #0b0907, 0 18px 36px rgba(0, 0, 0, .68);
      line-height: 1.06;
    }
    .wt-pop span { display: block; }
    .wt-pop span + span { margin-top: 14px; }
    .wt-pop .w { color: #ffffff; }
    .wt-pop .r { color: #ff5d47; }
    .wt-pop .g { color: #6ef28d; }
    .wt-pop small {
      margin-bottom: 16px;
      -webkit-text-stroke: 0;
      text-shadow: 0 3px 14px rgba(0, 0, 0, .9);
      letter-spacing: .18em;
    }
    .wt-sticker-copy strong { color: #FFD600; letter-spacing: .03em; }
    .wt-top {
      height: 680px;
      background: linear-gradient(180deg, rgba(10, 8, 6, .70), rgba(10, 8, 6, .28) 54%, transparent);
    }
  `;
  document.head.append(style);

  window.DOC_GFX['wt-quokka'] = {
    build(root, params, api, shot) {
      return base.build(root, params, api, shot);
    },
    update(state, t, api, shot) {
      base.update(state, t, api, shot);
    },
  };
})();
