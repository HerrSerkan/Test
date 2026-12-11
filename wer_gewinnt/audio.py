"""Tonspur „Wer wird gewinnen?“: deutsche Stimme (Jessica) + dezente Soundeffekte, KEINE Musik.
Aufruf: python3 audio.py <vo.mp3> <sfx_ordner> <ausgabe.wav>
Ball-Aufpraller, Fadenriss, Funkeln, Ticks und Gong werden hier synthetisiert.
"""
import json, os, re, subprocess, sys, wave, numpy as np

SR = 44100
DUR = 62.0
VO = 8.3  # Stimme beginnt nach dem Simulations-Intro
HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = json.loads(open(os.path.join(HERE, 'words.js')).read().split('=', 1)[1].strip().rstrip(';'))


def nrm(s):
    return re.sub(r'[^a-zäöüß0-9]', '', s.lower())


def T(prefix, after=0.0):
    for w, s, e in WORDS:
        if s >= after - 0.001 and nrm(w).startswith(prefix):
            return VO + s
    raise KeyError(prefix)


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


vo_path, sfx_dir, out = sys.argv[1:4]
N = int(DUR * SR)
mix = np.zeros((N, 2), np.float32)
rng = np.random.default_rng(7)


def place(buf, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i < 0 or i >= N:
        return
    if buf.ndim == 1:
        buf = np.stack([buf * (1 - max(0, pan)), buf * (1 + min(0, pan))], 1)
    seg = buf[: N - i] * gain
    mix[i:i + len(seg)] += seg


def tone(parts, dur, decay, amp):
    t = np.arange(int(dur * SR)) / SR
    x = sum(a * np.sin(2 * np.pi * f * t) for f, a in parts)
    return (x * np.exp(-t * decay) * amp).astype(np.float32)


def noise(dur, decay, amp, hp=0.0):
    n = int(dur * SR); x = rng.standard_normal(n).astype(np.float32)
    if hp:
        x = np.diff(x, prepend=0) * hp + x * (1 - hp)
    return x * np.exp(-np.arange(n) / SR * decay) * amp


def BOUNCE(f):
    return tone([(f, 1), (f * 2.01, 0.35)], 0.12, 38, 0.32)


SNAP = (noise(0.05, 70, 0.5, 0.9) + tone([(2200, 1), (3300, .5)], 0.05, 80, 0.25)).astype(np.float32)
SPARK = tone([(1568, 1), (2349, .6), (3136, .4)], 0.9, 5, 0.18)
TICK = tone([(2400, 1)], 0.03, 120, 0.12)
GONG = tone([(220, 1), (440, .5), (660, .3), (880, .2)], 2.2, 1.6, 0.35)

S = {k: load(os.path.join(sfx_dir, k + '.mp3')) for k in ['whoosh', 'pop', 'click', 'impact', 'riser']}

# Intro-Simulation: Aufpraller (leise, Tonhöhe variiert)
hits = json.load(open(os.path.join(HERE, 'sim_hits.json')))
for k, h in enumerate(hits):
    if h < 8.45:
        place(BOUNCE(520 + (k * 137) % 400), h, 0.55, pan=((k * 53) % 100 / 100 - 0.5) * 0.6)
place(S['click'], 8.45, 0.5)  # Pause

# Szenenwechsel: weicher Whoosh
for b in [T('aber') - 0.15, T('du') - 0.15, T('jede') - 0.2, T('dann') - 0.25, T('der', 29.2) - 0.2,
          T('es', 35.3) - 0.2, T('aber', 42.6) - 0.2, T('wer', 50.5) - 0.15]:
    place(S['whoosh'], b - 0.15, 0.22)

# Rote große Zeilen: Pop
for p in [T('bällen'), T('wie', 10.8), T('einem', 14), T('zeitverschwendung'), T('kappt'), T('bist', 21),
          T('und', 27.6), T('über'), T('meilenweit'), T('eine', 49.3)]:
    place(S['pop'], p + 0.03, 0.4)
# Weiße große Zeilen: leiser Klick
for p in [T('etwas', 5.5), T('etwas', 9.2), T('trainieren'), T('weg', 20.9), T('ein', 23.6), T('ein', 25.7),
          T('ein', 33.5), T('verschwendung'), T('eine', 37.7), T('aufschaust'), T('beide'), T('neuer'),
          T('buch'), T('workout')]:
    place(S['click'], p + 0.03, 0.33)

# Gedankenblasen
for p in [T('du', 4.9), T('du', 8.6), T('du', 12.5)]:
    place(S['pop'], p + 0.15, 0.18)
# Fäden kappen: Handy-Whoosh + Riss
for c in [T('kappt'), T('faden', 19) + 0.25, T('wenn', 20.3), T('weg', 20.9) + 0.15]:
    place(S['whoosh'], c - 0.3, 0.3); place(SNAP, c, 0.9)
place(S['impact'], T('bist', 21), 0.4)
# springender Ball (Szene 4): sanfte Aufpraller, werden schneller
t0 = T('dann'); tE = T('aus', 24.5); tY = T('jahr', 25.9); tEnd = T('der', 29.2) - 0.2
u_prev = None
for i in range(int((tEnd - t0 + 0.4) * 300)):
    t = t0 - 0.4 + i / 300
    u = (t - (t0 - 0.4)) * 0.9 + max(0, t - tE) * 0.9 + max(0, t - tY) * 1.4
    if u_prev is not None and int(u) != int(u_prev):
        place(BOUNCE(440), t, 0.35)
    u_prev = u
# Zähler 0h00 → 2h21 und Tage-Raster
th = T('über'); tm = T('das', 32.8); tj = T('jedes', 34)
for k in range(30):
    place(TICK, T('der', 29.2) + 0.3 + (th + 0.6 - T('der', 29.2)) * (k / 30) ** 0.8, 0.6)
for k in range(12):
    place(TICK, tm + 0.4 + (tj - tm) * k / 12, 0.5)
place(S['impact'], tj, 0.25)
# Aufschauen + Zoom
place(S['riser'][: int(0.8 * SR)] * np.linspace(1, 0, int(0.8 * SR))[:, None], T('und', 39.5) - 0.1, 0.25)
# neue Fäden: Funkeln
for p in [T('neuer'), T('buch'), T('workout'), T('eine', 49.3)]:
    place(SPARK, p + 0.25, 1.0)
# Schluss: Durchstreichen + „Du!“
place(S['whoosh'], T('wer', 50.5) + 0.5, 0.25)
place(S['impact'], T('du', 51.4), 0.35); place(GONG, T('du', 51.4), 0.8); place(SPARK, T('du', 51.4) + 0.1, 1.2)

mix *= 0.6
vo = load(vo_path)
i0 = int(VO * SR)
seg = vo[: N - i0]
mix[i0:i0 + len(seg)] += seg
peak = float(np.max(np.abs(mix)))
mix = mix / max(1.0, peak / 0.95)
t = np.arange(N) / SR
mix *= np.clip((DUR - t) / 1.0, 0, 1)[:, None]
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', out, 'peak', round(peak, 3))
