"""Ton für "Worte sind Nägel." – Effekte (Worte, Nagel-Einschläge, Küche, Schritte, Herausziehen); Klaviermusik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 28)
c = E["cuts"]
x = tr.x(c[0])
tr.place(0, tr.lp(tr.noise(c[0]), 300) * 0.6, 0.15)                  # roter Raum: dumpfes Brummen
for w in E["words"]:
    tr.place(w, tr.whoosh(0.4), 0.18, pan=0.2)
for h in E["hits"]:
    tr.place(h, tr.thump(60, 9), 0.6, pan=0.3)
    tr.place(h, tr.bell(2600, 0.5), 0.08, pan=0.3); tr.place(h, tr.bell(3700, 0.4), 0.05, pan=0.3)   # Metall
    tr.place(h, tr.crunch(0.15), 0.3, pan=0.3)
L = D - c[1]; xs = tr.x(L)
tr.place(c[1], (np.sin(2 * np.pi * 60 * xs) * 0.3 + tr.lp(tr.noise(L), 200) * 0.5), 0.05)   # Kühlschrank
t = E["enter"]
while t < E["enter"] + 1.6:
    tr.place(t, tr.step(), 0.3, pan=-0.4); t += 0.42
xp = tr.x(0.9)
tr.place(E["pull"], np.sin(2 * np.pi * np.cumsum(np.linspace(1800, 900, len(xp))) / 44100) * np.exp(-xp * 3) * 0.5, 0.1)
tr.place(E["pull"] + 0.9, tr.bell(2200, 0.4), 0.06)
t = c[3] + 1.0
while t < c[4]:
    tr.place(t, tr.step(), 0.22, pan=-0.6); t += 0.5
tr.place(E["hole"], tr.thump(50, 3), 0.35); tr.place(E["hole"], tr.bell(220, 3.0), 0.12)
for cc in c:
    tr.place(cc - 0.1, tr.whoosh(0.25), 0.06)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
