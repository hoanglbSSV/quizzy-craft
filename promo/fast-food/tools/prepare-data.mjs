// FAST FOOD – tạo file dữ liệu promo/fast-food/fast-food-demo.js từ scripts/fast-food/vo.json.
//   node promo/fast-food/tools/prepare-data.mjs [--model=small]
// - Có file VO (audio/fast-food/vo-0N.wav): đo thời lượng (ffprobe) + mốc từng từ bằng faster-whisper (documentary/tools/align.py).
// - Chưa có VO: ước lượng mốc từ theo âm tiết tiếng Việt (rate âm tiết/giây trong vo.json); render phát im lặng phần thoại.
// Clip nối nhau: at = max(minAt, kết thúc clip trước + gap). Hình bám theo từ (cue) nên tự dời theo VO thật.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const spec = JSON.parse(readFileSync(join(root, 'scripts/fast-food/vo.json'), 'utf8'));
const model = process.argv.find((a) => a.startsWith('--model='))?.slice(8) || 'small';
const outFile = join(root, 'promo/fast-food/fast-food-demo.js');

// Từ mượn đọc nhiều âm tiết (mặc định 1 tiếng Việt = 1 âm tiết).
const SYL = { hamburger: 3, pizza: 2, fast: 1, food: 1, insulin: 3, cholesterol: 4 };
const PAUSE = { ',': 0.22, '–': 0.2, '.': 0.42, '?': 0.42, '!': 0.42, ';': 0.3, ':': 0.25 };
const round = (s) => Math.round(s * 1000) / 1000;

function estimate(text, rate) {
  const re = /[\p{L}\p{N}]+/gu;
  const out = [];
  let at = 0, m, last = 0;
  while ((m = re.exec(text))) {
    const between = text.slice(last, m.index);
    for (const ch of between) if (PAUSE[ch] && out.length) at += PAUSE[ch];
    const dur = (SYL[m[0].toLowerCase()] ?? 1) / rate;
    out.push({ w: m[0], s: round(at), e: round(at + dur) });
    at += dur;
    last = m.index + m[0].length;
  }
  return { words: out, duration: round(at) };
}

function ffprobe(file) {
  const p = spawnSync(process.env.FFPROBE_PATH || 'ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  const d = Number(p.stdout?.trim());
  if (p.error || !(d > 0)) throw new Error('ffprobe không đọc được ' + file);
  return d;
}

function findPython() {
  const pref = process.env.DOC_PYTHON;
  const list = pref ? [pref.split(/\s+/)] : [['py', '-3.11'], ['py', '-3.12'], ['python'], ['python3']];
  for (const [bin, ...args] of list) {
    if (spawnSync(bin, [...args, '-c', 'import faster_whisper'], { stdio: 'ignore' }).status === 0) return [bin, ...args];
  }
  throw new Error('Có file VO nhưng thiếu Python + faster-whisper (đặt DOC_PYTHON).');
}

function align(jobs) {
  const [py, ...args] = findPython();
  const dir = mkdtempSync(join(tmpdir(), 'fast-food-'));
  try {
    writeFileSync(join(dir, 'jobs.json'), JSON.stringify(jobs));
    const r = spawnSync(py, [...args, join(root, 'documentary/tools/align.py'), model, spec.language, join(dir, 'jobs.json'), join(dir, 'out.json')],
      { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8' } });
    if (r.status !== 0) throw new Error('align.py lỗi');
    return JSON.parse(readFileSync(join(dir, 'out.json'), 'utf8'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const real = spec.clips.filter((c) => existsSync(resolve(root, c.file)));
const aligned = real.length ? align(real.map((c) => ({ id: c.id, file: resolve(root, c.file), text: c.text }))) : {};

let prevEnd = 0;
const clips = spec.clips.map((c) => {
  const est = estimate(c.text, spec.rate);
  const hasFile = existsSync(resolve(root, c.file));
  const duration = hasFile ? round(ffprobe(resolve(root, c.file))) : est.duration;
  const at = round(c.at ?? Math.max(c.minAt ?? 0, prevEnd + (c.gap ?? 0.3)));
  const local = aligned[c.id]?.length ? aligned[c.id] : est.words;
  prevEnd = at + duration;
  return { id: c.id, file: c.file, text: c.text, at, duration, end: round(at + duration), source: aligned[c.id]?.length ? 'whisper' : 'estimated', ready: hasFile,
    words: local.map((w) => ({ w: w.w, s: round(at + w.s), e: round(at + w.e) })) };
});

const scenes = [];
spec.scenes.forEach((s, i) => {
  const clip = s.startsWithClip && clips.find((c) => c.id === s.startsWithClip);
  scenes.push({ id: s.id, label: s.label, start: i === 0 ? 0 : round(clip ? clip.at - (s.lead ?? 0.25) : s.start) });
});

const voice = clips.filter((c) => c.ready).map((c) => {
  const sc = scenes.findLast((s) => s.start <= c.at);
  return { scene: sc.id, file: c.file, delay: round(c.at - sc.start) };
});

const data = {
  title: spec.title, width: spec.width, height: spec.height, fps: spec.fps, total: spec.total,
  scenes, clips, words: clips.flatMap((c) => c.words),
  audio: { voice, voiceVolume: 1, sfxVolume: 0.55, targetLufs: -16 },
};
writeFileSync(outFile, '// File SINH TỰ ĐỘNG bởi promo/fast-food/tools/prepare-data.mjs từ scripts/fast-food/vo.json – đừng sửa tay.\n'
  + 'window.QUIZ_DATA = ' + JSON.stringify(data, null, 1) + ';\n');

console.log(`FAST FOOD demo · ${spec.total}s · ${spec.total * spec.fps} khung @ ${spec.fps}fps`);
for (const c of clips) console.log(`  ${c.id}  ${c.at.toFixed(2)} → ${c.end.toFixed(2)}s  (${c.duration.toFixed(2)}s, ${c.source}${c.ready ? '' : ', CHƯA CÓ FILE'})`);
for (const s of scenes) console.log(`  cảnh ${s.label.padEnd(16)} từ ${s.start.toFixed(2)}s`);
const last = clips.at(-1);
if (last.end > spec.total - 0.3) console.warn(`  ! VO kết thúc ở ${last.end.toFixed(2)}s, quá sát/vượt ${spec.total}s – rút lời hoặc tăng nhẹ tốc độ đọc (≤ ×1.08).`);
console.log('→ promo/fast-food/fast-food-demo.js');
