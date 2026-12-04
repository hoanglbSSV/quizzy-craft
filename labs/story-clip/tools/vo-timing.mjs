// Đo thoại video 3: thời lượng + mốc từng câu (dùng cho phụ đề burn-in và canh thoại khớp hình).
// Nguồn chữ: scripts/minecraft-real-world/minecraft-real-world-voice-list.md (mục "### tên-file.mp3"). Nguồn âm: audio/video 3/*.mp3
// Cách làm: ffmpeg silencedetect tìm các khoảng lặng, rồi ghép N-1 khoảng lặng phù hợp nhất với ranh giới N câu
// (so với vị trí dự đoán theo số ký tự). Không có khoảng lặng phù hợp thì chia theo tỉ lệ ký tự.
// Chạy: node labs/story-clip/tools/vo-timing.mjs   ->  labs/story-clip/vo-timing.js  (window.V3_VO)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const AUDIO = join(ROOT, 'audio', 'video 3');
const md = readFileSync(join(ROOT, 'scripts', 'minecraft-real-world', 'minecraft-real-world-voice-list.md'), 'utf8');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// Tên file thu thực tế đôi khi lệch tên trong kịch bản (vd. l10-herobrine-a.mp3 đang được lưu là l11-herobrine-a.mp3)
const ALIAS = { 'l10-herobrine-a': ['l11-herobrine-a'] };

// Chỉ định tay chỉ số khoảng lặng làm ranh giới câu (khi heuristic nhầm vì câu quá ngắn). Chỉ số tính từ 0, theo thứ tự thời gian.
const BREAKS = { 'l02-steve-a': [1, 2, 3], 'l05-creeper-b': [1, 3, 4] };

const entries = [];
for (const m of md.matchAll(/^### (\S+)\.mp3\s*\n\s*\n(.+)$/gm)) entries.push({ id: m[1], text: m[2].trim() });

const probe = (file) => {
  const r = spawnSync(ffmpeg, ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'], { encoding: 'utf8' });
  const out = r.stderr;
  const dur = /Duration: (\d+):(\d+):([\d.]+)/.exec(out);
  const duration = dur ? (+dur[1]) * 3600 + (+dur[2]) * 60 + parseFloat(dur[3]) : 0;
  const sil = [];
  for (const m of out.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)) sil.push({ s: +m[1], e: +m[2] });
  return { duration, sil };
};

const split = (text) => text.split(/(?<=[.?!…])\s+(?=[A-Z"'“])/).map((s) => s.trim()).filter(Boolean);

// chọn n-1 khoảng lặng (giữ thứ tự): so thời gian NÓI tích luỹ (đã trừ mọi khoảng nghỉ) với tỉ lệ ký tự mong đợi
function pick(sil, fracs, duration) {
  const k = fracs.length;
  if (k === 0) return [];
  if (sil.length < k) return null;
  const allPause = sil.reduce((n, x) => n + (x.e - x.s), 0), speech = duration - allPause;
  let before = 0; const sb = sil.map((x) => { const v = x.s - before; before += x.e - x.s; return v; });
  let best = null, bestCost = Infinity;
  const rec = (start, chosen, cost) => {
    if (cost >= bestCost) return;
    if (chosen.length === k) { best = [...chosen]; bestCost = cost; return; }
    const need = k - chosen.length;
    for (let i = start; i <= sil.length - need; i++) {
      chosen.push(i); rec(i + 1, chosen, cost + Math.abs(sb[i] - fracs[chosen.length - 1] * speech) - 0.8 * (sil[i].e - sil[i].s)); chosen.pop();
    }
  };
  rec(0, [], 0);
  return best;
}

const out = {};
const rows = [];
for (const en of entries) {
  let file = join(AUDIO, en.id + '.mp3'), real = en.id;
  if (!existsSync(file)) for (const a of ALIAS[en.id] || []) if (existsSync(join(AUDIO, a + '.mp3'))) { file = join(AUDIO, a + '.mp3'); real = a; }
  if (!existsSync(file)) { console.warn('! thiếu file thoại:', en.id); continue; }
  const { duration, sil } = probe(file);
  const sents = split(en.text);
  const total = sents.reduce((n, s) => n + s.length, 0);
  let acc = 0;
  const fracs = sents.slice(0, -1).map((s) => { acc += s.length; return acc / total; });
  const pred = fracs.map((f) => f * duration);
  const idx = BREAKS[en.id] && sil.length > Math.max(...BREAKS[en.id]) ? BREAKS[en.id] : pick(sil, fracs, duration);
  const bounds = idx ? idx.map((i) => ({ s: sil[i].s, e: sil[i].e })) : pred.map((p) => ({ s: p - 0.1, e: p + 0.1 }));
  const list = sents.map((text, i) => ({
    text,
    t0: +(i === 0 ? 0 : bounds[i - 1].e).toFixed(3),
    t1: +(i === sents.length - 1 ? duration : bounds[i].s).toFixed(3),
  }));
  out[en.id] = { file: `audio/video 3/${real}.mp3`, dur: +duration.toFixed(3), sents: list };
  rows.push(`${en.id.padEnd(20)} ${duration.toFixed(2).padStart(6)}s  ${sents.length} câu  ${idx ? 'khoảng lặng' : 'tỉ lệ ký tự (!)'}`);
}
writeFileSync(join(ROOT, 'labs', 'story-clip', 'vo-timing.js'), `/* Sinh bởi labs/story-clip/tools/vo-timing.mjs — đừng sửa tay */\nwindow.V3_VO = ${JSON.stringify(out, null, 1)};\n`);
console.log(rows.join('\n'));
console.log(`\n✔ labs/story-clip/vo-timing.js (${Object.keys(out).length} file thoại)`);
