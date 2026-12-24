#!/usr/bin/env node
// CLI dựng documentary: kiểm đầu vào, đo VO bằng ffprobe, tính timeline, xuất dữ liệu cho documentary/index.html.
//   node documentary/tools/doc.mjs check   <episode.json> [--final]
//   node documentary/tools/doc.mjs compile <episode.json> [--final] [--out=<thư mục>] [--shots=s03,s04]
//   node documentary/tools/doc.mjs catalog <episode.json | channelId/styleVersion>
//   node documentary/tools/doc.mjs align   <episode.json> [--force] [--model=small]   (mốc từng từ bằng faster-whisper -> words.json cạnh manifest)
//   node documentary/tools/doc.mjs lists   <episode.json>   (sinh voice-list.md + assets.md cạnh manifest cho người chuẩn bị tư liệu)
// Preview (mặc định): thiếu file -> placeholder có nhãn + thời lượng ước tính. --final: thiếu/sai -> lỗi, không xuất dữ liệu.
// Mốc thời gian trong shot (range, texts[].at, callouts[].at, params của graphic...) nhận:
//   số 0..1 = phần trăm file VO của cue · "@từ" / "@cụm từ#2>+0.3" = lúc giọng đọc tới từ đó (words.json; thiếu thì ước lượng theo ký tự)
//   "%0.4" = phần trăm VO của cue · "s+1.5" = giây tính từ đầu shot
import { existsSync, mkdirSync, statSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertTextPayload, readUtf8 } from './text-payload.mjs';
import { tmpdir } from 'node:os';
import { applyShortsBeats } from './shorts-beats.mjs';
import { lintPaths } from './gfx-lint.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const KINDS = ['still', 'document', 'timeline', 'chapter', 'map', 'graphic', 'clip'];
const TRANSITION_TYPES = ['cut', 'dissolve', 'dip', 'slide', 'flash', 'zoom'];
const TEXT_STYLES = ['title', 'subtitle', 'kicker', 'pill', 'pill-warn', 'pill-ink', 'stamp', 'lower', 'number', 'quote', 'note'];
const CALLOUT_TYPES = ['circle', 'box', 'arrow', 'line', 'dot', 'label', 'bracket'];
const VIDEO_EXT = ['.mp4', '.webm', '.mov', '.m4v'];
const STATUSES = ['planned', 'missing', 'ready'];
const EPS = 1e-6;
const r3 = (x) => Math.round(x * 1000) / 1000;
const posix = (p) => p.split(sep).join('/');

/* ---------- tham số ---------- */
const argv = process.argv.slice(2);
const cmd = argv[0];
const target = argv.find((a, i) => i > 0 && !a.startsWith('--'));
const opt = {};
for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
const FINAL = !!opt.final;

if (!['check', 'compile', 'catalog', 'align', 'lists'].includes(cmd) || !target) {
  console.log(`Dùng:
  node documentary/tools/doc.mjs check   <episode.json> [--final]
  node documentary/tools/doc.mjs compile <episode.json> [--final] [--out=out/documentary/<id>] [--shots=s03,s04]
  node documentary/tools/doc.mjs align   <episode.json> [--force] [--model=small]
  node documentary/tools/doc.mjs lists   <episode.json>
  node documentary/tools/doc.mjs catalog <episode.json | <channelId>/<styleVersion>>`);
  process.exit(cmd ? 1 : 0);
}

/* ---------- ghi nhận lỗi ---------- */
const errors = [], warnings = [];
let structural = 0;                          // lỗi cấu trúc: không thể tính tiếp
const err = (m) => { errors.push(m); structural++; };
const warn = (m) => warnings.push(m);
const needFinal = (m, previewNote = '') => (FINAL ? errors.push(m) : warn(`[preview] ${m}${previewNote}`));   // lỗi ở final (vẫn tính tiếp để báo đủ), cảnh báo ở preview
const abortIfErrors = () => { if (structural) { printIssues(); process.exit(1); } };
function printIssues() {
  for (const w of warnings) console.log('  ! ' + w);
  for (const e of errors) console.log('  ✖ ' + e);
}

