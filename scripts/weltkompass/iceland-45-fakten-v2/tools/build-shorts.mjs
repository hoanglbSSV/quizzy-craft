import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const episodeId = 'iceland-45-fakten-v2';
const episodeDir = `scripts/weltkompass/${episodeId}`;
const shortsDir = `out/documentary/${episodeId}/shorts`;
const outputDir = `${shortsDir}/hooks`;
const compiledFile = `${shortsDir}/source/${episodeId}.js`;
const read = (file) => readFileSync(join(root, file), 'utf8');
const json = (file) => JSON.parse(read(file));
const requireFile = (file) => {
  if (!existsSync(join(root, file))) throw new Error(`Thiếu file: ${file}`);
};
const ms = (time) => Math.round(time * 1000) / 1000;
const fps = 30;

requireFile(compiledFile);
const source = JSON.parse(read(compiledFile).split('window.QUIZ_DATA = ')[1].trim().replace(/;$/, ''));
const doc = source.doc;
if (doc.mode !== 'final' || doc.estimatedTiming || doc.episodeId !== episodeId) {
  throw new Error('Cần dữ liệu đã compile --final và align của Tập 1.');
}
const episode = json(`${episodeDir}/episode.json`);
const alignment = json(episode.words);
const textByCue = new Map(episode.voice.map(({ id, text }) => [id, text]));
const voiceByCue = new Map(source.audio.voice.map((track) => [track.scene, track]));
const shotsById = new Map(doc.shots.map((shot) => [shot.id, shot]));
const portraitGraphics = `${episodeDir}/graphics/shorts.js`;
for (const script of doc.scripts) requireFile(script.slice(3));
requireFile(portraitGraphics);

// Corrections to Whisper spellings/token boundaries for these cues.
// Display text comes from the script. Multiple ASR tokens are merged into one timed beat when needed.
const asrCorrections = {
  Südiesland: 'Südisland', Kulisseta: 'Culiseta', Kyos: 'Kjós', überdating: 'über Dating.',
  ICESAR: 'ICE-SAR', Geländekentnis: 'Geländekenntnis', Kaufes: 'Kaufs',
};
const merges = {
  Islendinger: ['-Boch.', 'Íslendingabók.'],
  Such: ['-', 'Such-'],
  McDonalds: ['Restaurants', 'McDonald’s-Restaurants'],
};
const numbers = {
  zweitausendzwanzig: '2020', neunzig: '90', zweitausendfünfundzwanzig: '2025',
  zweitausenddreizehn: '2013', zweitausendneun: '2009',
};
const normalize = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const ffprobe = process.env.FFPROBE_PATH || (process.env.FFMPEG_PATH || 'ffmpeg').replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1');
const cut = { id: 'cut', type: 'cut' };

function wavDuration(file) {
  requireFile(file);
  const result = spawnSync(ffprobe, [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(root, file),
  ], { encoding: 'utf8' });
  const duration = Number(result.stdout);
  if (result.status !== 0 || !Number.isFinite(duration) || duration <= 0) throw new Error(`Không đo được WAV: ${file}`);
  return duration;
}

