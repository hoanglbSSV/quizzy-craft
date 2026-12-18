// Địa hình Iceland cho thư viện v2: nạp DEM của vùng rồi đăng ký module "wk-terrain-iceland" (CameraSplineTour).
import grid from '../../../../source/documentary/iceland-45-fakten/iceland-etopo60.json';
import quakes from '../../../../source/documentary/iceland-45-fakten/reykjanes-usgs-2023.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

defineTerrain('wk-terrain-iceland', { grid, focus: [-18.9, 64.8], events: quakes.events });
