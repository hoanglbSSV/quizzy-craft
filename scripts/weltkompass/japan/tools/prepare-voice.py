"""Căn bản thu theo chương, cắt WAV theo cue và lưu mốc cho dựng hình/SRT."""

from difflib import SequenceMatcher
from pathlib import Path
import hashlib
import json
import re
import subprocess
import wave

import numpy as np
from faster_whisper import WhisperModel

from importlib.util import module_from_spec, spec_from_file_location

spec = spec_from_file_location("japan_manifest", Path(__file__).with_name("build-manifest.py"))
manifest = module_from_spec(spec)
spec.loader.exec_module(manifest)

EP = manifest.EP
WORK = manifest.ROOT / "out/documentary/japan"
AUDIO = manifest.ROOT / manifest.AUDIO
RATE = 44100
SOURCES = [
    ("00-einstieg-v001-v007", 1, 7),
    ("01a-feuerring-v008-v023", 8, 23),
    ("01b-erdbebenschutz-und-hochwasser-v024-v033-sub-1", 24, 29),
    ("01b-erdbebenschutz-und-hochwasser-v024-v033-sub-2", 30, 33),
    ("02-shinkansen-und-tokio-v034-v051", 34, 51),
    ("03-zukunft-und-vergangenheit-v052-v066", 52, 66),
    ("04-weniger-kinder-leere-haeuser-v067-v080-sub-1", 67, 72),
    ("04-weniger-kinder-leere-haeuser-v067-v080-sub-2", 73, 80),
    ("05-konbini-und-alltagskultur-v081-v093", 81, 93),
    ("06-fazit-v094-v096", 94, 96),
]


def decode(source, rate, fmt):
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(source), "-ac", "1", "-ar", str(rate), "-f", fmt, "-",
    ])


def transcript(source, cache, load_model):
    dest = cache / f"{source.stem}.json"
    key = hashlib.sha256(source.read_bytes()).hexdigest()
    if dest.is_file():
        saved = json.loads(dest.read_text(encoding="utf-8"))
        if saved["sha256"] == key:
            return saved["words"]
    audio = np.frombuffer(decode(source, 16000, "f32le"), dtype="<f4")
    segments, info = load_model().transcribe(
        audio, language="de", word_timestamps=True, beam_size=3, condition_on_previous_text=False,
    )
    words = [
        {"w": word.word.strip(), "s": round(word.start, 3), "e": round(word.end, 3)}
        for segment in segments for word in segment.words or [] if word.word.strip()
    ]
    manifest.dump(dest, {"sha256": key, "seconds": info.duration, "words": words})
    return words


def match(reference, heard):
    heard_tokens = [(token, i) for i, word in enumerate(heard) for token in manifest.norm(word["w"]).split()]
    aligned = SequenceMatcher(None, reference, [token for token, _ in heard_tokens], autojunk=False)
    return {a + k: heard_tokens[b + k][1] for a, b, size in aligned.get_matching_blocks() for k in range(size)}


def quiet_cut(left, right, rms):
    center = (left + right) / 2
    lo = max(0, round((min(left, right) - .22) * 100))
    hi = min(len(rms), round((max(left, right) + .22) * 100))
    quiet = np.flatnonzero(rms[lo:hi] < .0035) + lo
    if len(quiet):
        return min(quiet / 100, key=lambda t: abs(t - center))
    return center


