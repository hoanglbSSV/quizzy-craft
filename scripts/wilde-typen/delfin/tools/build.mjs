import { buildShort } from '../../tools/build-short.mjs';

buildShort('delfin', (mark, cues) => {
  const scenes = [], sfx = [];
  const cut = (start, bg, options = {}) => scenes.push({ start, bg, ...options });
  const sound = (id, t, g = 0.75) => sfx.push({ id, t, g });
  const pop = (at, text, size = 125, kicker) => ({ type: 'pop', text, at, size, kicker, y: 248 });
  const sticker = (at, icon, title, sub, style) => ({ at, icon, title, sub, style });

  const a = (word, n) => mark('c01', word, n);
  cut(0, 'close', { focus: [0.32, 0.52], fx: [pop(0.14, 'SÜSSE ENGEL?', 124)] });
  cut(1.95, 'jump', { from: 0.15, label: 'Delfinshow', stickers: [sticker(2.2, '✨', 'IMAGE: MAKELLOS')] });
  cut(a('Wahrheit') - 0.12, 'blue-noaa', { focus: [0.49, 0.52], fx: [pop(a('Wahrheit'), 'DIE WAHRHEIT?', 108)] });
  cut(a('beste') - 0.15, 'pod', { from: 17.5, focus: [0.34, 0.51], fx: [pop(a('PR-Agentur'), 'BESTE PR-AGENTUR', 105)] });
  sound('pop', 2.2); sound('whoosh', a('Wahrheit')); sound('hit', a('PR-Agentur'));

  const b = (word, n) => mark('c02', word, n);
  cut(cues.c02.start - 0.13, 'mouth', { focus: [0.61, 0.5], fx: [pop(b('lächeln'), 'DAUERLÄCHELN', 125)] });
  cut(b('Form') - 0.2, 'portrait', { focus: [0.78, 0.53], zoom: [1.07, 1.16], stickers: [sticker(b('Mauls'), '↳', 'FORM DES MAULS')] });
  cut(b('Süß'), 'face', { from: 4, label: 'Aquarium', fx: [pop(b('Süß'), 'SÜSS, ODER?', 126)] });
  cut(b('hör') - 0.12, 'blue-noaa', { focus: [0.53, 0.54], fx: [pop(b('hör'), 'HÖR MAL HIN.', 114)] });
  sound('click', b('lächeln')); sound('whoosh', b('hör'));

  const c = (word, n) => mark('c03', word, n);
  cut(cues.c03.start + 0.32, 'pod-noaa', { focus: [0.57, 0.53], fx: [pop(c('individuelle'), 'ERKENNUNGSPFIFFE', 96)] });
  cut(c('Andere') - 0.08, 'underwater', { from: 0.3, stickers: [sticker(c('Pfiff'), '♫', 'PFEIFEN WIE EIN NAME', 'Tonillustration', 'sound')] });
  cut(c('genau'), 'blue', { from: 0.3, focus: [0.71, 0.49], label: 'Aquarium', fx: [pop(c('rufen'), 'DU BIST GEMEINT.', 102)] });
  cut(c('Quasi'), 'blue-noaa', { focus: [0.52, 0.52], fx: [pop(c('Name'), 'QUASI EIN NAME.', 105)] });
  cut(c('lästiges') - 0.45, 'top', { from: 3, stickers: [sticker(c('Buchstabieren'), '☎', 'OHNE BUCHSTABIEREN', '', 'sound')] });
  sound('whistle', c('Pfiff') + 0.18); sound('pop', c('Name')); sound('ding', c('Buchstabieren'));

  const d = (word, n) => mark('c04', word, n);
  cut(cues.c04.start - 0.12, 'pod', { from: 22, focus: [0.44, 0.52], label: 'Illustration', fx: [pop(d('Filmaufnahmen'), 'DIE FILMSZENE', 117)] });
  cut(d('Junge'), 'underwater', { from: 2, label: 'Illustration' });
  cut(d('Kugelfisch'), 'puffer', { from: 4, label: 'Illustration', fx: [pop(d('Kugelfisch'), 'KUGELFISCH', 132)] });
  cut(d('reichen') - 0.06, 'reef', { from: 1, label: 'Illustration', stickers: [sticker(d('herum'), '↻', 'EINMAL RUMREICHEN')] });
  cut(d('treiben'), 'face', { from: 10, focus: [0.65, 0.52], label: 'Illustration', fx: [pop(d('Wasseroberfläche'), 'KNAPP UNTER WASSER', 95)] });
  cut(d('Kugelfisch', 2) - 0.12, 'puffer-round', { focus: [0.53, 0.56], label: 'Illustration',
    stickers: [sticker(d('schlechteste'), '😑', 'SCHLECHTER TAG', 'Sicht des Kugelfischs')] });
  sound('whoosh', d('Filmaufnahmen')); sound('pop', d('Kugelfisch')); sound('hit', d('schlechteste'), 0.65);

  const e = (word, n) => mark('c05', word, n);
  cut(cues.c05.start - 0.1, 'puffer', { from: 11, label: 'Illustration',
    fx: [pop(e('Unterwasserparty'), 'UNTERWASSERPARTY?', 94)], stickers: [sticker(e('Unterwasserparty'), '🎉', 'PARTY?', '', 'sound')] });
  cut(e('Vermutung') - 0.25, 'top', { from: 10, label: 'Illustration', fx: [pop(e('Vermutung'), 'EINE VERMUTUNG', 109)] });
  cut(e('berauscht') - 0.3, 'pod-noaa', { focus: [0.46, 0.55], label: 'Illustration',
    stickers: [sticker(e('nicht'), '?', 'DURCH BILDER ALLEIN', 'nicht nachgewiesen')] });
  cut(e('Schlagzeile') - 0.2, 'puffer-round', { focus: [0.51, 0.53], label: 'Illustration', fx: [pop(e('Schlagzeile'), 'GUTE SCHLAGZEILE.', 101)] });
  sound('ding', e('Unterwasserparty')); sound('click', e('Vermutung')); sound('pop', e('Schlagzeile'));

  const f = (word, n) => mark('c06', word, n);
  cut(cues.c06.start - 0.12, 'shark', { from: 2, focus: [0.33, 0.49], label: 'Illustration', fx: [pop(f('Haie'), 'HAIE', 172)] });
  cut(f('gefährlich') - 0.3, 'ocean', { from: 3, label: 'Illustration', stickers: [sticker(f('gefährlich'), '⚠', 'RISIKO FÜR DELFINE', '', 'alert')] });
  cut(f('Florida') - 0.12, 'top', { from: 16, label: 'Illustration', fx: [pop(f('Florida'), 'FLORIDA', 146)] });
  cut(f('Narben') - 0.4, 'pod', { from: 25, label: 'Illustration', fx: [pop(f('Haibissen'), 'NARBEN VON HAIBISSEN', 91)] });
  cut(f('Dauerlächeln') - 0.2, 'mouth', { focus: [0.61, 0.5], fx: [pop(f('Versicherung'), 'KEINE VERSICHERUNG.', 95)] });
  sound('hit', f('Haie')); sound('ding', f('Florida')); sound('pop', f('Versicherung'));

  const g = (word, n) => mark('c07', word, n);
  cut(cues.c07.start - 0.1, 'pod', { from: 29, focus: [0.58, 0.51], fx: [pop(g('Klassenclown'), 'KLASSENCLOWN', 116)] });
  cut(g('Namensliste') - 0.25, 'face', { from: 8, focus: [0.69, 0.49], label: 'Aquarium', fx: [pop(g('Spitzen-PR'), 'SPITZEN-PR', 139)] });
  cut(g('Welches') - 0.1, 'close', { focus: [0.37, 0.53],
    fx: [{ type: 'end', at: g('Welches'), q: 'Welches Tier unterschätzt man leicht?', sub: 'Schreib’s in die Kommentare' }] });
  sound('whoosh', g('Klassenclown')); sound('ding', g('Welches'));
  return { scenes, sfx, musicPauses: [[e('Schlagzeile') - 0.1, e('Schlagzeile') + 0.26]] };
});
