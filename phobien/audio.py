"""Ton für "Die neun körperlichen Phobien": Nacht-Atmo, Wellen, Hai, Taschenlampe, Spinne, Glas, Clown, Donner, Monitor, Schiffshorn, Aufzug."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]; SR = 44100
tr = Track(D, 40)
def tone(f, L, g=1.0, a=0.01, r=0.05):
    t = np.arange(int(L * SR)) / SR; env = np.minimum(1, t / a) * np.minimum(1, (L - t) / r)
    return (np.sin(2 * np.pi * f * t) * env * g).astype(np.float32)
def fade(x, a=0.4):
    n = int(a * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
tr.place(0, tr.room(D, 150), 0.12)
tr.place(E["title"], tr.thump(60, 5), 0.45); tr.place(E["title"] - 0.3, tr.whoosh(0.5), 0.12); tr.place(E["title"], tr.sparkle(), 0.06)
for a, m, b in E["seg"]:
    tr.place(a, tr.whoosh(0.35), 0.08); tr.place(m, tr.whoosh(0.3), 0.07); tr.place(a + 0.9, tr.thump(70, 6), 0.3)
    for k in np.arange(a + 0.2, m, 0.43): tr.place(k, tr.step(), 0.05)
s = E["seg"]
# Meer
waves = tr.lp(tr.noise(s[0][2] - s[0][1]), 500) * (0.6 + 0.4 * np.sin(np.arange(int((s[0][2] - s[0][1]) * SR)) / SR * 2 * np.pi * 0.25)).astype(np.float32)
tr.place(s[0][1], fade(waves), 0.25); tr.place(E["shark"], tr.lp(tr.whoosh(2.5), 400), 0.25)
# Dunkelheit
for k in np.arange(s[1][1], s[1][2], 0.62): tr.place(k, tr.thump(55, 9), 0.3); tr.place(k + 0.15, tr.thump(48, 9), 0.2)
for o in E["torchOff"]: tr.place(o, tr.tick(1800), 0.15)
for o in E["torchOn"]: tr.place(o, tr.tick(2400), 0.12)
# Spinne
tr.place(E["spider"], tr.glide(300, 900, 1.2), 0.04); tr.place(E["spider"] + 1.5, tr.crunch(0.1), 0.06)
# Glas
for k in range(8): tr.place(E["crack"] + k * 0.22, tr.crunch(0.08), 0.12)
tr.place(s[3][1], tr.lp(tr.noise(4), 300), 0.1)
# Clown
for i, f in enumerate([523, 659, 784, 659, 523, 659, 784, 1047]): tr.place(s[4][1] + 0.2 + i * 0.2, tone(f, 0.18, 0.5), 0.05)
tr.place(E["clown"], tr.pop(400), 0.3); tr.place(E["clown"] + 0.05, tone(350, 0.35, 0.8) * np.sign(np.sin(np.arange(int(0.35 * SR)) / SR * 2 * np.pi * 30)).astype(np.float32), 0.08); tr.place(E["clown"], tr.sparkle(), 0.08)
# Gewitter
tr.place(s[5][1], fade(tr.bp(tr.noise(s[5][2] - s[5][1]), 2000, 8000)), 0.05)
for f in E["flash"]: tr.place(f, tr.crunch(0.25), 0.2); tr.place(f + 0.15, tr.lp(tr.noise(2.5) * np.exp(-np.arange(int(2.5 * SR)) / SR * 1.6).astype(np.float32), 180), 0.9)
# Krankenhaus: Monitor-Piepen nach BPM
b = E["bpm"]; t = s[6][1]
def bpm_at(t):
    for i in range(1, len(b)):
        if t <= b[i][0]: return b[i - 1][1] + (b[i][1] - b[i - 1][1]) * (t - b[i - 1][0]) / (b[i][0] - b[i - 1][0])
    return b[-1][1]
while t < s[6][2]: tr.place(t, tone(1000, 0.08, 0.5), 0.06); t += 60 / bpm_at(t)
tr.place(E["needle"], tr.glide(1200, 2400, 1.4), 0.03)
# Schiff
tr.place(E["ship"] + 0.3, fade(tone(98, 2.2, 0.7) + tone(147, 2.2, 0.4), 0.3), 0.25)
# Aufzug
tr.place(s[8][1] + 0.1, tr.bell(1319, 0.8), 0.08); tr.place(E["squeeze"], tr.lp(tr.noise(3), 120), 0.2)
for k in np.arange(E["alarm"], s[8][2], 0.5): tr.place(k, tone(880, 0.22, 0.6), 0.06)
tr.place(E["end"] + 0.3, tr.thump(60, 5), 0.35); tr.place(E["endQ"], tr.bell(523, 2.0), 0.06); tr.place(E["lightsOut"], tr.tick(1500), 0.18)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
