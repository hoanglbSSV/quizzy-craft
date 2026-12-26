// Builder 16:9 Long-form cho Wilde Typen EP01: Orca vs. Weißer Hai (Port & Starboard)
//   node scripts/wilde-typen/orca-weisser-hai/build.mjs
// Xuất:
//   - out/wilde-typen/orca-weisser-hai/orca-weisser-hai.js   (window.QUIZ_DATA cho documentary/index.html & tools/render.mjs)
//   - out/wilde-typen/orca-weisser-hai/orca-weisser-hai.de.srt (phụ đề khớp timeline cuối)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const SLUG = 'orca-weisser-hai';
const DIR = `scripts/wilde-typen/${SLUG}`;
const OUT = `out/wilde-typen/${SLUG}`;
const VOICE_DIR = `audio/wilde-typen/${SLUG}`;
const SFX_DIR = `audio/wilde-typen/${SLUG}/sfx`;
const BROLL = `images/documentary/${SLUG}/broll`;
const COMMONS = `images/documentary/${SLUG}/commons`;
const DELFIN_BROLL = 'images/documentary/delfin/broll';
const DELFIN_COMMONS = 'images/documentary/delfin/commons';

const round = (n) => Math.round(n * 1000) / 1000;
const norm = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';

const durCache = new Map();
function duration(file) {
  if (durCache.has(file)) return durCache.get(file);
  if (!existsSync(file)) throw new Error(`Thiếu file media: ${file}`);
  const s = Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
  if (!(s > 0)) throw new Error(`Không đọc được thời lượng: ${file}`);
  durCache.set(file, s);
  return s;
}

// 1. Đọc danh sách thoại & mốc từ Whisper
const md = readFileSync(`${DIR}/voice-list.md`, 'utf8');
const rawWords = JSON.parse(readFileSync(`${DIR}/words-raw.json`, 'utf8'));
const jobs = [...md.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)]
  .map(([, id, text]) => ({ id, text: text.trim(), file: `${VOICE_DIR}/${id}.mp3` }));

function alignWords(text, heard, length) {
  const tokens = text.split(/\s+/).filter(norm);
  const actual = heard.filter(({ w }) => norm(w));
  const wanted = tokens.map(norm);
  const found = actual.map(({ w }) => norm(w));
  const scores = Array.from({ length: wanted.length + 1 }, () => new Uint16Array(found.length + 1));
  for (let i = wanted.length - 1; i >= 0; i--) {
    for (let j = found.length - 1; j >= 0; j--) {
      scores[i][j] = wanted[i] === found[j] ? 1 + scores[i + 1][j + 1] : Math.max(scores[i + 1][j], scores[i][j + 1]);
    }
  }
  const matches = new Map();
  for (let i = 0, j = 0; i < wanted.length && j < found.length;) {
    if (wanted[i] === found[j]) matches.set(i++, actual[j++]);
    else if (scores[i + 1][j] >= scores[i][j + 1]) i++;
    else j++;
  }
  return tokens.map((wordText, i) => {
    const m = matches.get(i);
    if (m) return { text: wordText, start: round(m.s), end: round(Math.min(length, m.e)) };
    let left = i - 1, right = i + 1;
    while (left >= 0 && !matches.has(left)) left--;
    while (right < tokens.length && !matches.has(right)) right++;
    const from = matches.get(left)?.e ?? 0;
    const to = matches.get(right)?.s ?? length;
    const step = Math.max(0, to - from) / Math.max(1, right - left - 1);
    return { text: wordText, start: round(from + step * (i - left - 1)), end: round(from + step * (i - left - 0.15)), estimated: true };
  });
}

// Khoảng nghỉ điện ảnh giữa các cue (đặc biệt: 0.65s im lặng trước "Seine Leber", 3.2s Title Card, 2.5s Chapter Cards)
const cueGaps = {
  c01: 0.45,
  c02: 0.68, // NGẮT NHẠC 0,5s ngay trước "Seine Leber."
  c03: 0.52,
  c04: 3.10, // Title Card: PORT & STARBOARD + Orca call
  c05: 0.50,
  c06: 0.55,
  c07: 0.50,
  c08: 2.60, // Chapter Card: AKT II · PORT & STARBOARD
  c09: 0.50,
  c10: 0.55,
  c11: 2.60, // Chapter Card: AKT III · CHIRURGISCHE TAKTIK
  c12: 0.48,
  c13: 0.48,
  c14: 0.52,
  c15: 0.60,
  c16: 2.65, // Chapter Card: AKT IV · DAS GEHEIMNIS DER LEBER
  c17: 0.48,
  c18: 0.48,
  c19: 0.55,
  c20: 2.60, // Chapter Card: AKT V · DAS NEUE ÖKOSYSTEM
  c21: 0.65,
  c22: 0.62, // Nhịp ngắt trước twist & binge-loop
  c23: 0.00,
};

let cursor = 1.15; // 1.15s tiếng sóng biển + nhịp tim mở màn Cold Open trước khi giọng cất lên
const cues = jobs.map(({ id, text, file }) => {
  const len = duration(file);
  const start = round(cursor);
  const end = round(start + len);
  cursor = end + (cueGaps[id] ?? 0.48);
  const words = alignWords(text, rawWords[id] || [], len);
  return { id, text, start, end, len, file, hasFile: true, estimated: false, words };
});
const C = Object.fromEntries(cues.map((c) => [c.id, c]));