/* ---------- tiện ích ---------- */
const readJSON = (abs, what) => {
  try {
    const data = JSON.parse(readUtf8(abs));
    assertTextPayload(data, posix(relative(ROOT, abs)));
    return data;
  }
  catch (e) { console.error(`✖ Không đọc được ${what} (${posix(relative(ROOT, abs))}): ${e.message}`); process.exit(1); }
};
const loadProfile = (channelId, styleVersion) => {
  const p = join(ROOT, 'documentary', 'profiles', String(channelId), `${styleVersion}.json`);
  if (!/^[\w-]+$/.test(channelId) || !/^[\w.-]+$/.test(styleVersion) || !existsSync(p)) return null;
  return readJSON(p, 'profile kênh');
};
function resolveFile(file, what) {            // đường dẫn tính từ gốc repo; trả {abs, rel, exists}
  if (typeof file !== 'string' || !file) { err(`${what}: thiếu đường dẫn file`); return null; }
  const abs = resolve(ROOT, file);
  if (isAbsolute(file) || relative(ROOT, abs).startsWith('..')) { err(`${what}: đường dẫn phải nằm trong repo và tính từ gốc repo ("${file}")`); return null; }
  return { abs, rel: posix(relative(ROOT, abs)), exists: existsSync(abs) && statSync(abs).isFile() && statSync(abs).size > 0 };
}
const ffprobe = process.env.FFPROBE_PATH || (process.env.FFMPEG_PATH ? process.env.FFMPEG_PATH.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1') : 'ffprobe');
function measure(abs) {
  const r = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', abs], { encoding: 'utf8' });
  if (r.error) { console.error('✖ Không chạy được ffprobe (cài ffmpeg, thêm vào PATH hoặc đặt FFPROBE_PATH).'); process.exit(1); }
  const d = parseFloat(String(r.stdout).trim());
  return Number.isFinite(d) && d > 0 ? d : null;
}
function probeDims(abs) {                      // kích thước ảnh/video (chỉ dùng khi profile có budget)
  const r = spawnSync(ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', abs], { encoding: 'utf8' });
  const m = String(r.stdout || '').trim().match(/^(\d+)x(\d+)/);
  return m ? { w: +m[1], h: +m[2] } : null;
}
const inRange01 = (v) => typeof v === 'number' && v >= 0 && v <= 1;
const isPoint = (p) => Array.isArray(p) && p.length === 2 && inRange01(p[0]) && inRange01(p[1]);

/* ---------- nạp manifest + profile ---------- */
function loadEpisode() {
  const abs = resolve(ROOT, target);
  if (!existsSync(abs)) { console.error(`✖ Không thấy manifest: ${target}`); process.exit(1); }
  return { abs, m: readJSON(abs, 'manifest') };
}

if (cmd === 'catalog') {
  let ch, sv;
  if (/^[\w-]+\/[\w.-]+$/.test(target) && !target.endsWith('.json')) [ch, sv] = target.split('/');
  else { const { m } = loadEpisode(); ch = m.channelId; sv = m.styleVersion; }
  const P = loadProfile(ch, sv);
  if (!P) { console.error(`✖ Không có profile ${ch}/${sv}`); process.exit(1); }
  console.log(`Profile ${ch}/${sv}\n${P.status}\n`);
  console.log('kind cảnh   :', KINDS.join(', '));
  console.log('motion      :', Object.keys(P.motions).join(', '));
  console.log('transition  :', Object.entries(P.transitions).map(([k, v]) => `${k}(${v.type}${v.duration ? ' ' + v.duration + 's' : ''})`).join(', '));
  console.log('sfx         :', ['none', ...Object.keys(P.sfx)].join(', '));
  console.log('music preset:', Object.keys(P.audio.musicPresets || {}).join(', '), '| tracks:', Object.keys(P.audio.tracks || {}).join(', ') || '(chưa có)');
  console.log('nhãn tự động:', Object.entries(P.labels.auto).map(([k, v]) => `${k}→"${v}"`).join(', '));
  process.exit(0);
}

const { abs: manifestAbs, m: M } = loadEpisode();
const manifestRel = posix(relative(ROOT, manifestAbs));

/* ---------- 1. đầu vào chung ---------- */
if (!/^[a-z0-9][a-z0-9-]*$/.test(M.episodeId || '')) err('episodeId phải là chữ thường/số/gạch ngang (dùng làm tên thư mục và tên file)');
const P = loadProfile(M.channelId, M.styleVersion);
if (!P) err(`Không có profile channelId="${M.channelId}" styleVersion="${M.styleVersion}" (documentary/profiles/<channelId>/<styleVersion>.json)`);
const format = M.format ?? (Array.isArray(M.shortsBeats) && M.shortsBeats.length ? 'portrait' : 'landscape');
if (!['landscape', 'portrait'].includes(format)) err(`format "${format}" không hợp lệ (landscape | portrait)`);
abortIfErrors();
// Tập có thể ghi đè từng khoá của profile.budget (khoá dạng object được trộn nông, vd. "budget": {"clipSegments": {"maxSegments": 6}}).
const budgetOverride = M.budget && P.budget ? Object.keys(M.budget) : [];
for (const k of budgetOverride) {
  const v = M.budget[k];
  P.budget[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...(P.budget[k] || {}), ...v } : v;
}
const fps = Number(M.fps || 30);
if (!(fps >= 12 && fps <= 60)) err(`fps không hợp lệ: ${M.fps}`);
if (M.schemaVersion !== 'v1') warn(`schemaVersion="${M.schemaVersion}" (mong đợi "v1")`);
const lang = M.language || 'en-US';
const EP_DIR = dirname(manifestAbs);

/* ---------- 1b. style riêng của tập: ghi đè có chọn lọc lên profile (màu nhấn, look, preset...) để mỗi video có biến tấu riêng ---------- */
const deepMerge = (a, b) => { for (const [k, v] of Object.entries(b || {})) { if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) deepMerge(a[k], v); else a[k] = v; } return a; };
if (M.style) {
  const allowed = ['palette', 'look', 'motions', 'transitions', 'texts', 'callouts', 'kinds', 'labels', 'captions', 'fonts', 'timing', 'sfx'];
  for (const k of Object.keys(M.style)) if (!allowed.includes(k)) err(`style.${k}: không được ghi đè (cho phép: ${allowed.join(', ')})`);
  deepMerge(P, M.style);
}
P.texts = P.texts || {}; P.callouts = P.callouts || {};

/* ---------- 1c. align: mốc từng từ bằng faster-whisper (Python) -> words.json cạnh manifest ---------- */
const WORDS_FILE = resolve(ROOT, M.words || posix(relative(ROOT, join(EP_DIR, 'words.json'))));
function findPython() {
  const cands = process.env.DOC_PYTHON ? [process.env.DOC_PYTHON] : ['py -3.11', 'py -3.12', 'python', 'py', 'python3'];
  for (const c of cands) {
    const [exe, ...pre] = c.split(' ');
    const r = spawnSync(exe, [...pre, '-c', 'import faster_whisper'], { encoding: 'utf8' });
    if (!r.error && r.status === 0) return [exe, pre];
  }
  return null;
}
if (cmd === 'align') {
  abortIfErrors();
  const cache = existsSync(WORDS_FILE) ? readJSON(WORDS_FILE, 'words.json') : {};
  const jobs = [];
  const only = opt.only ? new Set(String(opt.only).split(',')) : null;
  for (const v of M.voice || []) {
    if (only && !only.has(v.id)) continue;
    const f = v.file && resolve(ROOT, v.file);
    if (!f || !existsSync(f)) { console.log(`  · ${v.id}: chưa có file thoại, bỏ qua`); continue; }
    const st = statSync(f), key = `${st.size}:${Math.round(st.mtimeMs)}`;
    if (!opt.force && !only && cache[v.id] && cache[v.id].key === key && cache[v.id].text === (v.text || '')) continue;
    jobs.push({ id: v.id, file: f, text: v.text || '', key });
  }
  if (!jobs.length) { console.log(`✔ words.json đã cập nhật (${Object.keys(cache).length} cue). Dùng --force để căn lại tất cả.`); process.exit(0); }
  const py = findPython();
  if (!py) { console.error('✖ Không tìm thấy Python có faster-whisper. Cài: py -3.11 -m pip install faster-whisper (hoặc đặt DOC_PYTHON="đường dẫn python")'); process.exit(1); }
  const model = String(opt.model || 'small'), wlang = String(lang).split('-')[0].toLowerCase();
  const jf = join(tmpdir(), `doc-align-${process.pid}.json`), of = join(tmpdir(), `doc-align-${process.pid}-out.json`);
  writeFileSync(jf, JSON.stringify(jobs.map(({ id, file, text }) => ({ id, file, text }))));
  console.log(`Căn ${jobs.length} cue bằng faster-whisper "${model}" (${wlang}) – CPU, có thể mất vài phút lần đầu...`);
  const r = spawnSync(py[0], [...py[1], join(ROOT, 'documentary', 'tools', 'align.py'), model, wlang, jf, of], { stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', ...(opt.noprompt ? { DOC_ALIGN_PROMPT: '0' } : {}), ...(opt.vad ? { DOC_ALIGN_VAD: '1' } : {}) } });
  if (r.status !== 0) { console.error('✖ align.py lỗi'); process.exit(1); }
  const got = readJSON(of, 'kết quả align');
  for (const j of jobs) cache[j.id] = { key: j.key, text: j.text, words: got[j.id] || [] };
  try { unlinkSync(jf); unlinkSync(of); } catch { /* tạm */ }
  writeFileSync(WORDS_FILE, JSON.stringify(cache, null, 0).replace(/\},"/g, '},\n"'));
  console.log(`✔ ${posix(relative(ROOT, WORDS_FILE))} (${Object.keys(cache).length} cue). Chạy lại compile để mốc "@từ" dùng thời gian thật.`);
  process.exit(0);
}

/* ---------- 1d. lists: danh sách thoại + tư liệu cho người chuẩn bị (sinh từ manifest, đừng sửa tay) ---------- */
function writeLists() {
  const rel = (p) => posix(relative(ROOT, p));
  const base = (f) => (f || '').split('/').pop();
  const words = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  const vo = M.voice || [];
  let md = `# Danh sách thoại – ${M.title || M.episodeId}\n\n> Sinh tự động bởi \`node documentary/tools/doc.mjs lists ${posix(relative(ROOT, manifestAbs))}\` – sửa lời trong episode.json rồi chạy lại.\n\n`;
  md += `Ngôn ngữ: **${lang}** · ${vo.length} file · ~${Math.round(vo.reduce((n, v) => n + words(v.text), 0) / 2.5 / 60 * 10) / 10} phút lời đọc (ước tính).\n`;
  md += `Đặt file vào \`${vo[0] ? posix(dirname(vo[0].file)) : 'audio/documentary/<tập>'}/\` đúng tên dưới đây (mp3/wav đều được nếu đổi phần đuôi trong episode.json). Mỗi file là một đoạn liền mạch, cắt lặng thừa đầu/cuối, không chèn nhạc.\n`;
  if (M.voiceDirection) md += `\n**Chỉ đạo giọng:** ${M.voiceDirection}\n`;
  md += '\n| File | Lời đọc | Ghi chú đọc |\n|---|---|---|\n';
  for (const v of vo) md += `| \`${base(v.file)}\` | ${String(v.text || '').replace(/\|/g, '\\|').replace(/\n+/g, ' ')} | ${v.direction || ''} |\n`;
  md += `\n## Bản liền (dán vào công cụ TTS theo từng dòng)\n\n`;
  for (const v of vo) md += `${base(v.file)}\n${String(v.text || '').replace(/\n+/g, ' ')}\n\n`;
  writeFileSync(join(EP_DIR, 'voice-list.md'), md);

  const as = Object.entries(M.assets || {});
  const groups = { broll: 'B-roll video (chi tiết tìm/tải: broll-shotlist.md)', official: 'Tư liệu chính thức (tải/chụp từ nguồn gốc)', photo: 'Ảnh tư liệu thật (tìm)', 'ai-image': 'Ảnh tạo bằng AI', 'ai-video': 'Clip tạo bằng AI (3–6 giây)', video: 'Clip tư liệu (tìm)', other: 'Khác' };
  const groupOf = (a) => a.broll ? 'broll' : a.source || (VIDEO_EXT.includes(extname(a.file || '').toLowerCase()) ? 'ai-video' : (a.prompt ? 'ai-image' : (a.search ? 'photo' : 'other')));
  const usedBy = (id) => (M.shots || []).filter((s) => s.asset === id || s.bg === id || Object.values(s.media || {}).includes(id)).map((s) => `${s.id}(${s.cue})`).join(', ');
  let am = `# Danh sách tư liệu – ${M.title || M.episodeId}\n\n> Sinh tự động từ episode.json – sửa ở đó rồi chạy lại \`lists\`.\n\n`;
  am += `${as.length} tư liệu cần chuẩn bị; đồ hoạ động (kind "graphic") do code vẽ, không nằm trong danh sách này.\n`;
  if (M.visualStyle) am += `\n**Phong cách hình chung cho tập:** ${M.visualStyle}\n`;
  am += `\nQuy ước: ảnh ngang 16:9, tối thiểu 1920×1080 (nên 2560+ để còn zoom), không chữ/watermark trên ảnh; clip AI 16:9, 3–6 giây, chuyển động chậm, không cắt cảnh trong clip. Đặt đúng tên file, đúng thư mục. Có file thì đổi "status" thành "ready" (hoặc để công cụ nhắc).\n`;
  for (const [g, title] of Object.entries(groups)) {
    const list = as.filter(([, a]) => groupOf(a) === g);
    if (!list.length) continue;
    am += `\n## ${title} (${list.length})\n`;
    for (const [id, a] of list) {
      am += `\n### ${id} → \`${a.file}\`${a.status === 'ready' ? ' ✅' : ''}\n`;
      if (a.brief) am += `- **Cần gì:** ${a.brief}\n`;
      if (a.search) am += `- **Từ khoá tìm:** ${[].concat(a.search).map((s) => `\`${s}\``).join(' · ')}\n`;
      if (a.where) am += `- **Nguồn gợi ý:** ${[].concat(a.where).join(' · ')}\n`;
      if (a.prompt) am += `- **Prompt ảnh AI:** ${a.prompt}\n`;
      if (a.motionPrompt) am += `- **Prompt chuyển động (image→video):** ${a.motionPrompt}\n`;
      if (a.focalPoint) am += `- **Chủ thể nên nằm quanh:** x=${a.focalPoint[0]}, y=${a.focalPoint[1]} (tỉ lệ khung)\n`;
      if (a.credit || a.license) am += `- **Nguồn/giấy phép cần ghi:** ${a.credit || a.license}\n`;
      if (a.note) am += `- **Lưu ý:** ${a.note}\n`;
      const u = usedBy(id); if (u) am += `- **Dùng ở shot:** ${u}\n`;
    }
  }
  // Nhạc nền + gợi ý âm thanh (tuỳ chọn): music.brief/search/where/prompt, soundIdeas[{name, file, brief, search}]
  const mu = M.music || {}, code = (xs) => [].concat(xs).map((s) => `\`${s}\``).join(' · ');
  if (mu.brief || (M.soundIdeas || []).length) {
    am += `\n## Nhạc nền & âm thanh\n`;
    if (mu.brief) {
      am += `\n### Nhạc nền → \`${mu.file || mu.target || 'audio/documentary/<tập>/music-bed.mp3'}\`${mu.status === 'ready' ? ' ✅' : ''}\n- **Cần gì:** ${mu.brief}\n`;
      if (mu.search) am += `- **Từ khoá tìm:** ${code(mu.search)}\n`;
      if (mu.where) am += `- **Nguồn gợi ý:** ${[].concat(mu.where).join(' · ')}\n`;
      if (mu.prompt) am += `- **Prompt nhạc AI:** ${mu.prompt}\n`;
    }
    for (const x of M.soundIdeas || []) {
      am += `\n### ${x.name}${x.file ? ` → \`${x.file}\`` : ''}\n- **Cần gì:** ${x.brief || ''}\n`;
      if (x.search) am += `- **Từ khoá tìm:** ${code(x.search)}\n`;
    }
  }
  writeFileSync(join(EP_DIR, 'assets.md'), am);
  console.log(`✔ ${rel(join(EP_DIR, 'voice-list.md'))} (${vo.length} file thoại)\n✔ ${rel(join(EP_DIR, 'assets.md'))} (${as.length} tư liệu)`);
  const nb = writeBrollShotlist();
  if (nb) console.log(`✔ ${rel(join(EP_DIR, 'broll-shotlist.md'))} (${nb} clip B-roll)`);
}

// broll-shotlist.md: mỗi asset có khối "broll" = một clip người dùng tự tìm trên Pexels và lưu đúng tên file.
// Chạy sau khi tính xong timeline (cần độ dài shot và đoạn lời của shot).
function shotWords(c, rg) {                    // đoạn lời mà shot phủ: theo words.json nếu có, không thì theo tỉ lệ ký tự
  const W = WORDS[c.id];
  if (W && W.words && W.words.length && c.hasFile && W.text === c.text) {
    const a = rg[0] * c.dur, b = rg[1] * c.dur;
    return W.words.filter((w) => w.s >= a - 0.05 && w.s < b - 0.05).map((w) => w.w).join(' ').trim();
  }
  const ws = String(c.text).split(/\s+/).filter(Boolean), n = ws.length;
  return ws.slice(Math.round(rg[0] * n), Math.round(rg[1] * n)).join(' ');
}
function writeBrollShotlist() {
  const list = Object.entries(M.assets || {}).filter(([, a]) => a.broll);
  const f = join(EP_DIR, 'broll-shotlist.md');
  if (!list.length) return 0;
  const B = (P.budget && P.budget.minVideo) || [1920, 1080];
  let md = `# B-roll shotlist – ${M.title || M.episodeId}\n\n> Sinh tự động bởi \`node documentary/tools/doc.mjs lists ${manifestRel}\` – sửa trong episode.json (khối \`broll\` của asset) rồi chạy lại.\n\n`;
  md += `${list.length} clip. Tìm trên [Pexels Videos](https://www.pexels.com/videos/) bằng từ khoá tiếng Anh dưới đây, tải bản **≥ ${B[0]}×${B[1]} ngang** (chọn HD/4K), lưu **đúng tên file**.\n`;
  md += `Yêu cầu chung: không chữ/logo/watermark cháy trong hình; không cắt cảnh trong clip; máy quay ổn định hoặc chuyển động chậm; đúng địa điểm nếu ghi rõ.\n`;
  md += P.budget?.clipSegments
    ? `Một clip có thể chia đoạn cho nhiều shot (các đoạn không chồng nhau, không đứng liền nhau) – thời lượng tối thiểu tính tới hết đoạn xa nhất + 1 giây đệm.\n`
      + `Asset có \`broll.pixabay\` do AI đã chọn: \`node documentary/tools/pixabay.mjs fetch ${manifestRel}\` tự tải; chỉ cần tự tìm những clip chưa có id.\n\n`
    : `Mỗi clip chỉ dùng cho một shot (không dùng lại). Clip có thể dài hơn – thời lượng tối thiểu tính theo shot + 1 giây đệm.\n\n`;
  md += `Tải xong: \`node documentary/tools/broll.mjs ingest ${manifestRel}\` (kiểm độ phân giải, chuẩn hoá H.264, báo clip còn thiếu).\n`;
  md += `Nên ghi link trang Pexels vào \`images/documentary/${M.episodeId}/broll/sources.txt\`, mỗi dòng \`<tên file đã tải> <link>\` – ingest ghi link vào broll-report.md để làm sổ nguồn.\n`;
  const ready = list.filter(([id]) => assets[id]?.exists).length;
  md += `\n**Đã có ${ready}/${list.length}.**\n`;
  for (const [id, a] of list) {
    const b = a.broll, uses = out.filter((s) => s.asset === id || s.bg === id);
    const st = uses.length ? shots.find((S) => S.raw.id === uses[0].id) : null;
    const minS = Math.ceil(Math.max(0, ...uses.map((s) => (s.clipFrom || 0) + (s.end - s.start) * (s.rate || 1))) + 1);   // đoạn xa nhất cần tới (clip chia đoạn)
    md += `\n### ${uses.map((s) => s.id).join(', ') || '(chưa shot nào dùng)'} → \`${a.file}\` · ≥ ${minS} s${assets[id]?.exists ? ' ✅' : ''}\n`;
    if (st) md += `- **Lời (DE):** „${shotWords(st.cue, st.range)}“\n`;
    md += `- **Tìm trên Pexels:** ${[].concat(b.query || []).map((q) => `\`${q}\``).join(' · ')}\n`;
    if (b.pixabay) md += `- **Pixabay (AI đã chọn – \`pixabay.mjs fetch\` tự tải):** [${b.pixabay}](https://pixabay.com/videos/id-${b.pixabay}/)${b.match ? ` – ${b.match}` : ''}\n`;
    if (b.mustShow) md += `- **Phải thấy:** ${b.mustShow}\n`;
    if (b.avoid) md += `- **Tránh:** ${b.avoid}\n`;
    if (b.note) md += `- **Ghi chú:** ${b.note}\n`;
  }
  writeFileSync(f, md);
  return list.length;
}

/* ---------- 1e. mốc thời gian theo từ (words.json) ---------- */
const WORDS = existsSync(WORDS_FILE) ? readJSON(WORDS_FILE, 'words.json') : {};
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ]+/g, ' ').trim();
const estimatedAnchors = new Set();

/* ---------- 2. asset ---------- */
const assets = {};
const assetUse = new Set();
for (const [id, a] of Object.entries(M.assets || {})) {
  const f = resolveFile(a.file, `asset "${id}"`);
  if (!f) continue;
  const status = a.status || 'planned';
  if (!STATUSES.includes(status)) err(`asset "${id}": status "${status}" không hợp lệ (${STATUSES.join('/')})`);
  if (a.focalPoint != null && !isPoint(a.focalPoint)) err(`asset "${id}": focalPoint phải là [x,y] trong 0..1`);
  if (f.exists && status !== 'ready' && !a.broll) warn(`asset "${id}": file ĐÃ có nhưng status="${status}" → cập nhật thành "ready"`);   // B-roll: trạng thái = có file hay không (broll.mjs ingest)
  const video = VIDEO_EXT.includes(extname(f.rel).toLowerCase());
  assets[id] = { id, file: f.rel, url: '../' + f.rel, exists: f.exists, status, kind: a.kind || (video ? 'ai-video' : 'illustration'), focalPoint: a.focalPoint || [0.5, 0.5], credit: a.credit ?? null, video, vdur: video && f.exists ? measure(f.abs) : null };
}

/* ---------- 3. sources ---------- */
const sources = M.sources || {};
for (const [id, s] of Object.entries(sources)) if (!s || !s.title) err(`source "${id}": thiếu title`);
const sourceLine = (ids) => (ids || []).map((id) => { const s = sources[id]; return s ? (s.locator ? `${s.title}, ${s.locator}` : s.title) : null; }).filter(Boolean).join(' · ');

/* ---------- 4. voice → cue ---------- */
const voice = Array.isArray(M.voice) ? M.voice : [];
if (!voice.length) err('voice rỗng: cần ít nhất một cue');
const cues = [], cueById = {};
for (const v of voice) {
  if (!v.id || cueById[v.id]) { err(`voice: id thiếu hoặc trùng ("${v.id}")`); continue; }
  const f = resolveFile(v.file, `voice "${v.id}"`);
  if (!f) continue;
  const status = v.status || 'planned';
  if (!STATUSES.includes(status)) err(`voice "${v.id}": status "${status}" không hợp lệ`);
  if (f.exists && status !== 'ready') warn(`voice "${v.id}": file ĐÃ có nhưng status="${status}" → cập nhật thành "ready"`);
  let dur = null, estimated = false;
  if (f.exists) {
    dur = measure(f.abs);
    if (dur == null) err(`voice "${v.id}": không đọc được thời lượng (${f.rel}) – file hỏng?`);
  } else {
    needFinal(`voice "${v.id}": thiếu file ${f.rel} (status="${status}")`, ` → dùng thời lượng ước tính`);
    const words = String(v.text || '').trim().split(/\s+/).filter(Boolean).length;
    dur = Number(v.estimatedSeconds) > 0 ? Number(v.estimatedSeconds) : Math.max(2, words / 2.6);
    estimated = true;
  }
  if (dur == null) continue;
  const gap = v.gapAfter != null ? Number(v.gapAfter) : P.timing.defaultGapAfter;
  if (!(gap >= 0)) err(`voice "${v.id}": gapAfter không hợp lệ`);
  const cue = { id: v.id, text: v.text || '', file: f.rel, hasFile: f.exists, estimated, dur: r3(dur), gap: r3(gap), volume: v.volume ?? 1, start: 0, end: 0 };
  cues.push(cue); cueById[v.id] = cue;
}
abortIfErrors();
{ let t = P.timing.leadIn; for (const c of cues) { c.start = r3(t); c.end = r3(t + c.dur); t = c.end + c.gap; } }
const lastCue = cues[cues.length - 1];
const total = r3(lastCue.end + lastCue.gap + P.timing.outro);

/* ---------- 4b. đổi mốc ("@từ", "%0.4", "s+1.5", số 0..1) thành giây tuyệt đối ---------- */
function anchorTime(c, spec, what, shotStart = null) {
  if (typeof spec === 'number') { if (!inRange01(spec)) { err(`${what}: số ${spec} phải trong 0..1 (phần trăm VO của cue)`); return null; } return r3(c.start + spec * c.dur); }
  if (typeof spec !== 'string') { err(`${what}: mốc phải là số 0..1 hoặc chuỗi "@từ" / "%0.4" / "s+1.5"`); return null; }
  let m = spec.match(/^%(\d*\.?\d+)$/);
  if (m) return r3(c.start + Math.min(1, +m[1]) * c.dur);
  m = spec.match(/^s([+-]\d*\.?\d+)$/);
  if (m) { if (shotStart == null) { err(`${what}: "s+…" không dùng được cho range`); return null; } return r3(shotStart + Number(m[1])); }
  m = spec.match(/^@(.+?)(?:#(\d+))?(>)?([+-]\d*\.?\d+)?$/);
  if (!m) { err(`${what}: mốc "${spec}" không hợp lệ (vd "@presión", "@dos mil#2", "@presión>+0.2")`); return null; }
  const phrase = norm(m[1]).split(' ').filter(Boolean), occ = Number(m[2] || 1), atEnd = !!m[3], off = Number(m[4] || 0);
  const W = WORDS[c.id] && WORDS[c.id].words;
  if (W && W.length && c.hasFile && WORDS[c.id].text === c.text) {
    const flat = [];
    W.forEach((w, i) => norm(w.w).split(' ').filter(Boolean).forEach((t) => flat.push({ t, i })));
    let found = 0;
    for (let k = 0; k + phrase.length <= flat.length; k++) {
      if (phrase.every((p, j) => flat[k + j].t === p) && ++found === occ) {
        const w0 = W[flat[k].i], w1 = W[flat[k + phrase.length - 1].i];
        return r3(c.start + (atEnd ? w1.e : w0.s) + off);
      }
    }
  }
  // không có words.json (hoặc whisper nghe khác chữ, vd số viết bằng chữ) → ước lượng theo vị trí ký tự trong lời đọc
  const txt = ' ' + norm(c.text) + ' ', ph = ' ' + phrase.join(' ') + ' ';
  let idx = -1, from = 0;
  for (let n = 0; n < occ; n++) { idx = txt.indexOf(ph, from); if (idx < 0) break; from = idx + 1; }
  if (idx < 0) { err(`${what}: không thấy "${m[1]}"${occ > 1 ? ` (lần ${occ})` : ''} trong lời cue ${c.id}`); return null; }
  estimatedAnchors.add(`${c.id} "${m[1]}"`);
  const frac = (atEnd ? idx + ph.length - 2 : idx) / Math.max(1, txt.length - 2);
  return r3(c.start + frac * c.dur + off);
}
// đi sâu vào params của graphic: mọi chuỗi bắt đầu bằng "@", "%" hoặc "s+" thành giây tuyệt đối
const isTimeSpec = (v) => typeof v === 'string' && /^(@.+|%\d*\.?\d+|s[+-]\d*\.?\d+)$/.test(v);
function resolveDeep(v, c, what, shotStart) {
  if (isTimeSpec(v)) return anchorTime(c, v, what, shotStart);
  if (Array.isArray(v)) return v.map((x, i) => resolveDeep(x, c, `${what}[${i}]`, shotStart));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveDeep(x, c, `${what}.${k}`, shotStart)]));
  return v;
}

