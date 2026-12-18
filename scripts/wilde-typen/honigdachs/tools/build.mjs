// Dựng dữ liệu cho engine documentary/ (Short dọc) – Wilde Typen · Honigdachs.
//   node scripts/wilde-typen/honigdachs/tools/build.mjs        → out/wilde-typen/honigdachs/honigdachs.js (+ in lệnh chụp thử/render)
// Đầu vào: VO audio/wilde-typen/honigdachs/cNN.mp3 (ffprobe), lời voice-list.md, mốc từ words-raw.json (whisper large-v3,
// c07 lấy từ out/wilde-typen/honigdachs/words-c07.json nếu có), media đã chuẩn bị (pixabay fetch --portrait, fetch-commons, prep-media.mjs).
// Cảnh đặt theo từ ("@từ" của cue), điểm cắt dính vào phách nhạc gần nhất (≤ 0,12 s). Đổi VO → chạy lại align + build.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const EP = 'honigdachs', DIR = `scripts/wilde-typen/${EP}`, OUT = `out/wilde-typen/${EP}`;
const MEDIA = `images/documentary/${EP}`, AUD = `audio/wilde-typen/${EP}`;
const MUSIC = `${AUD}/backgroundmusicmaster-sneaky-mischief-382647.mp3`;
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const dur = (f) => Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]));
const r3 = (x) => Math.round(x * 1000) / 1000;
const warn = (m) => console.log('⚠ ' + m);