const at = (id, word, occ = 1) => {
  const cue = C[id];
  const want = norm(word);
  let list = cue.words.filter((w) => norm(w.text) === want);
  if (!list.length) list = cue.words.filter((w) => norm(w.text).startsWith(want));
  const hit = list[occ - 1];
  if (!hit) {
    console.warn(`! fallback word "${word}" in ${id}`);
    return cue.start;
  }
  return round(cue.start + hit.start);
};

const END_SCREEN_DUR = 9.5;
const TOTAL = round(C.c23.end + END_SCREEN_DUR);

// 2. Danh mục Asset (Video 1080p+ & Ảnh 4K Wikimedia)
const assetDefs = {
  // Video Wikimedia Commons (1080p H.264 đã transcode, không âm gốc)
  gw_cage1: { file: `${BROLL}/gw_cage1.mp4`, video: true, credit: 'Gremly Media · CC BY 3.0' },
  gw_play: { file: `${BROLL}/gw_play.mp4`, video: true, credit: 'Gremly Media · CC BY 3.0' },
  gw_cage2: { file: `${BROLL}/gw_cage2.mp4`, video: true, credit: 'Vanessa Hollon · CC BY 3.0' },
  gw_cage3: { file: `${BROLL}/gw_cage3.mp4`, video: true, credit: 'Michael Pritchett · CC BY 3.0' },
  orca_wild: { file: `${BROLL}/orca_wild.mp4`, video: true, credit: 'Fair Projects · CC BY 3.0' },
  orca_uw: { file: `${BROLL}/orca_uw.mp4`, video: true, credit: 'Fair Projects · CC BY 3.0' },

  // Video Pixabay 1080p/4K (đã kiểm contact sheet)
  coast_mist: { file: `${BROLL}/coast_mist.mp4`, video: true },
  beach_mist: { file: `${BROLL}/beach_mist.mp4`, video: true },
  capetown_dawn: { file: `${BROLL}/capetown_dawn.mp4`, video: true },
  capetown_aerial: { file: `${BROLL}/capetown_aerial.mp4`, video: true },
  tablebay_waves: { file: `${BROLL}/tablebay_waves.mp4`, video: true },
  boat_wake: { file: `${BROLL}/boat_wake.mp4`, video: true },
  storm_ocean: { file: `${BROLL}/storm_ocean.mp4`, video: true },
  drone_ocean_dark: { file: `${BROLL}/drone_ocean_dark.mp4`, video: true },
  cliff_drone: { file: `${BROLL}/cliff_drone.mp4`, video: true },
  whales_surface: { file: `${BROLL}/whales_surface.mp4`, video: true },
  shark_teeth_1: { file: `${BROLL}/shark_teeth_1.mp4`, video: true },
  shark_teeth_2: { file: `${BROLL}/shark_teeth_2.mp4`, video: true },
  shark_reef_wild: { file: `${BROLL}/shark_reef_wild.mp4`, video: true },
  seals_colony: { file: `${BROLL}/seals_colony.mp4`, video: true },
  seals_islet: { file: `${BROLL}/seals_islet.mp4`, video: true },
  seal_surf: { file: `${BROLL}/seal_surf.mp4`, video: true },
  deep_rays: { file: `${BROLL}/deep_rays.mp4`, video: true },
  kelp_fish: { file: `${BROLL}/kelp_fish.mp4`, video: true },
  diver_abyss: { file: `${BROLL}/diver_abyss.mp4`, video: true },

  // Video cá heo 16:9 tái sử dụng từ tập Delfin đã kiểm (100% ngoài đại dương hoang dã)
  delfin_pod: { file: `${DELFIN_BROLL}/pod.mp4`, video: true },
  delfin_ocean: { file: `${DELFIN_BROLL}/ocean.mp4`, video: true },
  delfin_top: { file: `${DELFIN_BROLL}/top.mp4`, video: true },

  // Ảnh 4K Wikimedia Commons (Ken Burns + tư liệu đồ hoạ)
  img_gw_gansbaai: { file: `${COMMONS}/gw_gansbaai.jpg`, video: false, credit: 'Olga Ernst · CC BY-SA 4.0' },
  img_gw_dyer: { file: `${COMMONS}/gw_dyer.jpg`, video: false, credit: 'Olga Ernst · CC BY-SA 4.0' },
  img_gw_breach: { file: `${COMMONS}/gw_breach.jpg`, video: false, credit: 'Bernard DUPONT · CC BY-SA 2.0' },
  img_gw_terry: { file: `${COMMONS}/gw_terry_goss.jpg`, video: false, credit: 'Terry Goss · CC BY 2.5' },
  img_gw_cage_gansbaai: { file: `${COMMONS}/gansbaai_cage_1.jpg`, video: false, credit: 'Olga Ernst · CC BY-SA 4.0' },
  img_gw_boat_gansbaai: { file: `${COMMONS}/gansbaai_cage_2.jpg`, video: false, credit: 'kallerna · CC BY-SA 4.0' },
  img_gw_guadalupe2: { file: `${COMMONS}/gw_guadalupe_2.png`, video: false, credit: 'Horizon Charters · CC BY-SA 4.0' },
  img_orca_noaa: { file: `${COMMONS}/orca_noaa.jpg`, video: false, credit: 'NOAA Photo Library · Public Domain' },
  img_orca_jump: { file: `${COMMONS}/orca_jump_noaa.jpg`, video: false, credit: 'NOAA · Public Domain' },
  img_orca_fin2: { file: `${COMMONS}/orca_fin_02.jpg`, video: false, credit: 'Ronnie Robertson · CC BY-SA 2.0' },
  img_orca_hunt1: { file: `${COMMONS}/orca_hunt_seal.jpg`, video: false, credit: 'Callan Carpenter · CC BY-SA 4.0' },
  img_orca_hunt2: { file: `${COMMONS}/orca_hunt_crabeater.jpg`, video: false, credit: 'Callan Carpenter · CC BY 4.0' },
  img_orca_wild: { file: `${COMMONS}/orca_wild_photo.jpg`, video: false, credit: 'Rennett Stowe · CC BY 2.0' },
  img_seals_duiker: { file: `${COMMONS}/cape_seals_duiker.jpg`, video: false, credit: 'Dietmar Rabich · CC BY-SA 4.0' },
  img_seal_jump: { file: `${COMMONS}/cape_seal_jump.jpg`, video: false, credit: 'Giles Laurent · CC BY-SA 4.0' },
  img_bronze_whaler: { file: `${COMMONS}/bronze_whaler.jpg`, video: false, credit: 'Bernard DUPONT · CC BY-SA 2.0' },
  img_sevengill: { file: `${COMMONS}/sevengill_2.jpg`, video: false, credit: 'Peter Southwood · CC BY-SA 3.0' },
  img_delfin_pod: { file: `${DELFIN_COMMONS}/pod-noaa.jpg`, video: false, credit: 'NOAA · Public Domain' },
};