/* ---------- 5. shots ---------- */
const shotsIn = Array.isArray(M.shots) ? M.shots : [];
if (!shotsIn.length) err('shots rỗng');
const shotIds = new Set();
const byCue = new Map(cues.map((c) => [c.id, []]));
let lastCueIdx = -1;
for (const s of shotsIn) {
  if (!s.id || shotIds.has(s.id)) { err(`shot: id thiếu hoặc trùng ("${s.id}")`); continue; }
  shotIds.add(s.id);
  const ci = cues.findIndex((c) => c.id === s.cue);
  if (ci < 0) { err(`shot "${s.id}": cue "${s.cue}" không có trong voice`); continue; }
  if (ci < lastCueIdx) err(`shot "${s.id}": thứ tự shots phải theo thứ tự voice (cue "${s.cue}" xuất hiện sau cue muộn hơn)`);
  lastCueIdx = Math.max(lastCueIdx, ci);
  byCue.get(s.cue).push(s);
}
abortIfErrors();

const motionOf = (id, shotId) => { const m = P.motions[id ?? 'hold']; if (!m) err(`shot "${shotId}": motion "${id}" không có trong profile (${Object.keys(P.motions).join(', ')})`); return m; };
const shots = [];
for (const c of cues) {
  const list = byCue.get(c.id);
  if (!list.length) { err(`cue "${c.id}" chưa có shot nào`); continue; }
  const hasGapShot = list.some((s) => Array.isArray(s.range) && s.range[0] >= 1 - EPS);
  let expect = 0;
  list.forEach((s, k) => {
    let rg = s.range ?? [0, 1];
    if (Array.isArray(rg) && rg.some((x) => typeof x === 'string')) {
      rg = rg.map((x, j) => { if (typeof x !== 'string') return x; const t = anchorTime(c, x, `shot "${s.id}" range[${j}]`); return t == null ? 0 : Math.min(1, Math.max(0, r3((t - c.start) / c.dur))); });
    }
    if (!Array.isArray(rg) || rg.length !== 2 || !(rg[0] >= -EPS && rg[1] <= 1 + EPS && rg[0] <= rg[1])) { err(`shot "${s.id}": range phải là [a,b] với 0 ≤ a ≤ b ≤ 1`); return; }
    const isGap = rg[0] >= 1 - EPS;
    if (Math.abs(rg[0] - expect) > 1e-4) err(`shot "${s.id}" (cue "${c.id}"): range bắt đầu ${rg[0]} nhưng shot trước kết thúc ở ${expect} (các shot của một cue phải liền nhau từ 0 tới 1)`);
    if (!isGap && rg[1] - rg[0] < EPS) err(`shot "${s.id}": range rỗng`);
    expect = rg[1];
    if (isGap && k !== list.length - 1) err(`shot "${s.id}": shot khoảng nghỉ [1,1] phải là shot cuối của cue`);
    if (k === list.length - 1 && Math.abs(rg[1] - 1) > 1e-4) err(`cue "${c.id}": shot cuối "${s.id}" kết thúc ở ${rg[1]}, phải là 1`);

    const isLastCue = c === lastCue;
    const tail = c.gap + (isLastCue ? P.timing.outro : 0);
    const t0 = shots.length === 0 ? 0 : c.start + rg[0] * c.dur;
    const holdsGap = Math.abs(rg[1] - 1) < 1e-4 && (isGap || !hasGapShot);
    const t1 = c.start + rg[1] * c.dur + (holdsGap ? tail : 0);
    shots.push({ raw: s, cue: c, range: rg, start: r3(t0), end: r3(t1) });
  });
}
abortIfErrors();

