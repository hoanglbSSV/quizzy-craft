import grid from '../../../../source/documentary/norwegen/norwegen-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

defineTerrain('wk-terrain-norwegen', {
  grid,
  focus: [7.05, 57.98],
  exaggeration: 0.00025,
  depthScale: 0.00014,
});