function captionsFor(cue, track) {
  const entry = alignment[cue.id];
  const script = textByCue.get(cue.id);
  if (entry?.text !== script || !entry?.words.length) throw new Error(`Mốc từ đã cũ hoặc thiếu: ${cue.id}`);
  const canonical = script.replace('über Dating.', 'über Dating.').split(' ').map((word) => numbers[word] ?? word);
  const spoken = [];
  for (let i = 0; i < entry.words.length; i++) {
    const { w, s, e } = entry.words[i];
    const merge = merges[w];
    if (merge && entry.words[i + 1]?.w === merge[0]) {
      spoken.push({ text: merge[1], s, e: entry.words[++i].e });
    } else {
      const text = cue.id === 'v059' && w === 'Island' ? 'Islands' : (asrCorrections[w.replace(/[.,?!:]$/, '')] ?? w);
      spoken.push({ text, s, e });
    }
  }
  if (spoken.length !== canonical.length) throw new Error(`Số từ lệch kịch bản ở ${cue.id}`);

  const captions = [];
  let words = [];
  let end = 0;
  function finish() {
    if (!words.length) return;
    if (end > words[0].start) captions.push({ start: words[0].start, end, words });
    words = [];
  }
  for (const [i, { text: heard, s, e }] of spoken.entries()) {
    const text = canonical[i];
    if (normalize(heard) !== normalize(text)) throw new Error(`${cue.id}: "${heard}" ≠ "${text}"`);
    const start = ms(cue.start + track.delay + s);
    const captionEnd = Math.min(cue.end, ms(cue.start + track.delay + e));
    const nextText = [...words.map((word) => word.text), text].join(' ');
    if (words.length && (nextText.length > 36 || words.length === 5 || start - end > 0.24)) finish();
    words.push({ text, start });
    end = captionEnd;
    if (/[.!?:]$/.test(text)) finish();
  }
  finish();
  // Adjacent captions can touch at the same aligned timestamp. Clip overlaps from ASR rounding.
  for (let i = 0; i < captions.length - 1; i++) {
    captions[i].end = Math.min(captions[i].end, captions[i + 1].start);
  }
  return captions.filter((caption) => caption.end > caption.start);
}

function addOpening(opening, shots, assets) {
  const first = shots[0];
  const { kicker, headline, label, photo } = opening;
  let media;
  if (photo) {
    const image = photo.shot
      ? shotsById.get(photo.shot)?.media?.photo
      : { file: photo.file, url: '../' + photo.file, exists: true, video: false, credit: photo.credit };
    if (!image?.exists) throw new Error(`Thiếu ảnh mở đầu: ${photo.shot || photo.file}`);
    requireFile(image.file);
    media = { photo: image };
  }

  let start = 0;
  const openingShots = opening.shots.map(({ shot: id, offset, seconds }, index) => {
    const shot = shotsById.get(id);
    const bg = shot?.bg || shot?.asset;
    const clip = doc.assets[bg];
    if (!clip?.video || offset < 0 || !(seconds > 0) || offset + seconds > shot.end - shot.start + 0.001) {
      throw new Error(`Đoạn B-roll mở đầu không hợp lệ: ${id}`);
    }
    requireFile(clip.file);
    assets[bg] = clip;
    const end = ms(start + seconds);
    const hook = {
      id: `${first.id}-hook-${index + 1}`, cue: first.cue, kind: 'graphic', graphic: 'shorts-opening',
      start, end, transition: cut, flags: [], bg, bgDim: 0, media,
      clipFrom: ms(shot.clipFrom + offset * shot.rate), rate: shot.rate, loop: shot.loop, vdur: shot.vdur,
      focalPoint: [0.5, 0.5], motion: { zoom: [1, 1.045], from: [0, 0], to: [0, 0], ease: 'out' },
      params: { kicker, headline, label: photo?.label || label },
    };
    start = end;
    return hook;
  });
  if (start <= 0 || start >= first.end) throw new Error(`Hook vượt biên shot ${first.id}`);
  if (first.graphic === 'wk-big-stat') first.params.at ??= first.start + 0.16;
  first.start = start;
  first.clipFrom = ms(first.clipFrom + start * first.rate);
  if (first.graphic === 'wk-chapter') {
    Object.assign(first, { kind: 'clip', asset: first.bg });
    delete first.graphic;
    delete first.params;
    delete first.bg;
  }
  shots.unshift(...openingShots);
}

