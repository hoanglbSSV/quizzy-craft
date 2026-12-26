// Builder Short 9:16 cho Wilde Typen · Der Pinguin (Format C · ~13.0s · 100% VIDEO THẬT · 0% STILL)
// - Hook 0:00.00–0:00.38 đập SFX tiếng đại bàng vàng thật (Aquila chrysaetos), c01 vào tại 0.36s → khóa Hook s01 <= 3.15s!
// - Nhạc 2-track sạch Content ID: Track A (Ovrsoull #454726 epic trailer) → cắt trắng 0.40s sạch tuyệt đối → Track B (Sneaky Mischief #382647 pizzicato) → fade-out mượt 0.45s cuối về im lặng trước 0.05s!
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'pinguin';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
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

// 1. Cắt gọn khoảng lặng đuôi thừa 5 cue VO Joerg + tăng nhẹ bass ấm cho nửa 1 trailer (c01–c02)
for (const [cue, { end, eq }] of Object.entries(edit.voice)) {
  const af = `atrim=start=0:end=${end},asetpts=PTS-STARTPTS${eq ? `,${eq}` : ''}`;
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', af, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

// 2. Tạo placeholder music.mp3 nếu chưa có để buildShort() tính mốc chính xác trước, rồi render lại music.mp3 2-track chuẩn xác!
const trackA = 'audio/wilde-typen/schuhschnabel/ovrsoull-investigative-pulse-454726.mp3';
const trackB = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
const musicDst = `${audioOut}/music.mp3`;
if (!existsSync(musicDst)) {
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', trackB, '-t', '16', '-c:a', 'libmp3lame', '-q:a', '2', musicDst]);
}

const pop = (at, parts, size = 112, y = 275) => ({ type: 'pop', at, parts, size, y });
let marks = {};

const data = buildShort(slug, (mark, cues) => {
  const start = (id) => cues[id].start;
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const video = (s, bg, from, focus, zoom, fx = []) => ({ start: s, bg, from, focus, zoom, fx });

  const immerAt = at('c04', 'Immer', -0.04);
  marks = {
    c01Start: start('c01'),
    c02Start: start('c02'),
    c03Start: start('c03'),
    c04Start: start('c04'),
    immerAt,
    c05Start: start('c05'),
  };

  return {
    scenes: [
      // s01 (0:00.00–c02 · Hook ≤ 3.15s): Đại bàng nâu sải cánh rộng lượn trên trời xanh + zoom-in nhẹ 1.00→1.06 trên video động
      video(0, 's01_steinadler', 0.0, [0.50, 0.50], [1.00, 1.06], [
        pop(0.36, [['KÖNIG DER', 'w'], ['LÜFTE!', 'y']], 110, 260),
      ]),
      // s02 (c02–c03 · Build-up): Wanderfalke 4K lao vút qua trời xanh & sườn núi xanh + WELTREKORD!
      video(start('c02'), 's02_wanderfalke', 0.0, [0.50, 0.50], [1.00, 1.05], [
        pop(at('c02', '320', -0.04), [['WELTREKORD!', 'y']], 112, 295),
      ]),
      // s03 (c03–c04 · Cú bẻ lái sau 0.40s im lặng): Chim cánh cụt Adélie đi lạch bạch ngố tàu trên tuyết sáng
      video(start('c03'), 's03_pinguin_walk', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s04a (c04 nửa 1 · Null Flugstunden.): Chim cánh cụt Hoàng đế 4K dang 2 cánh vẫy vẫy bất lực
      video(start('c04'), 's04a_pinguin_wing', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s04b (c04 nửa 2 · Immer im Frack.): Cận mặt trước 4K đứng thẳng mặc Frack + ELEGANZ PUR! đúng trigger: "Frack"
      video(immerAt, 's04b_pinguin_frack', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c04:@Frack', parts: [['ELEGANZ PUR!', 'y']], size: 112, y: 295 },
      ]),
      // s05 (c05 + 0.65s đuôi động · Und rutscht auf dem Bauch.): Cận 4K đổ ập sấp bụng & đạp chân trượt vèo vèo tới hết frame cuối!
      video(start('c05'), 's05_pinguin_slide', 0.0, [0.50, 0.50], [1.00, 1.05], []),
    ],
    sfx: [],
  };
});

// 3. Gắn đồ họa chuyên biệt `pinguin` (logo góc trên trái + badge cố định góc trên phải, 0% lặp chữ 3 lớp)
const { doc, audio } = data;
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

const badges = [
  { text: 'RAUBVOGEL', epic: true },  // s01
  { text: 'JAGDFLUG',  epic: true },  // s02
  { text: 'ABFAHRT!',  epic: false }, // s03
  { text: 'ABFAHRT!',  epic: false }, // s04a
  { text: 'ABFAHRT!',  epic: false }, // s04b
  { text: 'ABFAHRT!',  epic: false }, // s05
];

for (const [i, shot] of doc.shots.entries()) {
  shot.graphic = slug;
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'badge', at: shot.start, ...badges[i] },
  ];
}

