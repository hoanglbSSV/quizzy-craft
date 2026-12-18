import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyShortsBeats } from './shorts-beats.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
export function buildWkShorts(episodeId, { corrections = {}, numbers = [], sourceNames = [], terrainScript } = {}) {
  const episodeDir = `scripts/weltkompass/${episodeId}`;
  const out = `out/documentary/${episodeId}/shorts`;
  const fps = 30;
  const durationInFrames = 72;
  const r3 = (t) => Math.round(t * 1000) / 1000;
  const read = (path) => readFileSync(join(root, path), 'utf8');
  const json = (path) => JSON.parse(read(path));
  const requireFile = (path) => {
    if (!existsSync(join(root, path))) throw new Error(`Thiếu file: ${path}`);
  };

  const raw = read(`${out}/source/${episodeId}.js`);
  const { doc, audio } = JSON.parse(raw.split('window.QUIZ_DATA = ')[1].trim().replace(/;$/, ''));
  if (doc.mode !== 'final' || doc.estimatedTiming || doc.episodeId !== episodeId || doc.cues.length < 2) {
    throw new Error('Cần dữ liệu Na Uy compile --final với timeline theo từng cue.');
  }
  const script = new Map(json(`${episodeDir}/episode.json`).voice.map(({ id, text }) => [id, text]));
  const words = json(`${episodeDir}/words.json`);
  const tracks = new Map(audio.voice.map((track) => [track.scene, track]));
  const shotById = new Map(doc.shots.map((shot) => [shot.id, shot]));
  const cut = { id: 'cut', type: 'cut' };
  const graphics = {
    'wk-big-stat': 'shorts-big-stat',
    'wk-photo-card': 'shorts-photo-card',
    'wk-chapter': 'shorts-chapter',
    'kinetic-atlas': 'shorts-atlas',
  };
  const terrain = `wk-terrain-${episodeId}`;

  const normalize = (word) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

  function displayWords(cue) {
    const entry = words[cue.id];
    const text = script.get(cue.id);
    if (entry?.text !== text || !entry?.words?.length) throw new Error(`Căn từ thiếu hoặc đã cũ: ${cue.id}`);
    const spoken = structuredClone(entry.words);
    for (const [phrase, replacement] of corrections[cue.id] || []) {
      const count = phrase.split(' ').length;
      const i = spoken.findIndex((_, j) => spoken.slice(j, j + count).map(({ w }) => w).join(' ') === phrase);
      if (i < 0) throw new Error(`Mốc đã đổi ở ${cue.id}: ${phrase}`);
      const replacementWord = replacement ? [{ w: replacement, s: spoken[i].s, e: spoken[i + count - 1].e }] : [];
      spoken.splice(i, count, ...replacementWord);
    }
    const canonical = numbers.reduce((line, [name, digits]) => line.replace(new RegExp(`\\b${name}\\b`, 'gi'), digits), text).split(/\s+/);
    if (canonical.length !== spoken.length) throw new Error(`Số từ lệch kịch bản: ${cue.id}`);
    return spoken.map(({ w, s, e }, i) => {
      if (normalize(w) !== normalize(canonical[i])) throw new Error(`${cue.id}: "${w}" ≠ "${canonical[i]}"`);
      return { text: canonical[i], start: r3(cue.start + s), end: Math.min(cue.end, r3(cue.start + e)) };
    });
  }

  function captionsFor(words) {
    const lines = [];
    let phrase = [];
    function finish() {
      if (!phrase.length) return;
      const start = phrase[0].start;
      const end = phrase.at(-1).end;
      if (end > start) lines.push({ start, end, words: phrase.map(({ text, start }) => ({ text, start })) });
      phrase = [];
    }
    for (const word of words) {
      const joined = [...phrase, word].map(({ text }) => text).join(' ');
      if (phrase.length && (joined.length > 36 || phrase.length >= 5 || word.start - phrase.at(-1).end > 0.24)) finish();
      phrase.push(word);
      if (/[.!?:]$/.test(word.text) && !/^\d+\.$/.test(word.text)) finish();
    }
    finish();
    for (let i = 0; i + 1 < lines.length; i++) lines[i].end = Math.min(lines[i].end, lines[i + 1].start);
    return lines.filter(({ start, end }) => start < end);
  }

  function wavSeconds(file) {
    requireFile(file);
    const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
    const probe = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(root, file)], { encoding: 'utf8' });
    const seconds = Number(probe.stdout);
    if (probe.status !== 0 || !Number.isFinite(seconds) || seconds <= 0) throw new Error(`WAV không đọc được: ${file}`);
    return seconds;
  }

  function prepare(spec) {
    const first = doc.cues.findIndex(({ id }) => id === spec.cues[0]);
    const last = doc.cues.findIndex(({ id }) => id === spec.cues[1]);
    if (first < 0 || last - first !== 3) throw new Error(`Cụm cue lỗi: ${spec.id}`);
    const selected = doc.cues.slice(first, last + 1);
    const start = selected[0].start;
    const toLocal = (t) => r3(t - start);
    const cues = selected.map((cue) => ({ ...cue, start: toLocal(cue.start), end: toLocal(cue.end) }));
    const voice = cues.map(({ id }) => tracks.get(id));
    const audioEnd = Math.max(...voice.map((track, i) => {
      if (!track?.file.endsWith('.wav') || track.delay !== 0) throw new Error(`Cue thiếu WAV nguồn: ${cues[i].id}`);
      const end = cues[i].start + wavSeconds(track.file);
      if (Math.abs(end - cues[i].end) > 0.002) throw new Error(`WAV và timeline lệch: ${track.scene}`);
      return end;
    }));
    const lastCue = cues.at(-1);
    const boundary = spec.lastWord && words[lastCue.id].words.findLast(({ w }) => w === spec.lastWord);
    if (spec.lastWord && !boundary) throw new Error(`Không tìm thấy biên câu: ${spec.lastWord}`);
    const total = boundary
      ? Math.floor((lastCue.start + boundary.e) * fps) / fps
      : Math.ceil(Math.max(lastCue.end, audioEnd) * fps) / fps;
    if (boundary) lastCue.end = total;
    if (total < 45 || total > 58) throw new Error(`Thời lượng ngoài khoảng 45–58 giây: ${spec.id}`);

    const assets = {};
    function useAsset(id) {
      const asset = doc.assets[id];
      if (!asset?.exists) throw new Error(`Asset chưa sẵn sàng: ${id}`);
      requireFile(asset.file);
      assets[id] = asset;
      return asset;
    }

    const ids = new Set(cues.map(({ id }) => id));
    const shots = structuredClone(doc.shots.filter((shot) => ids.has(shot.cue)));
    for (const shot of shots) {
      if (shot.flags.length || shot.callouts || shot.camera || shot.shake || shot.flashAt) throw new Error(`Cần kiểm shot ${shot.id}`);
      const asset = (shot.asset || shot.bg) && useAsset(shot.asset || shot.bg);
      for (const media of Object.values(shot.media || {})) requireFile(media.file);
      if (shot.graphic === terrain) shot.sourceOffset = r3(shot.start - toLocal(shot.start));
      shot.start = toLocal(shot.start);
      shot.end = toLocal(shot.end);
      if (shot.source) for (const [from, to] of sourceNames) shot.source = shot.source.replace(from, to);
      if (spec.sources?.[shot.id]) shot.source = spec.sources[shot.id];
      if (spec.notes?.[shot.id]) shot.label = spec.notes[shot.id];
      const title = shot.texts?.[0]?.text;
      if (shot.texts) {
        if (!['timeline', 'document'].includes(shot.kind) && !spec.sources?.[shot.id]) {
          if (shot.texts.length !== 1 || title !== 'Symbolbild') throw new Error(`Thiếu bố cục dọc cho text ${shot.id}`);
          shot.label = 'Symbolbild';
        }
        delete shot.texts;
      }
      if (shot.params?.at != null) shot.params.at = toLocal(shot.params.at);
      if (shot.kind === 'timeline') {
        shot.kind = 'graphic';
        shot.graphic = 'shorts-timeline';
        shot.params = {
          heading: spec.timeline?.[shot.id] || title, stacked: true,
          items: shot.items.map((item) => ({ ...item, t: toLocal(item.t) })),
        };
        delete shot.items;
      } else if (shot.kind === 'document' && title) {
        shot.kind = 'graphic';
        shot.graphic = 'shorts-photo-card';
        shot.params = { title };
        shot.media = { photo: asset };
        shot.asset = null;
      } else if (shot.kind === 'graphic' && shot.graphic !== terrain) {
        shot.graphic = graphics[shot.graphic];
        if (!shot.graphic) throw new Error(`Thiếu bố cục dọc cho đồ hoạ ${shot.id}`);
      }
      if (asset?.video) {
        shot.focalPoint = [0.5, 0.5];
        shot.motion.from = shot.motion.to = [0, 0];
        if (shot.motionId === 'hold') shot.motion.zoom = [1, 1.05];
      }
    }

    const firstShot = shots[0];
    const handoff = durationInFrames / fps;
    if (firstShot.start !== 0 || firstShot.end <= handoff) throw new Error(`Biên hook không hợp lệ: ${spec.id}`);
    firstShot.start = handoff;
    firstShot.transition = cut;
    if (firstShot.clipFrom != null) firstShot.clipFrom = r3(firstShot.clipFrom + handoff * firstShot.rate);
    if (spec.plainOpeningChapter && firstShot.graphic === 'shorts-chapter') {
      Object.assign(firstShot, { kind: 'clip', asset: firstShot.bg });
      delete firstShot.graphic;
      delete firstShot.bg;
      delete firstShot.params;
    }
    if (total <= shots.at(-1).start) throw new Error(`Biên cue kết thúc trước shot cuối: ${spec.id}`);
    shots.at(-1).end = total;

    const photo = spec.photo && shotById.get(spec.photo.shot)?.media?.photo;
    if (spec.photo && !photo?.exists) throw new Error(`Ảnh hook không sẵn sàng: ${spec.id}`);
    if (photo) requireFile(photo.file);
    let pos = 0;
    const opening = spec.opening.map(({ shot: id, seconds, offset }, i) => {
      const original = shotById.get(id);
      const bg = original.bg || original.asset;
      const { video } = useAsset(bg);
      if (!video || offset < 0 || seconds <= 0 || offset + seconds > original.end - original.start) throw new Error(`Sai đoạn hook: ${id}`);
      const start = pos;
      pos = r3(pos + seconds);
      return {
        id: `${spec.id}-hook-${i + 1}`, cue: firstShot.cue, kind: 'graphic', graphic: 'shorts-opening',
        start, end: pos, transition: cut, flags: [], bg, bgDim: 0, media: photo ? { photo } : undefined,
        clipFrom: r3(original.clipFrom + offset * original.rate), rate: original.rate, loop: original.loop, vdur: original.vdur,
        focalPoint: [0.5, 0.5], motion: { zoom: [1, 1.05], from: [0, 0], to: [0, 0], ease: 'out' },
        params: { kicker: spec.kicker, headline: spec.headline, label: spec.photo?.label || spec.label },
      };
    });
    if (pos !== handoff) throw new Error(`Hook phải dài ${handoff}s: ${spec.id}`);
    const profile = structuredClone(doc.profile);
    Object.assign(profile.timing, { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0 });
    const needsTerrain = shots.some((shot) => shot.graphic === terrain);
    if (needsTerrain && !terrainScript) throw new Error(`Thiếu bố cục địa hình dọc: ${spec.id}`);
    const terrainTour = needsTerrain ? doc.shots.filter((shot) => shot.graphic === terrain) : undefined;
    const wordsByCue = Object.fromEntries(cues.map((cue) => [cue.id, displayWords(cue)]));
    const result = {
      title: spec.title,
      doc: {
        ...doc, episodeId: `${episodeId}-${spec.id}`, title: spec.title, portrait: {},
        scripts: needsTerrain ? [...doc.scripts, '../' + terrainScript] : [], terrainTour,
        fps, total, profile, cues, shots: [...opening, ...shots], captions: cues.flatMap((cue) => captionsFor(wordsByCue[cue.id])), sfx: [], assets,
      },
      audio: { ...audio, voice },
    };
    delete result.doc.comedyDrops;
    delete result.audio.shortsSfx;
    return applyShortsBeats(result, spec.shortsBeats, wordsByCue);
  }

  const results = json(`${episodeDir}/shorts.json`).map((spec) => [spec.id, prepare(spec)]);
  mkdirSync(join(root, out), { recursive: true });
  for (const [id, data] of results) {
    writeFileSync(join(root, out, `${id}.js`), `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);
    console.log(`${id} | ${data.doc.total.toFixed(2)} s | ${data.doc.captions.length} Untertitelblöcke`);
  }
}
