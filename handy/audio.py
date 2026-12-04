"""Ton für "Gleiches Handy." – Effekte; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 33)
tr.place(0, tr.room(D, 160), 0.2)


def buzz(L=0.35):
    x = tr.x(L)
    return np.sin(2 * np.pi * 150 * x) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 9 * x))) * np.exp(-x * 2)


for b in E["bzz"]:
    tr.place(b + 0.05, tr.whoosh(0.25), 0.12); tr.place(b + 0.1, tr.pop(500), 0.15)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.16)
for b in E["bat"]:
    tr.place(b, tr.tick(1500), 0.15, pan=0.5)
tr.place(E["die"], tr.glide(800, 120, 0.6), 0.15, pan=0.5); tr.place(E["die"] + 0.6, tr.thump(80, 10), 0.3, pan=0.5)
a, b = E["ring"]
t = a
while t < b:                                          # echter Anruf: Klingelton + Vibration
    tr.place(t, tr.bell(1318, 0.3), 0.1); tr.place(t + 0.15, tr.bell(1568, 0.3), 0.08); tr.place(t, buzz(0.4), 0.1); t += 0.6
tr.place(E["missed"], tr.bell(880, 0.6), 0.1); tr.place(E["missed"] + 0.1, tr.bell(660, 0.8), 0.08)
tr.place(E["big"], tr.thump(80, 9), 0.35); tr.place(E["big"], tr.pop(520), 0.22)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
