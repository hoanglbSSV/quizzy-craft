import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'krake-otto';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.36; // 0:00.00 đập thud trầm + tiếng nước chuyển động; VO vào 0:00.36
const openingPad = round(voiceStart - 0.24);
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// 1. Cắt lặng thừa + giữ nguyên nhịp nghỉ tỉnh bơ của c05 + chỉnh nhạc Pixabay Sneaky Mischief 120 BPM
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

const pop = (at, parts, size = 126, y = 260) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0, occ = 1) => round(mark(id, word, occ) + offset);
  const start = (id) => cues[id].start;
  const wordEnd = (id, word, occ = 1) => {
    const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const w = cues[id].words.filter((item) => norm(item.text) === norm(word))[occ - 1];
    if (!w) throw new Error(`Thiếu mốc cuối từ ${id} · ${word}`);
    return round(cues[id].start + w.end);
  };
  const video = (s, bg, from, focus, zoom, fx = [], label = null) => ({ start: s, bg, from, focus, zoom, fx, label });

  const hookMid = at('c01', 'einen', -0.06);
  const stromAt = at('c02', 'Strom', -0.02);
  const darkTankAt = at('c02', 'tagelang', -0.06);
  const lightAt = at('c03', 'Ihn', -0.04);
  const beckenAt = at('c03', 'über', -0.04);
  const jetAt = at('c04', 'Wasserstrahl', -0.08);
  const lampAt = at('c04', 'direkt', -0.04);
  const kurzAt = at('c05', 'Kurzschluss', 0);
  const lichtAusAt = at('c05', 'Licht', 0);
  const lichtAusEnd = wordEnd('c05', 'aus');
  const problemAt = at('c05', 'Problem', -0.05);
  const neunAt = at('c06', 'neun', -0.04);
  const respektAt = at('c06', 'und', -0.04);

  marks = {
    stromAt,
    jetAt: at('c04', 'Wasserstrahl'),
    kurzAt,
    lichtAusAt,
    lichtAusEnd,
    problemAt: at('c05', 'Problem'),
    neunAt,
    c05Start: start('c05'),
    c05End: cues.c05.end,
  };

  return {
    scenes: [
      // s01 (0:00 → @einen): Cận cảnh mắt bạch tuộc (Commons 720p → Cinema Frame ngang sắc nét, không vỡ nét)
      video(0, 'oct_eye', 0.3, [0.50, 0.50], [1.00, 1.015],
        [pop(0.02, [['UNTERSCHÄTZ', 'w'], ['NIEMALS!', 'y']], 118, 250)]),
      // s02 (@einen → c02): Toàn thân bạch tuộc & xúc tu bò (Pixabay 4K → Cinema Frame ngang giữ trọn đối tượng)
      video(hookMid, 'oct_tentacles', 0.3, [0.50, 0.50], [1.00, 1.015],
        [pop(0.0, [['UNTERSCHÄTZ', 'w'], ['NIEMALS!', 'y']], 118, 250)]),
      // s03 (c02 → @tagelang): Bể thủy cung sáng đèn 4K (Full 9:16 sắc nét) → chớp tắt cúp điện ngay chữ Strom aus!
      video(start('c02'), 'aq_lit', 1.0, [0.50, 0.50], [1.00, 1.05]),
      // s04 (@tagelang → c03): Bể thủy cung tối sầm u ám 4K (Full 9:16 sắc nét)
      video(darkTankAt, 'aq_dark', 2.0, [0.50, 0.48], [1.00, 1.05]),
      // s05 (c03 → @Ihn): Lộ diện Krake Otto tại thủy cung Đức (Commons Sealife Munich → Cinema Frame ngang giữ trọn chủ thể)
      video(start('c03'), 'oct_munich_dark', 0.3, [0.50, 0.50], [1.00, 1.015]),
      // s06 (@Ihn → @über): Luồng ánh sáng chói rọi từ trên mặt nước 4K (Full 9:16 sắc nét)
      video(lightAt, 'uw_light', 2.0, [0.50, 0.35], [1.00, 1.06]),
      // s07 (@über → c04): Bạch tuộc nằm dưới ánh đèn sáng (Commons Sealife Munich → Cinema Frame ngang giữ trọn chủ thể)
      video(beckenAt, 'oct_munich_lit', 0.3, [0.50, 0.50], [1.00, 1.015]),
      // s08 (c04 → @Wasserstrahl): Bạch tuộc trườn sát mép trên bể nước (Commons → Cinema Frame ngang giữ trọn bể & đối tượng)
      video(start('c04'), 'oct_climb_tank', 0.3, [0.50, 0.50], [1.00, 1.015]),
      // s09 (@Wasserstrahl → @direkt): Tia nước phun mạnh hướng thẳng lên cao 1080p (Full 9:16 sắc nét)
      video(jetAt, 'water_jet', 1.5, [0.68, 0.48], [1.00, 1.05]),
      // s10 (@direkt → c05): Đèn pha/bóng đèn treo sáng chói 1080p (Full 9:16 sắc nét)
      video(lampAt, 'bulb_hang', 1.5, [0.56, 0.45], [1.00, 1.05]),
      // s11 (c05 → @Problem): Bóng đèn sợi đốt thật 1080p sáng rực → chập điện & phụt tắt tối đen (Full 9:16 sắc nét)
      video(start('c05'), 'bulb_dark', 10.6, [0.50, 0.46], [1.00, 1.05]),
      // s12 (@Problem → c06): Bạch tuộc nằm thư giãn tỉnh bơ (1:1 gốc → Cinema Frame 5:4 giữ trọn đối tượng)
      video(problemAt, 'oct_rest', 0.3, [0.50, 0.50], [1.00, 1.02]),
      // s13 (c06 → @und): Bạch tuộc xòe cả 8 xúc tu cực lanh lợi (Commons → Cinema Frame ngang giữ trọn 8 xúc tu)
      video(start('c06'), 'oct_swim_color', 0.3, [0.50, 0.50], [1.00, 1.015]),
      // s14 (@und → hết): Bạch tuộc di chuyển lanh lợi qua khe đá (Pixabay 1080p → Cinema Frame ngang giữ trọn toàn thân & xúc tu)
      video(respektAt, 'oct_walk', 0.3, [0.50, 0.50], [1.00, 1.015]),
    ],
    sfx: [],
  };
});

