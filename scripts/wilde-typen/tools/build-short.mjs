import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { applyShortsBeats } from '../../../documentary/tools/shorts-beats.mjs';

const defaultMusic = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const round = (n) => Math.round(n * 1000) / 1000;
const normalize = (word) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const ffprobeBin = () => process.env.FFPROBE_PATH || (process.env.FFMPEG_PATH
  ? process.env.FFMPEG_PATH.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1')
  : 'ffprobe');

function probeAsset(file) {
  if (!existsSync(file)) throw new Error(`Thiếu ${file}`);
  const r = spawnSync(ffprobeBin(), [
    '-v', 'error', '-show_entries', 'format=duration:format_tags=comment', '-of', 'json', file,
  ], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`Không đọc được thông tin ${file}`);
  const j = JSON.parse(r.stdout || '{}');
  const seconds = Number(j.format?.duration);
  if (!(seconds > 0)) throw new Error(`Không đọc được độ dài ${file}`);
  return { duration: seconds, comment: String(j.format?.tags?.comment || '') };
}

function duration(file) {
  return probeAsset(file).duration;
}

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif|gif)$/i;
const STILL_MP4_RE = /_still\.mp4$/i;

/**
 * Nhận diện tường minh nguồn hình là VIDEO thật hay ảnh tĩnh (still / still-motion bọc MP4).
 * Ưu tiên: khai báo sourceKind trong episode.json → commons-index/đuôi ảnh → hậu tố `_still.mp4` → metadata `wt-still-motion`.
 */
