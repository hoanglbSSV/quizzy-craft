// Builder Short 9:16 cho Wilde Typen · Das Eichhörnchen (Format A · ~25.9s · 100% VIDEO THẬT · 0% STILL)
// - Không viền đen (1080×608), chủ thể sóc đỏ châu Âu (Sciurus vulgaris) lớn rõ nét
// - Mọi POP dùng triggerWord tự động giữ sáng tối thiểu 1.05s (thân thiện khán giả 55+)
// - Gắn dấu gạch nối '–' chuẩn Duden & tách gọn phụ đề khít các điểm cắt hình; [COMEDY_DROP] dìm -12 dB 0.35s trước "Nur"; fade-out mượt 0.45s cuối!
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'eichhoernchen';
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

for (const [cue, { end }] of Object.entries(edit.voice)) {
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', `atrim=start=0:end=${end},asetpts=PTS-STARTPTS`, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atrim=start=${edit.music.trimStart ?? 0.19},asetpts=PTS-STARTPTS,atempo=${edit.music.tempo ?? 1.02}`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

const data = buildShort(slug, (mark, cues) => {
  const start = (id) => cues[id].start;
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const clip = (s, bg, from, focus, zoom, fx = []) => ({ start: s, bg, from, focus, zoom, fx });

  const dochAt = at('c02', 'doch', -0.05);
  const undScharrtAt = at('c03', 'und', -0.05);
  const verstecktAt = at('c04', 'versteckt', -0.02);
  const perfektAt = at('c05', 'Perfekt', -0.05);
  const nurAt = at('c05', 'Nur', -0.06);
  const undPflanztAt = at('c05', 'und', -0.05);
  const neueWaelderAt = at('c05', 'neue', -0.05);

  return {
    scenes: [
      // s01 (Hook · 0:00–c02): Sóc đỏ bám thân cây nắng sáng ôm hạt liếc cảnh giác + zoom-in nhẹ 1.00→1.06 trên video động
      clip(0, 's01_hook_squirrel', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', at: 0.42, parts: [['SCHAUSPIELER!', 'y']], size: 108, y: 295 },
      ]),
      // s02 (c02 nửa 1 · Jeden Herbst vergräbt das Eichhörnchen tausende Nüsse –): Sóc đỏ giữa lá thu
      clip(start('c02'), 's02_autumn_forage', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s03 (c02 nửa 2 · doch Konkurrenten oder Vögel schauen heimlich zu.): Chim giẻ cùi châu Âu rình trên cành + DIEBE LAUERN! (trigger: "heimlich")
      clip(dochAt, 's03_jay_watching', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c02:@heimlich', parts: [['DIEBE LAUERN!', 'y']], size: 108, y: 295 },
      ]),
      // s04 (c03 nửa 1 · Entdeckt es Zuschauer, startet die Show: Es gräbt eine Mulde –): Sóc đỏ ngó lên rồi cúi xuống bới lá đất!
      clip(start('c03'), 's04_dig_show', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s05 (c03 nửa 2 · und scharrt sie leer wieder zu.): Sóc vùi đất lá rồi bỏ đi + BLUFF PUR! (trigger: "leer")
      clip(undScharrtAt, 's05_cover_empty', 0.0, [0.50, 0.50], [1.00, 1.05], [
        { type: 'pop', triggerWord: 'c03:@leer', parts: [['BLUFF PUR!', 'y']], size: 112, y: 295 },
      ]),
      // s06 (c04 nửa 1 · Die echte Nuss bleibt sicher im Maul –): Cận cảnh sóc đỏ ngậm nguyên quả óc chó trong miệng!
      clip(start('c04'), 's06_nut_in_mouth', 0.0, [0.50, 0.50], [1.00, 1.06], []),
      // s07 (c04 nửa 2 · versteckt wird sie erst woanders.): Sóc leo vọt thân cây rừng thu + REINGEFALLEN! (trigger: "woanders")
      clip(verstecktAt, 's07_climb_away', 0.0, [0.50, 0.50], [1.00, 1.05], [
        { type: 'pop', triggerWord: 'c04:@woanders', parts: [['REINGEFALLEN!', 'y']], size: 108, y: 295 },
      ]),
      // s08 (c05 nhịp 1 · Clever geplant.): Sóc ngồi tự đắc trên bãi cỏ xanh
      clip(start('c05'), 's08_smug_grass', 0.0, [0.50, 0.50], [1.00, 1.06], []),
      // s09 (c05 nhịp 2 · Perfekt getäuscht.): Sóc đỏ trên thân cây rêu xanh vẫy đuôi xù
      clip(perfektAt, 's09_tail_moss', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s10 (c05 nhịp 3 · Nur vergisst es einen Teil –): Mầm cây sồi non vươn lên giữa nền lá thu rừng nắng!
      clip(nurAt, 's10_oak_sapling', 0.0, [0.50, 0.50], [1.00, 1.07], []),
      // s11a (c05 · und pflanzt nebenbei): Tán rừng xanh rực nắng
      clip(undPflanztAt, 's11_green_forest', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s11b (c05 chốt + 0.62s đuôi động · neue Wälder.): Sóc đỏ châu Âu giữa tán lá sồi xanh rực nắng + GRÜNER / DAUMEN! (trigger: "Wälder")
      clip(neueWaelderAt, 's11b_squirrel_forest', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c05:@Wälder', parts: [['GRÜNER', 'w'], ['DAUMEN!', 'y']], size: 110, y: 262 },
      ]),
    ],
    sfx: [],
  };
});

const { doc, audio } = data;
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

const badges = [
  { text: 'EICHHÖRNCHEN' },               // s01
  { text: 'BEOBACHTET' },                 // s02
  { text: 'BEOBACHTET' },                 // s03
  { text: 'ABLENKUNG' },                  // s04
  { text: 'ABLENKUNG' },                  // s05
  { text: 'GEHEIMPLAN' },                 // s06
  { text: 'GEHEIMPLAN' },                 // s07
  { text: 'FÖRSTER', accent: true },      // s08
  { text: 'FÖRSTER', accent: true },      // s09
  { text: 'FÖRSTER', accent: true },      // s10
  { text: 'FÖRSTER', accent: true },      // s11a
  { text: 'FÖRSTER', accent: true },      // s11b
];

for (const [i, shot] of doc.shots.entries()) {
  shot.graphic = slug;
  shot.source = null; // 100% Pixabay License miễn ghi công bắt buộc, lưu đầy đủ trong sources.md
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'badge', at: shot.start, ...badges[i] },
  ];
}

