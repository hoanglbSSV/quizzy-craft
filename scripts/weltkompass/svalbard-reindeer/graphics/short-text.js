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
    .svalbard-copy { position: absolute; inset: 0; color: #fff; text-align: center; }
    .svalbard-shade {
      position: absolute; inset: 0;
      background: linear-gradient(180deg, rgba(10, 21, 34, .64), transparent 25%,
        transparent 39%, rgba(10, 21, 34, .46) 55%, rgba(10, 21, 34, .87) 78%, rgba(10, 21, 34, .95));
    }
    .svalbard-label, .svalbard-body, .svalbard-cta, .svalbard-credit {
      position: absolute; left: 90px; width: 820px;
      text-shadow: 0 2px 16px rgba(10, 21, 34, .92);
    }
    .svalbard-label {
      top: 201px; display: flex; align-items: center; justify-content: center; gap: 17px;
      font: 700 31px/1.2 Montserrat, Inter, sans-serif; letter-spacing: .14em;
    }
    .svalbard-label::before { content: ''; display: block; width: 25px; height: 4px; background: #FFD600; }
    .svalbard-body {
      top: 1100px; transform: translateY(-50%); display: grid; justify-items: center; gap: 7px;
      font: 700 46px/1.14 Montserrat, Inter, sans-serif;
    }
    .svalbard-body p, .svalbard-cta p { margin: 0; }
    .svalbard-hook .svalbard-body { top: 1205px; }
    .svalbard-winter .svalbard-body { top: 1090px; }
    .svalbard-grazing .svalbard-body { top: 1195px; gap: 8px; }
    .svalbard-group .svalbard-body { top: 1070px; }
    .svalbard-key {
      color: #FFD600; font: 400 92px/1.12 Anton, Impact, sans-serif; letter-spacing: .012em;
      text-shadow: 0 3px 20px rgba(10, 21, 34, .95);
    }
    .svalbard-hook .svalbard-key { font-size: 86px; }
    .svalbard-grazing .svalbard-key { font-size: 56px; }
    .svalbard-cta { top: 1282px; font: 700 36px/1.24 Montserrat, Inter, sans-serif; }
    .svalbard-arrow {
      position: absolute; top: 76px; left: 266px; width: 7px; height: 56px;
      background: #FFD600; border-radius: 5px;
    }
    .svalbard-arrow::after {
      content: ''; position: absolute; width: 25px; height: 25px; left: -12px; bottom: 0;
      border: solid #FFD600; border-width: 0 7px 7px 0; transform: rotate(45deg);
      border-radius: 2px;
    }
    .svalbard-credit { top: 1510px; font: 700 23px/1.2 Montserrat, Inter, sans-serif; color: #d8e2ed; }
  `;
  document.head.append(style);

  function add(parent, tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    parent.append(element);
    return element;
  }

  window.DOC_GFX['svalbard-short-text'] = {
    build(root, params, api, shot) {
      const overlay = add(root, 'div', `svalbard-copy svalbard-${shot.id}`);
      add(overlay, 'div', 'svalbard-shade');
      if (params.label) add(overlay, 'div', 'svalbard-label', params.label);
      const body = add(overlay, 'div', 'svalbard-body');
      if (params.intro) add(body, 'p', '', params.intro);
      const lines = params.lines.map(line => add(body, 'p', 'svalbard-key', line));
      if (params.outro) add(body, 'p', '', params.outro);
      let arrow;
      if (params.cta) {
        const cta = add(overlay, 'div', 'svalbard-cta');
        add(cta, 'p', '', params.cta);
        arrow = add(cta, 'i', 'svalbard-arrow');
      }
      if (params.credit) add(overlay, 'div', 'svalbard-credit', params.credit);
      return { lines, arrow };
    },
    update({ lines, arrow }, time, api, shot) {
      const elapsed = time - shot.start;
      if (shot.params.stagger) {
        lines.forEach((line, index) => {
          const sinceReveal = elapsed - 0.35 - index * shot.params.stagger;
          line.style.visibility = sinceReveal < 0 ? 'hidden' : 'visible';
          line.style.transform = `scale(${1 + 0.09 * (1 - api.ease('out', sinceReveal / 0.2))})`;
        });
      }
      if (arrow) arrow.style.transform = `translateY(${6 * Math.sin(elapsed * Math.PI * 2 / 0.95)}px)`;
    },
  };
})();
