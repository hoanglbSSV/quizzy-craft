import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'orca-port-starboard';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.20; // Raw Audio sóng/nước xé 0:00.0–0:00.8; VO vào ngay 0:00.20
const openingPad = round(voiceStart - 0.24);
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// 1. Giữ nguyên 100% file VO đã tạo (0 credit ElevenLabs!); chỉ giữ đuôi trọn "Schwarz-Weiß." tới 9.34s + nhạc Ovrsoull từ 25.20s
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
  '-af', `atrim=start=${edit.music.trimStart ?? 25.2},asetpts=PTS-STARTPTS`,
  '-c:a', 'libmp3lame', '-q:a', '2',
]);

// Map hiển thị chuẩn tiếng Đức THEO TỪNG CUE (KHÔNG gắn nhầm dấu "–" sau Starboard ở c05!):
// - c02 (0:06): "Starboard – erkennbar an"
// - c05 (0:20–0:25): "2023 schaffte Starboard" / "das bei einem jungen" / "Hai sogar allein –" / "in unter zwei Minuten."
const formatWordForCue = (cueId, text) => {
  let outText = text.replace(/Zweitausenddreiundzwanzig/gi, '2023');
  if (cueId === 'c02' && /^Starboard$/u.test(outText)) outText = 'Starboard –';
  if (cueId === 'c05' && /^allein$/u.test(outText)) outText = 'allein –';
  return outText;
};

