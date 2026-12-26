import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'manul';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.10; // VO nửa 1 vào gần ngay 0:00 để đập nhịp trailer dứt khoát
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

// 1. Chuẩn bị 5 cue VO (giữ nguyên tốc độ tự nhiên 1.00x, cắt lặng đuôi, tăng nhẹ bass ấm cho nửa 1 trailer c01–c02)
for (const [cue, { end, cuts, eq }] of Object.entries(edit.voice)) {
  const from = [0, ...cuts.map(([, stop]) => stop)];
  const to = [...cuts.map(([start]) => start), end];
  const segments = from.map((s, i) => `[0:a]atrim=start=${s}:end=${to[i]},asetpts=PTS-STARTPTS[v${i}]`);
  const inputs = from.map((_, i) => `[v${i}]`).join('');
  const eqFilter = eq ? `,${eq}` : '';
  const concat = `${inputs}concat=n=${from.length}:v=0:a=1${eqFilter}[out]`;
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-filter_complex', [...segments, concat].join(';'), '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

// 2. Tạo file nhạc nền 2-track tách biệt 100% Pixabay Music (không Content ID):
//    - Track A (0:00.00 → ~5.72s): Ovrsoull Dark Cinematic Investigative Pulse (#454726), trích đoạn cao trào 90.2s, tăng bass uy lực (-17 dB)
//    - Khoảng lặng vàng (0.40s): NGẮT HẲN Track A (5.72s → 6.12s) để cú bẻ lái bật rõ
//    - Track B (~6.12s → hết): Backgroundmusicmaster Sneaky Mischief (#382647) pizzicato hài khô (-20 dB), fade-out mượt 0.25s cuối
const trackA = 'audio/wilde-typen/schuhschnabel/ovrsoull-investigative-pulse-454726.mp3';
const trackB = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
const musicDst = `${audioOut}/music.mp3`;

// Tạm tạo placeholder music.mp3 nếu chưa có để buildShort() chạy lấy mốc chính xác trước, rồi build lại music.mp3 theo đúng mốc thật!
if (!existsSync(musicDst)) {
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', trackB, '-t', '16', '-c:a', 'libmp3lame', '-q:a', '2', musicDst]);
}

const pop = (at, parts, size = 116, y = 265) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const start = (id) => cues[id].start;
  const end = (id) => cues[id].end;
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const wordEnd = (id, word, occ = 1) => {
    const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const w = cues[id].words.filter((item) => norm(item.text) === norm(word))[occ - 1];
    if (!w) throw new Error(`Thiếu mốc cuối từ ${id} · ${word}`);
    return round(cues[id].start + w.end);
  };
  const video = (s, bg, from, focus, zoom, fx = [], label = null) => ({ start: s, bg, from, focus, zoom, fx, label });

  const bergeEnd = wordEnd('c02', 'Berge');
  const fuerAt = at('c05', 'für', -0.06);
  const punchAt = at('c05', 'warme', 0.36); // ~13.50s: chuyển punch-in nhanh sang mặt Manul đang liếm môi lườm camera!
  const pfotenEnd = wordEnd('c05', 'Pfoten');

  marks = {
    c01Start: start('c01'),
    c02Start: start('c02'),
    bergeEnd,
    c03Start: start('c03'),
    c04Start: start('c04'),
    c05Start: start('c05'),
    fuerAt,
    punchAt,
    pfotenEnd,
  };

  return {
    scenes: [
      // s01 (0:00 → c02): Hook ngầu #1 — Hổ Bengal 4K dọc bước đều mượt mà + Ken Burns zoom-in liên tục 1.00 → 1.08
      video(0, 'tiger_walk', 0.0, [0.50, 0.44], [1.00, 1.08]),
      // s02 (c02 → c03): Build-up ngầu #2 — Báo tuyết hoang dã bước trên sông băng (Cinema Frame 16:9 nền mờ, sạch logo)
      video(start('c02'), 'snow_leopard', 0.1, [0.50, 0.50], [1.00, 1.04]),
      // s03 (c03 → c04): Cú bẻ lái ngáo ngơ — Manul 4K trong hộc gỗ + push-in mượt 1.00 → 1.08 (không đứng im pixel)
      video(start('c03'), 'manul_stare', 0.2, [0.50, 0.50], [1.00, 1.08],
        [pop(start('c03'), [['DER MANUL', 'y']], 124, 290)]),
      // s04 (c04 → c05): "Er ist rund. Er ist wütend." — Manul 4K tròn vo giữa tuyết quay mặt lườm gắt + push-in nhẹ
      video(start('c04'), 'manul_round', 0.05, [0.50, 0.50], [1.00, 1.05]),
      // s05a (c05 → ~13.50s): Cận cảnh 4K 2 bàn chân đặt lên đuôi + zoom-in mượt 1.00 → 1.10 khớp "warme Pfoten" + HAUPTSACHE WARM!
      video(start('c05'), 'manul_paws_cu', 0.05, [0.50, 0.50], [1.00, 1.10],
        [pop(fuerAt, [['HAUPTSACHE', 'w'], ['WARM!', 'y']], 116, 260)]),
      // s05b (~13.50s → 14.65s): Punch-in nhanh sang khuôn mặt cau có đang cử động thè lưỡi lườm camera + push-in mượt tới hết đuôi!
      video(punchAt, 'manul_tail_stare', 0.0, [0.50, 0.50], [1.02, 1.10],
        [pop(punchAt, [['HAUPTSACHE', 'w'], ['WARM!', 'y']], 116, 260)]),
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

const pfotenEndShifted = shift(marks.pfotenEnd);
// Kéo tổng thời lượng lên ~14.65s (+0.26s so với bản trước, chừa đủ đuôi chuyển động mượt sau chữ "Pfoten.")
doc.total = round(pfotenEndShifted + 0.60);
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0; // Loop mượt về 0:00 (cắt thẳng sang con Hổ)
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}

// Dựng cụm phụ đề gọn 2–4 từ tiếng Đức chuẩn Duden (giữ chuẩn gạch ngang – trong c05)
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  // Đưa dấu gạch ngang '–' bám vào cuối 'Schwanz' ở c05 theo đúng kịch bản chuẩn Duden
  const cueWords = cue.words.map((w) => ({ ...w }));
  if (cue.id === 'c05') {
    const sw = cueWords.find((w) => w.text.replace(/[^\p{L}]/gu, '').toLowerCase() === 'schwanz');
    if (sw && !sw.text.includes('–')) sw.text = `${sw.text} –`;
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
      end: Math.min(doc.total, shift(Math.min(cue.end + 0.12, cue.start + words.at(-1).end + 0.20))),
      words: words.map(({ text, start }) => ({ text, start: shift(cue.start + start) })),
    });
    words = [];
  }
}
for (let i = 0; i < rebuiltCaps.length; i++) {
  if (rebuiltCaps[i + 1]) rebuiltCaps[i].end = Math.min(rebuiltCaps[i].end, rebuiltCaps[i + 1].start);
}
doc.captions = rebuiltCaps.filter((c) => c.end > c.start);

