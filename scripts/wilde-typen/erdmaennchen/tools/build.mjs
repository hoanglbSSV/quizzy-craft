// Builder Short 9:16 cho Wilde Typen · Das Erdmännchen (Format B · ~26.2s · 100% VIDEO 4K THẬT · 0% STILL)
// - Không viền đen (1080×608), chủ thể chồn đất (Suricata suricatta) lớn sáng rõ dưới nắng sa mạc
// - Mọi POP dùng triggerWord tự động giữ sáng tối thiểu 1.05s (thân thiện khán giả 55+); Hook ngắt 2 dòng KEIN / KUSCHELTIER!
// - Tiếng báo động thật của chồn đất (File:Erdmaennchen.ogg, CC BY-SA 3.0) ở 0:00 và cảnh #2b; [COMEDY_DROP] dìm -12 dB 0.35s trước "Und trotzdem"; fade-out mượt 0.45s cuối!
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'erdmaennchen';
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

for (const [cue, cfg] of Object.entries(edit.voice)) {
  const tempoFilter = cfg.tempo && cfg.tempo !== 1 ? `,atempo=${cfg.tempo}` : '';
  encodeIfNeeded(`audio/wilde-typen/${slug}/${cue}.mp3`, `${audioOut}/${cue}.mp3`, [
    '-af', `atrim=start=0:end=${cfg.end},asetpts=PTS-STARTPTS${tempoFilter}`, '-ar', '44100', '-ac', '1', '-b:a', '160k',
  ]);
}

