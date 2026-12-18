(() => {
  const media = 'images/documentary/svalbard-reindeer/broll';
  const scenes = [
    {
      id: 'hook', start: 0, end: 4, focus: 0.56, zoom: [1, 1.08],
      label: 'NORWEGEN · SPITZBERGEN',
      intro: 'Warum sehen Rentiere auf Spitzbergen so',
      lines: ['EXTREM PUMMELIG'], outro: 'aus?',
      credit: 'Video · Superchilum · CC BY-SA 3.0',
    },
    {
      id: 'winter', start: 4, end: 9, focus: 0.5,
      intro: 'Hier kann es im Winter',
      lines: ['MINUS 40 GRAD'], outro: 'kalt werden.',
      credit: 'Video · Context_news · CC BY-SA 4.0',
    },
    {
      id: 'grazing', start: 9, end: 14, focus: 0.54,
      intro: 'So kommen sie durch den Winter.',
      lines: ['KURZE BEINE', 'DICKES WINTERFELL', 'FETTRESERVEN'], stagger: 0.5,
      credit: 'Video · Superchilum · CC BY-SA 3.0',
    },
    {
      id: 'group', start: 14, end: 18, focus: 0.613,
      pans: [
        [0.75, 0.35, 0.624],
        [1.1, 0.4, 0.556],
        [2.0, 0.5, 0.466],
        [2.5, 0.5, 0.511],
        [3.45, 0.55, 0.263],
      ],
      lines: ['NUR AUF SVALBARD'], outro: 'lebt diese Unterart in freier Wildbahn.',
      cta: 'Mehr kuriose Regeln aus Norwegen?',
      credit: 'Video · Superchilum · CC BY-SA 3.0',
    },
  ];

  const assets = Object.fromEntries(scenes.map(({ id }) => {
    const file = `${media}/${id}.mp4`;
    return [id, { file, url: `../${file}`, exists: true, video: true }];
  }));
  const shots = scenes.map(({ id, start, end, focus, zoom = [1, 1], pans = [], ...params }) => ({
    id, start, end,
    kind: 'graphic', graphic: 'svalbard-short-text', bg: id, bgDim: 0,
    clipFrom: 0, rate: 1, focalPoint: [focus, 0.5],
    motion: { zoom, from: [0, 0], to: [0, 0], ease: 'linear' },
    camera: pans.map(([at, dur, x]) => ({ t: start + at, dur, focal: [x, 0.5], zoom: 1, ease: 'linear' })),
    transition: { type: 'cut' }, params,
  }));

  window.QUIZ_DATA = {
    audio: {
      music: { file: 'audio/documentary/svalbard-reindeer/curiosity.wav', volume: 0.84, fadeIn: 0.035, fadeOut: 0.35 },
      sfxVolume: 0.55,
      targetLufs: -16,
    },
    doc: {
      episodeId: 'svalbard-reindeer', channelId: 'weltkompass', styleVersion: 'v2',
      language: 'de-DE', mode: 'final', portrait: {}, total: 18,
      scripts: ['../scripts/weltkompass/svalbard-reindeer/graphics/short-text.js'],
      profile: {
        palette: { bg: '#122237', ink: '#ffffff', accent: '#FFD600' },
        type: { family: 'Montserrat, Inter, sans-serif' },
        fonts: { preload: ['400 64px Anton', '700 54px Montserrat'] },
        safe: { x: 100, y: 200 },
        look: { vignette: 0 }, labels: { delay: 0, fadeIn: 0.12 },
        timing: { fadeIn: 0, fadeOut: 0 },
        sfx: {
          whoosh: { gain: 0.86, steps: [{ noise: { f: 1580, to: 440, d: 0.24, gain: 0.42, q: 0.62, rise: 0.17 } }] },
        },
      },
      assets, shots, cues: [], captions: [],
      sfx: scenes.map(({ start }, index) => ({ id: 'whoosh', t: start, g: [0.72, 1, 0.75, 0.74][index] })),
    },
  };
})();