// 5 Badge cố định cùng 1 vị trí góc trên phải (gọn trong mép phải, không tràn)
const badges = [
  { label: 'TIGER · 200 KG', epic: true },  // s01
  { label: 'SCHNEELEOPARD', epic: true },   // s02
  { label: 'DER MANUL', epic: false },      // s03
  { label: 'RUND & WÜTEND', epic: false },  // s04
  { label: 'MANUL · -50 °C', epic: false }, // s05a
  { label: 'MANUL · -50 °C', epic: false }, // s05b
];

for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = (i === doc.shots.length - 1) ? doc.total : shift(shot.end);
  shot.graphic = slug;
  shot.source = null; // Nhất quán 100%: không bật Quelle lẻ loi (mọi nguồn ghi đủ trong sources.md)
  // Pan nhẹ mượt cho shot hộc gỗ (s03) và shot cận bàn chân (s05a) để không đứng im pixel
  if (i === 2) { shot.motion.from = [-0.015, 0]; shot.motion.to = [0.015, -0.01]; }
  if (i === 4) { shot.motion.from = [0.02, 0]; shot.motion.to = [-0.02, 0.01]; }
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'badge', at: shot.start, ...badges[i] },
  ];
  for (const effect of shot.params.fx) effect.at = shift(effect.at);
}
// Ở s05b (punch-in cuối), giữ chữ HAUPTSACHE WARM! đã hiện sẵn từ cuối s05a (không pop lại từ đầu gây giật chữ)
if (doc.shots[5]?.params?.fx?.[0]) doc.shots[5].params.fx[0].at = doc.shots[5].start - 0.5;

