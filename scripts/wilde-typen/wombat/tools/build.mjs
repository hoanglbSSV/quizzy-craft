import { buildShort } from '../../tools/build-short.mjs';
import { prepareAudio } from '../../tools/prepare-audio.mjs';

prepareAudio('wombat');
buildShort('wombat', (mark, cues) => {
  const scenes = [];
  const cut = (start, bg, options = {}) => scenes.push({ start, bg, ...options });
  const title = (at, text, size, kicker) => ({ type: 'pop', at, text, size, kicker, y: 268 });
  const sticker = (at, icon, title, sub) => ({ at, icon, title, sub, y: 1060 });
  const cue = (id) => cues[id].start - 0.09;
  const a = (word) => mark('c01', word);
  const b = (word) => mark('c02', word);
  const c = (word) => mark('c03', word);
  const d = (word) => mark('c04', word);
  const e = (word) => mark('c05', word);
  const f = (word) => mark('c06', word);
  const g = (word) => mark('c07', word);

  cut(0, 'woods', { focus: [0.53, 0.48], from: 1.5, fx: [title(0.18, 'DER WOMBAT', 150)] });
  cut(a('Australien') - 0.12, 'land', { focus: [0.51, 0.52], label: 'Tasmanien, Australien' });
  cut(a('DIN-Norm') - 0.28, 'front', { focus: [0.52, 0.49], zoom: [1.02, 1.12],
    fx: [title(a('DIN-Norm'), 'DIN-NORM?!', 153)] });

  cut(cue('c02'), 'graze', { from: 0.3, focus: [0.52, 0.49] });
  cut(b('würfelförmigen') - 0.15, 'marking', { focus: [0.5, 0.53], zoom: [1.0, 1.12],
    fx: [title(b('würfelförmigen'), 'KOT IN WÜRFELN', 112)] });
  cut(b('Darm') - 0.12, 'side', { focus: [0.57, 0.52], dim: 0.1, label: 'Illustration',
    stickers: [sticker(b('Darm'), '↔', 'FORMUNG IM DARM', 'Die Darmwand dehnt sich ungleich.')] });
  cut(b('überall') - 0.12, 'young', { focus: [0.52, 0.51] });
  cut(b('Ergebnis') - 0.08, 'cubes', { focus: [0.52, 0.52], label: 'Kotprobe', zoom: [1, 1.12] });

  cut(cue('c03'), 'burrow', { focus: [0.41, 0.49], label: 'Wombatbau, Narawntapu' });
  cut(c('Baumstämmen') - 0.14, 'woods', { from: 9.5, focus: [0.52, 0.49] });
  cut(c('Duftmarken') - 0.1, 'marking', { focus: [0.61, 0.55], zoom: [1.10, 1.21],
    stickers: [sticker(c('Duftmarken'), '⌖', 'DUFTMARKEN')] });
  cut(c('Würfel') - 0.18, 'cubes', { focus: [0.51, 0.48], label: 'Kotprobe' });
  cut(c('Ingenieurskunst') - 0.25, 'front', { fx: [title(c('Ingenieurskunst'), 'INGENIEURSKUNST.', 95)] });

  cut(cue('c04'), 'graze', { from: 5.1, focus: [0.57, 0.49] });
  cut(d('Hintern') - 0.16, 'meadow', { focus: [0.62, 0.47], zoom: [1.04, 1.17],
    fx: [title(d('Hintern'), 'DER HINTERN', 134)] });
  cut(d('Bindegewebe') - 0.08, 'side', { focus: [0.44, 0.49], zoom: [1.12, 1.24],
    stickers: [sticker(d('Bindegewebe'), '🛡', 'FESTES BINDEGEWEBE')] });
  cut(d('eingebautes') - 0.08, 'face', { focus: [0.55, 0.58], fx: [title(d('Schutzschild'), 'SCHUTZSCHILD', 114)] });

  cut(cue('c05'), 'woods', { from: 17, focus: [0.53, 0.53], label: 'Illustration' });
  cut(e('Bau') - 0.25, 'burrow', { focus: [0.32, 0.46], zoom: [1.15, 1.24], label: 'Wombatbau, Narawntapu' });
  cut(e('Rückseite') - 0.13, 'meadow', { focus: [0.66, 0.46], zoom: [1.16, 1.22], label: 'Illustration' });
  cut(e('Hintertür') - 0.78, 'young', { focus: [0.55, 0.52],
    fx: [title(e('Hintertür'), 'HINTERTÜR', 142, 'EINGEBAUT')] });

  cut(cue('c06'), 'rump', { focus: [0.34, 0.57] });
  cut(f('Kartoffel') - 0.04, 'potato', { focus: [0.47, 0.53], label: 'Illustration',
    fx: [title(f('Kartoffel'), 'KARTOFFEL', 151)] });
  cut(f('Kartoffel') + 1.18, 'side', { focus: [0.56, 0.57] });
  cut(f('schnell') - 0.21, 'woods', { from: 22, focus: [0.52, 0.52], label: 'Illustration',
    fx: [title(f('schnell'), 'UND WEG.', 161)] });
  cut(f('sportlich') - 0.9, 'burrow', { focus: [0.41, 0.46] });

  cut(cue('c07'), 'marking', { focus: [0.55, 0.53], zoom: [1.03, 1.13] });
  cut(g('Hintern') - 0.24, 'graze', { from: 8.2, focus: [0.51, 0.51] });
  cut(g('Panzer') - 0.28, 'front', { focus: [0.51, 0.51], fx: [title(g('Panzer'), 'PANZER DER NATUR', 94)] });
  cut(g('Welches') - 0.1, 'face', { focus: [0.55, 0.52], zoom: [1.0, 1.12],
    fx: [{ type: 'end', at: g('Welches') + 0.12, q: 'Welches Talent hat dich überrascht?', sub: 'Schreib’s in die Kommentare' }] });

  return {
    scenes,
    sfx: [
      { id: 'whoosh', t: a('DIN-Norm') - 0.12, g: 0.40 },
      { id: 'pop', t: b('würfelförmigen'), g: 0.42 },
      { id: 'hit', t: d('Hintern'), g: 0.35 },
      { id: 'click', t: f('Kartoffel'), g: 0.32 },
    ],
    musicPauses: [[d('Hintern') - 0.14, d('Hintern') + 0.17]],
  };
});
