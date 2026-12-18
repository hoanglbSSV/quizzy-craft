#!/usr/bin/env node
// Đồng bộ toàn bộ hình theo voice: faster-whisper lấy mốc từng từ → so khớp với lời trong script.js → sinh file dữ liệu render.
//   node promo/thuan-chay/tools/sync.mjs [demo] [--voice=<file voice thật của khách>] [--model=large-v3] [--force]
//   → promo/thuan-chay/audio/vo-<cut>.words.json (cache whisper) + promo/thuan-chay/thuan-chay-<cut>.js (window.QUIZ_DATA)
// Không có số giây cứng nào: cảnh, card, pill, phụ đề, SFX đều suy ra từ CUES/CUTS + mốc từ của file voice.
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CUTS, CUES, TAIL, AUDIO } from '../script.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const PROMO = join(ROOT, 'promo', 'thuan-chay');
const rel = (p) => relative(ROOT, p).split(sep).join('/');
const argv = process.argv.slice(2), opt = {};
for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
const cut = argv.find((a) => !a.startsWith('--')) || 'demo';
if (!CUTS[cut]) { console.error(`✖ Không có bản "${cut}" trong script.js`); process.exit(1); }

/* ---------- 1. file voice ---------- */
let voice = join(PROMO, 'audio', `vo-${cut}.mp3`), source = 'ai-demo';
if (opt.voice) {                                                    // voice thật của khách: chép vào audio/ và dùng thay bản AI
  const src = resolve(String(opt.voice));
  if (!existsSync(src)) { console.error(`✖ Không thấy ${opt.voice}`); process.exit(1); }
  voice = join(PROMO, 'audio', `vo-${cut}-client${extname(src).toLowerCase()}`); copyFileSync(src, voice); source = 'client';
} else {
  const client = ['.wav', '.mp3', '.m4a'].map((e) => join(PROMO, 'audio', `vo-${cut}-client${e}`)).find(existsSync);
  if (client) { voice = client; source = 'client'; }
}
if (!existsSync(voice)) { console.error(`✖ Chưa có voice. Tạo bản AI: node promo/thuan-chay/tools/voice.mjs ${cut}  (hoặc --voice=<file khách>)`); process.exit(1); }
const probe = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);
const voDur = probe(voice);

