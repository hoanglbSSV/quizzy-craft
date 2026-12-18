#!/usr/bin/env node
// B-roll do người dùng tự tải (Pexels…) theo broll-shotlist.md → kiểm + chuẩn hoá trước khi dựng.
//   node documentary/tools/broll.mjs ingest <episode.json> [--dry] [--crf=17]
// Với mỗi asset có khối "broll" trong manifest:
//   - tìm file đúng tên (chấp nhận cùng tên khác đuôi: .mov .webm .mkv .m4v → chuyển thành .mp4)
//   - kiểm: ngang, ≥ profile.budget.minVideo (mặc định 1920×1080)
//   - chuẩn hoá: 1920×1080 (cắt giữa nếu khác 16:9), H.264 yuv420p, bỏ tiếng, GOP 1 giây (seek từng khung nhanh khi render),
//     ≥ 47 fps thì giảm một nửa (60→30, 50→25). Bản gốc chuyển vào broll/_orig/.
//   - ghi broll-report.md cạnh manifest: đủ/thiếu/lỗi, kích thước, thời lượng, link nguồn (broll/sources.txt: "<tên file> <link>").
// Chỉ BIẾN ĐỔI file nằm trong images/documentary/<episodeId>/broll/ – file ở chỗ khác chỉ được đo và báo cáo.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const posix = (p) => p.split(sep).join('/');
const argv = process.argv.slice(2), cmd = argv[0], target = argv.find((a, i) => i > 0 && !a.startsWith('--'));
const opt = {}; for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
if (cmd !== 'ingest' || !target) { console.log('Dùng: node documentary/tools/broll.mjs ingest <episode.json> [--dry] [--crf=17]'); process.exit(cmd ? 1 : 0); }

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || (process.env.FFMPEG_PATH ? process.env.FFMPEG_PATH.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1') : 'ffprobe');
if (spawnSync(ffprobe, ['-version']).error) { console.error('✖ Không chạy được ffprobe/ffmpeg (cài ffmpeg, thêm vào PATH hoặc đặt FFMPEG_PATH).'); process.exit(1); }

const manAbs = resolve(ROOT, target);
const M = JSON.parse(readFileSync(manAbs, 'utf8'));
const profAbs = join(ROOT, 'documentary', 'profiles', String(M.channelId), `${M.styleVersion}.json`);
const P = existsSync(profAbs) ? JSON.parse(readFileSync(profAbs, 'utf8')) : {};
const [minW, minH] = (P.budget && P.budget.minVideo) || [1920, 1080];
const OWN = posix(join('images', 'documentary', String(M.episodeId), 'broll')) + '/';
const EXTS = ['.mp4', '.mov', '.webm', '.mkv', '.m4v'];
const TAG = 'wk-broll-v1';

function probe(abs) {
  const r = spawnSync(ffprobe, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', abs], { encoding: 'utf8' });
  try {
    const j = JSON.parse(r.stdout), v = j.streams.find((s) => s.codec_type === 'video');
    if (!v) return null;
    const [n, d] = String(v.avg_frame_rate || v.r_frame_rate || '0/1').split('/').map(Number);
    let w = v.width, h = v.height;
    const rot = Math.abs(Number(v.tags?.rotate || v.side_data_list?.find((x) => x.rotation != null)?.rotation || 0));
    if (rot === 90 || rot === 270) [w, h] = [h, w];
    return { w, h, codec: v.codec_name, pix: v.pix_fmt, fps: d ? n / d : 0, dur: Number(j.format.duration) || 0, audio: j.streams.some((s) => s.codec_type === 'audio'), tag: j.format.tags?.comment || '' };
  } catch { return null; }
}
const sources = new Map();                     // tên file → link (broll/sources.txt)
const readSources = (dir) => { const f = join(dir, 'sources.txt'); if (!existsSync(f)) return; for (const l of readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.trim().match(/^(\S+)\s+(\S+)/); if (m) sources.set(posix(join(dir, m[1])), m[2]); } };

const list = Object.entries(M.assets || {}).filter(([, a]) => a.broll);
if (!list.length) { console.log('Manifest không có asset nào có khối "broll".'); process.exit(0); }
const dirsRead = new Set();
const rows = [];
for (const [id, a] of list) {
  const rel = posix(a.file), abs = resolve(ROOT, rel), dir = dirname(abs), stem = basename(rel, extname(rel));
  if (!dirsRead.has(dir)) { readSources(dir); dirsRead.add(dir); }
  const own = rel.startsWith(OWN);
  let src = existsSync(abs) ? abs : null;
  if (!src && own && existsSync(dir)) {
    const hit = readdirSync(dir).find((f) => basename(f, extname(f)).toLowerCase() === stem.toLowerCase() && EXTS.includes(extname(f).toLowerCase()));
    if (hit) src = join(dir, hit);
  }
  const row = { id, rel, own, state: 'missing', note: '', info: null, link: sources.get(posix(abs)) || (src && sources.get(posix(src))) || '' };
  rows.push(row);
  if (!src) { row.note = 'chưa có file'; continue; }
  const info = probe(src); row.info = info;
  if (!info) { row.state = 'error'; row.note = 'không đọc được video'; continue; }
  if (info.h > info.w) { row.state = 'error'; row.note = `video dọc ${info.w}×${info.h} – cần clip ngang`; continue; }
  if (info.w < minW || info.h < minH) { row.state = 'error'; row.note = `${info.w}×${info.h} nhỏ hơn ${minW}×${minH} – tải lại bản HD/4K`; continue; }
  const done = src === abs && info.tag === TAG;
  if (done) { row.state = 'ok'; row.note = 'đã chuẩn hoá'; continue; }
  if (!own) { row.state = 'ok'; row.note = 'ngoài thư mục broll của tập – chỉ kiểm, không chuẩn hoá'; continue; }
  // chuẩn hoá
  const ar = info.w / info.h, crop = Math.abs(ar - 16 / 9) / (16 / 9);
  const fps = info.fps >= 47 ? info.fps / 2 : info.fps;
  const plan = [`${info.w}×${info.h}→1920×1080`, info.codec !== 'h264' ? `${info.codec}→h264` : null, info.fps >= 47 ? `${info.fps.toFixed(2)}→${fps.toFixed(2)} fps` : null, info.audio ? 'bỏ tiếng' : null, crop > 0.03 ? `cắt ${(crop * 100).toFixed(0)}% để về 16:9` : null].filter(Boolean).join(', ');
  if (opt.dry) { row.state = 'todo'; row.note = `sẽ chuẩn hoá: ${plan}`; continue; }
  const origDir = join(dir, '_orig'); mkdirSync(origDir, { recursive: true });
  const orig = join(origDir, basename(src));
  if (existsSync(orig)) { row.state = 'error'; row.note = `đã có ${posix(relative(ROOT, orig))} – xoá hoặc đổi tên rồi chạy lại`; continue; }
  renameSync(src, orig);
  const vf = `scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1${info.fps >= 47 ? `,fps=${fps.toFixed(3)}` : ''}`;
  const g = Math.max(1, Math.round(fps || 30));
  const r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', orig, '-map', '0:v:0', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-crf', String(opt.crf || 17),
    '-pix_fmt', 'yuv420p', '-g', String(g), '-keyint_min', String(g), '-sc_threshold', '0', '-an', '-movflags', '+faststart', '-metadata', `comment=${TAG}`, abs], { encoding: 'utf8' });
  if (r.status !== 0) { renameSync(orig, src); row.state = 'error'; row.note = `ffmpeg lỗi: ${String(r.stderr).split('\n')[0]}`; continue; }
  row.info = probe(abs); row.state = 'ok'; row.note = `đã chuẩn hoá (${plan}); gốc ở _orig/`;
}

