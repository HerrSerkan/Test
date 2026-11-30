"""Ton für "1 Minute kalt duschen" – Duschwasser, Schnitt-Whooshes, Herzschlag, Stift; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 20)
for a, b in E["water"]:
    L = b - a
    x = tr.x(L)
    tr.place(a, tr.bp(tr.noise(L), 900, 9000) * np.minimum(1, x / 0.03) * np.clip((L - x) / 0.03, 0, 1), 0.12)
for c, k in zip(E["cuts"], E["kinds"]):
    if c > 0:
        tr.place(c - 0.05, tr.whoosh(0.18), 0.12)
    if k == "chart":
        x = tr.x(0.4); tr.place(c + 0.15, tr.bp(tr.noise(0.4), 2500, 8000) * (0.5 + 0.5 * np.abs(np.sin(x * 60))) * 0.6, 0.12)
    if k == "brain":
        tr.place(c, tr.sparkle(1760), 0.06)
    if k == "skin":
        for i in range(6):
            tr.place(c + 0.1 + i * 0.13, tr.tick(3000 + i * 200), 0.12)
a, b = E["heart"]
for t in np.arange(1.0, 3.6, 0.32):
    tr.place(t, tr.thump(55, 14), 0.25); tr.place(t + 0.12, tr.thump(50, 16), 0.16)
tr.place(E["up"], tr.sparkle(2093), 0.12); tr.place(E["up"], tr.thump(70, 8), 0.3)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
