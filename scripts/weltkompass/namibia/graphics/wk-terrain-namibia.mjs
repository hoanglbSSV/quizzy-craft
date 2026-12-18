import grid from '../../../../source/documentary/namibia/namibia-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

defineTerrain('wk-terrain-namibia', { grid, focus: [16.8, -23], exaggeration: 0.00042 });

