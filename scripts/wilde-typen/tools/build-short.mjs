import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { applyShortsBeats } from '../../../documentary/tools/shorts-beats.mjs';

const defaultMusic = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const round = (n) => Math.round(n * 1000) / 1000;
const normalize = (word) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

function duration(file) {
  if (!existsSync(file)) throw new Error(`Thiếu ${file}`);
  const result = execFileSync(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const seconds = Number(result);
  if (!(seconds > 0)) throw new Error(`Không đọc được độ dài ${file}`);
  return seconds;
}

function alignWords(text, heard, length) {
  const tokens = text.split(/\s+/).filter(normalize);
  const actual = heard.filter(({ w }) => normalize(w));
  const wanted = tokens.map(normalize);
  const found = actual.map(({ w }) => normalize(w));
  const scores = Array.from({ length: wanted.length + 1 }, () => new Uint16Array(found.length + 1));
  for (let i = wanted.length - 1; i >= 0; i--) {
    for (let j = found.length - 1; j >= 0; j--) {
      scores[i][j] = wanted[i] === found[j] ? 1 + scores[i + 1][j + 1] : Math.max(scores[i + 1][j], scores[i][j + 1]);
    }
  }
  if (scores[0][0] < wanted.length * 0.75) throw new Error(`Whisper nhận quá ít từ: ${text}`);
  const matches = new Map();
  for (let i = 0, j = 0; i < wanted.length && j < found.length;) {
    if (wanted[i] === found[j]) matches.set(i++, actual[j++]);
    else if (scores[i + 1][j] >= scores[i][j + 1]) i++;
    else j++;
  }
  return tokens.map((text, i) => {
    const match = matches.get(i);
    if (match) return { text, start: round(match.s), end: round(Math.min(length, match.e)) };
    let left = i - 1;
    let right = i + 1;
    while (left >= 0 && !matches.has(left)) left--;
    while (right < tokens.length && !matches.has(right)) right++;
    const from = matches.get(left)?.e ?? 0;
    const to = matches.get(right)?.s ?? length;
    const step = Math.max(0, to - from) / (right - left - 1);
    return { text, start: round(from + step * (i - left - 1)), end: round(from + step * (i - left - 0.15)), estimated: true };
  });
}

function makeCaptions(cues) {
  const captions = [];
  for (const cue of cues) {
    let words = [];
    for (const [i, word] of cue.words.entries()) {
      words.push(word);
      const next = cue.words[i + 1];
      if (next && !/[.?!,:][”»“"]?$/.test(word.text) && words.length < 5 &&
        words.map(({ text }) => text).join(' ').length + next.text.length < 27) continue;
      captions.push({
        start: round(cue.start + words[0].start),
        end: round(Math.min(cue.end + 0.2, cue.start + words.at(-1).end + 0.28)),
        words: words.map(({ text, start }) => ({ text, start: round(cue.start + start) })),
      });
      words = [];
    }
  }
  for (const [i, cap] of captions.entries()) cap.end = Math.min(cap.end, captions[i + 1]?.start ?? cap.end);
  return captions.filter((cap) => cap.end > cap.start);
}

const base = read('documentary/profiles/weltkompass/v2.json');
const profile = {
  palette: { bg: '#0e0b08', bgSoft: '#1a140e', ink: '#fff8ec', muted: '#cbbfae', accent: '#ffb627', warn: '#e8401c',
    paper: '#f4ebdd', desk: '#0e0b08', chipBg: 'rgba(14,11,8,.78)', captionBg: 'rgba(14,11,8,.80)', placeholder: '#3a2d12' },
  type: { ...base.type, family: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" },
  safe: { x: 70, y: 180 }, timing: { ...base.timing, fadeIn: 0, fadeOut: 0.6 }, kinds: base.kinds,
  labels: { ...base.labels, delay: 0.05, fadeIn: 0.2 }, captions: { fade: 0.06, maxChars: 40 },
  look: { vignette: 0.16, editorial: false, sourceLabel: 'Quelle' },
  fonts: { title: 'Anton', preload: ['400 120px Anton', "800 60px 'Plus Jakarta Sans'", "700 30px 'Plus Jakarta Sans'"] },
  overlays: null, texts: {}, callouts: {},
  sfx: {
    whoosh: { gain: 0.7, steps: [{ noise: { f: 1900, to: 420, d: 0.28, gain: 0.38, q: 0.7, rise: 0.45 } }] },
    hit: { gain: 0.8, steps: [{ tone: { f: 140, to: 49, d: 0.28, gain: 0.65 } }] },
    pop: { gain: 0.63, steps: [{ tone: { type: 'triangle', f: 490, to: 840, d: 0.09, gain: 0.32 } }] },
    ding: { gain: 0.56, steps: [{ tone: { f: 1320, d: 0.38, gain: 0.22 } }, { tone: { f: 1980, d: 0.3, gain: 0.08 } }] },
    click: { gain: 0.88, steps: [{ noise: { type: 'highpass', f: 3100, d: 0.065, gain: 0.32 } }, { tone: { f: 700, to: 420, d: 0.09, gain: 0.22 } }] },
    whistle: { gain: 0.4, steps: [{ tone: { f: 1600, to: 2430, d: 0.18, gain: 0.3 } },
      { tone: { f: 2370, to: 1840, d: 0.18, gain: 0.26, at: 0.2 } }] },
    crack: { gain: 0.72, steps: [{ noise: { type: 'highpass', f: 1700, d: 0.09, gain: 0.5 } },
      { tone: { f: 145, to: 71, d: 0.15, gain: 0.52 } }] },
  },
};

export function buildShort(slug, makeScenes) {
  const dir = `scripts/wilde-typen/${slug}`;
  const out = `out/wilde-typen/${slug}`;
  const episode = read(`${dir}/episode.json`);
  const { file: music = defaultMusic, bpm = 117.5, volume: musicVolume = 0.26 } = episode.music ?? {};
  const voiceDir = episode.voiceDirectory ?? `audio/wilde-typen/${slug}`;
  const index = read(`source/documentary/${slug}/commons-index.json`);
  const source = readFileSync(`${dir}/voice-list.md`, 'utf8');
  const jobs = [...source.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)]
    .map(([, id, text]) => ({ id, text, file: `${voiceDir}/${id}.mp3` }));
  mkdirSync(out, { recursive: true });
  const rawFile = `${dir}/words-raw.json`;
  if (process.argv.includes('--align')) {
    const jobsFile = `${out}/align-jobs.json`;
    writeFileSync(jobsFile, JSON.stringify(jobs));
    const python = process.env.DOC_PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
    execFileSync(python, [...(python === 'py' ? ['-3.11'] : []), 'documentary/tools/align.py', 'large-v3', 'de', jobsFile, rawFile], {
      stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1', DOC_ALIGN_PROMPT: '0' },
    });
  }
  const raw = read(rawFile);
  let next = 0.24;
  const cues = jobs.map(({ id, text, file }) => {
    const length = duration(file);
    const start = round(next);
    const end = round(start + length);
    next = end + (episode.cueGaps?.[id] ?? 0.38);
    if (!raw[id]?.length) throw new Error(`Thiếu mốc Whisper cho ${id}. Chạy lại với --align.`);
    return { id, start, end, file, hasFile: true, estimated: false, words: alignWords(text, raw[id], length) };
  });
  const cueMap = Object.fromEntries(cues.map((cue) => [cue.id, cue]));
  const total = round(cues.at(-1).end + (episode.outroSeconds ?? 1.9));
  const at = (id, text, occurrence = 1) => {
    const cue = cueMap[id];
    const word = cue.words.filter((item) => normalize(item.text) === normalize(text))[occurrence - 1];
    if (!word) throw new Error(`Thiếu mốc ${id} · ${text} [${occurrence}]`);
    return round(cue.start + word.start);
  };
  const { scenes, sfx, musicPauses = [], sounds = [] } = makeScenes(at, cueMap);
  const musicIn = 2;
  const beat = 60 / bpm;
  const starts = scenes.map(({ start }) => {
    const nearest = musicIn + Math.round((start - musicIn) / beat) * beat;
    return round(start > musicIn && Math.abs(start - nearest) <= 0.09 ? nearest : start);
  });
  const assets = {};
  const shots = scenes.map(({ bg, focus = [0.5, 0.5], zoom, dim = 0, from = 0, label = null, rate = 1, fx = [], stickers = [] }, i) => {
    const start = starts[i], end = starts[i + 1] ?? total;
    if (end - start < 0.56) throw new Error(`Cảnh ${i + 1} quá ngắn (${start}–${end})`);
    if (!assets[bg]) {
      const photo = index[bg];
      const file = photo?.file || episode.assets[bg]?.file;
      if (!file || !existsSync(file)) throw new Error(`Thiếu tư liệu ${bg}: ${file}`);
      const video = !photo;
      assets[bg] = { url: `../${file}`, file, exists: true, status: 'ready', kind: video ? 'video' : 'image',
        video, credit: photo ? `${photo.credit} · ${photo.license}` : episode.assets[bg]?.credit ?? null,
        ...(video && { vdur: duration(file) }) };
    }
    const asset = assets[bg];
    const actualRate = asset.video ? Math.min(rate, (asset.vdur - from - 0.1) / (end - start)) : 1;
    if (actualRate < 0.45) throw new Error(`Clip ${bg} từ ${from}s quá ngắn cho cảnh ${i + 1}`);
    return { id: `s${String(i + 1).padStart(2, '0')}`, kind: 'graphic', graphic: 'wt-stickers',
      start, end, transition: { id: 'cut', type: 'cut' }, flags: [], bg, bgDim: dim, clipFrom: from,
      rate: actualRate, vdur: asset.vdur, loop: false, focalPoint: focus,
      motion: { zoom: zoom || [1, asset.video ? 1.025 : 1.085], from: [0, 0], to: [0, 0], ease: 'linear' },
      camera: [], shake: [], flashAt: [], label, source: asset.credit, params: { fx, stickers } };
  });
  if (!existsSync(music)) throw new Error(`Thiếu nhạc nền ${music}`);
  const mute = musicPauses.map(([start, end]) => `*(1-0.92*between(t,${round(start)},${round(end)}))`).join('');
  const voice = cues.map(({ id, file }) => ({ scene: id, file, delay: 0, volume: 1 }));
  for (const sound of sounds) {
    duration(sound.file);
    voice.push(sound);
  }
  const data = {
    audio: { sfxVolume: 0.5, targetLufs: -14, music: { file: music, volume: musicVolume, fadeIn: 0, fadeOut: 2,
      filter: `volume='if(lt(t,${musicIn}),0,min(1,(t-${musicIn})/0.25))${mute}':eval=frame` },
    duck: { threshold: 0.04, ratio: 3, attack: 25, release: 600 }, voice },
    doc: { episodeId: slug, title: episode.title, channelId: episode.channelId, styleVersion: 'v1', language: episode.language,
      mode: 'final', fps: 30, total, estimatedTiming: false, portrait: {}, profile, assets,
      scripts: ['../scripts/wilde-typen/graphics/wt-kit.js', '../scripts/wilde-typen/graphics/wt-stickers.js'],
      cues: cues.map(({ file, words, ...cue }) => cue), shots, captions: makeCaptions(cues), sfx: sfx.sort((a, b) => a.t - b.t) },
  };
  if (episode.shortsBeats !== undefined) {
    const wordsByCue = Object.fromEntries(cues.map((cue) => [cue.id, cue.words.map((word) => ({
      ...word, start: round(cue.start + word.start), end: round(cue.start + word.end),
    }))]));
    applyShortsBeats(data, episode.shortsBeats, wordsByCue);
  }
  writeFileSync(`${out}/${slug}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);
  console.log(`${total}s · ${shots.length} cảnh · ${data.doc.captions.length} cụm phụ đề · ${sfx.length + sounds.length + (data.audio.shortsSfx?.length ?? 0)} SFX`);
  for (const { id, start, end, bg } of shots) console.log(`${id} ${start}–${end} · ${bg}`);
  console.log('Mốc chụp: ' + shots.map(({ start, end }) => round(start + (end - start) * 0.7)).join(','));
}
