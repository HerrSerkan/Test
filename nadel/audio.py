"""Ton für "Wenn du die Nadel siehst." – Effekte; Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 36)
tr.place(0, tr.room(D, 220), 0.2)
for t in (0.0, E["loop"]):
    tr.place(t + 0.05, tr.bp(tr.noise(0.25), 2000, 7000) * np.exp(-tr.x(0.25) * 10), 0.2)      # spritz
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.16)
tr.place(E["tap"], tr.tick(3200), 0.25); tr.place(E["tap"] + 0.2, tr.tick(3200), 0.25)
tr.place(1.0, tr.glide(300, 900, 4.8) * 0.5, 0.04)                                               # Spannung steigt
tr.place(E["yoink"], tr.whoosh(0.3), 0.2, pan=0.5)
tr.place(E["faint"] + 0.2, tr.glide(700, 150, 0.6), 0.1, pan=0.5); tr.place(E["faint"] + 0.6, tr.thump(90, 9), 0.4, pan=0.5)
tr.place(E["poke"], tr.pop(1400), 0.3, pan=-0.5); tr.place(E["poke"], tr.tick(4000), 0.2, pan=-0.5)
tr.place(E["done"] + 0.1, tr.bell(1318, 0.8), 0.1); tr.place(E["done"] + 0.25, tr.bell(1760, 0.8), 0.08)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
