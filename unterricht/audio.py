"""Ton für "Gleiche langweilige Stunde." – Effekte; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 23)
x = tr.x(D)
tr.place(0, tr.room(D, 260), 0.25)
t = 0.0
while t < D:                                   # Uhr tickt
    tr.place(t, tr.tick(2200), 0.05, pan=0.6); t += 1.0
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.18)
tr.place(E["blur"][0], tr.glide(900, 300, 0.5), 0.07); tr.place(E["blur"][0], tr.whoosh(0.5), 0.12)
tr.place(E["focus"], tr.glide(300, 1000, 0.3), 0.07); tr.place(E["focus"] + 0.25, tr.tick(3000), 0.2)
a, b = E["shake"]
L = b - a; xs = tr.x(L)
tr.place(a, np.sin(2 * np.pi * 900 * xs) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * xs))) * 0.4, 0.06, pan=0.5)
tr.place(E["att"], tr.thump(70, 7), 0.6); tr.place(E["att"], tr.crunch(0.25), 0.3)
a, b = E["cross"]
tr.place(a, tr.glide(500, 520, b - a) * 0.6, 0.05); tr.place(a + 0.2, tr.glide(530, 510, b - a - 0.2) * 0.6, 0.05)
tr.place(E["big"], tr.thump(80, 9), 0.4); tr.place(E["big"], tr.pop(520), 0.25)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
