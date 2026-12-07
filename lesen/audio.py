"""Ton für "Gleicher Text." – Effekte; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 43)
tr.place(0, tr.room(D, 260), 0.2)
for k, l in enumerate(E["levels"]):
    tr.place(l, tr.whoosh(0.3), 0.12); tr.place(l + 0.05, tr.tick(2000 + k * 200), 0.2)
for c in E["checks"]:
    tr.place(c, tr.bell(1760, 0.5), 0.1); tr.place(c + 0.08, tr.bell(2349, 0.5), 0.08)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.15)
tr.place(8.0, tr.thump(60, 6), 0.45); tr.place(8.0, tr.glide(200, 90, 0.6), 0.15)
tr.place(E["fact"], tr.sparkle(2093), 0.12); tr.place(E["fact"], tr.thump(80, 9), 0.3)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
