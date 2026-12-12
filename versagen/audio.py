"""Tonspur „Was ist, wenn wir versagen?“: deutsche Stimme (Jessica) + dezente Soundeffekte, KEINE Musik.
Aufruf: python3 audio.py <vo.mp3> <sfx_ordner> <ausgabe.wav>
Ticks, Piepen, Funkeln und Gong werden hier synthetisiert.
"""
import json, os, re, subprocess, sys, wave, numpy as np

SR = 44100
DUR = 33.5
VO = 0.4  # Stimme beginnt kurz nach Videostart
HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = json.loads(open(os.path.join(HERE, 'words.js')).read().split('=', 1)[1].strip().rstrip(';'))


def nrm(s):
    return re.sub(r'[^a-zäöüß0-9]', '', s.lower())


def T(word, n=1):
    k = 0
    for w, s, e in WORDS:
        if nrm(w) == word:
            k += 1
            if k == n:
                return VO + s
    raise KeyError(word)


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
BEEP = tone([(1000, 1)], 0.09, 20, 0.12)

# Einstieg: dumpfer Schlag bei „versagen?“
place(S['impact'], T('versagen') - 0.02, 0.45)
# Szenenwechsel: weicher Whoosh
for b in [T('schau') - 0.25, T('kein') - 0.15, T('dasselbe') - 0.15, T('derselbe') - 0.15, T('dieselben') - 0.15,
          T('wir', 4) - 0.2, T('wenn', 2) - 0.2, T('die', 1) - 0.2, T('fang') - 0.15]:
    place(S['whoosh'], b - 0.15, 0.22)
# Rote Zeilen: Pop / weiße Zeilen: Klick
for p in [T('auf'), T('den'), T('jeden', 1), T('versagen', 3), T('dein'), T('klappt')]:
    place(S['pop'], p + 0.03, 0.4)
for p in [T('wo'), T('kein'), T('dasselbe'), T('derselbe'), T('dieselben'), T('jeden', 2), T('ein'), T('was', 2), T('was', 3)]:
    place(S['click'], p + 0.03, 0.33)
# Kontostand läuft runter, Tage rasen
for k in range(14):
    place(TICK, T('kein') + 0.1 + k * 0.07, 0.6)
for k in range(16):
    place(TICK, T('dasselbe') + 0.1 + (k / 16) ** 0.7 * 1.1, 0.5)
# Uhr tickt im Job
for k in range(8):
    place(TICK, T('derselbe') + 0.15 + k * 0.25, 0.7)
# Sprechblasen der Ausreden
for d in (0.2, 0.55, 0.9):
    place(S['pop'], T('dieselben') + d, 0.2)
# Flatline-Piepen im „Dein Leben“-Teil
t = T('wir', 4)
while t < T('wenn', 2) - 0.3:
    place(BEEP, t, 0.7); t += 0.8
# Durchstreichen, Tür geht auf, Schluss
place(S['whoosh'], T('versagen', 4) + 0.3, 0.3)
place(S['riser'], T('klappt') - 1.2, 0.3)
place(S['impact'], T('klappt'), 0.3); place(SPARK, T('klappt') + 0.1, 0.9)
place(S['impact'], T('fang'), 0.35); place(GONG, T('fang'), 0.7)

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
