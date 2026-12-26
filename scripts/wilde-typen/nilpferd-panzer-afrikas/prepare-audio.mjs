// Chuẩn bị toàn bộ SFX 48 kHz + Nhạc nền Pixabay 2-màu (sạch Content ID) khớp mốc chương thực tế
//   node scripts/wilde-typen/nilpferd-panzer-afrikas/prepare-audio.mjs
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const SLUG = 'nilpferd-panzer-afrikas';
const VOICE_DIR = `audio/wilde-typen/${SLUG}`;
const SFX_DIR = `audio/wilde-typen/${SLUG}/sfx`;
const OUT_AUD = `out/wilde-typen/${SLUG}/audio`;
mkdirSync(SFX_DIR, { recursive: true });
mkdirSync(OUT_AUD, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const ff = (args) => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const dur = (f) => Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim());

// Tính chính xác mốc chuyển Chương khớp 100% với build.mjs
const cueGaps = {
  v001: 0.45, v002: 0.62, v003: 3.15,
  v004: 0.48, v005: 0.48, v006: 0.48, v007: 0.48, v008: 0.50, v009: 0.48, v010: 2.75,
  v011: 0.48, v012: 0.48, v013: 0.50, v014: 0.48, v015: 0.48, v016: 0.50, v017: 2.75,
  v018: 0.48, v019: 0.48, v020: 0.52, v021: 0.48, v022: 0.52, v023: 0.48, v024: 2.75,
  v025: 0.48, v026: 0.50, v027: 0.48, v028: 0.50, v029: 2.55,
  v030: 0.48, v031: 0.65, v032: 0.0,
};
let cur = 1.15;
const C = {};
for (let i = 1; i <= 32; i++) {
  const id = `v${String(i).padStart(3, '0')}`;
  const len = dur(`${VOICE_DIR}/${id}.mp3`);
  C[id] = { start: cur, end: cur + len, len };
  cur += len + (cueGaps[id] ?? 0.48);
}
const totalDur = Math.ceil(C.v032.end + 12);
const kap2Start = C.v010.end + 0.15; // Chapter II: Nicht schwimmen, Punting, Sonnencreme, Kot-Propeller
const kap3Start = C.v017.end + 0.15; // Chapter III: 150° Maul, 8.100 N, Krokodile, Löwen, Kolumbien

console.log(`Timeline music cues: Kap2=${kap2Start.toFixed(1)}s, Kap3=${kap3Start.toFixed(1)}s, Total=${totalDur}s`);

// 1. Deep cinematic sub-bass boom (48 kHz stereo)
ff([
  '-i', 'assets/sfx/thud.wav',
  '-f', 'lavfi', '-i', "aevalsrc='0.78*sin(2*PI*(56-24*min(t/1.1,1))*t)*exp(-2.5*t)':s=48000:d=1.6",
  '-filter_complex', '[0:a]aresample=48000,lowpass=f=180,volume=1.15[a];[1:a]aformat=channel_layouts=stereo[b];[a][b]amix=inputs=2:normalize=0,afade=t=out:st=1.2:d=0.4,alimiter=limit=0.9',
  '-ar', '48000', '-ac', '2', join(SFX_DIR, 'deep_boom.wav'),
]);

// 2. Real Hippo Roar (từ hook-hippo.wav đã kiểm + âm trầm mở rộng cho Cold Open & Title Card)
if (existsSync('audio/wilde-typen/nilpferd/hook-hippo.wav')) {
  ff([
    '-i', 'audio/wilde-typen/nilpferd/hook-hippo.wav',
    '-af', 'aresample=48000,highpass=f=55,afade=t=in:d=0.02,afade=t=out:st=0.44:d=0.08,loudnorm=I=-15:TP=-1.5',
    '-ar', '48000', '-ac', '2', join(SFX_DIR, 'hippo_roar.wav'),
  ]);
}

// 3. Savanna River Ambience (mở màn 10s nhẹ nhàng từ desert-wind CC/clean)
const windSrc = 'audio/documentary/pentagon-release-07/sfx/desert-wind.mp3';
if (existsSync(windSrc)) {
  ff([
    '-i', windSrc, '-ss', '1', '-t', '10',
    '-af', 'lowpass=f=1100,highpass=f=60,afade=t=in:d=0.5,afade=t=out:st=8.2:d=1.8,volume=-8dB',
    '-ar', '48000', '-ac', '2', join(SFX_DIR, 'savanna_ambience.wav'),
  ]);
}

