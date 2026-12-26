import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'panda';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.16; // Raw Audio tiếng ngã bụp vào ngay 0:00.25, VO c01 bắt đầu 0:00.16 → #1 kết thúc gọn <= 3.5s!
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

for (const [cue, { end, cuts, tempo = 1.0 }] of Object.entries(edit.voice)) {
  const from = [0, ...cuts.map(([, stop]) => stop)];
  const to = [...cuts.map(([start]) => start), end];
  const segments = from.map((s, i) => `[0:a]atrim=start=${s}:end=${to[i]},asetpts=PTS-STARTPTS[v${i}]`);
  const inputs = from.map((_, i) => `[v${i}]`).join('');
  const tFilter = tempo !== 1 ? `,atempo=${tempo}` : '';
  const concat = `${inputs}concat=n=${from.length}:v=0:a=1${tFilter}[out]`;
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-filter_complex', [...segments, concat].join(';'), '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

// Nhạc nền Pixabay Sneaky Mischief (#382647, không Content ID), nhịp 120 BPM, bỏ 0.19s lặng đầu
const musicSrc = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
encodeIfNeeded(musicSrc, `${audioOut}/music.mp3`, [
  '-af', `atempo=${120 / 117.5},atrim=start=0.19,asetpts=PTS-STARTPTS`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

const pop = (at, parts, size = 114, y = 268) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const start = (id) => cues[id].start;
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const wordEnd = (id, word, occ = 1) => {
    const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const w = cues[id].words.filter((item) => norm(item.text) === norm(word))[occ - 1];
    if (!w) throw new Error(`Thiếu mốc cuối từ ${id} · ${word}`);
    return round(cues[id].start + w.end);
  };
  const video = (s, bg, from, focus, zoom, fx = [], label = null) => ({ start: s, bg, from, focus, zoom, fx, label });

  const c02CutAt = at('c02', 'frisst', -0.05);
  const undAt = at('c05', 'Und', -0.02);
  const uhrEnd = wordEnd('c05', 'Uhr');

  marks = {
    c01Start: start('c01'),
    c02Start: start('c02'),
    c03Start: start('c03'),
    c04Start: start('c04'),
    c05Start: start('c05'),
    undAt,
    uhrEnd,
  };

  return {
    scenes: [
      // s01 (0:00 → c02 ~3.42s): #1 KEIN SCHMERZ — Gấu trúc rơi tự do từ trên cây xuống đất rồi đứng dậy đi tiếp!
      video(0, 'panda_fall', 0.1, [0.50, 0.50], [1.00, 1.05],
        [pop(0.04, [['FEHLER DER', 'w'], ['EVOLUTION?', 'y']], 106, 260)]),
      // s02a (c02 → @frisst): #2 BAMBUS-SUCHT — Góc rộng gấu trúc ngả lưng bẻ tre nhai ngửa cổ
      video(start('c02'), 'panda_bamboo_wide', 0.1, [0.50, 0.50], [1.00, 1.04]),
      // s02b (@frisst → c03): #2 BAMBUS-SUCHT — Cận mặt phồng má nhai tre rộp rộp (Raw ASMR!)
      video(c02CutAt, 'panda_bamboo_cu', 0.1, [0.50, 0.50], [1.00, 1.05]),
      // s03 (c03 → c04): #3 ZWILLINGE — Gấu mẹ nằm ôm khư khư đúng 1 con con trong lòng
      video(start('c03'), 'panda_twins', 0.1, [0.50, 0.50], [1.00, 1.04]),
      // s04 (c04 → c05): #4 KAMPF-TECHNIK — Gấu trúc lộn cổ 4 chân chổng trời lăn lông lốc xuống dốc tuyết!
      video(start('c04'), 'panda_roll', 0.1, [0.50, 0.50], [1.00, 1.04]),
      // s05a (c05 → @Und): #5 VOLL-SERVICE — Nằm ườn ngửa phơi bụng 2 chân chổng trời mặc kệ đời
      video(start('c05'), 'panda_sleep', 0.1, [0.50, 0.50], [1.00, 1.05]),
      // s05b (@Und → 21.75s): #5 VOLL-SERVICE — 2 gấu con ôm chặt chân nhân viên ăn vạ, tiếp tục chuyển động mượt +0.65s sau 'Uhr.'!
      video(undAt, 'panda_hug', 0.1, [0.50, 0.50], [1.00, 1.07],
        [pop(undAt, [['WARUM', 'w'], ['EIGENTLICH?!', 'y']], 110, 260)]),
    ],
    sfx: [],
  };
});

// Hậu xử lý timeline chính xác
const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(t + openingPad);

const uhrEndShifted = shift(marks.uhrEnd);
// Chuẩn chống cụt đuôi: kéo dài thêm ~+1.03s sau chữ cuối "Uhr." (+0.69s so với bản 21.06s cũ → tổng ~21.75s)
// để 2 gấu con ôm chân nhân viên tiếp tục chuyển động tự nhiên mượt mà (không freeze-frame)
doc.total = round(uhrEndShifted + 1.03);
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0;
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}

