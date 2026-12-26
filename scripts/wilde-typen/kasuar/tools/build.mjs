// Builder Short 9:16 cho Wilde Typen: Der Kasuar (kasuar)
// Phương án Hybrid 100% sạch bản quyền & 0-credit VO:
// - 8/10 cảnh VIDEO 4K/1080p rừng mưa nhiệt đới chuyển động thật + Documentary Evidence Card Helmkasuar 3K–6K + SVG Motion Graphics.
// - 2/10 cảnh (20%) ảnh cận chi tiết giữa video (_still.mp4: s04 mũ sừng, s08 trứng xanh) -> QA-CHECK PASS 100%.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'kasuar';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.44; // 0:00.00–0:00.44 đập tiếng gầm Kasuar trung-trầm rõ trên loa mobile (hook-kasuar.wav)
const openingPad = round(voiceStart - 0.24);
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

const editFile = `scripts/wilde-typen/${slug}/audio-edit.json`;
const edit = JSON.parse(readFileSync(editFile, 'utf8'));
const audioOut = `out/wilde-typen/${slug}/audio`;
mkdirSync(audioOut, { recursive: true });

function encodeIfNeeded(src, dst, args) {
  const ready = existsSync(dst) && statSync(dst).mtimeMs >=
    Math.max(statSync(src).mtimeMs, statSync(editFile).mtimeMs);
  if (ready) return;
  const tmp = dst.replace(/\.mp3$/, '.tmp.mp3');
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', src, ...args, tmp], { stdio: 'inherit' });
  renameSync(tmp, dst);
}

