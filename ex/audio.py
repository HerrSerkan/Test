"""Ton für "Schreib nicht deinem Ex" – Tippen (vor/zurück), NEIN-Kommentare, Warnung, Rettung; Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 45)
tr.place(0, tr.room(D, 150), 0.18)
PROG = [(0, .26), (1, .37), (2, .52), (2.4, .78), (3, .66), (4, .44), (4.8, .37), (5.6, .44), (6.4, .6), (7.2, .78), (7.8, .87), (8, .95), (9.4, .95), (10.2, .13), (10.8, 0)]
t = 0.05
while t < E["saved"]:
    a = np.interp(t, [x for x, y in PROG], [y for x, y in PROG]); b = np.interp(t + 0.1, [x for x, y in PROG], [y for x, y in PROG])
    if b > a: tr.place(t, tr.tick(3600), 0.07)                  # tippen
    elif b < a: tr.place(t, tr.tick(1800), 0.07)                # löschen
    t += 0.1
t = 0.4
while t < E["saved"]:
    dens = 0.25 if E["flood"] < t < E["saved"] else 0.7
    tr.place(t, tr.pop(1100 + 300 * np.sin(t * 5)), 0.05, pan=-0.5); t += dens * (0.6 if 2.4 < t < 4.8 else 1)
for w in (E["near"], E["last"]):
    for k in range(3): tr.place(w + k * 0.25, tr.bell(880, 0.2), 0.1)
tr.place(E["saved"], tr.sparkle(2093), 0.15); tr.place(E["saved"], tr.bell(1318, 1.2), 0.1)
tr.place(E["end"], tr.thump(70, 8), 0.35)
for c in E["caps"]: tr.place(c, tr.whoosh(0.25), 0.06)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