// Xây cụm phụ đề gọn 2–4 từ tiếng Đức chuẩn Duden (giữ chuẩn gạch ngang '–' ở c01 và c04)
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  const cueWords = cue.words.map((w) => ({ ...w }));
  if (cue.id === 'c01') {
    const baum = cueWords.find((w) => w.text.replace(/[^\p{L}]/gu, '').toLowerCase() === 'baum');
    if (baum && !baum.text.includes('–')) baum.text = `${baum.text} –`;
  }
  if (cue.id === 'c04') {
    const runter = cueWords.find((w) => w.text.replace(/[^\p{L}]/gu, '').toLowerCase() === 'runter');
    if (runter && !runter.text.includes('–')) runter.text = `${runter.text} –`;
  }
  let words = [];
  for (let i = 0; i < cueWords.length; i++) {
    const word = cueWords[i];
    const next = cueWords[i + 1];
    words.push(word);
    const endsBreak = /[.?!,:–][”»“"]?$/.test(word.text);
    if (next && !endsBreak && words.length < 4 &&
      words.map(({ text }) => text).join(' ').length + next.text.length < 24) continue;
    rebuiltCaps.push({
      start: shift(cue.start + words[0].start),
      end: Math.min(doc.total, shift(Math.min(cue.end + 0.14, cue.start + words.at(-1).end + 0.22))),
      words: words.map(({ text, start }) => ({ text, start: shift(cue.start + start) })),
    });
    words = [];
  }
}
for (let i = 0; i < rebuiltCaps.length; i++) {
  if (rebuiltCaps[i + 1]) rebuiltCaps[i].end = Math.min(rebuiltCaps[i].end, rebuiltCaps[i + 1].start);
}
doc.captions = rebuiltCaps.filter((c) => c.end > c.start);

// 5 Badge cố định 1 vị trí duy nhất góc trên phải (căn phải an toàn không tràn mép)
const badges = [
  { num: '#1', label: 'KEIN SCHMERZ', alert: true },  // s01
  { num: '#2', label: 'BAMBUS-SUCHT' },               // s02a
  { num: '#2', label: 'BAMBUS-SUCHT' },               // s02b
  { num: '#3', label: 'ZWILLINGE' },                  // s03
  { num: '#4', label: 'KAMPF-TECHNIK', alert: true }, // s04
  { num: '#5', label: 'VOLL-SERVICE' },               // s05a
  { num: '#5', label: 'VOLL-SERVICE', alert: true },  // s05b
];

for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = (i === doc.shots.length - 1) ? doc.total : shift(shot.end);
  shot.graphic = slug;
  shot.source = null; // Nhất quán 100%: không bật Quelle lẻ loi (mọi nguồn ghi đủ trong sources.md)
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'factBadge', at: shot.start, ...badges[i] },
  ];
  for (const effect of shot.params.fx) {
    if (i === 0 && effect.at <= 0.06) effect.at = 0.02;
    else effect.at = shift(effect.at);
  }
}