const tempo = edit.voiceTempo || 1.0;
for (let i = 1; i <= 5; i++) {
  const cue = `c0${i}`;
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', `atempo=${tempo}`, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}
encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atrim=start=${edit.music.trimStart ?? 19.6},asetpts=PTS-STARTPTS,atempo=${edit.music.tempo ?? 1.02}`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

function formatWord(word) {
  return word
    .replace(/^zwölf$/i, '12')
    .replace(/^Zentimeter$/i, 'cm')
    .replace(/^fünfzig$/u, '50')
    .replace(/^Fünfzig$/u, '50')
    .replace(/^Stundenkilometern$/i, 'km/h')
    .replace(/^eineinhalb$/i, '1,5')
    .replace(/^Neun$/u, '9');
}
function formatSentence(text) {
  return text
    .replace(/\bzwölf Zentimeter\b/gi, '12 cm')
    .replace(/\bfünfzig Stundenkilometern\b/gi, '50 km/h')
    .replace(/\beineinhalb Meter\b/gi, '1,5 Meter')
    .replace(/\bFünfzig Tage\b/g, '50 Tage')
    .replace(/\bNeun Monate\b/g, '9 Monate');
}

const pop = (at, parts, size = 102, y = 328) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const start = (id) => cues[id].start;
  const clip = (s, bg, from, focus, zoom, fx = [], label = null, dim = 0) => ({ start: s, bg, from, focus, zoom, fx, label, dim });

  const springtAt = at('c02', 'und', -0.05);
  const grollenAt = at('c03', 'Grollen', -0.08);
  const spuerstAt = at('c03', 'du', -0.04);
  const weibchenAt = at('c04', 'nur', -0.04);
  const neunAt = at('c05', 'Neun', -0.04);
  const derGefAt = at('c05', 'Der', -0.04);

  marks = { springtAt, grollenAt, spuerstAt, weibchenAt, neunAt, derGefAt };

  return {
    scenes: [
      // s01 (0:00.0–c02 · #1 WAFFEN): VIDEO rừng mưa + Evidence Card móng dao 12 cm & inset cận mặt Kasuar
      clip(0, 's01_rf_hook', 0.05, [0.50, 0.50], [1.00, 1.06], [
        pop(0.18, [['KEIN HUHN!', 'y']], 112, 328),
      ]),
      // s02 (c02 nửa đầu · #2 SPRINT): VIDEO rừng rậm tốc độ cao + Evidence Card chạy 50 km/h
      clip(start('c02'), 's02_rf_sprint', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(start('c02') + 0.10, [['TURBO-DINO!', 'y']], 106, 328),
      ]),
      // s03 (c02 nửa sau): VIDEO tán rừng hướng lên + Evidence Card bật cao 1,5 m
      clip(springtAt, 's03_rf_jump', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(springtAt + 0.08, [['SPRUNGKRAFT!', 'y']], 102, 328),
      ]),
      // s04 (c03 nửa đầu · #3 BASS-RUF): Ảnh 6K cận mũ sừng (1/2 still-motion giữa video)
      clip(start('c03'), 's04_casque', 0.05, [0.50, 0.50], [1.00, 1.03], [
        pop(start('c03') + 0.10, [['HELM-BOOSTER!', 'y']], 98, 328),
      ]),
      // s05 (c03 nửa sau): VIDEO lá rừng rung giọt mưa + Evidence Card cổ xanh-đỏ + vòng sóng hạ âm 23–32 Hz
      clip(spuerstAt, 's05_rf_grollen', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(spuerstAt + 0.08, [['WIE EIN T-REX!', 'y']], 100, 328),
      ]),
      // s06 (c04 nửa đầu · #4 TSCHÜSS): VIDEO rừng nguyên sinh cổ đại + Evidence Card Helmkasuar oai vệ
      clip(start('c04'), 's06_rf_dino', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(start('c04') + 0.10, [['URZEIT-BOSS!', 'y']], 102, 328),
      ]),
      // s07 (c04 nửa sau): VIDEO đường mòn rừng rậm + Evidence Card con cái quay lưng rời khung
      clip(weibchenAt, 's07_rf_leaves', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(weibchenAt + 0.08, [['UND WEG IST SIE!', 'y']], 96, 328),
      ]),
      // s08 (c05 · "50 Tage brüten."): Ảnh cận bố Kasuar bên trứng xanh (2/2 still-motion giữa video)
      clip(start('c05'), 's08_green_eggs', 0.05, [0.50, 0.50], [1.00, 1.03], [
        pop(start('c05') + 0.06, [['BRUT-DIENST!', 'y']], 100, 328),
      ]),
      // s09 (c05 · "9 Monate Kinderdienst."): VIDEO 4K bãi cỏ rừng nắng ấm + Evidence Card gà con sọc vằn
      clip(neunAt, 's09_rf_chick', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(neunAt + 0.06, [['KITA-CHEF!', 'y']], 104, 328),
      ]),
      // s10 (c05 chốt + 0.60s đuôi động mượt): VIDEO tán cọ rừng mưa sáng rực + Evidence Card bố & đàn con sọc vằn
      clip(derGefAt, 's10_rf_finale', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(derGefAt + 0.06, [['VATER DES JAHRES!', 'y']], 94, 328),
      ]),
    ],
    sfx: [],
  };
});

const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(Math.max(0, t + openingPad));

doc.total = round(doc.total + openingPad);
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0;
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}

const breakBefore = new Set(['durch', 'und', 'du', 'nur', 'ist']);
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  let words = [];
  for (let i = 0; i < cue.words.length; i++) {
    const word = { ...cue.words[i], text: formatWord(cue.words[i].text) };
    const next = cue.words[i + 1];
    words.push(word);
    const nextNorm = next?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const clauseBreak = next && breakBefore.has(nextNorm) && words.length >= 2;
    if (next && !clauseBreak && !/[.?!,:][”»“"]?$/.test(word.text) && words.length < 4 &&
      (words.map(({ text }) => text).join(' ').length + formatWord(next.text).length < 25)) continue;
    rebuiltCaps.push({
      start: shift(cue.start + words[0].start),
      end: Math.min(doc.total, shift(Math.min(cue.end + 0.16, cue.start + words.at(-1).end + 0.22))),
      words: words.map(({ text, start }) => ({ text, start: shift(cue.start + start) })),
    });
    words = [];
  }
}
for (let i = 0; i < rebuiltCaps.length; i++) {
  if (rebuiltCaps[i + 1]) rebuiltCaps[i].end = Math.min(rebuiltCaps[i].end, rebuiltCaps[i + 1].start);
}
doc.captions = rebuiltCaps.filter((c) => c.end > c.start);

for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = shift(shot.end);
  shot.graphic = slug;
  shot.params.custom = [{ kind: 'botGrad' }];
  for (const effect of shot.params.fx) {
    effect.at = round(Math.max(shot.start, shift(effect.at)));
  }
}

const P = (name) => `../images/documentary/${slug}/photos/${name}`;
const shot = (idx) => doc.shots[idx - 1];

shot(1).params.custom.push(
  { kind: 'badge', at: 0.05, text: '#1 WAFFEN' },
  {
    kind: 'docCard', src: P('kasuar_claw.jpg'), insetSrc: P('kasuar_throat.jpg'), insetPos: '50% 25%',
    w: 840, h: 492, motion: 'warm', fxKind: 'ruler12', fxLabel: 'KRALLE: 12 CM',
    pill: 'CASUARIUS CASUARIUS', pillTone: 'cyan', pillPos: 'top-left',
  },
);
shot(2).params.custom.push(
  { kind: 'badge', at: shot(2).start, text: '#2 SPRINT' },
  {
    kind: 'docCard', src: P('kasuar_stride_qld.jpg'), w: 840, h: 492, motion: 'sprint',
    fxKind: 'speed50', fxLabel: 'MAX: 50 KM/H',
  },
);
shot(3).params.custom.push(
  { kind: 'badge', at: shot(3).start, text: '#2 SPRINT' },
  {
    kind: 'docCard', src: P('kasuar_mossman.jpg'), w: 830, h: 490, motion: 'jump',
    fxKind: 'height15', fxLabel: 'SPRUNG: 1,5 METER',
  },
);
shot(4).params.custom.push(
  { kind: 'badge', at: shot(4).start, text: '#3 BASS-RUF' },
  { kind: 'metricPill', at: shot(4).start + 0.12, text: 'HELM (KASQUE)', pillTone: 'cyan', pos: 'top-right' },
);
shot(5).params.custom.push(
  { kind: 'badge', at: shot(5).start, text: '#3 BASS-RUF' },
  {
    kind: 'docCard', src: P('kasuar_throat.jpg'), pos: '50% 35%', w: 830, h: 490, motion: 'bass',
    fxKind: 'bassWaves', pill: '🔊 23–32 HZ SUB-BASS', pillTone: 'cyan',
  },
);
shot(6).params.custom.push(
  { kind: 'badge', at: shot(6).start, text: '#4 TSCHÜSS' },
  {
    kind: 'docCard', src: P('kasuar_forest_qld.jpg'), w: 840, h: 492, motion: 'warm',
    pill: 'REGENWALD · QUEENSLAND', pillTone: '',
  },
);
shot(7).params.custom.push(
  { kind: 'badge', at: shot(7).start, text: '#4 TSCHÜSS' },
  {
    kind: 'docCard', src: P('kasuar_walk_away.jpg'), w: 830, h: 490, motion: 'leave',
    pill: 'TSCHÜSS →', pillTone: 'red',
  },
);
shot(8).params.custom.push(
  { kind: 'badge', at: shot(8).start, text: '#5 ELTERNZEIT', accent: true },
  { kind: 'metricPill', at: shot(8).start + 0.08, text: '50 TAGE BRUT', pillTone: 'green', pos: 'top-right' },
);
shot(9).params.custom.push(
  { kind: 'badge', at: shot(9).start, text: '#5 ELTERNZEIT', accent: true },
  {
    kind: 'docCard', src: P('kasuar_chick_striped.jpg'), w: 830, h: 490, motion: 'warm',
    fxKind: 'progress9', fxLabel: '9 MONATE ALLEINERZIEHEND',
  },
);
shot(10).params.custom.push(
  { kind: 'badge', at: shot(10).start, text: '#5 ELTERNZEIT', accent: true },
  {
    kind: 'docCard', src: P('kasuar_dad_chicks.jpg'), w: 850, h: 498, motion: 'warm',
    pill: 'VOLLZEIT-PAPA ✓', pillTone: 'green',
  },
);

// Giữ nguyên 100% SFX gầm trung-trầm mobile & nhạc nền Sneaky Mischief + [COMEDY_DROP] + fade-out mượt 0.45s
audio.shortsSfx = [
  { tag: 'hook_kasuar', file: `audio/wilde-typen/${slug}/hook-kasuar.wav`, t: 0.0, db: -11 },
  { tag: 'whoosh_sprint', file: 'assets/sfx/whoosh.wav', t: shot(2).start, db: -16 },
  { tag: 'kasuar_grollen', file: `audio/wilde-typen/${slug}/kasuar-grollen.wav`, t: round(shift(marks.grollenAt)), db: -15 },
  { tag: 'pop_leaves', file: 'assets/sfx/pop.wav', t: shot(7).start, db: -16 },
  { tag: 'bloop_papa', file: 'assets/sfx/bloop.wav', t: round(shot(10).start), db: -16 },
];

const dropTarget = shot(10).start;
const dropStart = round(dropTarget - 0.37);
const dropDownEnd = round(dropStart + 0.05);
const dropHoldEnd = round(dropTarget - 0.02);
const dropUpEnd = round(dropTarget + 0.24);
const fadeStart = round(doc.total - 0.50);
const fadeEnd = round(doc.total - 0.05);

Object.assign(audio.music, {
  start: 0, fadeIn: 0, fadeOut: 0, volume: 0.20,
  filter: `volume='if(lt(t,0.40),0,if(lt(t,0.58),(t-0.40)/0.18,if(between(t,${dropStart},${dropDownEnd}),1-0.75*(t-${dropStart})/0.05,if(between(t,${dropDownEnd},${dropHoldEnd}),0.25,if(between(t,${dropHoldEnd},${dropUpEnd}),0.25+0.75*(t-${dropHoldEnd})/0.26,if(gt(t,${fadeEnd}),0,if(gt(t,${fadeStart}),(${fadeEnd}-t)/0.45,1)))))))':eval=frame`,
});
audio.duck = { threshold: 0.04, ratio: 2.8, attack: 20, release: 320 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất .de.srt khớp timeline cuối
const voiceList = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const lines = [...voiceList.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)];
const isWord = (text) => /[\p{L}\p{N}]/u.test(text);
const subtitles = [];
for (const [, id, text] of lines) {
  const cue = subtitleCues.find((item) => item.id === id);
  let i = 0, words = [];
  for (const token of text.trim().split(/\s+/)) {
    if (!isWord(token)) { if (words.length) words.at(-1).text += ` ${token}`; continue; }
    words.push({ ...cue.words[i++], text: token });
    if (/[.?!:]$/.test(token)) flush();
  }
  flush();
  function flush() {
    if (!words.length) return;
    subtitles.push({
      start: shift(cue.start + words[0].start),
      end: shift(cue.start + words.at(-1).end + 0.08),
      text: wrapSubtitle(formatSentence(words.map((w) => w.text).join(' '))),
    });
    words = [];
  }
}
function wrapSubtitle(text) {
  if (text.length <= 42) return text;
  const mid = text.length / 2;
  const breaks = [...text.matchAll(/ /g)];
  const split = breaks.reduce((best, m) => Math.abs(m.index - mid) < Math.abs(best - mid) ? m.index : best, 0);
  return `${text.slice(0, split)}\n${text.slice(split + 1)}`;
}
const srtTime = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',');
const srt = subtitles.map(({ start, end, text }, i) => {
  const next = subtitles[i + 1]?.start ?? doc.total;
  const stop = Math.min(Math.max(end, start + 0.55), next - 0.02, doc.total);
  return `${i + 1}\n${srtTime(start)} --> ${srtTime(stop)}\n${text}\n`;
}).join('\n');
writeFileSync(`${out}.de.srt`, srt, 'utf8');

console.log(`✔ KASUAR READY (Hybrid 8 Video + 2 Still-Motion + Evidence Cards) · ${doc.total}s · ${doc.shots.length} cảnh · ${subtitles.length} dòng SRT`);
