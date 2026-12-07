"""Ton für "Er zahlt immer": Diner-Gemurmel, Kartenzahlung, Geschenk, Straße, Handy-Töne, Tippen."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]; SR = 44100
tr = Track(D, 42)
s1, s2, s3 = E["shots"]
def seg(sig, a, b):
    n0, n1 = int(a * SR), int(b * SR); x = sig[: n1 - n0].copy(); f = int(0.4 * SR)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
# Diner: Gemurmel (bandpass-Rauschen moduliert) + Geschirr
mur = tr.bp(tr.noise(s1), 250, 1800) * (0.6 + 0.4 * np.sin(np.arange(int(s1 * SR)) / SR * 2 * np.pi * 1.7)).astype(np.float32)
tr.place(0, seg(mur, 0, s1), 0.08)
for k in np.arange(0.8, s1, 1.6): tr.place(k, tr.tick(5200), 0.03)
tr.place(s1, seg(tr.lp(tr.noise(s2 - s1), 400), s1, s2), 0.10)   # Straße
tr.place(s2, seg(tr.room(D - s2, 140), s2, D), 0.12)
for b in E["bubbles"]: tr.place(b, tr.pop(760), 0.10)
tr.place(E["pay"][0], tr.tick(2000), 0.1); tr.place(E["pay"][1], tr.bell(1760, 0.3), 0.12); tr.place(E["pay"][1] + 0.12, tr.bell(2350, 0.4), 0.1)
for c in E["count"]:
    for k in range(14): tr.place(c + k * 0.08, tr.tick(3000 - k * 80), 0.05)
tr.place(E["gift"][0], tr.whoosh(0.3), 0.08); tr.place(E["gift"][1], tr.sparkle(), 0.08)
tr.place(E["phones"], tr.glide(500, 1100, 0.2), 0.07)
for k in np.arange(E["walk"][0], E["walk"][1], 0.3): tr.place(k, tr.step(), 0.06)
for s in E["shots"]: tr.place(s - 0.3, tr.whoosh(0.4), 0.05)
tr.place(E["bank"], tr.glide(600, 900, 0.15), 0.06)
tr.place(E["phoneDown"], tr.thump(140, 16), 0.15); tr.place(E["phoneUp"], tr.tick(2400), 0.08)
tr.place(E["thought"], tr.bell(523, 2.0), 0.04)
for c in E["chat"]: tr.place(c, tr.bell(1568, 0.4), 0.07); tr.place(c + 0.07, tr.bell(2093, 0.4), 0.05)
for k in E["type"]: tr.place(k, tr.tick(3500 + 300 * np.sin(k * 11)), 0.06)
tr.place(E["sent"], tr.glide(600, 1400, 0.12), 0.12)
for c in E["caps"] + E["end"]: tr.place(c, tr.bell(659, 1.4), 0.03)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
