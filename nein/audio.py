"""Ton für "Sie sagte NEIN": Party-Geräusche, Pop-Blasen, Herzschlag bei der Abfuhr, Tür, Handy-Töne, Titel-Whooshes."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]; SR = 44100
tr = Track(D, 44)
crowd = tr.bp(tr.noise(36.0), 300, 2000); f = int(1.5 * SR); crowd[-f:] *= np.linspace(1, 0, f)
tr.place(0, crowd, 0.05)
tr.place(0.15, tr.thump(70, 6), 0.4); tr.place(0.15, tr.whoosh(0.4), 0.12)
for s in E["split"][1:]: tr.place(s - 0.1, tr.whoosh(0.4), 0.12)
for c in E["cuts"]: tr.place(c - 0.05, tr.whoosh(0.25), 0.05)
for l in E["labels"]: tr.place(l, tr.pop(500), 0.12)
for q in E["quest"]: tr.place(q, tr.thump(90, 10), 0.2); tr.place(q, tr.glide(900, 500, 0.3), 0.06)
for b in E["bubs"]: tr.place(b, tr.pop(820), 0.12)
for k in range(6): tr.place(E["sorry"] + 0.2 + k * 0.42, tr.thump(55, 9), 0.4)
tr.place(E["stumble"], tr.crunch(0.2), 0.12)
tr.place(E["door"], tr.thump(160, 18), 0.25)
tr.place(E["spark"], tr.sparkle(), 0.1)
for d in E["drafts"]: tr.place(d, tr.tick(3200), 0.08)
for t0 in E["titles"]: tr.place(t0, tr.bell(1047, 0.8), 0.06)
tr.place(E["newgirl"], tr.sparkle(), 0.1); tr.place(E["check"], tr.bell(1568, 0.5), 0.08); tr.place(E["check"] + 0.08, tr.bell(2093, 0.6), 0.06)
for e in E["end"]: tr.place(e, tr.thump(70, 6), 0.35); tr.place(e, tr.bell(523, 2.0), 0.06)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
