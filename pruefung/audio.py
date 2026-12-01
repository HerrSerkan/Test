"""Ton für "Vor der Prüfung / nach der Prüfung" – Effekte; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 24)
x = tr.x(D)
tr.place(0, tr.bp(tr.noise(D), 300, 2500) * 0.4, 0.05)             # Schulflur
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.18)
tr.place(2.3, tr.glide(700, 260, 2.2), 0.06, pan=0)               # Akku sackt ab
tr.place(E["after"], tr.whoosh(0.4), 0.15); tr.place(E["after"], tr.bell(1046, 0.8), 0.06)
tr.place(E["hide"][0], tr.puff(), 0.3)
tr.place(E["result"], tr.whoosh(0.3), 0.15)
for k in range(3):
    tr.place(E["result"] + 0.1 + k * 0.12, tr.pop(700 + k * 150), 0.2, pan=(k - 1) * 0.5)
tr.place(E["result"] + 0.3, tr.glide(300, 1200, 0.7), 0.07); tr.place(E["result"] + 0.4, tr.sparkle(2093), 0.12)
tr.place(E["title"] + 1.0, tr.thump(70, 8), 0.4)
tr.place(E["loop"], tr.whoosh(0.4), 0.12)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