// 4. Dựng file nhạc 2-track chuẩn Format C:
//    - 0.00–0.32s: chừa gọn cho tiếng đại bàng vàng kêu ở 0:00.0–0:00.40 rồi Track A epic bật mạnh!
//    - Track A (0.32s → cutA): Ovrsoull #454726 đoạn cao trào 90.2s, dày bass trailer, cắt gắt tại cutA
//    - Khoảng lặng vàng 0.40s (cutA → startB): CẮT TRẮNG NHẠC HOÀN TOÀN 0.40s trước "Und dann der Pinguin."
//    - Track B (startB → doc.total): Sneaky Mischief #382647 pizzicato hài khô, fade-out mượt 0.45s cuối về im lặng hoàn toàn trước 0.05s!
const startA = 0.30;
const startB = round(marks.c03Start - 0.02);
const cutA = round(startB - 0.40);
const durA = round(cutA - startA);
const durB = round(doc.total - startB);
const fadeEndB = round(Math.max(0.50, durB - 0.05));
const fadeStartB = round(Math.max(0.05, fadeEndB - 0.45));

const musicFilter = [
  `anullsrc=r=44100:cl=stereo,atrim=0:${startA}[lead]`,
  `[0:a]atrim=start=90.2:end=${round(90.2 + durA)},asetpts=PTS-STARTPTS,equalizer=f=75:t=q:w=1.2:g=3.5,volume=1.38,afade=t=in:st=0:d=0.08,afade=t=out:st=${round(durA - 0.04)}:d=0.04[a]`,
  `anullsrc=r=44100:cl=stereo,atrim=0:0.40[sil]`,
  `[1:a]atrim=start=0.19:end=${round(0.19 + durB + 0.1)},asetpts=PTS-STARTPTS,volume=0.95,afade=t=in:st=0:d=0.04,volume='if(gt(t,${fadeEndB}),0,if(gt(t,${fadeStartB}),(${fadeEndB}-t)/0.45,1))':eval=frame[b]`,
  `[lead][a][sil][b]concat=n=4:v=0:a=1[m]`,
].join(';');

execFileSync(ffmpeg, [
  '-y', '-loglevel', 'error', '-i', trackA, '-i', trackB,
  '-filter_complex', musicFilter, '-map', '[m]',
  '-ar', '44100', '-ac', '2', '-c:a', 'libmp3lame', '-q:a', '2', musicDst,
]);

// 5. SFX: Tiếng đại bàng vàng thật ở 0:00.00 + hơi gió núi thật siêu nhẹ ở khoảng lặng vàng (nếu có sẵn)
audio.shortsSfx = [
  { tag: 'hook_eagle', file: `audio/wilde-typen/${slug}/hook-eagle.wav`, t: 0.0, db: -12 },
];
if (existsSync('audio/wilde-typen/manul/raw-wind-breath.wav')) {
  audio.shortsSfx.push({
    tag: 'raw_wind_breath',
    file: 'audio/wilde-typen/manul/raw-wind-breath.wav',
    t: round(cutA - 0.04),
    db: -20,
  });
}

Object.assign(audio.music, {
  file: musicDst,
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.21,
  filter: null, // Toàn bộ envelope Track A → 0.40s im lặng → Track B → fade-out 0.45s cuối đã bake chính xác trong music.mp3
});
audio.duck = { threshold: 0.045, ratio: 2.4, attack: 16, release: 260 };

writeFileSync(`${out}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);

console.log(`✔ PINGUIN (Format C) READY · ${doc.total}s · Hook s01=${doc.shots[0].end}s · Nhạc: Track A ${startA}–${cutA}s | Cắt trắng 0.40s (${cutA}–${startB}s) | Track B ${startB}–${doc.total}s (fade-out 0.45s trước 0.05s)`);