/* ---------- VO + mốc từ ---------- */
const md = readFileSync(`${DIR}/voice-list.md`, 'utf8');
const texts = Object.fromEntries([...md.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)].map(([, id, t]) => [id, t.replace(/\s*…\s*/g, ' ').replace(/\s+/g, ' ').trim()]));
const raw = JSON.parse(readFileSync(`${DIR}/words-raw.json`, 'utf8'));
if (existsSync(`${OUT}/words-c07.json`)) { const c7 = JSON.parse(readFileSync(`${OUT}/words-c07.json`, 'utf8')).c07; if (c7 && /kurz/i.test(c7[0]?.w || '')) raw.c07 = c7; }
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const LEAD = 0.3, GAP = { c02: 0.32, c03: 0.36, c04: 0.4, c05: 0.36, c06: 0.4, c07: 0.42 }, TAIL = 1.9;
const cues = []; const words = {};
let tcur = LEAD;
for (const id of Object.keys(texts)) {
  const file = `${AUD}/${id}.mp3`, d = dur(file);
  if (cues.length) tcur += GAP[id] ?? 0.35;
  cues.push({ id, start: r3(tcur), end: r3(tcur + d), gap: 0, hasFile: true, estimated: false, file });
  // khớp token lời (bỏ "–") với từ whisper bằng LCS trên dạng chuẩn hoá; token không khớp → nội suy
  const toks = texts[id].split(' ').filter((x) => /[\p{L}\p{N}]/u.test(x));
  const ws = (raw[id] || []).filter((w) => norm(w.w));
  const A = toks.map(norm), B = ws.map((w) => norm(w.w));
  const L = Array.from({ length: A.length + 1 }, () => new Int16Array(B.length + 1));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const s = new Array(A.length).fill(null), e = new Array(A.length).fill(null);
  for (let i = 0, j = 0; i < A.length && j < B.length;) {
    if (A[i] === B[j]) { s[i] = ws[j].s; e[i] = ws[j].e; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  const miss = s.filter((x) => x == null).length; if (miss) warn(`${id}: ${miss}/${A.length} từ không khớp whisper → nội suy`);
  for (let i = 0; i < A.length; i++) if (s[i] == null) {
    let a = i - 1; while (a >= 0 && s[a] == null) a--; let b = i + 1; while (b < A.length && s[b] == null) b++;
    const t0 = a >= 0 ? e[a] : 0, t1 = b < A.length ? s[b] : d, n = b - a; s[i] = t0 + (t1 - t0) * (i - a) / n; e[i] = t0 + (t1 - t0) * (i - a + 0.8) / n;
  }
  words[id] = toks.map((w, i) => ({ w, s: r3(s[i]), e: r3(e[i]) }));
  tcur += d;
}
const TOTAL = r3(cues.at(-1).end + TAIL);
writeFileSync(`${DIR}/words.json`, JSON.stringify(Object.fromEntries(Object.entries(words).map(([k, v]) => [k, { text: texts[k], words: v }])), null, 0).replace(/\],"/g, '],\n"'));
const cueOf = Object.fromEntries(cues.map((c) => [c.id, c]));

// "@từ" → giây tuyệt đối. at('c03','er',2) = lần xuất hiện thứ 2 của "er" trong c03.
function at(cue, word, n = 1, off = 0) {
  let k = 0; for (const w of words[cue]) if (norm(w.w) === norm(word) && ++k === n) return r3(cueOf[cue].start + w.s + off);
  throw new Error(`Không thấy "@${word}" (#${n}) trong ${cue}`);
}
const BEAT = 60 / 117.5;   // nhạc sneaky-mischief ≈ 117,5 BPM, phách đầu ở 0 s
const snap = (t) => { const b = Math.round(t / BEAT) * BEAT; return Math.abs(b - t) <= 0.12 ? r3(b) : t; };

/* ---------- tư liệu ---------- */
const assets = {};
const commons = JSON.parse(readFileSync(`source/documentary/${EP}/commons-index.json`, 'utf8'));
function asset(key) {
  if (assets[key]) return key;
  const [kind, name] = key.split(':');
  const file = kind === 'px' ? `${MEDIA}/broll/px${name}.mp4` : kind === 'fb' ? `${MEDIA}/fb/${name}.mp4` : `${MEDIA}/commons/${name}.jpg`;
  if (!existsSync(file)) throw new Error(`Thiếu file ${file}`);
  const video = kind !== 'p';
  assets[key] = { url: `../${file}`, file, exists: true, status: 'ready', kind: video ? 'video' : 'image', video, ...(video ? { vdur: r3(dur(file)) } : {}) };
  if (kind === 'p') { const c = commons[name]; assets[key].credit = c ? `${c.credit} · ${c.license}` : 'Pixabay'; }
  return key;
}

/* ---------- kế hoạch cảnh ---------- */
// S(start, bg, opts): start = giây hoặc [cue, từ, lần, lệch]. end = start của cảnh sau.
const plan = [];
const S = (start, bg, o = {}) => plan.push({ start, bg, ...o });
const A = (c, w, n, off) => at(c, w, n, off);
const KI = 'KI-generiert', ARCH = 'Archivaufnahme';
const sfx = [];
const fxAt = (id, t, g = 1) => sfx.push({ id, t: r3(t), g });

// c01 – hook
S(0, 'px:173139', { f: [0.47, 0.5], zoom: [1.0, 1.2], clipFrom: 4, fx: [{ type: 'pop', text: 'TÖDLICH', at: A('c01', 'tödliche') }], shake: [A('c01', 'beißt')] });
fxAt('hiss', 0.35, 1); fxAt('hit', A('c01', 'beißt'), 1);
S(A('c01', 'Der'), 'fb:sleep', { rate: 0.85, fx: [{ type: 'boss', at: A('c01', 'Honigdachs'), y: 196 }] });
fxAt('whoosh', A('c01', 'Der')); fxAt('ding', A('c01', 'Honigdachs', 1, 0.3), 0.8);
// c02
S(A('c02', 'Dieses'), 'p:p-dry-grass', { f: [1.0, 0.5], zoom: [1.0, 1.04], fx: [{ type: 'pop', text: 'AFRIKA & ASIEN', size: 112, at: A('c02', 'Afrika') }] });
S(A('c02', 'zwei'), 'fb:turn', { fx: [{ type: 'pop', kicker: 'HOBBY NR. 1', text: 'KÄMPFEN', at: A('c02', 'Kämpfen'), y: 196 }] });
fxAt('hit', A('c02', 'Kämpfen'), 0.8);
S(A('c02', 'und', 2), 'fb:run', { rate: 1.0, fx: [{ type: 'pop', kicker: 'HOBBY NR. 2', text: 'NÄCHSTER KAMPF', size: 120, at: A('c02', 'und', 2, 0.15), y: 196 }] });
fxAt('whoosh', A('c02', 'und', 2), 0.7);
for (const [w, bg, name, f] of [['Löwen', 'px:118221', 'LÖWE', 0.55], ['Hyänen', 'px:258584', 'HYÄNE', 0.5], ['Leoparden', 'px:286878', 'LEOPARD', 0.6]]) {
  S(A('c02', w), bg, { f: [f, 0.5], zoom: [1.05, 1.15], fx: [{ type: 'card', text: name, at: A('c02', w), strike: A('c02', w, 1, 0.42) }] });
  fxAt('whoosh', A('c02', w), 0.6); fxAt('pop', A('c02', w, 1, 0.42), 0.9);
}
S(A('c02', 'Dem', 2), 'px:342942', { f: [0.48, 0.5], zoom: [1.0, 1.08], label: KI, fx: [{ type: 'pop', text: 'EGAL.', size: 190, at: A('c02', 'egal') }] });
// c03
S(cueOf.c03.start - 0.1, 'px:7217', { f: [0.45, 0.5], zoom: [1.0, 1.25], clipFrom: 2 });
fxAt('hiss', cueOf.c03.start, 0.8);
S(A('c03', 'fällt'), 'fb:face', { rate: 0.75, fx: [{ type: 'pop', text: 'K.O.', size: 200, at: A('c03', 'Ohnmacht'), y: 196 }], shake: [A('c03', 'fällt', 1, 0.05)] });
fxAt('hit', A('c03', 'fällt'), 0.9);
S(A('c03', 'Jeder'), 'px:7454', { f: [0.5, 0.5], zoom: [1.1, 1.1], bgDim: 0.62, fx: [{ type: 'gameover', at: A('c03', 'Geschichte', 1, -0.1), sub: 'für jeden anderen' }] });
fxAt('gameover', A('c03', 'Geschichte', 1, -0.1), 0.9);
S(A('c03', 'Nicht'), 'p:p-front-low', { f: [0.56, 0.55], zoom: [1.0, 1.14], fx: [{ type: 'pop', text: 'DIESER TYP.', size: 150, at: A('c03', 'dieser') }] });
fxAt('ding', A('c03', 'dieser'), 0.9);
S(A('c03', 'Viele'), 'px:81447', { f: [0.6, 0.5], zoom: [1.1, 1.18], bgDim: 0.55, fx: [{ type: 'meter', at: A('c03', 'Viele', 1, 0.1), y: 330, title: 'Wie stark viele Schlangengifte wirken', rows: [{ label: 'Die meisten Säugetiere', v: 1 }, { label: 'Honigdachs', v: 0.38, hl: true }], note: 'Illustration · vereinfacht, keine Messwerte' }] });
S(A('c03', 'schläft', 1, -0.25), 'p:p-burrow', { f: [0.5, 0.55], zoom: [1.0, 1.1], fx: [{ type: 'pop', text: 'ZZZ …', size: 150, at: A('c03', 'schläft') }] });
S(A('c03', 'Ein'), 'px:204990', { f: [0.55, 0.5], zoom: [1.0, 1.06], rate: 3, clipFrom: 8, fx: [{ type: 'clock', at: A('c03', 'Ein'), lines: ['EIN PAAR', 'STUNDEN SPÄTER'] }] });
fxAt('whoosh', A('c03', 'Ein')); fxAt('tick', A('c03', 'Ein', 1, 0.2), 0.9);
S(A('c03', 'schüttelt'), 'p:p-tail-up', { f: [0.5, 0.5], zoom: [1.06, 1.12], shake: [A('c03', 'schüttelt', 1, 0.1)] });
S(A('c03', 'und', 1), 'px:342945', { f: [0.55, 0.5], zoom: [1.0, 1.08], label: KI, fx: [{ type: 'pop', text: 'GUTEN APPETIT.', size: 118, at: A('c03', 'fertig') }] });
fxAt('pop', A('c03', 'fertig'), 0.8);
// c04
S(cueOf.c04.start - 0.15, 'fb:walkday');
fxAt('whoosh', cueOf.c04.start - 0.15, 0.7);
S(A('c04', 'Sein'), 'px:267036', { f: [0.5, 0.5], zoom: [1.0, 1.12], fx: [{ type: 'pop', parts: [['HONIG', ''], ['DACHS', 'w']], size: 176, at: A('c04', 'Honig') }] });
S(A('c04', 'und'), 'px:267062', { f: [0.38, 0.5], zoom: [1.05, 1.18], fx: [{ type: 'pop', text: 'BIENENLARVEN', size: 128, at: A('c04', 'Bienenlarven') }] });
S(A('c04', 'direkt'), 'px:32093', { f: [0.45, 0.45], zoom: [1.0, 1.22] });
S(A('c04', 'Tausende'), 'fb:swarm', { rate: 0.9, fx: [{ type: 'pop', text: 'TAUSENDE', size: 170, at: A('c04', 'Tausende'), y: 196 }] });
fxAt('buzz', A('c04', 'Tausende', 1, -0.1), 1);
S(A('c04', 'Für'), 'px:14816', { f: [0.42, 0.5], zoom: [1.05, 1.15], fx: [{ type: 'pop', kicker: 'FÜR DIE MEISTEN TIERE', text: 'SCHLECHTE IDEE.', size: 130, at: A('c04', 'schlechte') }] });
fxAt('buzz', A('c04', 'Für', 1, 0.2), 0.8);
// c05
S(cueOf.c05.start - 0.15, 'fb:log', { rate: 0.95 });
S(A('c05', 'Seine'), 'fb:comb', { fx: [{ type: 'stat', kicker: 'HAUT AM NACKEN', value: '6', unit: 'mm', sub: 'RUND', at: A('c05', 'sechs') }] });
fxAt('pop', A('c05', 'sechs'), 0.9); fxAt('buzz', A('c05', 'Seine'), 0.5);
S(A('c05', 'viele'), 'fb:headin', {});
S(A('c05', 'Packt'), 'fb:pull', { fx: [{ type: 'pop', text: 'GEPACKT?', white: true, size: 170, at: A('c05', 'Packt', 1, 0.05), y: 196 }] });
S(A('c05', 'dreht'), 'fb:dig', { fx: [{ type: 'pop', kicker: 'IN DER LOCKEREN HAUT', text: 'UMDREHEN.', size: 160, at: A('c05', 'dreht'), y: 170 }] });
fxAt('hit', A('c05', 'Packt', 1, 0.15), 0.8); fxAt('whoosh', A('c05', 'dreht'), 0.8); fxAt('bite', A('c05', 'beißt'), 1);
S(A('c05', 'beißt', 1, -0.08), 'fb:turn', { clipFrom: 1.6, rate: 0.9, fx: [{ type: 'pop', text: 'ZUBEISSEN.', size: 170, at: A('c05', 'beißt'), y: 196 }], shake: [A('c05', 'beißt', 1, 0.05)] });
// c06
S(cueOf.c06.start - 0.15, 'px:111138', { f: [0.66, 0.5], zoom: [1.0, 1.1] });
S(A('c06', 'Es'), 'fb:leoeat', { label: ARCH });
S(A('c06', 'Honigdachs'), 'fb:tree2', { label: ARCH });
S(A('c06', 'und'), 'fb:badgermeat', { label: ARCH, rate: 0.9 });
S(A('c06', 'Beute'), 'fb:treemeat', { label: ARCH, fx: [{ type: 'pop', text: 'BUFFET', size: 180, at: A('c06', 'bedient'), y: 250 }] });
fxAt('ding', A('c06', 'bedient'), 0.8);
S(A('c06', 'Der'), 'fb:leolook', { label: ARCH });
S(A('c06', 'fassungslos', 1, -0.1), 'fb:leoup', { label: ARCH, rate: 0.6, fx: [{ type: 'pop', text: 'FASSUNGSLOS.', size: 140, at: A('c06', 'fassungslos', 1, 0.1), y: 262 }] });
// c07
S(cueOf.c07.start - 0.15, 'p:p-toward', { f: [0.45, 0.5], zoom: [1.0, 1.14], fx: [{ type: 'pop', text: 'NULL RESPEKT.', size: 140, at: A('c07', 'Respekt') }] });
fxAt('whoosh', cueOf.c07.start - 0.15, 0.7);
S(A('c07', 'Ein'), 'p:p-boss', { f: [0.56, 0.5], zoom: [1.0, 1.12], fx: [{ type: 'boss', at: A('c07', 'Endgegner', 1, -0.15), y: 220 }] });
fxAt('ding', A('c07', 'Endgegner'), 1);
S(A('c07', 'im'), 'px:256955', { f: [0.5, 0.5], zoom: [1.04, 1.1], bgDim: 0.55, media: { photo: 'p:p-side-walk', photoB: 'p:px514729' }, fx: [{ type: 'compare', at: A('c07', 'im', 1, 0.05), a: 'HONIGDACHS', b: 'DACKEL', eq: '≈' }] });
fxAt('pop', A('c07', 'Dackels'), 0.9);
S(A('c07', 'Welches'), 'px:256955', { f: [0.5, 0.5], zoom: [1.0, 1.08], fx: [{ type: 'end', at: A('c07', 'Welches', 1, 0.1), sub: 'Abonnieren für mehr wilde Typen' }] });
fxAt('whoosh', A('c07', 'Welches'), 0.6);

/* ---------- ráp shot ---------- */
const shots = plan.map((p, i) => {
  const start = i === 0 ? 0 : snap(typeof p.start === 'number' ? p.start : at(...p.start));
  return { ...p, start: r3(start) };
});
shots.forEach((s, i) => { s.end = i + 1 < shots.length ? shots[i + 1].start : TOTAL; });
const out = shots.map((p, i) => {
  const id = `s${String(i + 1).padStart(2, '0')}`, key = asset(p.bg), a = assets[key], d = p.end - p.start;
  if (d < 0.6) warn(`${id}: chỉ ${d.toFixed(2)} s`);
  let rate = p.rate ?? 1, clipFrom = p.clipFrom ?? 0;
  if (a.video) {
    const room = a.vdur - 0.08 - clipFrom;
    if (d * rate > room) { const nr = room / d; if (nr < 0.5) warn(`${id}: clip ${p.bg} quá ngắn (${a.vdur}s) cho ${d.toFixed(2)}s → chậm ${nr.toFixed(2)}×`); rate = r3(Math.max(0.3, nr)); }
  }
  const media = p.media ? Object.fromEntries(Object.entries(p.media).map(([k, v]) => { const mk = asset(v); return [k, { id: mk, ...assets[mk] }]; })) : undefined;
  const credit = a.credit || (media ? Object.values(media).map((m) => m.credit).filter(Boolean).join(' / ') : '') || null;
  return {
    id, cue: null, kind: 'graphic', graphic: 'wt', start: p.start, end: p.end, transition: { id: 'cut', type: 'cut' }, flags: [],
    bg: key, bgDim: p.bgDim ?? 0, clipFrom, rate, loop: false, vdur: a.vdur,
    focalPoint: p.f || [0.5, 0.5], motion: { zoom: p.zoom || [1.0, 1.04], from: [0, 0], to: [0, 0], ease: 'linear' },
    camera: [], shake: (p.shake || []).map((t) => ({ at: t, dur: 0.45, amp: 16 })), flashAt: [],
    label: p.label || null, source: credit, media, params: { fx: p.fx || [] },
  };
});

/* ---------- phụ đề: cụm 2–5 từ, ngắt ở dấu câu ---------- */
const captions = [];
for (const c of cues) {
  const ws = words[c.id], groups = []; let cur = [];
  ws.forEach((w, i) => {
    cur.push(w);
    const chars = cur.map((x) => x.w).join(' ').length, punct = /[.,?!:;]$/.test(w.w), next = ws[i + 1];
    if (!next || (punct && cur.length >= 2) || /[.?!]$/.test(w.w) || cur.length >= 5 || chars >= 24) { groups.push(cur); cur = []; }
  });
  for (const g of groups) captions.push({ start: r3(c.start + g[0].s), endRaw: r3(c.start + g.at(-1).e), words: g.map((x, j) => ({ text: j === g.length - 1 ? x.w.replace(/[.,:;–-]+$/, '') : x.w, start: r3(c.start + x.s) })) });
}
captions.forEach((c, i) => { const nx = captions[i + 1]; c.end = r3(Math.min(nx ? nx.start : TOTAL, c.endRaw + 0.45)); delete c.endRaw; });

/* ---------- profile kênh + âm thanh ---------- */
const base = JSON.parse(readFileSync('documentary/profiles/weltkompass/v2.json', 'utf8'));
const profile = {
  palette: { bg: '#0E0B08', bgSoft: '#1A140E', ink: '#FFF8EC', muted: '#CBBFAE', accent: '#FFB627', warn: '#E8401C', paper: '#F4EBDD', desk: '#0E0B08', chipBg: 'rgba(14,11,8,.78)', captionBg: 'rgba(14,11,8,.80)', placeholder: '#3a2d12' },
  type: { ...base.type, family: "'Plus Jakarta Sans', 'Segoe UI', sans-serif" },
  safe: { x: 70, y: 180 }, timing: { ...base.timing, fadeIn: 0, fadeOut: 0.6 }, kinds: base.kinds,
  labels: { ...base.labels, delay: 0.05, fadeIn: 0.2 }, captions: { fade: 0.06, maxChars: 40 },
  look: { vignette: 0.16, editorial: false, sourceLabel: 'Foto', flash: 0.6 },
  fonts: { title: 'Anton', preload: ['400 120px Anton', "800 60px 'Plus Jakarta Sans'", "700 30px 'Plus Jakarta Sans'"] },
  overlays: null, texts: {}, callouts: {},
  sfx: {
    whoosh: { gain: 0.8, steps: [{ noise: { f: 1900, to: 420, d: 0.32, gain: 0.45, q: 0.7, rise: 0.45 } }] },
    hiss: { gain: 0.5, steps: [{ noise: { type: 'highpass', f: 3800, d: 0.95, gain: 0.3, q: 0.5, rise: 0.15 } }] },
    hit: { gain: 0.9, steps: [{ tone: { f: 130, to: 42, d: 0.38, gain: 0.75 } }, { noise: { type: 'lowpass', f: 700, d: 0.12, gain: 0.35 } }] },
    bite: { gain: 0.9, steps: [{ noise: { f: 2600, to: 700, d: 0.14, gain: 0.5, q: 0.9 } }, { tone: { f: 95, to: 48, d: 0.28, gain: 0.6, at: 0.02 } }] },
    pop: { gain: 0.6, steps: [{ tone: { type: 'triangle', f: 520, to: 900, d: 0.09, gain: 0.3 } }] },
    ding: { gain: 0.55, steps: [{ tone: { f: 1320, d: 0.6, gain: 0.22 } }, { tone: { f: 1980, d: 0.4, gain: 0.08 } }] },
    tick: { gain: 0.5, steps: Array.from({ length: 10 }, (_, k) => ({ tone: { type: 'square', f: 2300, d: 0.03, gain: 0.1, at: k * 0.15 } })) },
    buzz: { gain: 0.55, steps: [{ noise: { f: 240, d: 1.7, gain: 0.5, q: 7, rise: 0.3 } }, { noise: { f: 480, d: 1.7, gain: 0.18, q: 9, rise: 0.3 } }] },
    gameover: { gain: 0.5, steps: [{ tone: { type: 'square', f: 392, to: 196, d: 0.32, gain: 0.12 } }, { tone: { type: 'square', f: 262, to: 98, d: 0.5, gain: 0.12, at: 0.3 } }] },
  },
};
const data = {
  audio: {
    sfxVolume: 0.5, voiceVolume: 1, targetLufs: -14,
    music: { file: MUSIC, volume: 0.3, fadeIn: 0.15, fadeOut: 2.2, start: 0 },
    duck: { threshold: 0.04, ratio: 3, attack: 25, release: 650 },
    voice: cues.map((c) => ({ scene: c.id, file: c.file, delay: 0, volume: 1 })),
  },
  doc: {
    episodeId: EP, title: 'Der Honigdachs – Der Endgegner der Natur', channelId: 'wilde-typen', styleVersion: 'v1', language: 'de-DE',
    mode: 'final', fps: 30, total: TOTAL, estimatedTiming: false, portrait: {}, profile, assets,
    scripts: ['../scripts/wilde-typen/graphics/wt-kit.js'],
    cues: cues.map(({ file, ...c }) => c), shots: out, captions, sfx: sfx.sort((a, b) => a.t - b.t),
  },
};
mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/${EP}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);

/* ---------- báo cáo ---------- */
const byKind = {}; for (const s of out) { const k = s.bg.split(':')[0]; byKind[k] = (byKind[k] || 0) + (s.end - s.start); }
console.log(`✔ ${OUT}/${EP}.js · ${TOTAL.toFixed(2)} s · ${out.length} cảnh · ${captions.length} cụm phụ đề · ${sfx.length} SFX`);
console.log('  thời lượng theo nguồn: ' + Object.entries(byKind).map(([k, v]) => `${{ px: 'Pixabay', fb: 'Facebook', p: 'Commons' }[k]} ${v.toFixed(1)}s (${(100 * v / TOTAL).toFixed(0)}%)`).join(' · '));
for (const s of out) console.log(`  ${s.id} ${s.start.toFixed(2)}–${s.end.toFixed(2)} ${s.bg}${s.rate !== 1 ? ` ×${s.rate}` : ''}${s.label ? ` [${s.label}]` : ''} ${s.params.fx.map((f) => f.type + (f.text ? ':' + f.text : '')).join(' ')}`);
const snaps = out.map((s) => r3(Math.min(s.end - 0.05, s.start + Math.max(0.6, (s.end - s.start) * 0.7))));
console.log(`\nChụp thử:\n  node tools/render.mjs --page=documentary/index.html --data=${OUT}/${EP}.js --formats=portrait --fps=30 --out=${OUT} --snap=${snaps.join(',')}`);
