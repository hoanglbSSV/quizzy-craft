import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const episodeId = 'japan-deutschland';
const episodeDir = `scripts/weltkompass/${episodeId}`;
const audioDir = `audio/documentary/${episodeId}`;
const out = `out/documentary/${episodeId}`;
const fps = 30;
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const frame = (t) => Math.round(t * fps) / fps;
const r3 = (t) => Math.round(t * 1000) / 1000;
const durationOf = (file) => {
  const result = Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
  if (!Number.isFinite(result) || result <= 0) throw new Error(`Không đọc được thời lượng ${file}`);
  return result;
};
const encode = (args) => execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: 'inherit' });

const voice = `${audioDir}/voice.mp3`;
const music = `${audioDir}/wafflemusic-thinking-music-191716.mp3`;
const wordSource = json(`${episodeDir}/words.json`);
const speech = readFileSync(`${episodeDir}/voice-list.md`, 'utf8').match(/```text\r?\n([\s\S]+?)\r?\n```/)[1];
if (wordSource.map((word) => word.text).join(' ') !== speech.trim().replace(/\s+/g, ' ')) throw new Error('Lời và mốc từ khác nhau.');

mkdirSync(out, { recursive: true });
const cues = speech.trim().split(/\r?\n\s*\r?\n/);
const cueStarts = [];
let wordIndex = 0;
for (const cue of cues) {
  cueStarts.push(wordIndex);
  wordIndex += cue.split(/\s+/).length;
}
if (cueStarts.length !== 5) throw new Error('Số đoạn thoại đã đổi.');
const lead = 0.16;
const spoken = wordSource.map(({ text, start, end }) => ({ text, start: r3(start + lead), end: r3(end + lead) }));
const voiceMix = `${out}/voice-normalized.flac`;
encode(['-i', voice, '-af', `highpass=f=70,loudnorm=I=-17:TP=-2:LRA=6,aresample=48000,adelay=${lead * 1000}:all=1`, '-ac', '1', voiceMix]);
const voiceEnd = durationOf(voiceMix);
if (Math.abs(voiceEnd - durationOf(voice) - lead) > 0.08 || voiceEnd < spoken.at(-1).end - 0.08) throw new Error('Thoại lệch mốc từ.');

const total = Math.ceil((voiceEnd + 1.1) * fps) / fps;
const musicMix = `${out}/music-paced.flac`;
const musicRate = Math.min(1, durationOf(music) / (total + 0.25));
encode(['-i', music, '-af', `atempo=${musicRate},apad=whole_dur=${total + 0.12}`, '-ar', '48000', musicMix]);

const group = [];
const captions = [];
function flush() {
  if (!group.length) return;
  const end = Math.max(group.at(-1).end, group[0].start + 0.64);
  captions.push({ start: group[0].start, end, words: group.map(({ text, start }) => ({ text, start })) });
  group.length = 0;
}
for (const word of spoken) {
  if (group.length && (group.length >= 5 || [...group, word].map(({ text }) => text).join(' ').length > 36 || word.start - group.at(-1).end > 0.3)) flush();
  const display = word.text.replace('Kanto-Ebene', 'Kantō-Ebene');
  group.push({ ...word, text: display });
  if (/[.!?]$/.test(word.text)) flush();
}
flush();
for (let i = 0; i + 1 < captions.length; i++) captions[i].end = Math.min(captions[i].end, captions[i + 1].start);