/* ---------- 2. whisper (cache theo nội dung file) ---------- */
const sayText = CUTS[cut].map((c) => c.say).join(' ');
const vhash = createHash('sha1').update(readFileSync(voice)).digest('hex').slice(0, 12);
const wordsFile = join(PROMO, 'audio', `vo-${cut}.words.json`);
let W = existsSync(wordsFile) ? JSON.parse(readFileSync(wordsFile, 'utf8')) : null;
if (!W || W.hash !== vhash || opt.force) {
  const model = String(opt.model || 'large-v3');
  const tmp = join(ROOT, 'out', 'thuan-chay'); mkdirSync(tmp, { recursive: true });
  const jobs = join(tmp, 'align-jobs.json'), res = join(tmp, 'align-out.json');
  writeFileSync(jobs, JSON.stringify([{ id: 'vo', file: voice, text: sayText }]));
  console.log(`faster-whisper ${model} (vi) – ${rel(voice)} ...`);
  const py = process.env.DOC_PYTHON ? [process.env.DOC_PYTHON] : ['py', '-3.11'];
  const r = spawnSync(py[0], [...py.slice(1), join(ROOT, 'documentary', 'tools', 'align.py'), model, 'vi', jobs, res],
    { stdio: 'inherit', env: { ...process.env, DOC_ALIGN_PROMPT: '0', PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
  if (r.status !== 0) { console.error('✖ align.py lỗi (cần faster-whisper: py -3.11 -m pip install faster-whisper)'); process.exit(1); }
  W = { hash: vhash, file: rel(voice), model, words: JSON.parse(readFileSync(res, 'utf8')).vo };
  writeFileSync(wordsFile, JSON.stringify(W, null, 1));
}

/* ---------- 3. so khớp lời kịch bản ↔ từ whisper (DP, bỏ dấu khi so) ---------- */
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');
const tokens = [];                                                  // từng âm tiết của lời đọc, kèm cụm phụ đề
CUTS[cut].forEach((c, ci) => c.say.split(/\s+/).filter((w) => norm(w)).forEach((w) => tokens.push({ w, n: norm(w), ci })));
const hw = W.words.flatMap((x) => x.w.split(/\s+/).filter((p) => norm(p)).map((p, k, arr) => {
  const d = (x.e - x.s) / arr.length; return { n: norm(p), s: x.s + k * d, e: x.s + (k + 1) * d };
}));
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length] / Math.max(a.length, b.length, 1);
}
const N = tokens.length, M = hw.length, GAP = 0.75;
const D = Array.from({ length: N + 1 }, () => new Float64Array(M + 1)), B = Array.from({ length: N + 1 }, () => new Uint8Array(M + 1));
for (let i = 1; i <= N; i++) { D[i][0] = i * GAP; B[i][0] = 1; }
for (let j = 1; j <= M; j++) { D[0][j] = j * GAP; B[0][j] = 2; }
for (let i = 1; i <= N; i++) for (let j = 1; j <= M; j++) {
  const sub = D[i - 1][j - 1] + Math.min(1, lev(tokens[i - 1].n, hw[j - 1].n) * 1.4), del = D[i - 1][j] + GAP, ins = D[i][j - 1] + GAP;
  if (sub <= del && sub <= ins) { D[i][j] = sub; B[i][j] = 0; } else if (del <= ins) { D[i][j] = del; B[i][j] = 1; } else { D[i][j] = ins; B[i][j] = 2; }
}
let matched = 0;
for (let i = N, j = M; i > 0 || j > 0;) {
  const b = B[i][j];
  if (b === 0) { const t = tokens[i - 1], h = hw[j - 1]; if (lev(t.n, h.n) < 0.67) { t.s = h.s; t.e = h.e; matched++; } i--; j--; }
  else if (b === 1) i--; else j--;
}
// âm tiết không khớp (vd. "cuốc cu min" bị whisper gộp thành "curcumin"): chia đều khoảng giữa hai neo
for (let i = 0; i < N;) {
  if (tokens[i].s != null) { i++; continue; }
  let j = i; while (j < N && tokens[j].s == null) j++;
  const a = i ? tokens[i - 1].e : 0, b = j < N ? tokens[j].s : (hw.at(-1)?.e ?? voDur), step = (b - a) / (j - i);
  for (let k = i; k < j; k++) { tokens[k].s = a + (k - i) * step; tokens[k].e = a + (k - i + 1) * step; }
  i = j;
}
console.log(`khớp ${matched}/${N} âm tiết với whisper (${M} từ)`);
if (matched / N < 0.8) console.warn('  ! khớp thấp – kiểm tra voice có đọc đúng kịch bản trong script.js không');

/* ---------- 4. mốc tuyệt đối ---------- */
const VD = AUDIO.voiceDelay, T = (x) => +(x + VD).toFixed(3);
let cursor = 0;
const cues = CUES[cut].map((c) => {
  const want = c.at.split(/\s+/).map(norm);
  let k = cursor;
  for (; k <= N - want.length; k++) if (want.every((w, q) => tokens[k + q].n === w)) break;
  if (k > N - want.length) { console.error(`✖ Không tìm thấy "${c.at}" trong lời đọc sau mốc trước`); process.exit(1); }
  cursor = k + 1;
  const tok = c.edge === 'end' ? tokens[k + want.length - 1].e : tokens[k].s;
  return { ...c, t: +(T(tok) - (c.lead ?? 0)).toFixed(3) };
});
const chunks = CUTS[cut].map((c, ci) => {
  const ts = tokens.filter((t) => t.ci === ci);
  return { id: c.id, text: c.show, s: T(ts[0].s) - 0.08, e: T(ts.at(-1).e) };
});
chunks.forEach((c, i) => {                                          // giữ đến cụm sau nếu nghỉ ngắn, nghỉ dài thì tắt sau 0.45 s
  const next = chunks[i + 1]; c.e = +(next && next.s - c.e < 0.7 ? next.s : c.e + 0.45).toFixed(3); c.s = +c.s.toFixed(3);
});

const scenes = [{ id: 'hook', start: 0 }, ...cues.filter((c) => c.scene).map((c) => ({ id: c.scene, start: c.t }))];
const cta = scenes.find((s) => s.id === 'cta');
const outroDur = probe(join(ROOT, AUDIO.outro));
const end = +(cta.start + TAIL[cut].cta).toFixed(3);                // hết phần nội dung (logo đã ẩn, outro hiện trọn)
const outroStart = +(end - AUDIO.xfade).toFixed(3);
scenes.push({ id: 'outro', start: outroStart });
const total = +(outroStart + outroDur).toFixed(3);
chunks.forEach((c) => { c.e = Math.min(c.e, cta.start + 0.15); });

/* ---------- 5. âm thanh ---------- */
const mean = (f) => Number(spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/mean_volume:\s*(-?[\d.]+)/)?.[1]);
const M0 = AUDIO.music, musicFile = join(ROOT, M0.file);
const musicMean = Number(spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(M0.start), '-t', String(total), '-i', musicFile, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/mean_volume:\s*(-?[\d.]+)/)?.[1]);
const musicVol = +Math.pow(10, (mean(voice) + M0.musicDb - musicMean) / 20).toFixed(4);
const audio = {
  targetLufs: AUDIO.targetLufs,
  voiceVolume: 1,
  voice: [{ scene: 'hook', file: rel(voice), delay: VD }],
  shortsSfx: cues.filter((c) => c.sfx).map((c) => ({ file: AUDIO.sfx[c.sfx].file, t: +Math.max(0, c.t).toFixed(3), db: AUDIO.sfx[c.sfx].db })),
  music: { file: M0.file, start: M0.start, volume: musicVol, fadeIn: M0.fadeIn, fadeOut: M0.fadeOut },
  duck: AUDIO.duck,
};

