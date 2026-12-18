import { buildShort } from '../tools/standalone-short.mjs';

const episodeId = 'kolmannskuppe-namibia';
const common = 'images/documentary/namibia/commons';
const broll = 'images/documentary/namibia/broll';

await buildShort({
  episodeId,
  title: 'Warum in Afrika eine deutsche Stadt im Sand versinkt',
  rate: 1.16,
  drop: 'Der wahre Grund',
  track: {
    file: 'audio/documentary/iceland-45-fakten/chapters/bearstockmusic-clear-thinking-587756.mp3',
    start: 4,
    rate: 110 / 115.5,
  },
  display: {
    neunzehnhundertacht: '1908',
    neunzehnhundertsechsundfünfzig: '1956',
  },
  mediaFiles: {
    room: [`${common}/kolmanskop-room.jpg`, 'James Kerwin Photographic · CC BY 2.0'],
    villas: [`${common}/kolmanskop-houses.jpg`, 'Olga Ernst & Hp.Baumeler · CC BY-SA 4.0'],
    ice: [`${common}/eisfabrik.jpg`, 'Harald Süpfle · CC BY-SA 2.5'],
    hospital: [`${common}/kolmanskop-hospital.jpg`, 'Zairon · CC BY-SA 4.0'],
    wide: [`${common}/kolmanskop-wide.jpg`, 'Bernhard Dunst · CC BY-SA 4.0'],
    door1: [`${common}/kolmanskop-fenster.jpg`, 'Sonse · CC BY 2.0'],
    door2: [`${common}/kolmanskop-fazit.jpg`, 'Sonse · CC BY 2.0'],
    dunes: [`${broll}/px147663.mp4`],
  },
  compose({ at, media, graphic, photo }) {
    const sandStart = at('schloss der letzte');
    const sandEnd = at('Von einer der reichsten');
    const sandMid = (sandStart + sandEnd) / 2;

    return {
      plans: [
        [0, graphic('hook', { subAt: at('mit Kegelbahn') }, { media: { photo: media('room') } })],
        [at('Ihr Name'), graphic('map1908', { yearAt: at('neunzehnhundertacht'), gemAt: at('einen Diamanten') })],
        [at('Über Nacht'), graphic('route', { routeAt: at('Trinkwasser') })],
        [at('Es entstanden'), graphic('boom',
          { villaAt: at('Luxusvillen'), iceAt: at('Eisfabrik'), xrayAt: at('Röntgenstationen') },
          { media: { villas: media('villas'), ice: media('ice'), hospital: media('hospital') } },
        )],
        [at('Klingt nach'), graphic('xray', { dropAt: at('Der wahre Grund'), gemsAt: at('Diamanten einfach') })],
        [at('Doch als weiter'), graphic('decline', { yearAt: at('Neunzehnhundertsechsundfünfzig') }, { media: { photo: media('wide') } })],
        [sandStart, photo('door1', { tag: 'KOLMANNSKUPPE · NAMIBIA', lines: ['DIE WÜSTE', 'KEHRT ZURÜCK'], focal: '50% 42%' })],
        [sandMid, photo('door2', { tag: 'GEISTERSTADT IM SAND', focal: '48% 52%' })],
        [sandEnd, graphic('hold', { top: 'KOLMANNSKUPPE · NAMIBIA', title: 'Geisterstadt im Sand', size: 68 }, { bg: 'dunes', clipFrom: 2.0, focalPoint: [0.5, 0.5] })],
        [at('Die ganze Geschichte'), graphic('hold', { top: 'NAMIBIA · WELTKOMPASS', title: 'Ganze Namibia-Doku', cta: true, ctaWidth: 830, size: 68 }, { bg: 'dunes', clipFrom: 8.0, focalPoint: [0.5, 0.5] })],
      ],
      cover: photo('room', { type: 'cover', focal: '50% 50%' }),
      beats: [
        { tag: 'whoosh', at: 0.08, db: -18 },
        { tag: 'thud', cue: 'vo', at: '@meterhoch', db: -18 },
        { tag: 'tick', cue: 'vo', at: '@neunzehnhundertacht', db: -18 },
        { tag: 'ding', cue: 'vo', at: '@Diamanten', db: -17 },
        { tag: 'whoosh', cue: 'vo', at: '@Trinkwasser', db: -18 },
        { tag: 'pop', cue: 'vo', at: '@Eisfabrik', db: -17 },
        { tag: 'bloop', cue: 'vo', at: '@Der wahre Grund', db: -17 },
        { tag: 'ding', cue: 'vo', at: '@Diamanten#2', db: -17 },
        { tag: 'tick', cue: 'vo', at: '@Neunzehnhundertsechsundfünfzig', db: -18 },
        { tag: 'whoosh', cue: 'vo', at: '@Namib-Wüste', db: -18 },
        { tag: 'pop', cue: 'vo', at: '@Die ganze Geschichte', db: -17 },
      ],
    };
  },
});
