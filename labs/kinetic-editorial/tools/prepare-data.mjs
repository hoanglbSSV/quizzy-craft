import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const scriptDir = join(root, 'scripts', 'kinetic-editorial');
const outDir = join(root, 'out', 'kinetic-editorial');
const demo = JSON.parse(readFileSync(join(scriptDir, 'demo.json'), 'utf8'));
const model = process.argv.slice(2).find((arg) => arg.startsWith('--model='))?.slice(8) || 'small.en';

const syllableOverrides = {
  every: 2, eighty: 2, people: 2, engineered: 3, calories: 3,
  processed: 2, sugar: 2, massive: 2, doses: 2, sodium: 3,
};

function syllables(word) {
  const plain = word.toLowerCase().replace(/['’]/g, '');
  if (syllableOverrides[plain]) return syllableOverrides[plain];
  const stem = /[^aeiouy]le$/.test(plain) ? plain : plain.replace(/e$/, '');
  return Math.max(1, stem.match(/[aeiouy]+/g)?.length ?? 0);
}

function estimateWords(scene) {
  const matches = [...scene.voice.text.matchAll(/[a-z]+(?:['’][a-z]+)?/gi)];
  const units = matches.map((match, i) => {
    const next = matches[i + 1]?.index ?? scene.voice.text.length;
    const punctuation = scene.voice.text.slice(match.index + match[0].length, next);
    return { w: match[0], speech: syllables(match[0]), pause: /[,;:]/.test(punctuation) ? 0.65 : 0.12 };
  });
  const usableSeconds = scene.duration - scene.voice.delay - 0.58;
  const secondsPerUnit = usableSeconds / units.reduce((total, word) => total + word.speech + word.pause, 0);
  const round = (seconds) => Math.round(seconds * 1000) / 1000;
  let at = 0;
  return units.map(({ w, speech, pause }) => {
    const end = at + speech * secondsPerUnit;
    const word = { w, s: round(at), e: round(end) };
    at = end + pause * secondsPerUnit;
    return word;
  });
}

function findPython() {
  const preferred = process.env.DOC_PYTHON;
  const candidates = preferred
    ? (preferred.match(/^py\s+(-[\d.]+)$/) ? [['py', preferred.split(/\s+/)[1]]] : [[preferred]])
    : [['py', '-3.11'], ['py', '-3.12'], ['python'], ['python3']];
  for (const [bin, ...args] of candidates) {
    if (spawnSync(bin, [...args, '-c', 'import faster_whisper'], { stdio: 'ignore' }).status === 0) {
      return [bin, ...args];
    }
  }
  throw new Error('Thiếu Python có faster-whisper. Cài faster-whisper vào Python hoặc đặt DOC_PYTHON.');
}

function alignWords(jobs) {
  const [python, ...args] = findPython();
  const scratch = mkdtempSync(join(tmpdir(), 'kinetic-editorial-'));
  try {
    const input = join(scratch, 'jobs.json');
    const output = join(scratch, 'words.json');
    writeFileSync(input, JSON.stringify(jobs));
    const result = spawnSync(python, [
      ...args, join(root, 'documentary', 'tools', 'align.py'), model, demo.language, input, output,
    ], { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' } });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error('align.py không tạo được timestamp cho VO.');
    return JSON.parse(readFileSync(output, 'utf8'));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

function durationOf(file) {
  const probe = spawnSync(process.env.FFPROBE_PATH || 'ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ], { encoding: 'utf8' });
  if (probe.error) throw probe.error;
  const duration = Number(probe.stdout?.trim());
  if (probe.status !== 0 || !Number.isFinite(duration) || duration <= 0) {
    throw new Error('ffprobe không đọc được thời lượng của ' + file);
  }
  return duration;
}

function main() {
  let total = 0;
  const jobs = [];
  const voiceMix = [];
  for (const { id, start, duration, voice } of demo.scenes) {
    if (start !== total || duration <= 0 || voice.delay < 0 || voice.delay >= duration - 0.58) {
      throw new Error('Mốc cảnh hoặc VO không hợp lệ ở ' + id);
    }
    total += duration;
    const file = resolve(root, voice.file);
    if (!existsSync(file)) continue;
    const limit = duration - voice.delay;
    if (durationOf(file) > limit + 0.001) {
      throw new Error(voice.file + ' dài quá slot của cảnh (' + limit.toFixed(2) + ' s sau delay).');
    }
    jobs.push({ id, file, text: voice.text });
    voiceMix.push({ scene: id, file: voice.file, delay: voice.delay });
  }

  const aligned = jobs.length ? alignWords(jobs) : {};
  const wordFile = {};
  const scenes = demo.scenes.map((scene) => {
    const estimatedWords = estimateWords(scene);
    const words = aligned[scene.id] ?? estimatedWords;
    if (!words.length) throw new Error('Whisper không nhận diện được từ trong ' + scene.voice.file);
    const source = aligned[scene.id] ? 'whisper' : 'estimated';
    wordFile[scene.id] = { source, words };
    return { ...scene, words, estimatedWords };
  });

  const data = {
    ...demo, scenes, total, frames: Math.round(total * demo.fps),
    sprite: readFileSync(resolve(root, demo.illustrations), 'utf8'),
    audio: { voice: voiceMix, targetLufs: -16 },
  };
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(scriptDir, 'words.json'), JSON.stringify(wordFile, null, 2) + '\n');
  writeFileSync(join(outDir, 'demo-data.js'), 'window.QUIZ_DATA = ' + JSON.stringify(data, null, 2) + ';\n');
  console.log('Kinetic editorial · ' + total + ' s · ' + data.frames + ' frames @ ' + demo.fps + ' fps');
  console.log('Mốc từ: ' + jobs.length + ' cảnh Whisper, ' + (scenes.length - jobs.length) + ' cảnh ước lượng theo âm tiết.');
  console.log('scripts/kinetic-editorial/words.json và out/kinetic-editorial/demo-data.js');
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
