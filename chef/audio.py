"""Ton für "Gleiches Team. Anderer Chef." – Effekte; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 18)
x = tr.x(D)
tr.place(0, tr.lp(tr.noise(D), 300) * (0.6 + 0.4 * np.abs(np.sin(x * 9))), 0.05)        # Fahrräder surren
t = 0.15
while t < D - 0.2:                                                                    # Münz-Klimpern
    if not (E["zoom2"][0] <= t < E["zoom2"][1]):
        tr.place(t, tr.coin(), 0.05 if t < 9 else 0.07, pan=0.3)
    t += 0.42 if t < 9 else 0.24
tr.place(E["zoom1"][0], tr.whoosh(0.35), 0.25); tr.place(E["zoom2"][0], tr.whoosh(0.35), 0.25); tr.place(E["zoom2"][1], tr.whoosh(0.35), 0.2)
tr.place(E["faster"], tr.thump(80, 9), 0.5); tr.place(E["faster"], tr.crunch(0.25), 0.3)
tr.place(E["zoom2"][0] + 0.1, tr.sparkle(1760), 0.12)
for m in E["months"]:
    tr.place(m, tr.bell(1318, 0.8), 0.12)
for q in E["quit"]:
    tr.place(q, tr.pop(600), 0.25, pan=-0.4); tr.place(q + 0.6, tr.glide(500, 250, 0.4), 0.06, pan=-0.4)
tr.place(E["help"], tr.thump(140, 18), 0.3, pan=-0.3)
tr.place(E["hire"], tr.pop(900), 0.2, pan=-0.3)
tr.place(E["upgrade"], tr.sparkle(2093), 0.15); tr.place(E["upgrade"], tr.glide(400, 1200, 0.5), 0.06)
tr.place(E["cheer"], tr.sparkle(2637), 0.15)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