// 4. Heavy hoof/charge rumble (30 km/h sprint SFX synthesized cleanly from thud CC0)
ff([
  '-i', 'assets/sfx/thud.wav',
  '-filter_complex', '[0:a]aresample=48000,lowpass=f=220,apad=whole_dur=0.28,atrim=0:0.28[t1];[t1]aloop=loop=7:size=13440[lp];[lp]atrim=0:2.2,afade=t=in:d=0.25,afade=t=out:st=1.7:d=0.5,volume=0.85',
  '-ar', '48000', '-ac', '2', join(SFX_DIR, 'heavy_charge.wav'),
]);

// 5. Dynamic 2-Act Pixabay Music Bed (100% Content-ID free):
//    - Act 1 (0 -> kap2Start): Ovrsoull Investigative Pulse (Pixabay #454726)
//    - Act 2 (kap2Start -> kap3Start): Yomah Flow of Curiosity (Pixabay #115695)
//    - Act 3 (kap3Start -> end): Ovrsoull Investigative Pulse (Pixabay #454726)
const musDark = 'audio/wilde-typen/schuhschnabel/ovrsoull-investigative-pulse-454726.mp3';
const musCurio = 'audio/documentary/akiya-japan/flow-of-curiosity-115695.mp3';

const seg1Dur = Math.ceil(kap2Start + 2.5);
const seg2Dur = Math.ceil((kap3Start - kap2Start) + 3.0);
const seg3Dur = Math.ceil((totalDur - kap3Start) + 12);

// Build looped clean stems for each segment first
const tmp1 = join(OUT_AUD, '_seg1.wav');
const tmp2 = join(OUT_AUD, '_seg2.wav');
const tmp3 = join(OUT_AUD, '_seg3.wav');

// Seg 1: Dark pulse (~4 min)
ff([
  '-i', musDark, '-i', musDark,
  '-filter_complex',
  `[0:a]atrim=start=12:end=175,asetpts=PTS-STARTPTS[a0];[1:a]atrim=start=18:end=175,asetpts=PTS-STARTPTS[a1];[a0][a1]acrossfade=d=4:c1=tri:c2=tri,atrim=0:${seg1Dur},loudnorm=I=-19:TP=-2[out]`,
  '-map', '[out]', '-ar', '48000', '-ac', '2', tmp1,
]);

// Seg 2: Flow of Curiosity (~2.5-3 min)
ff([
  '-i', musCurio, '-i', musCurio,
  '-filter_complex',
  `[0:a]atrim=start=2:end=126,asetpts=PTS-STARTPTS[b0];[1:a]atrim=start=8:end=126,asetpts=PTS-STARTPTS[b1];[b0][b1]acrossfade=d=3.5:c1=tri:c2=tri,atrim=0:${seg2Dur},loudnorm=I=-19:TP=-2[out]`,
  '-map', '[out]', '-ar', '48000', '-ac', '2', tmp2,
]);

// Seg 3: Dark pulse (~6.5 min)
ff([
  '-i', musDark, '-i', musDark, '-i', musDark,
  '-filter_complex',
  `[0:a]atrim=start=14:end=175,asetpts=PTS-STARTPTS[c0];[1:a]atrim=start=18:end=175,asetpts=PTS-STARTPTS[c1];[2:a]atrim=start=18:end=175,asetpts=PTS-STARTPTS[c2];[c0][c1]acrossfade=d=4:c1=tri:c2=tri[ab];[ab][c2]acrossfade=d=4:c1=tri:c2=tri,atrim=0:${seg3Dur},loudnorm=I=-19:TP=-2[out]`,
  '-map', '[out]', '-ar', '48000', '-ac', '2', tmp3,
]);

// Join Seg 1 -> Seg 2 -> Seg 3 with smooth 2.5s crossfades right at Chapter II & Chapter III!
ff([
  '-i', tmp1, '-i', tmp2, '-i', tmp3,
  '-filter_complex',
  '[0:a][1:a]acrossfade=d=2.5:c1=tri:c2=tri[m12];[m12][2:a]acrossfade=d=2.5:c1=tri:c2=tri[out]',
  '-map', '[out]', '-ar', '48000', '-ac', '2', '-b:a', '192k', join(OUT_AUD, 'music.mp3'),
]);

console.log(`✔ ALL SFX + 2-ACT MUSIC READY -> ${join(OUT_AUD, 'music.mp3')}`);
