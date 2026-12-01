"""Ruhige, traurige Klaviermusik mit weicher Fläche (instrumental), z. B. für emotionale Videos.

  python3 tools/sad_piano.py <ausgabe.wav> [dauer=20] [bpm=70] [seed=1]

a-Moll – F – C – G, Arpeggien in Achteln, tiefe Grundtöne, leise Streicherfläche, Hall.
Gleichmäßig ab Sekunde 0, damit tools/mix_music.py einen Ausschnitt nehmen kann.
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
out = sys.argv[1]
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 20.0
BPM = float(sys.argv[3]) if len(sys.argv) > 3 else 70.0
rng = np.random.default_rng(int(sys.argv[4]) if len(sys.argv) > 4 else 1)
N = int(DUR * SR)
mix = np.zeros((N, 2), np.float32)
beat = 60 / BPM


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def lp(x, f):
    b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)


def place(t, sig, g, pan=0.0):
    i = int(t * SR)
    if i >= N:
        return
    j = min(N, i + len(sig))
    mix[i:j, 0] += sig[: j - i] * g * (1 - max(0, pan))
    mix[i:j, 1] += sig[: j - i] * g * (1 + min(0, pan))


def piano(f, L=2.5):
    n = int(L * SR)
    x = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * x) * np.exp(-x * (1.6 + k * 0.9)) * g for k, g in [(1, 1.0), (2, 0.45), (3, 0.18), (4, 0.08)])
    s *= np.minimum(1, x / 0.004)
    return lp(s, 3500).astype(np.float32)


CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
bar = 4 * beat
t = 0.0
b = 0
while t < DUR:
    ch = CHORDS[b % 4]
    place(t, piano(hz(ch[0] - 12), 3.5), 0.35)
    pat = [0, 1, 2, 1, 0 + 12, 2, 1, 2]
    for k, p in enumerate(pat):
        note = ch[p % 3] + (12 if p >= 12 else 0) + 12 * (k in (4,))
        place(t + k * beat / 2, piano(hz(note), 2.2), 0.16 + 0.04 * rng.random(), pan=0.25 * np.sin(k))
    # Melodie-Ton alle zwei Takte
    if b % 2 == 0:
        place(t + beat * 2, piano(hz(ch[2] + 12), 3.0), 0.12)
    # Streicherfläche
    n = int(bar * SR)
    x = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * hz(m) * x) + 0.3 * np.sin(2 * np.pi * hz(m) * 1.004 * x) for m in ch)
    pad = lp(pad, 1200) * np.minimum(1, x / 0.6) * np.clip((bar - x) / 0.6, 0, 1)
    place(t, pad.astype(np.float32), 0.03)
    t += bar
    b += 1

for d, g in ((0.11, 0.3), (0.19, 0.22), (0.31, 0.15), (0.47, 0.1)):
    k = int(d * SR)
    mix[k:, 0] += mix[:-k, 1] * g
    mix[k:, 1] += mix[:-k, 0] * g
mix /= np.abs(mix).max() + 1e-6
mix *= 0.9
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("Klaviermusik geschrieben:", out, round(DUR, 1), "s @", BPM, "BPM")