const assets = {};
for (const [id, def] of Object.entries(assetDefs)) {
  const exists = existsSync(def.file);
  if (!exists) throw new Error(`Thiếu asset ${id}: ${def.file}`);
  assets[id] = {
    url: `../${def.file}`,
    file: def.file,
    exists: true,
    status: 'ready',
    kind: def.video ? 'video' : 'image',
    video: def.video,
    credit: def.credit ?? null,
    ...(def.video ? { vdur: duration(def.file) } : {}),
  };
}

// Helper tạo shot
const shots = [];
function addShot(start, end, spec) {
  const s = round(start), e = round(end);
  if (e - s < 0.8) throw new Error(`Shot quá ngắn (${s}–${e}): ${spec.graphic || spec.bg}`);
  const id = `s${String(shots.length + 1).padStart(2, '0')}`;
  const bgAsset = spec.bg ? assets[spec.bg] : null;
  let from = spec.from ?? 0;
  let rate = spec.rate ?? 1;
  if (bgAsset?.video) {
    if (from + (e - s) * rate > bgAsset.vdur - 0.15) {
      from = Math.max(0, bgAsset.vdur - (e - s) * rate - 0.25);
    }
    const maxRate = (bgAsset.vdur - from - 0.1) / (e - s);
    rate = Math.max(0.55, Math.min(rate, maxRate));
  }
  const media = {};
  if (spec.media) {
    for (const [k, aid] of Object.entries(spec.media)) media[k] = assets[aid];
  }
  shots.push({
    id,
    kind: 'graphic',
    graphic: spec.graphic || 'orca-cinema',
    start: s,
    end: e,
    transition: spec.transition || { id: 'cut', type: 'cut' },
    flags: [],
    bg: spec.bg || null,
    bgDim: spec.dim ?? 0.22,
    clipFrom: round(from),
    rate: round(rate),
    vdur: bgAsset?.vdur ?? null,
    loop: false,
    focalPoint: spec.focus || [0.5, 0.5],
    motion: {
      zoom: spec.zoom || (bgAsset?.video ? [1.0, 1.04] : [1.02, 1.13]),
      from: spec.panFrom || [0, 0],
      to: spec.panTo || [0, 0],
      ease: 'linear',
    },
    camera: [],
    shake: [],
    flashAt: [],
    label: spec.label ?? null,
    source: spec.source !== undefined ? spec.source : (bgAsset?.credit ?? null),
    media: Object.keys(media).length ? media : undefined,
    params: spec.params || {},
  });
}

// Helper chia liên tiếp nhiều phân cảnh trong một khoảng thời gian
function seq(list) {
  for (let i = 0; i < list.length - 1; i++) {
    addShot(list[i].t, list[i + 1].t, list[i]);
  }
}

