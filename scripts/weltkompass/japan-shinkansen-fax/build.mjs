import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
const episodeId = 'japan-shinkansen-fax';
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
const music = `${audioDir}/yomah-flow-of-curiosity-115695.mp3`;
const words = json(`${episode}/words.json`);
const speech = readFileSync(`${episode}/voice-list.md`, 'utf8').match(/```text\r?\n([\s\S]+?)\r?\n```/)[1].replace(/\s+/g, ' ');
if (words.map((word) => word.text).join(' ') !== speech) throw new Error('Lời và mốc từ khác nhau.');
mkdirSync(out, { recursive: true });

// Sửa khoảng lặng ở điểm giữa vùng im đã đo, trước khi giãn nhẹ toàn track.
const voiceRate = 0.927;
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
  const delta = (word.text === 'Wie' && words[index + 1]?.text === 'passt' ? 0.4 : 0.18) * voiceRate - (end - start);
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
const question = at('Wie');
const drop = question - 0.4;
const dropGain = `if(lt(t,${drop - 0.07}),1,if(lt(t,${drop}),((${drop}-t)/0.07),if(lt(t,${question}),0,min(1,(t-${question})/0.60))))`;
const musicMix = `${out}/music-paced.flac`;
encode(['-i', music, '-af', `atrim=start=1.5,asetpts=PTS-STARTPTS,atempo=0.94,volume='${dropGain}':eval=frame,highpass=f=55`, '-t', String(total + 0.25), '-ar', '48000', musicMix]);

const captions = [];
const display = { dreihundertzwanzig: '320', zweitausenddreiundzwanzig: '2023', zweitausendfünfundzwanzig: '2025', 'Tohoku-Shinkansen.': 'Tōhoku-Shinkansen.', 'Tokaido-Shinkansen,': 'Tōkaidō-Shinkansen,', achtundfünfzig: '58', 'fünfundsechzig.': '65.' };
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
const visibleCaptions = captions.filter((caption) => caption.start < question || caption.start >= at('Fast'));

const assets = {};
function asset(id, file, credit) {
  if (!existsSync(file)) throw new Error(`Thiếu tư liệu ${file}`);
  const video = file.endsWith('.mp4');
  assets[id] = { file, url: `../${file}`, exists: true, video, credit, ...(video ? { vdur: duration(file) } : {}) };
  return id;
}
const broll = (id, pixabay) => asset(id, `images/documentary/japan/broll/px${pixabay}.mp4`);
const photo = (id, file, credit) => assets[asset(id, `images/documentary/japan/commons/${file}.jpg`, credit)];
const fax = photo('fax', 'p-v056-2', 'MASA · CC BY-SA 3.0');
const seal = photo('seal', 'p-v002-2', 'Culture Japon · CC BY-SA 4.0');
const yen = photo('yen', 'p-v061-1', 'Mokkie · CC BY-SA 3.0');
const trainPhoto = assets[asset('train-photo', `${images}/hayabusa.jpg`, 'MaedaAkihiko · CC BY-SA 4.0')];
const map = assets[asset('map', 'images/documentary/japan-deutschland/maps/jpn-mercator.webp')];
const trainSplit = asset('train-split', `${images}/hayabusa-split.mp4`);
const hayabusa = asset('hayabusa', `${images}/hayabusa-motion.mp4`);
const tokaido = broll('tokaido', 66410);
const sunset = broll('sunset', 243075);
const storm = broll('storm', 214942);
const crossing = broll('crossing', 325563);
const shibuya = broll('shibuya', 236768);
const city = broll('city', 163655);
const temple = broll('temple', 42087);
const tokyo = broll('tokyo', 256109);

