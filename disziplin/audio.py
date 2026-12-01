"""Ton für "Der Wecker klingelte für alle drei." – Wecker, Schlummertaste, Schritte, Tür, Joggen; treibende Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 29)
tr.place(0, tr.room(D, 140), 0.18)


def ring(t, L=1.0, g=0.12):
    k = 0.0
    while k < L:
        tr.place(t + k, tr.bell(2400, 0.12), g); tr.place(t + k + 0.06, tr.bell(2400, 0.12), g)
        k += 0.25


for d in E["days"]:
    s = d["s"]
    ring(s + 0.6)
    tr.place(s + 1.1, tr.thump(160, 20), 0.25, pan=-0.4)                 # Talent drückt Schlummertaste
    tr.place(s + 1.0, tr.puff(), 0.15, pan=-0.2)                         # Decke
    for k in range(6):
        tr.place(s + 2.4 + k * 0.38, tr.step(), 0.25, pan=0.2 + k * 0.08)
    tr.place(s + 4.5, tr.whoosh(0.5), 0.12, pan=0.6)                     # Tür
    if d["mot"] == "try":
        tr.place(s + 1.5, tr.puff(), 0.12); tr.place(s + 3.8, tr.puff(), 0.15); tr.place(s + 4.0, tr.thump(120, 14), 0.15)
for m in E["montage"]:
    ring(m + 0.05, 0.3, 0.1); tr.place(m + 0.5, tr.whoosh(0.3), 0.1, pan=0.6)
s = E["last"]
ring(s + 0.6)
for k in range(14):
    tr.place(s + 3.0 + k * 0.4, tr.step(), 0.28, pan=0.6 * k / 14)
tr.place(s + 8.5, tr.glide(300, 900, 1.2), 0.06); tr.place(s + 8.6, tr.sparkle(1568), 0.1)
tr.place(E["line2"], tr.bell(440, 2.4), 0.08)
tr.place(E["line3"], tr.thump(55, 5), 0.6); tr.place(E["line3"], tr.bell(330, 3.0), 0.12)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
