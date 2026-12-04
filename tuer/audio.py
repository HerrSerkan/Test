"""Ton für "Wenn dir jemand zu früh die Tür aufhält" – Schritte, Fake-Jogging, Blasen; Musik darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 35)
tr.place(0, tr.room(D, 240), 0.2)
t = E["start"]
while t < E["arrive"]:
    tr.place(t, tr.step(), 0.22, pan=np.sin(t * 3) * 0.4); t += 0.33
a, b = E["jog"]
t = a
while t < b:
    tr.place(t, tr.step(), 0.18, pan=-0.5); t += 0.16
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.15)
tr.place(E["arrive"], tr.whoosh(0.4), 0.15)
tr.place(E["second"], tr.thump(90, 10), 0.3); tr.place(E["second"] + 0.05, tr.glide(600, 300, 0.5), 0.08)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
