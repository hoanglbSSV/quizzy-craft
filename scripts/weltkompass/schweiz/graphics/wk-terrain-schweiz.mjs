import grid from '../../../../source/documentary/schweiz/schweiz-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

defineTerrain('wk-terrain-schweiz', {
  grid,
  focus: [8.22, 46.80],
  exaggeration: 0.00024,
});
