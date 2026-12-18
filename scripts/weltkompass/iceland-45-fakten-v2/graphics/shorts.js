// Map and graphic names used by the Iceland portrait manifests.
(() => {
  const gfx = window.DOC_GFX;
  const add = (parent, name, text) => {
    const node = document.createElement('div');
    node.className = 'shorts-' + name;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };
  const credit = (parent, text) => { if (text) add(parent, 'credit', text); };
  const panel = (root, atlas = false) => {
    if (atlas) root.classList.add('shorts-atlas');
    else add(root, 'scrim');
    return add(root, 'graphic');
  };
  const accent = (parent, kicker) => {
    if (kicker) add(parent, 'kicker', kicker);
    add(parent, 'rule');
  };
  const terrain = gfx['wk-terrain-iceland'];
  gfx['wk-chapter'] = gfx['shorts-chapter'];
  gfx['wk-big-stat'] = gfx['shorts-big-stat'];
  gfx['wk-photo-card'] = gfx['shorts-photo-card'];
  gfx['kinetic-atlas'] = gfx['shorts-atlas'];
  const timeline = gfx['shorts-timeline'];
  gfx['shorts-timeline'] = {
    ...timeline,
    build: (root, p, A, shot) => timeline.build(root, { kicker: 'REYKJAV?K', ...p }, A, shot),
  };

  // Keep the original camera and 3D geometry. Place the map in a portrait card.
  gfx['wk-terrain-iceland'] = {
    build(root, p, A, shot) {
      const body = panel(root, true);
      accent(body, 'WELTKOMPASS / GELÄNDEATLAS');
      add(body, 'title', p.name);
      const map = add(add(body, 'map-frame'), 'landscape-map');
      const scene = terrain.build(map, p, A, shot);
      credit(body, 'ETOPO 2022 / NOAA · Höhen überhöht');
      for (const child of map.children) child.hidden = child !== scene.place;
      scene.place.style.fontSize = '58px';
      return scene;
    },
    update: terrain.update,
  };
})();
