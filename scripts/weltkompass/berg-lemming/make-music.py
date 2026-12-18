"""Tạo nhạc không lời 115 BPM cho Short Berglemming."""

from pathlib import Path
import wave

import numpy as np


RATE = 48_000
BEAT = 60 / 115
OUTPUT = Path(__file__).resolve().parents[3] / 'audio/documentary/berg-lemming/quickstep.wav'
mix = np.zeros((18 * RATE, 2))
rng = np.random.default_rng(208)


def place(signal, beat, gain, pan=0):
    first = round(beat * BEAT * RATE)
    count = min(len(signal), len(mix) - first)
    if count > 0:
        stereo = np.sqrt([(1 - pan) / 2, (1 + pan) / 2])
        mix[first:first + count] += gain * signal[:count, None] * stereo


def pluck(note, beat, gain, pan=0):
    t = np.arange(RATE * 3 // 8) / RATE
    phase = 2 * np.pi * (440 * 2 ** ((note - 69) / 12)) * t
    harmonics = np.sin(phase) + 0.31 * np.sin(2 * phase) + 0.10 * np.sin(4.015 * phase)
    envelope = np.minimum(t / 0.009, 1) * np.exp(-13 * t) * np.minimum((0.375 - t) / 0.04, 1)
    place(harmonics * envelope, beat, gain, pan)


def percussion(beat, gain, kick=False):
    t = np.arange(RATE // 6) / RATE
    if kick:
        phase = 2 * np.pi * (51 * t + 2.1 * (1 - np.exp(-40 * t)))
        tone = np.sin(phase)
    else:
        tone = np.diff(rng.uniform(-1, 1, len(t) + 1)) + 0.3 * np.sin(2 * np.pi * 160 * t)
    envelope = np.minimum(t / 0.006, 1) * np.exp(-42 * t)
    place(tone * envelope, beat, gain, 0 if kick else 0.18)


motifs = ((69, 72, 78, 76), (67, 71, 74, 71), (65, 69, 74, 72), (68, 71, 74, 76))
for bar in range(9):
    offset = bar * 4
    bass = (45, 43, 41, 40)[bar % 4]
    for beat, note in ((0, bass), (1.5, bass + 7), (2.5, bass + 12)):
        pluck(note, offset + beat, 0.31)
    for index, (beat, note) in enumerate(zip((0.5, 1.25, 2, 3.25), motifs[bar % 4])):
        pluck(note, offset + beat, 0.14, (-0.23, 0.25)[index % 2])
    percussion(offset, 0.19, kick=True)
    percussion(offset + 2, 0.13, kick=True)
    percussion(offset + 1, 0.055)
    percussion(offset + 3, 0.08)

# Chuẩn hóa stem để mức chỉnh -14 dB tương ứng với đỉnh nhạc gần -14 dBFS.
mix *= 0.995 / np.max(np.abs(mix))
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(OUTPUT), 'wb') as track:
    track.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
    track.writeframes((mix * 32767).astype('<i2').tobytes())
