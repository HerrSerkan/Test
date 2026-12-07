"""Ton für "Friseur anrufen": Tippen, Flüstern, Tippen aufs Display, Freizeichen, Herzschlag, Stimmen-Blubbern, Auflegen, Buchungs-Ping."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]; SR = 44100
tr = Track(D, 39)
tr.place(0, tr.room(D, 180), 0.15)

def tone(f, L, g=1.0):
    t = np.arange(int(L * SR)) / SR
    env = np.minimum(1, t / 0.01) * np.minimum(1, (L - t) / 0.02)
    return (np.sin(2 * np.pi * f * t) * env * g).astype(np.float32)

def babble(L, f0, seed):
    """Stimmen-Blubbern: kurze Silben mit wechselnder Tonhöhe (klingt wie Telefon-Stimme)."""
    r = np.random.default_rng(seed); out = np.zeros(int(L * SR), np.float32); t = 0.0
    while t < L - 0.08:
        sl = r.uniform(0.07, 0.15); f = f0 * r.uniform(0.85, 1.25); n = int(sl * SR)
        x = np.arange(n) / SR; env = np.sin(np.pi * x / sl) ** 2
        s = (np.sign(np.sin(2 * np.pi * f * x)) * 0.3 + np.sin(2 * np.pi * f * 2 * x) * 0.4) * env
        i = int(t * SR); out[i:i + n] += s[: len(out) - i]; t += sl + r.uniform(0.01, 0.06)
    return tr.bp(out, 300, 3000)

tr.place(E["blow"], tr.puff(), 0.25)
for s in E["sweat"]: tr.place(s, tr.glide(1200, 500, 0.25), 0.06)
for p in E["panels"]: tr.place(p - 0.05, tr.whoosh(0.25), 0.07)
for k in E["typeTicks"]: tr.place(k, tr.tick(3400 + 300 * np.sin(k * 13)), 0.06)
for i, k in enumerate(E["practice"]):
    tr.place(k, tr.bp(tr.noise(0.28) * np.hanning(int(0.28 * SR)).astype(np.float32), 2500, 7000), 0.05)
for p in E["press"]: tr.place(p, tr.pop(900), 0.14); tr.place(p, tr.tick(2200), 0.08)
for r in E["rings"]: tr.place(r, tone(425, 1.0, 0.6), 0.12)
tr.place(E["connect"], tr.tick(1500), 0.15)
for b in E["beats"]: tr.place(b, tr.thump(55, 9), 0.35); tr.place(b + 0.14, tr.thump(48, 9), 0.22)
for i, (a, side, b) in enumerate(E["talk"]):
    L = max(0.6, b - a)
    tr.place(a, babble(L, 210 if side == "l" else 300, i), 0.10 if side == "l" else 0.07, -0.2 if side == "l" else 0.2)
h = E["hangup"]
for k in range(3): tr.place(h + 0.15 + k * 0.32, tone(425, 0.18, 0.6), 0.1)
tr.place(E["toss"][1], tr.thump(120, 14), 0.25)
tr.place(E["booked"], tr.sparkle(), 0.12); tr.place(E["booked"], tr.bell(1568, 0.8), 0.06); tr.place(E["booked"] + 0.1, tr.bell(2093, 0.8), 0.05)
for c in E["caps"]: tr.place(c, tr.bell(659, 1.4), 0.035)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
