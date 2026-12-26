import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'kaenguru';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.22; // 0:00.0–0:00.5 giữ âm môi trường thật, VO vào ngay nhịp 0:00.22!
const openingPad = round(voiceStart - 0.24);
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// 1. Cắt lặng thừa (giữ nguyên tốc độ giọng Joerg 1.00x tự nhiên) + chỉnh nhạc Pixabay Sneaky Mischief 120 BPM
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
for (const [cue, { end, cuts }] of Object.entries(edit.voice)) {
  const from = [0, ...cuts.map(([, stop]) => stop)];
  const to = [...cuts.map(([start]) => start), end];
  const segments = from.map((s, i) => `[0:a]atrim=start=${s}:end=${to[i]},asetpts=PTS-STARTPTS[v${i}]`);
  const inputs = from.map((_, i) => `[v${i}]`).join('');
  const tempoFilter = tempo !== 1 ? `,atempo=${tempo}` : '';
  const concat = `${inputs}concat=n=${from.length}:v=0:a=1${tempoFilter}[out]`;
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-filter_complex', [...segments, concat].join(';'), '-map', '[out]', '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atempo=${edit.music.targetBpm / edit.music.sourceBpm},atrim=start=0.19,asetpts=PTS-STARTPTS`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

const pop = (at, parts, size = 114, y = 260) => ({ type: 'pop', at, parts, size, y });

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

  const waterSwitchAt = at('c04', 'brusttief', -0.05);
  const rueckEnd = wordEnd('c05', 'rückwärts');

  marks = {
    c01Start: start('c01'),
    c02Start: start('c02'),
    c03Start: start('c03'),
    c04Start: start('c04'),
    c04End: end('c04'),
    c05Start: start('c05'),
    rueckEnd,
    c06Start: start('c06'),
  };

  return {
    scenes: [
      // s01 (0:00 → c02): #1 GYM-BRO — Chuột túi đỏ cơ bắp gồng ngực & bắp tay (Vertical Cinema Frame sắc nét)
      video(0, 'gym_buff', 0.1, [0.50, 0.50], [1.00, 1.015]),
      // s02 (c02 → c03): #2 BOXKAMPF — Hai con chuột túi đấm nhau giữa đường phố Úc (16:9 Cinema Frame giữ trọn 2 con & đường phố)
      video(start('c02'), 'street_fight', 0.1, [0.50, 0.50], [1.00, 1.015]),
      // s03 (c03 → c04): #3 5. BEIN — Slow-mo chống toàn thân lên đuôi tung cú đá song phi (16:9 Cinema Frame giữ trọn đuôi & chân)
      video(start('c03'), 'tail_kick', 0.1, [0.50, 0.50], [1.00, 1.015]),
      // s04a (c04 → @brusttief): #4 WASSERFALLE — Cận cảnh chuột túi ngập ngang ngực nhìn thẳng rợn người (Cinema Frame 6:5)
      video(start('c04'), 'water_close', 0.05, [0.50, 0.50], [1.00, 1.015]),
      // s04b (@brusttief → c05): #4 WASSERFALLE — Chuột túi đứng chờ giữa đập nước Úc (16:9 Cinema Frame sắc nét)
      video(waterSwitchAt, 'water_dam', 0.1, [0.50, 0.50], [1.00, 1.015]),
      // s05 (c05 → c06): #5A KEIN ZURÜCK — Chuột túi đỏ phóng vút qua thảo nguyên Úc (16:9 Cinema Frame giữ trọn thân & đuôi)
      video(start('c05'), 'jump_outback', 0.1, [0.50, 0.50], [1.00, 1.015]),
      // s06 (c06 → hết): #5B KEIN ZURÜCK — Cận mặt 4K sắc nét nhìn thẳng ngơ ngác (Full 9:16 4K!) + "KÖRPERLICH UNMÖGLICH."
      video(start('c06'), 'stare_4k', 0.2, [0.35, 0.45], [1.00, 1.04],
        [pop(start('c06'), [['KÖRPERLICH', 'w'], ['UNMÖGLICH.', 'y']], 114, 290)]),
    ],
    sfx: [],
  };
});

// Hậu xử lý: dịch mốc theo openingPad, gắn Logo + 5 Badge góc trên phải an toàn, 3 lớp âm thanh thật (0 SFX giả) & Zero Outro Loop (0.20s)
const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(t + openingPad);

doc.total = shift(doc.total);
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0; // Zero Outro — chừa đúng 0.20s tròn chữ cuối ăn Loop mượt về 0:00
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}

// Xây cụm phụ đề gọn (ngắt đúng dấu chấm, dấu phẩy, hai chấm, gạch ngang –), ẩn phụ đề nhỏ ở c06 vì có chữ chốt lớn KÖRPERLICH UNMÖGLICH.
const breakBefore = new Set(['und', 'um', 'aber']);
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  if (cue.id === 'c06') continue;
  let words = [];
  for (let i = 0; i < cue.words.length; i++) {
    const word = cue.words[i];
    const next = cue.words[i + 1];
    words.push(word);
    const nextNorm = next?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const clauseBreak = next && breakBefore.has(nextNorm) && words.length >= 2;
    if (next && !clauseBreak && !/[.?!,:][”»“"]?$/.test(word.text) && words.length < 4 &&
      words.map(({ text }) => text).join(' ').length + next.text.length < 25) continue;
    rebuiltCaps.push({
      start: shift(cue.start + words[0].start),
      end: Math.min(doc.total, shift(Math.min(cue.end + 0.16, cue.start + words.at(-1).end + 0.24))),
      words: words.map(({ text, start }) => ({ text, start: shift(cue.start + start) })),
    });
    words = [];
  }
}
for (let i = 0; i < rebuiltCaps.length; i++) {
  if (rebuiltCaps[i + 1]) rebuiltCaps[i].end = Math.min(rebuiltCaps[i].end, rebuiltCaps[i + 1].start);
}
doc.captions = rebuiltCaps.filter((c) => c.end > c.start);

// 5 Badge chuẩn kịch bản (đều <= 14 ký tự, căn phải 44px an toàn 100%)
const badges = [
  { num: '#1', label: 'GYM-BRO', alert: true },       // s01
  { num: '#2', label: 'BOXKAMPF', alert: true },      // s02
  { num: '#3', label: '5. BEIN' },                    // s03
  { num: '#4', label: 'WASSERFALLE', alert: true },   // s04a
  { num: '#4', label: 'WASSERFALLE', alert: true },   // s04b
  { num: '#5', label: 'KEIN ZURÜCK' },                // s05
  { num: '#5', label: 'KEIN ZURÜCK', alert: true },   // s06
];

for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = shift(shot.end);
  shot.graphic = slug;
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'factBadge', at: shot.start, ...badges[i] },
  ];
  for (const effect of shot.params.fx) effect.at = shift(effect.at);
}

// Lớp âm thanh 2: Raw Audio / Real Field Ambience thật (0 SFX đấm giả/hoạt hình!)
// - 0:00.0–0:00.8 & cảnh #1: tiếng gió/môi trường ngoài trời thật (-14 dB, rõ hơn ở 0:00–0:00.8)
// - Cảnh #2 (BOXKAMPF): tiếng sột soạt / va chạm bước chân trên nền đất thật (-12 dB)
// - Cảnh #4 (WASSERFALLE): tiếng nước đập/lội thật (-14 dB)
audio.shortsSfx = [
  { tag: 'amb_wind_open', file: `audio/wilde-typen/${slug}/amb-wind-open.wav`, t: 0, db: -11 },
  { tag: 'amb_street_scuffle', file: `audio/wilde-typen/${slug}/amb-street-scuffle.wav`, t: shift(marks.c02Start), db: -12 },
  { tag: 'amb_tail_wind', file: `audio/wilde-typen/${slug}/amb-tail-wind.wav`, t: shift(marks.c03Start), db: -15 },
  { tag: 'amb_water_real', file: `audio/wilde-typen/${slug}/amb-water-real.wav`, t: shift(marks.c04Start), db: -14 },
];

// Lớp âm thanh 3: Nhạc nền Pixabay Sneaky Mischief (120 BPM, -21 dB),
// - Hạ nhẹ thêm -2 dB (~0.78x) ở cảnh #4 (WASSERFALLE) cho cảm giác rợn hài hước
// - NGẮT HẲN 0,50 GIÂY ngay sau "rückwärts?" để miếng hài khô "Körperlich unmöglich." thấm trọn!
// - Zero Outro: không fade-out cuối để lặp mượt về 0:00
const c04S = shift(marks.c04Start);
const c04E = shift(marks.c04End);
const dropStart = round(shift(marks.rueckEnd) + 0.02);
const dropEnd = round(dropStart + 0.50);

Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.19,
  filter: `volume='if(lt(t,0.18),0,if(lt(t,0.42),(t-0.18)/0.24,if(between(t,${dropStart},${dropEnd}),0,if(gt(t,${dropEnd}),0.55*min(1,(t-${dropEnd})/0.18),if(between(t,${c04S},${c04E}),0.78,1)))))':eval=frame`,
});
audio.duck = { threshold: 0.045, ratio: 2.6, attack: 18, release: 300 };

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
  const stop = Math.min(Math.max(end, start + 0.55), next - 0.02, doc.total);
  return `${i + 1}\n${srtTime(start)} --> ${srtTime(stop)}\n${text}\n`;
}).join('\n');
writeFileSync(`${out}.de.srt`, srt, 'utf8');

console.log(`Das Känguru · ${doc.total}s (Zero Outro 0.20s Loop) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`Mốc chính: #2@${shift(marks.c02Start)}s · #3@${shift(marks.c03Start)}s · #4(dip -23dB)@${c04S}–${c04E}s · Drop 0.50s@${dropStart}–${dropEnd}s · Punchline@${shift(marks.c06Start)}s`);
console.log('Mốc chụp kiểm tra: ' + doc.shots.map((s) => round(s.start + (s.end - s.start) * 0.55)).join(','));
