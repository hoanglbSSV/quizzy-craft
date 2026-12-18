"""Cut the original cue and chapter MP3s using the word timings from source-words/*.json."""
from difflib import SequenceMatcher
import hashlib
import json
from pathlib import Path
import re
import subprocess
import unicodedata
import wave

import numpy as np

EP = Path(__file__).resolve().parents[1]
ROOT = EP.parents[2]
WORK = ROOT / 'out/documentary/norwegen'
AUDIO = ROOT / 'audio/documentary/norwegen'
RATE = 44100
GAP = .06
LEAD = .34
OUTRO = 1.8
CHAPTER_FILES = [
    ('03-vertrauen-v060-v068', 60, 68),
    ('04-spitzbergen-sub-1', 69, 72),
    ('04-spitzbergen-sub-2', 73, 77),
    ('04-spitzbergen-finnal', 78, 89),
    ('05-polarlicht-und-alltag', 90, 102),
    ('06-fazit', 103, 105),
]
ASR_SPELLINGS = {"bokmol": "bokmal", "nynojk": "nynorsk"}


def tokens(text):
    normal = unicodedata.normalize('NFD', text.casefold().replace('ø', 'o').replace('æ', 'ae'))
    words = re.findall(r'[a-z0-9]+', ''.join(c for c in normal if not unicodedata.combining(c)))
    return [ASR_SPELLINGS.get(word, word) for word in words]


def rms_windows(pcm):
    size = RATE // 100
    blocks = pcm[:len(pcm) // size * size].astype(np.float32).reshape((-1, size)) / 32768
    return np.sqrt(np.mean(blocks * blocks, axis=1))


def cut_in_gap(left, right, rms):
    center = (left + right) / 2
    first = max(0, int(100 * (left - .16)))
    last = min(len(rms), int(100 * (right + .16)))
    quiet = np.flatnonzero(rms[first:last] < .004) + first
    if len(quiet):
        return min(quiet / 100, key=lambda t: abs(t - center))
    return center


def ranges_for_source(name, start, end, voices):
    source = AUDIO / 'chapters' / f'{name}.mp3'
    asr = json.loads((WORK / 'source-words' / f'{name}.json').read_text(encoding='utf-8'))
    if hashlib.sha256(source.read_bytes()).hexdigest() != asr['sha256']:
        raise ValueError(f'Stale word timings for {source.name}')
    decoded = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(source), '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'])
    pcm = np.frombuffer(decoded, dtype='<i2')
    rms = rms_windows(pcm)
    heard = asr['words']
    heard_tokens = [(token, i) for i, word in enumerate(heard) for token in tokens(word['w'])]
    expected, cue_bounds = [], []
    for n in range(start, end + 1):
        key = f'v{n:03}'
        first, second = voices[key]
        a = len(expected)
        expected.extend(tokens(first))
        split = len(expected)
        expected.extend(tokens(second))
        cue_bounds.append((key, a, split, len(expected)))
    match = SequenceMatcher(None, expected, [word for word, _ in heard_tokens], autojunk=False)
    references = {a + k: heard_tokens[b + k][1] for a, b, size in match.get_matching_blocks() for k in range(size)}
    marks = []
    for key, a, split, b in cue_bounds:
        found = [references[j] for j in range(a, b) if j in references]
        agreement = len(found) / (b - a)
        if agreement < .55:
            actual = ' '.join(w['w'] for w in heard[found[0]:found[-1] + 1]) if found else ''
            raise ValueError(f'{key} {name}: low agreement {agreement:.0%}: {actual}')
        preceding = next((references[j] for j in range(split - 1, a - 1, -1) if j in references), found[0])
        following = next((references[j] for j in range(split, b) if j in references), found[-1])
        marks.append((key, found[0], found[-1], (heard[preceding]['e'] + heard[following]['s']) / 2, agreement))
    bounds = [0.0]
    for left, right in zip(marks, marks[1:]):
        bounds.append(cut_in_gap(heard[left[2]]['e'], heard[right[1]]['s'], rms))
    bounds.append(len(pcm) / RATE)
    for (key, _, _, split, agreement), left, right in zip(marks, bounds, bounds[1:]):
        if right <= left:
            raise ValueError(f'Invalid cut for {key}: {left}–{right}')
        indices = np.flatnonzero(rms[round(left*100):round(right*100)] > .005)
        if not len(indices):
            raise ValueError(f'No speech signal in {key}')
        before = max(left, (round(left*100) + indices[0]) / 100 - .065)
        after = min(right, (round(left*100) + indices[-1]) / 100 + .125)
        first_sample, last_sample = round(before * RATE), round(after * RATE)
        words = [word for word in heard if before <= (word['s'] + word['e']) / 2 < after]
        selected = pcm[first_sample:last_sample]
        speech = rms_windows(selected)
        level = float(np.quantile(speech[speech > .005], .65))
        yield key, selected, before, split, words, agreement, level