/* ---------- 6. giải quyết từng shot ---------- */
const flagsAny = { assetMissing: 0, voEstimated: 0 };
const out = [];
const graphicScripts = new Set();
const graphicEntries = new Set();
shots.forEach((S, i) => {
  const s = S.raw, c = S.cue, dur = S.end - S.start;
  if (!KINDS.includes(s.kind)) { err(`shot "${s.id}": kind "${s.kind}" không có (${KINDS.join(', ')})`); return; }
  if (dur < 0.8 && !(S.range[0] >= 1 - EPS)) warn(`shot "${s.id}": chỉ dài ${dur.toFixed(2)}s (< 0.8s) – cắt nhanh quá?`);
  const motion = motionOf(s.motion, s.id);
  const trId = s.transition ?? 'cut';
  const trDef = P.transitions[trId];
  if (!trDef) err(`shot "${s.id}": transition "${trId}" không có trong profile (${Object.keys(P.transitions).join(', ')})`);
  else if (!TRANSITION_TYPES.includes(trDef.type)) err(`profile: transition "${trId}" có type "${trDef.type}" không được player hỗ trợ`);
  const sfxId = s.sfx ?? 'none';
  if (sfxId !== 'none' && !P.sfx[sfxId]) err(`shot "${s.id}": sfx "${sfxId}" không có trong profile (${Object.keys(P.sfx).join(', ')})`);
  for (const sid of s.sourceIds || []) if (!sources[sid]) err(`shot "${s.id}": sourceId "${sid}" không có trong sources`);
  if (s.focalPoint != null && !isPoint(s.focalPoint)) err(`shot "${s.id}": focalPoint phải là [x,y] trong 0..1`);

  // asset
  const needsAsset = ['still', 'document', 'map', 'clip'].includes(s.kind);
  let asset = null;
  if (s.asset != null) {
    asset = assets[s.asset];
    if (!asset) err(`shot "${s.id}": asset "${s.asset}" không có trong assets`);
    else {
      assetUse.add(s.asset);
      if (!asset.exists) {
        needFinal(`shot "${s.id}": asset "${s.asset}" thiếu file ${asset.file} (status="${asset.status}")`, ` → placeholder`);
        flagsAny.assetMissing++;
      }
    }
  } else if (needsAsset) err(`shot "${s.id}": kind "${s.kind}" cần asset`);

  // nhãn / nguồn
  let label = null;
  if (s.label === false) label = null;
  else if (typeof s.label === 'string') label = s.label;
  else if (asset) label = P.labels.auto[asset.kind] ?? null;
  const srcParts = [];
  const sl = sourceLine(s.sourceIds); if (sl) srcParts.push(sl);
  if (s.showCredit && asset?.credit) srcParts.push(asset.credit);
  else if (s.showCredit && asset && !asset.credit) warn(`shot "${s.id}": showCredit=true nhưng asset "${s.asset}" không có credit`);
  const source = srcParts.length ? srcParts.join(' — ') : null;

  const sh = {
    id: s.id, cue: c.id, kind: s.kind, start: S.start, end: S.end,
    asset: asset ? asset.id : null,
    motionId: s.motion ?? 'hold', motion,
    transition: trDef ? { id: trId, ...trDef } : { id: 'cut', type: 'cut' },
    sfx: sfxId, label, source,
    focalPoint: s.focalPoint || (asset ? asset.focalPoint : [0.5, 0.5]),
    flags: [],
  };
  if (s.chapterMark != null) sh.chapterMark = String(s.chapterMark);   // mốc chương YouTube → timestamps.txt khi compile --final
  if (asset && !asset.exists) sh.flags.push('asset-missing');
  if (c.estimated) { sh.flags.push('vo-estimated'); flagsAny.voEstimated++; }

  // mốc tuyệt đối từ phần trăm VO của cue: `at` ∈ [0,1] tính trong file VO của cue
  const atToT = (at) => r3(c.start + at * c.dur);
  const clampIn = (t, what) => { if (t < S.start - 1e-3 || t > S.end + 1e-3) { warn(`shot "${s.id}": ${what} nằm ngoài shot (${t.toFixed(2)}s ∉ [${S.start}, ${S.end}]) → kẹp vào shot`); return r3(Math.min(Math.max(t, S.start), S.end)); } return t; };

  if (s.kind === 'document') {
    if (s.region != null) {
      const g = s.region;
      if (!(Array.isArray(g) && g.length === 4 && g.every(inRange01) && g[2] > 0 && g[3] > 0 && g[0] + g[2] <= 1 + EPS && g[1] + g[3] <= 1 + EPS)) err(`shot "${s.id}": region phải là [x,y,w,h] tương đối trong ảnh (0..1, không vượt mép)`);
      else { sh.region = g; sh.highlight = s.highlight !== false; sh.highlightStyle = s.highlight === 'scan' ? 'scan' : 'box'; }
    }
  }
  if (s.kind === 'chapter') {
    if (!s.title) err(`shot "${s.id}": chapter cần title`);
    sh.title = s.title || ''; sh.kicker = s.kicker || null; sh.subtitle = s.subtitle || null;
  }
  if (s.kind === 'timeline') {
    const items = s.items;
    if (!Array.isArray(items) || !items.length) err(`shot "${s.id}": timeline cần items`);
    else {
      if (items.length > P.kinds.timeline.maxItems) err(`shot "${s.id}": timeline tối đa ${P.kinds.timeline.maxItems} mốc/shot (đang ${items.length}) – tách thành nhiều shot`);
      const span = Math.min(S.end, c.end) - S.start;
      sh.items = items.map((it, k) => {
        if (!it.label && !it.date) err(`shot "${s.id}": items[${k}] cần date hoặc label`);
        if (it.at != null && typeof it.at !== 'string' && !inRange01(it.at)) err(`shot "${s.id}": items[${k}].at phải trong 0..1 hoặc "@từ"`);
        const t = it.at != null ? clampIn(typeof it.at === 'string' ? (anchorTime(c, it.at, `shot "${s.id}" items[${k}].at`, S.start) ?? S.start) : atToT(it.at), `items[${k}]`) : r3(S.start + ((k + 0.3) / items.length) * span);
        return { date: it.date ?? null, label: it.label ?? null, text: it.text ?? null, t };
      });
      for (let k = 1; k < sh.items.length; k++) if (sh.items[k].t < sh.items[k - 1].t) warn(`shot "${s.id}": items không theo thứ tự thời gian reveal`);
    }
  }
  if (s.markers != null || s.route != null) {
    if (!['still', 'map'].includes(s.kind)) err(`shot "${s.id}": markers/route chỉ dùng cho kind still/map`);
    else {
      if (s.kind === 'map' && !s.markers && !s.route) warn(`shot "${s.id}": map không có markers/route nào`);
      sh.markers = (s.markers || []).map((mk, k) => {
        if (!inRange01(mk.x) || !inRange01(mk.y)) err(`shot "${s.id}": markers[${k}] cần x,y trong 0..1 (tọa độ tương đối trong ảnh)`);
        const t = mk.at != null ? clampIn(atToT(mk.at), `markers[${k}]`) : S.start;
        return { x: mk.x, y: mk.y, label: mk.label ?? null, t };
      });
      if (s.route) {
        const rt = s.route;
        if (!(Array.isArray(rt.points) && rt.points.length >= 2 && rt.points.every(isPoint))) err(`shot "${s.id}": route.points cần ≥ 2 điểm [x,y] trong 0..1`);
        const at = rt.at ?? [0, 1];
        if (!(Array.isArray(at) && at.length === 2 && inRange01(at[0]) && inRange01(at[1]) && at[0] < at[1])) err(`shot "${s.id}": route.at phải là [a,b] với 0 ≤ a < b ≤ 1`);
        else sh.route = { points: rt.points, t0: clampIn(atToT(at[0]), 'route.at[0]'), t1: clampIn(atToT(at[1]), 'route.at[1]') };
      }
    }
  }
  const T = (spec, what, dflt) => (spec == null ? dflt : clampIn(anchorTime(c, spec, `shot "${s.id}" ${what}`, S.start) ?? dflt, what));

  // clip: video AI/tư liệu, seek theo khung (không play) – giữ khung cuối nếu clip ngắn hơn shot (trừ khi loop)
  if (s.kind === 'clip' && asset) {
    if (!asset.video) err(`shot "${s.id}": kind clip cần asset video (${VIDEO_EXT.join(', ')}), "${s.asset}" là ${asset.file}`);
    sh.clipFrom = Number(s.clipFrom || 0); sh.rate = Number(s.rate || 1); sh.loop = !!s.loop;
    if (asset.vdur && !sh.loop && sh.clipFrom + dur * sh.rate > asset.vdur + 0.05) warn(`shot "${s.id}": clip ${asset.vdur.toFixed(1)}s ngắn hơn shot (${(dur * sh.rate).toFixed(1)}s cần) → giữ khung cuối ${(sh.clipFrom + dur * sh.rate - asset.vdur).toFixed(1)}s (đặt "rate" < 1, "loop": true, hoặc chia shot)`);
    sh.vdur = asset.vdur;
  }
  // graphic: đồ hoạ động vẽ bằng code – module ở <thư mục tập>/graphics/<tên>.js hoặc documentary/graphics/<tên>.js
  if (s.kind === 'graphic') {
    const name = String(s.graphic || '');
    if (!/^[\w-]+$/.test(name)) err(`shot "${s.id}": graphic cần tên module (chữ/số/gạch ngang)`);
    else {
      // tìm module: thư mục tập → thư viện của kênh (documentary/profiles/<kênh>/graphics) → thư viện chung
      const dirs = [join(EP_DIR, 'graphics'), join(ROOT, 'documentary', 'profiles', String(M.channelId), 'graphics'), join(ROOT, 'documentary', 'graphics')];
      const cand = dirs.flatMap(dir => ['.js', '.mjs'].map(ext => join(dir, name + ext))).find(existsSync);
      if (!cand) err(`shot "${s.id}": không thấy module đồ hoạ "${name}" (.js hoặc .mjs)`);
      else {
        if (extname(cand) === '.mjs') graphicEntries.add(cand);
        else graphicScripts.add('../' + posix(relative(ROOT, cand)));
        sh.graphic = name;
      }
      sh.params = resolveDeep(s.params || {}, c, `shot "${s.id}" params`, S.start);
    }
    const bigStat = sh.graphic === 'wk-big-stat';
    const requiresBackground = bigStat || Boolean(s.bgBlur);
    if (requiresBackground && s.bg == null) err(`shot "${s.id}": "${sh.graphic}" cần "bg" là B-roll hoặc ảnh độ phân giải cao`);
    if (s.bgBlur != null && (!Number.isFinite(s.bgBlur) || s.bgBlur < 0 || s.bgBlur > 12)) err(`shot "${s.id}": bgBlur phải từ 0 đến 12 px`);
    if (s.bg != null) {
      const b = assets[s.bg];
      if (!b) err(`shot "${s.id}": bg "${s.bg}" không có trong assets`);
      else {
        assetUse.add(s.bg); sh.bg = s.bg; sh.bgDim = bigStat ? 0 : (s.bgDim ?? 0.55);
        if (s.bgBlur) sh.bgBlur = s.bgBlur;
        if (!b.exists) {
          const message = `shot "${s.id}": nền "${s.bg}" thiếu file ${b.file}`;
          if (requiresBackground) err(message);
          else needFinal(message, ' → bỏ nền');
        }
        if (bigStat && !b.video && !s.motion) {
          sh.motionId = 'slow-push';
          sh.motion = motionOf(sh.motionId, s.id);
        }
        if (b.video) {   // nền video (B-roll dưới overlay): seek theo khung như kind "clip"
          sh.clipFrom = Number(s.clipFrom || 0); sh.rate = Number(s.rate || 1); sh.loop = !!s.loop; sh.vdur = b.vdur;
          if (b.vdur && !sh.loop && sh.clipFrom + dur * sh.rate > b.vdur + 0.05) warn(`shot "${s.id}": nền video ${b.vdur.toFixed(1)}s ngắn hơn shot (${(dur * sh.rate).toFixed(1)}s cần) → giữ khung cuối (đặt "rate" < 1, "loop": true, hoặc clip dài hơn)`);
        }
      }
    }
    // media: ảnh/clip phụ cho module (vd. wk-photo-card) – {"photo": "<assetId>"} → module đọc bằng A.media(shot, "photo")
    if (s.media != null) {
      if (typeof s.media !== 'object' || Array.isArray(s.media)) err(`shot "${s.id}": media phải là {"tên": "<assetId>"}`);
      else sh.media = Object.fromEntries(Object.entries(s.media).map(([k, id]) => {
        const a = assets[id];
        if (!a) { err(`shot "${s.id}": media.${k} "${id}" không có trong assets`); return [k, null]; }
        assetUse.add(id);
        if (!a.exists) { needFinal(`shot "${s.id}": media.${k} "${id}" thiếu file ${a.file}`, ' → placeholder'); flagsAny.assetMissing++; if (!sh.flags.includes('asset-missing')) sh.flags.push('asset-missing'); }
        return [k, { id, url: a.url, file: a.file, exists: a.exists, video: a.video, credit: a.credit }];
      }));
    }
  }
  // chữ nhấn trên khung (tiêu đề, pill, stamp...) – xuất hiện đúng lúc giọng đọc tới
  if (s.texts != null) {
    if (!Array.isArray(s.texts)) err(`shot "${s.id}": texts phải là mảng`);
    else sh.texts = s.texts.map((x, k) => {
      const style = x.style || 'pill';
      if (!TEXT_STYLES.includes(style)) err(`shot "${s.id}": texts[${k}].style "${style}" không có (${TEXT_STYLES.join(', ')})`);
      if (!x.text) err(`shot "${s.id}": texts[${k}] thiếu text`);
      const t0 = T(x.at, `texts[${k}].at`, S.start), t1 = x.until != null ? T(x.until, `texts[${k}].until`, S.end) : null;
      return { text: String(x.text || ''), sub: x.sub ?? null, style, pos: x.pos ?? null, align: x.align ?? null, color: x.color ?? null, t0, t1, anim: x.anim || null };
    });
  }
  // chú thích (vòng tròn, mũi tên, khung, nhãn) – toạ độ trong ẢNH với still/map/clip (bám camera), trong KHUNG với loại khác
  if (s.callouts != null) {
    if (!Array.isArray(s.callouts)) err(`shot "${s.id}": callouts phải là mảng`);
    else sh.callouts = s.callouts.map((x, k) => {
      const type = x.type || 'circle';
      if (!CALLOUT_TYPES.includes(type)) err(`shot "${s.id}": callouts[${k}].type "${type}" không có (${CALLOUT_TYPES.join(', ')})`);
      if (!inRange01(x.x) || !inRange01(x.y)) err(`shot "${s.id}": callouts[${k}] cần x,y trong 0..1`);
      if (x.to != null && !isPoint(x.to)) err(`shot "${s.id}": callouts[${k}].to phải là [x,y] trong 0..1`);
      const t0 = T(x.at, `callouts[${k}].at`, S.start), t1 = x.until != null ? T(x.until, `callouts[${k}].until`, S.end) : null;
      return { type, x: x.x, y: x.y, w: x.w ?? null, h: x.h ?? null, r: x.r ?? null, to: x.to ?? null, text: x.text ?? null, color: x.color || 'accent', t0, t1,
        space: x.space || (['still', 'map', 'clip'].includes(s.kind) ? 'image' : 'frame') };
    });
  }
  if (s.camera != null) {   // camera nhảy theo mốc trong shot: [{at, zoom, focal:[x,y], ease}] (cho still/clip): đẩy vào đúng lúc nói tới chi tiết
    if (!['still', 'map', 'clip'].includes(s.kind)) err(`shot "${s.id}": camera chỉ dùng cho still/map/clip`);
    else sh.camera = s.camera.map((k, i) => ({ t: T(k.at, `camera[${i}].at`, S.start), zoom: k.zoom ?? 1, focal: k.focal || sh.focalPoint, dur: k.dur ?? 0.9, ease: k.ease || 'inOut' }));
  }
  if (s.shake != null) sh.shake = resolveDeep(s.shake, c, `shot "${s.id}" shake`, S.start);   // [{at, amp, dur}]
  if (s.flashAt != null) sh.flashAt = [].concat(s.flashAt).map((x, i) => T(x, `flashAt[${i}]`, S.start));
  if (s.sfxCues != null) sh.sfxCues = s.sfxCues.map((x, i) => {   // SFX phụ trong shot, đúng lúc nói tới: [{id, at, gain}]
    if (!P.sfx[x.id]) err(`shot "${s.id}": sfxCues[${i}].id "${x.id}" không có trong profile (${Object.keys(P.sfx).join(', ')})`);
    return { id: x.id, t: T(x.at, `sfxCues[${i}].at`, S.start), g: x.gain ?? 1 };
  });
  out.push(sh);
});
abortIfErrors();

