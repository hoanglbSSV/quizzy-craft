import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const episodeId = 'tokio-erdbeben';
const episode = `scripts/weltkompass/${episodeId}`;
const out = `out/documentary/${episodeId}`;
const audioDir = `audio/documentary/${episodeId}`;
const images = `images/documentary/${episodeId}`;
const fps = 30;
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const encode = (args) => execFileSync(ffmpeg, ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: 'inherit' });
const frame = (time) => Math.round(time * fps) / fps;
const round = (time) => Math.round(time * 1000) / 1000;
const duration = (file) => {
  const seconds = Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Không đọc được thời lượng ${file}`);
  return seconds;
};

const voice = `${audioDir}/voice.mp3`;
const music = `audio/documentary/iceland-45-fakten/chapters/bearstockmusic-clear-thinking-587756.mp3`;
const words = json(`${episode}/words.json`);
const speech = readFileSync(`${episode}/voice-list.md`, 'utf8').match(/```text\r?\n([\s\S]+?)\r?\n```/)[1].replace(/\s+/g, ' ');
if (words.map((word) => word.text).join(' ') !== speech) throw new Error('Lời và mốc từ khác nhau.');
mkdirSync(out, { recursive: true });

// Sửa khoảng lặng ở điểm giữa vùng im đã đo, trước khi giãn nhẹ toàn track.
const voiceRate = 0.900;
const lead = 0.13;
const scan = spawnSync(ffmpeg, ['-hide_banner', '-i', voice, '-af', 'silencedetect=n=-45dB:d=0.07', '-f', 'null', '-'], { encoding: 'utf8' });
if (scan.status !== 0) throw new Error(`Không dò được khoảng lặng trong VO.\n${scan.stderr}`);
const gaps = [...scan.stderr.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(([, start, end]) => [Number(start), Number(end)]);
const edits = [];
for (const [index, word] of words.entries()) {
  if (!/[.!?]$/.test(words[index - 1]?.text || '')) continue;
  const gap = gaps.find(([start, end]) => start < word.start && end > word.start - 0.035);
  if (!gap) continue;
  const [start, end] = gap;
  const delta = (word.text === 'Ihr' ? 0.4 : 0.18) * voiceRate - (end - start);
  edits.push({ at: (start + end) / 2, delta });
}

const segments = [];
let start = 0;
for (const { at, delta } of edits) {
  const trim = Math.max(0, -delta / 2);
  const pad = Math.max(0, delta);
  segments.push(`[0:a]atrim=start=${start}:end=${at - trim},asetpts=PTS-STARTPTS,apad=pad_dur=${pad}[v${segments.length}]`);
  start = at + trim;
}
segments.push(`[0:a]atrim=start=${start},asetpts=PTS-STARTPTS[v${segments.length}]`);
const voiceMix = `${out}/voice-paced.flac`;
const concat = segments.map((_, index) => `[v${index}]`).join('');
encode(['-i', voice, '-filter_complex', `${segments.join(';')};${concat}concat=n=${segments.length}:v=0:a=1,atempo=${voiceRate},highpass=f=72,loudnorm=I=-17:TP=-2:LRA=6,aresample=48000,adelay=${lead * 1000}:all=1`, '-ac', '1', voiceMix]);

const shift = (time) => round(lead + (time + edits.reduce((sum, { at, delta }) => time > at ? sum + delta : sum, 0)) / voiceRate);
const spoken = words.map(({ text, start, end }) => ({ text, start: shift(start), end: shift(end) }));
const voiceEnd = duration(voiceMix);
if (Math.abs(voiceEnd - shift(duration(voice))) > 0.09) throw new Error('VO sau khi cắt lệch mốc từ.');
const total = Math.ceil((voiceEnd + 0.85) * fps) / fps;
const at = (word, after = 0) => {
  const match = spoken.find(({ text, start }) => text === word && start >= after);
  if (!match) throw new Error(`Không có mốc từ ${word}.`);
  return match.start;
};
const reveal = at('Ihr');
const drop = reveal - 0.4;
const dropGain = `if(lt(t,${drop - 0.07}),1,if(lt(t,${drop}),((${drop}-t)/0.07),if(lt(t,${reveal}),0,min(1,(t-${reveal})/0.60))))`;
const musicMix = `${out}/music-paced.flac`;
encode(['-i', music, '-af', `atrim=start=4,asetpts=PTS-STARTPTS,atempo=0.96,volume='${dropGain}':eval=frame,highpass=f=55`, '-t', String(total + 0.25), '-ar', '48000', musicMix]);

const captions = [];
const display = {
  Zweitausendfünfundzwanzig: '2025', viertausendvierhundertsechsundfünfzig: '4.456',
  sechshundertvierunddreißig: '634', 'Horyu-ji.': 'Hōryū-ji.',
};
let group = [];
function flushCaption() {
  if (!group.length) return;
  captions.push({ start: group[0].start, end: Math.max(group.at(-1).end + 0.04, group[0].start + 0.57), words: group });
  group = [];
}
for (const word of spoken) {
  const shown = display[word.text] || word.text;
  if (group.length && (group.length === 5 || [...group.map((item) => item.text), shown].join(' ').length > 38 || word.start - group.at(-1).end > 0.29)) flushCaption();
  group.push({ ...word, text: shown });
  if (/[.!?]$/.test(word.text)) flushCaption();
}
flushCaption();
for (let i = 0; i + 1 < captions.length; i++) captions[i].end = Math.min(captions[i].end, captions[i + 1].start);

const assets = {};
function asset(id, file, credit) {
  if (!existsSync(file)) throw new Error(`Thiếu tư liệu ${file}`);
  const video = file.endsWith('.mp4');
  assets[id] = { file, url: `../${file}`, exists: true, video, credit, ...(video ? { vdur: duration(file) } : {}) };
  return id;
}
const shinjuku = assets[asset('shinjuku', `${images}/shinjuku.jpg`, 'Mattias Hill · CC BY-SA 3.0')];
const skytree = assets[asset('skytree', `${images}/skytree.jpg`, 'Tokumeigakarinoaoshima · CC0')];
const pagoda = assets[asset('pagoda', `${images}/horyuji.jpg`, 'Daderot · CC0')];
const map = assets[asset('map', 'images/documentary/japan-deutschland/maps/jpn-mercator.webp')];
const skyline = asset('skyline', `${images}/px181116.mp4`);
const tokyo = asset('tokyo', 'images/documentary/japan/broll/px256109.mp4');
const sunrise = asset('sunrise', 'images/documentary/japan/broll/px243075.mp4');
const graphic = (name, params = {}, options = {}) => ({ kind: 'graphic', graphic: `tokio-seismic-${name}`, params, ...options });

const plans = [
  [0, graphic('photo', { type: 'hook', title: ['Warum Tokios', 'Hochhäuser', 'schwanken'], kicker: 'JAPAN · ERDBEBEN', focal: 'center 45%' }, { media: { photo: shinjuku } })],
  [at('Schon') - 0.09, graphic('sway')],
  [at('Japan') - 0.06, graphic('map', { showPlates: at('vier') - 0.4 }, { media: { map } })],
  [at('Zweitausendfünfundzwanzig') - 0.11, graphic('stat', { showBars: at('Erdbeben', 10) })],
  [at('Doch') - 0.07, graphic('title', { title: ['Wie schützt man', 'ein Gebäude?'] }, { bg: skyline, bgDim: 0.19, clipFrom: 2.5 })],
  [at('Bei') - 0.07, graphic('isolation', { move: at('Boden', 23) - 0.26 })],
  [at('Dämpfer') - 0.08, graphic('damper')],
  [at('Beim') - 0.10, graphic('photo', { type: 'tower', title: ['634 m'], kicker: 'TOKYO SKYTREE', focal: '49% center' }, { media: { photo: skytree } })],
  [at('Seine') - 0.11, graphic('core', { move: at('Weiter') - 0.08, damper: at('Öldämpfer') - 0.18 })],
  [drop - 0.05, graphic('photo', { type: 'pagoda', title: ['Shinbashira'], kicker: 'HŌRYŪ-JI · NARA', focal: '50% center', change: at('Eine') }, { media: { photo: pagoda } })],
  [at('Wie', reveal) - 0.08, { kind: 'clip', asset: tokyo, clipFrom: 5.2, focalPoint: [0.67, 0.5] }],
  [at('siehst') - 0.30, graphic('title', { title: ['Ganze Japan-Doku'], cta: true }, { bg: sunrise, bgDim: 0.12, clipFrom: 3.2, focalPoint: [0.44, 0.48] })],
];

const shots = plans.map(([time, plan], index) => {
  const start = frame(time);
  const end = index + 1 < plans.length ? frame(plans[index + 1][0]) : total;
  const medium = assets[plan.bg || plan.asset];
  const clipFrom = plan.clipFrom || 0;
  if (end <= start) throw new Error(`Mốc cảnh ${index + 1} không tăng.`);
  if (medium?.video && (clipFrom + end - start > medium.vdur || round(end - start) > 3.5)) {
    throw new Error(`Cảnh video ${index + 1} dài ${round(end - start)} s, tư liệu ${medium.file} dài ${medium.vdur} s.`);
  }
  return {
    id: `s${String(index + 1).padStart(2, '0')}`, cue: 'vo', start, end, flags: [], transition: { type: 'cut' },
    motion: { zoom: [1, 1], from: [0, 0], to: [0, 0], ease: 'linear' },
    clipFrom, rate: 1, loop: false, focalPoint: [0.5, 0.5], vdur: medium?.vdur, ...plan,
  };
});

const bundle = await build({ entryPoints: [`${episode}/graphics/short.mjs`], platform: 'browser', format: 'iife', bundle: true, write: false });
const bytes = bundle.outputFiles[0].contents;
const graphics = `${out}/graphics-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.js`;
writeFileSync(graphics, bytes);
const profile = json('documentary/profiles/weltkompass/v2.json');
profile.look.vignette = 0.1;
profile.timing = { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0 };
profile.sfx.rumble = { gain: 1, steps: [
  { noise: { d: 1.15, gain: 0.19, f: 105, to: 60, q: 0.72, rise: 0.25 } },
  { tone: { f: 68, to: 46, d: 0.88, gain: 0.15, attack: 0.13 } },
] };
profile.sfx.chime = { gain: 1, steps: [
  { tone: { f: 660, d: 0.3, gain: 0.14, attack: 0.015 } },
  { tone: { f: 990, d: 0.22, gain: 0.07, attack: 0.016 } },
] };
const sfx = [
  { id: 'rumble', t: at('Erdbeben') - 0.12, g: 0.27 },
  { id: 'soft-whoosh', t: shots[2].start - 0.18, g: 0.31 },
  { id: 'tick', t: shots[3].start + 0.16, g: 0.33 },
  { id: 'chime', t: at('Shinbashira,') - 0.07, g: 0.27 },
];

const title = 'Warum Tokios Hochhäuser schwanken';
const data = {
  title,
  audio: {
    voice: [{ file: voiceMix, scene: 'vo', delay: 0 }],
    music: { file: musicMix, volume: 10 ** (-22 / 20), fadeIn: 0.18, fadeOut: 1.35 },
    sfxVolume: profile.audio.sfxVolume,
    duck: { threshold: 0.055, ratio: 1.8, attack: 24, release: 360 }, targetLufs: -16,
  },
  doc: {
    episodeId, title, channelId: 'weltkompass', styleVersion: 'v2', language: 'de-DE',
    mode: 'final', portrait: {}, scripts: [`../${graphics}`], fps, total, profile, assets, shots, captions, sfx,
    cues: [{ id: 'vo', start: 0, end: total, text: speech }],
  },
};
const saveData = (name, value) => writeFileSync(`${out}/${name}.js`, `window.QUIZ_DATA = ${JSON.stringify(value)};\n`);
saveData(episodeId, data);
saveData('review-data', { ...data, doc: { ...data.doc, scripts: [...data.doc.scripts, `../${episode}/review-controls.js`] } });
const reviewUrl = `../../../documentary/index.html?data=${out}/review-data.js&t=0`;
writeFileSync(`${out}/preview.html`, `<!doctype html>\n<html lang="vi"><meta charset="utf-8"><title>WeltKompass · Bản xem thử</title><meta http-equiv="refresh" content="0;url=${reviewUrl}"><a href="${reviewUrl}">Mở bản xem thử</a></html>\n`);
const cover = {
  ...shots[0], end: 1,
  params: { type: 'cover', title: ['WARUM SIE', 'WACKELN!'], kicker: 'WELTKOMPASS · TOKIO', focal: '49% center' },
  media: { photo: skytree },
};
saveData('cover', { doc: { ...data.doc, episodeId: `${episodeId}-cover`, total: 1, shots: [cover], cues: [], captions: [], sfx: [] } });
console.table(shots.map(({ id, start, end, graphic, asset }) => ({ id, start: round(start), end: round(end), visual: graphic || asset })));
console.log(`${total.toFixed(2)} s · ${captions.length} cụm phụ đề · music drop tại ${round(drop)} s`);

