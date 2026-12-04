"""Ton für "Happy Birthday" – Effekte (Raum, Blasen, Pusten, Klatschen); Musik: geburtstag/birthday_music.py."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 30)
tr.place(0, tr.room(D, 220), 0.25)
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.16)
tr.place(E["notyet"], tr.thump(120, 12), 0.2)
x = tr.x(0.6)
tr.place(E["blow"] - 0.2, tr.lp(tr.noise(0.6), 1500) * np.sin(np.pi * x / 0.6), 0.5)       # pusten
for k in range(14):                                                                           # Klatschen
    tr.place(E["blow"] + 0.4 + k * 0.09 + 0.03 * np.sin(k * 7), tr.bp(tr.noise(0.06), 800, 4000) * np.exp(-tr.x(0.06) * 60), 0.25, pan=np.sin(k) * 0.6)
tr.place(E["again"], tr.thump(70, 8), 0.35)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
