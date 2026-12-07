"""Ton für "Sie kannte die Schritte." – schwere Schritte, Geschrei-Dröhnen, Lichtschalter, Tür, Klopfen; Klaviermusik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 48)
tr.place(0, tr.room(D, 140), 0.25)
t = 0.0
while t < 3.6:                                                   # schwere Schritte früher
    tr.place(t, tr.thump(55, 12), 0.35, pan=0.5); t += 0.55
for s in E["shouts"]:
    x = tr.x(1.2)
    tr.place(s, tr.lp(tr.noise(1.2), 600) * (0.6 + 0.4 * np.abs(np.sin(x * 14))) * np.sin(np.pi * x / 1.2), 0.25, pan=0.5)
    tr.place(s, tr.thump(80, 9), 0.3, pan=0.5)
for l in E["lampOff"]:
    tr.place(l, tr.tick(2600), 0.35); tr.place(l + 0.02, tr.tick(1300), 0.2)
a, b = E["steps"]
t = a
while t < b:                                                     # leise Schritte heute
    tr.place(t, tr.step(), 0.22, pan=0.5); t += 0.6
x = tr.x(0.8)
tr.place(E["open"], tr.glide(300, 480, 0.8) * (0.5 + 0.5 * np.sin(x * 70)), 0.08, pan=0.5)
for k in range(3):
    tr.place(E["knock"] + k * 0.7, tr.thump(160, 22), 0.3, pan=0.4)
for c in E["shots"][1:]:
    tr.place(c - 0.1, tr.whoosh(0.25), 0.06)
for tx in E["texts"]:
    tr.place(tx, tr.bell(440, 2.0), 0.05)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