// =========================================================================
// PHÂN CẢNH CHI TIẾT (COLD OPEN + 5 HỒI + END SCREEN) — KHỚP TỪNG MỐC VO
// =========================================================================
const timeline = [
  // --- COLD OPEN (0:00 -> Hết c04 + Title Card): nhịp cắt nhanh 2.5-4.5s ---
  { t: 0.0, bg: 'coast_mist', from: 2, dim: 0.32, params: { hudFrame: true, typewriter: { text: 'GANSBAAI, SÜDAFRIKA — MAI 2017', at: 0.45, cps: 24 } } },
  { t: at('c01', 'einsamen'), bg: 'beach_mist', from: 1, dim: 0.28, params: { hudFrame: true, badge: 'KÜSTE · WESTKAP' } },
  { t: at('c01', 'fünf'), bg: 'gw_cage1', from: 8, dim: 0.22, params: { stats: [{ val: '5 METER', lbl: 'WEISSER HAI', at: 0.1 }] } },
  { t: at('c01', 'Zwei'), bg: 'shark_teeth_1', from: 3, dim: 0.24, params: { stats: [{ val: '2 TONNEN', lbl: 'MUSKELMASSE', at: 0.05 }, { val: '300 ZÄHNE', lbl: 'RASIERSCHARF', warn: true, at: round(at('c01', 'Dreihundert') - at('c01', 'Zwei')) }] } },
  { t: at('c01', 'König'), bg: 'img_gw_dyer', dim: 0.30, zoom: [1.04, 1.16], params: { stamp: { text: 'TOT.', color: 'red', size: 170, at: round(at('c01', 'tot') - at('c01', 'König')) } } },

  // c02: Forensic X-Ray Case File ("PRÄZISER SCHNITT" + "1 ORGAN FEHLT")
  { t: C.c02.start, graphic: 'orca-casefile', bg: null, dim: 0, media: { shark: 'img_gw_terry' }, params: { mode: 'xray' } },

  // c03: Sau 0.5s NGẮT NHẠC + BOOM -> "Seine Leber." + Bản đồ Gansbaai Victims #1..#4
  { t: C.c03.start - 0.12, graphic: 'orca-casefile', bg: null, dim: 0, params: { mode: 'victims' } },

  // c04: "Was im Ozean..." -> Wild Orcas slicing surface -> Title Card PORT & STARBOARD
  { t: C.c04.start, bg: 'orca_wild', from: 2, dim: 0.25, params: { hudFrame: true, lower: { k: 'DIE FRAGE', m: 'WER KANN EINEN WEISSEN HAI AUSWEIDEN?', at: 0.4 } } },
  { t: at('c04', 'Antwort'), bg: 'img_orca_fin2', dim: 0.35, zoom: [1.02, 1.14], params: { stamp: { text: 'ZWEI NAMEN', color: 'gold', size: 120, at: 0.2 } } },
  { t: C.c04.end + 0.1, bg: 'orca_wild', from: 12, dim: 0.45, params: { titleCard: { kicker: 'WILDE TYPEN · DOKUMENTATION', title: 'PORT & STARBOARD', sub: 'WIE ZWEI ORCAS DIE WEISSEN HAIE SÜDAFRIKAS VERTRIEBEN' } } },

  // --- AKT 1: SỰ BIẾN MẤT CỦA NHỮNG VỊ VUA (c05 - c08) ---
  { t: C.c05.start, bg: 'capetown_dawn', from: 3, dim: 0.25, params: { typewriter: { text: 'AKT I · GANSBAAI — WELTHAUPTSTADT DER HAIE', at: 0.25, cps: 28 }, lower: { k: 'SÜDAFRIKA · NAHE KAPSTADT', m: 'GANSBAAI', s: 'Jahrzehntelang der berühmteste Hotspot der Weißen Haie', at: 1.0, until: 6.2 } } },
  { t: at('c05', 'Touristen'), bg: 'img_gw_boat_gansbaai', dim: 0.18, zoom: [1.02, 1.12], params: { badge: 'GANSBAAI · KÄFIGTAUCHEN' } },
  { t: at('c05', 'Stahlkäfigen'), bg: 'gw_cage2', from: 4, dim: 0.18, params: { badge: 'STAHLKÄFIG · FREIES MEER' } },
  { t: at('c05', 'Forscher'), bg: 'gw_cage3', from: 6, dim: 0.24, params: { lower: { k: 'FORSCHUNG', m: 'HUNDERTE GPS-SENDER', s: 'Jede Bewegung vor der Küste lückenlos erfasst', at: 0.3 } } },
  { t: at('c05', 'garantiert'), bg: 'img_gw_gansbaai', dim: 0.18, zoom: [1.03, 1.14], params: { badge: 'GANSBAAI · SÜDAFRIKA' } },

  // c06: "Doch im Jahr 2017..." -> Sightings Plunge Line Chart
  { t: C.c06.start, graphic: 'orca-gps-map', bg: null, dim: 0, params: { mode: 'chart' } },

  // c07: "Die GPS-Daten zeigten ein bizarres Bild..." -> Animated South Africa GPS Escape Map + Deep Panic
  { t: C.c07.start, graphic: 'orca-gps-map', bg: null, dim: 0, params: { mode: 'map' } },
  { t: at('c07', 'monatelang'), bg: 'storm_ocean', from: 5, dim: 0.36, params: { lower: { k: 'FLUCHTREAKTION', m: 'SPITZENRAUBTIER IN BLANKER PANIK', s: 'Monatelang kein einziger Weißer Hai in der Bucht', color: '#ff4238', at: 0.3 } } },

  // c08: "Denn in den Gewässern..." -> Wild Orcas approaching
  { t: C.c08.start, bg: 'orca_wild', from: 20, dim: 0.25, params: { stamp: { text: 'NEUES KOMMANDO', color: 'gold', size: 112, at: 0.6 } } },
  // Chapter Card Akt II
  { t: C.c08.end + 0.15, bg: 'tablebay_waves', from: 6, dim: 0.50, params: { chapterCard: { kicker: 'AKT II · DIE JÄGER', title: 'PORT & STARBOARD', sub: 'Zwei männliche Orcas — sechs Tonnen pure Strategie' } } },

  // --- AKT 2: CHÂN DUNG KẺ ĐI SĂN (c09 - c11) ---
  { t: C.c09.start, bg: 'orca_uw', from: 4, dim: 0.24, params: { stats: [{ val: '9 METER', lbl: 'KÖRPERLÄNGE', at: 0.6 }, { val: '6 TONNEN', lbl: 'KAMPFGEWICHT', warn: true, at: 2.0 }] } },
  { t: at('c09', 'unverwechselbaren'), graphic: 'orca-dossier', bg: null, dim: 0, params: { mode: 'fins' } },

  // c10: Pods vs Einzelgänger-Duo + Prey Escalation Ladder
  { t: C.c10.start, bg: 'img_orca_hunt2', dim: 0.22, zoom: [1.02, 1.12], params: { lower: { k: 'NORMALFALL', m: 'ORCA-PODS (FAMILIENVERBÄNDE)', s: 'Spezialisiert auf Lachs, Robben oder Großwale', at: 0.4 } } },
  { t: at('c10', 'Robben'), bg: 'seal_surf', from: 0, dim: 0.20, params: { badge: 'BEUTESPEKTRUM · ORCAS' } },
  { t: at('c10', 'Doch'), bg: 'img_orca_noaa', dim: 0.28, zoom: [1.02, 1.14], params: { lower: { k: 'AUSNAHMEFALL SÜDAFRIKA', m: 'ZWEI-MANN-SPEZIALKOMMANDO', s: 'Einzelgänger-Partner auf der Jagd nach Spitzenraubtieren', color: '#ff4238', at: 0.3 } } },
  { t: at('c10', 'Beuteliste'), graphic: 'orca-dossier', bg: null, dim: 0, media: { sevengill: 'img_sevengill', bronze: 'img_bronze_whaler', gw: 'img_gw_gansbaai' }, params: { mode: 'prey' } },

  // c11: Intelligence + Size & Mass Comparison (5m/2t vs 9m/6t)
  { t: C.c11.start, bg: 'img_orca_hunt1', dim: 0.22, zoom: [1.02, 1.13], params: { lower: { k: 'INTELLIGENZ', m: 'STRATEGISCH & LERNFÄHIG', s: 'Keine blinden Killermaschinen — präzise Taktiker', at: 0.5 } } },
  { t: at('c11', 'Wenn'), bg: 'img_gw_breach', dim: 0.22, zoom: [1.02, 1.14], params: { badge: 'WEISSER HAI · ROHE GEWALT' } },
  { t: at('c11', 'Port'), graphic: 'orca-dossier', bg: null, dim: 0, params: { mode: 'scale' } },
  // Chapter Card Akt III
  { t: C.c11.end + 0.15, bg: 'drone_ocean_dark', from: 2, dim: 0.52, params: { chapterCard: { kicker: 'AKT III · DIE TAKTIK', title: 'CHIRURGISCHE JAGD', sub: 'Zangenbewegung, tonische Immobilität — und ein 2-Minuten-Rekord' } } },

  // --- AKT 3: CHIẾN THUẬT PHẪU THUẬT & KỶ LỤC 2 PHÚT (c12 - c16) ---
  { t: C.c12.start, bg: 'shark_teeth_2', from: 4, dim: 0.26, params: { stats: [{ val: '2 TONNEN', lbl: 'GEGNER', at: 0.3 }, { val: '300 ZÄHNE', lbl: 'TÖDLICHES GEBISS', warn: true, at: 1.8 }] } },
  { t: at('c12', 'Jahre'), bg: 'cliff_drone', from: 3, dim: 0.26, params: { badge: 'MOSSEL BAY · SÜDAFRIKA' } },
  { t: at('c12', 'zweitausendzweiundzwanzig'), bg: 'drone_ocean_dark', from: 4, dim: 0.28, params: { hudFrame: true, typewriter: { text: 'MOSSEL BAY — MAI 2022 · DROHNEN-DURCHBRUCH', at: 0.2, cps: 26 }, badge: 'TAKTIK ERSTMALS GEFILMT' } },

  // c13: Top-Down Pincer Movement Tactical Simulation
  { t: C.c13.start, graphic: 'orca-tactics', bg: null, dim: 0, params: { mode: 'pincer' } },

  // c14: "Das Ziel ist nicht, den Hai totzubeißen. Das Ziel ist es, ihn auf den Rücken zu drehen."
  { t: C.c14.start, bg: 'gw_play', from: 10, dim: 0.36, params: { stamp: { text: 'AUF DEN RÜCKEN', color: 'gold', size: 118, sub: 'DAS EIGENTLICHE ZIEL DES ANGRIFFS', at: 1.8 } } },

  // c15: Tonic Immobility 180° Flip + Oxygen Drop Simulation
  { t: C.c15.start, graphic: 'orca-tactics', bg: null, dim: 0, params: { mode: 'tonic' } },

  // c16: Starboard Solo June 2023 (< 2 Minutes Stopwatch!)
  { t: C.c16.start, bg: 'img_orca_wild', dim: 0.24, focus: [0.66, 0.66], zoom: [1.06, 1.20], params: { typewriter: { text: 'JUNI 2023 · MOSSEL BAY · SOLO-ANGRIFF', at: 0.35, cps: 26 }, lower: { k: 'NEUER REKORD', m: 'STARBOARD JAGT ALLEIN', s: 'Ohne Partner gegen einen 2,5 m Weißen Hai', color: '#ff4238', at: 1.2 } } },
  { t: at('c16', 'Völlig'), graphic: 'orca-tactics', bg: 'drone_ocean_dark', from: 8, dim: 0.42, params: { mode: 'stopwatch' } },
  // Chapter Card Akt IV
  { t: C.c16.end + 0.15, bg: 'deep_rays', from: 1, dim: 0.54, params: { chapterCard: { kicker: 'AKT IV · BIOCHEMIE & KULTUR', title: 'WARUM NUR DIE LEBER?', sub: 'Ein schwimmender Öltank voller Energie — und lernende Räuber' } } },

  // --- AKT 4: GIẢI MÃ KHOA HỌC & VĂN HÓA ORCA (c17 - c20) ---
  { t: C.c17.start, bg: 'diver_abyss', from: 8, dim: 0.30, params: { lower: { k: 'DAS RÄTSEL', m: '2 TONNEN FLEISCH BLEIBEN LIEGEN', s: 'Warum fressen die Orcas ausschließlich ein einziges Organ?', at: 0.5 } } },

  // c18: Shark Liver Anatomy X-Ray (30% Body Weight + Squalene)
  { t: C.c18.start, graphic: 'orca-liver-xray', bg: null, dim: 0, media: { shark: 'img_gw_terry' }, params: { mode: 'liver' } },

  // c19: Energy Jackpot (Orca calories + Feinschmecker des Ozeans)
  { t: C.c19.start, bg: 'orca_wild', from: 32.5, dim: 0.22, params: { stats: [{ val: '6 TONNEN', lbl: 'ORCA-MASSE', at: 0.3 }, { val: '200.000+ kcal', lbl: 'TAGESBEDARF (SCHÄTZUNG)', at: 1.6 }] } },
  { t: at('c19', 'Äquivalent'), bg: 'deep_rays', from: 3, dim: 0.30, params: { lower: { k: 'MAXIMALE EFFIZIENZ', m: 'ENERGIERIEGEL IN KLEINWAGEN-GRÖSSE', s: 'Keine Gräten · Keine zähe Haut · Reines Fett & Energie', at: 0.3 } } },
  { t: at('c19', 'Port'), bg: 'img_orca_jump', dim: 0.24, zoom: [1.02, 1.14], params: { lower: { k: 'FAZIT', m: 'DIE EFFIZIENTESTEN FEINSCHMECKER DES OZEANS', color: '#ffb627', at: 0.5 } } },

  // c20: Orca Culture & Knowledge Transmission
  { t: C.c20.start, bg: 'whales_surface', from: 2, dim: 0.26, params: { lower: { k: 'ORCA-KULTUR', m: 'JAGDTECHNIKEN ÜBER GENERATIONEN', s: 'Orcas beobachten einander und geben Strategien aktiv weiter', at: 0.6 } } },
  { t: at('c20', 'Mittlerweile'), graphic: 'orca-liver-xray', bg: null, dim: 0, params: { mode: 'culture' } },
  // Chapter Card Akt V
  { t: C.c20.end + 0.15, bg: 'capetown_aerial', from: 0, dim: 0.52, params: { chapterCard: { kicker: 'AKT V · DIE FOLGEN', title: 'EINE KÜSTE IM UMBRUCH', sub: 'Was passiert, wenn der König der Meere plötzlich fehlt?' } } },

  // --- AKT 5: HỆ QUẢ SINH THÁI & BINGE-LOOP (c21 - c23 + END SCREEN) ---
  { t: C.c21.start, graphic: 'orca-ecosystem', bg: null, dim: 0, params: { mode: 'cascade' } },
  { t: at('c21', 'Robbenkolonien'), bg: 'img_seals_duiker', dim: 0.18, zoom: [1.02, 1.13], params: { badge: 'DUIKER ISLAND · SÜDAFRIKA' } },
  { t: at('c21', 'kleinere'), bg: 'shark_reef_wild', from: 4, dim: 0.20, params: { badge: 'NEUES REVIER · KÜSTENHAIE' } },
  { t: at('c21', 'Zwei'), bg: 'seals_colony', from: 3, dim: 0.26, params: { lower: { k: 'ÖKOLOGISCHER UMBAU', m: 'ZWEI WALE VERÄNDERN EINE GANZE KÜSTE', color: '#ffb627', at: 0.2 } } },

  // c22: Twist -> "Orcas sind biologisch gesehen gar keine Killerwale. Sie sind die größten Delfine der Welt."
  { t: C.c22.start, graphic: 'orca-ecosystem', bg: 'delfin_ocean', from: 4, dim: 0.44, params: { mode: 'dolphin' } },

  // c23: Binge-Loop Outro -> Dolphins in action!
  { t: C.c23.start, bg: 'delfin_pod', from: 4, dim: 0.22, params: { lower: { k: 'NÄCHSTES VIDEO', m: 'WAS DELFINE WIRKLICH ABZIEHEN', s: 'Die kleineren Verwandten der Orcas haben es faustdick hinter den Flossen…', color: '#40daff', at: 1.5 } } },
  { t: at('c23', 'ganz'), bg: 'delfin_top', from: 2, dim: 0.20, params: { badge: 'EPISODE 02 · DELFINE' } },

  // 9.5s YouTube End Screen (clean card slots)
  { t: C.c23.end + 0.15, graphic: 'orca-ecosystem', bg: 'delfin_ocean', from: 12, dim: 0.48, media: { dolphin: 'img_delfin_pod' }, params: { mode: 'endscreen' } },
  { t: TOTAL },
];

