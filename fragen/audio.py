"""Ton für "Kann ich dich was fragen?" – Herzschlag (Tempo = BPM-Anzeige), Nachrichten, Tippen; Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 32)
BPM = [(0, 72), (2.0, 72), (2.6, 95), (4.0, 121), (5.0, 139), (7.0, 152), (7.5, 152), (8.2, 99), (9.0, 99), (9.4, 172), (10.8, 183), (11.0, 183), (11.6, 70), (12.6, 70), (13.0, 207), (14, 211)]
bpm = lambda t: np.interp(t, [a for a, b in BPM], [b for a, b in BPM])
t = 0.3
while t < D:                                                     # Herzschlag
    g = 0.12 + 0.25 * np.clip((bpm(t) - 70) / 140, 0, 1)
    tr.place(t, tr.thump(55, 14), g, pan=-0.4); tr.place(t + 0.12, tr.thump(50, 16), g * 0.7, pan=-0.4)
    t += 60 / bpm(t)
t = 0.05
while t < 1.6:
    tr.place(t, tr.tick(3600), 0.06); t += 0.07
for m, who in E["msgs"]:
    if who == "b":
        tr.place(m, tr.bell(1568, 0.4), 0.1); tr.place(m + 0.08, tr.bell(2093, 0.4), 0.08)
    elif who == "y":
        tr.place(m, tr.glide(600, 1400, 0.12), 0.12)
    else:
        for k in range(8):
            tr.place(m + k * 0.2, tr.tick(3000), 0.04)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.13)
for p in E["panic"]:
    tr.place(p, tr.thump(60, 6), 0.4); tr.place(p, tr.crunch(0.2), 0.2)
tr.place(E["charger"] + 0.4, tr.glide(600, 200, 0.6), 0.08)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
