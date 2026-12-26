import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';
import { prepareAudio } from '../../tools/prepare-audio.mjs';

const slug = 'kraehe-maske';
const out = `out/wilde-typen/${slug}/${slug}`;
const round = (n) => Math.round(n * 1000) / 1000;
const voiceStart = 0.42; // 0:00.00 đập tiếng quạ kêu KRÄH! + bass thump; VO vào 0:00.42
const openingPad = round(voiceStart - 0.24);

// Chuẩn bị VO đã cắt sạch lặng hai đầu và nhạc 122 BPM không lặng đầu
prepareAudio(slug);
const musicFile = `out/wilde-typen/${slug}/audio/music.mp3`;
const editFile = `scripts/wilde-typen/${slug}/audio-edit.json`;
const trimMarker = `out/wilde-typen/${slug}/audio/.music-trimmed`;
const needTrim = !existsSync(trimMarker) ||
  statSync(trimMarker).mtimeMs < Math.max(statSync(musicFile).mtimeMs, statSync(editFile).mtimeMs);
if (needTrim) {
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  const temp = musicFile.replace(/\.mp3$/, '.tight.mp3');
  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', musicFile, '-af', 'atrim=start=0.19,asetpts=PTS-STARTPTS', '-c:a', 'libmp3lame', '-q:a', '2', temp], { stdio: 'inherit' });
  renameSync(temp, musicFile);
  writeFileSync(trimMarker, 'trimmed 0.19s\n');
}

const pop = (at, parts, size = 128, y = 260) => ({ type: 'pop', at, parts, size, y });

let subtitleCues;
let marks = {};

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0) => round(mark(id, word) + offset);
  const start = (id) => cues[id].start;
  const end = (id) => cues[id].end;
  const video = (s, bg, from, focus, zoom, fx = [], label = null) => ({ start: s, bg, from, focus, zoom, fx, label });
  const still = (s, bg, focus, zoom, fx = [], label = null) => ({ start: s, bg, focus, zoom, fx, label });

  const hookMid = at('c01', 'Krähe', -0.05);
  const maskAt = at('c02', 'Forscher', -0.04);
  const chaosAt = at('c02', 'fingen', -0.08);
  const counterAt = at('c03', 'Noch', -0.05);
  const diveVideoAt = at('c03', 'wurde', 0.15);
  const attackAt = at('c03', 'Luft', -0.18);
  const machtenAt = at('c05', 'machten', -0.06);
  const stampAt = at('c06', 'Fahndungsfoto', -0.04);
  const youngAt = at('c06', 'einfach', 0.02);
  const finalEyeAt = at('c06', 'weiter', -0.22);

  marks = {
    hudAt: round(start('c02') + 0.08),
    sourceAt: round(maskAt),
    counterAt,
    attackAt: at('c03', 'attackiert'),
    pauseStart: round(end('c04') + 0.02),
    machtenAt,
    stampAt,
  };

  return {
    scenes: [
      // s01 (0:00 → ~1.6s): Cận cảnh quạ đen mở mỏ kêu + zoom 100→115% + NIEMALS VERÄRGERN!
      video(0, 'call', 0.65, [0.46, 0.42], [1.12, 1.30],
        [pop(0.02, [['NIEMALS', 'w'], ['VERÄRGERN!', 'r']], 132, 320)]),
      // s02 (~1.6s → ~3.2s): Quạ 4K dọc quay đầu nhìn thẳng vào camera
      video(hookMid, 'vertical_crow', 4.6, [0.54, 0.36], [1.04, 1.17],
        [pop(0.0, [['NIEMALS', 'w'], ['VERÄRGERN!', 'r']], 132, 320)]),
      // s03 (~3.2s → ~5.7s): Quạ 4K nhìn chằm chằm trực diện + HUD quét khuôn mặt màu đỏ
      video(start('c02'), 'stare_4k', 27.0, [0.43, 0.44], [1.03, 1.14]),
      // s04 (~5.7s → ~8.1s): Mặt nạ trắng rợn người + Quelle: Univ. of Washington mép trái dưới
      video(maskAt, 'mask_4k', 25.5, [0.44, 0.46], [1.04, 1.15], [], 'Illustration'),
      // s05 (~8.1s → ~9.9s): Đàn quạ vỗ cánh bay loạn qua ngọn cây
      video(chaosAt, 'crows_chaos', 1.4, [0.56, 0.44], [1.02, 1.12]),
      // s06 (~9.9s → ~12.8s): Đàn quạ đậu kín cành cây hoàng hôn + Counter 1 → 17 JAHRE
      video(start('c03'), 'crows_sunset', 3.8, [0.45, 0.46], [1.02, 1.10]),
      // s07 (~12.8s → ~14.2s): Quạ tung cánh sà xuống từ trên cao
      video(diveVideoAt, 'takeoff', 30.2, [0.56, 0.50], [1.05, 1.16]),
      // s08 (~14.2s → ~15.6s): Ảnh chụp siêu nét quạ lao giơ vuốt tấn công (< 1.5s, zoom gắt + rung)
      still(attackAt, 'crow_dive', [0.54, 0.50], [1.00, 1.24]),
      // s09 (~15.6s → ~18.9s): 2 con quạ đen quay đầu nhìn nhau (Commons CC0 dọc) + ngắt nhạc 0.35s
      video(start('c04'), 'pair_crows', 0.2, [0.46, 0.42], [1.02, 1.13]),
      // s10 (~18.9s → ~20.3s): Cả đàn quạ bay rợp trời hoàng hôn cùng một hướng, nhạc bung trở lại
      video(machtenAt, 'flock_sky', 14.3, [0.64, 0.45], [1.02, 1.14]),
      // s11 (~20.3s → ~23.2s): Mặt nạ tối tương phản + Đóng dấu đỏ GESUCHT đập rung ở Fahndungsfoto
      video(start('c06'), 'mask_4k', 3.5, [0.44, 0.46], [1.06, 1.18], [], 'Illustration'),
      // s12 (~23.2s → ~24.8s): Quạ con lông tơ xù mắt mở sáng nhìn rõ
      video(youngAt, 'young', 11.2, [0.49, 0.42], [1.03, 1.14]),
      // s13 (~24.8s → hết): Cận mắt quạ đen 4K zoom sát giữa khung, cắt cụt sau 0.12s nối thẳng về 0:00
      video(finalEyeAt, 'raven_4k', 4.0, [0.46, 0.50], [1.16, 1.36]),
    ],
    sfx: [],
  };
});

