"""Ton für "Planer oder Aufschieber?" – Kalender-Blättern, Schellen, Chaos-Geräusche; weihnachtliche Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 51)
t = 0.0
while t < D:                                                     # Schlittenschellen im Takt
    for k in range(3):
        tr.place(t + k * 0.06, tr.bell(4200 + k * 300, 0.25), 0.02, pan=np.sin(t) * 0.5)
    t += 0.55
for d in E["days"]:
    tr.place(d, tr.bp(tr.noise(0.15), 2000, 7000) * np.exp(-tr.x(0.15) * 20), 0.25)
tr.place(E["shock"], tr.thump(70, 7), 0.5); tr.place(E["shock"], tr.glide(600, 1200, 0.3), 0.1)
a, b = E["chaos"]
t = a
while t < b:
    tr.place(t, tr.crunch(0.12), 0.25, pan=np.sin(t * 13) * 0.6); t += 0.11
L = b - a; x = tr.x(L)
tr.place(a, tr.bp(tr.noise(L), 300, 3000) * np.sin(np.pi * x / L), 0.25)
tr.place(b, tr.sparkle(2093), 0.12)
tr.place(E["switch"], tr.thump(80, 9), 0.3)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
