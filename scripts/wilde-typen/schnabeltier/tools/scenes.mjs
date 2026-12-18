export function makeScenes(at, cues) {
  const scenes = [];
  const sfx = [];
  const cut = (start, bg, options = {}) => scenes.push({ start, bg, ...options });
  const sound = (id, t, g = 0.75) => sfx.push({ id, t, g });
  const pop = (at, text, size = 132, kicker) => ({ type: 'pop', at, text, size, kicker, y: 242 });
  const label = 'Illustration';

  const a = (word, n) => at('c01', word, n);
  cut(0, 'surface', { focus: [0.43, 0.54], fx: [pop(0.12, 'RESTE DER EVOLUTION', 95)] });
  cut(1.8, 'duck', { from: 0.3, fx: [pop(1.95, 'SCHNABEL', 132)] });
  cut(3.5, 'beaver', { from: 2, focus: [0.64, 0.5], fx: [pop(3.6, 'SCHWANZ', 132)] });
  cut(5.05, 'otter', { from: 0.5, fx: [pop(5.2, 'FÜSSE', 132)] });
  cut(a('zusammengeklebt'), 'wild', { focus: [0.29, 0.5], fx: [pop(a('Schnabeltier'), 'SCHNABELTIER', 128, 'DER GLITCH DER NATUR')] });
  sound('pop', 1.9); sound('pop', 3.58); sound('pop', 5.18); sound('hit', a('Schnabeltier'));

  const b = (word, n) => at('c02', word, n);
  cut(cues.c02.start - 0.12, 'shaw', { dim: 0.48, label: 'Historische Zeichnung', display: { type: 'image' },
    fx: [pop(b('Shaw'), 'GEORGE SHAW', 105), { type: 'pop', at: b('1799'), text: '1799', size: 150, y: 392 }] });
  cut(b('hielt'), 'specimen', { dim: 0.6, label: 'Museumspräparat', display: { type: 'image' }, fx: [pop(b('Scherz'), 'EIN SCHERZ?', 126)] });
  cut(b('Entenschnabel'), 'duck', { from: 2.4, fx: [pop(b('Entenschnabel'), 'ENTENSCHNABEL', 112)] });
  cut(b('Biberschwanz'), 'beaver', { from: 8, focus: [0.61, 0.5], fx: [pop(b('Biberschwanz'), 'BIBERSCHWANZ', 112)] });
  cut(b('Otterfüße'), 'otter', { from: 3.1, fx: [pop(b('Otterfüße'), 'OTTERFÜSSE', 123)] });
  cut(b('suchte'), 'specimen', { dim: 0.62, label: 'Museumspräparat', display: { type: 'image' }, fx: [pop(b('Nähten'), 'NÄHTE?', 150)] });
  sound('whoosh', b('Shaw')); sound('pop', b('Entenschnabel')); sound('pop', b('Biberschwanz')); sound('pop', b('Otterfüße')); sound('ding', b('Nähten'));

  const c = (word, n) => at('c03', word, n);
  cut(cues.c03.start - 0.14, 'hobart', { focus: [0.35, 0.54] });
  cut(c('Säugetier') - 0.18, 'eve', { focus: [0.52, 0.52], fx: [pop(c('Säugetier'), 'SÄUGETIER', 136)] });
  cut(c('legt'), 'surface', { dim: 0.57, label, display: { type: 'eggs', at: c('Eier') }, fx: [pop(c('Eier'), 'LEGT EIER', 147)] });
  cut(c('Zitzen'), 'wild', { focus: [0.43, 0.52], fx: [pop(c('keine'), 'KEINE ZITZEN', 110)] });
  cut(c('Milch'), 'eve', { focus: [0.6, 0.55], zoom: [1.16, 1.27], fx: [pop(c('Haut'), 'MILCH AUS DER HAUT', 93)] });
  cut(c('lecken'), 'surface', { focus: [0.42, 0.58], fx: [pop(c('Mahlzeit'), 'MAHLZEIT.', 158)] });
  sound('ding', c('Eier')); sound('pop', c('Mahlzeit'), 1);

  const d = (word, n) => at('c04', word, n);
  cut(cues.c04.start - 0.12, 'aquarium', { from: 16, label: 'Sydney Aquarium' });
  cut(d('Augen'), 'creek', { from: 3, dim: 0.44, label, display: { type: 'senses', at: [d('Augen'), d('Ohren'), d('Nasenlöcher')] } });
  cut(d('findet'), 'aquarium', { from: 8, label: 'Sydney Aquarium' });
  cut(d('Schnabel'), 'creek', { from: 12, dim: 0.55, label, display: { type: 'radar', at: d('elektrische') }, fx: [pop(d('elektrische'), 'ELEKTRISCHE SIGNALE', 87)] });
  cut(d('Würmern'), 'worm', { from: 5, fx: [pop(d('Würmern'), 'WÜRMER', 133)] });
  cut(d('Flusskrebsen'), 'crayfish', { from: 2, fx: [pop(d('Flusskrebsen'), 'FLUSSKREBSE', 118)] });
  cut(d('Quasi'), 'aquarium', { from: 11, label: 'Sydney Aquarium', fx: [pop(d('Detektor'), 'DETEKTOR', 146)] });
  sound('radar', d('elektrische')); sound('pop', d('Würmern')); sound('pop', d('Flusskrebsen'));

  const e = (word, n) => at('c05', word, n);
  cut(cues.c05.start - 0.12, 'stream', { focus: [0.54, 0.58], fx: [pop(e('Schlechte'), 'SCHLECHTE IDEE.', 112)] });
  cut(e('Männchen'), 'specimen', { dim: 0.62, label: 'Museumspräparat', display: { type: 'image' },
    fx: [pop(e('Giftsporne'), 'GIFTSPORNE', 135, 'MÄNNCHEN')] });
  cut(e('Stich'), 'surface', { focus: [0.41, 0.51], fx: [pop(e('höllisch'), 'AUTSCH.', 165)] });
  sound('hit', e('Schlechte')); sound('ding', e('Giftsporne')); sound('hit', e('höllisch'));

  const f = (word, n) => at('c06', word, n);
  cut(cues.c06.start - 0.1, 'wild', { focus: [0.29, 0.5], fx: [pop(f('UV-Licht'), 'UV-LICHT', 142)] });
  cut(f('blaugrün'), 'wild', { dim: 0.68, label, display: { type: 'uv', at: f('blaugrün') }, fx: [pop(f('blaugrün'), 'BLAUGRÜN', 130)] });
  cut(f('Neunziger-Jahre-Technoparty'), 'neon', { from: 8, label, fx: [pop(f('Neunziger-Jahre-Technoparty'), '90ER-TECHNO', 124)] });
  cut(f('Magensäure'), 'creek', { from: 19, dim: 0.62, label, display: { type: 'digestion', at: f('Fehlanzeige') }, fx: [pop(f('Magensäure'), 'MAGENSÄURE?', 121)] });
  sound('ding', f('blaugrün')); sound('hit', f('Neunziger-Jahre-Technoparty')); sound('pop', f('Fehlanzeige'));

  const g = (word, n) => at('c07', word, n);
  cut(cues.c07.start - 0.1, 'aquarium', { from: 3, label: 'Sydney Aquarium' });
  cut(g('Natur'), 'river', { from: 2, dim: 0.56, display: { type: 'button', at: g('Zufällig'), press: g('klickt') } });
  cut(g('Welches'), 'surface', { focus: [0.51, 0.54],
    fx: [{ type: 'end', at: g('Welches'), q: 'Welches Tier ist für dich noch verrückter?', sub: 'Schreib’s in die Kommentare' }] });
  sound('click', g('klickt'), 1); sound('whoosh', g('Welches'));
  return { scenes, sfx };
}