// Hậu xử lý: dịch mốc theo openingPad, gắn đồ họa custom, rung khung hình, SFX & Seamless Loop
const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(t + openingPad);

doc.total = shift(doc.total);
doc.captions = [];
doc.profile.timing.fadeIn = 0;
doc.profile.timing.fadeOut = 0; // Zero Outro — không màn hình đen cuối
doc.scripts.push(`../scripts/wilde-typen/${slug}/graphics.js`);

for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}
for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = shift(shot.end);
  shot.graphic = slug;
  shot.params.custom = [];
  for (const effect of shot.params.fx) {
    if (i === 0 && effect.at <= 0.05) effect.at = 0.02;
    else if (i === 1 && effect.at === 0) effect.at = shot.start;
    else effect.at = shift(effect.at);
  }
}

// Gắn hiệu ứng đặc trưng theo từng cảnh (s01..s13)
const shot = (idx) => doc.shots[idx - 1];
// s01: rung nhẹ khung hình ngay 0:00 lúc tiếng quạ kêu KRÄH!
shot(1).shake = [{ at: 0.01, amp: 15, dur: 0.38 }];
// s03: HUD quét khuôn mặt màu đỏ + Quelle mép trái
shot(3).params.custom.push(
  { kind: 'faceHud', at: shift(marks.hudAt), lockAfter: 0.72 },
);
// s04 & s05: Quelle: Univ. of Washington đẩy sát mép trái dưới
shot(4).params.custom.push({ kind: 'leftSource', at: shift(marks.sourceAt), text: 'Quelle: Univ. of Washington' });
shot(5).params.custom.push({ kind: 'leftSource', at: shot(5).start, text: 'Quelle: Univ. of Washington' });
// s06: Counter nhảy số nhanh 1 → 17 JAHRE
shot(6).bgDim = 0.22;
shot(6).params.custom.push({ kind: 'yearCounter', at: shift(marks.counterAt), to: 17, duration: 0.92, label: 'JAHRE SPÄTER' });
// s08: Rung mạnh ở cú lao tấn công aus der Luft attackiert!
shot(8).shake = [{ at: shift(marks.attackAt), amp: 18, dur: 0.34 }];
// s11: Đóng dấu đỏ GESUCHT đập mạnh + rung khung hình đúng chữ Fahndungsfoto
shot(11).bgDim = 0.26;
shot(11).params.custom.push({ kind: 'wantedStamp', at: shift(marks.stampAt), text: 'GESUCHT', sub: 'FEIND #1 · WEITERGEGEBEN', dy: -110 });
shot(11).shake = [{ at: shift(marks.stampAt), amp: 24, dur: 0.36 }];

