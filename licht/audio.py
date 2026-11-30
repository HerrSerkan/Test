"""Ton für "Wenn du unten das Licht ausmachst" – Effekte; Musik (spukig) mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 22)
tr.place(0, tr.room(D, 180), 0.25)
for t in (E["off"], E["off2"]):
    tr.place(t, tr.tick(3000), 0.5); tr.place(t + 0.02, tr.tick(1500), 0.3)
for a, b in E["run"]:
    t = a
    while t < b:
        tr.place(t, tr.step(), 0.4, pan=0.3 if a < 2 else -0.4); t += 0.085
for a, b in E["walk"]:
    t = a
    while t < b:
        tr.place(t, tr.step(), 0.18, pan=-0.3 if a < 3 else 0); t += 0.5
tr.place(E["slam"], tr.thump(70, 6), 0.6, pan=0.4); tr.place(E["slam"], tr.crunch(0.2), 0.3, pan=0.4)
x = tr.x(1.1)
tr.place(E["creak"], tr.glide(260, 420, 1.1) * (0.5 + 0.5 * np.sin(x * 70)), 0.12)
tr.place(E["meow"], tr.glide(700, 1100, 0.25) * 0.8, 0.12); tr.place(E["meow"] + 0.25, tr.glide(1100, 600, 0.35) * 0.8, 0.12)
tr.place(E["meow"] + 0.1, tr.sparkle(2349), 0.06)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.18)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
