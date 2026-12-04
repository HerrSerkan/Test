"""Ton für "Die Party ist ein Ladegerät." – Partylärm, Licht an, Zuhause-Ruhe, Katze; Musik: Party-Beat (gedämpft zu Hause)."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 31)
L = E["lights"]
x = tr.x(L)
tr.place(0, tr.bp(tr.noise(L), 300, 3000) * (0.7 + 0.3 * np.sin(x * 5)), 0.12)                 # Menge
L2 = D - E["loop"]; x2 = tr.x(L2)
tr.place(E["loop"], tr.bp(tr.noise(L2), 300, 3000) * 0.8, 0.12)
tr.place(L, tr.tick(2600), 0.4); tr.place(L, tr.glide(600, 200, 0.6), 0.1)
tr.place(E["home"], tr.room(E["loop"] - E["home"], 160), 0.25)
for k in range(3):
    tr.place(E["home"] + 1.5 + k * 1.6, tr.glide(500, 700, 0.25), 0.04, pan=-0.5)                  # Katze schnurrt/miaut leise
tr.place(E["t1"], tr.thump(70, 8), 0.3); tr.place(E["t1"] + 0.6, tr.bell(880, 1.2), 0.08)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.15)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
