"""Tạo nhạc không lời 105 BPM cho Short tuần lộc Svalbard."""

from pathlib import Path
import wave

import numpy as np


RATE = 48_000
SECONDS = 18
BEAT = 60 / 105
OUTPUT = Path(__file__).resolve().parents[3] / "audio/documentary/svalbard-reindeer/curiosity.wav"
mix = np.zeros((RATE * SECONDS, 2), dtype=np.float64)
rng = np.random.default_rng(217)


def place(signal, beat, level, pan=0):
    start = round(beat * BEAT * RATE)
    length = max(0, min(len(signal), len(mix) - start))
    stereo = np.sqrt([(1 - pan) / 2, (1 + pan) / 2])
    mix[start:start + length] += signal[:length, None] * stereo * level


def pluck(note, beat, level, pan=0, decay=6):
    t = np.arange(RATE // 2) / RATE
    hz = 440 * 2 ** ((note - 69) / 12)
    phase = 2 * np.pi * hz * t
    sound = np.sin(phase) + 0.24 * np.sin(2 * phase) + 0.11 * np.sin(3.01 * phase)
    envelope = np.minimum(t / 0.009, 1) * np.exp(-decay * t) * np.minimum((0.5 - t) / 0.07, 1)
    place(sound * envelope, beat, level, pan)


def drum(beat, level):
    t = np.arange(RATE // 5) / RATE
    phase = 2 * np.pi * (54 * t + 2.7 * (1 - np.exp(-34 * t)))
    place(np.sin(phase) * np.minimum(t / 0.006, 1) * np.exp(-29 * t), beat, level)


def shaker(beat, pan):
    t = np.arange(RATE // 12) / RATE
    noise = np.diff(rng.uniform(-1, 1, len(t) + 1))
    signal = noise * np.minimum(t / 0.014, 1) * np.exp(-52 * t)
    place(signal, beat, 0.03, pan)


bass_notes = (50, 55, 48, 57)
motifs = ((69, 74, 77, 76), (71, 74, 79, 74), (67, 72, 76, 74), (69, 72, 76, 79))
for bar in range(8):
    downbeat = bar * 4
    bass = bass_notes[bar % 4]
    for beat, note, level in [(0, bass, 0.28), (2.5, bass + 7, 0.12)]:
        pluck(note - 12, downbeat + beat, level, decay=4.5)
    for index, (beat, note) in enumerate(zip((0.5, 1.25, 2.5, 3.25), motifs[bar % 4])):
        pluck(note, downbeat + beat, 0.115, pan=(-0.22, 0.26)[index % 2], decay=10)
    for beat in (0, 2):
        drum(downbeat + beat, 0.17 if beat == 0 else 0.11)
    for beat in (0.5, 1.5, 2.5, 3.5):
        shaker(downbeat + beat, 0.3 if beat < 2 else -0.3)

drum(7, 0.18)  # Cú cắt tại 00:04 rơi đúng nhịp thứ bảy.
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open(str(OUTPUT), 'wb') as track:
    track.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
    track.writeframes(pcm.tobytes())
