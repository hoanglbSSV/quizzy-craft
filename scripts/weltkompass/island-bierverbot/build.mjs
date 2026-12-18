import { buildShort } from '../tools/standalone-short.mjs';

const episodeId = 'island-bierverbot';
const images = `images/documentary/${episodeId}`;
const cover = `${images}/beer-cover.jpg`;
const common = 'images/documentary/iceland-45-fakten-v2/commons';
const px = (id) => [`${images}/broll/px${id}.mp4`];

await buildShort({
  episodeId,
  title: '74 Jahre Bierverbot in Island',
  rate: 1.047,
  drop: 'Und die Lösung',
  track: {
    file: 'audio/documentary/iceland-45-fakten/chapters/bearstockmusic-clear-thinking-587756.mp3',
    start: 4,
    rate: 112 / 115.5,
  },
  display: {
    neunzehnhundertfünfzehn: '1915', neunzehnhundertfünfunddreißig: '1935',
    neunzehnhundertneunundachtzig: '1989', zweieinviertel: '2,25', vierundsiebzig: '74',
  },
  mediaFiles: {
    pour: px(216671),
    pub: px(26373),
    boat: px(47616),
    city: px(91362),
    cover: [cover],
    harbor: [`${common}/v1-harbor.jpg`, 'Szilas · Public Domain'],
    gull: [`${common}/beer-gull.jpg`, 'Didier Baertschiger · CC BY-SA 2.0'],
    map: ['images/documentary/japan-deutschland/maps/world-mercator.webp'],
  },
  compose({ at, media, graphic, clip, photo }) {
    const map = (mode, focus) => graphic('map', { mode, focus }, { media: { map: media('map') } });
    const date = at('Am ersten März');
    const mix = at('Mancher Wirt');
    const dateReveal = at('neunzehnhundertneunundachtzig');
    return {
      plans: [
        [0, graphic('hook', { beer: at('ein normales Bier'), wine: at('und Wein') }, { bg: 'pour', bgDim: 0.06, clipFrom: 1.3 })],
        [at('Genau das'), map('island')],
        [at('Neunzehnhundertfünfzehn'), graphic('timeline', { mode: 'begin' })],
        [at('Sieben Jahre'), clip('boat', 5.3, [0.20, 0.5])],
        [at('geriet Islands Fischhandel'), map('trade', at('spanischen Wein'))],
        [at('Ab neunzehnhundertfünfunddreißig'), graphic('timeline', { mode: 'law', beer: at('Bier mit mehr') })],
        [at('Gegner fürchteten'), graphic('reason', { beer: at('billiges Bier') })],
        [at('Und die Lösung'), graphic('mix', { mix, name: at('Bjórlíki') })],
        [date, graphic('date', { dateReveal }, { media: { photo: media('gull') } })],
        [at('In Reykjavík'), graphic('hold', { top: 'SYMBOLBILD' }, { bg: 'pub', clipFrom: 4.0 })],
        [at('Zwischen Verbot'), graphic('timeline', { mode: 'end', years: at('vierundsiebzig') })],
        [at('Daran erinnert'), photo('harbor', { tag: 'REYKJAVÍK', lines: ['1. März', 'Biertag'], focal: '55% center' })],
        [at('Hättest du'), graphic('hold', { top: 'ISLAND · REYKJAVÍK', title: '74 Jahre ohne Bier?', size: 67 }, { bg: 'city', clipFrom: 5.7, focalPoint: [0.5, 0.51] })],
        [at('Die ganze Doku über Island'), graphic('hold', { top: '1. MÄRZ · BIERTAG', title: 'Ganze Island-Doku', cta: true, size: 71 }, { bg: 'city', clipFrom: 13.1, focalPoint: [0.42, 0.52] })],
      ],
      cover: photo('cover', { type: 'cover', focal: '50% 36%' }),
      beats: [
        { tag: 'thud', cue: 'vo', at: '@ein normales Bier', db: -18 },
        { tag: 'whoosh', cue: 'vo', at: '@Genau das', db: -18 },
        { tag: 'bloop', cue: 'vo', at: '@Schuss Schnaps', db: -18 },
        { tag: 'ding', cue: 'vo', at: '@neunzehnhundertneunundachtzig', db: -18 },
      ],
    };
  },
});

