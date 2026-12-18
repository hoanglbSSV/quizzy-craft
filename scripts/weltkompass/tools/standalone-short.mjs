import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { applyShortsBeats } from '../../../documentary/tools/shorts-beats.mjs';

process.chdir(fileURLToPath(new URL('../../../', import.meta.url)));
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

export async function buildShort({ episodeId, title, track, rate, drop, display = {}, mediaFiles, compose }) {
  const episode = `scripts/weltkompass/${episodeId}`;
  const out = `out/documentary/${episodeId}`;
  const audioDir = `audio/documentary/${episodeId}`;
  const speech = readFileSync(`${episode}/voice-list.md`, 'utf8').match(/```text\r?\n([\s\S]+?)\r?\n```/)[1].replace(/\s+/g, ' ');
  const aligned = readJson(`${episode}/words.json`);
  if (aligned.map(({ text }) => text).join(' ') !== speech) throw new Error('Lời và mốc từng từ khác nhau.');
  mkdirSync(out, { recursive: true });

  const voice = `${audioDir}/voice.mp3`;
  const sourceDuration = duration(voice);
  const lead = 0.13;
  const sampleRate = 16000;
  const samples = execFileSync(ffmpeg, ['-v', 'error', '-i', voice, '-ac', '1', '-ar', String(sampleRate), '-f', 's16le', '-'], { maxBuffer: 8_000_000 });
  const token = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, '');
  function indexOfPhrase(words, phrase) {
    const wanted = phrase.split(' ').map(token);
    const index = words.findIndex((_, i) => wanted.every((word, j) => token(words[i + j]?.text || '') === word));
    if (index < 0) throw new Error(`Thiếu mốc từ “${phrase}”.`);
    return index;
  }
  const dropIndex = indexOfPhrase(aligned, drop);
  const edits = [];
  for (const [index, next] of aligned.entries()) {
    const previous = aligned[index - 1];
    if (!previous || !/[.!?]$/.test(previous.text)) continue;
    const target = index === dropIndex ? 0.4 : 0.18;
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
      if (index === dropIndex) throw new Error(`Cần điểm im an toàn trước “${drop}”.`);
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
  function at(phrase, end = false) {
    const index = indexOfPhrase(spoken, phrase);
    return end ? spoken[index + phrase.split(' ').length - 1].end : spoken[index].start;
  }

  const captions = [];
  let group = [];
  function flushCaption() {
    if (!group.length) return;
    captions.push({ start: group[0].start, end: Math.max(group.at(-1).end + 0.06, group[0].start + 0.56), words: group });
    group = [];
  }
  for (const word of spoken) {
    const shown = word.text.replace(/[\p{L}]+(?:-[\p{L}]+)*/gu, (part) => display[token(part)] ?? part.replaceAll('-', '‑'));
    if (group.length && (group.length === 6 || [...group.map((item) => item.text), shown].join(' ').length > 39)) flushCaption();
    group.push({ ...word, text: shown });
    if (/[.!?]$/.test(word.text)) flushCaption();
  }
  flushCaption();
  for (let i = 0; i + 1 < captions.length; i++) captions[i].end = Math.min(captions[i].end, captions[i + 1].start);

  const assets = {};
  for (const [id, [file, credit]] of Object.entries(mediaFiles)) {
    if (!existsSync(file)) throw new Error(`Thiếu tư liệu ${file}`);
    const video = file.endsWith('.mp4');
    assets[id] = { file, url: `../${file}`, exists: true, video, credit, ...(video ? { vdur: duration(file) } : {}) };
  }
  const media = (id) => {
    if (!assets[id]) throw new Error(`Thiếu asset ${id}`);
    return assets[id];
  };
  const graphic = (name, params = {}, options = {}) => ({ kind: 'graphic', graphic: `${episodeId}-${name}`, params, ...options });
  const clip = (id, clipFrom, focalPoint = [0.5, 0.5]) => ({ kind: 'clip', asset: id, clipFrom, focalPoint });
  const photo = (id, params) => graphic('photo', params, { media: { photo: media(id) } });
  const { plans, cover, beats } = compose({ at, media, graphic, clip, photo });
  function compileShot(plan, start, end, id) {
    const assetId = plan.bg || plan.asset;
    const medium = assetId && media(assetId);
    const clipFrom = plan.clipFrom || 0;
    const speed = plan.rate || 1;
    if (end <= start || (medium?.video && clipFrom + (end - start) * speed > medium.vdur)) throw new Error(`Thời lượng cảnh ${id} không hợp lệ.`);
    return {
      id, cue: 'vo', start, end, flags: [], transition: { type: 'cut' },
      motion: { zoom: [1, 1], from: [0, 0], to: [0, 0], ease: 'linear' },
      rate: speed, loop: false, clipFrom, bgDim: 0, focalPoint: [0.5, 0.5], vdur: medium?.vdur, ...plan,
    };
  }
  const shots = plans.map(([time, plan], i) => compileShot(plan, frame(time), i + 1 < plans.length ? frame(plans[i + 1][0]) : total, `s${i + 1}`));

  const bundle = await build({ entryPoints: [`${episode}/graphics/short.mjs`], platform: 'browser', format: 'iife', bundle: true, write: false });
  const bytes = bundle.outputFiles[0].contents;
  const graphics = `${out}/graphics-${createHash('sha256').update(bytes).digest('hex').slice(0, 12)}.js`;
  writeFileSync(graphics, bytes);
  const profile = readJson('documentary/profiles/weltkompass/v2.json');
  profile.look.vignette = 0.10;
  profile.timing = { leadIn: 0, outro: 0, fadeIn: 0, fadeOut: 0.16 };

  const musicMix = `${out}/music-paced.flac`;
  const { file: music, start: musicStart, rate: musicRate } = track;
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

  const reveal = at(drop);
  beats.push({ tag: 'COMEDY_DROP', cue: 'vo', at: `@${drop}` });
  applyShortsBeats(data, beats, { vo: spoken });
  for (const event of data.audio.shortsSfx) if (!existsSync(event.file)) throw new Error(`Thiếu SFX ${event.file}`);

  const saveData = (name, value) => writeFileSync(`${out}/${name}.js`, `window.QUIZ_DATA = ${JSON.stringify(value)};\n`);
  saveData(episodeId, data);
  saveData('review-data', { ...data, doc: { ...data.doc, scripts: [...data.doc.scripts, '../scripts/weltkompass/tools/short-review.js'] } });
  const reviewUrl = `../../../documentary/index.html?data=${out}/review-data.js&t=0`;
  writeFileSync(`${out}/preview.html`, `<!doctype html>\n<html lang="vi"><meta charset="utf-8"><title>WeltKompass · Akiya</title><meta http-equiv="refresh" content="0;url=${reviewUrl}"><a href="${reviewUrl}">Mở bản xem thử</a></html>\n`);

  const coverShot = compileShot(cover, 0, 1, 'cover');
  saveData('cover', { doc: { ...data.doc, episodeId: `${episodeId}-cover`, total: 1, shots: [coverShot], cues: [], captions: [], sfx: [], comedyDrops: [] } });
  console.table(shots.map(({ id, start, end, graphic, asset }) => ({ id, start: round(start), end: round(end), visual: graphic || asset })));
  const stats = { total: round(total), shots: shots.length, captions: captions.length, drop: reveal,
    pause: round(reveal - spoken[dropIndex - 1].end), sfx: data.audio.shortsSfx };
  writeFileSync(`${out}/timing.json`, JSON.stringify(stats, null, 2) + '\n');
  console.log(`${episodeId} · ${total.toFixed(2)} s · ${captions.length} cụm phụ đề · nghỉ lời ${stats.pause}s trước ${drop}`);
}
