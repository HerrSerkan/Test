"""Tonspur „Das älteste Kind“: deutsche Stimme + dezente Soundeffekte, KEINE Musik.
Aufruf: python3 audio.py <vo.mp3> <sfx_ordner> <ausgabe.wav>
Ding, Kreide, Zähler-Ticks und Benachrichtigungston werden hier synthetisiert.
"""
import subprocess, sys, wave, numpy as np

SR = 44100
DUR = 48.82
WARP = [[0, 0], [2.894, 2.86], [5.291, 5.14], [6.617, 6.26], [8.143, 7.88], [10.894, 10.44], [13.23, 12.34], [16.38, 15.36], [18.692, 17.2], [20.012, 18.38], [20.876, 19.32], [21.611, 20.12], [22.931, 21.52], [25.219, 23.94], [26.947, 25.72], [28.438, 27.02], [29.986, 28.58], [31.292, 29.8], [33.375, 31.96], [34.639, 33.26], [36.019, 34.7], [37.071, 35.76], [38.894, 37.6], [40.551, 39.16], [43.382, 42.32], [45.01, 44.1], [46.826, 46.06], [47.322, 46.7], [48.82, 48.2]]  # [neu, alt]


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


vo_path, sfx_dir, out = sys.argv[1:4]
N = int(DUR * SR)
mix = np.zeros((N, 2), np.float32)


def place(buf, start, gain=1.0):
    start = float(np.interp(start, [p[1] for p in WARP], [p[0] for p in WARP]))  # alte Zeit -> neue Zeit
    i = int(start * SR)
    if i < 0 or i >= N:
        return
    if buf.ndim == 1:
        buf = np.stack([buf, buf], 1)
    seg = buf[: N - i] * gain
    mix[i:i + len(seg)] += seg


def tone(freqs, dur, decay, amp=0.3):
    tt = np.arange(int(dur * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * tt) * a for f, a in freqs)
    return (y * np.exp(-tt * decay) * amp * np.clip(tt / 0.004, 0, 1)).astype(np.float32)


rng = np.random.default_rng(1)
DING = tone([(1568, 1), (3136, .35), (4704, .12)], 1.4, 4.5, 0.22)
TICK = tone([(2400, 1)], 0.03, 120, 0.12)
NOTIF = np.concatenate([tone([(988, 1), (1976, .3)], 0.12, 18, 0.25), tone([(1319, 1), (2638, .3)], 0.6, 7, 0.25)])
def chalk(dur):
    n = int(dur * SR); x = rng.standard_normal(n).astype(np.float32)
    x = np.diff(np.concatenate([[0], x])) * 0.5  # hochpassartig
    env = (0.6 + 0.4 * np.sin(np.arange(n) / SR * 2 * np.pi * 9)) * np.clip(np.arange(n) / (0.02 * SR), 0, 1) * np.clip((n - np.arange(n)) / (0.04 * SR), 0, 1)
    return x * env * 0.05

S = {n: load(f'{sfx_dir}/{n}.mp3') for n in ['whoosh', 'pop', 'click', 'impact', 'riser']}
# Szenenwechsel: weiche Whooshes
for b in [2.75, 5.0, 12.2, 15.25, 21.45, 26.9, 29.72, 35.6, 39.05, 43.95]:
    place(S['whoosh'], b - 0.22, 0.28)
# Glühbirnen-Ding
for d in (1.3, 10.65):
    place(DING, d, 1.0)
# Rote Schlagzeilen: Pop
for p in [3.84, 5.56, 6.96, 8.32, 11.3, 16.36, 20.9, 24.3, 28.94, 30.94, 34.08, 37.6, 41.22, 42.88]:
    place(S['pop'], p + 0.08, 0.4)
# Weiße große Zeilen: leiser Klick
for p in [1.24, 5.14, 22.36, 25.72, 38.56, 42.32]:
    place(S['click'], p + 0.05, 0.35)
# Sprechblasen
for p in [4.3, 4.55, 4.75, 11.3, 11.62, 11.95, 32.0, 33.3, 41.0, 42.6]:
    place(S['click'], p, 0.22)
# Tippen der Geschwister
for k in range(16):
    place(TICK, 3.0 + k * 0.08 + rng.random() * 0.03, 0.8)
# Zähler 0 → 250.000
for k in range(40):
    tt = 13.0 + 1.25 * (1 - (1 - k / 40) ** 2)
    place(TICK, tt, 0.7)
# Balken wachsen
for b in (15.55, 17.2, 18.38, 25.7, 26.0):
    place(S['riser'][: int(0.7 * SR)] * np.linspace(1, 0, int(0.7 * SR))[:, None], b, 0.25)
# Aufstieg zum Ältesten + Treffer
place(S['impact'], 24.3, 0.35)
# Rotes X, Abzeichen, Medaille
place(S['impact'], 28.3, 0.25); place(S['pop'], 29.2, 0.35); place(S['pop'], 43.3, 0.4); place(DING, 43.35, 0.7)
# Kreide an der Tafel
place(chalk(0.3), 32.2, 1); place(chalk(0.35), 32.7, 1); place(chalk(0.7), 33.4, 1)
# Gehirn leuchtet auf
place(S['riser'], 37.0, 0.3); place(S['impact'], 38.56, 0.3)
# Markier-Pille + Benachrichtigung
place(NOTIF, 46.1, 1.0)

mix *= 0.6
vo = load(vo_path)
mix[: min(N, len(vo))] += vo[:N]
peak = float(np.max(np.abs(mix)))
mix = mix / max(1.0, peak / 0.95)
t = np.arange(N) / SR
mix *= np.clip((DUR - t) / 1.0, 0, 1)[:, None]
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', out, 'peak', round(peak, 3))
