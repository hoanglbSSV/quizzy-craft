import { buildShort } from '../tools/standalone-short.mjs';

const episodeId = 'gcans-tokio';
const images = `images/documentary/${episodeId}`;
const px = (id) => [`${images}/broll/px${id}.mp4`];

await buildShort({
  episodeId,
  title: 'Die geheime Flutkathedrale bei Tokio',
  rate: 1.08,
  drop: 'An trockenen',
  track: {
    file: `audio/documentary/${episodeId}/flow-of-curiosity-115695.mp3`,
    start: 48,
    rate: 110 / 120,
  },
  display: { fünf: '5', sechs: '6', neunundfünfzig: '59', fünfhundert: '500', zweihundert: '200' },
  mediaFiles: {
    pitch: px(202760),
    tokyo: px(243075),
    hall: [`${images}/commons/pillars-hall.jpg`, 'AMANO Jun-ichi · CC BY 3.0'],
    fog: [`${images}/commons/pillars-fog.jpg`, 'urbzoo · CC BY 2.0'],
    shaft: [`${images}/commons/shaft-dry.jpg`, '京浜にけ · CC BY-SA 3.0'],
    visitors: [`${images}/commons/pillars-visitors.jpg`, 'Kunitaka NIIDATE · CC BY-SA 2.0'],
    relief: [`${images}/kanto-relief.jpg`],
    lowland: [`${images}/kanto-lowland.png`],
  },
  compose({ at, media, graphic, clip, photo }) {
    const map = (params, options = {}) => graphic('map', params, { media: { map: media('relief'), low: media('lowland') }, ...options });
    const cutToTokyo = at('Wie sich') - at('Ein gigantischer');
    return {
      plans: [
        [0, graphic('hold', { top: 'AN DER OBERFLÄCHE', title: 'Ein Fußballplatz', detail: 'Symbolbild', size: 84 }, { bg: 'pitch', clipFrom: 2 })],
        [at('liegt ein'), photo('hall', {
          focal: '51% bottom', imageHeight: 1510, brightness: 1.12, tag: 'KASUKABE · SAITAMA', y0: 900,
          scrim: [[0, 0.52], [0.22, 0.11], [0.36, 0.07], [0.51, 0.49], [0.58, 0.32], [0.67, 0.08], [0.75, 0.46], [0.83, 0.97], [1, 0.99]],
          lines: [{ text: 'GEHEIMER TEMPEL', at: at('Bauwerk') + 0.05, size: 94 }, { text: 'BEI TOKIO', ink: true, at: at('Bauwerk') + 0.2, size: 94, dy: 104 }],
        })],
        [at('Doch hier'), map({
          mode: 'flood', cam: { from: [139.50, 35.62, 0.62], to: [139.70, 35.80, 1.0] },
          low: at('Flussebene'), storm: at('Taifun'), flood: at('unter Wasser'),
        })],
        [at('Also bauten'), map({
          mode: 'site', cam: { from: [139.70, 35.80, 1.0], to: [139.76, 35.93, 1.55] }, name: at('G-Cans'),
        })],
        [at('Fünf'), graphic('section', {
          silos: at('Fünf'), statue: at('Freiheitsstatue'), catch: at('fangen'), lead: at('leiten'), km: at('sechs'),
        })],
        [at('Das Prunkstück'), photo('visitors', {
          focal: '62% 50%', tag: 'DRUCKAUSGLEICHSKAMMER', y0: 1075,
          lines: [
            { text: '0 SÄULEN', count: 59, suffix: ' SÄULEN', at: at('Neunundfünfzig'), size: 112 },
            { text: 'JE 500 TONNEN', ink: true, at: at('fünfhundert'), size: 92, dy: 108 },
          ],
        })],
        [at('Gewaltige Pumpen'), graphic('pump', { start: at('Gewaltige'), count: at('zweihundert') })],
        [at('Und das Verrückteste'), photo('shaft', {
          focal: '50% 50%', tag: 'UND DAS VERRÜCKTESTE?', y0: 1040,
          scrim: [[0, 0.62], [0.2, 0.12], [0.4, 0.14], [0.55, 0.62], [0.68, 0.88], [1, 0.99]],
          lines: [
            { text: 'AN TROCKENEN TAGEN', at: at('An trockenen'), size: 66, ink: false },
            { text: 'KOMPLETT LEER', ink: true, at: at('komplett'), size: 118, dy: 118 },
          ],
        })],
        [at('und du kannst'), graphic('ticket', { ticket: at('Führung') }, { media: { photo: media('visitors') } })],
        [at('dann ab'), photo('fog', {
          focal: '36% 50%', tag: 'ANSCHLIESSEND', y0: 1085,
          lines: [
            { text: 'DANN AB IN DIE', ink: true, at: at('dann ab'), size: 56 },
            { text: 'FLUTKATHEDRALE', at: at('Flutkathedrale') - 0.1, size: 94, dy: 98 },
          ],
        })],
        [at('Ein gigantischer'), graphic('hold', { top: 'JAPAN · TOKIO', title: 'Schutzschild aus Beton', size: 64 }, { bg: 'tokyo', clipFrom: 3, focalPoint: [0.27, 0.5] })],
        [at('Wie sich'), graphic('hold', { top: 'WELTKOMPASS · JAPAN', title: 'Ganze Japan-Doku', cta: true, size: 71 }, { bg: 'tokyo', clipFrom: 3 + cutToTokyo, focalPoint: [0.27, 0.5] })],
      ],
      cover: graphic('cover', { type: 'cover', focal: '51% bottom' }, { media: { photo: media('hall') } }),
      beats: [
        { tag: 'whoosh', cue: 'vo', at: '@liegt ein', db: -18 },
        { tag: 'bloop', cue: 'vo', at: '@unter Wasser', db: -18 },
        { tag: 'pop', cue: 'vo', at: '@Fünf', db: -18 },
        { tag: 'tick', cue: 'vo', at: '@sechs', db: -17 },
        { tag: 'thud', cue: 'vo', at: '@fünfhundert', db: -18 },
        { tag: 'whoosh', cue: 'vo', at: '@schaffen', db: -18 },
        { tag: 'ding', cue: 'vo', at: '@An trockenen', db: -18 },
        { tag: 'pop', cue: 'vo', at: '@Wie sich', db: -18 },
      ],
    };
  },
});
