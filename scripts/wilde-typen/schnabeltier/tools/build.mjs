import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { makeScenes } from './scenes.mjs';

const dir = 'scripts/wilde-typen/schnabeltier';
const out = 'out/wilde-typen/schnabeltier';
const media = 'images/documentary/schnabeltier';
const audio = 'audio/wilde-typen/schnabeltier';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const round = (n) => Math.round(n * 1000) / 1000;
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const duration = (path) => {
  if (!existsSync(path)) throw new Error(`Thiếu ${path}`);
  return Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path]));
};
const normalize = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').replace(/^siebzehnhundertneunundneunzig$/, '1799');
const source = readFileSync(`${dir}/voice-list.md`, 'utf8');
const jobs = [...source.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)].map(([, id, text]) => ({ id, text, file: `${audio}/${id}.mp3` }));
mkdirSync(out, { recursive: true });
if (process.argv.includes('--align')) {
  const jobsFile = `${out}/align-jobs.json`;
  writeFileSync(jobsFile, JSON.stringify(jobs));
  const python = process.env.DOC_PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
  const args = python === 'py' ? ['-3.11'] : [];
  execFileSync(python, [...args, 'documentary/tools/align.py', 'large-v3', 'de', jobsFile, `${dir}/words-raw.json`], {
    stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1', DOC_ALIGN_PROMPT: '0' },
  });
}
const raw = read(`${dir}/words-raw.json`);

// Giữ chính tả của VO. Khớp chuỗi từ Whisper rồi nội suy các từ bị bỏ hoặc viết khác.
function alignWords(text, heard, length) {
  const tokens = text.split(/\s+/).filter(normalize);
  const wanted = tokens.map(normalize);
  const actual = [];
  for (const word of heard.filter((word) => normalize(word.w))) {
    if (word.w.startsWith('-') && actual.length) {
      const previous = actual.at(-1);
      previous.w += word.w;
      previous.e = word.e;
    } else {
      actual.push({ ...word });
    }
  }
  const techno = actual.findIndex(({ w }) => /^90er$/i.test(w));
  if (techno >= 0 && /jahre/i.test(actual[techno + 1]?.w) && /techno/i.test(actual[techno + 2]?.w)) {
    actual.splice(techno, 3, { w: 'Neunziger-Jahre-Technoparty', s: actual[techno].s, e: actual[techno + 2].e });
  }
  const recognized = actual.map((word) => normalize(word.w));
  const scores = Array.from({ length: wanted.length + 1 }, () => new Uint16Array(actual.length + 1));
  for (let i = wanted.length - 1; i >= 0; i--) {
    for (let j = actual.length - 1; j >= 0; j--) {
      scores[i][j] = wanted[i] === recognized[j] ? 1 + scores[i + 1][j + 1] : Math.max(scores[i + 1][j], scores[i][j + 1]);
    }
  }
  if (scores[0][0] < wanted.length * 0.75) throw new Error(`Whisper nhận quá ít từ: ${text}`);
  const matches = new Map();
  for (let i = 0, j = 0; i < wanted.length && j < actual.length;) {
    if (wanted[i] === recognized[j]) { matches.set(i++, actual[j++]); }
    else if (scores[i + 1][j] >= scores[i][j + 1]) i++;
    else j++;
  }
  return tokens.map((token, i) => {
    const text = token.replace(/siebzehnhundertneunundneunzig/g, '1799');
    const found = matches.get(i);
    if (found) return { text, start: round(found.s), end: round(Math.min(length, found.e)) };
    let left = i - 1;
    let right = i + 1;
    while (left >= 0 && !matches.has(left)) left--;
    while (right < tokens.length && !matches.has(right)) right++;
    const from = matches.get(left)?.e ?? 0;
    const to = matches.get(right)?.s ?? length;
    const step = Math.max(0, to - from) / (right - left - 1);
    return { text, start: round(from + step * (i - left - 1)), end: round(from + step * (i - left - 0.15)) };
  });
}

let nextStart = 0.24;
const cues = jobs.map(({ id, text, file }) => {
  const length = duration(file);
  const start = round(nextStart);
  const end = round(start + length);
  nextStart = end + 0.35;
  if (!raw[id]?.length) throw new Error(`Thiếu mốc Whisper cho ${id}. Chạy lại với --align.`);
  return { id, start, end, file, gap: 0, estimated: false, hasFile: true, words: alignWords(text, raw[id], length) };
});
const cueMap = Object.fromEntries(cues.map((cue) => [cue.id, cue]));
const total = round(cues.at(-1).end + 1.85);
function at(id, text, occurrence = 1) {
  const cue = cueMap[id];
  const word = cue.words.filter((word) => normalize(word.text) === normalize(text))[occurrence - 1];
  if (!word) throw new Error(`Thiếu mốc ${id} · ${text} [${occurrence}]`);
  return round(cue.start + word.start);
}

