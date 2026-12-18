// Put the existing Japan terrain camera in a portrait card. Use the full
// episode's tour so these extracts keep the original route and shot phase.
(() => {
  const name = 'wk-terrain-japan';
  const module = window.DOC_GFX[name];
  const original = window.QUIZ_DATA.doc.terrainTour;
  window.DOC_GFX[name] = {
    build(root, p, A, shot) {
      root.classList.add('shorts-atlas');
      const body = A.el('shorts-graphic', root);
      A.el('shorts-kicker', body, 'JAPAN · GELÄNDEATLAS');
      A.el('shorts-rule', body);
      A.el('shorts-title', body, p.name);
      const map = A.el('shorts-landscape-map', A.el('shorts-map-frame', body));
      const sourceShot = original.find(({ id }) => id === shot.id);
      const scene = module.build(map, p, { ...A, shots: original }, sourceShot);
      for (const child of map.children) child.hidden = child !== scene.place;
      scene.place.style.fontSize = '58px';
      A.el('shorts-credit', body, 'ETOPO 2022 / NOAA · Höhen überhöht');
      root.parentElement.querySelector('.src')?.style.setProperty('display', 'none');
      return { scene, sourceShot };
    },
    update({ scene, sourceShot }, t, A, shot) {
      module.update(scene, t + shot.sourceOffset, A, sourceShot);
    },
  };
})();
