(() => {
  const wt = window.DOC_GFX.wt;
  const style = document.createElement('style');
  style.textContent = `
    .st-graphic { position:absolute; inset:0; pointer-events:none; color:#fff8ec; font-family:'Plus Jakarta Sans',sans-serif; }
    .st-photo { position:absolute; left:70px; top:695px; width:940px; padding:12px; box-sizing:border-box;
      background:#e1cfaa; border-radius:16px; box-shadow:0 24px 96px #000a; }
    .st-photo img { display:block; width:100%; height:auto; max-height:565px; object-fit:contain; border-radius:7px; }
    .st-eggs { position:absolute; left:50%; top:775px; transform:translateX(-50%); display:flex; align-items:center; gap:55px; }
    .st-eggs i { display:block; width:185px; height:250px; border-radius:50% 50% 48% 48% / 61% 61% 39% 39%;
      background:radial-gradient(ellipse at 34% 29%,#fff9eb,#e5c9a2 64%,#927349); box-shadow:16px 28px 65px #16100b9c; }
    .st-senses { position:absolute; top:695px; left:133px; right:133px; display:grid; gap:18px; }
    .st-sense { display:flex; justify-content:space-between; align-items:center; border:1px solid #fff8ec35; border-radius:16px;
      background:#110e0bdc; padding:24px 38px; font-size:39px; font-weight:800; }
    .st-sense b { color:#ffb627; font-size:27px; letter-spacing:.14em; }
    .st-radar { position:absolute; left:235px; top:585px; width:610px; height:610px; overflow:hidden; border-radius:50%;
      border:2px solid #70f9ceaa; background:repeating-radial-gradient(circle,#103e36dc 0 116px,#7afcca80 118px 121px);
      box-shadow:0 0 68px #57d3a04c; }
    .st-sweep { position:absolute; inset:0; background:conic-gradient(transparent 0 80%,#7afcca7d 99%,transparent 100%); }
    .st-cross { position:absolute; inset:0; background:linear-gradient(transparent 49.8%,#7afcca68 50%,transparent 50.2%),
      linear-gradient(90deg,transparent 49.8%,#7afcca68 50%,transparent 50.2%); }
    .st-ping { position:absolute; width:22px; height:22px; border-radius:50%; background:#a5ffdf; box-shadow:0 0 34px 8px #50f0cb; }
    .st-uv { position:absolute; left:72px; top:630px; width:936px; height:573px; overflow:hidden; border-radius:20px;
      background:#081c27; border:2px solid #62fadd; box-shadow:0 0 48px #16cfbe64; }
    .st-uv img { width:100%; height:100%; object-fit:cover; }
    .st-uv::after { position:absolute; inset:0; content:''; background:linear-gradient(150deg,#033563,#56fbd2);
      mix-blend-mode:color; opacity:.88; }
    .st-digestion { position:absolute; left:150px; right:150px; top:600px; display:grid; justify-items:center; gap:14px; }
    .st-digestion span { width:100%; padding:27px 40px; box-sizing:border-box; text-align:center; border:1px solid #fff8ec4c;
      border-radius:15px; font-size:43px; font-weight:800; background:#100d0bea; }
    .st-digestion strong { color:#ffb627; font-size:65px; line-height:1; }
    .st-button { position:absolute; left:105px; right:105px; top:763px; padding:40px 20px; text-align:center;
      background:#ffb627; color:#171008; font-weight:800; font-size:65px; letter-spacing:-.045em;
      border-radius:24px; box-shadow:0 15px 0 #986111,0 28px 70px #100b07bb; }
  `;
  document.head.append(style);

  function buildDisplay(root, display, api, shot) {
    if (!display) return null;
    const layer = api.el('st-graphic', root);
    let element;
    let parts = [];
    switch (display.type) {
      case 'image':
      case 'uv':
        element = api.el(display.type === 'uv' ? 'st-uv' : 'st-photo', layer);
        element.append(api.media(shot, 'insert'));
        break;
      case 'eggs':
        element = api.el('st-eggs', layer);
        parts = [document.createElement('i'), document.createElement('i')];
        element.append(...parts);
        break;
      case 'senses':
        element = api.el('st-senses', layer);
        parts = ['Augen', 'Ohren', 'Nasenlöcher'].map((name) => {
          const row = api.el('st-sense', element);
          api.el('', row, name);
          const tag = document.createElement('b');
          tag.textContent = 'ZU';
          row.append(tag);
          return row;
        });
        break;
      case 'radar':
        element = api.el('st-radar', layer);
        parts.push(api.el('st-sweep', element));
        api.el('st-cross', element);
        for (const [x, y] of [[37, 32], [70, 30], [58, 67]]) {
          const ping = api.el('st-ping', element);
          Object.assign(ping.style, { left: x + '%', top: y + '%' });
          parts.push(ping);
        }
        break;
      case 'digestion': {
        element = api.el('st-digestion', layer);
        for (const text of ['Speiseröhre', '↓', 'Verdauung im Darm']) {
          const item = document.createElement(text === '↓' ? 'strong' : 'span');
          item.textContent = text;
          element.append(item);
          parts.push(item);
        }
        break;
      }
      case 'button':
        element = api.el('st-button', layer, 'Zufällig generieren');
        break;
    }
    return { ...display, layer, element, parts };
  }

  function updateDisplay(display, t, api) {
    if (!display) return;
    const { type, layer, element, parts, at, press } = display;
    if (type !== 'image' && type !== 'senses') layer.style.opacity = api.seg(t, at, 0.24, 'out');
    if (type === 'eggs') {
      parts.forEach((egg, i) => api.pop(egg, (t - at - i * 0.14) / 0.4, { from: 0.55, dy: 80 }));
    } else if (type === 'senses') {
      parts.forEach((row, i) => api.pop(row, (t - at[i]) / 0.32, { from: 0.97, dy: 16 }));
    } else if (type === 'radar') {
      parts[0].style.transform = `rotate(${(t - at) * 170}deg)`;
      parts.slice(1).forEach((ping, i) => { ping.style.opacity = 0.3 + 0.7 * Math.pow(Math.sin((t - at) * 3 - i), 2); });
    } else if (type === 'digestion') {
      parts.forEach((item, i) => api.pop(item, (t - at - i * 0.28) / 0.35, { from: 0.95, dy: 24 }));
    } else if (type === 'button') {
      const down = api.seg(t, press, 0.07) * (1 - api.seg(t, press + 0.09, 0.16));
      element.style.transform = `translateY(${down * 12}px) scale(${1 - down * 0.025})`;
    }
  }

  window.DOC_GFX['wt-schnabeltier'] = {
    build(root, params, api, shot) {
      return { wt: wt.build(root, params, api, shot), display: buildDisplay(root, params.display, api, shot) };
    },
    update(state, t, api, shot) {
      wt.update(state.wt, t, api, shot);
      updateDisplay(state.display, t, api);
    },
  };
})();
