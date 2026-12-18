"""Build a single aligned voice track for this episode's long final render."""

import array
import json
import sys
import wave
from pathlib import Path


def write_voice(path, cues, audio):
    rate = 44100
    tracks = {track["scene"]: track for track in audio["voice"]}
    frames_written = 0
    with wave.open(str(path), "wb") as master:
        master.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        for cue in cues:
            track = tracks[cue["id"]]
            start = round(cue["start"] * rate)
            padding = start - frames_written
            if padding < -round(rate / 1000):
                raise ValueError(f"Unexpected overlap at {cue['id']}")
            if padding > 0:
                master.writeframesraw(bytes(padding * 2))

            with wave.open(track["file"], "rb") as source:
                if source.getparams()[:3] != (1, 2, rate):
                    raise ValueError(f"Expected mono PCM16/44.1 kHz: {track['file']}")
                # Compile rounds each cue duration to milliseconds. Trim at most
                # that rounding overlap at the start of the next file.
                source.setpos(max(0, -padding))
                samples = array.array("h", source.readframes(source.getnframes()))
            if sys.byteorder != "little":
                samples.byteswap()
            gain = track["volume"]
            adjusted = array.array("h", (max(-32768, min(32767, round(s * gain))) for s in samples))
            if sys.byteorder != "little":
                adjusted.byteswap()
            master.writeframesraw(adjusted.tobytes())
            frames_written = start + len(samples)


def main():
    folder = Path("out/documentary/iceland-45-fakten")
    name = "iceland-45-fakten.js"
    compiled = (folder / name).read_text(encoding="utf-8")
    data = json.loads(compiled.split("window.QUIZ_DATA = ", 1)[1].strip().removesuffix(";"))
    doc, audio = data["doc"], data["audio"]
    if doc["mode"] != "final" or doc["estimatedTiming"]:
        raise ValueError("Run doc.mjs compile with --final before preparing the render.")
    final = folder / "final"
    final.mkdir(exist_ok=True)
    voice = final / "voice-master.wav"
    write_voice(voice, doc["cues"], audio)
    # The renderer only needs the master entry to place this audio at time zero.
    doc["cues"] = [{"id": "voice-master", "start": 0}]
    audio["voice"] = [{"scene": "voice-master", "file": voice.as_posix(), "delay": 0, "volume": 1}]
    (final / name).write_text("window.QUIZ_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    print((final / name).as_posix())


if __name__ == "__main__":
    main()
