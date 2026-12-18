"""Export the approved German script against the final Iceland voice timeline."""

import json
import re
import textwrap
from difflib import SequenceMatcher
from pathlib import Path


EPISODE = Path(__file__).resolve().parents[1]
ROOT = EPISODE.parents[2]
OUTPUT = ROOT / "out/documentary/iceland-45-fakten"


def normalize(word):
    return re.sub(r"[^\w]", "", word.casefold())


def align(text, timings, duration):
    words = text.split()
    expected = [normalize(word) for word in words]
    heard = [normalize(row["w"]) for row in timings]
    matches = {}
    for block in SequenceMatcher(None, expected, heard, autojunk=False).get_matching_blocks():
        for offset in range(block.size):
            matches[block.a + offset] = timings[block.b + offset]

    aligned = []
    index = 0
    while index < len(words):
        if index in matches:
            stamp = matches[index]
            aligned.append((words[index], stamp["s"], stamp["e"]))
            index += 1
            continue
        end = index + 1
        while end < len(words) and end not in matches:
            end += 1
        start_time = aligned[-1][2] if aligned else 0
        end_time = matches[end]["s"] if end < len(words) else duration
        step = max(0, end_time - start_time) / (end - index)
        for offset, word in enumerate(words[index:end]):
            aligned.append((word, start_time + offset * step, start_time + (offset + 1) * step))
        index = end
    return aligned


def wrap(words):
    return textwrap.wrap(" ".join(words), width=42, break_long_words=False, break_on_hyphens=False)


def subtitles(aligned, start):
    pending = []
    for word, begin, finish in aligned:
        if pending and (
            len(wrap([item[0] for item in pending] + [word])) > 2
            or finish - pending[0][1] > 6
            or begin - pending[-1][2] > 0.85
            or (pending[-1][0].endswith((".", "!", "?")) and pending[-1][2] - pending[0][1] >= 1.4)
        ):
            yield start + pending[0][1], start + pending[-1][2], wrap([item[0] for item in pending])
            pending = []
        pending.append((word, begin, finish))
    if pending:
        yield start + pending[0][1], start + pending[-1][2], wrap([item[0] for item in pending])


def timestamp(seconds):
    total_ms = round(seconds * 1000)
    total_seconds, ms = divmod(total_ms, 1000)
    minutes, sec = divmod(total_seconds, 60)
    hours, minute = divmod(minutes, 60)
    return f"{hours:02}:{minute:02}:{sec:02},{ms:03}"


def main():
    manifest = json.loads((EPISODE / "episode.json").read_text(encoding="utf-8"))
    timings = json.loads((EPISODE / "words.json").read_text(encoding="utf-8"))
    compiled = (OUTPUT / "iceland-45-fakten.js").read_text(encoding="utf-8")
    doc = json.loads(compiled.split("window.QUIZ_DATA = ", 1)[1].strip().removesuffix(";"))["doc"]
    if doc["mode"] != "final" or doc["estimatedTiming"]:
        raise ValueError("Compile episode.json with --final before exporting subtitles.")

    voices = {voice["id"]: voice for voice in manifest["voice"]}
    if set(voices) != {cue["id"] for cue in doc["cues"]}:
        raise ValueError("The compiled timeline and the episode voice list have different cues.")
    rows = []
    for cue in doc["cues"]:
        cue_id = cue["id"]
        text = voices[cue_id]["text"]
        entry = timings[cue_id]
        if entry["text"] != text or not entry["words"]:
            raise ValueError(f"Missing or outdated word timings for {cue_id}.")
        rows.extend(subtitles(align(text, entry["words"], cue["end"] - cue["start"]), cue["start"]))

    blocks = []
    for i, (start, end, lines) in enumerate(rows):
        next_start = rows[i + 1][0] if i + 1 < len(rows) else doc["total"]
        stop = min(next_start, max(end + 0.18, start + 1.0))
        if round(stop * 1000) <= round(start * 1000):
            raise ValueError(f"Invalid subtitle timing at entry {i + 1}.")
        blocks.append(f"{i + 1}\n{timestamp(start)} --> {timestamp(stop)}\n" + "\n".join(lines))

    destination = OUTPUT / "final/iceland-45-fakten_landscape.de.srt"
    destination.parent.mkdir(exist_ok=True)
    destination.write_text("\n\n".join(blocks) + "\n", encoding="utf-8")
    print(f"{destination.relative_to(ROOT).as_posix()} ({len(blocks)} subtitles)")


if __name__ == "__main__":
    main()
