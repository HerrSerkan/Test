"""Ton für "Gleicher Hund." – Effekte (Bellen synthetisch); Musik mit tools/mix_music.py darunter."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track, SR
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]
tr = Track(D, 17)


def bark():
    x = tr.x(0.22)
    f = 520 * np.exp(-x * 4) + 260
    tone = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.3
    s = tr.bp(tone + tr.noise(0.22) * 0.4, 300, 3000) * np.minimum(1, x / 0.01) * np.exp(-x * 14)
    return s


x = tr.x(0.6)
tr.place(0.05, tr.glide(300, 520, 0.6) * (0.6 + 0.4 * np.sin(x * 90)), 0.07)        # Tür knarrt
for w in E["woof"]:
    tr.place(w, bark(), 0.6, pan=-0.1); tr.place(w + 0.25, bark(), 0.5, pan=-0.1)
t = 0.4
while t < 1.1:
    tr.place(t, tr.step(), 0.25); t += 0.11
a, b = E["zoom"]
t = a
while t < b:
    tr.place(t, tr.step(), 0.28, pan=np.sin(t * 4) * 0.6); t += 0.09
a, b = E["sniff"]
t = a + 0.1
while t < a + 2.2:
    tr.place(t, tr.bp(tr.noise(0.07), 2000, 7000) * np.exp(-tr.x(0.07) * 40), 0.25, pan=0.4); t += 0.16
for s in E["speech"]:
    tr.place(s, tr.pop(800), 0.18)
tr.place(E["climb"], tr.whoosh(0.35), 0.25, pan=0.5); tr.place(E["climb"] + 0.35, tr.thump(120, 16), 0.3, pan=0.5)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
