import grid from '../../../../source/documentary/finnland/finnland-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

// Finland has gentle glacial shield relief (highest point Halti ~1324 m) -> higher exaggeration gives crisp Baltic & Lakeland depth
defineTerrain('wk-terrain-finnland', {
  grid,
  focus: [25.5, 63.5],
  exaggeration: 0.00072,
  depthScale: 0.00055,
});
