"""Cut chapter MP3 recordings into per-cue mono WAVs using exact ElevenLabs timestamps."""
import json
import os
import re
import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
RECORDINGS = ROOT / "out/documentary/finnland/elevenlabs"
AUDIO = ROOT / "audio/documentary/finnland"
RATE = 44100
FFMPEG = os.environ.get("FFMPEG_PATH", "ffmpeg")


def wav_chunk(src, begin, end):
    with wave.open(str(src), "rb") as wav:
        wav.setpos(begin)
        return wav.readframes(end - begin)


def write_wav(path, frames):
    with wave.open(str(path), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        wav.writeframes(frames)


def run():
    script_text = (EP / "script.md").read_text(encoding="utf-8")
    expected = [(m.group(1), m.group(2).strip()) for m in re.finditer(r"^### (v\d{3})\r?\n([^\r\n]+)", script_text, re.M)]
    records = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(RECORDINGS.glob("v*.json"))]
    all_cues = [cue for record in records for cue in record["cues"]]
    if [(c["id"], c["text"]) for c in all_cues] != expected:
        raise ValueError("Chapter recordings do not match script.md.")

    recording_files = [(RECORDINGS, record) for record in records]
    retakes = RECORDINGS / "retakes"
    if retakes.exists():
        for path in sorted(retakes.glob("v*.json")):
            recording_files.append((retakes, json.loads(path.read_text(encoding="utf-8"))))

    AUDIO.mkdir(parents=True, exist_ok=True)
    music_src = ROOT / "audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3"
    music_dst = AUDIO / "greenrocketaudio-real-life-612733.mp3"
    if music_src.exists() and not music_dst.exists():
        shutil.copy2(music_src, music_dst)

    with tempfile.TemporaryDirectory(dir=RECORDINGS) as work:
        directory = Path(work)
        by_cue = {}
        for folder, record in recording_files:
            cues = record["cues"]
            name = f"{cues[0]['id']}-{cues[-1]['id']}"
            decoded = directory / f"{name}.wav"
            subprocess.run(
                [FFMPEG, "-v", "error", "-y", "-i", str(folder / f"{name}.mp3"),
                 "-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(decoded)],
                check=True,
            )
            with wave.open(str(decoded), "rb") as wav:
                frames = wav.getnframes()
            for idx, cue in enumerate(cues):
                words = cue["words"]
                start = max(0.0, words[0]["s"] - 0.045)
                stop = min(frames / RATE, words[-1]["e"] + 0.095)
                if idx > 0:
                    start = max(start, (cues[idx - 1]["words"][-1]["e"] + words[0]["s"]) / 2)
                if idx + 1 < len(cues):
                    stop = min(stop, (words[-1]["e"] + cues[idx + 1]["words"][0]["s"]) / 2)
                by_cue[cue["id"]] = (cue, decoded, round(start * RATE), round(stop * RATE))

        words_file, timing = {}, {}
        for cue in all_cues:
            cid = cue["id"]
            cobj, decoded, begin, end = by_cue[cid]
            wav = directory / f"{cid}.wav"
            write_wav(wav, wav_chunk(decoded, begin, end))
            with wave.open(str(wav), "rb") as processed:
                duration = processed.getnframes() / RATE
            start_sec = begin / RATE
            markers = [
                {
                    "w": word["w"],
                    "s": round(max(0.0, word["s"] - start_sec), 3),
                    "e": round(min(duration, word["e"] - start_sec), 3),
                }
                for word in cobj["words"]
            ]
            dest = AUDIO / f"{cid}.wav"
            if not dest.exists() or dest.read_bytes() != wav.read_bytes():
                wav.replace(dest)
            stat = dest.stat()
            key = f"{stat.st_size}:{(stat.st_mtime_ns + 500_000) // 1_000_000}"
            words_file[cid] = {"text": cobj["text"], "key": key, "words": markers}
            timing[cid] = round(duration, 6)

    (EP / "words.json").write_text(json.dumps(words_file, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (EP / "voice-timing.json").write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")
    total_speech = sum(timing.values())
    print(f"{len(timing)} WAV cues | speech {total_speech:.2f}s ({total_speech/60:.2f} min)")


if __name__ == "__main__":
    run()
