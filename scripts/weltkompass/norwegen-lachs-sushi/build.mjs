import { buildShort } from '../tools/standalone-short.mjs';

const episodeId = 'norwegen-lachs-sushi';
const images = `images/documentary/${episodeId}`;
const px = (id) => [`${images}/broll/px${id}.mp4`];
const norway = 'images/documentary/norwegen/broll';
await buildShort({
  episodeId,
  title: 'Wie Norwegen Lachs-Sushi in Japan populär machte',
  rate: 0.99,
  drop: 'Und die Antwort',
  track: { file: 'audio/documentary/akiya-japan/flow-of-curiosity-115695.mp3', start: 2.6, rate: 110 / 120 },
  display: { neunzehnhundertfünfundachtzig: '1985', achtzigerjahre: '80er-Jahre', neunzigern: '90ern' },
  mediaFiles: {
    sushi: px(108371),
    landscape: px(48873),
    tokyo: px(256109),
    cooked: px(36457),
    chef: [`${norway}/px11291.mp4`],
    conveyor: [`${norway}/px3625.mp4`],
    farm: [`${images}/farm.jpg`, 'Karin Beate Nøsterud/norden.org · CC BY 2.5 DK'],
    cover: [`${images}/nigiri-cover.jpg`, 'Think Draw · CC BY 2.0'],
    map: ['images/documentary/japan-deutschland/maps/world-mercator.webp'],
  },
  compose({ at, media, graphic, clip, photo }) {
    const map = (mode, year) => graphic('route', { mode, year }, { media: { map: media('map') } });
    return {
      plans: [
        [0, graphic('hook', { cross: at('nur selten') }, {
          bg: 'sushi', clipFrom: 1.0, focalPoint: [0.49, 0.53],
          motion: { zoom: [1, 1.12], from: [0, 0], to: [0, 0], ease: 'out' },
        })],
        [at('Bei wildem'), graphic('fish', { accent: at('Parasiten') })],
        [at('Lachs kam eher'), graphic('hold', { top: 'PAZIFIKLACHS', title: 'Gesalzen oder gegrillt', size: 69 }, { bg: 'cooked', clipFrom: 7.4, focalPoint: [0.5, 0.51] })],
        [at('Für Sushi'), graphic('choice')],
        [at('Zur gleichen Zeit'), photo('farm', { tag: 'NORWEGEN · LACHSZUCHT', lines: ['Zucht in den', 'Fjorden'], focal: 'center 52%' })],
        [at('Die Branche'), graphic('hold', { top: 'NORWEGEN', title: 'Neue Absatzmärkte', size: 70 }, { bg: 'landscape', clipFrom: 6.8, focalPoint: [0.44, 0.52] })],
        [at('Also reiste'), map('route', at('neunzehnhundertfünfundachtzig'))],
        [at('Die Idee'), graphic('hold', { top: 'TOKIO · HEUTE', title: 'Eine Idee für Sushi', size: 74 }, { bg: 'tokyo', clipFrom: 6.2, focalPoint: [0.61, 0.48] })],
        [at('Und die Antwort'), graphic('skepsis', { reveal: at('Erst mal Skepsis'), grill: at('Fisch zum Grillen') })],
        [at('Die Norweger warben'), graphic('hold', { top: 'PROJECT JAPAN', title: 'Jahrelange Werbung', size: 69 }, { bg: 'chef', clipFrom: 7.8, focalPoint: [0.62, 0.51] })],
        [at('Der Durchbruch'), graphic('deal', { name: at('Tiefkühlkonzern'), sushi: at('ins Sortiment') })],
        [at('vermarktete ihn'), clip('conveyor', 3.3, [0.55, 0.49])],
        [at('Heute ist'), photo('cover', { tag: 'SUSHI & SASHIMI', lines: ['Heute ein', 'Klassiker'], focal: '49% 47%' })],
        [at('Die ganze Norwegen-Doku'), graphic('hold', { top: 'NORWEGEN', title: 'Ganze Norwegen-Doku', cta: true, ctaWidth: 910, size: 66 }, { bg: 'landscape', clipFrom: 34.1, focalPoint: [0.46, 0.48] })],
      ],
      cover: photo('cover', { type: 'cover', focal: '48% 48%' }),
      beats: [
        { tag: 'thud', cue: 'vo', at: '@typisch japanisch', db: -18 },
        { tag: 'whoosh', cue: 'vo', at: '@Also reiste', db: -18 },
        { tag: 'bloop', cue: 'vo', at: '@Erst mal Skepsis', db: -18 },
        { tag: 'ding', cue: 'vo', at: '@Tiefkühlkonzern', db: -18 },
      ],
    };
  },
});

