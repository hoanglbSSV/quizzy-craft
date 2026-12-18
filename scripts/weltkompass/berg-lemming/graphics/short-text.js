(() => {
  const style = document.createElement('style');
  style.textContent = `
    @font-face {
      font-family: Anton;
      src: url('../fonts/kinetic-editorial/anton-latin.woff2') format('woff2');
      font-display: block;
    }
    @font-face {
      font-family: Montserrat;
      src: url('../scripts/weltkompass/svalbard-reindeer/graphics/montserrat-latin-700.woff2') format('woff2');
      font-weight: 700;
      font-display: block;
    }
    .lemming-loop { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; }
    .lemming-scrim {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, transparent 23%, rgba(10, 20, 31, .10) 34%,
        rgba(10, 20, 31, .72) 46%, rgba(10, 20, 31, .82) 57%, rgba(10, 20, 31, .60) 67%, rgba(10, 20, 31, .09) 91%);
    }
    .lemming-safe {
      position: absolute; left: 94px; right: 162px; top: 768px; height: 480px; text-align: center;
      color: #fff; font: 700 43px/1.15 Montserrat, Inter, sans-serif;
      text-shadow: 0 3px 12px #0a141f;
    }
    .lemming-label, .lemming-credit { position: absolute; inset-inline: 0; margin: 0; }
    .lemming-label { top: 30px; font-size: 25px; line-height: 1.2; letter-spacing: .14em; }
    .lemming-label::before { content: ''; display: inline-block; width: 23px; height: 3px; margin: 0 15px 8px 0; background: #ffd600; }
    .lemming-credit { bottom: 22px; color: #e0e7f1; font-size: 23px; }
    .lemming-body { position: absolute; inset: 78px 0 76px; display: grid; align-content: center; gap: 7px; }
    .lemming-body p { margin: 0; }
    .lemming-line-accent { color: #ffd600; font: 400 69px/1.07 Anton, Impact, sans-serif; }
    .lemming-hook .lemming-line-accent { font-size: 89px; }
    .lemming-hook .lemming-body { inset-block-start: 88px; }
    .lemming-closing .lemming-body { inset-block: 70px 41px; gap: 16px; }
    .lemming-cta { font-size: 37px; line-height: 1.22; max-width: 710px; justify-self: center; text-wrap: balance; }
    .lemming-arrow { position: relative; width: 7px; height: 53px; margin: 9px auto 14px; background: #ffd600; border-radius: 4px; }
    .lemming-arrow::after {
      content: ''; position: absolute; width: 23px; height: 23px; left: -11px; bottom: 0;
      border: solid #ffd600; border-width: 0 7px 7px 0; border-radius: 2px; transform: rotate(45deg);
    }
  `;
  document.head.append(style);

  function add(parent, tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    parent.append(node);
    return node;
  }

  window.DOC_GFX['berg-lemming-text'] = {
    build(root, params, api, shot) {
      const loop = params.loop ? api.media(shot, 'loop') : null;
      if (loop) {
        loop.className = 'lemming-loop';
        root.append(loop);
      }
      add(root, 'div', 'lemming-scrim');
      const safe = add(root, 'div', `lemming-safe lemming-${shot.id}`);
      if (params.label) add(safe, 'p', 'lemming-label', params.label);
      const body = add(safe, 'div', 'lemming-body');
      const lines = params.lines.map(([text, role, delay]) => ({
        node: add(body, 'p', role === 'accent' ? 'lemming-line-accent' : '', text), delay,
      }));
      if (params.credit) add(safe, 'p', 'lemming-credit', params.credit);
      if (params.cta) {
        add(body, 'p', 'lemming-cta', params.cta);
        add(body, 'i', 'lemming-arrow');
      }
      return { lines, safe, loop, background: root.parentElement.querySelector('.cam') };
    },
    update(state, time, api, shot) {
      for (const { node, delay } of state.lines) {
        if (delay == null) continue;
        const elapsed = time - shot.start - delay;
        node.style.visibility = elapsed < 0 ? 'hidden' : 'visible';
        node.style.transform = `scale(${1 + 0.095 * (1 - api.ease('out', elapsed / 0.23))})`;
      }
      if (shot.params.shakeAt != null && state.background) {
        const progress = api.clamp((time - shot.params.shakeAt) / 0.28);
        const shake = Math.sin(progress * 24) * (1 - progress) * 21.6;
        state.background.style.translate = `${shake}px ${shake * 0.42}px`;
      }
      if (state.loop) {
        const reveal = api.ease('inOutSine', (time - 17.62) / 0.34);
        state.loop.style.opacity = reveal;
        state.safe.style.opacity = 1 - reveal;
      }
    },
  };
})();
