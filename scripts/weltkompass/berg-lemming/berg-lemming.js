(() => {
  const directory = 'images/documentary/berg-lemming';
  const scenes = [
    {
      id: 'hook', start: 0, end: 4, file: 'hook.jpg',
      label: 'NORWEGEN · HOCHGEBIRGE', credit: 'Foto · Nordschweden · Mouagip · CC0',
      lines: [['Dieses winzige Tier'], ['SCHREIT SOGAR', 'accent', 0.10], ['MENSCHEN AN.', 'accent', 0.10]],
      punch: true,
    },
    {
      id: 'plateau', start: 4, end: 9, file: 'plateau.mp4',
      label: 'NORWEGEN · HAFJELL',
      lines: [['Der BERGLEMMING', 'accent'], ['wiegt bis zu'], ['130 GRAMM.', 'accent', 0.55]],
    },
    {
      id: 'defence', start: 9, end: 14, file: 'defence.jpg',
      credit: 'Foto · kgleditsch · CC BY-SA 2.0', shakeAt: 9.55,
      lines: [['Kommt ein Feind zu nah,'], ['QUIEKT UND DROHT ER.', 'accent', 0.55], ['Und er kann zubeißen.']],
    },
    {
      id: 'closing', start: 14, end: 18, file: 'closing.mp4', focus: [0.66, 0.5],
      lines: [['KLEIN. LAUT. WEHRHAFT.', 'accent']],
      cta: 'Was macht Norwegen noch so besonders?', loop: true,
    },
  ];

  const assets = Object.fromEntries(scenes.map(({ id, file }) => {
    const path = `${directory}/${file}`;
    return [id, { file: path, url: `../${path}`, exists: true, video: file.endsWith('.mp4') }];
  }));
  const shots = scenes.map(({ id, start, end, file, punch, focus = [0.5, 0.5], ...params }) => {
    const camera = punch ? [
      { t: 1, dur: 0.13, focal: [0.5, 0.46], zoom: 1.21, ease: 'out' },
      { t: 1.13, dur: 0.26, focal: [0.5, 0.46], zoom: 1.14, ease: 'out' },
    ] : [];
    const shot = {
      id, start, end, kind: 'graphic', graphic: 'berg-lemming-text', bg: id, bgDim: 0,
      clipFrom: 0, rate: 1, focalPoint: focus, camera, transition: { type: 'cut' },
      motion: { zoom: id === 'defence' ? [1.045, 1.09] : [1, 1], from: [0, 0], to: [0, 0], ease: 'linear' },
      params,
    };
    if (params.loop) shot.media = { loop: assets.hook };
    return shot;
  });

  window.QUIZ_DATA = {
    audio: {
      music: { file: 'audio/documentary/berg-lemming/quickstep.wav', volume: 10 ** (-14 / 20), fadeIn: 0.018, fadeOut: 0.11 },
      sfxVolume: 10 ** (-18 / 20),
    },
    doc: {
      episodeId: 'berg-lemming', channelId: 'weltkompass', styleVersion: 'v2',
      language: 'de-DE', mode: 'final', portrait: {}, total: 18,
      scripts: ['../scripts/weltkompass/berg-lemming/graphics/short-text.js'],
      profile: {
        palette: { bg: '#122237', ink: '#ffffff', accent: '#FFD600' },
        type: { family: 'Montserrat, Inter, sans-serif' },
        fonts: { preload: ['400 70px Anton', '700 44px Montserrat'] },
        safe: { x: 100, y: 768 },
        look: { vignette: 0 }, labels: { delay: 0, fadeIn: 0.12 },
        timing: { fadeIn: 0, fadeOut: 0 },
        sfx: {
          pop: { gain: 1, steps: [{ tone: { f: 490, to: 195, d: 0.075, attack: 0.009, gain: 0.97 } }] },
          thud: { gain: 1, steps: [{ tone: { f: 132, to: 62, d: 0.13, attack: 0.008, gain: 1.12 } }] },
        },
      },
      sfx: [
        { id: 'pop', t: 0.10, g: 1 }, { id: 'thud', t: 1, g: 1 },
        { id: 'pop', t: 4, g: 0.9 }, { id: 'pop', t: 4.55, g: 0.86 },
        { id: 'thud', t: 9.55, g: 1 }, { id: 'pop', t: 14, g: 0.9 },
      ],
      assets, shots, cues: [], captions: [],
    },
  };
})();