// Nhịp cắt vàng 2-track nhạc nền Pixabay Music:
// - Track A chạy từ 0:00.00 đến cutA (ngay sau "Berge." + 0.08s), cắt gắt (fade 0.04s)
// - Khoảng lặng vàng 0.40s (cutA → startB): NGẮT HẲN nhạc, lót cực nhẹ hơi gió núi thật
// - Track B (Sneaky Mischief pizzicato) bật vào đúng startB (trước "Und dann gibt es den Manul." đúng 0.02s),
//   fade-out thật gọn mượt trong 0.28s cuối (doc.total - 0.28 → doc.total) để loop êm về nhạc căng Hổ ở 0:00!
const startB = round(shift(marks.c03Start) - 0.02);
const cutA = round(startB - 0.40);
const lenB = round(doc.total - startB + 0.15);
const fadeOutStartB = round(Math.max(0.2, (doc.total - startB) - 0.28));

const musicFilter = [
  // Track A: đoạn cao trào 90.2s của Ovrsoull #454726, dày bass trailer, to hơn Track B +3 dB (~1.42x)
  `[0:a]atrim=start=90.2:end=${round(90.2 + cutA)},asetpts=PTS-STARTPTS,equalizer=f=75:t=q:w=1.2:g=3.5,volume=1.38,afade=t=in:st=0:d=0.06,afade=t=out:st=${round(cutA - 0.04)}:d=0.04[a]`,
  // Khoảng lặng vàng 0.40s sạch tuyệt đối
  `anullsrc=r=44100:cl=stereo,atrim=0:0.40[sil]`,
  // Track B: Sneaky Mischief #382647 bỏ 0.19s lặng đầu, tươi tỉnh hài khô, fade-out gọn 0.28s cuối
  `[1:a]atrim=start=0.19:end=${round(0.19 + lenB)},asetpts=PTS-STARTPTS,volume=0.92,afade=t=in:st=0:d=0.04,afade=t=out:st=${fadeOutStartB}:d=0.28[b]`,
  `[a][sil][b]concat=n=3:v=0:a=1[m]`
].join(';');

execFileSync(ffmpeg, [
  '-y', '-loglevel', 'error', '-i', trackA, '-i', trackB,
  '-filter_complex', musicFilter, '-map', '[m]',
  '-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-q:a', '2', musicDst
]);

// Raw Audio: chỉ lót cực nhẹ 1 hơi gió núi thật đúng vùng khoảng lặng vàng (0% SFX hoạt hình/giả lố!)
audio.shortsSfx = [
  { tag: 'raw_wind_breath', file: `audio/wilde-typen/${slug}/raw-wind-breath.wav`, t: round(cutA - 0.05), db: -19 },
];

Object.assign(audio.music, {
  file: musicDst,
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.21,
  filter: null, // Toàn bộ envelope Track A → 0.40s im lặng → Track B → 0.25s fade-out đã dựng chuẩn trong music.mp3
});
audio.duck = { threshold: 0.045, ratio: 2.3, attack: 16, release: 260 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất tệp phụ đề mềm tiếng Đức .de.srt bắt buộc khớp 100% timeline cuối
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

console.log(`Manul (Format C) · ${doc.total}s (Pfoten kết thúc@${pfotenEndShifted}s + ${round(doc.total - pfotenEndShifted)}s đuôi mượt) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`Nhạc 2-track: Track A 0.00–${cutA}s | Im lặng vàng ${cutA}–${startB}s (0.40s) | Track B ${startB}–${doc.total}s (fade-out 0.25s cuối)`);
console.log('Mốc chụp kiểm tra: ' + doc.shots.map((s) => round(s.start + (s.end - s.start) * 0.55)).join(','));