def prepare_chapter(source, heard, cues):
    pcm = np.frombuffer(decode(source, RATE, "s16le"), dtype="<i2")
    frame = RATE // 100
    blocks = pcm[:len(pcm) // frame * frame].reshape(-1, frame).astype(np.float32) / 32768
    rms = np.sqrt(np.mean(blocks ** 2, axis=1))
    reference, bounds = [], [0]
    for _, _, parts in cues:
        reference.extend(manifest.norm(" ".join(vo for vo, _ in parts)).split())
        bounds.append(len(reference))
    matches = match(reference, heard)
    found = [[matches[i] for i in range(a, b) if i in matches] for a, b in zip(bounds, bounds[1:])]
    cuts = [0.]
    for left, right in zip(found, found[1:]):
        if not left or not right:
            raise ValueError(f"Thiếu từ để cắt {source.name}")
        cuts.append(quiet_cut(heard[left[-1]]["e"], heard[right[0]]["s"], rms))
    cuts.append(len(pcm) / RATE)

    for idx, (cue_id, _, parts) in enumerate(cues):
        a, b = bounds[idx:idx + 2]
        if len(found[idx]) < .6 * (b - a):
            raise ValueError(f"{cue_id}: chỉ khớp {len(found[idx])}/{b - a} từ")
        start, end = cuts[idx:idx + 2]
        if end <= start:
            raise ValueError(f"{cue_id}: mốc cắt không tăng")
        first, last = round(start * RATE), round(end * RATE)
        seconds = (last - first) / RATE
        start = first / RATE
        active = rms[round(start * 100):round(end * 100)]
        level = float(np.quantile(active[active > .006], .65))
        text = " ".join(vo for vo, _ in parts)
        tokens = reference[a:b]
        coordinates = [(0, 0.)]
        for i in range(a, b):
            if i in matches:
                heard_at = heard[matches[i]]["s"] - start
                coordinates.append((i - a, min(1., max(0., heard_at / seconds))))
        coordinates.append((b - a, 1.))
        ratios = np.interp(range(b - a + 1), *zip(*coordinates))
        boundary = len(manifest.norm(parts[0][0]).split())
        recorded_words = [
            {"w": word["w"], "s": round(max(0., word["s"] - start), 3),
             "e": round(min(seconds, word["e"] - start), 3)}
            for word in heard if start <= (word["s"] + word["e"]) / 2 < end
        ]
        if not recorded_words or not .03 < ratios[boundary] < .97:
            raise ValueError(f"{cue_id}: mốc từ không sử dụng được")
        peak = max(abs(int(pcm[first:last].min())), abs(int(pcm[first:last].max())))
        row = {"seconds": round(seconds, 3), "cut": round(float(ratios[boundary]), 5),
               "wordStarts": [round(float(t), 5) for t in ratios],
               "gapAfter": .12 if idx == len(cues) - 1 else 0}
        yield cue_id, text, pcm[first:last], level, peak, row, recorded_words, len(found[idx]) / len(tokens)


def main():
    cache = WORK / "source-words"
    cache.mkdir(parents=True, exist_ok=True)
    model = None

    def load_model():
        nonlocal model
        if model is None:
            model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)
        return model

    _, _, cues = manifest.parse_script()
    batches = []
    for stem, first, last in SOURCES:
        path = AUDIO / f"{stem}.mp3"
        words = transcript(path, cache, load_model)
        batches.append([path, words, first, last])
        print(f"{stem}: {len(words)} từ Whisper", flush=True)
    results = []
    for path, heard, first, last in batches:
        print(f"{path.stem}: v{first:03}–v{last:03}", flush=True)
        results.extend(prepare_chapter(path, heard, cues[first - 1:last]))
    if [row[0] for row in results] != [cue[0] for cue in cues]:
        raise ValueError("Các khối thu phải phủ đủ và đúng thứ tự cue")
    target = float(np.median([row[3] for row in results]))
    timing, cache, report = {}, {}, []
    for cue, text, pcm, level, peak, row, words, score in results:
        row["volume"] = round(min(.97 * 32767 / peak, max(.78, min(1.25, target / level))), 4)
        if cue == results[-1][0]:
            row["gapAfter"] = 0
        wav = AUDIO / f"{cue}.wav"
        with wave.open(str(wav), "wb") as output:
            output.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
            output.writeframes(pcm.tobytes())
        stat = wav.stat()
        timing[cue] = row
        cache[cue] = {"key": f"{stat.st_size}:{round(stat.st_mtime_ns / 1_000_000)}", "text": text, "words": words}
        report.append(f"{cue} {row['seconds']:.3f}s  khớp {score:.0%}  gain {row['volume']:.3f}")
    manifest.dump(EP / "voice-timing.json", timing)
    manifest.dump(EP / "words.json", cache)
    (WORK / "voice-alignment-report.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    print(f"{len(timing)} WAV, {sum(row['seconds'] + row['gapAfter'] for row in timing.values()):.3f}s")


if __name__ == "__main__":
    main()
