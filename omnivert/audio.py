"""Ton für "Omnivertiert: alles oder nichts." – Party, Absturz, Ruhe, Nachrichten, Klingel; Musik (Party gedämpft zu Hause)."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 47)
L = E["home"]
tr.place(0, tr.bp(tr.noise(L), 300, 3000) * 0.8, 0.1)
tr.place(E["loop"], tr.bp(tr.noise(D - E["loop"]), 300, 3000) * 0.8, 0.1)
tr.place(E["crash"], tr.glide(900, 120, 0.6), 0.14); tr.place(E["crash"] + 0.5, tr.thump(80, 9), 0.3)
tr.place(E["home"], tr.room(E["loop"] - E["home"], 160), 0.25); tr.place(E["home"] + 0.4, tr.puff(), 0.3)
for p in E["pings"]:
    tr.place(p, tr.bell(1568, 0.4), 0.12); tr.place(p + 0.08, tr.bell(2093, 0.4), 0.1)
tr.place(E["out"], tr.whoosh(0.4), 0.2); tr.place(E["out"] + 0.1, tr.sparkle(2093), 0.12)
tr.place(E["title"], tr.thump(70, 8), 0.3)
tr.place(E["bell"], tr.bell(1318, 0.8), 0.18); tr.place(E["bell"] + 0.35, tr.bell(1046, 1.0), 0.16)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.15)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