seq(timeline);

// =========================================================================
// 3. ÂM THANH & SFX (Bám sát kịch bản: Sóng + Tim đập + Radar + Ngắt nhạc 0.5s + Boom + Orca Call + Stopwatch)
// =========================================================================
const musicIn = round(C.c04.end + 0.12); // Nhạc investigative pulse vào đúng Title Card PORT & STARBOARD!

// Các đoạn ngắt nhạc kịch tính (comedyDrops / dramatic drops) — 0.45s im trước câu chốt
const comedyDrops = [
  { t: round(at('c22', 'größten')) }, // Cắt nhạc 0.4s ngay trước "größten Delfine der Welt"
];

// Danh sách SFX WAV đặt theo mốc chuẩn (đã đảm bảo cách nhau >= 1.2s)
const shortsSfx = [
  // Cold Open: Tiếng sóng biển trầm + nhịp tim chậm (0:00–0:11)
  { tag: 'ocean_waves', file: `${SFX_DIR}/ocean_waves.wav`, t: 0.0, db: -14 },
  { tag: 'heartbeat', file: `${SFX_DIR}/heartbeat.wav`, t: 2.0, db: -15 },
  // Cold Open: X-Ray forensic incision radar sonar ping
  { tag: 'sonar_ping', file: `${SFX_DIR}/sonar_ping.wav`, t: round(at('c02', 'präzisen')), db: -16 },
  // Cold Open: BOOM sâu ngay sau 0.5s im lặng trước "Seine Leber."
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(C.c03.start - 0.06), db: -12 },
  // Cold Open: Radar ping khi hiện thêm nạn nhân
  { tag: 'sonar_ping', file: `${SFX_DIR}/sonar_ping.wav`, t: round(at('c03', 'nächste')), db: -17 },
  // Title Card PORT & STARBOARD: Tiếng gọi thật của Orca (Public Domain!) + Boom mở màn
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(C.c04.end + 0.10), db: -13 },
  { tag: 'orca_call', file: `${SFX_DIR}/orca_call.wav`, t: round(C.c04.end + 0.45), db: -15 },

  // Akt 1: Chuyển cảnh & biểu đồ lao dốc & GPS panic
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.c05.start), db: -17 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('c06', 'Alle')), db: -14 },
  { tag: 'sonar_ping', file: `${SFX_DIR}/sonar_ping.wav`, t: round(C.c07.start + 0.3), db: -17 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.c08.end + 0.15), db: -16 },

  // Akt 2: Port & Starboard Dossier + Prey Ladder + Scale
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('c09', 'Port')), db: -17 },
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('c09', 'Starboard')), db: -17 },
  { tag: 'thud', file: 'assets/sfx/thud.wav', t: round(at('c10', 'Endgegner')), db: -15 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.c11.end + 0.15), db: -16 },

  // Akt 3: Mossel Bay Drone + Pincer + Tonic Immobility + 2-Minuten Stopwatch!
  { tag: 'sonar_ping', file: `${SFX_DIR}/sonar_ping.wav`, t: round(at('c12', 'zweitausendzweiundzwanzig')), db: -17 },
  { tag: 'thud', file: 'assets/sfx/thud.wav', t: round(at('c13', 'rammt')), db: -15 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('c14', 'Rücken')), db: -14 },
  { tag: 'sonar_ping', file: `${SFX_DIR}/sonar_ping.wav`, t: round(at('c15', 'tonische')), db: -17 },
  { tag: 'riser', file: 'assets/sfx/riser.wav', t: round(at('c16', 'Völlig') - 0.8), db: -16 },
  { tag: 'stopwatch_ticks', file: `${SFX_DIR}/stopwatch_ticks.wav`, t: round(at('c16', 'Völlig') + 0.4), db: -17 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('c16', 'Zwei', 2)), db: -13 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.c16.end + 0.15), db: -16 },

  // Akt 4: Biochemistry 30% Liver + Culture Spread
  { tag: 'ding', file: 'assets/sfx/ding.wav', t: round(at('c18', 'dreißig')), db: -17 },
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('c18', 'Squalen')), db: -17 },
  { tag: 'sonar_ping', file: `${SFX_DIR}/sonar_ping.wav`, t: round(at('c20', 'Kultur')), db: -17 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.c20.end + 0.15), db: -16 },

  // Akt 5: Ecosystem + Largest Dolphin Twist + End Screen
  { tag: 'thud', file: 'assets/sfx/thud.wav', t: round(at('c21', 'explosiv')), db: -16 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('c22', 'größten')), db: -14 },
  { tag: 'orca_call', file: `${SFX_DIR}/orca_call.wav`, t: round(C.c23.end + 0.3), db: -16 },
];

