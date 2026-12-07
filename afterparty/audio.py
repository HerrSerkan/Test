"""Ton für "Deine Wohnung. Ihre Party." – Partylärm, Blitze, Morgen, Katze, Runde 2; Musik (morgens gedämpft)."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 50)
tr.place(0, tr.lp(tr.noise(E["inside"]), 500) * 0.5, 0.08)
L = E["morning"] - E["inside"]
tr.place(E["inside"], tr.bp(tr.noise(L), 300, 3000) * 0.9, 0.12)
for t in (E["inside"], E["morning"]):
    tr.place(t - 0.1, tr.whoosh(0.3), 0.2)
for d in E["deltas"]:
    tr.place(d, tr.tick(2400), 0.12)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.15)
tr.place(E["three"], tr.bell(880, 0.8), 0.1)
tr.place(E["title"], tr.thump(70, 8), 0.3)
tr.place(E["morning"], tr.room(E["round2"] - E["morning"], 160), 0.25)
for k in range(4):
    tr.place(E["morning"] + 0.6 + k * 0.5, tr.glide(3000, 4200, 0.12), 0.04, pan=0.4)
tr.place(E["dead"], tr.glide(800, 120, 0.5), 0.15, pan=-0.5)
tr.place(E["round2"], tr.thump(60, 6), 0.4); tr.place(E["round2"], tr.bp(tr.noise(D - E["round2"]), 300, 3000), 0.12)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
