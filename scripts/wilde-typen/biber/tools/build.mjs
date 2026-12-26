// Builder Short 9:16 cho Wilde Typen: Der Biber (biber) — 0-credit VO fix (100% VIDEO, 0% STILL, 0% out-focus)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'biber';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.36; // 0:00.00–0:00.36 đập tiếng nước chảy róc rách thật (hook-water.wav) khớp câu thoại!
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
  const trim = (i === 1 && edit.c01End) ? `atrim=start=0:end=${edit.c01End},asetpts=PTS-STARTPTS,` : '';
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', `${trim}atempo=${tempo}`, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}
encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atrim=start=${edit.music.trimStart ?? 0.19},asetpts=PTS-STARTPTS,atempo=${edit.music.tempo ?? 1.0}`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

const formatDisplay = (text) => text.replace(/achthundertfünfzig/gi, '850');
const pop = (at, parts, size = 104, y = 328) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const start = (id) => cues[id].start;
  const clip = (s, bg, from, focus, zoom, fx = [], label = null, dim = 0) => ({ start: s, bg, from, focus, zoom, fx, label, dim });

  const damAt = at('c02', 'und', -0.05);
  const speakerAt = at('c03', 'Lautsprecher', -0.18);
  const platschAt = at('c03', 'Wasserplätschern', -0.08);
  const begrubAt = at('c04', 'begrub', -0.06);
  const keinSeeAt = at('c05', 'Kein', -0.04, 2);
  const keinWasserAt = at('c05', 'Kein', -0.04, 3);
  const hauptsacheAt = at('c05', 'Hauptsache', -0.04);

  marks = { damAt, speakerAt, platschAt, begrubAt, keinSeeAt, keinWasserAt, hauptsacheAt };

  return {
    scenes: [
      // s01 (0:00.0–c02): HOOK 1 shot duy nhất sáng rõ 100% (giữ nguyên)
      clip(0, 's01_hook_beaver', 0.05, [0.50, 0.50], [1.00, 1.06], [
        pop(0.18, [['OHREN ZU!', 'y']], 110, 328),
      ]),
      // s02 (c02 nửa đầu · Mit eisenhaltigen Zähnen fällt der Biber Bäume): VIDEO thân cây gặm gãy + EISEN-ZÄHNE!
      clip(start('c02'), 's02_gnawed_tree', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(start('c02') + 0.10, [['EISEN-ZÄHNE!', 'y']], 104, 328),
      ]),
      // s03 (c02 nửa sau · und baut bis zu 850 Meter lange Dämme.): VIDEO đập gỗ sông rộng + bật đúng lúc AUS DEM ALL!
      clip(damAt, 's03_dam_live', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(damAt + 0.08, [['AUS DEM ALL!', 'y']], 106, 328),
      ]),
      // s04 (c03 nửa đầu · Doch sein Gehirn hat einen Reflex:): giữ nguyên + INSTINKT! (không lặp với s05)
      clip(start('c03'), 's04_reflex_alert', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(start('c03') + 0.10, [['INSTINKT!', 'y']], 108, 328),
      ]),
      // s05 (c03 nửa sau · cảnh loa Bluetooth + vòng sóng âm SVG — giữ nguyên 100%)
      clip(speakerAt, 's05_speaker_ground', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(speakerAt + 0.08, [['NUR EIN TON!', 'y']], 106, 328),
      ]),
      // s06 (c04 nửa đầu · Sofort schleppte er Äste und Schlamm heran): VIDEO kéo cành cây lớn
      clip(start('c04'), 's06_drag_branch', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(start('c04') + 0.10, [['BAUSTELLE!', 'y']], 110, 328),
      ]),
      // s07 (c04 nửa sau · und begrub die Box komplett.): VIDEO thật hải ly ôm bùn & cành đắp kín mô đập!
      clip(begrubAt, 's07_mud_build', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(begrubAt + 0.08, [['ZUGEBUDDELT!', 'y']], 98, 328),
      ]),
      // s08 (c05 · nhịp 1: "Kein Fluss."): VIDEO 2K cánh đồng đất khô mênh mông sắc nét (không nước, không mờ!)
      clip(start('c05'), 's08_dry_plain', 0.05, [0.50, 0.50], [1.00, 1.05], []),
      // s09 (c05 · nhịp 2: "Kein See."): VIDEO 1080p bãi cỏ khô nắng vàng sắc nét (cắt nhịp riêng!)
      clip(keinSeeAt, 's09_dry_grass', 0.05, [0.50, 0.50], [1.00, 1.05], []),
      // s10 (c05 · nhịp 3: "Kein Wasser."): VIDEO 1080p cận mặt hải ly nghiêm túc (0% ảnh tĩnh ở 5s cuối!)
      clip(keinWasserAt, 's10_beaver_closeup', 0.05, [0.50, 0.50], [1.00, 1.05], []),
      // s11 (c05 chốt + 0.60s đuôi động mượt · "Hauptsache, hier herrscht endlich Ruhe."): VIDEO hải ly bơi mặt hồ xanh sáng sạch không cọng lau!
      clip(hauptsacheAt, 's11_calm_swim_clean', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(hauptsacheAt + 0.06, [['STILLGELEGT!', 'y']], 104, 328),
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

const breakBefore = new Set(['und', 'mit', 'auf', 'hier']);
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  let words = [];
  for (let i = 0; i < cue.words.length; i++) {
    const word = { ...cue.words[i], text: formatDisplay(cue.words[i].text) };
    const next = cue.words[i + 1];
    words.push(word);
    const nextNorm = next?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const clauseBreak = next && breakBefore.has(nextNorm) && words.length >= 2;
    if (next && !clauseBreak && !/[.?!,:][”»“"]?$/.test(word.text) && words.length < 4 &&
      (words.map(({ text }) => text).join(' ').length + formatDisplay(next.text).length < 25)) continue;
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

const shot = (idx) => doc.shots[idx - 1];
shot(1).params.custom.push({ kind: 'badge', at: 0.05, text: 'DER BIBER' });
shot(2).params.custom.push({ kind: 'badge', at: shot(2).start, text: 'BAUMEISTER' });
shot(3).params.custom.push({ kind: 'badge', at: shot(3).start, text: 'BAUMEISTER' });
shot(4).params.custom.push({ kind: 'badge', at: shot(4).start, text: 'EXPERIMENT' });
shot(5).params.custom.push(
  { kind: 'badge', at: shot(5).start, text: 'EXPERIMENT' },
  { kind: 'soundWaves', at: shot(5).start },
);
shot(6).params.custom.push({ kind: 'badge', at: shot(6).start, text: 'VOLL-EINSATZ' });
shot(7).params.custom.push({ kind: 'badge', at: shot(7).start, text: 'VOLL-EINSATZ' });
shot(8).params.custom.push({ kind: 'badge', at: shot(8).start, text: 'ORDNUNGSAMT', accent: true });
shot(9).params.custom.push({ kind: 'badge', at: shot(9).start, text: 'ORDNUNGSAMT', accent: true });
shot(10).params.custom.push({ kind: 'badge', at: shot(10).start, text: 'ORDNUNGSAMT', accent: true });
shot(11).params.custom.push({ kind: 'badge', at: shot(11).start, text: 'ORDNUNGSAMT', accent: true });

// Giữ nguyên 100% SFX thật & CC0 (nước ở 0:00 và ~0:13, cách nhau >= 1.2s)
audio.shortsSfx = [
  { tag: 'hook_water', file: `audio/wilde-typen/${slug}/hook-water.wav`, t: 0.0, db: -11 },
  { tag: 'whoosh_dam', file: 'assets/sfx/whoosh.wav', t: shot(3).start, db: -16 },
  { tag: 'stream_reflex', file: `audio/wilde-typen/${slug}/stream-reflex.wav`, t: round(shift(marks.platschAt)), db: -15 },
  { tag: 'thud_build', file: 'assets/sfx/thud.wav', t: shot(6).start, db: -16 },
  { tag: 'bloop_calm', file: 'assets/sfx/bloop.wav', t: round(shot(11).start), db: -17 },
];

// Giữ nguyên nhạc nền Sneaky Mischief + [COMEDY_DROP] trước "Hauptsache" + fade-out mượt 0.45s cuối
const dropTarget = shot(11).start;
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

// Xuất .de.srt khớp timeline cuối (hiển thị 850 Meter)
const voiceList = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const lines = [...voiceList.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)];
const isWord = (text) => /[\p{L}\p{N}]/u.test(text);
const subtitles = [];
for (const [, id, text] of lines) {
  const cue = subtitleCues.find((item) => item.id === id);
  let i = 0, words = [];
  for (const token of text.trim().split(/\s+/)) {
    if (!isWord(token)) { if (words.length) words.at(-1).text += ` ${token}`; continue; }
    words.push({ ...cue.words[i++], text: formatDisplay(token) });
    if (/[.?!:]$/.test(token)) flush();
  }
  flush();
  function flush() {
    if (!words.length) return;
    subtitles.push({
      start: shift(cue.start + words[0].start),
      end: shift(cue.start + words.at(-1).end + 0.08),
      text: wrapSubtitle(words.map((w) => w.text).join(' ')),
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

console.log(`✔ BIBER READY (0-credit fix) · ${doc.total}s (VO end ${doc.cues.at(-1).end}s + 0.60s đuôi động) · ${doc.shots.length} cảnh (100% VIDEO) · ${subtitles.length} dòng SRT`);
