// Builder 16:9 Long-form cho Wilde Typen EP02: Das Nilpferd (Der Panzer Afrikas)
//   node scripts/wilde-typen/nilpferd-panzer-afrikas/build.mjs
// Xuất:
//   - out/wilde-typen/nilpferd-panzer-afrikas/nilpferd-panzer-afrikas.js     (window.QUIZ_DATA cho documentary/index.html & tools/render.mjs)
//   - out/wilde-typen/nilpferd-panzer-afrikas/nilpferd-panzer-afrikas.de.srt (phụ đề khớp timeline cuối, chữ số chuẩn Duden)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const SLUG = 'nilpferd-panzer-afrikas';
const DIR = `scripts/wilde-typen/${SLUG}`;
const OUT = `out/wilde-typen/${SLUG}`;
const VOICE_DIR = `audio/wilde-typen/${SLUG}`;
const SFX_DIR = `audio/wilde-typen/${SLUG}/sfx`;
const NILPFERD_SFX = 'audio/wilde-typen/nilpferd';
const ORCA_SFX = 'audio/wilde-typen/orca-weisser-hai/sfx';
const BROLL = `images/documentary/${SLUG}/broll`;
const COMMONS = `images/documentary/${SLUG}/commons`;
const ORCA_BROLL = 'images/documentary/orca-weisser-hai/broll';
const ORCA_COMMONS = 'images/documentary/orca-weisser-hai/commons';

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
const jobs = [...md.matchAll(/^### (v\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)]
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

// Khoảng nghỉ điện ảnh giữa các cue (khớp 100% với prepare-audio.mjs)
const cueGaps = {
  v001: 0.45,
  v002: 0.62,
  v003: 3.15, // Title Card: DER PANZER AFRIKAS
  v004: 0.48, v005: 0.48, v006: 0.48, v007: 0.48, v008: 0.50, v009: 0.48,
  v010: 2.75, // Chapter Card II: KEIN SCHWIMMER
  v011: 0.48, v012: 0.48, v013: 0.50, v014: 0.48, v015: 0.48, v016: 0.50,
  v017: 2.75, // Chapter Card III: DAS TÖDLICHSTE GEBISS
  v018: 0.48, v019: 0.48, v020: 0.52, v021: 0.48, v022: 0.52, v023: 0.48,
  v024: 2.75, // Chapter Card IV: LÖWEN, MENSCHEN & KOLUMBIEN
  v025: 0.48, v026: 0.50, v027: 0.48, v028: 0.50,
  v029: 2.55, // Chapter Card FAZIT: DER UNANGEFOCHTENE BOSS
  v030: 0.48,
  v031: 0.65,
  v032: 0.00,
};

let cursor = 1.15; // 1.15s tiếng hà mã thật + gió thảo nguyên mở màn Cold Open trước khi giọng Joerg cất lên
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
const TOTAL = round(C.v032.end + END_SCREEN_DUR);

// 2. Danh mục Asset (Video 1080p+ Pixabay/Commons, Evidence Frame 1920x1080, Ảnh 4K Commons)
const assetDefs = {
  // Video Pixabay 1080p/4K (Pixabay Content License — không bắt buộc credit trên màn hình, ghi đầy đủ vào sources.md)
  hippo_wetland: { file: `${BROLL}/hippo_wetland.mp4`, video: true },
  hippo_grazing: { file: `${BROLL}/hippo_grazing.mp4`, video: true },
  hippo_underwater_pix: { file: `${BROLL}/hippo_underwater_pix.mp4`, video: true },
  hippo_mouth_river: { file: `${BROLL}/hippo_mouth_river.mp4`, video: true },
  hippo_skin_herd: { file: `${BROLL}/hippo_skin_herd.mp4`, video: true },
  hippo_submerged: { file: `${BROLL}/hippo_submerged.mp4`, video: true },
  hippo_splash: { file: `${BROLL}/hippo_splash.mp4`, video: true },
  hippo_diving: { file: `${BROLL}/hippo_diving.mp4`, video: true },
  hippo_yawn_water: { file: `${BROLL}/hippo_yawn_water.mp4`, video: true },
  hippo_walking_land: { file: `${BROLL}/hippo_walking_land.mp4`, video: true },
  hippo_surface: { file: `${BROLL}/hippo_surface.mp4`, video: true },
  hippo_savanna_zebra: { file: `${BROLL}/hippo_savanna_zebra.mp4`, video: true },
  lion_pair_walk: { file: `${BROLL}/lion_pair_walk.mp4`, video: true },
  lion_closeup: { file: `${BROLL}/lion_closeup.mp4`, video: true },
  lion_pride_rock: { file: `${BROLL}/lion_pride_rock.mp4`, video: true },
  lion_pride_grass: { file: `${BROLL}/lion_pride_grass.mp4`, video: true },
  leopard_dusk: { file: `${BROLL}/leopard_dusk.mp4`, video: true },
  leopard_wild: { file: `${BROLL}/leopard_wild.mp4`, video: true },
  hyena_waterhole: { file: `${BROLL}/hyena_waterhole.mp4`, video: true },
  croc_swim: { file: `${BROLL}/croc_swim.mp4`, video: true },
  croc_jaw_bank: { file: `${BROLL}/croc_jaw_bank.mp4`, video: true },
  croc_drone: { file: `${BROLL}/croc_drone.mp4`, video: true },
  croc_pair: { file: `${BROLL}/croc_pair.mp4`, video: true },
  zebra_savanna: { file: `${BROLL}/zebra_savanna.mp4`, video: true },
  gnu_sunset: { file: `${BROLL}/gnu_sunset.mp4`, video: true },
  gnu_drought_drone: { file: `${BROLL}/gnu_drought_drone.mp4`, video: true },
  drought_river: { file: `${BROLL}/drought_river.mp4`, video: true },
  drought_sandbar: { file: `${BROLL}/drought_sandbar.mp4`, video: true },
  south_america_river: { file: `${BROLL}/south_america_river.mp4`, video: true },
  wooden_boat_river: { file: `${BROLL}/wooden_boat_river.mp4`, video: true },
  manatee_swim: { file: `${BROLL}/manatee_swim.mp4`, video: true },

  // Video Wikimedia Commons 1080p/4K (có credit CC BY-SA bắt buộc)
  cm_hippo_vocal: { file: `${BROLL}/cm_hippo_vocal.mp4`, video: true, credit: 'Kent Wang · CC BY-SA 2.0' },
  cm_hippo_nile: { file: `${BROLL}/cm_hippo_nile.mp4`, video: true, credit: 'Chapelle musa · CC BY-SA 4.0' },
  cm_hippo_baby_rain: { file: `${BROLL}/cm_hippo_baby_rain.mp4`, video: true, credit: 'Giles Laurent · CC BY-SA 4.0' },

  // Video Evidence 1920×1080 (khung 1180×664 đặt gọn x=84,y=174 trên nền tối cho hippo-evidence)
  ev_uw_walk: { file: `${BROLL}/ev_uw_walk_framed.mp4`, video: true },
  ev_uw_jog: { file: `${BROLL}/ev_uw_jog_framed.mp4`, video: true },
  ev_poop_spray: { file: `${BROLL}/ev_poop_spray_framed.mp4`, video: true },
  ev_poop_tobu: { file: `${BROLL}/ev_poop_tobu_framed.mp4`, video: true },
  ev_melon_toss: { file: `${BROLL}/ev_melon_toss_framed.mp4`, video: true },
  ev_melon_pov: { file: `${BROLL}/ev_melon_pov_framed.mp4`, video: true },
  ev_croc_panic: { file: `${BROLL}/ev_croc_panic_framed.mp4`, video: true },
  ev_croc_chew: { file: `${BROLL}/ev_croc_chew_framed.mp4`, video: true },

  // Video tái sử dụng từ tập EP01 Orca (so sánh hải cẩu v004 + cầu nối End Screen v032 Port & Starboard)
  seal_surf: { file: `${ORCA_BROLL}/seal_surf.mp4`, video: true },
  gw_cage1: { file: `${ORCA_BROLL}/gw_cage1.mp4`, video: true, credit: 'Gremly Media · CC BY 3.0' },
  orca_wild: { file: `${ORCA_BROLL}/orca_wild.mp4`, video: true, credit: 'Fair Projects · CC BY 3.0' },

  // Ảnh tư liệu 4K–8K Wikimedia Commons & Pixabay
  img_hippo_yawn_swart: { file: `${COMMONS}/hippo_yawn_swart.jpg`, video: false, credit: 'Martie Swart · CC BY 2.0' },
  img_hippo_yawn_dupont: { file: `${COMMONS}/hippo_yawn_dupont.jpg`, video: false, credit: 'Bernard DUPONT · CC BY-SA 2.0' },
  img_hippo_yawn_kilby: { file: `${COMMONS}/hippo_yawn_kilby.jpg`, video: false, credit: 'Eric Kilby · CC BY-SA 2.0' },
  img_hippo_skull: { file: `${COMMONS}/hippo_skull.jpg`, video: false, credit: 'Raul654 · CC BY-SA 3.0' },
  img_hippo_croc_kruger: { file: `${COMMONS}/hippo_croc_kruger.jpg`, video: false, credit: 'Bjørn Christian Tørrissen · CC BY-SA 4.0' },
  img_hippo_chobe: { file: `${COMMONS}/hippo_chobe.jpg`, video: false, credit: 'Diego Delso · CC BY-SA 4.0' },
  img_hippo_serengeti: { file: `${COMMONS}/hippo_serengeti.jpg`, video: false, credit: 'Charles J. Sharp · CC BY-SA 4.0' },
  img_hippo_portrait: { file: `${COMMONS}/hippo_portrait.jpg`, video: false, credit: 'Muhammad Mahdi Karim · CC BY-SA 4.0' },
  img_hippo_colombia: { file: `${COMMONS}/hippo_colombia.jpg`, video: false, credit: 'Alvaro Morales Ríos · CC BY-SA 4.0' },
  img_hacienda_napoles: { file: `${COMMONS}/hacienda_napoles.jpg`, video: false, credit: 'Arrasaris · CC BY-SA 4.0' },
  img_magdalena_river: { file: `${COMMONS}/magdalena_river.jpg`, video: false, credit: 'J.J.P. Santiago · CC BY-SA 4.0' },
  img_nile_croc_kafue: { file: `${COMMONS}/nile_croc_kafue.jpg`, video: false, credit: 'Timothy A. Gonsalves · CC BY-SA 4.0' },
  img_manatee_pd: { file: `${COMMONS}/manatee_pd.jpg`, video: false, credit: 'USFWS · Public Domain' },
  img_pink_skin: { file: 'images/documentary/nilpferd/photos/pink_skin.jpg', video: false },
  img_orca_fin2: { file: `${ORCA_COMMONS}/orca_fin_02.jpg`, video: false, credit: 'Ronnie Robertson · CC BY-SA 2.0' },
};

const assets = {};
for (const [id, def] of Object.entries(assetDefs)) {
  if (!existsSync(def.file)) throw new Error(`Thiếu asset ${id}: ${def.file}`);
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
  if (e - s < 0.7) throw new Error(`Shot quá ngắn (${s}–${e}): ${spec.graphic || spec.bg}`);
  const id = `s${String(shots.length + 1).padStart(2, '0')}`;
  const bgAsset = spec.bg ? assets[spec.bg] : null;
  let from = spec.from ?? 0;
  let rate = spec.rate ?? 1;
  let loop = Boolean(spec.loop);
  if (bgAsset?.video) {
    const need = (e - s) * rate;
    if (need > bgAsset.vdur - 0.15) {
      from = 0;
      const slowRate = (bgAsset.vdur - 0.15) / (e - s);
      if (slowRate >= 0.62) {
        rate = slowRate;
      } else {
        rate = 0.85;
        loop = true;
      }
    } else if (from + need > bgAsset.vdur - 0.15) {
      from = Math.max(0, bgAsset.vdur - need - 0.2);
    }
  }
  const media = {};
  if (spec.media) {
    for (const [k, aid] of Object.entries(spec.media)) media[k] = assets[aid];
  }
  const isEvidence = spec.graphic === 'hippo-evidence';
  shots.push({
    id,
    kind: 'graphic',
    graphic: spec.graphic || 'hippo-cinema',
    start: s,
    end: e,
    transition: spec.transition || { id: 'cut', type: 'cut' },
    flags: [],
    bg: spec.bg || null,
    bgDim: spec.dim ?? (isEvidence ? 0 : 0.20),
    clipFrom: round(from),
    rate: round(rate),
    vdur: bgAsset?.vdur ?? null,
    loop,
    focalPoint: spec.focus || [0.5, 0.5],
    motion: {
      zoom: spec.zoom || (isEvidence ? [1.0, 1.0] : (bgAsset?.video ? [1.0, 1.04] : [1.02, 1.13])),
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

function seq(list) {
  for (let i = 0; i < list.length - 1; i++) addShot(list[i].t, list[i + 1].t, list[i]);
}

// =========================================================================
// PHÂN CẢNH CHI TIẾT (COLD OPEN + 4 CHƯƠNG + FAZIT + END SCREEN)
// =========================================================================
const timeline = [
  // --- HOOK (v001 - v003 + Title Card): nhịp cắt sắc 2.8-5.5s ---
  { t: 0.0, bg: 'lion_pair_walk', from: 0, dim: 0.24, params: { hudFrame: true, typewriter: { text: 'AFRIKA · DIE GEFÄHRLICHSTEN TIERE', at: 0.45, cps: 26 } } },
  { t: at('v001', 'Leoparden'), bg: 'leopard_dusk', from: 1, dim: 0.22, params: { badge: 'RAUBTIERE · SAVANNE' } },
  { t: at('v001', 'Nilkrokodile'), bg: 'croc_jaw_bank', from: 0, dim: 0.22, params: { badge: 'NILKROKODIL' } },
  { t: at('v001', 'Doch'), bg: 'hippo_wetland', from: 0, dim: 0.20, params: { hudFrame: true } },
  { t: at('v001', 'ausgewachsene'), bg: 'hippo_mouth_river', from: 2, dim: 0.22, params: { lower: { k: 'DER WAHRE BOSS AM FLUSS', m: 'SELBST LÖWEN WEICHEN ZURÜCK', at: 0.25 } } },

  // v002: Cartoon vs. ~500 Todesfälle pro Jahr
  { t: C.v002.start, bg: 'hippo_walking_land', from: 2, dim: 0.18, params: { badge: 'REINER PFLANZENFRESSER?' } },
  { t: at('v002', 'trotzdem'), graphic: 'hippo-compare', bg: null, dim: 0, params: { mode: 'deaths', kicker: 'AFRIKA · JÄHRLICHE TODESFÄLLE (SCHÄTZUNG)', title: 'GEFÄHRLICHER ALS JEDES RAUBTIER', sub: 'Mehr menschliche Opfer als Löwen, Hyänen und Weiße Haie zusammen', foot: 'Quellen: BBC Wildlife · National Geographic · Wildtierkonflikt-Statistiken Afrika' } },

  // v003: 3.000 kg Muskelpanzer + 3 câu hỏi mở (Krokodile, Nicht schwimmen, 4 Nilpferde Südamerika) + Title Card
  { t: C.v003.start, bg: 'hippo_yawn_water', from: 4, dim: 0.22, params: { stats: [{ val: '3.000 KG', lbl: 'MUSKELPANZER', warn: true, at: 0.4 }] } },
  { t: at('v003', 'fünf'), bg: 'img_hippo_croc_kruger', dim: 0.22, zoom: [1.02, 1.13], params: { badge: 'KRUGER-NATIONALPARK · SÜDAFRIKA' } },
  { t: at('v003', 'wieso'), bg: 'hippo_underwater_pix', from: 4, dim: 0.22, params: { badge: 'KANN NICHT SCHWIMMEN' } },
  { t: at('v003', 'vier'), bg: 'img_hippo_colombia', dim: 0.24, zoom: [1.02, 1.12], params: { lower: { k: 'SÜDAMERIKA', m: '4 NILPFERDE IN KOLUMBIEN', s: 'Wie ein privater Zoo ein ganzes Land in Atem hält', at: 0.2 } } },
  // Title Card
  { t: C.v003.end + 0.12, bg: 'hippo_savanna_zebra', from: 0, dim: 0.44, params: { titleCard: { kicker: 'WILDE TYPEN · DOKUMENTATION', title: 'DER PANZER AFRIKAS', sub: 'WARUM SELBST LÖWEN UND KROKODILE VOR DEM NILPFERD FLIEHEN' } } },

  // --- KAPITEL 1 · DER MYTHOS VOM TRÄGEN RIESEN (v004 - v010) ---
  { t: C.v004.start, bg: 'hippo_walking_land', from: 12, dim: 0.22, params: { typewriter: { text: 'KAPITEL I · DER MYTHOS VOM TRÄGEN RIESEN', at: 0.2, cps: 28 }, badge: 'KAPITEL I' } },
  { t: at('v004', 'Speck'), bg: 'seal_surf', from: 0, dim: 0.22, params: { lower: { k: 'DER IRRTUM', m: 'KEINE DICKE SPECKSCHICHT', s: 'Anders als bei Walrossen oder Seehunden', at: 0.2 } } },

  // v005: 1-2 VW Golf + 5 cm Hautpanzer
  { t: C.v005.start, graphic: 'hippo-compare', bg: null, dim: 0, params: { mode: 'mass', kicker: 'BIOLOGISCHE KENNDATEN · HIPPOPOTAMUS AMPHIBIUS', title: 'EIN LEBENDER MUSKELPANZER', sub: 'Fast die gesamte Masse besteht aus extrem dichter Muskulatur und massiven Knochen' } },
  { t: at('v005', 'Darüber'), bg: 'hippo_skin_herd', from: 1, dim: 0.20, params: { stats: [{ val: '5 CM', lbl: 'HAUTDICKE', warn: true, at: 0.6 }], lower: { k: 'NATÜRLICHER SCHUTZ', m: 'DICKER ALS EIN LKW-REIFENPROFIL', at: 2.2 } } },

  // v006: Löwen-Fangzähne chancenlos
  { t: C.v006.start, bg: 'lion_closeup', from: 2, dim: 0.22, params: { badge: 'SAVANNEN-RAUBTIER' } },
  { t: at('v006', 'gesundes'), bg: 'img_hippo_serengeti', dim: 0.22, zoom: [1.02, 1.13], params: { lower: { k: 'UNVERWUNDBAR', m: 'GEBROCHENER KIEFER STATT MAHLZEIT', color: '#ff4238', at: 0.4 } } },

  // v007: 30 km/h Sprint an Land
  { t: C.v007.start, bg: 'hippo_splash', from: 2, dim: 0.20, params: { stats: [{ val: '30 KM/H', lbl: 'SPRINT AN LAND', warn: true, at: 1.4 }] } },
  { t: at('v007', 'schneller'), bg: 'gnu_sunset', from: 2, dim: 0.24, params: { lower: { k: 'GESCHWINDIGKEIT', m: 'SCHNELLER ALS EIN MENSCH SPRINTET', at: 0.2 } } },

  // v008: Zwei Kleinwagen + Tödliche Regel (Rückweg ins Wasser)
  { t: C.v008.start, bg: 'hippo_wetland', from: 1, dim: 0.22, params: { badge: 'ERSTAUNLICH WENDIG' } },
  { t: at('v008', 'Regel'), bg: 'cm_hippo_nile', from: 2, dim: 0.26, params: { lower: { k: 'TÖDLICHE SAVANNEN-REGEL', m: 'NIEMALS DEN WEG INS WASSER BLOCKIEREN', s: 'Das Wasser ist sein sicherer Hafen — jedes Hindernis wird aus dem Weg geräumt', color: '#ff4238', at: 0.3 } } },

  // v009: 16 Stunden im Wasser + 40 kg Gras nachts
  { t: C.v009.start, bg: 'hippo_submerged', from: 2, dim: 0.18, params: { stats: [{ val: '16 STD.', lbl: 'TÄGLICH IM WASSER', at: 0.4 }] } },
  { t: at('v009', 'Sonnenuntergang'), bg: 'hippo_grazing', from: 2, dim: 0.18, params: { stats: [{ val: '40 KG', lbl: 'GRAS PRO NACHT', at: 1.2 }], badge: 'REINER VEGETARIER' } },

  // v010: Übergang Konstruktionsfehler + Chapter Card II
  { t: C.v010.start, bg: 'hippo_surface', from: 2, dim: 0.26, params: { stamp: { text: 'KONSTRUKTIONSFEHLER?', color: 'gold', size: 102, sub: 'ZWEI DRITTEL DES LEBENS IM WASSER', at: 2.2 } } },
  { t: C.v010.end + 0.15, bg: 'hippo_underwater_pix', from: 12, dim: 0.50, params: { chapterCard: { kicker: 'KAPITEL II · BIOMECHANIK & CHEMIE', title: 'KEIN SCHWIMMER', sub: 'Unterwasser-Jogging, eigene Sonnencreme — und der berüchtigte Kot-Propeller' } } },

  // --- KAPITEL 2 · WARUM DAS NILPFERD NICHT SCHWIMMEN KANN (v011 - v017) ---
  { t: C.v011.start, bg: 'hippo_diving', from: 1, dim: 0.24, params: { stamp: { text: 'KANN NICHT SCHWIMMEN', color: 'red', size: 108, at: 1.5 } } },
  { t: at('v011', 'Knochen'), graphic: 'hippo-anatomy', bg: null, dim: 0, params: { mode: 'punting', kicker: 'BIOMECHANIK · KNOCHENDICHTE', title: 'ZU SCHWER FÜR DIE OBERFLÄCHE' } },

  // v012: Evidence clips — Unterwasser-Jogging!
  { t: C.v012.start, graphic: 'hippo-evidence', bg: 'ev_uw_walk', dim: 0, params: { kicker: 'FELDAUFNAHME · UNTERWASSER-FORTBEWEGUNG', tag: 'PUNTING-TECHNIK', title: 'JOGGEN AM FLUSSBODEN', desc: 'Statt zu schwimmen drücken sich Nilpferde kraftvoll mit kurzen Beinen vom Grund ab.', bullets: [{ k: 'PRINZIP', v: 'Zeitlupen-Hüpfen unter Wasser' }, { k: 'VORTEIL', v: 'Sicherer Halt selbst gegen starke Strömung' }] } },
  { t: at('v012', 'Britische'), graphic: 'hippo-evidence', bg: 'ev_uw_jog', dim: 0, params: { kicker: 'FORSCHUNG · VERMESSEN IN LONDON', tag: 'BIOMECHANIK', title: 'KRAFTVOLLES ABSTOSSEN', desc: 'Britische Forscher in London haben diese einzigartige Gangart am Flussboden genau vermessen.', bullets: [{ k: 'KNOCHEN', v: 'Extrem schwer & massiv (kein Auftrieb)' }, { k: 'TEMPO', v: 'Mühelose Steuerung am Grund' }] } },

  // v013: 5 Minuten Luft anhalten + Schlaf-Reflex
  { t: C.v013.start, bg: 'hippo_underwater_pix', from: 18, dim: 0.20, params: { stats: [{ val: '5 MIN.', lbl: 'LUFT ANHALTEN', at: 0.4 }], badge: 'WASSERDICHT VERSCHLOSSEN' } },
  { t: at('v013', 'Schlaf'), bg: 'hippo_submerged', from: 8, dim: 0.22, params: { lower: { k: 'ANGEBORENER REFLEX', m: 'AUFTAUCHEN IM SCHLAF', s: 'Atmet automatisch tief ein und taucht wieder ab — ohne richtig aufzuwachen', at: 0.5 } } },

  // v014: Afrikanische Sonne + Mythos Blut schwitzen
  { t: C.v014.start, bg: 'hippo_skin_herd', from: 4, dim: 0.20, params: { badge: 'PRALLE SONNE · AFRIKA' } },
  { t: at('v014', 'Poren'), bg: 'img_pink_skin', dim: 0.24, zoom: [1.03, 1.14], params: { lower: { k: 'JAHRHUNDERTEALTER MYTHOS', m: '„BLUT SCHWITZEN“?', s: 'Eine rötliche Flüssigkeit quillt direkt aus den Hautporen', color: '#ff4238', at: 0.4 } } },

  // v015: 2004 Japanische Chemiker · Hipposudorsäure
  { t: C.v015.start, graphic: 'hippo-anatomy', bg: null, dim: 0, media: { skin: 'img_pink_skin' }, params: { mode: 'bloodsweat', kicker: 'CHEMIE-DURCHBRUCH · 2004', title: 'DAS GEHEIMNIS DER ROTEN HAUT' } },

  // v016: Sonnencreme + Antibakteriell im Schlammwasser
  { t: C.v016.start, bg: 'cm_hippo_nile', from: 10, dim: 0.22, params: { stats: [{ val: 'UV-SCHUTZ', lbl: 'EIGENE SONNENCREME', at: 0.6 }, { val: 'ANTISEPTISCH', lbl: 'TÖTET BAKTERIEN AB', warn: true, at: 3.4 }] } },
  { t: at('v016', 'Kampfwunden'), bg: 'img_hippo_chobe', dim: 0.20, zoom: [1.02, 1.12], params: { badge: 'CHOBE RIVER · BOTSUANA' } },

  // v017: Kot-Propeller (Evidence Clips!) + Chapter Card III
  { t: C.v017.start, graphic: 'hippo-evidence', bg: 'ev_poop_spray', dim: 0, params: { kicker: 'VERHALTEN · REVIERMARKIERUNG', tag: 'WARNZEICHEN', title: 'DER KOT-PROPELLER', desc: 'Der kurze, abgeflachte Schwanz rotiert wie ein Propeller und verteilt Kot meterweit.', bullets: [{ k: 'REICHWEITE', v: 'Mehrere Meter in alle Richtungen' }, { k: 'BOTSCHAFT', v: 'Unmissverständliches Revier-Warnschild' }] } },
  { t: at('v017', 'charmant'), graphic: 'hippo-evidence', bg: 'ev_poop_tobu', dim: 0, params: { kicker: 'VERHALTEN · REVIERMARKIERUNG', tag: 'DER GEGENPOL', title: 'DIE WAHRE WAFFE SITZT VORNE', desc: 'Nicht charmant — aber nur der harmlose Vorbote für das tödlichste Gebiss Afrikas.', bullets: [{ k: 'ABSCHRECKUNG', v: 'Klares Signal an Rivalen im Fluss' }, { k: 'NÄCHSTER SCHRITT', v: '150° Kieferöffnung & 50 cm Eckzähne' }] } },
  { t: C.v017.end + 0.15, bg: 'hippo_mouth_river', from: 10, dim: 0.50, params: { chapterCard: { kicker: 'KAPITEL III · DIE WAFFE', title: 'DAS TÖDLICHSTE GEBISS', sub: '150 Grad Kieferwinkel, 50 Zentimeter Elfenbein — und 8.100 Newton Beißkraft' } } },

  // --- KAPITEL 3 · DAS TÖDLICHSTE GEBISS AFRIKAS (v018 - v024) ---
  { t: C.v018.start, bg: 'hippo_yawn_water', from: 14, dim: 0.22, params: { lower: { k: 'SAFARI-IRRTUM', m: 'KEIN HARMLOSES GÄHNEN', s: 'Sondern die unmissverständlichste Drohgebärde der gesamten Tierwelt', color: '#ff4238', at: 1.5 } } },
  { t: at('v018', 'Kiefer'), bg: 'img_hippo_yawn_swart', dim: 0.20, zoom: [1.02, 1.14], params: { stats: [{ val: '150 GRAD', lbl: 'KIEFERÖFFNUNG', warn: true, at: 0.5 }] } },

  // v019: Schädel + 50 cm Elfenbein-Eckzähne
  { t: C.v019.start, graphic: 'hippo-anatomy', bg: null, dim: 0, media: { skull: 'img_hippo_skull' }, params: { mode: 'jaw', kicker: 'ANATOMIE · WAFFENSYSTEM', title: '50 ZENTIMETER ELFENBEIN-DOLCHE' } },
  { t: at('v019', 'Grasfressen'), bg: 'img_hippo_yawn_kilby', dim: 0.20, zoom: [1.03, 1.14], params: { lower: { k: 'REINE KAMPFWAFFE', m: 'ZUM GRASFRESSEN VÖLLIG UNNÖTIG', s: 'Selbstschärfende Dolche — ausschließlich für Revierkämpfe', at: 0.3 } } },

  // v020: 8.100 Newton + Wassermelone Evidence + Holzboote
  { t: C.v020.start, graphic: 'hippo-compare', bg: null, dim: 0, params: { mode: 'bite', kicker: 'BIOMECHANIK · BEISSKRAFT-VERGLEICH', title: 'RUND 8.100 NEWTON BEISSKRAFT', sub: 'Fast dreimal so stark wie ein ausgewachsener afrikanischer Löwe', foot: 'Quellen: National Geographic / Brady Barr Beißkraft-Messungen' } },
  { t: at('v020', 'Wassermelone'), graphic: 'hippo-evidence', bg: 'ev_melon_toss', dim: 0, params: { kicker: 'DEMONSTRATION · 8.100 NEWTON', tag: 'ROHE GEWALT', title: 'WIE EIN TROCKENER KEKS', desc: 'Eine ganze Wassermelone zerplatzt mit einem einzigen Schließen der Kiefer.', bullets: [{ k: 'KRAFT', v: '~8.100 Newton (~1.800 PSI)' }, { k: 'HOLZBOOTE', v: 'Können mit einem Biss durchbrochen werden' }] } },
  { t: at('v020', 'Holzboote'), bg: 'wooden_boat_river', from: 2, dim: 0.28, params: { stamp: { text: 'EIN BISS REICHT', color: 'red', size: 112, sub: 'SELBST STABILE HOLZBOOTE BRECHEN', at: 0.3 } } },

  // v021: Nilpferde & 5-Meter Nilkrokodile
  { t: C.v021.start, bg: 'croc_swim', from: 2, dim: 0.20, params: { badge: 'SELBER FLUSS · AFRIKA' } },
  { t: at('v021', 'ausgewachsenes'), bg: 'img_nile_croc_kafue', dim: 0.20, zoom: [1.02, 1.13], params: { stats: [{ val: '5 METER', lbl: 'NILKROKODIL', at: 0.3 }], badge: 'KAFUE RIVER · SAMBIA' } },
  { t: at('v021', 'Gnus'), bg: 'zebra_savanna', from: 1, dim: 0.18, params: { badge: 'BEUTE DES KROKODILS' } },

  // v022: Hackordnung kippt + Mutter mit Jungtier + Baby kaut am Krokodil (Evidence!)
  { t: C.v022.start, bg: 'img_hippo_croc_kruger', dim: 0.20, zoom: [1.02, 1.13], params: { lower: { k: 'KRUGER-NATIONALPARK', m: 'DIE HACKORDNUNG IM FLUSS KIPPT', s: 'Krokodile drücken sich still ans Ufer oder tauchen sofort ab', at: 0.5 } } },
  { t: at('v022', 'Bulle'), bg: 'cm_hippo_baby_rain', from: 2, dim: 0.18, params: { badge: 'QUEEN ELIZABETH NP · UGANDA' } },
  { t: at('v022', 'Manche'), graphic: 'hippo-evidence', bg: 'ev_croc_chew', dim: 0, params: { kicker: 'FELDAUFNAHME · FLUSS-HIERARCHIE', tag: 'KEIN WIDERSPRUCH', title: 'BABY KAUT AM KROKODIL', desc: 'Das riesige Krokodil hält stoisch still — denn die wütende Mutter steht nur zwei Meter entfernt.', bullets: [{ k: 'RISIKO', v: 'Gegen eine Nilpferd-Mutter chancenlos' }, { k: 'RESULTAT', v: 'Das Krokodil erträgt es regungslos' }] } },

  // v023: Trockenzeit & Territorium
  { t: C.v023.start, bg: 'drought_river', from: 2, dim: 0.26, params: { typewriter: { text: 'TROCKENZEIT · KAMPF UM JEDEN QUADRATMETER', at: 0.3, cps: 28 }, lower: { k: 'DER WAHRE GRUND', m: 'REINES TERRITORIUM', s: 'Keine blutrünstigen Monster — sondern harter Überlebenskampf im schrumpfenden Fluss', at: 2.2 } } },
  { t: at('v023', 'Bullen'), bg: 'cm_hippo_vocal', from: 0, dim: 0.20, params: { badge: 'REVIERKAMPF · SÜDAFRIKA' } },

  // v024: Lieber zu früh angreifen + Cliffhanger Löwen & Südamerika + Chapter Card IV
  { t: C.v024.start, bg: 'drought_sandbar', from: 2, dim: 0.26, params: { lower: { k: 'ÜBERLEBENSREGEL', m: 'LIEBER EINMAL ZU FRÜH ANGREIFEN', at: 0.6 } } },
  { t: at('v024', 'Rudel'), bg: 'lion_pride_grass', from: 4, dim: 0.22, params: { badge: 'KONFRONTATION · LÖWENRUDEL' } },
  { t: at('v024', 'Ökosystem'), bg: 'gnu_drought_drone', from: 0, dim: 0.26, params: { badge: 'AM ANDEREN ENDE DER WELT' } },
  { t: C.v024.end + 0.15, bg: 'south_america_river', from: 2, dim: 0.50, params: { chapterCard: { kicker: 'KAPITEL IV · KONFLIKT & INVASION', title: 'LÖWEN, MENSCHEN & KOLUMBIEN', sub: 'Warum Großkatzen abdrehen — und wie 4 Nilpferde Südamerika erobern' } } },

  // --- KAPITEL 4 · LÖWEN, MENSCHEN & KOLUMBIEN (v025 - v029) ---
  { t: C.v025.start, bg: 'lion_pride_rock', from: 2, dim: 0.22, params: { stats: [{ val: '1 LÖWE', lbl: 'PRAKTISCH KEINE CHANCE', warn: true, at: 0.4 }] } },
  { t: at('v025', 'Rudel'), bg: 'lion_pair_walk', from: 0, dim: 0.22, params: { badge: 'NACHTJAGD · LÖWENRUDEL' } },
  { t: at('v025', 'direkte'), bg: 'hippo_splash', from: 10, dim: 0.22, params: { lower: { k: 'IM WASSER UNSCHLAGBAR', m: 'GROSSKATZEN DREHEN AB', s: 'Sobald das Nilpferd den Fluss erreicht, endet fast jede Jagd', at: 0.3 } } },

  // v026: Menschen im Alltag — Fischer im Einbaum & Dämmerung
  { t: C.v026.start, bg: 'wooden_boat_river', from: 8, dim: 0.26, params: { typewriter: { text: 'ALLTAG AM FLUSS · KONFLIKT MIT MENSCHEN', at: 0.25, cps: 28 } } },
  { t: at('v026', 'Dämmerung'), bg: 'hippo_surface', from: 6, dim: 0.26, params: { lower: { k: 'GEFAHR IM DUNKELN', m: 'GEWICHT EINES LIEFERWAGENS', s: 'Versehentliche Begegnungen am Ufer lassen keine zweite Chance', color: '#ff4238', at: 0.4 } } },

  // v027: Kolumbien — Pablo Escobar 1980er -> 4 Nilpferde -> 1993 zurückgelassen
  { t: C.v027.start, bg: 'img_hacienda_napoles', dim: 0.24, zoom: [1.02, 1.13], params: { typewriter: { text: 'KOLUMBIEN · 1980ER JAHRE', at: 0.25, cps: 26 }, badge: 'PUERTO TRIUNFO · ANTIOQUIA' } },
  { t: at('v027', 'vier'), bg: 'img_hippo_colombia', dim: 0.20, zoom: [1.02, 1.13], params: { stats: [{ val: '4 TIERE', lbl: 'AUS DEN USA IMPORTIERT', at: 0.3 }] } },
  { t: at('v027', 'neunzehnhundertdreiundneunzig'), bg: 'south_america_river', from: 6, dim: 0.26, params: { stats: [{ val: '1993', lbl: 'IM PRIVATSEE ZURÜCKGELASSEN', warn: true, at: 0.3 }] } },

  // v028: Tropisches Paradies -> 4 auf über 160 wilde Nilpferde am Río Magdalena
  { t: C.v028.start, graphic: 'hippo-colombia', bg: null, dim: 0, params: { kicker: 'POPULATIONS-EXPLOSION · KOLUMBIEN', title: 'VON 4 AUF ÜBER 160 WILDE NILPFERDE' } },
  { t: at('v028', 'Magdalena'), bg: 'img_magdalena_river', dim: 0.22, zoom: [1.02, 1.13], params: { badge: 'RÍO MAGDALENA · KOLUMBIEN', lower: { k: 'AUSBREITUNG', m: 'ENTLANG DES MAGDALENA-FLUSSES', s: 'Über 160 wilde Tiere ohne einen einzigen natürlichen Feind', at: 0.25 } } },

  // v029: Biologen-Dilemma: Seekühe verdrängt, Kot, Fischer, Sterilisation vs. Abschuss + Chapter Card Fazit
  { t: C.v029.start, bg: 'manatee_swim', from: 5, dim: 0.20, params: { lower: { k: 'BEDROHTE ARTEN', m: 'EINHEIMISCHE SEEKÜHE VERDRÄNGT', s: 'Massive Kotmengen verändern die Wasserqualität der Flüsse', color: '#ff4238', at: 1.5 } } },
  { t: at('v029', 'doppelt'), bg: 'img_manatee_pd', dim: 0.22, zoom: [1.02, 1.12], params: { stats: [{ val: '2× SCHNELLER', lbl: 'VERMEHRUNG ALS IN AFRIKA', warn: true, at: 0.4 }] } },
  { t: at('v029', 'diskutiert'), bg: 'img_hippo_chobe', dim: 0.24, zoom: [1.02, 1.13], params: { lower: { k: 'ÖKOLOGISCHES DILEMMA', m: 'STERILISATION, UMSIEDLUNG ODER ABSCHUSS?', at: 0.3 } } },
  { t: C.v029.end + 0.15, bg: 'img_hippo_portrait', dim: 0.48, zoom: [1.02, 1.10], params: { chapterCard: { kicker: 'FAZIT', title: 'DER UNANGEFOCHTENE BOSS', sub: 'Das vielleicht größte Missverständnis der modernen Naturwelt' } } },

  // --- FAZIT & BINGE-LOOP BRIDGE TO EP01 PORT & STARBOARD (v030 - v032 + End Screen) ---
  { t: C.v030.start, bg: 'img_hippo_portrait', dim: 0.22, zoom: [1.03, 1.13], params: { lower: { k: 'REALITÄT STATT POSTKARTE', m: 'HOCHSPEZIALISIERTE ÜBERLEBENSMASCHINE', at: 0.8 } } },
  { t: at('v030', 'Muskelmasse'), bg: 'img_hippo_yawn_dupont', dim: 0.20, zoom: [1.02, 1.13], params: { stats: [{ val: '3 TONNEN', lbl: 'MUSKELMASSE', at: 0.2 }, { val: '50 CM', lbl: 'ELFENBEIN-DOLCHE', warn: true, at: 2.2 }] } },

  { t: C.v031.start, bg: 'hippo_savanna_zebra', from: 0, dim: 0.20, params: { badge: 'PURE PRÄSENZ' } },
  { t: at('v031', 'Krokodile'), bg: 'croc_drone', from: 0, dim: 0.20, params: { badge: 'KONTROLLE ÜBER DEN FLUSS' } },
  { t: at('v031', 'faszinierendsten'), bg: 'hippo_wetland', from: 0, dim: 0.20, params: { lower: { k: 'RESPEKT', m: 'EINES DER FASZINIERENDSTEN TIERE DER ERDE', at: 0.3 } } },

  // v032: Bridge from African River -> Open Ocean -> Port & Starboard!
  { t: C.v032.start, bg: 'hippo_mouth_river', from: 0, dim: 0.22, params: { lower: { k: 'AFRIKAS FLÜSSE', m: 'EIN UNANGEFOCHTENER BOSS', at: 0.3 } } },
  { t: at('v032', 'offene'), bg: 'gw_cage1', from: 6, dim: 0.24, params: { lower: { k: 'UND IM OFFENEN MEER?', m: 'SELBST WEISSE HAIE IN PANISCHER FLUCHT', color: '#40daff', at: 0.6 } } },
  { t: at('v032', 'Port'), bg: 'orca_wild', from: 4, dim: 0.22, params: { lower: { k: 'JETZT IM NÄCHSTEN VIDEO', m: 'PORT & STARBOARD · DIE ORCAS', s: 'Die wahre Geschichte über zwei Wale, die ganze Küsten veränderten', color: '#ffb627', at: 0.2 } } },

  // 9.5s YouTube End Screen (clean slot for clickable EP01 video card)
  { t: C.v032.end + 0.15, graphic: 'hippo-endscreen', bg: 'orca_wild', from: 16, dim: 0.48, media: { orca: 'img_orca_fin2' }, params: {} },
  { t: TOTAL },
];

seq(timeline);

// =========================================================================
// 3. ÂM THANH & SFX (Bám sát hành vi thật & các điểm chốt kịch bản, cách nhau >= 1.2s)
// =========================================================================
const musicIn = round(C.v003.end + 0.12); // Nhạc nền vào mượt ngay tại Title Card DER PANZER AFRIKAS!

const comedyDrops = [
  { t: round(at('v002', 'fünfhundert')) },   // Cắt trắng 0.4s ngay trước cú sốc "fünfhundert menschliche Todesfälle"
  { t: round(at('v011', 'gar')) },           // Cắt trắng 0.4s ngay trước twist "gar nicht schwimmen"
  { t: round(at('v020', 'achttausendeinhundert')) }, // Cắt trắng 0.4s ngay trước "achttausendeinhundert Newton"
  { t: round(at('v032', 'offene')) },        // Cắt trắng 0.4s ngay trước chuyển cảnh đại dương sang Orcas
];

const shortsSfx = [
  // Cold Open: Tiếng hà mã rống thật + gió/sông thảo nguyên
  { tag: 'hippo_roar', file: `${SFX_DIR}/hippo_roar.wav`, t: 0.05, db: -12 },
  { tag: 'savanna_ambience', file: `${SFX_DIR}/savanna_ambience.wav`, t: 0.45, db: -16 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('v002', 'fünfhundert') - 0.04), db: -13 },
  // Title Card DER PANZER AFRIKAS: Boom + Wild South Africa Hippo Vocalisation (CC BY-SA 2.0)
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(C.v003.end + 0.10), db: -13 },
  { tag: 'hippo_vocal_wild', file: existsSync(`${SFX_DIR}/hippo_vocal_wild.wav`) ? `${SFX_DIR}/hippo_vocal_wild.wav` : `${SFX_DIR}/hippo_roar.wav`, t: round(C.v003.end + 0.55), db: -15 },

  // Kapitel 1: Gewicht, 5 cm Haut, 30 km/h Sprint
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.v004.start), db: -17 },
  { tag: 'thud', file: 'assets/sfx/thud.wav', t: round(at('v005', 'Golf')), db: -16 },
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('v005', 'fünf')), db: -17 },
  { tag: 'heavy_charge', file: `${SFX_DIR}/heavy_charge.wav`, t: round(at('v007', 'dreißig')), db: -15 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('v008', 'niemals')), db: -15 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.v010.end + 0.15), db: -16 },

  // Kapitel 2: Không biết bơi, chạy đáy sông, Hipposudorsäure, Kot-Propeller
  { tag: 'thud', file: 'assets/sfx/thud.wav', t: round(at('v011', 'Stein')), db: -15 },
  { tag: 'underwater_stomp', file: `${NILPFERD_SFX}/underwater-stomp.wav`, t: round(at('v012', 'joggen')), db: -14 },
  { tag: 'bloop', file: 'assets/sfx/bloop.wav', t: round(at('v013', 'fünf')), db: -17 },
  { tag: 'ding', file: 'assets/sfx/ding.wav', t: round(at('v015', 'Hipposudorsäure')), db: -17 },
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('v016', 'Sonnencreme')), db: -17 },
  { tag: 'propeller_spin', file: `${NILPFERD_SFX}/propeller-spin.wav`, t: round(at('v017', 'Propeller')), db: -14 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.v017.end + 0.15), db: -16 },

  // Kapitel 3: 150° Kiefer, 50 cm Dolche, 8.100 N + Wassermelone Crunch + Krokodil-Baby
  { tag: 'riser', file: 'assets/sfx/riser.wav', t: round(at('v018', 'einhundertfünfzig') - 0.7), db: -16 },
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('v019', 'fünfzig')), db: -17 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('v020', 'achttausendeinhundert') - 0.04), db: -13 },
  { tag: 'watermelon_crunch', file: `${NILPFERD_SFX}/watermelon-crunch.wav`, t: round(at('v020', 'zerplatzt')), db: -13 },
  { tag: 'bloop', file: 'assets/sfx/bloop.wav', t: round(at('v022', 'herumkauen')), db: -16 },
  { tag: 'hippo_roar', file: `${SFX_DIR}/hippo_roar.wav`, t: round(at('v023', 'Bullen')), db: -15 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.v024.end + 0.15), db: -16 },

  // Kapitel 4: Löwen, Alltag am Fluss, Pablo Escobar Kolumbien 4 -> 160+
  { tag: 'thud', file: 'assets/sfx/thud.wav', t: round(at('v025', 'abdrehen')), db: -16 },
  { tag: 'pop', file: 'assets/sfx/pop.wav', t: round(at('v027', 'vier')), db: -17 },
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('v028', 'einhundertsechzig')), db: -14 },
  { tag: 'whoosh', file: 'assets/sfx/whoosh.wav', t: round(C.v029.end + 0.15), db: -16 },

  // Fazit & Bridge to Port & Starboard
  { tag: 'deep_boom', file: `${SFX_DIR}/deep_boom.wav`, t: round(at('v032', 'offene') - 0.04), db: -14 },
  { tag: 'orca_call', file: `${ORCA_SFX}/orca_call.wav`, t: round(C.v032.end + 0.35), db: -15 },
];

