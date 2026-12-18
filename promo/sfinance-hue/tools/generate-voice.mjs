import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { existsSync } from 'node:fs';
import { mkdir, writeFile, rename } from 'node:fs/promises';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { voice } from '../sfinance-hue.js';

const voiceId = 'pGapy9MNHCukzJtjavF0'; // TVC Ái Hạnh
const cache = 'out/sfinance-hue/tts';
const output = 'promo/sfinance-hue/audio';
const requested = process.argv.slice(2);
const clips = voice.filter(({ id }) => !requested.length || requested.includes(id));

async function main() {
  if (!process.env.ELEVENLABS_API_KEY) throw new Error('Thiếu ELEVENLABS_API_KEY. Chạy Node với --env-file=.env.');
  if (!clips.length || requested.some((id) => !voice.some((clip) => clip.id === id))) throw new Error('Chọn v01, v02, v03 hoặc v04.');
  await mkdir(cache, { recursive: true });
  await mkdir(output, { recursive: true });
  const client = new ElevenLabsClient();
  for (const clip of clips) {
    const settings = {
      text: clip.text,
      modelId: 'eleven_v4',
      languageCode: 'vi',
      outputFormat: 'mp3_44100_128',
      voiceSettings: { stability: 0.45, similarityBoost: 0.75 },
    };
    const hash = createHash('sha256').update(JSON.stringify([voiceId, settings])).digest('hex').slice(0, 10);
    const raw = join(cache, `${clip.id}-${hash}.mp3`);
    if (!existsSync(raw)) {
      const stream = await client.textToSpeech.convert(voiceId, settings);
      await writeFile(`${raw}.part`, Readable.fromWeb(stream));
      await rename(`${raw}.part`, raw);
    }
    encodeFit(raw, clip.end - clip.start, join(output, `${clip.id}.mp3`));
  }
}

function encodeFit(raw, target, outputFile) {
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
  const duration = Number(execFileSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw]));
  const { stderr, status, error } = spawnSync(ffmpeg, ['-hide_banner', '-i', raw, '-af', 'silencedetect=n=-40dB:d=0.065', '-f', 'null', '-'], { encoding: 'utf8' });
  if (error || status !== 0) throw error || new Error('Không đọc được khoảng lặng của file TTS.');
  const silences = [...stderr.matchAll(/silence_start: (\d+(?:\.\d+)?)[\s\S]*?silence_end: (\d+(?:\.\d+)?)/g)];
  const first = silences[0];
  const last = silences.at(-1);
  const from = first && Number(first[1]) < 0.045 ? Math.max(0, Number(first[2]) - 0.018) : 0;
  const to = last && duration - Number(last[2]) < 0.035 ? Math.min(duration, Number(last[1]) + 0.05) : duration;
  const speed = Math.max(1.05, (to - from) / (target - 0.055));
  if (!Number.isFinite(speed) || to <= from || speed > 1.25) throw new Error(`Cần rút lời hoặc tạo lại ${raw} để khớp khe ${target.toFixed(2)} giây.`);
  const filters = `atrim=start=${from}:end=${to},asetpts=PTS-STARTPTS,atempo=${speed.toFixed(5)},highpass=f=75,loudnorm=I=-17:TP=-2:LRA=6`;
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-af', filters, '-ar', '44100', '-ac', '1', '-b:a', '128k', outputFile]);
  console.log(`${outputFile} · giọng ${((to - from) / speed).toFixed(2)}s / ${target.toFixed(2)}s · x${speed.toFixed(2)}`);
}

main().catch((error) => {
  const detail = error.body?.detail;
  console.error(detail?.message ?? (Array.isArray(detail) ? `ElevenLabs từ chối thông số TTS (${error.statusCode}).` : error.message));
  process.exitCode = 1;
});
