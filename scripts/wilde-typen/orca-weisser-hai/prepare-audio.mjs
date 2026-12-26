import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const sfxDir = 'audio/wilde-typen/orca-weisser-hai/sfx';
const outAud = 'out/wilde-typen/orca-weisser-hai/audio';
mkdirSync(sfxDir, { recursive: true });
mkdirSync(outAud, { recursive: true });

const ff = (args) => execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);

// 1. Ocean waves (from CC BY-SA 4.0 real surf recording)
if (!existsSync(join(sfxDir, 'ocean_waves.wav'))) {
  ff(['-i', join(sfxDir, 'raw_surf.ogg'), '-ss', '2', '-t', '14', '-af', 'lowpass=f=900,highpass=f=45,afade=t=in:d=0.6,afade=t=out:st=12:d=2,volume=-6dB', '-ar', '48000', '-ac', '2', join(sfxDir, 'ocean_waves.wav')]);
}
// 2. Real wild Orca hydrophone call (Public Domain Killer_whale_simple.ogg)
if (!existsSync(join(sfxDir, 'orca_call.wav'))) {
  ff(['-i', join(sfxDir, 'raw_orca.ogg'), '-ss', '0.2', '-t', '2.4', '-af', 'highpass=f=180,lowpass=f=5500,afade=t=in:d=0.08,afade=t=out:st=1.9:d=0.5,loudnorm=I=-18:TP=-2', '-ar', '48000', '-ac', '2', join(sfxDir, 'orca_call.wav')]);
}
// 3. Cold radar / sonar ping (CC BY-SA 3.0 Sonar_pings.ogg)
if (!existsSync(join(sfxDir, 'sonar_ping.wav'))) {
  ff(['-i', join(sfxDir, 'raw_sonar.ogg'), '-ss', '0', '-t', '1.3', '-af', 'highpass=f=300,afade=t=in:d=0.02,afade=t=out:st=0.8:d=0.5,loudnorm=I=-18:TP=-2', '-ar', '48000', '-ac', '2', join(sfxDir, 'sonar_ping.wav')]);
}
// 4. Deep cinematic sub-bass boom (assets/sfx/thud.wav + 56->32 Hz sub drop)
ff([
  '-i', 'assets/sfx/thud.wav',
  '-f', 'lavfi', '-i', "aevalsrc='0.75*sin(2*PI*(56-24*min(t/1.1,1))*t)*exp(-2.6*t)':s=48000:d=1.6",
  '-filter_complex', '[0:a]aresample=48000,lowpass=f=180,volume=1.1[a];[1:a]aformat=channel_layouts=stereo[b];[a][b]amix=inputs=2:normalize=0,afade=t=out:st=1.2:d=0.4,alimiter=limit=0.9',
  '-ar', '48000', '-ac', '2', join(sfxDir, 'deep_boom.wav'),
]);
// 5. Low documentary heartbeat (11s slow lub-dub ~55 BPM)
ff([
  '-f', 'lavfi', '-i', "aevalsrc='0.75*(sin(2*PI*58*t)*exp(-18*mod(t,1.1))+0.55*sin(2*PI*52*t)*exp(-20*mod(t+0.82,1.1))*gte(mod(t,1.1),0.26))':s=48000:d=11",
  '-af', 'lowpass=f=140,afade=t=in:d=0.4,afade=t=out:st=9.5:d=1.5',
  '-ar', '48000', '-ac', '2', join(sfxDir, 'heartbeat.wav'),
]);
// 6. Stopwatch ticks (6s rhythmic ticks from CC0 assets/sfx/tick.wav every 0.5s)
const tmpTick = join(sfxDir, '_tick05.wav');
ff(['-i', 'assets/sfx/tick.wav', '-af', 'apad=whole_dur=0.5,atrim=0:0.5', '-ar', '48000', '-ac', '2', tmpTick]);
ff(['-stream_loop', '11', '-i', tmpTick, '-t', '6.0', '-af', 'afade=t=in:d=0.1,afade=t=out:st=5.3:d=0.7', '-ar', '48000', '-ac', '2', join(sfxDir, 'stopwatch_ticks.wav')]);
unlinkSync(tmpTick);
// 7. Seamless ~10 min crossfaded documentary music track from Ovrsoull Investigative Pulse (Pixabay, no Content ID)
const srcMus = 'audio/wilde-typen/schuhschnabel/ovrsoull-investigative-pulse-454726.mp3';
ff([
  '-i', srcMus, '-i', srcMus, '-i', srcMus, '-i', srcMus,
  '-filter_complex',
  '[0:a]atrim=start=12:end=175,asetpts=PTS-STARTPTS[m0];[1:a]atrim=start=18:end=175,asetpts=PTS-STARTPTS[m1];[2:a]atrim=start=18:end=175,asetpts=PTS-STARTPTS[m2];[3:a]atrim=start=18:end=175,asetpts=PTS-STARTPTS[m3];[m0][m1]acrossfade=d=4:c1=tri:c2=tri[a1];[a1][m2]acrossfade=d=4:c1=tri:c2=tri[a2];[a2][m3]acrossfade=d=4:c1=tri:c2=tri[out]',
  '-map', '[out]', '-ar', '48000', '-ac', '2', '-b:a', '192k', join(outAud, 'music.mp3'),
]);
console.log('ALL SFX + MUSIC READY!');