export function detectSourceKind(file, { photo = null, epAsset = null, comment = '' } = {}) {
  if (epAsset?.sourceKind) return epAsset.sourceKind;
  if (photo || IMAGE_EXT_RE.test(file || '')) return 'still';
  if (STILL_MP4_RE.test(file || '') || /wt-still-motion|still-motion/i.test(comment)) return 'still-motion';
  return 'video';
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

function buildDisplayFormatter(replacements = []) {
  const pairs = (replacements || []).map(([from, to]) => [new RegExp(from, 'gi'), to]);
  return (text) => pairs.reduce((acc, [re, to]) => acc.replace(re, to), text);
}

function makeCaptions(cues, total, formatDisplay = (s) => s) {
  const captions = [];
  for (const cue of cues) {
    let words = [];
    for (const [i, rawWord] of cue.words.entries()) {
      const word = { ...rawWord, text: formatDisplay(rawWord.text) };
      words.push(word);
      const next = cue.words[i + 1];
      const nextText = next ? formatDisplay(next.text) : '';
      if (next && !/[.?!,:][”»“"]?$/.test(word.text) && words.length < 5 &&
        words.map(({ text }) => text).join(' ').length + nextText.length < 27) continue;
      captions.push({
        start: round(cue.start + words[0].start),
        end: round(Math.min(total, Math.min(cue.end + 0.2, cue.start + words.at(-1).end + 0.28))),
        words: words.map(({ text, start }) => ({ text, start: round(cue.start + start) })),
      });
      words = [];
    }
  }
  for (const [i, cap] of captions.entries()) cap.end = Math.min(cap.end, captions[i + 1]?.start ?? cap.end);
  return captions.filter((cap) => cap.end > cap.start);
}

function wrapSubtitle(text) {
  if (text.length <= 42) return text;
  const mid = text.length / 2;
  const breaks = [...text.matchAll(/ /g)];
  if (!breaks.length) return text;
  const split = breaks.reduce((best, m) => (Math.abs(m.index - mid) < Math.abs(best - mid) ? m.index : best), breaks[0].index);
  return `${text.slice(0, split)}\n${text.slice(split + 1)}`;
}

const srtTime = (t) => new Date(Math.max(0, Math.round(t * 1000))).toISOString().slice(11, 23).replace('.', ',');

function exportGermanSrt(voiceListText, cues, total, outFile, formatDisplay = (s) => s) {
  const lines = [...voiceListText.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)];
  const isWord = (text) => /[\p{L}\p{N}]/u.test(text);
  const subtitles = [];
  for (const [, id, text] of lines) {
    const cue = cues.find((item) => item.id === id);
    if (!cue) continue;
    let i = 0;
    let words = [];
    const flush = () => {
      if (!words.length) return;
      subtitles.push({
        start: round(cue.start + words[0].start),
        end: round(cue.start + words.at(-1).end + 0.08),
        text: wrapSubtitle(words.map((w) => w.text).join(' ')),
      });
      words = [];
    };
    for (const token of text.trim().split(/\s+/)) {
      if (!isWord(token)) {
        if (words.length) words.at(-1).text += ` ${token}`;
        continue;
      }
      const matched = cue.words[i++];
      if (!matched) continue;
      words.push({ ...matched, text: formatDisplay(token) });
      if (/[.?!:]$/.test(token)) flush();
    }
    flush();
  }
  const srt = subtitles.map(({ start, end, text }, i) => {
    const next = subtitles[i + 1]?.start ?? total;
    const stop = Math.min(Math.max(end, start + 0.55), next - 0.02, total);
    return `${i + 1}\n${srtTime(start)} --> ${srtTime(stop)}\n${text}\n`;
  }).join('\n');
  writeFileSync(outFile, srt, 'utf8');
  return subtitles.length;
}

function extractPopText(fx) {
  if (!fx || fx.type !== 'pop') return '';
  if (typeof fx.text === 'string') return fx.text.trim().replace(/\s+/g, ' ').toUpperCase();
  if (Array.isArray(fx.parts)) {
    return fx.parts.map((p) => (Array.isArray(p) ? p[0] : p)).join(' ').trim().replace(/\s+/g, ' ').toUpperCase();
  }
  return '';
}

function resolveTriggerWord(triggerWord, atFn) {
  if (typeof triggerWord === 'string') {
    const m = triggerWord.match(/^(c\d+):@([^#+-]+)(?:#(\d+))?([+-]\d+(?:\.\d+)?)?$/i);
    if (!m) throw new Error(`triggerWord không hợp lệ: "${triggerWord}" (dùng "c02:@từ#1+0.05")`);
    const [, cueId, word, occ = '1', offset = '0'] = m;
    return round(atFn(cueId, word.trim(), Number(occ)) + Number(offset));
  }
  if (triggerWord && typeof triggerWord === 'object') {
    const { cue, word, occ = 1, offset = 0 } = triggerWord;
    return round(atFn(cue, word, occ) + offset);
  }
  return null;
}

function buildMusicFilter({ musicIn, musicFadeIn, musicPauses, comedyDips, total, fadeOut, silenceEnd }) {
  const parts = [];
  // Fade-in mở nhạc
  if (musicIn > 0) {
    parts.push(`if(lt(t,${musicIn}),0,min(1,(t-${musicIn})/${musicFadeIn}))`);
  } else {
    parts.push(`min(1,t/${musicFadeIn})`);
  }
  // Khoảng dừng nhạc cũ (musicPauses)
  for (const [start, end] of musicPauses) {
    parts.push(`(1-0.92*between(t,${round(start)},${round(end)}))`);
  }
  // Nhấn nhịp COMEDY_DROP mềm (-12 dB / 0.35s) trên cùng 1 track nhạc nền
  for (const dip of comedyDips) {
    const target = round(dip.t);
    const dur = dip.dur ?? 0.35;
    const floor = dip.floor ?? 0.25; // ~ -12 dB
    const dropStart = round(Math.max(0, target - dur - 0.02));
    const downEnd = round(dropStart + 0.05);
    const holdEnd = round(Math.max(downEnd, target - 0.02));
    const upEnd = round(target + 0.24);
    const depth = round(1 - floor);
    parts.push(
      `if(between(t,${dropStart},${downEnd}),1-${depth}*(t-${dropStart})/0.05,` +
      `if(between(t,${downEnd},${holdEnd}),${floor},` +
      `if(between(t,${holdEnd},${upEnd}),${floor}+${depth}*(t-${holdEnd})/0.26,1)))`,
    );
  }
  // Fade-out mượt 0.45s cuối về hẳn im lặng trước frame cuối 0.05s
  if (fadeOut > 0) {
    const fadeEnd = round(Math.max(0.05, total - silenceEnd));
    const fadeStart = round(Math.max(0, fadeEnd - fadeOut));
    parts.push(`if(gt(t,${fadeEnd}),0,if(gt(t,${fadeStart}),(${fadeEnd}-t)/${round(fadeEnd - fadeStart)},1))`);
  }
  return `volume='${parts.join('*')}':eval=frame`;
}

const base = read('documentary/profiles/weltkompass/v2.json');
const profile = {
  palette: { bg: '#0e0b08', bgSoft: '#1a140e', ink: '#fff8ec', muted: '#cbbfae', accent: '#ffb627', warn: '#e8401c',
    paper: '#f4ebdd', desk: '#0e0b08', chipBg: 'rgba(14,11,8,.78)', captionBg: 'rgba(14,11,8,.80)', placeholder: '#3a2d12' },
  type: { ...base.type, family: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" },
  safe: { x: 70, y: 180 }, timing: { ...base.timing, fadeIn: 0, fadeOut: 0 }, kinds: base.kinds,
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
  const {
    file: music = defaultMusic,
    bpm = 117.5,
    volume: musicVolume = 0.22,
    start: musicStart = 0,
    inAt: musicIn = episode.voiceStart ? round(Math.max(0, episode.voiceStart - 0.04)) : 2,
    fadeIn: musicFadeIn = 0.18,
    fadeOut: musicFadeOut = 0.45,
    silenceEnd = 0.05,
  } = episode.music ?? {};
  const voiceDir = episode.voiceDirectory ?? `audio/wilde-typen/${slug}`;
  const commonsIdxFile = `source/documentary/${slug}/commons-index.json`;
  const index = existsSync(commonsIdxFile) ? read(commonsIdxFile) : {};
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
  // Tương thích ngược: tập cũ không khai báo voiceStart vẫn bắt đầu 0.24s; tập mới khai báo voiceStart (vd. 0.44) không cần hack shift().
  let next = episode.voiceStart ?? 0.24;
  const cues = jobs.map(({ id, text, file }) => {
    const length = duration(file);
    const start = round(next);
    const end = round(start + length);
    next = end + (episode.cueGaps?.[id] ?? 0.16);
    if (!raw[id]?.length) throw new Error(`Thiếu mốc Whisper cho ${id}. Chạy lại với --align.`);
    return { id, start, end, file, hasFile: true, estimated: false, words: alignWords(text, raw[id], length) };
  });
  const cueMap = Object.fromEntries(cues.map((cue) => [cue.id, cue]));
  // Chuẩn hiện hành: đuôi hình động mặc định +0.60s sau từ cuối VO (thay thế 1.9s cũ).
  const total = round(cues.at(-1).end + (episode.outroSeconds ?? 0.60));
  const at = (id, text, occurrence = 1) => {
    const cue = cueMap[id];
    const word = cue.words.filter((item) => normalize(item.text) === normalize(text))[occurrence - 1];
    if (!word) throw new Error(`Thiếu mốc ${id} · ${text} [${occurrence}]`);
    return round(cue.start + word.start);
  };
  const { scenes, sfx = [], musicPauses = [], sounds = [], comedyDips = [] } = makeScenes(at, cueMap);
  const beat = 60 / bpm;
  const starts = scenes.map(({ start }, i) => {
    if (i === 0) return start;
    const nearest = musicIn + Math.round((start - musicIn) / beat) * beat;
    return round(start > musicIn && Math.abs(start - nearest) <= 0.09 ? nearest : start);
  });

  const assets = {};
  const shots = scenes.map((scene, i) => {
    const { bg, focus = [0.5, 0.5], zoom, dim = 0, from = 0, label = null, rate = 1, fx = [], stickers = [] } = scene;
    const rawStart = scene.start;
    const start = starts[i];
    const end = starts[i + 1] ?? total;
    const beatDelta = round(start - rawStart);
    if (end - start < 0.56) throw new Error(`Cảnh ${i + 1} quá ngắn (${start}–${end})`);
    if (!assets[bg]) {
      const photo = index[bg];
      const epAsset = episode.assets?.[bg];
      const file = photo?.file || epAsset?.file;
      if (!file || !existsSync(file)) throw new Error(`Thiếu tư liệu ${bg}: ${file}`);
      const isImageFile = !!photo || IMAGE_EXT_RE.test(file);
      const probed = isImageFile ? { duration: null, comment: '' } : probeAsset(file);
      const sourceKind = detectSourceKind(file, { photo, epAsset, comment: probed.comment });
      const video = !isImageFile;
      assets[bg] = {
        url: `../${file}`,
        file,
        exists: true,
        status: 'ready',
        kind: video ? 'video' : 'image',
        sourceKind,
        isStill: sourceKind !== 'video',
        video,
        credit: photo ? `${photo.credit} · ${photo.license}` : epAsset?.credit ?? null,
        ...(video && { vdur: probed.duration }),
      };
    }
    const asset = assets[bg];
    const actualRate = asset.video ? Math.min(rate, (asset.vdur - from - 0.1) / (end - start)) : 1;
    if (actualRate < 0.45) throw new Error(`Clip ${bg} từ ${from}s quá ngắn cho cảnh ${i + 1}`);

    // Sửa triệt để lỗi lệch `fx.at` khi snap beat + hỗ trợ triggerWord tra thẳng từ words-raw.json
    // + tự động đảm bảo thời lượng hiển thị tối thiểu 1.05s cho pop text dùng triggerWord (thân thiện khán giả 55+)
    const syncedFx = fx.map((item) => {
      const copy = { ...item };
      const hadTrigger = copy.triggerWord !== undefined;
      if (hadTrigger) {
        const resolvedAt = resolveTriggerWord(copy.triggerWord, at);
        if (resolvedAt != null) copy.at = resolvedAt;
        delete copy.triggerWord;
      }
      if (typeof copy.at === 'number') {
        // Nếu fx vốn đặt tại/sau mốc đầu shot trước snap mà sau snap bị tụt về trước shot.start -> dịch cùng nhịp beat
        if (copy.at < start) {
          copy.at = round(Math.max(start, copy.at + (beatDelta > 0 ? beatDelta : 0)));
        } else if (beatDelta !== 0 && Math.abs(copy.at - rawStart) <= 0.15) {
          copy.at = round(Math.max(start, copy.at + beatDelta));
        }
        // Bảo đảm pop text dùng triggerWord sáng tối thiểu minDuration (mặc định 1.05s) nếu từ khóa nằm sát cuối shot
        if (hadTrigger && copy.type === 'pop') {
          const minDur = copy.minDuration ?? 1.05;
          if (end - copy.at < minDur) {
            copy.at = round(Math.max(start, end - minDur));
          }
          delete copy.minDuration;
        }
      }
      return copy;
    });

    const syncedStickers = stickers.map((st) => {
      const copy = { ...st };
      if (copy.triggerWord !== undefined) {
        const resolvedAt = resolveTriggerWord(copy.triggerWord, at);
        if (resolvedAt != null) copy.at = resolvedAt;
        delete copy.triggerWord;
      }
      if (typeof copy.at === 'number' && copy.at < start) {
        copy.at = round(Math.max(start, copy.at + (beatDelta > 0 ? beatDelta : 0)));
      }
      return copy;
    });

    return {
      id: `s${String(i + 1).padStart(2, '0')}`,
      kind: 'graphic',
      graphic: 'wt-stickers',
      sourceKind: asset.sourceKind,
      start,
      end,
      transition: { id: 'cut', type: 'cut' },
      flags: [],
      bg,
      bgDim: dim,
      clipFrom: from,
      rate: actualRate,
      vdur: asset.vdur,
      loop: false,
      focalPoint: focus,
      motion: { zoom: zoom || [1, asset.video ? 1.025 : 1.085], from: [0, 0], to: [0, 0], ease: 'linear' },
      camera: [],
      shake: [],
      flashAt: [],
      label,
      source: asset.credit,
      params: { fx: syncedFx, stickers: syncedStickers },
    };
  });

  // Cảnh báo sớm nếu 2 shot liên tiếp lặp cùng 1 pop text
  for (let i = 1; i < shots.length; i++) {
    const prevPops = (shots[i - 1].params.fx || []).map(extractPopText).filter(Boolean);
    const currPops = (shots[i].params.fx || []).map(extractPopText).filter(Boolean);
    for (const txt of currPops) {
      if (prevPops.includes(txt)) {
        console.warn(`  ! [Cảnh báo POP lặp] ${shots[i - 1].id} -> ${shots[i].id} cùng hiện "${txt}"`);
      }
    }
  }

  if (!existsSync(music)) throw new Error(`Thiếu nhạc nền ${music}`);

  // Hỗ trợ COMEDY_DROP mềm khai báo trực tiếp trong episode.json (episode.comedyDips) hoặc makeScenes()
  const resolvedDips = [...comedyDips];
  for (const dip of episode.comedyDips || []) {
    const t = typeof dip.at === 'number'
      ? dip.at
      : (dip.triggerWord ? resolveTriggerWord(dip.triggerWord, at) : (dip.cue && dip.word ? at(dip.cue, dip.word, dip.occ || 1) : null));
    if (t != null) resolvedDips.push({ t, dur: dip.dur ?? 0.35, floor: dip.floor ?? 0.25 });
  }

  const voice = cues.map(({ id, file }) => ({ scene: id, file, delay: 0, volume: 1 }));
  for (const sound of sounds) {
    duration(sound.file);
    voice.push(sound);
  }

  const formatDisplay = buildDisplayFormatter(episode.displayReplacements);
  const musicFilter = buildMusicFilter({
    musicIn,
    musicFadeIn,
    musicPauses,
    comedyDips: resolvedDips,
    total,
    fadeOut: musicFadeOut,
    silenceEnd,
  });

  const data = {
    audio: {
      sfxVolume: 0.5,
      targetLufs: -14,
      music: {
        file: music,
        start: musicStart,
        volume: musicVolume,
        fadeIn: 0,
        fadeOut: 0,
        filter: musicFilter,
      },
      duck: { threshold: 0.04, ratio: 2.8, attack: 20, release: 320 },
      voice,
    },
    doc: {
      episodeId: slug,
      title: episode.title,
      channelId: episode.channelId,
      styleVersion: 'v1',
      language: episode.language,
      mode: 'final',
      fps: 30,
      total,
      estimatedTiming: false,
      portrait: {},
      profile,
      assets,
      scripts: ['../scripts/wilde-typen/graphics/wt-kit.js', '../scripts/wilde-typen/graphics/wt-stickers.js'],
      cues: cues.map(({ file, words, ...cue }) => cue),
      shots,
      captions: makeCaptions(cues, total, formatDisplay),
      sfx: sfx.sort((a, b) => a.t - b.t),
    },
  };

  if (episode.shortsBeats !== undefined) {
    const wordsByCue = Object.fromEntries(cues.map((cue) => [cue.id, cue.words.map((word) => ({
      ...word,
      start: round(cue.start + word.start),
      end: round(cue.start + word.end),
    }))]));
    applyShortsBeats(data, episode.shortsBeats, wordsByCue);
  }

  writeFileSync(`${out}/${slug}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);

  let srtCount = 0;
  if (episode.exportSrt !== false) {
    srtCount = exportGermanSrt(source, cues, total, `${out}/${slug}.de.srt`, formatDisplay);
  }

  const stillCount = shots.filter((s) => s.sourceKind !== 'video').length;
  console.log(`${total}s · ${shots.length} cảnh (${stillCount} still) · ${data.doc.captions.length} cụm phụ đề · ${srtCount} dòng SRT · ${sfx.length + sounds.length + (data.audio.shortsSfx?.length ?? 0)} SFX`);
  for (const { id, start, end, bg, sourceKind } of shots) {
    console.log(`  ${id} ${start.toFixed(2)}–${end.toFixed(2)} (${(end - start).toFixed(2)}s) · [${sourceKind}] ${bg}`);
  }
  console.log(`Kiểm duyệt toàn tập: node scripts/wilde-typen/tools/qa-check.mjs ${slug}`);
  return data;
}
