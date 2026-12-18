import { readFileSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';
import { prepareAudio } from '../../tools/prepare-audio.mjs';

const slug = 'capybara';
const output = `out/wilde-typen/${slug}/${slug}.js`;
const assignment = 'window.QUIZ_DATA = ';
const overlays = [];

prepareAudio(slug);
buildShort(slug, (mark, cues) => {
  const scenes = [];
  const cue = (id) => cues[id].start - 0.05;
  const cut = (start, bg, layout, framing) => {
    scenes.push({ start, bg, ...framing });
    overlays.push(layout);
  };
  const rank = (number, title, id) => ({ number, title, changedAt: mark(id, 'Platz') });
  const intro = { title: 'CAPYBARAS', heading: 'ABSOLUT KEINE PANIK!' };
  const five = rank(5, 'U-BOOT-MODUS', 'c02');
  const four = rank(4, 'KAUEN OHNE STRESS', 'c03');
  const three = rank(3, 'VIP-WELLNESS', 'c04');
  const two = rank(2, 'SYSTEMABSTURZ', 'c05');
  const one = rank(1, 'ZWEI PELIKANE', 'c06');

  cut(0, 'chin', intro, { from: 1.1, zoom: [1.025, 1.085], focus: [0.58, 0.42] });
  cut(0.96, 'nap', intro, { from: 9.3, zoom: [1.11, 1.11], focus: [0.68, 0.49] });
  cut(1.92, 'pelican', intro, { from: 3.1 });

  cut(cue('c02'), 'float', five, { zoom: [1.0, 1.12], focus: [0.51, 0.50] });
  cut(mark('c02', 'Wasser') - 0.14, 'water', five, { from: 11.1, zoom: [1.06, 1.13], focus: [0.65, 0.49] });
  cut(mark('c02', 'Multitasking') - 0.07, 'water', five, { from: 22.5, zoom: [1.025, 1.055], focus: [0.59, 0.53] });

  cut(cue('c03'), 'grass', four, { from: 0, zoom: [1.05, 1.08], focus: [0.405, 0.64] });
  cut(mark('c03', 'Gras') - 0.64, 'grass', four, { from: 3.45, zoom: [1.12, 1.15], focus: [0.39, 0.66] });
  cut(mark('c03', 'Stresslevel') - 0.08, 'grass', four, { from: 7.55, rate: 0.67, zoom: [1.02, 1.05], focus: [0.75, 0.65] });

  cut(cue('c04'), 'chin', three, { from: 0.15, zoom: [1.01, 1.035], focus: [0.54, 0.39] });
  cut(mark('c04', 'Kinn') - 0.37, 'chin', three, { from: 2.65, zoom: [1.12, 1.18], focus: [0.59, 0.38] });
  cut(mark('c04', 'Gehirn') - 0.19, 'chin', three, { from: 15.7, zoom: [1.04, 1.145], focus: [0.57, 0.42] });

  cut(cue('c05'), 'nap', two, { from: 0.4, zoom: [1, 1.04], focus: [0.61, 0.45] });
  cut(mark('c05', 'Augen') - 0.23, 'nap', two, { from: 7.45, zoom: [1.13, 1.2], focus: [0.68, 0.45] });
  cut(mark('c05', 'Puls') - 0.12, 'nap', two, { from: 12.1, zoom: [1.04, 1.1], focus: [0.60, 0.46] });

  cut(cue('c06'), 'pelican', one, { from: 0.05, zoom: [1, 1.01] });
  cut(mark('c06', 'schnappen') - 0.04, 'pelican', one, { from: 3.15, zoom: [1.035, 1.06] });
  cut(mark('c06', 'Und', 2) - 0.10, 'pelicanRest', { ...one, note: 'Illustration' },
    { from: 1.8, zoom: [1.14, 1.17], focus: [0.55, 0.65] });
  cut(mark('c06', 'warten') - 0.22, 'pelicanRest', { ...one, note: 'Illustration' },
    { from: 7.4, zoom: [1.15, 1.18], focus: [0.56, 0.67] });
  cut(cue('c07'), 'chin', { ...one, title: 'DEIN FAVORIT?' },
    { from: 17.65, zoom: [1.02, 1.05], focus: [0.56, 0.46] });

  return { scenes, sfx: [] };
});

// Mở rộng dữ liệu đã căn của builder chung bằng đồ họa riêng của tập.
const rendered = readFileSync(output, 'utf8').trim();
const data = JSON.parse(rendered.slice(assignment.length, -1));
data.doc.scripts = ['../scripts/wilde-typen/graphics/wt-kit.js', '../scripts/wilde-typen/capybara/graphics.js'];
data.doc.shots.forEach((shot, i) => {
  shot.graphic = 'wt-capybara';
  shot.params = overlays[i];
});
const musicStart = 0.33;
data.audio.music.filter = `volume='if(lt(t,${musicStart}),0,min(1,(t-${musicStart})/0.25))':eval=frame`;
writeFileSync(output, assignment + JSON.stringify(data) + ';\n');