// Raw Audio thật (0 % SFX hoạt hình giả/lố):
// 1. 0:00.28: Tiếng rơi bụp mềm tự nhiên trên đất đúng khoảnh khắc gấu chạm đất (-12 dB)
// 2. #2 BAMBUS-SUCHT: Lót nhẹ âm thanh ASMR nhai tre rộp rộp thật (-16 dB) tăng cảm giác chân thực, không lấn lời đọc
audio.shortsSfx = [
  { tag: 'raw_fall_thud', file: `audio/wilde-typen/${slug}/raw-fall-thud.wav`, t: 0.28, db: -12 },
  { tag: 'raw_bamboo_crunch', file: `audio/wilde-typen/${slug}/raw-bamboo-crunch.wav`, t: round(shift(marks.c02Start) + 0.05), db: -16 },
];

// Nhạc nền Pixabay Sneaky Mischief (120 BPM, -21 dB):
// - Vào nhẹ ngay sau tiếng ngã đầu 0:00.38
// - Nhấn nhịp trước câu chốt #5 (ngay sau "Keine Eile."): DÌM NHẸ nhạc xuống ~ -12 dB (0.25x) trong 0.35s
//   rồi đẩy mượt trở lại khi vào "Und trotzdem..." (không cắt trắng cụt phách)
// - Fade-out mượt và tự nhiên trong đúng 0.50s cuối, về hẳn im lặng mềm mại trước frame cuối 0.05s!
const dipEnd = round(shift(marks.undAt) - 0.02);
const dipStart = round(dipEnd - 0.35);
const silentEnd = round(doc.total - 0.05);
const fadeOutStart = round(silentEnd - 0.50);

Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.19,
  filter: `volume='if(lt(t,0.38),0,if(lt(t,0.60),(t-0.38)/0.22,if(between(t,${dipStart},${dipEnd}),0.25,if(gt(t,${silentEnd}),0,if(gt(t,${fadeOutStart}),max(0,(${silentEnd}-t)/0.50),if(between(t,${dipEnd},${round(dipEnd + 0.20)}),0.25+0.75*(t-${dipEnd})/0.20,1))))))':eval=frame`,
});
audio.duck = { threshold: 0.045, ratio: 2.5, attack: 18, release: 280 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất tệp phụ đề mềm tiếng Đức .de.srt bắt buộc khớp 100 % timeline cuối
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
      if (words.length) { words.at(-1).text += ` ${token}`; flush(); }
      continue;
    }
    words.push({ ...cue.words[i++], text: token });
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
  if (text.length <= 40) return text;
  const mid = text.length / 2;
  const breaks = [...text.matchAll(/ /g)];
  const split = breaks.reduce((best, m) => Math.abs(m.index - mid) < Math.abs(best - mid) ? m.index : best, 0);
  return `${text.slice(0, split)}\n${text.slice(split + 1)}`;
}
const srtTime = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',');
const srt = subtitles.map(({ start, end, text }, i) => {
  const next = subtitles[i + 1]?.start ?? doc.total;
  const stop = Math.min(Math.max(end, start + 0.50), next - 0.02, doc.total);
  return `${i + 1}\n${srtTime(start)} --> ${srtTime(stop)}\n${text}\n`;
}).join('\n');
writeFileSync(`${out}.de.srt`, srt, 'utf8');

console.log(`Der Panda FINAL · ${doc.total}s (#1 kết thúc@${doc.shots[0].end}s | Uhr@${uhrEndShifted}s + ${round(doc.total - uhrEndShifted)}s đuôi mượt) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`Mốc chính: BambooASMR@${round(shift(marks.c02Start) + 0.05)}s (-16 dB) · Dip -12dB@${dipStart}–${dipEnd}s (0.35s) · FadeOut@${fadeOutStart}–${silentEnd}s (0.50s → im lặng 0.05s cuối)`);
console.log('Mốc chụp kiểm tra: ' + doc.shots.map((s) => round(s.start + (s.end - s.start) * 0.52)).join(','));