// báo cáo
const sym = { ok: '✅', missing: '⬜', error: '❌', todo: '🔧' };
const n = (s) => rows.filter((r) => r.state === s).length;
let md = `# B-roll – báo cáo ingest\n\n> Sinh bởi \`node documentary/tools/broll.mjs ingest ${posix(relative(ROOT, manAbs))}\` – chạy lại sau mỗi lần thêm clip.\n\n`;
md += `**${n('ok')}/${rows.length} sẵn sàng** · thiếu ${n('missing')} · lỗi ${n('error')}${n('todo') ? ` · chờ chuẩn hoá ${n('todo')}` : ''}. Danh sách cần tìm: [broll-shotlist.md](broll-shotlist.md).\n\n`;
md += '| | Asset | File | Kích thước | Giây | Ghi chú | Nguồn |\n|---|---|---|---|---|---|---|\n';
for (const r of rows) md += `| ${sym[r.state]} | ${r.id} | \`${r.rel}\` | ${r.info ? `${r.info.w}×${r.info.h} ${r.info.codec} ${r.info.fps.toFixed(0)}fps` : '–'} | ${r.info ? r.info.dur.toFixed(1) : '–'} | ${r.note} | ${r.link ? `[link](${r.link})` : ''} |\n`;
if (!opt.dry) writeFileSync(join(dirname(manAbs), 'broll-report.md'), md);
for (const r of rows) console.log(`  ${sym[r.state]} ${r.id.padEnd(16)} ${r.rel}  ${r.info ? `${r.info.w}×${r.info.h} ${r.info.dur.toFixed(1)}s` : ''}  ${r.note}`);
console.log(`\n${n('ok')}/${rows.length} sẵn sàng · thiếu ${n('missing')} · lỗi ${n('error')}${opt.dry ? ' (--dry: không đổi file nào)' : `\n✔ ${posix(relative(ROOT, join(dirname(manAbs), 'broll-report.md')))}`}`);
if (n('ok') === rows.length) console.log(`Đủ B-roll. Tiếp: node documentary/tools/doc.mjs check ${posix(relative(ROOT, manAbs))} (kiểm thời lượng clip so với shot + ngân sách).`);
