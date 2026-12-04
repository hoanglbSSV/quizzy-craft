// Dựng nền nhạc cho tập Pentagon Release 07 theo timeline VO đã compile (chạy lại sau mỗi lần align/compile làm đổi thời lượng):
//   node documentary/tools/doc.mjs compile scripts/impossible-hour/pentagon-release-07/episode.json
//   node scripts/impossible-hour/pentagon-release-07/build-bed.mjs
//   node documentary/tools/doc.mjs compile scripts/impossible-hour/pentagon-release-07/episode.json   (nạp bed mới)
// Nhạc Pixabay 2:14 lặp + crossfade 4s. Motif âm thanh của tập: nhạc hạ gần như tắt ở các câu "im lặng"
// (v01, cuối v06, v20, v68); gió sa mạc dưới File 01 (tắt ở v20); trực thăng bay qua ở từ "Helicopters" (v22); tiếng giấy ở cảnh lá thư.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import vm from 'node:vm';

const slug = 'pentagon-release-07';
const A = `audio/documentary/${slug}`, OUT = `out/documentary/${slug}`, DEST = `${A}/prepared`;
fs.mkdirSync(DEST, { recursive: true });
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(`${OUT}/${slug}.js`, 'utf8'), ctx);
const D = ctx.window.QUIZ_DATA.doc, T = D.total;
const cue = Object.fromEntries(D.cues.map((c) => [c.id, c]));
const words = JSON.parse(fs.readFileSync(`scripts/impossible-hour/${slug}/words.json`, 'utf8'));
const wordAt = (id, w) => { const x = words[id].words.find((a) => a.w.toLowerCase().replace(/[^a-z]/g, '') === w); if (!x) throw new Error(`không thấy "${w}" trong ${id}`); return cue[id].start + x.s; };
const ff = (args) => { const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-nostdin', '-y', '-v', 'error', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(r.stderr); };
const r3 = (n) => +n.toFixed(3);

// 1) các cửa sổ "im lặng": [từ, đến, gain còn lại], dốc 0.6s
const quiet = [
  [cue.v01.start - 0.6, cue.v01.end + 0.3, 0.06],
  [wordAt('v06', 'never') - 0.3, cue.v06.end + 0.4, 0.15],
  [cue.v20.start - 0.2, cue.v20.end + 0.5, 0.04],
  [cue.v68.start - 0.2, cue.v68.end + 0.4, 0.08],
];
const R = 0.6;
const gainExpr = quiet.map(([a, b, g]) => `(1-${1 - g}*clip(min((t-${r3(a)}+${R})/${R},(${r3(b)}+${R}-t)/${R}),0,1))`).join('*');

// 2) nhạc lặp đủ dài, crossfade giữa các vòng, áp dốc im lặng
const music = `${A}/music/music-bed.mp3`;
const loops = Math.ceil(T / 128) + 1;
const ins = Array.from({ length: loops }, () => ['-i', music]).flat();
let fc = '', last = '[0:a]';
for (let i = 1; i < loops; i++) { fc += `${last}[${i}:a]acrossfade=d=4:c1=tri:c2=tri[x${i}];`; last = `[x${i}]`; }
fc += `${last}atrim=0:${r3(T)},asetpts=PTS-STARTPTS,highpass=f=40,loudnorm=I=-29:TP=-4:LRA=9,aresample=48000,volume=eval=frame:volume='${gainExpr}',afade=t=in:d=3,afade=t=out:st=${r3(T - 5)}:d=5[m]`;
ff([...ins, '-filter_complex', fc, '-map', '[m]', '-ac', '2', '-c:a', 'pcm_s16le', `${DEST}/music-loop.wav`]);

// 3) gió sa mạc: hai đoạn dưới File 01, tránh v20
const windSegs = [[cue.v09.start, cue.v20.start - 0.3], [cue.v21.start + 0.2, cue.v34.end + 1]];
const ev = [];
for (const [a, b] of windSegs) ev.push({ f: `${A}/sfx/desert-wind.mp3`, at: a, db: -19, len: b - a, loop: true, fadeIn: 1.5 });
ev.push({ f: `${A}/sfx/helicopter-flyby.mp3`, at: wordAt('v22', 'helicopters') - 0.5, db: -15, len: 2.6, fadeIn: 0.4 });
for (const id of ['v52', 'v58', 'v66']) ev.push({ f: `${A}/sfx/paper-letter.mp3`, at: cue[id].start, db: -13, len: 1.6, fadeIn: 0.05 });

const evIns = ev.map((e) => (e.loop ? ['-stream_loop', '-1', '-i', e.f] : ['-i', e.f])).flat();
let fx = '';
ev.forEach((e, i) => {
  const L = r3(e.len), ms = Math.round(e.at * 1000);
  fx += `[${i + 1}:a]atrim=0:${L},asetpts=PTS-STARTPTS,afade=t=in:d=${e.fadeIn},afade=t=out:st=${r3(Math.max(0, L - Math.min(1.2, L / 3)))}:d=${r3(Math.min(1.2, L / 3))},aresample=48000,aformat=channel_layouts=stereo,volume=${e.db}dB,adelay=${ms}|${ms}[e${i}];`;
});
fx += `[0:a]${ev.map((_, i) => `[e${i}]`).join('')}amix=inputs=${ev.length + 1}:normalize=0:duration=first[o]`;
ff(['-i', `${DEST}/music-loop.wav`, ...evIns, '-filter_complex', fx, '-map', '[o]', '-c:a', 'pcm_s16le', `${DEST}/bed.wav`]);
console.log(`✔ ${DEST}/bed.wav (${r3(T)}s, ${ev.length} sự kiện âm thanh, ${quiet.length} cửa sổ im lặng)`);
