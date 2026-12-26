import grid from '../../../../source/documentary/schweiz/schweiz-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

defineTerrain('wk-terrain-schweiz-sat', {
  grid,
  focus: [8.25, 46.8],
  focusIso: 'CH',
  exaggeration: 0.00042,
  depthScale: 0.0002,
});
