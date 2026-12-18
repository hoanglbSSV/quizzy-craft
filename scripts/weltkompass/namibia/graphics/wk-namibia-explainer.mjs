import { addText, easeOut, revealWords } from '../../../../documentary/profiles/weltkompass/graphics/wk-kit.mjs';

window.DOC_GFX['wk-namibia-explainer'] = {
  build(root, params, api) {
    const { pal } = api;
    const isArchive = params.mode === 'archive';
    const isSplit = params.mode === 'split';
    const isFlow = params.mode === 'flow';
    const accent = isArchive ? pal.muted : pal.accent;
    root.style.background = `radial-gradient(ellipse at ${isSplit ? '48% 70%' : '78% 85%'}, ${pal.bgSoft}, ${pal.bg} 68%, ${pal.desk})`;
    const title = revealWords(root, params.heading, 112, 195,
      `width:1660px;font:700 86px/1.04 var(--family);letter-spacing:-.04em;color:${pal.ink}`);
    addText(root, params.section, 115, 119,
      `font:650 25px var(--family);letter-spacing:.14em;color:${accent}`);

    const drawing = isFlow ? api.svgEl('svg', {
      viewBox: '0 0 1920 1080',
      style: 'position:absolute;inset:0;width:100%;height:100%',
    }, root) : null;
    const track = drawing && api.svgEl('path', {
      d: 'M 115 505 H 1543',
      stroke: accent, 'stroke-width': 3, opacity: 0.57, fill: 'none',
    }, drawing);
    const cells = params.items.map(([value, label], index) => {
      const x = isFlow ? 115 + index * 595 : isSplit ? 115 + index * 845 : 115;
      const y = isFlow ? 562 : isSplit ? 476 + index * 108 : 465 + index * 181;
      const tick = drawing && api.svgEl('circle', { cx: x + 3, cy: 505, r: 8, fill: accent }, drawing);
      const width = isFlow ? 500 : isSplit ? 735 : 1580;
      const primarySize = isArchive ? 64 : isSplit ? 74 : 59;
      const layout = isFlow || isSplit ? '' : `display:grid;grid-template-columns:535px 1fr;gap:45px;align-items:baseline;padding:24px 0;border-top:1px solid ${pal.muted}70`;
      const content = addText(root, '', x, y, `width:${width}px;${layout}`);
      const primary = document.createElement('div'), secondary = document.createElement('div');
      primary.textContent = value;
      primary.style.cssText = `font:690 ${primarySize}px/1.06 var(--family);letter-spacing:-.04em;color:${isArchive ? accent : pal.ink}`;
      secondary.textContent = label;
      secondary.style.cssText = `margin-top:${isFlow || isSplit ? 19 : 0}px;font:470 34px/1.26 var(--family);color:${isArchive ? pal.ink : pal.muted}`;
      content.append(primary, secondary);
      return { tick, content };
    });
    if (params.note) {
      addText(root, params.note, 115, 960, `font:500 23px var(--family);color:${pal.muted}`);
    }
    return { title, track, cells };
  },
  update(state, time, api, shot) {
    const elapsed = time - shot.start;
    state.title(elapsed);
    if (state.track) api.drawOn(state.track, easeOut((elapsed - 0.2) / 1.1));
    state.cells.forEach(({ tick, content }, index) => {
      const appearance = shot.start + 0.32 + 0.58 * index;
      const progress = easeOut((time - appearance) / 0.63);
      if (tick) tick.setAttribute('opacity', progress);
      content.style.opacity = progress;
      content.style.transform = `translateY(${(1 - progress) * 22}px)`;
    });
  },
};