// Kiểm tra mọi file SFX tồn tại
for (const fx of shortsSfx) {
  if (!existsSync(fx.file)) throw new Error(`Thiếu SFX: ${fx.file}`);
}

// =========================================================================
// 4. PROFILE 16:9 WILDE TYPEN LONG-FORM & XUẤT QUIZ_DATA
// =========================================================================
const base = JSON.parse(readFileSync('documentary/profiles/weltkompass/v2.json', 'utf8'));
const profile = {
  palette: {
    bg: '#040a11', bgSoft: '#0a1624', ink: '#f5f8fc', muted: '#9eb5ca',
    accent: '#ffb627', warn: '#ff3b30', paper: '#f4ebdd', desk: '#050b12',
    chipBg: 'rgba(6,13,22,0.82)', captionBg: 'rgba(6,13,22,0.84)', placeholder: '#243140',
  },
  type: { ...base.type, family: "'Plus Jakarta Sans', 'Inter', sans-serif" },
  safe: { x: 84, y: 58 },
  timing: { ...base.timing, fadeIn: 0.4, fadeOut: 1.2 },
  kinds: base.kinds,
  labels: { ...base.labels, delay: 0.12, fadeIn: 0.25 },
  captions: { fade: 0.06, maxChars: 64 },
  look: { vignette: 0.28, editorial: false, sourceLabel: 'Quelle' },
  fonts: {
    title: 'Anton',
    mono: 'JetBrains Mono',
    preload: ['400 120px Anton', "800 54px 'Plus Jakarta Sans'", "700 24px 'JetBrains Mono'"],
  },
  overlays: null,
  texts: {},
  callouts: {},
  sfx: {},
};

