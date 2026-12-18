import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { applyShortsBeats } from '../../../documentary/tools/shorts-beats.mjs';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const episodeId = 'akiya-japan';
const episode = `scripts/weltkompass/${episodeId}`;
const out = `out/documentary/${episodeId}`;
const audioDir = `audio/documentary/${episodeId}`;
const images = `images/documentary/${episodeId}`;
const fps = 30;
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const round = (time) => Number(time.toFixed(3));
const frame = (time) => Math.round(time * fps) / fps;
const duration = (file) => {
  const seconds = Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Không đọc được thời lượng ${file}`);
  return seconds;
};

const speech = readFileSync(`${episode}/voice-list.md`, 'utf8').match(/```text\r?\n([\s\S]+?)\r?\n```/)[1].replace(/\s+/g, ' ');
const aligned = readJson(`${episode}/words.json`);
if (aligned.map(({ text }) => text).join(' ') !== speech) throw new Error('Lời và mốc từng từ khác nhau.');
mkdirSync(out, { recursive: true });

const voice = `${audioDir}/voice.mp3`;
const music = `${audioDir}/flow-of-curiosity-115695.mp3`;
const sourceDuration = duration(voice);
const lead = 0.13;
const rate = 1.023;
const sampleRate = 16000;
const samples = execFileSync(ffmpeg, ['-v', 'error', '-i', voice, '-ac', '1', '-ar', String(sampleRate), '-f', 's16le', '-'], { maxBuffer: 8_000_000 });
const edits = [];
for (const [index, next] of aligned.entries()) {
  const previous = aligned[index - 1];
  if (!previous || !/[.!?]$/.test(previous.text)) continue;
  const target = next.text === 'Der' ? 0.4 : 0.18;
  // Only edit at a quiet sample window inside the aligned break.
  const first = Math.ceil((previous.end + 0.007) * sampleRate);
  const last = Math.floor((next.start - 0.007) * sampleRate);
  const window = 80;
  let best = null;
  for (let i = first + window; i + window <= last; i += 16) {
    let power = 0;
    for (let j = i - window; j < i + window; j++) power += (samples.readInt16LE(j * 2) / 32768) ** 2;
    if (!best || power < best.power) best = { i, power };
  }
  if (!best || best.power / (2 * window) > 0.005 ** 2) {
    if (next.text === 'Der') throw new Error('Cần điểm im an toàn trước “Der Haken”.');
    continue;
  }
  const at = best.i / sampleRate;
  const gap = next.start - previous.end;
  const pad = Math.max(0, target * rate - gap);
  let trim = Math.min(Math.max(0, (gap - target * rate) / 2), (at - previous.end) / 2, (next.start - at) / 2);
  for (let j = Math.floor((at - trim) * sampleRate); j < Math.ceil((at + trim) * sampleRate); j++) {
    if (Math.abs(samples.readInt16LE(j * 2)) > 490) {
      trim = 0;
      break;
    }
  }
  if (pad + trim > 0.012) edits.push({ at, pad, trim });
}

let cursor = 0;
const segments = edits.map(({ at, pad, trim }, index) => {
  const filter = `[0:a]atrim=start=${cursor}:end=${at - trim},asetpts=PTS-STARTPTS${pad ? `,apad=pad_dur=${pad}` : ''}[v${index}]`;
  cursor = at + trim;
  return filter;
});
segments.push(`[0:a]atrim=start=${cursor},asetpts=PTS-STARTPTS[v${segments.length}]`);
const concat = segments.map((_, index) => `[v${index}]`).join('');
const voiceMix = `${out}/voice-paced.flac`;
const voiceFilter = `${segments.join(';')};${concat}concat=n=${segments.length}:v=0:a=1,atempo=${rate},highpass=f=72,loudnorm=I=-17:TP=-2:LRA=6,aresample=48000,adelay=${Math.round(lead * 1000)}:all=1`;
execFileSync(ffmpeg, ['-y', '-hide_banner', '-v', 'error', '-i', voice, '-filter_complex', voiceFilter, '-ac', '1', voiceMix], { stdio: 'inherit' });

const shift = (seconds) => round(lead + (seconds + edits.reduce((sum, edit) => seconds > edit.at ? sum + edit.pad - 2 * edit.trim : sum, 0)) / rate);
const spoken = aligned.map(({ text, start, end }) => ({ text, start: shift(start), end: shift(end) }));
if (Math.abs(duration(voiceMix) - shift(sourceDuration)) > 0.09) throw new Error('Mốc thời gian lệch khỏi VO đã xử lý.');
const total = Math.ceil((duration(voiceMix) + 0.78) * fps) / fps;
const token = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, '');
function at(phrase, end = false) {
  const phraseWords = phrase.split(' ').map(token);
  const index = spoken.findIndex((_, i) => phraseWords.every((word, j) => token(spoken[i + j]?.text || '') === word));
  if (index < 0) throw new Error(`Thiếu mốc từ “${phrase}”.`);
  return end ? spoken[index + phraseWords.length - 1].end : spoken[index].start;
}

const captions = [];
const display = { siebenunddreißig: '37', fünfundsechzig: '65', null: '0' };
let group = [];
function flushCaption() {
  if (!group.length) return;
  captions.push({ start: group[0].start, end: Math.max(group.at(-1).end + 0.06, group[0].start + 0.56), words: group });
  group = [];
}
for (const [i, word] of spoken.entries()) {
  const shown = display[token(word.text)] ? word.text.replace(token(word.text), display[token(word.text)]) : word.text.replaceAll('-', '‑');
  if (word.text === 'leerstehende' && spoken[i - 1]?.text === 'hier,') flushCaption();
  if (group.length && (group.length === 6 || [...group.map((item) => item.text), shown].join(' ').length > 39)) flushCaption();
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
const footage = (id, px) => asset(id, `${images}/broll/px${px}.mp4`);
const berlin = footage('berlin', 15183);
const rural = footage('rural', 216712);
const wood = footage('wood', 260384);
const village = footage('village', 266006);
const bay = footage('bay', 213815);
const skyline = footage('skyline', 256109);
const hikari = asset('hikari', `${images}/hikari-side.jpg`, 'Kuroshio no Neko · CC BY 4.0');
const tabuse = asset('tabuse', `${images}/tabuse.jpg`, 'Kuroshio no Neko · CC BY 4.0');
const mikasa = asset('mikasa', `${images}/mikasa.jpg`, 'Calistemon · CC BY-SA 4.0');
const japan = asset('japan-map', 'images/documentary/japan-deutschland/maps/jpn-mercator.webp');

const graphic = (name, params = {}, options = {}) => ({ kind: 'graphic', graphic: `akiya-${name}`, params, ...options });
const video = (asset, clipFrom, focalPoint = [0.5, 0.5]) => ({ kind: 'clip', asset, clipFrom, focalPoint });
const photo = (id, options) => graphic('photo', options, { media: { photo: assets[id] } });

const nine = at('neun Millionen');
const empty = at('siebte');
const akiya = at('Akiya');
const compare = at('Das ist fast halb');
const price = at('null Yen');
const reveal = at('Der Haken');
const age = at('fünfundsechzig');
const cta = at('Die ganze Japan-Doku');

const plans = [
  [0, graphic('split', {}, { bg: berlin, bgDim: 0, clipFrom: 1.2, media: { photo: assets[hikari] } })],
  [at('In Japan standen'), photo(hikari, { type: 'hero', location: 'Hikari · Japan', reveal: nine, focal: '52% 45%' })],
  [at('Das ist fast jede'), graphic('grid', { empty, akiya })],
  [at('In der Statistik'), graphic('definition', { rows: [at('freie Mietwohnungen'), at('Zweitwohnsitze')] })],
  [at('Im Großraum'), graphic('map', { count: at('siebenunddreißig'), compare }, { media: { map: assets[japan] } })],
  [at('Viele ländliche'), graphic('rural', {}, { bg: rural, bgDim: 0.15, clipFrom: 5.6, focalPoint: [0.58, 0.47] })],
  [at('Ein Schnäppchen'), photo(tabuse, { type: 'house', location: 'Tabuse · Beispielbild', focal: '22% 52%' })],
  [at('In Okutama'), photo(tabuse, { type: 'price', location: 'Tabuse · Beispielbild', reveal: price, punch: reveal, focal: '40% 48%' })],
  [at('Wer ein altes'), graphic('scale', { tilt: at('Sanierung'), second: at('Abriss') })],
  [at('Und auf dem Land'), video(wood, 2.6, [0.38, 0.50])],
  [at('Fast jeder dritte'), graphic('age', { count: age })],
  [at('Wo junge Leute'), video(village, 2.0, [0.54, 0.55])],
  [at('bleiben ältere'), photo(mikasa, { type: 'house', location: 'Mikasa · Hokkaido', focal: '54% 46%' })],
  [at('Hightech-Metropole'), video(bay, 23.3, [0.50, 0.49])],
  [at('leerstehende Holzhäuser dort'), photo(tabuse, { type: 'house', location: 'Tabuse · Japan', focal: '32% 48%' })],
  [cta, graphic('cta', {}, { bg: skyline, bgDim: 0.06, clipFrom: 15.2, focalPoint: [0.68, 0.47] })],
];
const shots = plans.map(([time, plan], index) => {
  const start = frame(time);
  const end = index + 1 < plans.length ? frame(plans[index + 1][0]) : total;
  const medium = assets[plan.bg || plan.asset];
  const clipFrom = plan.clipFrom || 0;
  if (end <= start || (medium?.video && clipFrom + end - start > medium.vdur)) throw new Error(`Thời lượng cảnh ${index + 1} không hợp lệ.`);
  return {
    id: `s${String(index + 1).padStart(2, '0')}`, cue: 'vo', start, end, flags: [],
    transition: { type: 'cut' }, motion: { zoom: [1, 1], from: [0, 0], to: [0, 0], ease: 'linear' },
    rate: 1, loop: false, clipFrom, focalPoint: [0.5, 0.5], vdur: medium?.vdur, ...plan,
  };
});

const bundle = await build({ entryPoints: [`${episode}/graphics/short.mjs`], platform: 'browser', format: 'iife', bundle: true, write: false });
const bytes = bundle.outputFiles[0].contents;
const graphics = `${out}/graphics-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.js`;
writeFileSync(graphics, bytes);
const profile = readJson('documentary/profiles/weltkompass/v2.json');
profile.look.vignette = 0.10;
profile.timing = { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0.16 };

const title = 'Warum in Japan 9 Millionen Wohnungen und Häuser leer stehen';
const musicMix = `${out}/music-paced.flac`;
const musicStart = 1.5;
const musicRate = 110 / 120;
if (duration(music) < musicStart + total * musicRate) throw new Error('Đoạn nhạc ngắn hơn phim.');
execFileSync(ffmpeg, ['-y', '-hide_banner', '-v', 'error', '-ss', String(musicStart), '-i', music,
  '-af', `atempo=${musicRate},highpass=f=55`, '-t', String(total + 0.2), '-ar', '48000', musicMix], { stdio: 'inherit' });
const data = {
  title,
  audio: {
    voice: [{ file: voiceMix, scene: 'vo', delay: 0 }],
    music: { file: musicMix, volume: 10 ** (-23 / 20), fadeIn: 0.26, fadeOut: 0.5 },
    duck: { threshold: 0.045, ratio: 1.8, attack: 24, release: 320 }, targetLufs: -16,
  },
  doc: {
    episodeId, title, channelId: 'weltkompass', styleVersion: 'v2', language: 'de-DE', mode: 'final', portrait: {},
    scripts: [`../${graphics}`], fps, total, profile, assets, shots, captions, sfx: [],
    cues: [{ id: 'vo', start: 0, end: total, text: speech }],
  },
};

const beats = [
  { tag: 'thud', cue: 'vo', at: '@neun Millionen', db: -18 },
  { tag: 'bloop', cue: 'vo', at: '@siebte', db: -18 },
  { tag: 'ding', cue: 'vo', at: '@null Yen', db: -18 },
  { tag: 'COMEDY_DROP', cue: 'vo', at: '@Der Haken' },
  { tag: 'tick', cue: 'vo', at: '@fünfundsechzig', db: -17 },
];
applyShortsBeats(data, beats, { vo: spoken });
for (const event of data.audio.shortsSfx) if (!existsSync(event.file)) throw new Error(`Thiếu SFX ${event.file}`);

const saveData = (name, value) => writeFileSync(`${out}/${name}.js`, `window.QUIZ_DATA = ${JSON.stringify(value)};\n`);
saveData(episodeId, data);
saveData('review-data', { ...data, doc: { ...data.doc, scripts: [...data.doc.scripts, `../${episode}/review-controls.js`] } });
const reviewUrl = `../../../documentary/index.html?data=${out}/review-data.js&t=0`;
writeFileSync(`${out}/preview.html`, `<!doctype html>\n<html lang="vi"><meta charset="utf-8"><title>WeltKompass · Akiya</title><meta http-equiv="refresh" content="0;url=${reviewUrl}"><a href="${reviewUrl}">Mở bản xem thử</a></html>\n`);

const cover = { ...shots[1], start: 0, end: 1, params: { type: 'cover', focal: '52% 47%' } };
saveData('cover', { doc: { ...data.doc, episodeId: `${episodeId}-cover`, total: 1, shots: [cover], cues: [], captions: [], sfx: [], comedyDrops: [] } });
console.table(shots.map(({ id, start, end, graphic, asset }) => ({ id, start: round(start), end: round(end), visual: graphic || asset })));
console.log(`${total.toFixed(2)} s · ${captions.length} cụm phụ đề · nhạc ngắt ${round(reveal - 0.4)}–${reveal}s · nghỉ lời ${round(reveal - at('für null Yen', true))}s`);

