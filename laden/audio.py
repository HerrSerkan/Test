"""Ton für "Wenn du einen Laden verlässt…" – Ladenglocke, Schritte, Spannung, Kasse; Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 46)
tr.place(0, tr.room(D, 260), 0.2)
for a, b in (E["walkI"], E["walkO"], E["walkE"]):
    t = a
    while t < b:
        tr.place(t, tr.step(), 0.18); t += 0.45
for t in (E["walkO"][1], E["walkE"][1]):
    tr.place(t - 0.1, tr.bell(2637, 0.8), 0.12); tr.place(t, tr.bell(3136, 0.8), 0.1)     # Türglocke
for p in E["phases"]:
    tr.place(p, tr.whoosh(0.3), 0.1)
for d in E["deltas"]:
    tr.place(d, tr.tick(2200), 0.12)
tr.place(E["phases"][3], tr.glide(200, 160, 2.4) * 0.6, 0.08)                        # Spannung
tr.place(E["ask"], tr.pop(800), 0.18); tr.place(E["ask"] + 0.3, tr.thump(70, 8), 0.35)
tr.place(E["buy"], tr.coin(), 0.3); tr.place(E["buy"] + 0.15, tr.coin(), 0.25); tr.place(E["tax"], tr.bell(1760, 0.6), 0.12)
tr.place(E["bye"], tr.pop(800), 0.15)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
