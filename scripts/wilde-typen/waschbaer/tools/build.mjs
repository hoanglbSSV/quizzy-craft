import { buildShort } from '../../tools/build-short.mjs';
import { prepareAudio } from '../../tools/prepare-audio.mjs';

prepareAudio('waschbaer');
buildShort('waschbaer', (mark, cues) => {
  const scenes = [];
  const cut = (start, bg, options = {}) => scenes.push({ start, bg, ...options });
  const title = (at, text, size, kicker) => ({ type: 'pop', at, text, size, kicker, y: 267 });
  const sticker = (at, icon, title, sub) => ({ at, icon, title, sub, y: 1060 });
  const cue = (id) => cues[id].start - 0.09;
  const a = (word) => mark('c01', word);
  const b = (word) => mark('c02', word);
  const c = (word) => mark('c03', word);
  const d = (word) => mark('c04', word);
  const e = (word) => mark('c05', word);
  const f = (word) => mark('c06', word);
  const g = (word) => mark('c07', word);

  cut(0, 'front', { focus: [0.48, 0.43], zoom: [1.02, 1.12], fx: [title(0.12, 'DER WASCHBÄR', 126)] });
  cut(1.95, 'traffic', { from: 5, focus: [0.48, 0.53], label: 'Kassel, Hessen' });
  cut(a('kapituliert') - 0.13, 'sniff', { from: 0, focus: [0.47, 0.55] });
  cut(a('Einbrecher-Maske') - 0.30, 'portrait', { focus: [0.53, 0.48], zoom: [1.04, 1.17],
    fx: [title(a('Einbrecher-Maske'), 'MASKE AB WERK', 108)] });

  cut(cue('c02'), 'grass', { focus: [0.56, 0.48], label: 'Green River, USA',
    stickers: [sticker(b('Nordamerika'), '⌖', 'NORDAMERIKA')] });
  cut(b('Deutschland') - 0.95, 'traffic', { from: 19, focus: [0.57, 0.54], label: 'Kassel, Hessen' });
  cut(b('Million') - 0.18, 'tree', { focus: [0.56, 0.48], label: 'Illustration',
    fx: [title(b('Million'), 'ÜBER EINE MILLION', 102, 'BESTANDSSCHÄTZUNG')] });
  cut(b('Kassel') - 0.15, 'kassel', { focus: [0.56, 0.38], zoom: [1, 1.12],
    fx: [title(b('Kassel'), 'KASSEL', 164, 'BERGPARK WILHELMSHÖHE')] });

  cut(cue('c03'), 'bin', { from: 0.4, focus: [0.56, 0.55], dim: 0.20, label: 'Illustration' });
  cut(c('Geist') - 0.14, 'portrait', { focus: [0.49, 0.5], zoom: [1.08, 1.19], label: 'Illustration' });
  cut(c('Nachbarschaft') - 0.17, 'feeding', { from: 3.2, focus: [0.48, 0.5], label: 'Illustration',
    fx: [title(c('Buffet'), 'BUFFET!', 158)] });

  cut(cue('c04'), 'reach', { from: 4.5, focus: [0.48, 0.51] });
  cut(d('Vorderpfoten') - 0.14, 'feeding', { from: 7.8, focus: [0.49, 0.58], zoom: [1.13, 1.22],
    fx: [title(d('Vorderpfoten'), 'GESCHICKTE PFOTEN', 95)] });
  cut(d('Experimenten') - 0.10, 'climb', { from: 4.2, focus: [0.49, 0.56], label: 'Illustration' });
  cut(d('Verschlüsse') - 0.32, 'lock', { from: 1.5, focus: [0.58, 0.50], label: 'Illustration',
    stickers: [sticker(d('Verschlüsse'), '🔒', 'VERSCHLÜSSE ÖFFNEN')] });
  cut(d('Monate') - 0.15, 'tree', { focus: [0.66, 0.43], zoom: [1.12, 1.22],
    fx: [title(d('Monate'), 'MONATE SPÄTER', 118)] });
  cut(d('Mülltonne') - 0.27, 'bin', { from: 4, focus: [0.50, 0.52], dim: 0.12, label: 'Illustration' });

  cut(cue('c05'), 'swamp', { focus: [0.53, 0.65], zoom: [1.12, 1.22] });
  cut(e('betasten') - 0.15, 'pond', { from: 10.7, focus: [0.49, 0.59], label: 'Illustration' });
  cut(e('Wasser') - 0.1, 'ripples', { from: 2.1, focus: [0.46, 0.63], label: 'Illustration' });
  cut(e('erkunden') - 0.14, 'feeding', { from: 5, focus: [0.50, 0.58], zoom: [1.13, 1.18], label: 'Illustration',
    stickers: [sticker(e('empfindlichen'), '↳', 'TASTSINN', 'Futter mit den Vorderpfoten erkunden')] });

  cut(cue('c06'), 'front', { focus: [0.48, 0.48], zoom: [1.0, 1.10], label: 'Illustration' });
  cut(f('Zuckerwatte') - 0.19, 'candy', { from: 42.3, focus: [0.52, 0.56], label: 'Illustration',
    fx: [title(f('Zuckerwatte'), 'ZUCKERWATTE', 127)] });
  cut(f('tastet') - 0.17, 'feeding', { from: 0.3, focus: [0.48, 0.61], label: 'Illustration' });
  cut(f('Snack') - 0.16, 'ripples', { from: 21, focus: [0.5, 0.56], label: 'Illustration' });
  cut(f('verschwunden') - 0.11, 'portrait', { focus: [0.52, 0.58], zoom: [1.12, 1.21], label: 'Illustration',
    fx: [title(f('verschwunden'), 'EINFACH WEG.', 147)] });

  cut(cue('c07'), 'rest', { from: 1.3, focus: [0.53, 0.49] });
  cut(g('sympathisch') - 0.17, 'climb', { from: 8.1, focus: [0.49, 0.49] });
  cut(g('Wildbahn') - 0.5, 'front', { focus: [0.5, 0.45], zoom: [1, 1.12],
    fx: [{ type: 'end', at: g('Wildbahn'), q: 'Schon mal einen Waschbären draußen gesehen?', sub: 'Schreib’s in die Kommentare' }] });

  return {
    scenes,
    sfx: [
      { id: 'whoosh', t: a('Einbrecher-Maske') - 0.12, g: 0.37 },
      { id: 'crack', t: c('klappert'), g: 0.31 },
      { id: 'click', t: d('Verschlüsse'), g: 0.30 },
      { id: 'pop', t: f('verschwunden') + 0.08, g: 0.45 },
    ],
    musicPauses: [[f('verschwunden') - 0.09, f('verschwunden') + 0.22]],
  };
});
