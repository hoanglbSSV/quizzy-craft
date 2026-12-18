(() => {
  const wt = window.DOC_GFX.wt;
  const style = document.createElement('style');
  style.textContent = `
    .wt-sticker { position:absolute; left:50%; top:var(--st-top); width:max-content; max-width:910px;
      margin-left:calc(-1 * var(--st-width) / 2); display:flex; align-items:center; gap:24px;
      box-sizing:border-box; padding:19px 32px; border:3px solid #ffe6b847; border-radius:24px;
      color:#fff8ec; background:#100d0be8; box-shadow:0 18px 65px #0009; opacity:0; }
    .wt-sticker.wt-sound { background:#071d28eb; border-color:#76d8ef6e; }
    .wt-sticker.wt-alert { background:#4e1713ee; border-color:#ee6d54a0; }
    .wt-sticker-icon { flex:none; font: 76px/1 'Segoe UI Emoji', 'Segoe UI Symbol', sans-serif; }
    .wt-sticker-copy { display:grid; gap:6px; }
    .wt-sticker-copy strong { font: 400 52px/.98 Anton, Impact, sans-serif; letter-spacing:.025em; color:#ffb627; }
    .wt-sticker-copy small { font: 700 27px/1.2 'Plus Jakarta Sans', sans-serif; }
    .wt-sticker.wt-sound strong { color:#9eebff; }
    .wt-sticker.wt-alert strong { color:#ff967b; }
  `;
  document.head.append(style);
  function buildSticker(root, item, api) {
    const element = api.el(`wt-sticker ${item.style ? 'wt-' + item.style : ''}`, root);
    element.style.setProperty('--st-top', (item.y ?? 1120) + 'px');
    if (item.icon) api.el('wt-sticker-icon', element, item.icon);
    const copy = api.el('wt-sticker-copy', element);
    const title = document.createElement('strong');
    title.textContent = item.title;
    copy.append(title);
    if (item.sub) {
      const note = document.createElement('small');
      note.textContent = item.sub;
      copy.append(note);
    }
    return { item, element };
  }

  window.DOC_GFX['wt-stickers'] = {
    build(root, params, api, shot) {
      return { wt: wt.build(root, params, api, shot), stickers: params.stickers.map((item) => buildSticker(root, item, api)) };
    },
    update(state, t, api, shot) {
      wt.update(state.wt, t, api, shot);
      for (const { item, element } of state.stickers) {
        element.style.setProperty('--st-width', element.offsetWidth + 'px');
        const duration = item.duration ?? 2.4;
        const elapsed = t - item.at;
        api.pop(element, elapsed / 0.29, { from: 0.77, dy: 48 });
        element.style.opacity = api.clamp(elapsed / 0.12) * (1 - api.seg(elapsed, duration - 0.24, 0.24));
      }
    },
  };
})();
