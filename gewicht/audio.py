"""Ton für "Leicht vs. schwer" – Effekte (Wochen-Ticks, Ergebnis-Töne); Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 19)
tr.place(0.05, tr.whoosh(0.4), 0.15)
for i, w in enumerate(E["weeks"]):
    tr.place(w, tr.tick(1800 + i * 90), 0.3); tr.place(w, tr.glide(300 + i * 40, 500 + i * 60, 0.25), 0.05)
t = 0.0                                                     # dumpfe Wiederholungen (schwer)
while t < E["loop"]:
    tr.place(t + E["repH"] * 0.5, tr.thump(55, 12), 0.08, pan=0.4); t += E["repH"]
tr.place(E["result"], tr.thump(70, 8), 0.4); tr.place(E["result"], tr.bell(880, 1.4), 0.12)
for k, tt in enumerate(E["tags"]):
    tr.place(tt, tr.pop(700 + k * 150), 0.25)
tr.place(E["src"], tr.sparkle(2093), 0.06)
tr.place(E["loop"], tr.whoosh(0.4), 0.15)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
