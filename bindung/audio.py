"""Ton für "Bindungstypen" – Nachrichten-Töne, Stille, Decke, neue Nachricht; Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 37)
t = 0.1
while t < E["stop"]:
    tr.place(t, tr.bell(1568 + 300 * np.sin(t * 5), 0.25), 0.06, pan=np.sin(t * 2) * 0.6); t += 0.22
t = E["loop"]
while t < D:
    tr.place(t, tr.bell(1568, 0.25), 0.06); t += 0.22
tr.place(E["stop"], tr.glide(900, 250, 0.8), 0.08)
tr.place(E["hide"][0], tr.puff(), 0.3)
tr.place(E["p2"], tr.whoosh(0.4), 0.12)
tr.place(E["msg"], tr.bell(1568, 0.6), 0.14); tr.place(E["msg"] + 0.09, tr.bell(2093, 0.6), 0.12)
tr.place(E["msg"] + 0.3, tr.sparkle(2093), 0.1)
tr.place(E["title"] + 0.6, tr.thump(70, 8), 0.35)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
