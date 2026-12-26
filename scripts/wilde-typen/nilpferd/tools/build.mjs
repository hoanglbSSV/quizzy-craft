import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'nilpferd';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.44; // 0:00.00 đập tiếng hà mã thật trước; VO vào 0:00.44
const openingPad = round(voiceStart - 0.24);
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// 1. Cắt lặng thừa + tăng tốc nhẹ (WSOLA atempo giữ nguyên cao độ giọng) + chỉnh nhạc 122 BPM không lặng đầu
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

// Nhạc nền Pixabay Sneaky Mischief 122 BPM, bỏ 0.19s lặng đầu để đập phách ngay 0:00
encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atempo=${edit.music.targetBpm / edit.music.sourceBpm},atrim=start=0.19,asetpts=PTS-STARTPTS`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

const pop = (at, parts, size = 136, y = 275) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0) => round(mark(id, word) + offset);
  const start = (id) => cues[id].start;
  const video = (s, bg, from, focus, zoom, fx = [], label = null) => ({ start: s, bg, from, focus, zoom, fx, label });
  const still = (s, bg, focus, zoom, fx = [], label = null) => ({ start: s, bg, focus, zoom, fx, label });

  const tobuAt = at('c01', 'Sonst', -0.06);
  const propAt = at('c01', 'Kot-Propeller', -0.18);
  const chewAt = at('c02', 'Nilpferd-Babys', -0.08);
  const jogAt = at('c03', 'joggen', -0.18);
  const crunchAt = at('c04', 'Weg', -0.10);
  const skinVidAt = at('c05', 'Klingt', -0.06);
  const yawnAt = at('c05', 'ist', -0.05);

  marks = {
    propAt,
    jogAt,
    crunchAt,
    yawnAt,
  };

  return {
    scenes: [
      // s01 (0:00 → ~2.6s): Trọn vẹn cảnh hà mã đầu–đuôi + luồng phun cánh quạt rực nắng!
      video(0, 'poop_spray', 0.25, [0.5, 0.5], [1.0, 1.02],
        [pop(0.02, [['WENN ES WEDELT:', 'w'], ['RENN!', 'r']], 116, 265)]),
      // s02 (~2.6s → c02): Trọn vẹn cảnh hà mã sở thú Nhật Bản (Tobu Zoo) vẩy đuôi phun phân!
      video(tobuAt, 'poop_tobu', 0.4, [0.5, 0.5], [1.0, 1.02]),
      // s03 (c02 → @Nilpferd-Babys): Trọn vẹn 2 con cá sấu lớn nằm im + hà mã tiến tới!
      video(start('c02'), 'croc_panic', 0.2, [0.5, 0.5], [1.0, 1.02]),
      // s04 (@Nilpferd-Babys → c03): Trọn vẹn toàn thân cá sấu + hà mã con cúi xuống gặm đuôi!
      video(chewAt, 'croc_chew', 0.2, [0.5, 0.5], [1.0, 1.02]),
      // s05 (c03 → @joggen): Trọn vẹn toàn thân hà mã bước nặng nề dưới đáy bể nước trong vắt!
      video(start('c03'), 'uw_walk', 0.3, [0.5, 0.5], [1.0, 1.02]),
      // s06 (@joggen → c04): Hà mã bật chân joggen lao thẳng vào camera dưới đáy nước!
      video(jogAt, 'uw_jog', 0.4, [0.5, 0.5], [1.0, 1.02]),
      // s07 (c04 → @Weg): Trọn vẹn cảnh nhân viên sở thú ném nguyên quả dưa hấu vào miệng hà mã!
      video(start('c04'), 'melon_toss', 0.3, [0.5, 0.5], [1.0, 1.02]),
      // s08 (@Weg → c05): POV cận mặt nghiền nát nguyên quả dưa hấu trong 1 cú đớp!
      video(crunchAt, 'melon_pov', 0.75, [0.5, 0.5], [1.0, 1.02],
        [pop(crunchAt, [['1 SEKUNDE!', 'y']], 124, 305)]),
      // s09 (c05 → @Klingt): Ảnh chụp thật cận cảnh da hà mã bóng ánh hồng rực dưới nắng
      still(start('c05'), 'pink_skin', [0.5, 0.5], [1.0, 1.02]),
      // s10 (@Klingt → @ist): Video 4K đàn hà mã phơi nắng da bóng ánh hồng
      video(skinVidAt, 'skin_4k', 0.4, [0.5, 0.5], [1.0, 1.02]),
      // s11 (@ist → hết): Video 4K bình minh châu Phi — trọn cảnh hà mã há miệng 150° (Zero Outro Loop!)
      video(yawnAt, 'yawn_4k', 0.3, [0.5, 0.5], [1.0, 1.02],
        [pop(yawnAt, [['PANZER', 'w'], ['AFRIKAS!', 'y']], 118, 265)]),
    ],
    sfx: [],
  };
});

// Hậu xử lý: dịch mốc theo openingPad, gắn logo kênh + thẻ số #1..#5 + rung + SFX chuyên biệt + Seamless Loop
const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(t + openingPad);

doc.total = shift(doc.total);
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0; // Zero Outro — cắt cụt nối mượt về 0:00
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}
for (const cap of doc.captions) {
  cap.start = shift(cap.start);
  cap.end = Math.min(doc.total, shift(cap.end));
  for (const w of cap.words) w.start = shift(w.start);
}

const badges = [
  { num: '#1', label: 'KOT-PROPELLER', alert: true },  // s01
  { num: '#1', label: 'KOT-PROPELLER', alert: true },  // s02
  { num: '#2', label: 'KROKO-PANIK' },                 // s03
  { num: '#2', label: 'SCHWANZ-SNACK' },               // s04
  { num: '#3', label: 'NICHT SCHWIMMEN' },             // s05
  { num: '#3', label: 'FLUSS-JOGGEN' },                // s06
  { num: '#4', label: 'WASSERMELONE' },                // s07
  { num: '#4', label: '1 SEKUNDE!', alert: true },     // s08
  { num: '#5', label: 'ROSA SONNENCREME' },            // s09
  { num: '#5', label: 'ROSA SONNENCREME' },            // s10
  { num: '#5', label: 'PANZER', alert: true },         // s11
];

for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = shift(shot.end);
  shot.graphic = slug;
  shot.params.custom = [
    { kind: 'brand' },
    { kind: 'factBadge', at: shot.start, ...badges[i] },
  ];
  for (const effect of shot.params.fx) {
    if (i === 0 && effect.at <= 0.05) effect.at = 0.02;
    else effect.at = shift(effect.at);
  }
}

const shot = (idx) => doc.shots[idx - 1];
// s01: rung nhẹ khung hình ngay 0:00 lúc đập tiếng hà mã thật
shot(1).shake = [{ at: 0.02, amp: 14, dur: 0.36 }];
// s08: rung mạnh + flash trắng sáng khoảnh khắc RẮC! nghiền nát dưa hấu (giây 1.0 sau đầu s08 khớp lúc hàm khép!)
const crunchImpact = round(shot(8).start + 0.85);
shot(8).shake = [{ at: crunchImpact, amp: 20, dur: 0.34 }];
shot(8).params.custom.push({ kind: 'flash', at: crunchImpact });
// s11: rung nhẹ lúc chốt PANZER AFRIKAS!
shot(11).shake = [{ at: shot(11).start, amp: 12, dur: 0.28 }];

for (const drop of doc.comedyDrops || []) drop.t = shift(drop.t);
for (const sound of audio.shortsSfx || []) sound.t = shift(sound.t);

// Gắn 4 SFX đặc thù 48kHz của tập Nilpferd:
audio.shortsSfx = audio.shortsSfx || [];
audio.shortsSfx.push(
  { tag: 'hippo_hook', file: `audio/wilde-typen/${slug}/hook-hippo.wav`, t: 0, db: -4 },
  { tag: 'propeller_spin', file: `audio/wilde-typen/${slug}/propeller-spin.wav`, t: shift(marks.propAt), db: -14 },
  { tag: 'underwater_stomp', file: `audio/wilde-typen/${slug}/underwater-stomp.wav`, t: shift(marks.jogAt), db: -13 },
  { tag: 'watermelon_crunch', file: `audio/wilde-typen/${slug}/watermelon-crunch.wav`, t: crunchImpact, db: -11 },
);
audio.shortsSfx.sort((a, b) => a.t - b.t);

// Nhạc nền Pixabay Sneaky Mischief 122 BPM:
// - Vào sau tiếng hà mã hook 0:00.42 (fade-in nhanh 0.22s)
// - 2 cú cắt trắng 0.36s trước câu twist (#3 joggen) và trước câu chốt (#5 Panzer Afrikas)
// - KHÔNG fade-out cuối (Seamless Loop về 0:00!)
const d1End = shift(marks.jogAt);
const d1Start = round(d1End - 0.36);
const d2End = shift(marks.yawnAt);
const d2Start = round(d2End - 0.38);

Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.22,
  filter: `volume='if(lt(t,0.42),0,min(1,(t-0.42)/0.22))*(1-between(t,${d1Start},${d1End}))*(1-between(t,${d2Start},${d2End}))':eval=frame`,
});
audio.duck = { threshold: 0.05, ratio: 2.6, attack: 18, release: 300 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất tệp phụ đề mềm tiếng Đức .de.srt bắt buộc khớp timeline cuối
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
  const stop = Math.min(Math.max(end, start + 0.65), next - 0.02, doc.total);
  return `${i + 1}\n${srtTime(start)} --> ${srtTime(stop)}\n${text}\n`;
}).join('\n');
writeFileSync(`${out}.de.srt`, srt, 'utf8');

console.log(`Nilpferd · ${doc.total}s (Seamless Loop, outro 0.12s) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`Mốc chính: Prop@${shift(marks.propAt)}s · Drop1@${d1Start}–${d1End}s · Crunch@${crunchImpact}s · Drop2@${d2Start}–${d2End}s`);
console.log('Mốc chụp kiểm tra: ' + doc.shots.map((s) => round(s.start + (s.end - s.start) * 0.58)).join(','));
