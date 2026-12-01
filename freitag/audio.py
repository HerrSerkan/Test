"""Ton für "Freitagabend." – Handy-Töne, Tippen, Senden, Nachrichten der anderen, Löschen; ruhige Klaviermusik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 27)
tr.place(0, tr.room(D, 160), 0.2)
for a in E["chatOn"]:
    tr.place(a - 0.3, tr.tick(2600), 0.12); tr.place(a - 0.25, tr.glide(500, 900, 0.12), 0.05)
for b in E["chatOff"]:
    tr.place(b + 0.3, tr.thump(140, 18), 0.18)
a, b = E["type"]
t = a
while t < b:
    tr.place(t, tr.tick(3600 + 400 * np.sin(t * 9)), 0.07); t += 0.08 + 0.04 * abs(np.sin(t * 17))
tr.place(E["send"], tr.glide(600, 1400, 0.12), 0.15); tr.place(E["send"], tr.whoosh(0.2), 0.08)
for s in E["seen"]:
    tr.place(s, tr.tick(1800), 0.05)
for m in E["newmsg"]:
    tr.place(m, tr.bell(1568, 0.4), 0.07); tr.place(m + 0.07, tr.bell(2093, 0.4), 0.05)
tr.place(E["del"][0], tr.pop(700), 0.12); tr.place(E["del"][1], tr.tick(2000), 0.15)
tr.place(E["gone"], tr.whoosh(0.35), 0.12)
for c in E["caps"]:
    tr.place(c, tr.bell(523, 1.6), 0.04)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