encodeIfNeeded(edit.music.source, `${audioOut}/music.mp3`, [
  '-af', `atrim=start=${edit.music.trimStart ?? 0.19},asetpts=PTS-STARTPTS,atempo=${edit.music.tempo ?? 1.03}`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

// Đồng bộ tỉ lệ words-raw.json nếu cue nào có tempo != 1 (ví dụ c01: 1.06x) mà vẫn giữ nguyên file raw gốc bằng bản chuẩn hóa vào words-raw.json đã scale một lần
const wordsRawPath = `scripts/wilde-typen/${slug}/words-raw.json`;
const wordsRawOrig = JSON.parse(readFileSync(wordsRawPath, 'utf8'));
const wordsScaled = {};
let changedScale = false;
for (const [cue, arr] of Object.entries(wordsRawOrig)) {
  const t = edit.voice[cue]?.tempo || 1;
  const maxEnd = arr.length ? arr[arr.length - 1].e : 0;
  const targetMax = (edit.voice[cue]?.end || maxEnd) / t;
  if (t !== 1 && maxEnd > targetMax + 0.05) {
    wordsScaled[cue] = arr.map((w) => ({ w: w.w, s: round(w.s / t), e: round(w.e / t) }));
    changedScale = true;
  } else {
    wordsScaled[cue] = arr;
  }
}
if (changedScale) writeFileSync(wordsRawPath, JSON.stringify(wordsScaled));

const data = buildShort(slug, (mark, cues) => {
  const start = (id) => cues[id].start;
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const clip = (s, bg, from, focus, zoom, fx = []) => ({ start: s, bg, from, focus, zoom, fx });

  const mitAt = at('c02', 'mit', -0.05);
  const undServiertAt = at('c03', 'und', -0.05);
  const dannAt = at('c03', 'dann', -0.05);
  const werAt = at('c04', 'wer', -0.05);
  const sonnenbadAt = at('c05', 'Sonnenbad', -0.04);
  const undTrotzdemAt = at('c05', 'Und', -0.05);
  const eiskaltenAt = at('c05', 'eiskalten', -0.05);

  return {
    scenes: [
      // s01 (Hook · #1 WACHSAM · 0:00–c02 <= 3.5s): Hang đất đỏ Kalahari nắng sáng, đội chồn đất đứng gác xoay đầu + KEIN / KUSCHELTIER!
      clip(0, 's01_hook_trupp', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', at: 0.40, parts: [['KEIN', 'w'], ['KUSCHELTIER!', 'y']], size: 108, y: 262 },
      ]),
      // s02 (#2a SPÄHER · Immer steht ein Erdmännchen Schmiere –): Một con đứng gác một mình trên mỏm đá cao ngước nhìn trời
      clip(start('c02'), 's02_spaeher_wache', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s03 (#2b SPÄHER · mit eigenen Warnrufen für Adler oder Schlangen.): Cận cảnh lính gác quay phắt đầu báo động + GEHEIMCODE! (trigger: "Warnrufen")
      clip(mitAt, 's03_warnruf', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c02:@Warnrufen', parts: [['GEHEIMCODE!', 'y']], size: 110, y: 295 },
      ]),
      // s04 (#3a TRAINING · Es übersteht starkes Skorpiongift –): Cận cảnh chồn đất cào cát săn mồi dưới cát nắng
      clip(start('c03'), 's04_sand_hunt', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s05a (#3b TRAINING · und serviert dem Nachwuchs erst entschärfte,): Gia đình & con nhỏ trước miệng hang
      clip(undServiertAt, 's05_nachwuchs_burrow', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s05b (#3c TRAINING · dann voll bewaffnete Beute.): Cận cảnh chồn đất nhai mồi sống + HÄRTESTE / SCHULE! (trigger: "Beute")
      clip(dannAt, 's05b_beute_eat', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c03:@Beute', parts: [['HÄRTESTE', 'w'], ['SCHULE!', 'y']], size: 110, y: 262 },
      ]),
      // s06 (#4a HIERARCHIE · In der Gruppe regiert ein strenges Alpha-Paar –): Cặp Alpha trưởng thành đứng song hành uy nghiêm
      clip(start('c04'), 's06_alpha_paar', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s07 (#4b HIERARCHIE · wer sich widersetzt, fliegt sofort raus.): Xô đẩy, vật lộn tranh giành trên cát nắng + NULL / TOLERANZ! (trigger: "raus")
      clip(werAt, 's07_clan_fight', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c04:@raus', parts: [['NULL', 'w'], ['TOLERANZ!', 'r']], size: 110, y: 262 },
      ]),
      // s08 (#5a PLATZ EINS · Knopfaugen. — 5s cuối 100% VIDEO): Cận mặt chồn đất mắt nút áo đen tròn xoe
      clip(start('c05'), 's08_knopfaugen', 0.0, [0.50, 0.50], [1.00, 1.06], []),
      // s09 (#5b PLATZ EINS · Sonnenbad. — 100% VIDEO): Cả bầy ôm nhau phơi nắng buổi sáng êm đềm
      clip(sonnenbadAt, 's09_sonnenbad', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s10a (#5c PLATZ EINS · Und trotzdem Spitzenreiter bei): Cận mặt lính gác sắc nét quay đầu cảnh giác (Pixabay #85658)
      clip(undTrotzdemAt, 's10a_mafia_guard', 0.0, [0.50, 0.50], [1.00, 1.05], []),
      // s10b (#5d PLATZ EINS · eiskalten Machtkämpfen im eigenen Clan. + 0.62s đuôi động — 100% VIDEO 4K):
      // Lính gác nhìn thẳng ống kính rồi quay phắt đầu đầy nghiêm nghị tới frame cuối + WÜSTEN-MAFIA! (trigger: "Clan")
      clip(eiskaltenAt, 's10_wuesten_mafia', 0.0, [0.50, 0.50], [1.00, 1.06], [
        { type: 'pop', triggerWord: 'c05:@Clan', parts: [['WÜSTEN-MAFIA!', 'y']], size: 108, y: 295 },
      ]),
    ],
    sfx: [],
  };
});

const { doc, audio } = data;
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

const badges = [
  { text: '#1 WACHSAM' },                  // s01
  { text: '#2 SPÄHER' },                   // s02
  { text: '#2 SPÄHER' },                   // s03
  { text: '#3 TRAINING' },                 // s04
  { text: '#3 TRAINING' },                 // s05a
  { text: '#3 TRAINING' },                 // s05b
  { text: '#4 HIERARCHIE', warn: true },   // s06
  { text: '#4 HIERARCHIE', warn: true },   // s07
  { text: '#5 PLATZ EINS' },               // s08
  { text: '#5 PLATZ EINS' },               // s09
  { text: '#5 PLATZ EINS' },               // s10a
  { text: '#5 PLATZ EINS' },               // s10b
];

for (const [i, shot] of doc.shots.entries()) {
  shot.graphic = slug;
  shot.source = null; // 100% Pixabay License cho hình ảnh; ghi công đầy đủ âm thanh CC BY-SA 3.0 trong sources.md & youtube-metadata.md
  shot.params.custom = [
    { kind: 'botGrad' },
    { kind: 'brand' },
    { kind: 'badge', at: shot.start, ...badges[i] },
  ];
}

// SFX thật (tiếng báo động chồn đất thật CC BY-SA 3.0) & điểm nhấn sạch (cách nhau >= 1.2s)
audio.shortsSfx = [
  { tag: 'hook_meerkat', file: `audio/wilde-typen/${slug}/hook-meerkat.wav`, t: 0.0, db: -11 },
  { tag: 'warnruf_2b', file: `audio/wilde-typen/${slug}/warnruf-meerkat.wav`, t: doc.shots[2].start, db: -16 },
  { tag: 'pop_train', file: 'assets/sfx/pop.wav', t: doc.shots[5].start, db: -17 },
  { tag: 'thud_fight', file: 'assets/sfx/thud.wav', t: doc.shots[7].start, db: -16 },
  { tag: 'bloop_clan', file: 'assets/sfx/bloop.wav', t: doc.shots[10].start, db: -17 },
];

// Gắn dấu gạch nối '–' chuẩn Duden ở cuối niedlich / Schmiere / Skorpiongift / Alpha-Paar và tách cụm phụ đề khít các điểm cắt hình
const dashPairs = [
  ['schmiere', 'mit'],
  ['skorpiongift', 'und'],
  ['alphapaar', 'wer'],
];
const dashEnds = new Set(['schmiere', 'skorpiongift', 'alphapaar']);
const splitCaps = [];
for (const cap of doc.captions) {
  const words = cap.words.map((w) => ({ ...w }));
  // Gắn '–' sau "niedlich" trong câu hook
  for (let idx = 0; idx < words.length - 1; idx++) {
    const n = words[idx].text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const nxt = words[idx + 1].text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    if (n === 'niedlich' && nxt === 'und' && !words[idx].text.includes('–')) {
      words[idx].text = `${words[idx].text} –`;
    }
  }
  const breakIdx = words.findIndex((w, idx) => {
    const n = w.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const nxt = words[idx + 1]?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    return dashPairs.some(([a, b]) => n === a && nxt === b);
  });
  if (breakIdx >= 0) {
    if (!words[breakIdx].text.includes('–')) words[breakIdx].text = `${words[breakIdx].text} –`;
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

console.log(`✔ ERDMÄNNCHEN (Format B · 0-credit fix) READY · ${doc.total}s · Hook s01=${doc.shots[0].end}s · ${doc.shots.length} shots (100% 4K VIDEO, 0% STILL)`);
