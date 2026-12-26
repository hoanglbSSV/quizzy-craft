// Builder Short 9:16 cho Wilde Typen: Escobars Nilpferde in Kolumbien (nilpferd-panzer-afrikas-short)
//   node scripts/wilde-typen/nilpferd-panzer-afrikas-short/tools/build.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'nilpferd-panzer-afrikas-short';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.44; // 0:00.00–0:00.44 đập thẳng tiếng hà mã rống thật hook-hippo.wav trước VO & nhạc nền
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

// Chuẩn hóa 6 file VO qua WSOLA atempo nhẹ giữ cao độ (đúng chuẩn nhịp sắc Wilde Typen)
const tempo = edit.voiceTempo || 1.0;
for (let i = 1; i <= 6; i++) {
  const cue = `c0${i}`;
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', `atempo=${tempo}`, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

// Nhạc nền Pixabay Sneaky Mischief (#382647, không Content ID), bỏ 0.19s lặng đầu, đẩy 120 BPM
encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atrim=start=${edit.music.trimStart ?? 0.19},asetpts=PTS-STARTPTS,atempo=${edit.music.tempo ?? 1.04}`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

// Hiển thị chữ số gọn chuẩn tiếng Đức trên phụ đề cứng & .de.srt (giữ TTS nguyên âm chữ)
const formatDisplay = (text) => text
  .replace(/einhundertsechzig/gi, '160')
  .replace(/Achtzigern/gi, '80ern')
  .replace(/neunzehnhundertdreiundneunzig/gi, '1993');

// Chữ nhấn lớn đặt gọn phía trên Cinema Frame (y=328px, thoáng giữa Badge top=158px và khung phim y=632px)
const pop = (at, parts, size = 104, y = 328) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const start = (id) => cues[id].start;
  const clip = (s, bg, from, focus, zoom, fx = [], label = null, dim = 0) => ({ start: s, bg, from, focus, zoom, fx, label, dim });

  const haciendaAt = at('c03', 'in', -0.05, 2);
  const keineDuerreAt = at('c05', 'Keine', -0.04);
  const paradiesAt = at('c05', 'Reines', -0.04);
  const zuSchwerAt = at('c04', 'zu', -0.04);
  const losAt = at('c06', 'los', -0.05);

  marks = { haciendaAt, keineDuerreAt, paradiesAt, zuSchwerAt, losAt };

  return {
    scenes: [
      // s01 (0:00.0–c02): HOOK sáng rõ 100% — 2 hà mã ngoài sông cỏ xanh nắng sáng + zoom-in mượt linear 1.00 -> 1.06
      clip(0, 's01_hook_bright', 0.05, [0.50, 0.50], [1.00, 1.06], []),
      // s02 (c02 · "Schuld daran ist ein einziger Mann."): Sông lớn nhiệt đới Nam Mỹ
      clip(start('c02'), 's02_colombia_river', 0.05, [0.50, 0.50], [1.00, 1.04], []),
      // s03 (c03 nửa đầu · "In den 80ern holte Pablo Escobar vier Tiere aus den USA"): Bản đồ SVG bay mũi tên USA -> Kolumbien
      clip(start('c03'), 's03_map_bg', 0.05, [0.50, 0.50], [1.00, 1.02], [
        pop(start('c03') + 0.12, [['LUXUS-HAUSTIER?!', 'y']], 98, 328),
      ]),
      // s04 (c03 nửa sau · "in seinen Privatzoo."): Ảnh tư liệu thật Hacienda Nápoles (zoom mượt 30fps)
      clip(haciendaAt, 's04_hacienda', 0.05, [0.50, 0.50], [1.00, 1.02], [
        pop(haciendaAt, [['LUXUS-HAUSTIER?!', 'y']], 98, 328),
      ]),
      // s05 (c04 · "Nach seinem Tod 1993 waren sie schlicht zu schwer zum Abtransport."): Hà mã 3 tấn bước nặng lên bờ
      clip(start('c04'), 's05_heavy_walk', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(zuSchwerAt, [['BLEIBEN HIER!', 'y']], 106, 328),
      ]),
      // s06 (c05 cắt 1 · "Kein Feind."): Hà mã há hàm khoe răng nanh
      clip(start('c05'), 's06_no_enemy', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(start('c05') + 0.06, [['ALL-INCLUSIVE!', 'y']], 104, 328),
      ]),
      // s07 (c05 cắt 2 · "Keine Dürre."): Đàn hà mã đông đúc trên sông xanh
      clip(keineDuerreAt, 's07_no_drought', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(keineDuerreAt, [['ALL-INCLUSIVE!', 'y']], 104, 328),
      ]),
      // s08 (c05 cắt 3 · "Reines Paradies."): Hà mã mẹ & con trong nước
      clip(paradiesAt, 's08_paradise', 0.05, [0.50, 0.50], [1.00, 1.04], [
        pop(paradiesAt, [['ALL-INCLUSIVE!', 'y']], 104, 328),
      ]),
      // s09 (c06 + 0.60s đuôi hình động thật · "Und heute wird Kolumbien sie einfach nicht mehr los."): Hà mã lao bọt nước tung tóe!
      clip(start('c06'), 's09_finale_splash', 0.05, [0.50, 0.50], [1.00, 1.05], [
        pop(start('c06') + 0.12, [['NEUER BOSS!', 'y']], 114, 328),
      ]),
    ],
    sfx: [],
  };
});

// Hậu xử lý: dịch mốc theo openingPad, gắn Badge cố định 1 tọa độ, Bản đồ USA -> Kolumbien,
// phụ đề hiển thị số gọn (160, 80ern, 1993), [COMEDY_DROP] dìm nhạc -12 dB trong 0.35s trước c06,
// và fade-out nhạc mượt 0.45s cuối về hẳn im lặng trước frame cuối 0.05s!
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

// Dựng cụm phụ đề chuẩn nhịp đọc (hiển thị 160, 80ern, 1993)
const breakBefore = new Set(['über', 'aus', 'in', 'waren', 'zum', 'sie']);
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
    effect.at = shift(effect.at);
  }
}

const shot = (idx) => doc.shots[idx - 1];

// Thống nhất 100 % vị trí Badge cố định phía trên (top: 158px) theo đúng EDL đã duyệt:
shot(1).params.custom.push({ kind: 'badge', at: 0.05, text: 'SÜDAMERIKA' });
shot(2).params.custom.push({ kind: 'badge', at: shot(2).start, text: 'SÜDAMERIKA' });
shot(3).params.custom.push(
  { kind: 'badge', at: shot(3).start, text: '1980ER' },
  { kind: 'usaColombiaMap', at: shot(3).start },
);
shot(4).params.custom.push({ kind: 'badge', at: shot(4).start, text: '1980ER' });
shot(5).params.custom.push({ kind: 'badge', at: shot(5).start, text: '3 TONNEN' });
shot(6).params.custom.push({ kind: 'badge', at: shot(6).start, text: '160+ TIERE' });
shot(7).params.custom.push({ kind: 'badge', at: shot(7).start, text: '160+ TIERE' });
shot(8).params.custom.push({ kind: 'badge', at: shot(8).start, text: '160+ TIERE' });
shot(9).params.custom.push({ kind: 'badge', at: shot(9).start, text: 'GANZE DOKU ↓', accent: true });

// SFX bám hành động thật (cách nhau >= 1.2s):
audio.shortsSfx = [
  { tag: 'hook_hippo', file: 'audio/wilde-typen/nilpferd/hook-hippo.wav', t: 0.0, db: -10 },
  { tag: 'whoosh_map', file: 'assets/sfx/whoosh.wav', t: shot(3).start, db: -16 },
  { tag: 'thud_heavy', file: 'assets/sfx/thud.wav', t: round(shift(marks.zuSchwerAt)), db: -15 },
  { tag: 'pop_paradise', file: 'assets/sfx/pop.wav', t: shot(8).start, db: -16 },
  { tag: 'deep_boom_end', file: 'audio/wilde-typen/nilpferd-panzer-afrikas/sfx/deep_boom.wav', t: round(shot(9).start - 0.04), db: -15 },
];

// Nhạc nền Sneaky Mischief (~120 BPM, sạch Content ID):
// - Vào mượt ở 0:00.42 ngay sau tiếng hà mã rống thật 0:00.00–0:00.45
// - [COMEDY_DROP] dìm nhẹ nhạc xuống -12 dB (volume × 0.25) trong 0.35s ngay trước câu chốt c06 rồi đẩy mượt trở lại
// - Fade-out mượt 0.45s cuối về hẳn im lặng trước frame cuối 0.05s (luật cứng chống cụt cụt!)
const c06Start = doc.cues[5].start;
const dropStart = round(c06Start - 0.37);
const dropDownEnd = round(dropStart + 0.05);
const dropHoldEnd = round(c06Start - 0.02);
const dropUpEnd = round(c06Start + 0.24);
const fadeStart = round(doc.total - 0.50);
const fadeEnd = round(doc.total - 0.05);

Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.20,
  filter: `volume='if(lt(t,0.40),0,if(lt(t,0.58),(t-0.40)/0.18,if(between(t,${dropStart},${dropDownEnd}),1-0.75*(t-${dropStart})/0.05,if(between(t,${dropDownEnd},${dropHoldEnd}),0.25,if(between(t,${dropHoldEnd},${dropUpEnd}),0.25+0.75*(t-${dropHoldEnd})/0.26,if(gt(t,${fadeEnd}),0,if(gt(t,${fadeStart}),(${fadeEnd}-t)/0.45,1)))))))':eval=frame`,
});
audio.duck = { threshold: 0.04, ratio: 2.8, attack: 20, release: 320 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất phụ đề mềm tiếng Đức .de.srt khớp 100 % timeline cuối (giữ chữ số gọn: 160, 80ern, 1993)
const voiceList = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const lines = [...voiceList.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)];
const isWord = (text) => /[\p{L}\p{N}]/u.test(text);
const subtitles = [];
for (const [, id, text] of lines) {
  const cue = subtitleCues.find((item) => item.id === id);
  let i = 0;
  let words = [];
  for (const token of text.trim().split(/\s+/)) {
    if (!isWord(token)) {
      if (words.length) words.at(-1).text += ` ${token}`;
      continue;
    }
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

console.log(`✔ ${slug} READY · ${doc.total}s (VO end ${doc.cues.at(-1).end}s + 0.60s đuôi động mượt) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`✔ [COMEDY_DROP] -12 dB: ${dropStart}s → ${dropHoldEnd}s · Fade-out mượt: ${fadeStart}s → ${fadeEnd}s`);
