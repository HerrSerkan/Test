"""Ton für "Gleiche Schlafenszeit." – Effekte; Musik (ruhig) mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 25)
tr.place(0, tr.room(D, 150), 0.2)
tr.place(E["click"], tr.tick(3000), 0.5); tr.place(E["click"] + 0.02, tr.tick(1400), 0.3)
for s in E["speech"]:
    tr.place(s, tr.pop(780), 0.16)
for j in E["jerk"]:
    tr.place(j - 0.3, tr.glide(800, 200, 0.3), 0.1); tr.place(j, tr.thump(90, 10), 0.45); tr.place(j + 0.05, tr.crunch(0.15), 0.2)
x = tr.x(1.2)
tr.place(E["bang"], tr.lp(tr.noise(1.2), 2500) * np.exp(-x * 5) * 1.5, 0.9, pan=0.4); tr.place(E["bang"], tr.thump(45, 4), 0.8, pan=0.3)
tr.place(E["morning"], tr.sparkle(1568), 0.12)
for k in range(4):                                 # Vögel am Morgen
    tr.place(E["morning"] + 0.4 + k * 0.5, tr.glide(3000, 4200, 0.12), 0.05, pan=-0.3)
tr.place(E["big"], tr.thump(80, 9), 0.35); tr.place(E["big"], tr.pop(520), 0.22)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
