"""Cut the chapter recordings using the original ElevenLabs word timestamps."""
import json
import os
import subprocess
import tempfile
import wave
from pathlib import Path

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
RECORDINGS = ROOT / "out/documentary/namibia/elevenlabs"
AUDIO = ROOT / "audio/documentary/namibia"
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
    episode = json.loads((EP / "episode.json").read_text(encoding="utf-8"))
    records = [json.loads(p.read_text(encoding="utf-8")) for p in sorted(RECORDINGS.glob("v*.json"))]
    all_cues = [cue for record in records for cue in record["cues"]]
    if [(cue["id"], cue["text"]) for cue in all_cues] != [(cue["id"], cue["text"]) for cue in episode["voice"]]:
        raise ValueError("The chapter recordings do not match the complete current script.")
    original_text = {cue["id"]: cue["text"] for cue in all_cues}
    estimates = {cue["id"]: cue["estimatedSeconds"] for cue in episode["voice"]}
    recording_files = [(RECORDINGS, record) for record in records]
    retakes = RECORDINGS / "retakes"
    retaken = set()
    for path in sorted(retakes.glob("v*.json")):
        record = json.loads(path.read_text(encoding="utf-8"))
        for cue in record["cues"]:
            if original_text.get(cue["id"]) != cue["text"] or record["voiceId"] != records[0]["voiceId"]:
                raise ValueError(f"Retake does not match the current voice or text: {path.name}")
            retaken.add(cue["id"])
        recording_files.append((retakes, record))
    AUDIO.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(dir=RECORDINGS) as work:
        directory = Path(work)
        by_cue = {}
        for folder, record in recording_files:
            cues = record["cues"]
            name = f"{cues[0]['id']}-{cues[-1]['id']}"
            decoded = directory / f"{name}.wav"
            subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(folder / f"{name}.mp3"),
                            "-ac", "1", "-ar", str(RATE), "-c:a", "pcm_s16le", str(decoded)], check=True)
            with wave.open(str(decoded), "rb") as wav:
                frames = wav.getnframes()
            for index, cue in enumerate(cues):
                words = cue["words"]
                start, stop = max(0, words[0]["s"] - .045), min(frames / RATE, words[-1]["e"] + .085)
                if index:
                    start = max(start, (cues[index - 1]["words"][-1]["e"] + words[0]["s"]) / 2)
                if index + 1 < len(cues):
                    stop = min(stop, (words[-1]["e"] + cues[index + 1]["words"][0]["s"]) / 2)
                begin, end = round(start * RATE), round(stop * RATE)
                by_cue[cue["id"]] = (cue, decoded, begin, end)

        pieces = [by_cue[cue["id"]] for cue in all_cues]
        raw_duration = sum(end - begin for _, _, begin, end in pieces) / RATE
        gaps = sum(cue["gapAfter"] for cue in episode["voice"]) + 2.15
        raw_total = raw_duration + gaps
        tempo = raw_duration / (1260 - gaps) if not 1200 <= raw_total <= 1320 else 1.0
        words_file, timing = {}, {}
        for cue, decoded, begin, end in pieces:
            name = cue["id"]
            cue_tempo = tempo
            if name in retaken:
                cue_tempo *= min(1.08, max(.90, (end - begin) / RATE / estimates[name]))
            wav = directory / f"{name}.wav"
            write_wav(wav, wav_chunk(decoded, begin, end))
            if cue_tempo != 1:
                adjusted = directory / f"{name}-timed.wav"
                subprocess.run([FFMPEG, "-v", "error", "-y", "-i", str(wav), "-af", f"atempo={cue_tempo:.9f}",
                                "-c:a", "pcm_s16le", str(adjusted)], check=True)
                wav = adjusted
            with wave.open(str(wav), "rb") as processed:
                duration = processed.getnframes() / RATE
            start = begin / RATE
            markers = [
                {"w": word["w"], "s": round(max(0, (word["s"] - start) / cue_tempo), 3),
                 "e": round(min(duration, (word["e"] - start) / cue_tempo), 3)}
                for word in cue["words"]
            ]
            if any(word["s"] > word["e"] or word["s"] > duration for word in markers):
                raise ValueError(f"Word timing outside WAV boundaries in {name}.")
            destination = AUDIO / f"{name}.wav"
            if not destination.exists() or destination.read_bytes() != wav.read_bytes():
                wav.replace(destination)
            stat = destination.stat()
            key = f"{stat.st_size}:{(stat.st_mtime_ns + 500_000) // 1_000_000}"
            words_file[name] = {"text": cue["text"], "key": key, "words": markers}
            timing[name] = round(duration, 6)
    (EP / "words.json").write_text(json.dumps(words_file, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (EP / "voice-timing.json").write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")
    print(f"{len(timing)} WAV cues | raw {raw_total:.2f}s | tempo {tempo:.4f}x | timeline {sum(timing.values()) + gaps:.2f}s")

if __name__ == "__main__":
    run()

