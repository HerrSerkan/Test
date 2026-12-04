"""Musik für "Wenn sie dir Happy Birthday singen": die (gemeinfreie) Geburtstagsmelodie, leicht schief gesungen
(Stimm-Synth mit Vibrato) über Klavier-Begleitung im 3/4-Takt. Zwei Durchgänge wie im Video.

  python3 geburtstag/birthday_music.py   # liest build/events.json -> build/music_synth.wav
"""
import json, os, wave
import numpy as np
from scipy.signal import butter, lfilter

HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
SR = 44100
DUR = E["duration"] + 1
N = int(DUR * SR)
mix = np.zeros((N, 2), np.float32)
beat = 60 / 105
rng = np.random.default_rng(3)


def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def lp(x, f):
    b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)


def place(t, s, g, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    j = min(N, i + len(s)); mix[i:j, 0] += s[: j - i] * g * (1 - max(0, pan)); mix[i:j, 1] += s[: j - i] * g * (1 + min(0, pan))


def voice(f, L, detune):
    n = int(L * SR); x = np.arange(n) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * x) * np.minimum(1, x / 0.25)
    ph = 2 * np.pi * np.cumsum(f * (1 + detune) * vib) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(4 * ph)
    return (lp(s, 2600) * np.minimum(1, x / 0.04) * np.clip((L - x) / 0.06, 0, 1)).astype(np.float32)


def piano(f, L=1.2):
    n = int(L * SR); x = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * x) * np.exp(-x * (2.5 + k)) * g for k, g in [(1, 1), (2, 0.4), (3, 0.15)])
    return (s * np.minimum(1, x / 0.004)).astype(np.float32)


MEL = [(67, .75), (67, .25), (69, 1), (67, 1), (72, 1), (71, 2), (67, .75), (67, .25), (69, 1), (67, 1), (74, 1), (72, 2),
       (67, .75), (67, .25), (79, 1), (76, 1), (72, 1), (71, 1), (69, 2), (77, .75), (77, .25), (76, 1), (72, 1), (74, 1), (72, 3)]
BARS = [[48, 52, 55], [43, 50, 55], [43, 50, 55], [48, 52, 55], [48, 52, 55], [41, 45, 53], [48, 52, 55], [43, 50, 55], [48, 52, 55]]


def verse(t0, until):
    t = t0
    for k, (n, b) in enumerate(MEL):
        if t >= until: break
        L = b * beat * 0.95
        for d, pan in ((-0.012, -0.4), (0.018, 0.4)):          # zwei leicht schiefe Sänger
            place(t + rng.uniform(0, 0.03), voice(hz(n), L, d + rng.uniform(-0.006, 0.006)), 0.18, pan)
        t += b * beat
    # Begleitung: Bass auf 1, Akkord auf 2 und 3
    t = t0 + beat
    for ch in BARS + BARS[-1:]:
        if t >= until: break
        place(t, piano(hz(ch[0] - 12) if ch[0] > 45 else hz(ch[0]), 1.0), 0.3)
        for k in (1, 2):
            for m in ch: place(t + k * beat, piano(hz(m + 12), 0.5), 0.07)
        t += 3 * beat


(a1, b1), (a2, b2) = E["sing"]
verse(a1, b1 + 0.6)
verse(a2, DUR)
for d, g in ((0.09, 0.25), (0.17, 0.15)):
    k = int(d * SR); mix[k:] += mix[:-k] * g
mix /= np.abs(mix).max() + 1e-6; mix *= 0.9
with wave.open(os.path.join(HERE, "build", "music_synth.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("Geburtstagsmusik geschrieben")
