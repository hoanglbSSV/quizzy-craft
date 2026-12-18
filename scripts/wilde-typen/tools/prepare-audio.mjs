import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync } from 'node:fs';

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

export function prepareAudio(slug) {
  const config = `scripts/wilde-typen/${slug}/audio-edit.json`;
  const edit = JSON.parse(readFileSync(config, 'utf8'));
  const voice = `audio/wilde-typen/${slug}`;
  const out = `out/wilde-typen/${slug}/audio`;
  mkdirSync(out, { recursive: true });

  function encode(source, target, args) {
    const ready = existsSync(target) && statSync(target).mtimeMs >=
      Math.max(statSync(source).mtimeMs, statSync(config).mtimeMs);
    if (ready) return;
    const temp = target.replace(/\.mp3$/, '.temp.mp3');
    execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', source, ...args, temp], { stdio: 'inherit' });
    renameSync(temp, target);
  }

  for (const [cue, { end, cuts }] of Object.entries(edit.voice)) {
    const from = [0, ...cuts.map(([, stop]) => stop)];
    const to = [...cuts.map(([start]) => start), end];
    const segments = from.map((start, i) =>
      `[0:a]atrim=start=${start}:end=${to[i]},asetpts=PTS-STARTPTS[v${i}]`);
    const inputs = from.map((_, i) => `[v${i}]`).join('');
    const concat = `${inputs}concat=n=${from.length}:v=0:a=1[out]`;
    encode(`${voice}/${cue}.mp3`, `${out}/${cue}.mp3`, [
      '-filter_complex', [...segments, concat].join(';'), '-map', '[out]', '-b:a', '160k',
    ]);
  }
  encode(edit.music.source, `${out}/music.mp3`, [
    '-af', `atempo=${edit.music.targetBpm / edit.music.sourceBpm}`,
    '-c:a', 'libmp3lame', '-q:a', '2',
  ]);
}
