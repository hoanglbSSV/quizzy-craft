// Địa hình Nhật Bản (tập 03): DEM NOAA ETOPO 2022 + chấn tâm các trận lớn (USGS, toạ độ làm tròn) cho shot "seismic".
import grid from '../../../../source/documentary/japan/japan-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';

const events = [
  { lon: 139.14, lat: 35.33, mag: 7.9 },  // 1923 Kantō
  { lon: 136.62, lat: 33.57, mag: 8.1 },  // 1944 Tōnankai
  { lon: 135.62, lat: 32.94, mag: 8.1 },  // 1946 Nankai
  { lon: 139.20, lat: 42.85, mag: 7.7 },  // 1993 Hokkaidō-Nansei-oki
  { lon: 135.02, lat: 34.58, mag: 6.9 },  // 1995 Kobe
  { lon: 143.91, lat: 41.82, mag: 8.3 },  // 2003 Tokachi-oki
  { lon: 138.78, lat: 37.23, mag: 6.6 },  // 2004 Chūetsu
  { lon: 142.37, lat: 38.30, mag: 9.1 },  // 2011 Tōhoku
  { lon: 130.75, lat: 32.79, mag: 7.0 },  // 2016 Kumamoto
  { lon: 141.93, lat: 42.69, mag: 6.6 },  // 2018 Iburi
  { lon: 137.27, lat: 37.49, mag: 7.5 },  // 2024 Noto
];

defineTerrain('wk-terrain-japan', {
  grid,
  focus: [138.25, 36.2],
  events,
  exaggeration: 0.0003,
  depthScale: 0.00009,
  notes: { seismic: 'USGS · Starke Beben seit 1923 · Auswahl, keine Gefahrenkarte' },
});