const captions = [];
for (const cue of cues) {
  let group = [];
  for (const [i, word] of cue.words.entries()) {
    const next = cue.words[i + 1];
    group.push(word);
    if (next && !/[.?!,:][”»“"]?$/.test(word.text) && group.length < 5 &&
      group.map((item) => item.text).join(' ').length + next.text.length < 27) continue;
    captions.push({
      start: round(cue.start + group[0].start),
      end: round(Math.min(cue.end + 0.2, cue.start + group.at(-1).end + 0.28)),
      words: group.map((item) => ({ text: item.text, start: round(cue.start + item.start) })),
    });
    group = [];
  }
}
for (const [i, cap] of captions.entries()) cap.end = Math.min(cap.end, captions[i + 1]?.start ?? total);

const beat = 60 / 117.5;
const musicIn = 2;
const snap = (t) => {
  const nearest = musicIn + Math.round((t - musicIn) / beat) * beat;
  return round(t > musicIn && Math.abs(t - nearest) <= 0.1 ? nearest : t);
};
const commons = read(`source/documentary/schnabeltier/commons-index.json`);
const extra = read(`${dir}/clips.json`);
const episode = read(`${dir}/episode.json`);
const assets = {};
const { scenes, sfx } = makeScenes(at, cueMap);
const shots = scenes.map((scene, i) => ({ ...scene, start: snap(scene.start) }));
const ready = shots.map((scene, i) => {
  const { bg, from = 0, label = null, dim = 0, focus = [0.5, 0.5], fx = [], display } = scene;
  const end = shots[i + 1]?.start ?? total;
  if (end - scene.start < 0.62) throw new Error(`Cảnh ${i + 1} quá ngắn (${scene.start}–${end})`);
  if (!assets[bg]) {
    const photo = commons[bg];
    const clip = extra[bg];
    const file = photo?.file || clip?.file || episode.assets[bg]?.file;
    if (!file || !existsSync(file)) throw new Error(`Thiếu tư liệu ${bg}: ${file}`);
    const video = !photo;
    assets[bg] = { url: `../${file}`, file, exists: true, status: 'ready', kind: video ? 'video' : 'image', video,
      credit: photo ? `${photo.credit} · ${photo.license}` : clip ? `${clip.credit} · ${clip.license}` : null,
      ...(video && { vdur: duration(file) }) };
  }
  const asset = assets[bg];
  const rate = asset.video ? Math.min(scene.rate || 1, (asset.vdur - from - 0.12) / (end - scene.start)) : 1;
  if (rate < 0.45) throw new Error(`Đoạn ${bg} bắt đầu tại ${from}s quá ngắn cho cảnh ${i + 1}`);
  return { id: `s${String(i + 1).padStart(2, '0')}`, cue: null, kind: 'graphic', graphic: 'wt-schnabeltier',
    start: scene.start, end, transition: { id: 'cut', type: 'cut' }, flags: [],
    bg, bgDim: dim, clipFrom: from, rate, loop: false, vdur: asset.vdur,
    focalPoint: focus, motion: { zoom: scene.zoom || [1, asset.video ? 1.025 : 1.09], from: [0, 0], to: [0, 0], ease: 'linear' },
    camera: [], shake: [], flashAt: [], label, source: asset.credit,
    media: display && ['image', 'uv'].includes(display.type) ? { insert: { id: bg, ...asset } } : undefined,
    params: { fx, display },
  };
});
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
    radar: { gain: 0.44, steps: [{ tone: { f: 880, to: 1040, d: 0.16, gain: 0.4 } }, { tone: { f: 880, to: 1200, d: 0.18, gain: 0.3, at: 0.3 } }] },
    click: { gain: 0.88, steps: [{ noise: { type: 'highpass', f: 3100, d: 0.065, gain: 0.32 } }, { tone: { f: 700, to: 420, d: 0.09, gain: 0.22 } }] },
  },
};
const music = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
if (!existsSync(music)) throw new Error(`Thiếu nhạc nền của kênh: ${music}`);
const data = {
  audio: {
    sfxVolume: 0.5, voiceVolume: 1, targetLufs: -14,
    music: { file: music, volume: 0.26, fadeIn: 0, fadeOut: 2,
      filter: `volume='if(lt(t,${musicIn}),0,min(1,(t-${musicIn})/0.24))':eval=frame` },
    duck: { threshold: 0.04, ratio: 3, attack: 25, release: 600 },
    voice: cues.map(({ id, file }) => ({ scene: id, file, delay: 0, volume: 1 })),
  },
  doc: { episodeId: episode.episodeId, title: episode.title, channelId: episode.channelId, styleVersion: 'v1', language: episode.language,
    mode: 'final', fps: 30, total, estimatedTiming: false, portrait: {}, profile, assets,
    scripts: ['../scripts/wilde-typen/graphics/wt-kit.js', `../${dir}/graphics.js`],
    cues: cues.map(({ file, words, ...cue }) => cue), shots: ready, captions, sfx: sfx.sort((a, b) => a.t - b.t) },
};
writeFileSync(`${out}/schnabeltier.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);
console.log(`${total}s · ${ready.length} cảnh · ${captions.length} cụm phụ đề · ${sfx.length} SFX`);
for (const shot of ready) console.log(`${shot.id} ${shot.start}–${shot.end} · ${shot.bg}`);
console.log('Mốc chụp: ' + ready.map((shot) => round(shot.start + (shot.end - shot.start) * 0.72)).join(','));
