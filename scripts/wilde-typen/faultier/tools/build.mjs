// Builder Short 9:16 cho Wilde Typen · Das Faultier (Format B · ~23.2s · 9 VIDEO + 1 _still.mp4 = 10%)
// - Không viền đen (1080×608 + Full 9:16 dọc gốc cho Hook)
// - Mọi POP dùng triggerWord tự động bảo đảm sáng tối thiểu 1.05s (thân thiện tệp khán giả 55+)
// - Hook 0:00.0–0:00.42 đập tiếng nhai lá giòn thật; [COMEDY_DROP] dìm -12 dB 0.35s trước "Trotzdem"; fade-out mượt 0.45s cuối trước 0.05s!
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'faultier';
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

// 1. Cắt gọn lặng đuôi thừa 5 cue VO Joerg (giữ tốc độ 1.00x tự nhiên)
for (const [cue, { end }] of Object.entries(edit.voice)) {
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', `atrim=start=0:end=${end},asetpts=PTS-STARTPTS`, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

// 2. Nhạc nền plucky/sneaky (Sneaky Mischief #382647 sạch Content ID, đẩy nhẹ 1.02x, bỏ 0.19s lặng đầu)
encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atrim=start=${edit.music.trimStart ?? 0.19},asetpts=PTS-STARTPTS,atempo=${edit.music.tempo ?? 1.02}`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

let marks = {};

const data = buildShort(slug, (mark, cues) => {
  const start = (id) => cues[id].start;
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const clip = (s, bg, from, focus, zoom, fx = []) => ({ start: s, bg, from, focus, zoom, fx });

  const umAt = at('c02', 'um', -0.06);
  const laengerAt = at('c03', 'länger', -0.06);
  const genauAt = at('c04', 'genau', -0.05);
  const null2At = at('c05', 'Null', -0.04, 2);
  const trotzdemAt = at('c05', 'Trotzdem', -0.06);

  marks = { umAt, laengerAt, genauAt, null2At, trotzdemAt };

  return {
    scenes: [
      // s01 (0:00–c02 · Hook ≤ 3.2s): Full 9:16 dọc gốc — bộ lông phủ tảo xanh rêu + zoom-in nhẹ 1.00→1.06 trên video động
      clip(0, 's01_algen_hook', 0.0, [0.50, 0.45], [1.00, 1.06], [
        { type: 'pop', at: 0.40, parts: [['BIO-MANTEL!', 'y']], size: 112, y: 295 },
      ]),
      // s02 (#2a · bis zu 30 Tage): Cắt hẳn sang clip 4K quay thật cận mặt lười nhai lá xanh + KEINE EILE! (sáng tối thiểu 1.30s cho tệp 55+)
      clip(start('c02'), 's02_leaf_chew', 0.0, [0.50, 0.50], [1.00, 1.05], [
        { type: 'pop', triggerWord: 'c02:@30', minDuration: 1.30, parts: [['KEINE EILE!', 'y']], size: 112, y: 295 },
      ]),
      // s03 (#2b · um ein einziges Blatt zu verdauen.): Lười treo cành lá xanh rực nắng
      clip(umAt, 's03_canopy_slow', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s04 (#3a · 40 Minuten die Luft an): Ảnh thật CC BY 2.0 lười bơi trên sông (_still.mp4 duy nhất = 10%) + WELTKLASSE! (trigger: "40")
      clip(start('c03'), 's04_sloth_swim_still', 0.0, [0.50, 0.50], [1.00, 1.04], [
        { type: 'pop', triggerWord: 'c03:@40', parts: [['WELTKLASSE!', 'y']], size: 112, y: 295 },
      ]),
      // s05 (#3b · länger als Delfine.): Đàn cá heo bơi dưới nước xanh trong
      clip(laengerAt, 's05_dolphin_uw', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s06 (#4a · klettert es runter aufs stille Örtchen): Lười tụt dần xuống tán cây thấp + SCHLECHTER PLAN! (sáng tối thiểu 1.45s cho 2 dòng chữ đọc thoải mái)
      clip(start('c04'), 's06_sloth_down', 0.0, [0.50, 0.50], [1.00, 1.05], [
        { type: 'pop', triggerWord: 'c04:@Örtchen', minDuration: 1.45, parts: [['SCHLECHTER', 'w'], ['PLAN!', 'y']], size: 108, y: 262 },
      ]),
      // s07 (#4b · genau dort lauern Raubtiere.): Báo đốm Jaguar nằm rình trong cỏ xanh liếm mép!
      clip(genauAt, 's07_jaguar_lurk', 0.0, [0.50, 0.50], [1.00, 1.06], []),
      // s08 (#5a · Null Tempo. — 5s cuối 100% VIDEO QUAY THẬT): Lười bám cành nắng vàng ngoài tự nhiên
      clip(start('c05'), 's08_claws_branch', 0.0, [0.50, 0.50], [1.00, 1.06], []),
      // s09 (#5b · Null Hektik. — 100% VIDEO 4K QUAY THẬT): Lười treo ngược đu cành lướt qua tán lá xanh
      clip(null2At, 's09_sloth_hang', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s10 (#5c · Trotzdem überlebt es seit Millionen Jahren völlig entspannt. + 0.62s đuôi động — 100% VIDEO TỰ NHIÊN QUAY THẬT):
      // Cận mặt lười ba ngón ngoài rừng mưa quay đầu mỉm cười & chớp mắt tự nhiên + LEBENSZIEL!
      clip(trotzdemAt, 's10_sloth_real_end', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c05:@entspannt', minDuration: 1.35, parts: [['LEBENSZIEL!', 'y']], size: 112, y: 295 },
      ]),
    ],
    sfx: [],
  };
});

// 3. Gắn đồ họa chuyên biệt `faultier` (logo góc trên trái + 5 Badge cố định góc trên phải, 0% lặp chữ 3 lớp)
const { doc, audio } = data;
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

const badges = [
  { text: '#1 TARNUNG' },             // s01
  { text: '#2 ZEITLUPE' },            // s02
  { text: '#2 ZEITLUPE' },            // s03
  { text: '#3 TAUCHER' },             // s04
  { text: '#3 TAUCHER' },             // s05
  { text: '#4 RISIKO', warn: true },  // s06
  { text: '#4 RISIKO', warn: true },  // s07
  { text: '#5 ERFOLG' },              // s08
  { text: '#5 ERFOLG' },              // s09
  { text: '#5 ERFOLG' },              // s10
];

for (const [i, shot] of doc.shots.entries()) {
  shot.graphic = slug;
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'badge', at: shot.start, ...badges[i] },
  ];
}

// 4. SFX thật & điểm nhấn sạch (cách nhau >= 1.2s)
audio.shortsSfx = [
  { tag: 'hook_crunch', file: `audio/wilde-typen/${slug}/hook-crunch.wav`, t: 0.0, db: -12 },
  { tag: 'whoosh_2', file: 'assets/sfx/whoosh.wav', t: doc.shots[1].start, db: -17 },
  { tag: 'water_swim', file: `audio/wilde-typen/${slug}/water-swim.wav`, t: doc.shots[3].start, db: -16 },
  { tag: 'thud_jaguar', file: 'assets/sfx/thud.wav', t: doc.shots[6].start, db: -16 },
  { tag: 'bloop_end', file: 'assets/sfx/bloop.wav', t: doc.shots[9].start, db: -17 },
];

// 5. Gắn dấu gạch nối '–' chuẩn Duden ở cuối "an" (c03) & "Örtchen" (c04) và tách gọn cụm phụ đề ngay tại '–' để khớp điểm cắt Cá heo & Jaguar
const splitCaps = [];
for (const cap of doc.captions) {
  const words = cap.words.map((w) => ({ ...w }));
  const breakIdx = words.findIndex((w, idx) => {
    const n = w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const nxt = words[idx + 1]?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return (n === 'an' && nxt === 'länger') || (n === 'örtchen' && nxt === 'genau');
  });
  if (breakIdx >= 0) {
    words[breakIdx].text = `${words[breakIdx].text} –`;
    const left = words.slice(0, breakIdx + 1);
    const right = words.slice(breakIdx + 1);
    const mid = round(right[0].start);
    splitCaps.push({ start: cap.start, end: Math.max(cap.start + 0.1, mid), words: left });
    splitCaps.push({ start: mid, end: cap.end, words: right });
  } else {
    splitCaps.push({ ...cap, words });
  }
}
doc.captions = splitCaps.filter((c) => c.end > c.start);

writeFileSync(`${out}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);

console.log(`✔ FAULTIER (Format B) READY · ${doc.total}s · Hook s01=${doc.shots[0].end}s · 10 shots (9 VIDEO + 1 STILL-MOTION = 10%)`);