const graphic = (name, params = {}, options = {}) => ({ kind: 'graphic', graphic: `japan-fax-${name}`, params, ...options });
const clip = (id, clipFrom, focalPoint) => ({ kind: 'clip', asset: id, clipFrom, focalPoint });
const stat = (value, kicker, detail, source, options = {}) => graphic('stat', { value, kicker, detail, source }, options);
const plans = [
  [0, graphic('split', {}, { bg: trainSplit, bgDim: 0, media: { fax } })],
  [3.43, graphic('photo', { title: 'Fax', detail: 'Osaka · Archiv 2007', focal: 'center 81%' }, { media: { photo: fax } })],
  [at('Willkommen') - 0.07, graphic('title', { kicker: 'WELTKOMPASS', lines: ['Japan'] }, { bg: sunset, clipFrom: 1.6, focalPoint: [0.41, 0.48], bgDim: 0.18 })],
  [at('Das') - 0.06, stat('320 km/h', 'TŌHOKU-SHINKANSEN', 'Hayabusa · Höchstgeschwindigkeit', 'JR East', { bg: hayabusa, bgDim: 0.2, focalPoint: [0.48, 0.46] })],
  [at('Auf') - 0.09, graphic('map', { showTokaido: at('Shin-Osaka,') - 0.38 }, { media: { map } })],
  [at('eins') - 0.42, stat('1,6 Min.', 'TŌKAIDŌ-SHINKANSEN', 'Ø Verspätung pro Zug', 'JR Central · Geschäftsjahr 2023', { bg: tokaido, clipFrom: 17, bgDim: 0.31, focalPoint: [0.58, 0.47] })],
  [at('Darin') + 0.1, clip(storm, 2.3, [0.62, 0.52])],
  [at('Beim') - 0.12, graphic('photo', { title: 'Fax im Alltag', detail: 'Öffentliches Fax in Osaka · Archiv 2007', focal: 'center 59%' }, { media: { photo: fax } })],
  [at('vier') - 0.08, graphic('fax-stat')],
  [at('Auf', 18) - 0.12, graphic('photo', { title: 'Hanko', detail: 'Persönlicher Namensstempel', focal: '45% center' }, { media: { photo: seal } })],
  [at('Elektronische') - 0.08, graphic('document', { digital: true, title: 'Elektronische Signatur', source: 'Japans Justizministerium' })],
  [at('Gleichzeitig') - 0.07, graphic('photo', { title: '58 % bargeldlos', detail: 'Anteil am Zahlungswert · Japan 2025', source: 'METI · Inlandsindikator', focal: 'center 48%' }, { media: { photo: yen } })],
  [drop - 0.03, graphic('title', { lines: ['Wie passt das', 'zusammen?'] }, { bg: crossing, clipFrom: 3, bgDim: 0.27 })],
  [at('Fast') + 0.04, stat('29,4 %', 'JAPAN · 2025', 'Bevölkerung ab 65 Jahren', 'Statistics Bureau of Japan · Volkszählung', { bg: shibuya, clipFrom: 2.2, bgDim: 0.36 })],
  [at('Und', 40) - 0.08, graphic('document', { title: 'Anträge und Belege', source: 'CIAJ · Erhebung 2025' })],
  [at('häufiger') - 0.08, clip(city, 6.25, [0.58, 0.5])],
  [at('Währenddessen') - 0.14, graphic('document', { reform: true, title: 'Analoge Regeln\nwerden überprüft', source: 'Digital Agency Japan' })],
  [at('Wie', question + 1) - 0.1, graphic('title', { kicker: 'WELTKOMPASS', lines: ['Japan im Wandel'] }, { bg: temple, clipFrom: 2.4, bgDim: 0.14 })],
  [at('verlinkten') - 0.48, graphic('title', { kicker: 'WEITERSEHEN', lines: ['Ganze Japan-Doku'], cta: true }, { bg: tokyo, clipFrom: 5.3, focalPoint: [0.49, 0.5], bgDim: 0.17 })],
];