for (const fx of shortsSfx) {
  if (!existsSync(fx.file)) throw new Error(`Thiếu SFX: ${fx.file}`);
}

// =========================================================================
// 4. PROFILE 16:9 WILDE TYPEN LONG-FORM & XUẤT QUIZ_DATA
// =========================================================================
const base = JSON.parse(readFileSync('documentary/profiles/weltkompass/v2.json', 'utf8'));
const profile = {
  palette: {
    bg: '#04090f', bgSoft: '#0a1522', ink: '#f6f7f9', muted: '#9eb5ca',
    accent: '#ffb627', warn: '#ff4238', paper: '#f4ebdd', desk: '#050b12',
    chipBg: 'rgba(7,12,18,0.84)', captionBg: 'rgba(7,12,18,0.86)', placeholder: '#243140',
  },
  type: { ...base.type, family: "'Plus Jakarta Sans', 'Inter', sans-serif" },
  safe: { x: 84, y: 58 },
  timing: { ...base.timing, fadeIn: 0.4, fadeOut: 1.2 },
  kinds: base.kinds,
  labels: { ...base.labels, delay: 0.12, fadeIn: 0.25 },
  captions: { fade: 0.06, maxChars: 64 },
  look: { vignette: 0.26, editorial: false, sourceLabel: 'Quelle' },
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
      volume: 0.21,
      fadeIn: 0,
      fadeOut: 3.0,
      filter: `volume='if(lt(t,${musicIn}),0,min(1,(t-${musicIn})/1.4))':eval=frame`,
    },
    duck: { threshold: 0.035, ratio: 3.4, attack: 25, release: 550 },
    voice: cues.map(({ id, file }) => ({ scene: id, file, delay: 0, volume: 1 })),
    shortsSfx,
  },
  doc: {
    episodeId: SLUG,
    title: 'Warum selbst Löwen und Krokodile vor dem Nilpferd fliehen',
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
    scripts: [`../scripts/wilde-typen/${SLUG}/graphics/hippo-gfx.js`],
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
// 5. XUẤT PHỤ ĐỀ .de.srt KHỚP TIMELINE CUỐI (CHUYỂN SỐ CHỮ -> CHỮ SỐ CHUẨN DUDEN)
// =========================================================================
function formatSrtNumbers(text) {
  return text
    .replace(/\bneunzehnhundertachtziger Jahren\b/g, '1980er-Jahren')
    .replace(/\bneunzehnhundertdreiundneunzig\b/g, '1993')
    .replace(/\bzweitausendvier\b/g, '2004')
    .replace(/\bachttausendeinhundert\b/g, '8.100')
    .replace(/\bdreitausend\b/g, '3.000')
    .replace(/\bfünfhundert\b/g, '500')
    .replace(/\beinhundertsechzig\b/g, '160')
    .replace(/\beinhundertfünfzig\b/g, '150')
    .replace(/\bfünfzig Zentimeter\b/g, '50 Zentimeter')
    .replace(/\bvierzig Kilogramm\b/g, '40 Kilogramm')
    .replace(/\bdreißig Kilometer\b/g, '30 Kilometer')
    .replace(/\bsechzehn Stunden\b/g, '16 Stunden')
    .replace(/\bfünf Zentimeter\b/g, '5 Zentimeter')
    .replace(/\bfünf Meter\b/g, '5 Meter')
    .replace(/\bfünf Minuten\b/g, '5 Minuten');
}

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
      t: formatSrtNumbers(cur.map((w) => w.text).join(' ')),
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
  ['0:00', 'Der sanfte Riese, der keiner ist'],
  [fmtCh(C.v004.start), 'Kapitel 1: Der Mythos vom trägen Riesen'],
  [fmtCh(C.v010.end + 0.15), 'Kapitel 2: Warum das Nilpferd nicht schwimmen kann'],
  [fmtCh(C.v017.end + 0.15), 'Kapitel 3: Das tödlichste Gebiss Afrikas'],
  [fmtCh(C.v024.end + 0.15), 'Kapitel 4: Löwen, Menschen & das Erbe in Kolumbien'],
  [fmtCh(C.v029.end + 0.15), 'Fazit: Der unangefochtene Boss'],
];
for (const [ts, title] of chapters) console.log(`${ts} ${title}`);

function fmtCh(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