const data = {
  title: `Thuần Chay · Bột Nghệ Gạo Lứt (${cut})`, cut, voiceSource: source, voiceDuration: +voDur.toFixed(3),
  total, end, outroStart, xfade: AUDIO.xfade, scenes, cues: cues.map(({ at, t, scene, show, hide, sfx }) => ({ at, t, scene, show, hide, sfx })), chunks,
  words: tokens.map((t) => ({ w: t.w, s: T(t.s), e: T(t.e) })), audio,
};
const outFile = join(PROMO, `thuan-chay-${cut}.js`);
writeFileSync(outFile, `// SINH TỰ ĐỘNG bởi tools/sync.mjs – đừng sửa tay. Sửa script.js rồi chạy lại sync.\nwindow.QUIZ_DATA = ${JSON.stringify(data, null, 1)};\n`);
// phụ đề .srt (bắt buộc khi bàn giao) – cùng mốc với Subtext Bar; outro nối sau nên không đổi mốc
const srtTime = (s) => { const ms = Math.round(s * 1000); return new Date(ms).toISOString().slice(11, 23).replace('.', ','); };
const srtFile = join(ROOT, 'out', 'thuan-chay', `thuan-chay-${cut}.vi.srt`);
mkdirSync(dirname(srtFile), { recursive: true });
writeFileSync(srtFile, chunks.map((c, i) => `${i + 1}\n${srtTime(c.s)} --> ${srtTime(c.e)}\n${c.text}\n`).join('\n'));
console.log(`voice ${source} ${voDur.toFixed(2)} s · nội dung ${end.toFixed(2)} s · outro từ ${outroStart.toFixed(2)} s · tổng ${total.toFixed(2)} s`);
for (const s of scenes) console.log(`  ${String(s.start.toFixed(2)).padStart(6)}  cảnh ${s.id}`);
for (const c of cues) console.log(`  ${String(c.t.toFixed(2)).padStart(6)}  "${c.at}"  ${[c.show && '+' + c.show, c.hide && '-' + c.hide.join(','), c.sfx && '♪' + c.sfx].filter(Boolean).join(' ')}`);
console.log('✔', rel(outFile));