// chuyển cảnh: kẹp thời lượng để không trùm quá nửa shot nào
out.forEach((sh, i) => {
  if (i === 0) { if (sh.transition.type !== 'cut') warn(`shot "${sh.id}": shot đầu luôn vào từ đen (fade-in theo profile); transition bị bỏ qua`); sh.transition = { id: 'cut', type: 'cut' }; return; }
  if (sh.transition.type === 'cut') return;
  const want = sh.transition.duration ?? 0.8;
  const cap = Math.min((sh.end - sh.start) / 2, (out[i - 1].end - out[i - 1].start) / 2);
  sh.transition.duration = r3(Math.min(want, cap));
  if (sh.transition.duration < want - 1e-3) warn(`shot "${sh.id}": transition ${sh.transition.id} rút từ ${want}s xuống ${sh.transition.duration}s (shot quá ngắn)`);
});

/* ---------- 7. SFX ---------- */
const sfxEvents = [];
{
  const minGap = P.audio.sfxMinGap ?? 0;
  let lastT = -1e9;
  const evs = [];
  for (const sh of out) {
    const raw = shotsIn.find((x) => x.id === sh.id);
    if (sh.sfx !== 'none') evs.push({ t: r3(sh.start + (raw.sfxOffset || 0)), id: sh.sfx, g: raw.sfxGain ?? 1, sh: sh.id });
    for (const e of sh.sfxCues || []) if (e.t != null && P.sfx[e.id]) evs.push({ ...e, sh: sh.id });
  }
  evs.sort((a, b) => a.t - b.t);
  for (const e of evs) {
    if (e.t - lastT < minGap) { warn(`sfx "${e.id}" ở shot "${e.sh}" (${e.t}s) bị bỏ: cách accent trước ${(e.t - lastT).toFixed(2)}s < sfxMinGap ${minGap}s`); continue; }
    sfxEvents.push({ t: e.t, id: e.id, g: e.g }); lastT = e.t;
  }
}

