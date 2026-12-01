"""Ton für "Du antwortest in 3 Sekunden." – Chat-Töne (senden, empfangen, tippen), Herzen, Karten; Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 26)
for t in E["sent"]:
    tr.place(t, tr.glide(600, 1400, 0.12), 0.15); tr.place(t + 0.02, tr.whoosh(0.2), 0.08)
for t in E["recv"]:
    tr.place(t, tr.bell(1568, 0.6), 0.12); tr.place(t + 0.09, tr.bell(2093, 0.6), 0.1)
for a, b in E["typingYou"] + [E["typingThem"]]:
    t = a
    while t < b:
        tr.place(t, tr.tick(3500 + 300 * np.sin(t * 7)), 0.08); t += 0.09 + 0.05 * abs(np.sin(t * 13))
tr.place(E["seen"], tr.pop(900), 0.12)
for h in E["heads"]:
    tr.place(h, tr.whoosh(0.25), 0.06)
tr.place(E["online"], tr.pop(1200), 0.12)
for k in range(5):
    tr.place(E["online"] + 0.5 + k * 1.3, tr.bell(1318, 0.3), 0.05, pan=-0.3)
tr.place(E["story"], tr.sparkle(1760), 0.07)
t = E["almost"]
for k in range(3):
    tr.place(t + k * 0.12, tr.tick(3200), 0.08)
tr.place(t + 3.2, tr.tick(1800), 0.1); tr.place(t + 3.3, tr.tick(1800), 0.1)        # löschen
a, b = E["likes"]
t = a
while t < b:
    tr.place(t, tr.pop(1000 + 200 * np.sin(t)), 0.07, pan=0.2); t += 0.5
tr.place(E["red"], tr.thump(70, 8), 0.35)
for k, c in enumerate(E["cards"]):
    tr.place(c, tr.thump(80 + k * 10, 9), 0.3); tr.place(c, tr.pop(600 + k * 100), 0.15)
tr.place(E["end"], tr.thump(60, 6), 0.35)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