// SFX thật & điểm nhấn sạch (cách nhau >= 1.2s)
audio.shortsSfx = [
  { tag: 'hook_crunch', file: `audio/wilde-typen/${slug}/hook-nut-crunch.wav`, t: 0.0, db: -12 },
  { tag: 'whoosh_spy', file: 'assets/sfx/whoosh.wav', t: doc.shots[2].start, db: -17 },
  { tag: 'thud_dig', file: 'assets/sfx/thud.wav', t: doc.shots[4].start, db: -17 },
  { tag: 'pop_run', file: 'assets/sfx/pop.wav', t: doc.shots[6].start, db: -17 },
  { tag: 'bloop_forest', file: 'assets/sfx/bloop.wav', t: doc.shots[9].start, db: -17 },
];

// Gắn dấu gạch nối '–' chuẩn Duden ở cuối Nüsse/Mulde/Maul/Teil và tách cụm phụ đề khít điểm cắt hình
const dashPairs = [
  ['nüsse', 'doch'],
  ['mulde', 'und'],
  ['maul', 'versteckt'],
  ['teil', 'und'],
];
const dashEnds = new Set(['nüsse', 'mulde', 'maul', 'teil']);
const splitCaps = [];
for (const cap of doc.captions) {
  const words = cap.words.map((w) => ({ ...w }));
  const breakIdx = words.findIndex((w, idx) => {
    const n = w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const nxt = words[idx + 1]?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return dashPairs.some(([a, b]) => n === a && nxt === b);
  });
  if (breakIdx >= 0) {
    words[breakIdx].text = `${words[breakIdx].text} –`;
    const left = words.slice(0, breakIdx + 1);
    const right = words.slice(breakIdx + 1);
    const mid = round(right[0].start);
    splitCaps.push({ start: cap.start, end: Math.max(cap.start + 0.1, mid), words: left });
    splitCaps.push({ start: mid, end: cap.end, words: right });
  } else {
    const last = words.at(-1);
    if (last && dashEnds.has(last.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) && !last.text.includes('–')) {
      last.text = `${last.text} –`;
    }
    splitCaps.push({ ...cap, words });
  }
}
doc.captions = splitCaps.filter((c) => c.end > c.start);

writeFileSync(`${out}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);

console.log(`✔ EICHHÖRNCHEN (Format A · 0-credit fix) READY · ${doc.total}s · Hook s01=${doc.shots[0].end}s · ${doc.shots.length} shots (100% VIDEO, 0% STILL)`);
