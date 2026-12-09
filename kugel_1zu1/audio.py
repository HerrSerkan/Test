"""Tonspur: deutsche Stimme + selbst synthetisierte Musik + Soundeffekte.
Aufruf: python3 audio.py <vo.mp3> <sfx_ordner> <ausgabe.wav> [--ohne-musik]
"""
import subprocess, sys, numpy as np

SR = 44100
DUR = 34.5


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


NO_MUSIC = '--ohne-musik' in sys.argv
vo_path, sfx_dir, out = [a for a in sys.argv[1:] if not a.startswith('--')][:3]
N = int(DUR * SR)
t = np.arange(N) / SR
mix = np.zeros((N, 2), np.float32)


def place(buf, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N:
        return
    seg = buf[: N - i] * gain
    seg = seg * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32)
    mix[i:i + len(seg)] += seg


# ---------- Stimme ----------
vo = load(vo_path)
voice = np.zeros((N, 2), np.float32)
voice[: min(N, len(vo))] = vo[:N]

# ---------- Musik (dunkles, minimalistisches Bett) ----------
def env(x, pts):
    xs, ys = zip(*pts)
    return np.interp(x, xs, ys)

rng = np.random.default_rng(3)
music = np.zeros(N, np.float32)
# Drone D1 + A1 mit langsamem Schweben
for f, a in [(36.71, .55), (55.0, .3), (73.42, .35), (110.0, .12)]:
    music += a * np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.07 * t)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t + f))
# Pad (gefilterte Sägezähne, d-Moll)
pad = np.zeros(N)
chords = [(0, [146.83, 174.61, 220.0]), (8.5, [146.83, 174.61, 220.0]), (16.05, [116.54, 146.83, 174.61]),
          (18.95, [130.81, 164.81, 196.0]), (23.35, [116.54, 146.83, 174.61]), (26.7, [110.0, 138.59, 164.81]),
          (29.85, [146.83, 174.61, 220.0])]
for k, (st, notes) in enumerate(chords):
    en = chords[k + 1][0] if k + 1 < len(chords) else DUR
    m = (t >= st) & (t < en + 0.6)
    tt = t[m] - st
    seg = np.zeros(m.sum())
    for f in notes:
        for det in (-0.6, 0.6):
            ph = 2 * np.pi * (f + det) * tt
            seg += sum(np.sin(h * ph) / h for h in range(1, 7))
    fade = np.clip(tt / 0.6, 0, 1) * np.clip((en + 0.6 - st - tt) / 0.6, 0, 1)
    pad[m] += seg * fade * 0.05
# einfacher Tiefpass für den Pad
a = 0.06
def onepole(x, a):  # einfacher Tiefpass ohne scipy
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x.tolist()):
        acc += a * (v - acc); y[i] = acc
    return y
pad = onepole(pad, a)
music += pad * 3.0
# Herzschlag-Puls ab den Strichmännchen-Szenen
beat = 60 / 92
for bt in np.arange(8.5, 33.0, beat):
    for off, amp in ((0, 1.0), (0.17, 0.6)):
        i = int((bt + off) * SR); L = int(0.25 * SR)
        if i + L >= N: continue
        tt = np.arange(L) / SR
        music[i:i + L] += amp * 0.9 * np.sin(2 * np.pi * (55 * np.exp(-tt * 9) + 38) * tt) * np.exp(-tt * 14)
# sparsame Glocken-Töne
bells = [(9.47, 587.3), (11.78, 523.3), (14.04, 440.0), (16.9, 466.2), (19.06, 587.3), (20.72, 698.5), (24.43, 587.3), (26.02, 523.3), (28.66, 440.0), (31.1, 293.7)]
for bt, f in bells:
    i = int(bt * SR); L = int(2.5 * SR); tt = np.arange(min(L, N - i)) / SR
    music[i:i + len(tt)] += 0.22 * (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt * 2.2)
music *= env(t, [(0, 0.35), (4.4, 0.45), (4.5, 0.2), (8.5, 0.8), (22.4, 1.0), (22.6, 0.6), (23.4, 1.0), (28.6, 1.15), (31.2, 1.2), (33.0, 0.9), (34.5, 0)])
music = np.tanh(music * 0.8) * 0.16
# Ducking unter der Stimme
vl = np.abs(voice[:, 0])
k = int(0.05 * SR)
ve = np.convolve(vl, np.ones(k) / k, mode='same')
duck = 1 - 0.45 * np.clip(ve / 0.05, 0, 1)
if not NO_MUSIC:
    mix += np.stack([music * duck, music * duck], 1)

# ---------- Soundeffekte ----------
S = {n: load(f'{sfx_dir}/{n}.mp3') for n in ['shot', 'pipe', 'whoosh', 'impact', 'pop', 'laser', 'riser', 'click']}
place(S['shot'], 0.95, 0.75)
place(S['pipe'], 1.40, 0.6)
for c in (0.55, 1.4, 1.93, 2.22, 3.33):
    place(S['whoosh'], c - 0.12, 0.35)
place(S['impact'], 3.68, 0.35)
for w in [4.53, 4.77, 5.06, 5.43, 5.55, 5.8, 5.9, 6.14, 6.29, 6.41, 6.61, 6.92, 7.06, 7.36, 7.48, 7.84, 7.94]:
    place(S['click'], w, 0.3)
place(S['whoosh'], 8.4, 0.4)
place(S['impact'], 8.76, 0.5)
for p in [9.47, 11.78, 14.04, 17.67, 19.06, 22.54, 25.12, 27.83, 30.74]:
    place(S['pop'], p - 0.02, 0.55)
for p in [9.89, 12.41, 19.63, 20.72, 24.43, 26.02]:
    place(S['pop'], p - 0.02, 0.65); place(S['whoosh'], p - 0.15, 0.25)
for p in [16.9, 17.75, 18.35]:
    place(S['laser'], p, 0.35)
for p in [10.6, 12.95, 16.05 - 0.16, 18.95 - 0.13, 23.35 - 0.16, 29.85 - 0.15]:
    place(S['whoosh'], p, 0.45)
place(S['click'], 15.48, 0.6); place(S['pop'], 15.58, 0.5)
place(S['impact'], 22.54, 0.55)
place(S['riser'], 26.95, 0.5)
place(S['impact'], 28.66, 0.7)
place(S['shot'], 31.2, 0.6); place(S['impact'], 31.24, 0.6)

mix += voice * 1.0
peak = np.max(np.abs(mix))
mix = mix / max(1.0, peak / 0.95)
fade = np.clip((DUR - t) / 1.2, 0, 1)[:, None]
mix *= fade
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
import wave  # noqa: E402
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', out, 'peak', peak)
