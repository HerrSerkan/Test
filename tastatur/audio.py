"""Ton für "Seine Tastatur wusste es schon." – Handy, Tippen, Vorschläge, Senden; ruhige Klaviermusik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 34)
tr.place(0, tr.room(D, 150), 0.2)
a, b = E["phone"]
tr.place(a - 0.3, tr.tick(2600), 0.12); tr.place(b + 0.3, tr.thump(140, 18), 0.18)
for l in E["leo"]:
    tr.place(l, tr.bell(1568, 0.4), 0.1); tr.place(l + 0.08, tr.bell(2093, 0.4), 0.08)
for t0, t1 in [E["type"], (E["pick"], E["pick"] + 0.7)]:
    t = t0
    while t < t1:
        tr.place(t, tr.tick(3500 + 300 * np.sin(t * 9)), 0.07); t += 0.11
for s in E["sugg"]:
    tr.place(s, tr.bell(880, 1.2), 0.06)
tr.place(E["zoom"][0], tr.whoosh(0.4), 0.1)
tr.place(E["send"], tr.glide(600, 1400, 0.12), 0.12)
for c in E["caps"]:
    tr.place(c, tr.bell(523, 1.8), 0.05)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