const musicFile = `${OUT}/audio/music.mp3`;
if (!existsSync(musicFile)) throw new Error(`Thiếu nhạc nền ${musicFile}. Chạy prepare-audio.mjs trước.`);

const data = {
  audio: {
    sfxVolume: 0.0,
    targetLufs: -14,
    music: {
      file: musicFile,
      volume: 0.22,
      fadeIn: 0,
      fadeOut: 3.0,
      // Nhạc nền tắt hoàn toàn trong Cold Open (nhường chỗ cho sóng biển + tim đập + 0.5s ngắt nhạc trước "Seine Leber"),
      // rồi mở mượt từ Title Card PORT & STARBOARD!
      filter: `volume='if(lt(t,${musicIn}),0,min(1,(t-${musicIn})/1.4))':eval=frame`,
    },
    duck: { threshold: 0.035, ratio: 3.4, attack: 25, release: 550 },
    voice: cues.map(({ id, file }) => ({ scene: id, file, delay: 0, volume: 1 })),
    shortsSfx,
  },
  doc: {
    episodeId: SLUG,
    title: 'Warum selbst Weiße Haie vor diesen zwei Orcas fliehen',
    channelId: 'wilde-typen',
    styleVersion: 'long-v1',
    language: 'de-DE',
    mode: 'final',
    fps: 30,
    total: TOTAL,
    estimatedTiming: false,
    portrait: false, // 1920x1080 LANDSCAPE 16:9!
    profile,
    assets,
    scripts: [`../scripts/wilde-typen/${SLUG}/graphics/orca-gfx.js`],
    cues: cues.map(({ id, start, end, hasFile, estimated }) => ({ id, start, end, hasFile, estimated })),
    shots,
    captions: [], // Long-form 16:9 không burn phụ đề cứng che đồ hoạ — dùng tệp .de.srt riêng cho YouTube CC
    comedyDrops,
    sfx: [],
  },
};