const at = (word, from = 0) => {
  const found = spoken.slice(from).find(({ text }) => text === word);
  if (!found) throw new Error(`Không có mốc lời ${word}`);
  return found.start;
};
const para = cueStarts.map((index) => frame(spoken[index].start - 0.08));
const cuts = [0, para[1], frame(at('desto', cueStarts[1]) - 0.3), para[2], frame(at('Viele', cueStarts[2]) - 0.14), para[3], frame(at('Starkregen', cueStarts[3]) - 0.18), para[4], frame(at('Tunnel', cueStarts[4]) - 0.55), total];
const assets = {};
function asset(id, file, credit) {
  if (!existsSync(file)) throw new Error(`Thiếu tư liệu ${file}`);
  const video = file.endsWith('.mp4');
  assets[id] = { file, url: `../${file}`, exists: true, video, credit, ...(video ? { vdur: durationOf(file) } : {}) };
  return id;
}
const broll = (name, id) => asset(name, `images/documentary/japan/broll/px${id}.mp4`);
const fuji = broll('fuji', 257186);
const lowland = broll('lowland', 111801);
const city = broll('city', 256109);
const bay = broll('bay', 213815);
const photo = asset('g-cans', 'images/documentary/japan/commons/p-v031-1.jpg', 'Kunitaka NIIDATE · CC BY-SA 2.0');
const texture = (id, file) => assets[asset(id, `images/documentary/${episodeId}/maps/${file}.webp`, 'NASA Earth Observatory')];
const equal = {
  'equalEarth-JPN': texture('japan-equal', 'jpn-equalearth'),
  'equalEarth-DEU': texture('germany-equal', 'deu-equalearth'),
};
const mercator = {
  'mercator-JPN': texture('japan-mercator', 'jpn-mercator'),
  'mercator-DEU': texture('germany-mercator', 'deu-mercator'),
};
const world = texture('world-mercator', 'world-mercator');
const graphic = (name, params = {}) => ({ kind: 'graphic', graphic: name, params });
const clip = (id, clipFrom, focus, label) => ({ kind: 'clip', asset: id, clipFrom, focalPoint: focus, label });
const planned = [
  { ...graphic('japan-deutschland-hook', { reveal: at('sechs') }), media: equal },
  { ...graphic('japan-deutschland-world'), media: { world } },
  { ...graphic('japan-deutschland-scale', { change: at('Karte', cueStarts[1]) + 0.15 }), media: { ...equal, ...mercator } },
  clip(fuji, 23, [0.36, 0.5], 'FUJI · KAWAGUCHI-SEE'),
  {
    ...clip(lowland, 5.2, [0.49, 0.58], 'FLUSSEBENE IN JAPAN'),
    motion: { zoom: [1.17, 1.21], from: [0, 0], to: [0, 0], ease: 'linear' },
  },
  { ...graphic('wk-terrain-japan', { name: 'Kantō-Ebene', to: [139.70, 35.90], dist: 5.7, pitch: 41, bearing: -0.1 }), media: { 'equalEarth-JPN': equal['equalEarth-JPN'] } },
  clip(city, 1.2, [0.66, 0.5], 'GROSSRAUM TOKIO'),
  clip(bay, 3.3, [0.5, 0.5], 'BUCHT VON TOKIO'),
  {
    ...graphic('japan-deutschland-end', { kicker: 'KASUKABE', title: 'Hochwasserschutz unter der Erde', ctaAt: at('Wie', cueStarts[4]) }),
    bg: bay, bgDim: 0.48, clipFrom: 3.3 + cuts[8] - cuts[7], media: { photo: assets[photo] },
  },
];

const shots = planned.map((scene, i) => {
  const start = cuts[i], end = cuts[i + 1];
  if (end <= start) throw new Error(`Mốc cảnh ${i + 1} không tăng.`);
  const medium = assets[scene.asset || scene.bg];
  if (medium?.video && scene.clipFrom + end - start > medium.vdur) throw new Error(`Clip quá ngắn: ${medium.file}`);
  return {
    id: `s${i + 1}`, cue: 'vo', start, end, transition: { type: 'cut' }, flags: [],
    motion: { zoom: [1, 1], from: [0, 0], to: [0, 0], ease: 'linear' },
    rate: 1, loop: false, focalPoint: [0.5, 0.5], vdur: medium?.vdur, ...scene,
  };
});

const bundle = await build({ entryPoints: [`${episodeDir}/graphics/short.mjs`], platform: 'browser', format: 'iife', bundle: true, minify: true, write: false, legalComments: 'inline' });
const bytes = bundle.outputFiles[0].contents;
const graphics = `${out}/graphics-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.js`;
writeFileSync(graphics, bytes);
const profile = json('documentary/profiles/weltkompass/v2.json');
profile.look.vignette = 0.12;
profile.timing = { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0 };
profile.labels = { ...profile.labels, delay: 0.18, fadeIn: 0.25 };
const title = 'Japan ist größer als Deutschland. Warum wirkt es kleiner?';
const data = {
  title,
  audio: {
    voice: [{ file: voiceMix, scene: 'vo', delay: 0 }],
    music: { file: musicMix, volume: 10 ** (-19 / 20), fadeIn: 0.2, fadeOut: 1.4, filter: 'highpass=f=55' },
    duck: { threshold: 0.04, ratio: 2.3, attack: 18, release: 410 }, targetLufs: -16,
  },
  doc: {
    episodeId, title, channelId: 'weltkompass', styleVersion: 'v2', language: 'de-DE',
    mode: 'final', portrait: {}, scripts: [`../${graphics}`],
    fps, total, profile, assets, shots, captions, sfx: [],
    cues: [{ id: 'vo', start: 0, end: total, text: speech.replace(/\s+/g, ' ') }],
  },
};
writeFileSync(`${out}/${episodeId}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);
const coverShot = { ...shots[0], end: 1, params: { cover: true } };
const cover = { doc: { ...data.doc, episodeId: `${episodeId}-cover`, total: 1, shots: [coverShot], cues: [], captions: [] } };
writeFileSync(`${out}/cover.js`, `window.QUIZ_DATA = ${JSON.stringify(cover)};\n`);
console.table(shots.map(({ id, start, end, graphic: name, asset: video }) => ({ id, start: r3(start), end: r3(end), visual: name || video })));
console.log(`${total.toFixed(2)} s · ${captions.length} Untertitelblöcke · ${out}/${episodeId}.js`);