function prepare(name) {
  const spec = json(`${episodeDir}/${name}.json`);
  const first = doc.cues.findIndex(({ id }) => id === spec.firstCue);
  const last = doc.cues.findIndex(({ id }) => id === spec.lastCue);
  if (first < 0 || last - first < 2 || last - first > 3) throw new Error(`Cụm cue không hợp lệ: ${name}`);
  const originalCues = doc.cues.slice(first, last + 1);
  const ids = new Set(originalCues.map(({ id }) => id));
  const from = originalCues[0].start;
  const to = originalCues.at(-1).end;
  const local = (t) => ms(t - from);
  const cues = originalCues.map((cue) => ({ ...cue, start: local(cue.start), end: local(cue.end) }));
  const voice = cues.map((cue) => {
    const track = voiceByCue.get(cue.id);
    if (!cue.hasFile || !track || !track.file.endsWith('.wav')) throw new Error(`Thiếu WAV gốc: ${cue.id}`);
    return { ...track, delay: track.delay ?? 0 };
  });
  const audioEnd = Math.max(...voice.map((track, i) => {
    const end = cues[i].start + track.delay + wavDuration(track.file);
    if (Math.abs(end - cues[i].end) > 0.002) throw new Error(`WAV và timeline lệch ở ${track.scene}`);
    return end;
  }));
  const total = Math.ceil(Math.max(local(to), audioEnd) * fps) / fps;
  const shots = structuredClone(doc.shots.filter((shot) => ids.has(shot.cue)));
  if (total < 45 || total > 58 || shots[0]?.start !== from || shots.at(-1)?.end !== to) {
    throw new Error(`Biên shot hoặc thời lượng không hợp lệ: ${name}`);
  }
  const assets = {};
  for (const shot of shots) {
    if (shot.flags.length || shot.texts || shot.callouts || shot.camera || shot.shake || shot.flashAt) {
      throw new Error(`Kiểm tra bố cục/mốc riêng của shot ${shot.id} trước khi trích xuất`);
    }
    for (const id of [shot.asset, shot.bg].filter(Boolean)) {
      const asset = doc.assets[id];
      requireFile(asset.file);
      assets[id] = asset;
    }
    for (const media of Object.values(shot.media || {})) requireFile(media.file);
    shot.start = local(shot.start);
    shot.end = local(shot.end);
    if (typeof shot.params?.at === 'number') shot.params.at = local(shot.params.at);
    if (shot.kind === 'timeline') {
      shot.kind = 'graphic';
      shot.graphic = 'shorts-timeline';
      shot.params = { heading: 'Vom Burger zum Erinnerungsstück', items: shot.items.map((item) => ({ ...item, t: local(item.t) })) };
      delete shot.items;
    }
    if (assets[shot.asset]?.video || assets[shot.bg]?.video) {
      shot.focalPoint = [0.5, 0.5];
      shot.motion.from = shot.motion.to = [0, 0];
      if (shot.motionId === 'hold') shot.motion.zoom = [1, 1.05];
    }
  }
  shots[0].transition = cut;
  shots.at(-1).end = total;
  addOpening(spec.opening, shots, assets);
  const profile = structuredClone(doc.profile);
  Object.assign(profile.timing, { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0 });
  const sfx = doc.sfx.filter(({ t }) => t >= from && t < to).map((event) => ({ ...event, t: local(event.t) }));
  const captions = cues.flatMap((cue, i) => captionsFor(cue, voice[i]));
  const music = { ...source.audio.music, start: ms((source.audio.music.start || 0) + from) };
  requireFile(music.file);
  return {
    title: spec.title,
    doc: {
      ...doc, episodeId: `${episodeId}-${name}`, title: spec.title,
      portrait: {},
      fps, total, profile, cues, shots, captions, sfx, assets, scripts: [...doc.scripts, '../' + portraitGraphics],
    },
    audio: { ...source.audio, voice, music },
  };
}

const names = ['shorts-01', 'shorts-02', 'shorts-03', 'shorts-04', 'shorts-05'];
const shorts = names.map((name) => [name, prepare(name)]);
mkdirSync(join(root, outputDir), { recursive: true });
for (const [name, data] of shorts) {
  writeFileSync(join(root, outputDir, `${name}.js`), `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);
  console.log(`${name}: ${data.doc.cues.map(({ id }) => id).join(', ')} | ${data.doc.total.toFixed(3)}s | ${data.doc.shots.length} shot | ${data.doc.captions.length} cụm phụ đề`);
}