def load_script():
    voices = {}
    for line in (EP / 'script.md').read_text(encoding='utf-8').splitlines():
        if line.startswith('### v'):
            key = line[4:]
            voices[key] = []
        elif ' <!-- ' in line:
            voices[key].append(line.split(' <!-- ', 1)[0])
    return voices


def audio_tempo(pcm, speed):
    if speed == 1:
        return pcm.tobytes()
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                           '-af', f'atempo={speed:.6f}', '-f', 's16le', '-'], input=pcm.tobytes(), capture_output=True, check=True).stdout


def main():
    voices = load_script()
    files = [(f'v{i:03}', i, i) for i in range(1, 60)] + CHAPTER_FILES
    results = [row for file in files for row in ranges_for_source(*file, voices)]
    assert len(results) == 105
    trimmed = sum(len(pcm)/RATE for _, pcm, *_ in results)
    tempo = max(1, trimmed / (1258 - GAP * 104 - LEAD - OUTRO))
    target_level = np.median([row[-1] for row in results])
    timing, cache, report = {}, {}, []
    for key, pcm, before, boundary, words, agreement, level in results:
        speed = max(tempo, len(pcm) / RATE / 14.3)
        buffer = audio_tempo(pcm, speed)
        seconds = len(buffer) / 2 / RATE
        ratio = seconds / (len(pcm) / RATE)
        gap = 0 if key == 'v105' else GAP
        head = LEAD if key == 'v001' else 0
        tail = OUTRO if key == 'v105' else gap
        split = (boundary - before) * ratio
        for minimum, maximum in ((4.001, 5.999), (3.65, 6.75), (2.5, 7.9)):
            lo = max(minimum - head, seconds + tail - maximum)
            hi = min(maximum - head, seconds + tail - minimum)
            if lo <= hi:
                if minimum != 4.001 and 12 < head + seconds + tail <= 13.55:
                    # Keep one shot close to six seconds when the voice will not fit into two.
                    candidates = [t for t in (5.998 - head, seconds + tail - 5.998)
                                  if max(3.65 - head, seconds + tail - 7.6) <= t <=
                                  min(7.6 - head, seconds + tail - 3.65)]
                    if candidates:
                        nearest = min(candidates, key=lambda t: abs(t - split))
                        if abs(nearest - split) <= .85:
                            lo = hi = nearest
                split = min(hi, max(lo, split))
                break
        fraction = min(.95, max(.05, round(split / seconds, 5)))
        wav = AUDIO / f'{key}.wav'
        with wave.open(str(wav), 'wb') as file:
            file.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
            file.writeframes(buffer)
        volume = round(float(np.clip(target_level / level, .75, 1.32)), 4)
        timing[key] = {'seconds': round(seconds, 3), 'cut': fraction, 'gapAfter': gap, 'volume': volume}
        stat = wav.stat()
        cache[key] = {'key': f'{stat.st_size}:{round(stat.st_mtime_ns / 1_000_000)}', 'text': ' '.join(voices[key]),
                      'words': [dict(w=word['w'], s=round(max(0, (word['s']-before)*ratio), 3),
                                     e=round(min(seconds,(word['e']-before)*ratio), 3)) for word in words]}
        report.append(f'{key} {seconds:5.2f}s agreement={agreement:.0%} tempo={speed:.4f} gain={volume:.3f} cut={fraction*seconds:.2f}s')
    (EP / 'voice-timing.json').write_text(json.dumps(timing, indent=2) + '\n', encoding='utf-8')
    (EP / 'words.json').write_text('{\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False, separators=(",", ":"))}' for k,v in cache.items()) + '\n}\n', encoding='utf-8')
    (WORK / 'voice-alignment-report.txt').write_text('\n'.join(report) + '\n', encoding='utf-8')
    print(f'105 WAV cues; trimmed audio {trimmed:.2f}s, base tempo {tempo:.4f}, timeline {sum(v["seconds"]+v["gapAfter"] for v in timing.values())+LEAD+OUTRO:.3f}s')


if __name__ == '__main__':
    main()
