"""Ghép lời bình của một tập đã compile --final thành MỘT track WAV liền (voice-master.wav) cho render bản dài.

  python documentary/tools/prepare-render.py <episodeId> [--data out/documentary/<id>/<id>.js] [--out out/documentary/<id>/final]

Vì sao: tập dài có hàng trăm cue thoại; render.mjs trộn từng file riêng thì chậm và dễ lệch. Bản này đặt mỗi cue đúng
mốc `start` của timeline final (đã có âm lượng từng cue), rồi ghi bản dữ liệu mới vào <out>/<id>.js chỉ còn một track thoại.
File không phải WAV mono PCM16 44.1 kHz (mp3, stereo, 48 kHz…) được ffmpeg đổi tạm trước khi ghép.
Không sửa dữ liệu gốc; chạy lại sau mỗi lần compile --final.
"""
import argparse
import array
import json
import os
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RATE = 44100


def pcm_source(path, tmpdir):
    """Đường dẫn WAV mono PCM16 44.1 kHz của file thoại (đổi bằng ffmpeg nếu cần)."""
    src = ROOT / path
    if not src.exists():
        raise FileNotFoundError(f"Thiếu file thoại: {path}")
    if src.suffix.lower() == ".wav":
        try:
            with wave.open(str(src), "rb") as w:
                if w.getparams()[:3] == (1, 2, RATE):
                    return src
        except wave.Error:
            pass
    dst = Path(tmpdir) / (src.stem + ".wav")
    ffmpeg = os.environ.get("FFMPEG_PATH", "ffmpeg")
    run = subprocess.run([ffmpeg, "-v", "error", "-y", "-i", str(src), "-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(dst)])
    if run.returncode != 0:
        raise RuntimeError(f"ffmpeg không đổi được {path}")
    return dst


def write_voice(path, cues, audio):
    tracks = {track["scene"]: track for track in audio["voice"]}
    frames_written = 0
    with tempfile.TemporaryDirectory() as tmpdir, wave.open(str(path), "wb") as master:
        master.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        for cue in cues:
            track = tracks.get(cue["id"])
            if track is None:
                continue
            start = round((cue["start"] + float(track.get("delay") or 0)) * RATE)
            padding = start - frames_written
            if padding < -round(RATE / 1000):
                raise ValueError(f"Cue {cue['id']} chồng lên cue trước {-padding / RATE:.3f}s")
            if padding > 0:
                master.writeframesraw(bytes(padding * 2))
            with wave.open(str(pcm_source(track["file"], tmpdir)), "rb") as source:
                # compile làm tròn thời lượng cue tới mili-giây: cắt tối đa phần chồng do làm tròn ở đầu file sau.
                source.setpos(max(0, -padding))
                samples = array.array("h", source.readframes(source.getnframes()))
            if sys.byteorder != "little":
                samples.byteswap()
            gain = float(track.get("volume", 1))
            adjusted = array.array("h", (max(-32768, min(32767, round(s * gain))) for s in samples))
            if sys.byteorder != "little":
                adjusted.byteswap()
            master.writeframesraw(adjusted.tobytes())
            frames_written += max(0, padding) + len(samples)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episode_id")
    ap.add_argument("--data", help="dữ liệu đã compile --final (mặc định out/documentary/<id>/<id>.js)")
    ap.add_argument("--out", help="thư mục ghi (mặc định out/documentary/<id>/final)")
    args = ap.parse_args()

    eid = args.episode_id
    data_file = ROOT / (args.data or f"out/documentary/{eid}/{eid}.js")
    out_dir = ROOT / (args.out or f"out/documentary/{eid}/final")
    compiled = data_file.read_text(encoding="utf-8-sig")
    data = json.loads(compiled.split("window.QUIZ_DATA = ", 1)[1].strip().removesuffix(";"))
    doc, audio = data["doc"], data["audio"]
    if doc.get("mode") != "final" or doc.get("estimatedTiming"):
        sys.exit("✖ Chạy `node documentary/tools/doc.mjs compile <episode.json> --final` trước (dữ liệu hiện là preview/ước tính).")
    out_dir.mkdir(parents=True, exist_ok=True)
    voice = out_dir / "voice-master.wav"
    write_voice(voice, doc["cues"], audio)
    # render.mjs chỉ cần một track thoại đặt ở giây 0
    doc["cues"] = [{"id": "voice-master", "start": 0}]
    audio["voice"] = [{"scene": "voice-master", "file": voice.relative_to(ROOT).as_posix(), "delay": 0, "volume": 1}]
    target = out_dir / data_file.name
    target.write_text("window.QUIZ_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    print(f"✔ {voice.relative_to(ROOT).as_posix()}")
    print(f"✔ {target.relative_to(ROOT).as_posix()}  ← dùng file này cho --data khi render")


if __name__ == "__main__":
    main()