/* ---------- 8. phụ đề ---------- */
const capCfg = M.captions || { mode: 'none' };
let captions = [], captionNote = 'none';
function splitChunks(text, maxChars) {
  const sents = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+/).filter(Boolean);
  const out = [];
  for (const s of sents) {
    if (s.length <= maxChars) { out.push(s); continue; }
    let cur = '';
    for (const part of s.split(/(?<=[,;:])\s+/)) {
      if (cur && (cur + ' ' + part).length > maxChars) { out.push(cur); cur = part; } else cur = cur ? cur + ' ' + part : part;
    }
    if (cur) out.push(cur);
  }
  return out;
}
const tcToSec = (s) => { const m = s.trim().replace(',', '.').match(/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/); return m ? (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + parseFloat(m[3]) : NaN; };
if (capCfg.mode === 'cue') {
  captionNote = 'theo câu, thời gian CHIA TỈ LỆ theo số ký tự trong mỗi cue (ước lượng, KHÔNG phải đồng bộ từng từ)';
  for (const c of cues) {
    const chunks = splitChunks(c.text, P.captions.maxChars);
    const sum = chunks.reduce((n, x) => n + x.length, 0) || 1;
    let acc = 0;
    for (const text of chunks) { captions.push({ start: r3(c.start + (acc / sum) * c.dur), end: r3(c.start + ((acc + text.length) / sum) * c.dur), text }); acc += text.length; }
  }
} else if (capCfg.mode === 'file') {
  const f = resolveFile(capCfg.file, 'captions.file');
  if (f && !f.exists) needFinal(`captions.file thiếu: ${f.rel}`);
  else if (f) {
    captionNote = `file ${f.rel} (mốc thời gian tính trên timeline VIDEO cuối)`;
    for (const blk of readUtf8(f.abs).replace(/\r/g, '').split(/\n\n+/)) {
      const lines = blk.split('\n').filter(Boolean), k = lines.findIndex((l) => l.includes('-->'));
      if (k < 0) continue;
      const [a, b] = lines[k].split('-->').map((x) => tcToSec(x.split(/\s/).filter(Boolean)[0] || ''));
      const text = lines.slice(k + 1).join(' ').replace(/<[^>]+>/g, '').trim();
      if (Number.isFinite(a) && Number.isFinite(b) && text) captions.push({ start: r3(a), end: r3(b), text });
    }
    if (!captions.length) warn(`captions.file ${f.rel}: không đọc được dòng phụ đề nào`);
    if (captions.length && captions[captions.length - 1].end > total + 0.5) warn('phụ đề kết thúc sau tổng thời lượng video – timestamps có tính trên timeline video không?');
  }
} else if (capCfg.mode !== 'none') err(`captions.mode "${capCfg.mode}" không hợp lệ (none | cue | file)`);

/* ---------- 9. nhạc ---------- */
const A = P.audio;
const audio = { sfxVolume: A.sfxVolume, voiceVolume: A.voiceVolume, targetLufs: A.targetLufs, duck: A.duck, voice: [] };
for (const c of cues) if (c.hasFile) audio.voice.push({ scene: c.id, file: c.file, delay: 0, volume: c.volume });
let musicNote = 'không nhạc';
{
  const mu = M.music || { status: 'none' };
  const status = mu.status || (mu.file || mu.track ? 'ready' : 'none');
  if (status === 'none') musicNote = 'không dùng nhạc (status=none)';
  else {
    const presetId = mu.preset || 'channel-default';
    const preset = (A.musicPresets || {})[presetId];
    if (!preset) err(`music.preset "${presetId}" không có trong profile (${Object.keys(A.musicPresets || {}).join(', ')})`);
    const trk = mu.track ? (A.tracks || {})[mu.track] : null;
    if (mu.track && !trk) err(`music.track "${mu.track}" không có trong profile.audio.tracks`);
    const file = mu.file || trk?.file;
    const rights = mu.rights ?? trk?.rights ?? null;
    if (!file) { needFinal(`music status="${status}" nhưng chưa chọn track/file (đặt music.status="none" nếu không dùng nhạc)`, ` → preview chạy không nhạc`); musicNote = 'CHƯA CÓ nhạc (thiếu file)'; }
    else {
      const f = resolveFile(file, 'music.file');
      if (f && !f.exists) { needFinal(`music: thiếu file ${f.rel}`); musicNote = `THIẾU file ${f.rel}`; }
      else if (f && preset) {
        audio.music = { file: f.rel, volume: mu.volume ?? preset.volume, fadeIn: preset.fadeIn, fadeOut: preset.fadeOut, start: mu.start ?? 0, ...(preset.filter ? { filter: preset.filter } : {}) };
        musicNote = `${f.rel} · preset ${presetId} · quyền dùng: ${rights ?? 'CHƯA GHI trong manifest/profile'}`;
        if (!rights) warn(`music: chưa ghi trạng thái quyền dùng cho ${f.rel} (music.rights)`);
      }
    }
  }
}

/* ---------- 10. kiểm tra phụ ---------- */
for (const id of Object.keys(assets)) if (!assetUse.has(id)) warn(`asset "${id}" không được shot nào dùng`);
if (P.channelId !== M.channelId) err('profile.channelId không khớp manifest');

/* ---------- 10b. ngân sách biên tập (profile.budget – chỉ profile nào khai báo mới kiểm) ----------
   Vi phạm = cảnh báo ở preview, LỖI ở --final. Tỉ lệ tính theo giây trên timeline. */
let budgetReport = null;
if (P.budget) {
  const B = P.budget, gc = B.graphicCategories || {}, kc = B.categories || {};
  const exempt = new Set(B.reuseExempt || []);
  const catOf = (sh) => {
    if (sh.kind === 'graphic') return gc[sh.graphic] || 'graphic';
    if (sh.kind === 'still' && exempt.has(sh.asset)) return 'other';
    return kc[sh.kind] || 'other';
  };
  const secs = {}, total0 = out.reduce((n, sh) => n + (sh.end - sh.start), 0) || 1;
  for (const sh of out) { const k = catOf(sh); secs[k] = (secs[k] || 0) + (sh.end - sh.start); }
  const share = Object.fromEntries(Object.entries(secs).map(([k, v]) => [k, v / total0]));
  for (const [k, [lo, hi]] of Object.entries(B.mix || {})) {
    const v = share[k] || 0;
    if (v < lo - 0.005 || v > hi + 0.005) needFinal(`budget: ${k} chiếm ${(v * 100).toFixed(1)}% thời lượng (mục tiêu ${Math.round(lo * 100)}–${Math.round(hi * 100)}%)`);
  }
  // giới hạn số lần một module + cấm hai shot liền nhau dùng cùng module
  const uses = {};
  out.forEach((sh, i) => {
    if (sh.kind !== 'graphic') return;
    uses[sh.graphic] = (uses[sh.graphic] || 0) + 1;
    if ((B.noConsecutive || []).includes(sh.graphic) && i > 0 && out[i - 1].graphic === sh.graphic) needFinal(`budget: "${sh.graphic}" xuất hiện hai shot liền nhau (${out[i - 1].id} → ${sh.id})`);
  });
  for (const [g, max] of Object.entries(B.maxUses || {})) if ((uses[g] || 0) > max) needFinal(`budget: "${g}" dùng ${uses[g]} lần (tối đa ${max}/tập)`);
  // mỗi tư liệu chỉ dùng tối đa maxAssetReuse shot (asset + bg + media)
  if (B.maxAssetReuse != null) {
    const n = {};
    out.forEach((sh, i) => { for (const id of new Set([sh.asset, sh.bg, ...Object.values(sh.media || {}).map((m) => m && m.id)].filter(Boolean))) (n[id] = n[id] || []).push({ sh, i }); });
    // profile.budget.clipSegments: một clip B-roll dài được chia ĐOẠN cho nhiều shot – mỗi đoạn [clipFrom, clipFrom + giây shot × rate]
    // không chồng nhau (cách nhau ≥ minGap giây) và hai shot dùng cùng clip không đứng liền nhau. Ảnh/tư liệu khác vẫn theo maxAssetReuse.
    const CS = B.clipSegments;
    for (const [id, list] of Object.entries(n)) {
      if (exempt.has(id) || list.length <= B.maxAssetReuse) continue;
      if (CS && assets[id]?.video) {
        const segs = list.map(({ sh, i }) => ({ id: sh.id, i, a: sh.clipFrom || 0, b: (sh.clipFrom || 0) + (sh.end - sh.start) * (sh.rate || 1) })).sort((x, y) => x.a - y.a);
        for (let k = 1; k < segs.length; k++) if (segs[k].a < segs[k - 1].b + (CS.minGap ?? 0) - 1e-3) needFinal(`budget: clip "${id}" – đoạn của ${segs[k - 1].id} (${segs[k - 1].a.toFixed(1)}–${segs[k - 1].b.toFixed(1)}s) và ${segs[k].id} (từ ${segs[k].a.toFixed(1)}s) chồng nhau / cách < ${CS.minGap ?? 0}s – đổi clipFrom`);
        const idx = list.map((x) => x.i).sort((x, y) => x - y);
        for (let k = 1; k < idx.length; k++) if (idx[k] - idx[k - 1] < (CS.minShotsApart ?? 2)) needFinal(`budget: clip "${id}" dùng ở hai shot quá gần nhau (${out[idx[k - 1]].id} → ${out[idx[k]].id})`);
        if (CS.maxSegments && list.length > CS.maxSegments) needFinal(`budget: clip "${id}" chia ${list.length} đoạn (tối đa ${CS.maxSegments})`);
        continue;
      }
      needFinal(`budget: tư liệu "${id}" dùng ${list.length} lần (${list.map((x) => x.sh.id).join(', ')}) – tối đa ${B.maxAssetReuse}`);
    }
  }
  // ảnh tĩnh không được chiếu toàn khung (trừ logo/banner): phải bọc trong module photo-card trên nền video
  if (B.fullFrameStill === false) for (const sh of out) if (sh.kind === 'still' && !exempt.has(sh.asset)) needFinal(`budget: shot "${sh.id}" chiếu ảnh tĩnh "${sh.asset}" toàn khung – dùng ${Object.keys(gc).find((g) => gc[g] === 'photo') || 'photo-card'} trên nền B-roll`);
  // module overlay bắt buộc có nền video
  for (const sh of out) if ((B.requireVideoBg || []).includes(sh.graphic) && !(sh.bg && assets[sh.bg]?.video)) needFinal(`budget: shot "${sh.id}" (${sh.graphic}) cần "bg" là clip B-roll`);
  // độ phân giải tối thiểu của video (B-roll) và ảnh (photo-card)
  const used = new Set(out.flatMap((sh) => [sh.asset, sh.bg, ...Object.values(sh.media || {}).map((m) => m && m.id)]).filter(Boolean));
  for (const id of used) {
    const a = assets[id];
    if (!a || !a.exists || exempt.has(id)) continue;
    const d = probeDims(resolve(ROOT, a.file));
    if (!d) continue;
    if (a.video && B.minVideo && (d.w < B.minVideo[0] || d.h < B.minVideo[1])) needFinal(`budget: video "${id}" ${d.w}×${d.h} nhỏ hơn ${B.minVideo.join('×')}`);
    if (!a.video && B.minPhoto && Math.max(d.w, d.h) < B.minPhoto) needFinal(`budget: ảnh "${id}" ${d.w}×${d.h} – cạnh dài < ${B.minPhoto}px`);
  }
  // nhịp micro-shot: chỉ cảnh báo (không chặn final)
  const [s0, s1] = B.shotSeconds || [0, 1e9], lens = out.filter((sh) => !(sh.end - sh.start < 0.01)).map((sh) => sh.end - sh.start);
  const longOnes = out.filter((sh) => sh.end - sh.start > (B.maxShotSeconds ?? s1 + 2)).map((sh) => `${sh.id}(${(sh.end - sh.start).toFixed(1)}s)`);
  if (longOnes.length) warn(`budget: ${longOnes.length} shot dài hơn ${B.maxShotSeconds ?? s1 + 2}s: ${longOnes.slice(0, 12).join(', ')}${longOnes.length > 12 ? ', …' : ''}`);
  const inRange = lens.filter((x) => x >= s0 && x <= s1).length;
  budgetReport = `Ngân sách: ${Object.keys({ ...B.mix, ...secs }).map((k) => `${k} ${((share[k] || 0) * 100).toFixed(1)}%${B.mix?.[k] ? ` [${Math.round(B.mix[k][0] * 100)}–${Math.round(B.mix[k][1] * 100)}]` : ''}`).join(' · ')}`
    + `\n            shot ${s0}–${s1}s: ${inRange}/${lens.length} · TB ${(lens.reduce((a, b) => a + b, 0) / lens.length).toFixed(2)}s`
    + (Object.keys(B.maxUses || {}).length ? ` · ${Object.keys(B.maxUses).map((g) => `${g} ${uses[g] || 0}/${B.maxUses[g]}`).join(', ')}` : '')
    + (budgetOverride.length ? `\n            ghi đè theo tập: ${budgetOverride.map((k) => `${k}=${JSON.stringify(M.budget[k])}`).join(' · ')}` : '');
}

/* ---------- 10c. mốc chương YouTube (shot có "chapterMark") ---------- */
const mmssYT = (s) => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
const chapterMarks = out.filter((sh) => sh.chapterMark).map((sh) => ({ t: sh.start, title: sh.chapterMark }));
if (chapterMarks.length) {
  if (chapterMarks[0].t > 0.5) chapterMarks.unshift({ t: 0, title: M.introMark || 'Intro' });   // YouTube cần mốc đầu là 0:00
  chapterMarks[0].t = 0;
  if (chapterMarks.length < 3) warn(`chapterMark: chỉ có ${chapterMarks.length} mốc – YouTube cần ≥ 3 chương để hiện chapter`);
  chapterMarks.forEach((m, i) => { const next = chapterMarks[i + 1]?.t ?? total; if (next - m.t < 10) warn(`chapterMark "${m.title}": dài ${(next - m.t).toFixed(1)}s – YouTube cần mỗi chương ≥ 10s`); });
}

if (cmd === 'lists') { printIssues(); writeLists(); process.exit(0); }

/* ---------- 11. xuất ---------- */
const outDir = resolve(ROOT, opt.out ? String(opt.out) : join('out', 'documentary', M.episodeId));
const dataRel = posix(relative(ROOT, join(outDir, `${M.episodeId}.js`)));
const mode = FINAL ? 'final' : 'preview';
const data = {
  episodeId: M.episodeId, title: M.title || M.episodeId, channelId: M.channelId, styleVersion: M.styleVersion, language: lang,
  mode, fps, total, estimatedTiming: cues.some((c) => c.estimated),
  ...(format === 'portrait' ? { portrait: {} } : {}),
  profile: { palette: P.palette, type: P.type, safe: P.safe, timing: P.timing, kinds: P.kinds, labels: P.labels, captions: P.captions, look: P.look, sfx: P.sfx, fonts: P.fonts || null, overlays: P.overlays || null, texts: P.texts, callouts: P.callouts },
  assets: Object.fromEntries(Object.values(assets).map((a) => [a.id, { url: a.url, file: a.file, exists: a.exists, status: a.status, kind: a.kind, video: a.video, vdur: a.vdur }])),
  scripts: [...graphicScripts],
  cues: cues.map((c) => ({ id: c.id, start: c.start, end: c.end, gap: c.gap, hasFile: c.hasFile, estimated: c.estimated })),
  shots: out, captions, sfx: sfxEvents,
};
if (M.shortsBeats !== undefined) {
  const wordsByCue = Object.fromEntries(cues.flatMap((cue) => {
    const alignment = WORDS[cue.id];
    if (!cue.hasFile || alignment?.text !== cue.text || !alignment?.words?.length) return [];
    const file = statSync(resolve(ROOT, cue.file));
    if (alignment.key && alignment.key !== `${file.size}:${Math.round(file.mtimeMs)}`) return [];
    return [[cue.id, alignment.words.map(({ w, s, e }) => ({ text: w, start: r3(cue.start + s), end: r3(cue.start + e) }))]];
  }));
  try {
    applyShortsBeats({ doc: data, audio }, M.shortsBeats, wordsByCue);
    const files = new Set((audio.shortsSfx || []).map(({ file }) => file));
    for (const file of files) if (!resolveFile(file, 'shortsBeats SFX')?.exists) needFinal(`Thiếu SFX ${file}`);
  } catch (error) { err(error.message); }
}

const payload = { title: data.title, audio, doc: data };
try { assertTextPayload(payload, manifestRel); }
catch (error) { err(error.message); }

// Tự động chạy cổng kiểm gfx-lint trên manifest và các module đồ họa mà tập này sử dụng (ERROR chặn build, WARN cảnh báo rõ)
if (cmd === 'check' || cmd === 'compile') {
  const usedGraphicFiles = [
    manifestAbs,
    ...graphicEntries,
    ...[...graphicScripts].map((relPath) => resolve(ROOT, relPath.replace(/^\.\.\//, ''))),
  ];
  for (const f of lintPaths(usedGraphicFiles, { checkAiSmell: true })) {
    const line = `[gfx-lint:${f.rule}] ${f.file}:L${f.line} — ${f.message}`;
    if (f.severity === 'ERROR') err(line);
    else warn(line);
  }
}

/* ---------- 12. báo cáo ---------- */
const mmss = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
console.log(`\n${cmd === 'check' ? 'KIỂM TRA' : 'COMPILE'} ${M.episodeId}  [${mode}]  ${P.channelId}/${P.styleVersion}  ${fps}fps  tổng ${mmss(total)} (${total}s)`);
console.log('\nCue (VO):');
for (const c of cues) console.log(`  ${c.id.padEnd(6)} ${String(c.start).padStart(7)} → ${String(c.end).padStart(7)}  dài ${c.dur.toFixed(2)}s${c.estimated ? ' (ƯỚC TÍNH – chưa có file)' : ''}  nghỉ ${c.gap}s`);
console.log('\nShot:');
for (const s of out) console.log(`  ${s.id.padEnd(6)} ${String(s.start).padStart(7)} → ${String(s.end).padStart(7)}  ${s.kind.padEnd(8)} ${(s.asset || '-').padEnd(16)} ${s.motionId.padEnd(10)} vào:${s.transition.id}${s.sfx !== 'none' ? '  sfx:' + s.sfx : ''}${s.flags.length ? '  [' + s.flags.join(',') + ']' : ''}`);
console.log(`\nNhạc: ${musicNote}`);
console.log(`Phụ đề: ${capCfg.mode}${capCfg.mode !== 'none' ? ` – ${captionNote}` : ''}`);
console.log(`SFX: ${sfxEvents.length} cue (${[...new Set(sfxEvents.map((e) => e.id))].join(', ') || 'không'})`);
if (audio.shortsSfx?.length || data.comedyDrops?.length) {
  console.log(`Shorts: ${audio.shortsSfx?.length ?? 0} SFX WAV · ${data.comedyDrops?.length ?? 0} COMEDY_DROP`);
}
if (estimatedAnchors.size) console.log(`Mốc "@từ" ƯỚC LƯỢNG theo ký tự (${estimatedAnchors.size}): ${[...estimatedAnchors].slice(0, 8).join(', ')}${estimatedAnchors.size > 8 ? ', …' : ''}${Object.keys(WORDS).length ? '' : ' → chạy "align" để dùng mốc thật'}`);
if (budgetReport) console.log(budgetReport);
if (chapterMarks.length) console.log(`Chương YouTube (${chapterMarks.length}): ${chapterMarks.map((m) => `${mmssYT(m.t)} ${m.title}`).join(' · ')}`);
if (flagsAny.assetMissing || flagsAny.voEstimated) console.log(`Preview:${flagsAny.assetMissing} shot thiếu ảnh (placeholder), ${flagsAny.voEstimated} shot dùng thời lượng VO ước tính`);
console.log('');
printIssues();

if (errors.length) { console.log(`\n✖ ${errors.length} lỗi${FINAL ? ' (chế độ final: không xuất dữ liệu)' : ''}.`); process.exit(1); }

if (cmd === 'compile') {
  mkdirSync(outDir, { recursive: true });
  if (graphicEntries.size) {
    const { build } = await import('esbuild');
    const { createHash } = await import('node:crypto');
    const contents = [...graphicEntries].map(file => `import ${JSON.stringify('./' + posix(relative(ROOT, file)))};`).join('\n');
    const bundle = await build({
      stdin: { contents, resolveDir: ROOT, sourcefile: 'documentary-graphics.mjs' },
      platform: 'browser', bundle: true, format: 'iife', minify: true, legalComments: 'inline', write: false,
    });
    const bytes = bundle.outputFiles[0].contents;
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    const target = join(outDir, `${M.episodeId}.gfx-${hash}.js`);
    writeFileSync(target, bytes);
    data.scripts.push('../' + posix(relative(ROOT, target)));
  }
  writeFileSync(join(outDir, `${M.episodeId}.js`), `// SINH TỰ ĐỘNG bởi documentary/tools/doc.mjs từ ${manifestRel} (${mode}) – đừng sửa tay, chạy lại compile.\nwindow.QUIZ_DATA = ${JSON.stringify(payload)};\n`, 'utf8');
  console.log(`✔ ${dataRel}`);
  // timestamps.txt: chỉ ở --final (timeline đã đo từ VO thật = đúng độ dài video render) – dán vào mô tả YouTube
  if (FINAL && chapterMarks.length) {
    writeFileSync(join(outDir, 'timestamps.txt'), chapterMarks.map((m) => `${mmssYT(m.t)} ${m.title}`).join('\n') + '\n');
    console.log(`✔ ${posix(relative(ROOT, join(outDir, 'timestamps.txt')))} (${chapterMarks.length} chương, video dài ${mmssYT(total)})`);
  }
}

if (cmd === 'check') { console.log(`✔ không có lỗi${warnings.length ? ` (${warnings.length} cảnh báo)` : ''}. Chạy "compile" để xuất dữ liệu và xem lệnh chụp/render.`); process.exit(0); }

// mốc chụp gợi ý: giữa shot, 0.8s sau khi vào shot, giữa mỗi chuyển cảnh, khung gần cuối
const want = opt.shots ? new Set(String(opt.shots).split(',')) : null;
const pts = [];
for (const s of out) {
  if (want && !want.has(s.id)) continue;
  const d = s.end - s.start;
  pts.push(s.start + d / 2);
  if (s.start + 0.8 < s.end - 0.2) pts.push(s.start + 0.8);
  if (s.transition.type !== 'cut') pts.push(s.start + s.transition.duration / 2);
}
if (!want) pts.push(total - 0.15);
for (const { t } of data.comedyDrops || []) pts.push(Math.ceil(t * fps) / fps);
const snap = [...new Set(pts.map((x) => Math.round(x * fps) / fps).map((x) => +x.toFixed(2)))].sort((a, b) => a - b);
const base = `--page=documentary/index.html --data=${dataRel} --formats=${data.portrait ? 'portrait' : 'landscape'} --fps=${fps} --out=${posix(relative(ROOT, outDir))}`;
console.log(`\nLệnh (chạy từ gốc repo):`);
if (snap.length <= 40) console.log(`  chụp thử : node tools/render.mjs ${base} --snap=${snap.join(',')}`);
else console.log(`  chụp thử : ${snap.length} mốc – lọc theo shot: node documentary/tools/doc.mjs compile ${target} --shots=s03,s04`);
console.log(`  âm thanh : node tools/render.mjs ${base} --audio-only`);
console.log(`  nháp 8s  : node tools/render.mjs ${base} --limit=8 --fast`);
console.log(FINAL ? `  render   : node tools/render.mjs ${base} --crf=18   (lâu – người dùng tự chạy; tập dài: chạy prepare-render.py trước rồi dùng dữ liệu trong final/)` : `  render   : (dữ liệu PREVIEW – render.mjs chặn render đầy đủ; compile --final trước)`);
console.log(`  xong nhớ xoá ${posix(relative(ROOT, outDir))}/snap_*.png`);
if (!FINAL) console.log(`  trước khi xuất bản: thêm --final vào lệnh compile để chặn thiếu file/ID sai.`);
