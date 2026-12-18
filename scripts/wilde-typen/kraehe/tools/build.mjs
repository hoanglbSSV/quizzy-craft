import { buildShort } from '../../tools/build-short.mjs';

buildShort('kraehe', (mark, cues) => {
  const scenes = [], sfx = [];
  const cut = (start, bg, options = {}) => scenes.push({ start, bg, ...options });
  const sound = (id, t, g = 0.75) => sfx.push({ id, t, g });
  const pop = (at, text, size = 125, kicker) => ({ type: 'pop', text, at, size, kicker, y: 246 });
  const sticker = (at, icon, title, sub, style) => ({ at, icon, title, sub, style });
  const a = (word, n) => mark('c01', word, n);
  cut(0, 'call', { from: 0.7, focus: [0.44, 0.47], fx: [pop(0.16, 'KLEINER TIPP', 114)] });
  cut(a('niemals'), 'portrait', { focus: [0.38, 0.51], fx: [pop(a('niemals'), 'NIEMALS.', 161)] });
  cut(a('Gesicht'), 'front', { focus: [0.49, 0.48], stickers: [sticker(a('Gesicht'), '👁️', 'GESICHT GEMERKT')] });
  cut(a('kennt') - 0.12, 'flock', { from: 3, fx: [pop(a('Leute'), 'SIE KENNT LEUTE.', 106)] });
  sound('hit', a('niemals')); sound('click', a('Gesicht')); sound('ding', a('Leute'));

  const b = (word, n) => mark('c02', word, n);
  cut(cues.c02.start - 0.11, 'side', { focus: [0.52, 0.52], fx: [pop(b('Mafiafilm'), 'MAFIAFILM?', 127)] });
  cut(b('Seattle'), 'seattle', { focus: [0.51, 0.5], fx: [pop(b('Seattle'), 'SEATTLE', 140)] });
  cut(b('Maske'), 'american', { focus: [0.39, 0.55], dim: 0.47, label: 'Illustration',
    fx: [pop(b('Maske'), 'DIE MASKE', 145)], stickers: [sticker(b('Maske') + 0.15, '🎭', 'IM VERSUCH', 'Fangen und freilassen')] });
  cut(b('freiließen') - 0.35, 'perch', { from: 5 });
  cut(b('Jahre'), 'seattle', { zoom: [1.08, 1.2], fx: [pop(b('später'), 'JAHRE SPÄTER …', 112)] });
  cut(b('derselben'), 'american', { focus: [0.47, 0.51], stickers: [sticker(b('Maske', 2), '🎭', 'DIESELBE MASKE')] });
  sound('pop', b('Seattle')); sound('click', b('Maske')); sound('whoosh', b('Jahre'));

  const c = (word, n) => mark('c03', word, n);
  cut(cues.c03.start - 0.11, 'front', { focus: [0.49, 0.5], fx: [pop(c('Ergebnis'), 'ERGEBNIS?', 139)] });
  cut(c('Sofortiger'), 'call', { from: 2, fx: [pop(c('Großalarm'), 'GROSSALARM!', 139)],
    stickers: [sticker(c('Großalarm'), '🚨', 'KRÄHEN-ALARM', '', 'alert')] });
  cut(c('erkannten'), 'american', { focus: [0.39, 0.52], fx: [pop(c('wieder'), 'WIEDERERKANNT', 103)] });
  cut(c('schimpften') - 0.06, 'call', { from: 8.4 });
  cut(c('junge') - 0.15, 'young', { from: 0.7, fx: [pop(c('junge'), 'SOGAR DIE JUNGEN', 105)] });
  cut(c('machten'), 'young', { from: 8, focus: [0.55, 0.44] });
  cut(c('anderen'), 'flock', { from: 10, fx: [pop(c('gelernt'), 'VONEINANDER', 123)], stickers: [sticker(c('gelernt'), '↔', 'WARNUNG GELERNT')] });
  cut(c('Gesicht'), 'portrait', { focus: [0.41, 0.51], fx: [pop(c('Alarm'), 'ALARM ANGESAGT.', 104)] });
  sound('hit', c('Großalarm')); sound('pop', c('junge')); sound('ding', c('gelernt'));

  const d = (word, n) => mark('c04', word, n);
  cut(cues.c04.start - 0.13, 'city', { from: 2 });
  cut(d('Walnüssen') - 0.3, 'walnut', { focus: [0.51, 0.52], fx: [pop(d('Walnüssen'), 'WALNÜSSE', 133)] });
  cut(d('Sendai') - 0.18, 'walk', { label: 'Illustration', focus: [0.39, 0.52], fx: [pop(d('Sendai'), 'SENDAI', 144, 'JAPAN')] });
  cut(d('Autos') - 0.12, 'cars', { from: 2, label: 'Illustration' });
  cut(d('Ampel'), 'light', { from: 6, label: 'Illustration', stickers: [sticker(d('Ampel'), '🚦', 'NUSS AUF DIE STRASSE')] });
  cut(d('fährt'), 'cars', { from: 6, label: 'Illustration', fx: [pop(d('knackt'), 'KNACK!', 168)] });
  cut(d('gegessen') - 0.35, 'forage', { from: 8, label: 'Illustration' });
  sound('ding', d('Sendai')); sound('pop', d('Ampel')); sound('crack', d('knackt'));

  const e = (word, n) => mark('c05', word, n);
  cut(cues.c05.start + 0.17, 'city', { from: 9, fx: [pop(e('knacken'), 'SELBST KNACKEN?', 113)] });
  cut(e('Nussknacker') - 0.17, 'cars', { from: 8.5, label: 'Illustration',
    fx: [pop(e('Nussknacker'), 'NUSSKNACKER', 122)], stickers: [sticker(e('vier'), '🚗', 'AUF VIER RÄDERN')] });
  sound('pop', e('vier'));

  const f = (word, n) => mark('c06', word, n);
  cut(cues.c06.start - 0.12, 'forage', { from: 17 });
  cut(f('Fundstücken') - 0.18, 'perch', { from: 12, dim: 0.35, fx: [pop(f('Fundstücken'), 'FUNDSTÜCKE', 134)] });
  cut(f('Knopf') - 0.3, 'walk', { focus: [0.51, 0.5], label: 'Illustration', dim: 0.45,
    stickers: [{ ...sticker(f('Knopf'), '●', 'KNOPF'), y: 710, duration: 4 },
      { ...sticker(f('Glas'), '◇', 'GLAS'), y: 920, duration: 3.4 },
      { ...sticker(f('Schraube'), '🔩', 'SCHRAUBE'), y: 1130, duration: 2.8 }] });
  cut(f('Geschenke') + 0.21, 'side', { focus: [0.36, 0.53], fx: [pop(f('weiß'), 'WER WEISS.', 147)] });
  cut(f('Schutzgeld') - 0.18, 'front', { focus: [0.45, 0.52], fx: [pop(f('Schutzgeld'), 'SCHUTZGELD?', 117)],
    stickers: [sticker(f('rückwärts'), '↶', 'NUR RÜCKWÄRTS')] });
  sound('pop', f('Knopf')); sound('ding', f('Glas')); sound('click', f('Schraube')); sound('hit', f('Schutzgeld'));

  const g = (word, n) => mark('c07', word, n);
  cut(cues.c07.start - 0.12, 'flock', { from: 14, fx: [pop(g('Gangster'), 'GEFIEDERTE GANGSTER', 87)] });
  cut(g('Gedächtnis'), 'eye', { from: 11, fx: [pop(g('Gedächtnis'), 'GUTES GEDÄCHTNIS', 100)] });
  cut(g('freundlich') - 0.2, 'portrait', { focus: [0.42, 0.5], fx: [pop(g('freundlich'), 'NETT BLEIBEN.', 114)] });
  cut(g('Wurdest') - 0.1, 'front', { focus: [0.54, 0.46], fx: [{ type: 'end', at: g('Wurdest'), q: 'Hat dich schon mal ein Vogel verfolgt?', sub: 'Schreib’s in die Kommentare' }] });
  sound('whoosh', g('Gangster')); sound('pop', g('freundlich')); sound('ding', g('Wurdest'));
  return { scenes, sfx, musicPauses: [[f('Schutzgeld') - 0.12, f('Schutzgeld') + 0.24]],
    sounds: [{ scene: 'c03', file: 'audio/wilde-typen/kraehe/crow-call.mp3', delay: c('Großalarm') - cues.c03.start + 0.22, volume: 0.2 }] };
});