const shots = plans.map(([time, plan], index) => {
  const start = frame(time);
  const end = index + 1 < plans.length ? frame(plans[index + 1][0]) : total;
  const medium = assets[plan.bg || plan.asset];
  const clipFrom = plan.clipFrom || 0;
  if (end <= start) throw new Error(`Mốc cảnh ${index + 1} không tăng.`);
  const rate = Number(plan.rate || 1);
  if (medium?.video && (clipFrom + (end - start) * rate > medium.vdur || round(end - start) > 3.5)) {
    throw new Error(`Kiểm lại thời lượng cảnh ${index + 1} (${medium.file}): ${round(end - start)} s, clip ${medium.vdur} s`);
  }
  return {
    id: `s${String(index + 1).padStart(2, '0')}`, cue: 'vo', start, end, flags: [], transition: { type: 'cut' },
    motion: { zoom: [1, 1], from: [0, 0], to: [0, 0], ease: 'linear' },
    clipFrom, rate, loop: false, focalPoint: [0.5, 0.5], vdur: medium?.vdur, ...plan,
  };
});

const bundle = await build({ entryPoints: [`${episode}/graphics/short.mjs`], platform: 'browser', format: 'iife', bundle: true, write: false, legalComments: 'inline' });
const bytes = bundle.outputFiles[0].contents;
const graphics = `${out}/graphics-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.js`;
writeFileSync(graphics, bytes);
const profile = json('documentary/profiles/weltkompass/v2.json');
profile.look.vignette = 0.11;
profile.timing = { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0 };
profile.sfx['fax-beep'] = { gain: 1, steps: [{ tone: { f: 1100, d: 0.17, gain: 0.10, attack: 0.006 } }] };
profile.sfx.stamp = { gain: 1, steps: [
  { tone: { f: 122, to: 72, d: 0.13, gain: 0.26, attack: 0.005 } },
  { noise: { f: 610, q: 0.9, d: 0.11, gain: 0.2 } },
] };
const sfx = [
  { id: 'soft-whoosh', t: 0.02, g: 0.32 },
  { id: 'fax-beep', t: at('surrt') + 0.05, g: 0.31 },
  { id: 'tick', t: frame(at('eins') - 0.42) + 0.14, g: 0.32 },
  { id: 'stamp', t: at('Hanko.') - 0.03, g: 0.26 },
];

const title = 'Hightech-Züge und Faxgeräte? Japans Paradox';
const data = {
  title,
  audio: {
    voice: [{ file: voiceMix, scene: 'vo', delay: 0 }],
    music: { file: musicMix, volume: 10 ** (-22 / 20), fadeIn: 0.22, fadeOut: 1.25 },
    sfxVolume: profile.audio.sfxVolume,
    duck: { threshold: 0.055, ratio: 1.8, attack: 24, release: 360 }, targetLufs: -16,
  },
  doc: {
    episodeId, title, channelId: 'weltkompass', styleVersion: 'v2', language: 'de-DE',
    mode: 'final', portrait: {}, scripts: [`../${graphics}`], fps, total, profile, assets, shots, captions: visibleCaptions, sfx,
    cues: [{ id: 'vo', start: 0, end: total, text: speech }],
  },
};
const saveData = (name, value) => writeFileSync(`${out}/${name}.js`, `window.QUIZ_DATA = ${JSON.stringify(value)};\n`);
saveData(episodeId, data);
saveData('review-data', { ...data, doc: { ...data.doc, scripts: [...data.doc.scripts, `../${episode}/review-controls.js`] } });
const reviewUrl = `../../../documentary/index.html?data=${out}/review-data.js&t=0`;
writeFileSync(`${out}/preview.html`, `<!doctype html>\n<html lang="vi"><meta charset="utf-8"><title>WeltKompass · Bản xem thử</title><meta http-equiv="refresh" content="0;url=${reviewUrl}"><a href="${reviewUrl}">Mở bản xem thử</a></html>\n`);
const cover = { ...shots[0], end: 1, bg: null, vdur: null, media: { fax, train: trainPhoto }, params: { cover: true } };
saveData('cover', { doc: { ...data.doc, episodeId: `${episodeId}-cover`, total: 1, shots: [cover], cues: [], captions: [], sfx: [] } });
console.table(shots.map(({ id, start, end, graphic, asset }) => ({ id, start: round(start), end: round(end), visual: graphic || asset })));
console.log(`${total.toFixed(2)} s · ${visibleCaptions.length} cụm phụ đề · music drop tại ${round(drop)} s`);