// Hậu xử lý: dịch mốc theo openingPad, gắn đồ họa custom, hiệu ứng cúp điện, SFX & Zero Outro Loop (0.20s)
const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(t + openingPad);

doc.total = shift(doc.total);
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0; // Zero Outro — không màn hình đen cuối, chừa đúng 0.20s ăn Loop
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}
// Xây lại cụm phụ đề gọn gàng, ngắt câu đúng dấu gạch ngang (–) và ẩn phụ đề nhỏ ở c05 để nhường sân cho chữ lớn KURZSCHLUSS / LICHT AUS / PROBLEM GELÖST
const breakBefore = new Set(['tagelang', 'und']);
const rebuiltCaps = [];
for (const cue of subtitleCues) {
  if (cue.id === 'c05') continue;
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
      end: Math.min(doc.total, shift(Math.min(cue.end + 0.18, cue.start + words.at(-1).end + 0.26))),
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

// s01: rung nhẹ khung hình ngay 0:00.01 lúc đập thud + nước chuyển động
shot(1).shake = [{ at: 0.01, amp: 12, dur: 0.34 }];
// s03: Nhãn COBURG · DEUTSCHLAND + hiệu ứng bể sáng chớp tắt cúp điện đúng chữ Strom aus
shot(3).params.custom.push(
  { kind: 'locBadge', at: shot(3).start, text: 'COBURG · DEUTSCHLAND' },
  { kind: 'blackout', at: shift(marks.stromAt), mode: 'flicker', maxDark: 0.78 },
);
shot(3).shake = [{ at: shift(marks.stromAt), amp: 10, dur: 0.24 }];
// s04: Giữ nhãn COBURG · DEUTSCHLAND trên bể tối
shot(4).params.custom.push({ kind: 'locBadge', at: shot(4).start, text: 'COBURG · DEUTSCHLAND' });
shot(4).bgDim = 0.24;
// s09: Rung nhẹ đúng cú xịt tia nước Wasserstrahl
shot(9).shake = [{ at: shift(marks.jetAt), amp: 13, dur: 0.28 }];
// s11: Bóng đèn chập điện (spark + rung ở Kurzschluss) → phụt tối đen ở Licht aus + chữ lớn KURZSCHLUSS. / LICHT AUS.
shot(11).params.custom.push(
  { kind: 'blackout', at: shift(marks.kurzAt), offAt: shift(marks.lichtAusAt), mode: 'sparkOff', maxDark: 0.92 },
  {
    kind: 'deadpanStack',
    y: 420,
    lines: [
      { text: 'KURZSCHLUSS.', at: shift(marks.kurzAt), size: 126 },
      { text: 'LICHT AUS.', at: shift(marks.lichtAusAt), size: 138, white: true },
    ],
  },
);
shot(11).shake = [{ at: shift(marks.kurzAt), amp: 20, dur: 0.32 }];
// s12: Cắt ngay sang bạch tuộc nằm thư giãn tỉnh bơ (Cinema Frame 5:4) + chữ lớn PROBLEM GELÖST. thoáng phía trên
shot(12).params.custom.push({
  kind: 'deadpanStack',
  y: 280,
  lines: [{ text: 'PROBLEM GELÖST.', at: shift(marks.problemAt), size: 122 }],
});
// s13: Huy hiệu 9 GEHIRNE căn giữa thoáng đúng chữ neun Gehirne
shot(13).params.custom.push({ kind: 'brainBadge', at: shift(marks.neunAt), num: '9', label: 'GEHIRNE' });

for (const drop of doc.comedyDrops || []) drop.t = shift(drop.t);
for (const sound of audio.shortsSfx || []) sound.t = shift(sound.t);

// Gắn 4 SFX đặc thù 48 kHz CC0 của tập Krake Otto:
audio.shortsSfx = audio.shortsSfx || [];
audio.shortsSfx.push(
  { tag: 'water_hook', file: `audio/wilde-typen/${slug}/hook-water.wav`, t: 0, db: -7 },
  { tag: 'power_down', file: `audio/wilde-typen/${slug}/power-down.wav`, t: shift(marks.stromAt), db: -14 },
  { tag: 'water_squirt', file: `audio/wilde-typen/${slug}/water-squirt.wav`, t: shift(marks.jetAt), db: -12 },
  { tag: 'electric_zap', file: `audio/wilde-typen/${slug}/electric-zap.wav`, t: shift(marks.kurzAt), db: -12 },
);
audio.shortsSfx.sort((a, b) => a.t - b.t);

// Nhạc nền Pixabay Sneaky Mischief (120 BPM, trộn -20 đến -22 dB dưới VO):
// - Vào nhẹ sau hook SFX ở 0:00.36
// - CẮT NHẠC (Music Drop) ĐÚNG 0,50 GIÂY ngay sau chữ "Licht aus." rồi vào lại nhẹ cho câu chốt!
// - Zero Outro: không fade-out cuối để ăn Loop mượt về 0:00.
const dropStart = round(shift(marks.lichtAusEnd) + 0.02);
const dropEnd = round(dropStart + 0.50);
const resumeFadeEnd = round(dropEnd + 0.25);

Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0,
  volume: 0.20,
  filter: `volume='if(lt(t,0.36),0,if(lt(t,0.58),(t-0.36)/0.22,if(between(t,${dropStart},${dropEnd}),0,if(between(t,${dropEnd},${resumeFadeEnd}),0.85*(t-${dropEnd})/0.25,if(gt(t,${resumeFadeEnd}),0.85,1)))))':eval=frame`,
});
audio.duck = { threshold: 0.045, ratio: 2.8, attack: 18, release: 320 };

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

console.log(`Krake-Otto · ${doc.total}s (Zero Outro 0.20s Loop) · ${doc.shots.length} cảnh · ${doc.captions.length} cụm phụ đề · ${subtitles.length} dòng SRT`);
console.log(`Mốc chính: Strom@${shift(marks.stromAt)}s · Wasserstrahl@${shift(marks.jetAt)}s · Kurzschluss@${shift(marks.kurzAt)}s · Drop 0.50s@${dropStart}–${dropEnd}s · Problem@${shift(marks.problemAt)}s · 9Gehirne@${shift(marks.neunAt)}s`);
console.log('Mốc chụp kiểm tra: ' + [
  0.35,
  round(shot(2).start + 0.45),
  round(shot(3).start + 0.8),
  round(shift(marks.stromAt) + 0.55),
  round(shot(5).start + 1.2),
  round(shot(6).start + 0.7),
  round(shot(8).start + 1.2),
  round(shot(9).start + 0.45),
  round(shot(10).start + 0.6),
  round(shift(marks.kurzAt) + 0.12),
  round(shift(marks.lichtAusAt) + 0.35),
  round(shot(12).start + 0.45),
  round(shift(marks.neunAt) + 0.45),
  round(shot(14).start + 1.0),
].join(','));
