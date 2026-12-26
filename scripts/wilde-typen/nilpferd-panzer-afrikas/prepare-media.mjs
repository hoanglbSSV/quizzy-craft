// Tải & chuẩn hóa toàn bộ Media 16:9 (1920x1080 30fps -an) cho tập nilpferd-panzer-afrikas
//   node scripts/wilde-typen/nilpferd-panzer-afrikas/prepare-media.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync, createWriteStream } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const SLUG = 'nilpferd-panzer-afrikas';
const BROLL_DIR = `images/documentary/${SLUG}/broll`;
const COMMONS_DIR = `images/documentary/${SLUG}/commons`;
const RAW_DIR = `out/wilde-typen/${SLUG}/raw-media`;
const SFX_DIR = `audio/wilde-typen/${SLUG}/sfx`;
mkdirSync(BROLL_DIR, { recursive: true });
mkdirSync(COMMONS_DIR, { recursive: true });
mkdirSync(RAW_DIR, { recursive: true });
mkdirSync(SFX_DIR, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const pool = JSON.parse(readFileSync(`scripts/wilde-typen/${SLUG}/broll-pool.json`, 'utf8'));

async function download(url, dest) {
  if (existsSync(dest)) return;
  const r = await fetch(url, { headers: { 'User-Agent': 'WildeTypenDocBuilder/1.0 (https://github.com/wildetypen)' } });
  if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(`${dest}.part`));
  execFileSync('cmd', ['/c', 'move', '/Y', `${dest}.part`.replace(/\//g, '\\'), dest.replace(/\//g, '\\')]);
}

function transcode1080(src, dst) {
  if (existsSync(dst)) return;
  execFileSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', src,
    '-an', '-vf', 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,format=yuv420p',
    '-c:v', 'libx264', '-crf', '20', '-preset', 'fast', '-movflags', '+faststart', dst,
  ]);
}

// 1. Pixabay 1080p/4K videos (selected via visual inspection of contact sheets)
const pixabayPicks = {
  hippo_wetland: 82210,
  hippo_grazing: 109827,
  hippo_underwater_pix: 109828,
  hippo_mouth_river: 109829,
  hippo_skin_herd: 133586,
  hippo_submerged: 202630,
  hippo_splash: 215319,
  hippo_diving: 215369,
  hippo_yawn_water: 216240,
  hippo_walking_land: 216242,
  hippo_surface: 216389,
  hippo_savanna_zebra: 242285,
  lion_pair_walk: 81807,
  lion_closeup: 99890,
  lion_pride_rock: 114145,
  lion_pride_grass: 118221,
  leopard_dusk: 111243,
  leopard_wild: 319748,
  hyena_waterhole: 81456,
  croc_swim: 136331,
  croc_jaw_bank: 173059,
  croc_drone: 214432,
  croc_pair: 217510,
  zebra_savanna: 70859,
  gnu_sunset: 127475,
  gnu_drought_drone: 137616,
  drought_river: 89835,
  drought_sandbar: 128926,
  south_america_river: 73026,
  wooden_boat_river: 71960,
  manatee_swim: 30126,
};

const srcLines = [];
for (const [name, id] of Object.entries(pixabayPicks)) {
  const item = pool[id];
  if (!item) { console.warn(`! Missing Pixabay ID ${id} (${name})`); continue; }
  const raw = join(RAW_DIR, `px_${id}.mp4`);
  const out = join(BROLL_DIR, `${name}.mp4`);
  if (!existsSync(out)) {
    console.log(`[Pixabay] ${name} (#${id})...`);
    await download(item.dl || item.url, raw);
    transcode1080(raw, out);
  }
  srcLines.push(`${name}.mp4\tPixabay #${id}\t${item.user}\t${item.page}`);
}
writeFileSync(join(BROLL_DIR, 'sources.txt'), srcLines.join('\n') + '\n');

// 2. Wikimedia Commons videos & 4K photos via API
async function fetchCommonsFile(title, dest, isVideo = false) {
  if (existsSync(dest)) return null;
  const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|size|mime|extmetadata`;
  const r = await fetch(apiUrl, { headers: { 'User-Agent': 'WildeTypenDocBuilder/1.0 (https://github.com/wildetypen)' } });
  const j = await r.json();
  const page = Object.values(j.query?.pages || {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii?.url) throw new Error(`Commons not found: ${title}`);
  const lic = ii.extmetadata?.LicenseShortName?.value || 'CC';
  const artist = (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ').slice(0, 60);
  console.log(`[Commons] ${title} -> ${dest} (${lic})`);
  if (isVideo) {
    const raw = join(RAW_DIR, dest.split(/[\\/]/).pop().replace('.mp4', '.webm'));
    await download(ii.url, raw);
    transcode1080(raw, dest);
  } else {
    await download(ii.url, dest);
  }
  await new Promise((ok) => setTimeout(ok, 450));
  return { title, url: ii.url, lic, artist, w: ii.width, h: ii.height };
}

const commonsVideos = [
  ['File:Hippopotamuses vocalising in South Africa.webm', join(BROLL_DIR, 'cm_hippo_vocal.mp4')],
  ['File:Hipoppotamus relaxing in the Nile River.webm', join(BROLL_DIR, 'cm_hippo_nile.mp4')],
  ['File:003 Baby Hippopotamus in the rain at Queen Elizabeth National Park Video by Giles Laurent.webm', join(BROLL_DIR, 'cm_hippo_baby_rain.mp4')],
];

for (const [title, dest] of commonsVideos) {
  try { await fetchCommonsFile(title, dest, true); } catch (e) { console.warn(`! Commons video failed ${title}: ${e.message}`); }
}

// Extract real wild hippo vocalisation audio from Kent Wang's CC BY-SA 2.0 South Africa recording!
const vocalRaw = join(RAW_DIR, 'cm_hippo_vocal.webm');
const vocalWav = join(SFX_DIR, 'hippo_vocal_wild.wav');
if (existsSync(vocalRaw) && !existsSync(vocalWav)) {
  try {
    execFileSync(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-y', '-i', vocalRaw, '-t', '4.0',
      '-af', 'highpass=f=60,afade=t=in:d=0.05,afade=t=out:st=3.4:d=0.6,loudnorm=I=-16:TP=-1.5',
      '-ar', '48000', '-ac', '2', vocalWav,
    ]);
    console.log(`✔ Extracted real South Africa hippo vocal SFX -> ${vocalWav}`);
  } catch (e) {
    console.warn(`! Could not extract audio from cm_hippo_vocal: ${e.message}`);
  }
}

const commonsPhotos = [
  ['File:Yawning hippopotamus (28021668971).jpg', join(COMMONS_DIR, 'hippo_yawn_swart.jpg')],
  ['File:Hippo (Hippopotamus amphibius) yawning ... (31187613621).jpg', join(COMMONS_DIR, 'hippo_yawn_dupont.jpg')],
  ['File:Yawning Hippo Twisting.jpg', join(COMMONS_DIR, 'hippo_yawn_kilby.jpg')],
  ['File:Hippo skull dark.jpg', join(COMMONS_DIR, 'hippo_skull.jpg')],
  ['File:Kruger-Park-Hippo-And-Crocodile.jpg', join(COMMONS_DIR, 'hippo_croc_kruger.jpg')],
  ['File:Hipopótamos (Hippopotamus amphibius), parque nacional de Chobe, Botsuana, 2018-07-28, DD 79.jpg', join(COMMONS_DIR, 'hippo_chobe.jpg')],
  ['File:Common hippos (Hippopotamus amphibius kiboko) Serengeti.jpg', join(COMMONS_DIR, 'hippo_serengeti.jpg')],
  ['File:Portrait Hippopotamus in the water.jpg', join(COMMONS_DIR, 'hippo_portrait.jpg')],
  ['File:Hipopótamo Vanessa PTHN.jpg', join(COMMONS_DIR, 'hippo_colombia.jpg')],
  ['File:Parque Temático Hacienda Nápoles - Puerto Triunfo Antioquia.jpg', join(COMMONS_DIR, 'hacienda_napoles.jpg')],
  ['File:Bello horizonte 5.jpg', join(COMMONS_DIR, 'magdalena_river.jpg')],
  ['File:Nile Crocodile Kafue River Bank Zambia Jul23 A7C 05542.jpg', join(COMMONS_DIR, 'nile_croc_kafue.jpg')],
  ['File:Two west Indian manatee trichechus manatus foraging for food.jpg', join(COMMONS_DIR, 'manatee_pd.jpg')],
];

for (const [title, dest] of commonsPhotos) {
  try { await fetchCommonsFile(title, dest, false); } catch (e) { console.warn(`! Commons photo failed ${title}: ${e.message}`); }
}

// 3. Extract clean 16:9 center cinema frame (1044x588 inside 1080x1920) for 4 rare behavioral clips
//    (used inside Documentary Evidence Card windows so they stay razor-sharp!)
const rareClips = [
  ['images/documentary/nilpferd/broll/uw_walk.mp4', join(BROLL_DIR, 'ev_uw_walk.mp4'), 'crop=1036:582:22:604'],
  ['images/documentary/nilpferd/broll/uw_jog.mp4', join(BROLL_DIR, 'ev_uw_jog.mp4'), 'crop=1036:582:22:608'],
  ['images/documentary/nilpferd/broll/poop_spray.mp4', join(BROLL_DIR, 'ev_poop_spray.mp4'), 'crop=1036:582:22:604'],
  ['images/documentary/nilpferd/broll/poop_tobu.mp4', join(BROLL_DIR, 'ev_poop_tobu.mp4'), 'crop=1036:582:22:604'],
  ['images/documentary/nilpferd/broll/melon_toss.mp4', join(BROLL_DIR, 'ev_melon_toss.mp4'), 'crop=1036:582:22:604'],
  ['images/documentary/nilpferd/broll/melon_pov.mp4', join(BROLL_DIR, 'ev_melon_pov.mp4'), 'crop=1036:582:22:610'],
  ['images/documentary/nilpferd/broll/croc_panic.mp4', join(BROLL_DIR, 'ev_croc_panic.mp4'), 'crop=1036:582:22:604'],
  ['images/documentary/nilpferd/broll/croc_chew.mp4', join(BROLL_DIR, 'ev_croc_chew.mp4'), 'crop=1036:582:22:604'],
];
for (const [src, dst, crop] of rareClips) {
  if (!existsSync(src) || existsSync(dst)) continue;
  console.log(`[Evidence 16:9] ${src} -> ${dst}`);
  execFileSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y', '-i', src,
    '-an', '-vf', `${crop},scale=1280:720:flags=lanczos,fps=30,format=yuv420p`,
    '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-movflags', '+faststart', dst,
  ]);
}

console.log('ALL MEDIA READY!');
