"""Ton für "Überraschungstest": Klassenraum, Papier, Kritzeln, Uhrticken, Herzschlag, Radierer, Reißen, Stempel, Zug."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
from sfx import Track
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, "build", "events.json")))
D = E["duration"]; SR = 44100
tr = Track(D, 49)
tr.place(0, tr.room(50, 220), 0.12)
tr.place(0.15, tr.thump(70, 6), 0.4); tr.place(0.15, tr.whoosh(0.4), 0.12)
for s in E["split"][1:]: tr.place(s - 0.1, tr.whoosh(0.4), 0.12); tr.place(s, tr.thump(70, 6), 0.3)
for c in E["cuts"]: tr.place(c - 0.05, tr.whoosh(0.22), 0.04)
for h in E["handout"]: tr.place(h + 0.3, tr.bp(tr.noise(0.25), 1500, 6000), 0.06)
for i in range(9): tr.place(E["qmarks"][0] + i * 0.29, tr.pop(600 + i * 40), 0.08)
for a, b in E["scratch"]:
    t = a
    while t < b: tr.place(t, tr.bp(tr.noise(0.07), 2500, 8000), 0.035, 0.3); t += 0.09 + 0.05 * abs(np.sin(t * 13))
a, b = E["clock"]
for i, t in enumerate(np.arange(a, b, 0.12)): tr.place(t, tr.tick(2400 if i % 2 else 1900), 0.07, -0.3)
for t in np.arange(a, b, 1.0): tr.place(t, tr.tick(1500), 0.06, 0.3)
for t in np.arange(E["think"], 25.0, 0.55): tr.place(t, tr.thump(55, 9), 0.3); tr.place(t + 0.15, tr.thump(48, 9), 0.2)
tr.place(E["thinkQ"], tr.glide(900, 300, 0.4), 0.08)
tr.place(E["idea"], tr.bell(1568, 0.6), 0.07)
tr.place(E["brk"], tr.crunch(0.12), 0.18)
for t in np.arange(E["erase"][0], E["erase"][1], 0.14): tr.place(t, tr.glide(1800, 2400, 0.1), 0.03)
tr.place(E["rip"], tr.bp(tr.noise(0.35), 800, 6000), 0.15)
tr.place(E["drop"], tr.tick(3200), 0.12); tr.place(E["drop"] + 0.12, tr.tick(2800), 0.08)
tr.place(E["grade"], tr.thump(80, 10), 0.45); tr.place(E["grade"], tr.crunch(0.1), 0.08)
tr.place(E["toss"][0] - 0.5, tr.crunch(0.3), 0.12); tr.place(E["toss"][0], tr.whoosh(0.5), 0.08); tr.place(E["toss"][1], tr.thump(160, 14), 0.2); tr.place(E["toss"][1] + 0.05, tr.sparkle(), 0.07)
rum = tr.lp(tr.noise(D - E["train"]), 160); f = int(0.8 * SR); rum[:f] *= np.linspace(0, 1, f)
tr.place(E["train"], rum, 0.12)
for t in np.arange(E["train"] + 0.4, D - 1, 0.9): tr.place(t, tr.thump(90, 20), 0.06); tr.place(t + 0.12, tr.thump(90, 20), 0.05)
for e in E["end"]: tr.place(e, tr.thump(70, 6), 0.3); tr.place(e, tr.bell(523, 2.0), 0.05)
tr.write(os.path.join(HERE, "build", "audio.wav"))
print("audio.wav", D)