for (const drop of doc.comedyDrops || []) drop.t = shift(drop.t);
for (const sound of audio.shortsSfx || []) sound.t = shift(sound.t);

// Gắn 3 SFX chuyên biệt của tập:
// - 0:00.00: tiếng quạ kêu gắt KRÄH! + bass thump
// - HUD quét khuôn mặt: tiếng beep-beep
// - Counter 1 → 17 JAHRE: tiếng tick tua nhanh + pop chốt 17
audio.shortsSfx = audio.shortsSfx || [];
audio.shortsSfx.push(
  { tag: 'crow_hook', file: `audio/wilde-typen/${slug}/hook-crow.wav`, t: 0, db: -4 },
  { tag: 'hud_beep', file: `audio/wilde-typen/${slug}/hud-beep.wav`, t: shift(marks.hudAt), db: -14 },
  { tag: 'counter_ticks', file: `audio/wilde-typen/${slug}/counter-ticks.wav`, t: shift(marks.counterAt), db: -15 },
);
audio.shortsSfx.sort((a, b) => a.t - b.t);

// Nhạc nền tiết tấu nhanh vào ngay 0:00, NGẮT TRẮNG 0.35s ngay sau "Das Beste daran:",
// dịu nhẹ ở phần dẫn rồi bung lại 100% đúng chữ "machten mit", KHÔNG fade-out cuối (Seamless Loop)!
const dropStart = shift(marks.pauseStart);
const dropEnd = round(dropStart + 0.35);
const resumeAt = shift(marks.machtenAt);
// Bỏ bớt comedyDrops khỏi bộ ngắt mặc định của renderer? KHÔNG: giữ comedyDrops tại @Selbst để player.js punch-in 115%,
// nhưng kiểm soát envelope ngắt trắng 0.35s + bung ở machten mit mượt bằng filter (và comedyDrops chỉ ngắt đúng 0.35-0.4s trước @Selbst!)
Object.assign(audio.music, {
  start: 0,
  fadeIn: 0,
  fadeOut: 0, // Zero Outro — không fade-out nhạc để loop dính mượt về 0:00
  volume: 0.24,
  // Sau khi ngắt trắng 0.35s (dropStart..dropEnd), giữ nhịp mỏng 0.35x đến đúng chữ "machten mit" rồi bật lại 1.0x
  filter: `volume='if(between(t,${dropStart},${dropEnd}),0,if(between(t,${dropEnd},${resumeAt}),0.38,1))':eval=frame`,
});
audio.duck = { threshold: 0.05, ratio: 2.6, attack: 18, release: 300 };

writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

// Xuất tệp phụ đề mềm .de.srt bắt buộc khớp timeline cuối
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

console.log(`Krähe-Maske · ${doc.total}s (Seamless Loop, outro 0.12s) · ${doc.shots.length} cảnh · ${subtitles.length} dòng SRT`);
console.log(`Mốc chính: HUD@${shift(marks.hudAt)}s · Counter@${shift(marks.counterAt)}s · Drop@${dropStart}–${dropEnd}s · Resume@${resumeAt}s · Stamp@${shift(marks.stampAt)}s`);
console.log('Mốc chụp kiểm tra: ' + [
  0.35,
  round(shot(2).start + 0.8),
  round(shift(marks.hudAt) + 0.9),
  round(shot(4).start + 1.0),
  round(shot(5).start + 0.8),
  round(shift(marks.counterAt) + 1.15),
  round(shot(7).start + 0.7),
  round(shot(8).start + 0.65),
  round(shot(9).start + 1.4),
  round(shot(10).start + 0.65),
  round(shift(marks.stampAt) + 0.35),
  round(shot(12).start + 0.75),
  round(doc.total - 0.15),
].join(','));
