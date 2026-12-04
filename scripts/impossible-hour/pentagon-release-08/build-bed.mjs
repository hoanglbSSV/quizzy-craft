// Dựng nền nhạc cho tập theo timeline VO đã compile (chạy lại sau mỗi lần align/compile làm đổi thời lượng):
//   node documentary/tools/doc.mjs compile scripts/impossible-hour/pentagon-release-08/episode.json
//   node scripts/impossible-hour/pentagon-release-08/build-bed.mjs
//   node documentary/tools/doc.mjs compile scripts/impossible-hour/pentagon-release-08/episode.json   (nạp bed mới)
// Nhạc 4:14 lặp + crossfade 4s cho đủ độ dài; trộn: radar ping thưa ở chương 2, glitch đầu mỗi video CENTCOM, tiếng giấy ở cảnh hồ sơ.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import vm from 'node:vm';

const slug = 'pentagon-release-08';
const A = `audio/documentary/${slug}`, OUT = `out/documentary/${slug}`, DEST = `${A}/prepared`;
fs.mkdirSync(DEST, { recursive: true });
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(`${OUT}/${slug}.js`, 'utf8'), ctx);
const D = ctx.window.QUIZ_DATA.doc, T = D.total;
const cue = Object.fromEntries(D.cues.map((c) => [c.id, c]));
const ff = (args) => { const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-nostdin', '-y', '-v', 'error', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(r.stderr); };
const r3 = (n) => +n.toFixed(3);

// 1) nhạc lặp đủ dài, crossfade giữa các vòng
const music = `${A}/music/music-bed.mp3`;
const loops = Math.ceil(T / 250) + 1;
const ins = Array.from({ length: loops }, () => ['-i', music]).flat();
let fc = '', last = '[0:a]';
for (let i = 1; i < loops; i++) { fc += `${last}[${i}:a]acrossfade=d=4:c1=tri:c2=tri[x${i}];`; last = `[x${i}]`; }
fc += `${last}atrim=0:${r3(T)},asetpts=PTS-STARTPTS,highpass=f=40,loudnorm=I=-29:TP=-4:LRA=9,aresample=48000,afade=t=in:d=3,afade=t=out:st=${r3(T - 5)}:d=5[m]`;
ff([...ins, '-filter_complex', fc, '-map', '[m]', '-ac', '2', '-c:a', 'pcm_s16le', `${DEST}/music-loop.wav`]);

// 2) sự kiện âm thanh
const ev = [];
const c22 = cue.v22, c37 = cue.v37;
for (let t = c22.start + 1; t < c37.end; t += 7) ev.push({ f: `${A}/sfx/radar ping ambience.mp3`, at: t, db: -14 });
for (const id of ['v40', 'v41', 'v42']) ev.push({ f: `${A}/sfx/digital signal glitch subtle.mp3`, at: cue[id].start - 0.2, db: -10 });
ev.push({ f: `${A}/sfx/digital signal glitch subtle.mp3`, at: (cue.v43.start + cue.v43.end) / 2, db: -10 });
for (const id of ['v07', 'v46', 'v67']) ev.push({ f: `${A}/sfx/paper folder handling.mp3`, at: cue[id].start, db: -12, len: 1.6 });

const evIns = ev.map((e) => ['-i', e.f]).flat();
let fx = '';
ev.forEach((e, i) => {
  const trim = e.len ? `atrim=0:${e.len},afade=t=out:st=${e.len - 0.4}:d=0.4,` : '';
  fx += `[${i + 1}:a]${trim}aresample=48000,aformat=channel_layouts=stereo,volume=${e.db}dB,adelay=${Math.round(e.at * 1000)}|${Math.round(e.at * 1000)}[e${i}];`;
});
fx += `[0:a]${ev.map((_, i) => `[e${i}]`).join('')}amix=inputs=${ev.length + 1}:normalize=0:duration=first[o]`;
ff(['-i', `${DEST}/music-loop.wav`, ...evIns, '-filter_complex', fx, '-map', '[o]', '-c:a', 'pcm_s16le', `${DEST}/bed.wav`]);
console.log(`✔ ${DEST}/bed.wav (${r3(T)}s, ${ev.length} sự kiện âm thanh)`);
