"""Chạy từ gốc repo sau khi render; kiểm tra MP4 và tạo ảnh kiểm tra."""
import hashlib
import json
import pathlib
import re
import subprocess

from PIL import Image, ImageDraw

root = pathlib.Path.cwd()
folder = root / 'out/documentary/roswell-airl-part-1'
video = folder / 'roswell-airl-part-1_landscape.mp4'
if not video.is_file():
    raise SystemExit(f'Chưa có bản xuất: {video}')

probe = json.loads(subprocess.check_output([
    'ffprobe', '-v', 'error', '-show_streams', '-show_format',
    '-of', 'json', str(video)
], text=True, encoding='utf-8'))
v = next(s for s in probe['streams'] if s['codec_type'] == 'video')
a = next(s for s in probe['streams'] if s['codec_type'] == 'audio')
checks = {
    'video_h264': v['codec_name'] == 'h264',
    'size_1920x1080': (v['width'], v['height']) == (1920, 1080),
    'fps_30': v['avg_frame_rate'] == '30/1',
    'frames_20212': int(v['nb_frames']) == 20212,
    'duration_matches_timeline': abs(float(probe['format']['duration']) - 673.737) < .12,
    'audio_aac_stereo': a['codec_name'] == 'aac' and a['channels'] == 2,
    'audio_duration_matches_video': abs(float(a['duration']) - float(v['duration'])) < .12,
}
print(json.dumps(checks, indent=2), flush=True)

# One full decode also measures the delivered AAC, so checks apply to the MP4.
decode = subprocess.run([
    'ffmpeg', '-hide_banner', '-nostats', '-v', 'info', '-i', str(video),
    '-map', '0:v:0', '-map', '0:a:0',
    '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json',
    '-f', 'null', 'NUL'
], capture_output=True, text=True, encoding='utf-8', errors='replace')
(folder / 'export-decode.log').write_text(decode.stderr, encoding='utf-8')
checks['complete_decode'] = decode.returncode == 0 and not re.search(
    r'Error while|Invalid data|corrupt decoded|non monotonically increasing',
    decode.stderr, re.I)
matches = re.findall(r'\{\s*"input_i"[\s\S]*?\}', decode.stderr)
loudness = json.loads(matches[-1]) if matches else None
checks['audio_below_zero_dbtp'] = bool(loudness and float(loudness['input_tp']) < 0)

captures = folder / 'export-review'
captures.mkdir(exist_ok=True)
times = [3.2, 60, 116.65, 204.53, 302.62, 431.92, 457.84, 496.88, 576.24, 650.04, 669.70, 673.20]
sheet = Image.new('RGB', (1920, ((len(times) + 2) // 3) * 384), '#101719')
draw = ImageDraw.Draw(sheet)
for i, t in enumerate(times):
    frame = captures / f'frame-{t:07.2f}.jpg'
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', str(video),
        '-frames:v', '1', '-q:v', '2', str(frame)
    ], check=True)
    with Image.open(frame) as im:
        im = im.convert('RGB').resize((640, 360), Image.Resampling.LANCZOS)
        x, y = (i % 3) * 640, (i // 3) * 384
        sheet.paste(im, (x, y + 24))
        draw.text((x + 10, y + 5), f'MP4 | {int(t // 60):02d}:{t % 60:05.2f}', fill='#eeeeea')
sheet.save(folder / 'export-overview.jpg', quality=92)

with video.open('rb') as stream:
    digest = hashlib.file_digest(stream, 'sha256').hexdigest()
report = {
    'file': str(video.relative_to(root)).replace('\\', '/'),
    'bytes': video.stat().st_size,
    'sha256': digest,
    'checks': checks,
    'passed': all(checks.values()),
    'loudness': loudness,
    'probe': probe,
    'reviewFrames': times,
}
(folder / 'export-validation.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps({k: report[k] for k in ['file', 'bytes', 'checks', 'passed', 'loudness']}, indent=2), flush=True)
if not report['passed']:
    raise SystemExit(1)