const pop = (at, parts, size = 122, y = 240) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const start = (id) => cues[id].start;
  const clip = (s, bg, from, focus, zoom, fx = [], label = null, dim = 0) => ({ start: s, bg, from, focus, zoom, fx, label, dim });

  const hookFinsAt = at('c01', 'wenn', -0.05);
  const podAt = at('c02', 'erkennbar', -0.06);
  const finPipAt = at('c02', 'ihren', -0.18);
  const sharkCloseAt = at('c03', 'bis', -0.05);
  const nurLeberAt = at('c04', 'Nur', 0);
  const derRestAt = at('c04', 'Der', 0);
  const youngSharkAt = at('c05', 'bei', -0.05);
  const underTwoAt = at('c05', 'in', -0.04);
  const chefAt = at('c05', 'Der', -0.04);

  marks = {
    hookFinsAt,
    podAt,
    finPipAt,
    sharkCloseAt,
    nurLeberAt,
    derRestAt,
    youngSharkAt,
    underTwoAt,
    chefAt,
  };

  return {
    scenes: [
      // s01 (0:00 → @wenn): FULL 9:16 1080p — Cá mập trắng ngoặt gấp quẫy bọt
      clip(0, 'gw_turn_full', 0.05, [0.50, 0.50], [1.00, 1.03],
        [pop(0.02, [['SELBST HAIE', 'w'], ['HAUEN AB!', 'y']], 120, 240)]),
      // s02 (@wenn → c02): FULL 9:16 1080p — 2+ vây lưng Orca hoang dã trồi mặt biển
      clip(hookFinsAt, 'orca_fins_full', 0.05, [0.50, 0.50], [1.00, 1.03],
        [pop(0.0, [['SELBST HAIE', 'w'], ['HAUEN AB!', 'y']], 120, 240)]),
      // s03 (0:03–0:07): FULL 9:16 1080p — Orca hoang dã tuần tra dọc bờ biển
      clip(start('c02'), 'orca_patrol_full', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s04 (0:07–0:09.8): FULL 9:16 1080p — Đàn Orca bơi săn dưới biển sâu + thẻ PiP Evidence Card vây gập Port & Starboard (~2.2s)
      clip(podAt, 'orca_pod_full', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s05 (0:10–0:12.5): CINEMA FRAME nền mờ — Video trực thăng CHUYỂN ĐỘNG THẬT Towner et al. (2022) Mossel Bay
      clip(start('c03'), 'mossel_hunt_aerial', 0.05, [0.50, 0.50], [1.00, 1.015]),
      // s06 (0:12.5–0:14.8): FULL 9:16 1080p — Cá mập trắng bơi cận cảnh & lượn gắt dưới làn nước xanh trong
      clip(sharkCloseAt, 'gw_closeup_full', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s07 (0:15–0:17): CINEMA FRAME nền mờ — Video flycam CHUYỂN ĐỘNG THẬT 100% Towner et al. (2022) 2 Orca ngoi lên vệt sóng trắng (KHÔNG đứng hình!)
      clip(start('c04'), 'mossel_swirl_live', 0.05, [0.50, 0.50], [1.00, 1.015]),
      // s08 (0:17–0:19.8 · "Nur die Leber. Der Rest bleibt liegen."): FULL 9:16 1080p Pexels #5607993 — 2 Orca hoang dã bơi áp sát sắc nét
      clip(nurLeberAt, 'orca_power_pexels', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s09 (0:20–0:22 · "2023 schaffte Starboard"): FULL 9:16 1080p VIDEO CHUYỂN ĐỘNG THẬT — Orca đơn lẻ lao nhanh toàn thân (KHÔNG đứng hình!)
      clip(start('c05'), 'orca_solo_live', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s10 (0:22–0:24 · "das bei einem jungen Hai sogar allein –"): FULL 9:16 1080p — Cá mập trắng ngoài khơi biển xanh sạch không lồng
      clip(youngSharkAt, 'gw_ocean_full', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s11 (0:24–0:26 · "in unter zwei Minuten."): FULL 9:16 1080p — Orca hoang dã lao vọt rõ dáng lên mặt biển sáng rực
      clip(underTwoAt, 'orca_surge_clear', 0.05, [0.50, 0.50], [1.00, 1.03]),
      // s12 (0:26–29.48 · "Der wahre Chef im Ozean trägt Schwarz-Weiß." + 0.30s đuôi mượt): FULL 9:16 1080p Pexels #5607993 — 2 Orca lướt song song toàn thân cực sắc nét, oai vệ!
      clip(chefAt, 'orca_finale_pexels', 0.05, [0.50, 0.50], [1.00, 1.025]),
    ],
    sfx: [],
  };
});

// Hậu xử lý: dịch mốc theo openingPad, gắn badge thống nhất 1 vị trí, Evidence Card PiP, sửa phụ đề c05 chính xác từng cụm,
// dìm sâu nhạc nền ngay trước "Nur die Leber." (kéo mượt lại ở "Der Rest bleibt liegen."), fade-out 0.25s cuối & ambient water -16 dB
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

// Dựng cụm phụ đề chuẩn từng nhịp tiếng Đức:
// - c02 (0:06): "Starboard – erkennbar an"
// - c05 (0:20–0:25): ĐÚNG 4 cụm: "2023 schaffte Starboard" / "das bei einem jungen" / "Hai sogar allein –" / "in unter zwei Minuten."
const breakBefore = new Set(['wenn', 'bis', 'nur', 'der', 'in']);
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  if (cue.id === 'c05') {
    // Tách chính xác theo nhịp yêu cầu cho c05:
    // [0..2]: 2023 schaffte Starboard
    // [3..6]: das bei einem jungen
    // [7..9]: Hai sogar allein –
    // [10..13]: in unter zwei Minuten.
    // [14..17]: Der wahre Chef im
    // [18..20]: Ozean trägt Schwarz-Weiß.
    const groups = [
      [0, 3], [3, 7], [7, 10], [10, 14], [14, 18], [18, cue.words.length],
    ];
    for (const [a, b] of groups) {
      const slice = cue.words.slice(a, b).map((w) => ({ ...w, text: formatWordForCue('c05', w.text) }));
      if (!slice.length) continue;
      rebuiltCaps.push({
        start: shift(cue.start + slice[0].start),
        end: Math.min(doc.total, shift(Math.min(cue.end + 0.16, cue.start + slice.at(-1).end + 0.24))),
        words: slice.map(({ text, start }) => ({ text, start: shift(cue.start + start) })),
      });
    }
    continue;
  }

  let words = [];
  for (let i = 0; i < cue.words.length; i++) {
    const word = { ...cue.words[i], text: formatWordForCue(cue.id, cue.words[i].text) };
    const next = cue.words[i + 1];
    words.push(word);
    const nextNorm = next?.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const currNorm = cue.words[i].text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const forceJoin = cue.id === 'c02' && currNorm === 'starboard' && nextNorm === 'erkennbar';
    const forceBreakAfterUnd = cue.id === 'c02' && currNorm === 'und' && nextNorm === 'starboard';
    const clauseBreak = !forceJoin && next && breakBefore.has(nextNorm) && words.length >= 2;
    if (!forceBreakAfterUnd && next && !clauseBreak && !/[.?!,:][”»“"]?$/.test(word.text) && words.length < 4 &&
      (forceJoin || words.map(({ text }) => text).join(' ').length + formatWordForCue(cue.id, next.text).length < 27)) continue;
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

for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = shift(shot.end);
  shot.graphic = slug;
  shot.params.custom = [{ kind: 'botGrad' }];
  for (const effect of shot.params.fx) {
    if (i === 0 && effect.at <= 0.05) effect.at = 0.02;
    else if (i === 1 && effect.at === 0) effect.at = shot.start;
    else effect.at = shift(effect.at);
  }
}

const shot = (idx) => doc.shots[idx - 1];

// THỐNG NHẤT 100 % VỊ TRÍ TẤT CẢ 4 BADGE (căn giữa phía trên, top: 176px):
shot(3).params.custom.push({ kind: 'opsBadge', at: shot(3).start, text: 'SÜDAFRIKA' });
shot(4).params.custom.push(
  { kind: 'opsBadge', at: shot(4).start, text: 'SÜDAFRIKA' },
  {
    kind: 'evidencePip',
    at: round(Math.max(shot(4).start + 0.15, shift(marks.finPipAt))),
    until: round(shot(4).end - 0.12),
    src: '../images/documentary/orca-port-starboard/photos/port_starboard_2024.jpg',
    tag: 'PORT & STARBOARD',
    sub: 'ABGEKNICKTE RÜCKENFLOSSEN · MOSSEL BAY',
  },
);
shot(5).params.custom.push({ kind: 'opsBadge', at: shot(5).start, text: 'SCHOCKSTARRE' });
shot(6).params.custom.push({ kind: 'opsBadge', at: shot(6).start, text: 'SCHOCKSTARRE' });
shot(8).params.custom.push({ kind: 'opsBadge', at: shot(8).start, text: 'NUR DIE LEBER', accent: true });
shot(11).params.custom.push({ kind: 'opsBadge', at: shot(11).start, text: 'UNTER 2 MIN.', accent: true });

// Chuẩn bị sóng biển tự nhiên cắt đúng doc.total + fade-out gọn 0.25s cuối
const oceanBedFile = `out/wilde-typen/${slug}/audio/raw-ocean-bed-final.wav`;
const fadeOutStart = round(Math.max(0.5, doc.total - 0.25));
execFileSync(ffmpeg, [
  '-y', '-loglevel', 'error', '-ss', '2.0', '-t', String(doc.total), '-i', 'audio/wilde-typen/orca-weisser-hai/sfx/raw_surf.ogg',
  '-af', `highpass=f=85,lowpass=f=6200,loudnorm=I=-24:TP=-3:LRA=8,afade=t=in:d=0.12,afade=t=out:st=${fadeOutStart}:d=0.25`,
  '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', oceanBedFile,
], { stdio: 'inherit' });

// 100 % RAW AUDIO BIỂN TỰ NHIÊN (ambient water -16 dB xuyên suốt, 0 % SFX giả!)
audio.shortsSfx = [
  { tag: 'raw_ocean_bed', file: oceanBedFile, t: 0, db: -16 },
  { tag: 'raw_hook_splash', file: `audio/wilde-typen/${slug}/raw-hook-splash.wav`, t: 0, db: -10 },
  { tag: 'raw_fins_splash', file: `audio/wilde-typen/${slug}/raw-surface-splash.wav`, t: shot(2).start, db: -16 },
  { tag: 'raw_surface_swirl', file: `audio/wilde-typen/${slug}/raw-surface-splash.wav`, t: shot(7).start, db: -16 },
];

// Nhạc nền Dark Rhythmic Tension (Ovrsoull, Pixabay #454726, youtube_content_id: false):
// - DÌM SÂU GẦN IM LẶNG (0.01 = -40 dB) trong ~0.48s ngay trước & xuyên câu "Nur die Leber." (~16.65s → đến đầu "Der Rest bleibt liegen." ~18.07s)
//   (fade down nhanh 0.08s từ 16.58→16.66s, giữ sâu sát 0.01 qua "Nur die Leber.", rồi kéo lại mượt 0.35s đúng khi sang "Der Rest bleibt liegen.")
// - Fade-out gọn 0.25s cuối cho tròn chữ & loop mượt về 0:00!
const duckDownStart = round(shift(marks.nurLeberAt) - 0.38); // ~16.59s
const duckDownEnd = round(duckDownStart + 0.08);             // ~16.67s
const duckHoldEnd = round(shift(marks.derRestAt) - 0.05);    // ~18.02s (ngay đầu "Der Rest bleibt liegen.")
const resumeEnd = round(duckHoldEnd + 0.38);                 // ~18.40s

Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0.25,
  volume: 0.20,
  filter: `volume='if(lt(t,0.40),0,if(lt(t,0.70),(t-0.40)/0.30,if(between(t,${duckDownStart},${duckDownEnd}),1-0.99*(t-${duckDownStart})/0.08,if(between(t,${duckDownEnd},${duckHoldEnd}),0.01,if(between(t,${duckHoldEnd},${resumeEnd}),0.01+0.89*(t-${duckHoldEnd})/0.38,if(gt(t,${resumeEnd}),0.90,1))))))':eval=frame`,
});
audio.duck = { threshold: 0.045, ratio: 2.6, attack: 20, release: 300 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất phụ đề mềm tiếng Đức .de.srt khớp 100 % timeline cuối (giữ chuẩn "Starboard – erkennbar an" & "Hai sogar allein – in unter zwei Minuten.")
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
    words.push({ ...cue.words[i++], text: token.replace(/Zweitausenddreiundzwanzig/gi, '2023') });
    if (/[.?!:]$/.test(token)) flush();
  }
  flush();
  function flush() {
    if (!words.length) return;
    subtitles.push({
      start: shift(cue.start + words[0].start),
      end: shift(cue.start + words.at(-1).end + 0.10),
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

console.log(`Orca-Port-Starboard FINAL · ${doc.total}s (Voice kết thúc ${doc.cues.at(-1).end}s + 0.30s đuôi mượt) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`Duck sâu nhạc: ${duckDownStart}s → ${duckHoldEnd}s (kéo lại mượt ở "Der Rest bleibt liegen." tới ${resumeEnd}s)`);
console.log('Phụ đề c05:', doc.captions.filter((c) => c.start >= doc.cues[4].start - 0.1).map((c) => c.words.map((w) => w.text).join(' ')).join(' | '));