mkdirSync(OUT, { recursive: true });
writeFileSync(`${OUT}/${SLUG}.js`, `window.QUIZ_DATA = ${JSON.stringify(data)};\n`);

// =========================================================================
// 5. XUẤT PHỤ ĐỀ .de.srt KHỚP TIMELINE CUỐI (Bắt buộc theo CLAUDE.md)
// =========================================================================
function fmtSrt(t) {
  const ms = Math.max(0, Math.round(t * 1000));
  const hh = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const mm = String(Math.floor(ms / 60000) % 60).padStart(2, '0');
  const ss = String(Math.floor(ms / 1000) % 60).padStart(2, '0');
  const mmm = String(ms % 1000).padStart(3, '0');
  return `${hh}:${mm}:${ss},${mmm}`;
}
function wrap2(text, width = 42) {
  if (text.length <= width) return text;
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ' && (best === -1 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return best > 0 ? text.slice(0, best) + '\n' + text.slice(best + 1) : text;
}

const srtEntries = [];
for (const cue of cues) {
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    srtEntries.push({
      s: cue.start + cur[0].start,
      e: cue.start + cur.at(-1).end,
      t: cur.map((w) => w.text).join(' '),
    });
    cur = [];
  };
  for (const w of cue.words) {
    const joined = [...cur.map((x) => x.text), w.text].join(' ');
    if (cur.length && (joined.length > 82 || (w.end - cur[0].start) > 5.8)) flush();
    cur.push(w);
    if (/[.!?…]$/.test(w.text) || (/[,;:–—]$/.test(w.text) && cur.map((x) => x.text).join(' ').length > 48)) flush();
  }
  flush();
}
// Gộp dòng quá ngắn & chống chồng nhau
const merged = [];
for (const row of srtEntries) {
  const prev = merged.at(-1);
  if (prev && (row.e - row.s) < 0.85 && (row.s - prev.e) < 0.45 && (prev.t.length + 1 + row.t.length) <= 84) {
    prev.e = row.e;
    prev.t = `${prev.t} ${row.t}`;
  } else {
    merged.push({ ...row });
  }
}
for (let i = 0; i < merged.length; i++) {
  const nxt = merged[i + 1]?.s ?? (merged[i].e + 1);
  merged[i].e = Math.min(Math.max(merged[i].e, Math.min(merged[i].s + 0.9, nxt - 0.04)), nxt - 0.04);
}
const srtText = merged.map((r, i) => `${i + 1}\n${fmtSrt(r.s)} --> ${fmtSrt(r.e)}\n${wrap2(r.t)}\n`).join('\n');
const srtPath = `${OUT}/${SLUG}.de.srt`;
writeFileSync(srtPath, srtText, 'utf8');

console.log(`✔ ${OUT}/${SLUG}.js`);
console.log(`✔ ${srtPath} (${merged.length} dòng phụ đề · kết thúc ${fmtSrt(merged.at(-1).e)})`);
console.log(`Tổng thời lượng: ${TOTAL.toFixed(1)}s (${Math.floor(TOTAL / 60)}:${String(Math.round(TOTAL % 60)).padStart(2, '0')}) · ${shots.length} cảnh · ${shortsSfx.length} SFX`);
console.log('\n--- MỐC CHƯƠNG YOUTUBE ---');
const chapters = [
  ['0:00', 'Der Fund am Strand von Gansbaai'],
  [fmtCh(C.c05.start), 'Akt 1: Das Verschwinden der Weißen Haie'],
  [fmtCh(C.c08.end + 0.15), 'Akt 2: Port & Starboard – Das Spezialkommando'],
  [fmtCh(C.c11.end + 0.15), 'Akt 3: Zangenbewegung, Starre & 2-Minuten-Rekord'],
  [fmtCh(C.c16.end + 0.15), 'Akt 4: Warum nur die Leber? (Biochemie & Kultur)'],
  [fmtCh(C.c20.end + 0.15), 'Akt 5: Das neue Ökosystem & der Delfin-Twist'],
];
for (const [ts, title] of chapters) console.log(`${ts} ${title}`);

function fmtCh(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
