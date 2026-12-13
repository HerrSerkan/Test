# Ton: deutsche Stimme + Effekte auf den Wortzeiten.  python3 audio.py vo.wav sfx_ordner mix.wav
import sys, json, re, subprocess, numpy as np, wave
vo, sfx, out = sys.argv[1:4]; SR = 44100
src = open(__file__.replace('audio.py', 'words.js')).read()
W = json.loads(re.search(r'WORDS = (\[.*?\]);', src, re.S).group(1)); SENT = json.loads(re.search(r'SENT = (\[.*?\]);', src).group(1))
SI = [next(i for i, w in enumerate(W) if w[1] == s) for s in SENT]
WT = lambda i, k=0: W[SI[i] + k][1]
DUR = float(re.search(r'DUR = ([\d.]+)', open(__file__.replace('audio.py', 'engine.js')).read()).group(1))
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
v = load(vo); N = int(DUR * SR); mix = np.zeros(N, np.float32); mix[:min(N, len(v))] += v[:N]
S = {k: load(f'{sfx}/{k}.mp3') for k in ['whoosh', 'pop', 'click', 'impact', 'riser']}
def add(k, t, g):
    s = S[k] * g if isinstance(k, str) else k * g; i = int(t * SR); e = min(N, i + len(s)); mix[i:e] += s[:e - i]
# Summen der Hummel (synthetisch): Sägezahn ~210 Hz mit Flattern, tiefpassgefiltert
def buzz(dur, f0=210, fade=0.15):
    n = int(dur * SR); x = np.arange(n) / SR
    f = f0 * (1 + 0.04 * np.sin(2 * np.pi * 6 * x) + 0.02 * np.sin(2 * np.pi * 13.7 * x)); ph = np.cumsum(f) / SR
    s = 2 * (ph % 1) - 1; s = np.convolve(s, np.ones(12) / 12, 'same') * (0.7 + 0.3 * np.sin(2 * np.pi * 37 * x))
    env = np.minimum(1, np.minimum(x / fade, (dur - x) / fade)); return (s * env).astype(np.float32)
add(buzz(SENT[1] + 0.6), 0, 0.10); add(buzz(WT(1, 4) - SENT[1] + 0.1, 180), SENT[1], 0.07)
add('impact', WT(1, 4), 0.32)
for i in [2, 3, 4, 5, 6, 8, 10]: add('whoosh', SENT[i] - 0.12, 0.2)
for i, k in [(3, 5), (4, 9), (5, 3), (6, 5), (7, 2), (7, 3), (8, 3), (9, 3), (10, 0)]: add('pop', WT(i, k), 0.38)
add('impact', WT(3, 6), 0.25); add('impact', WT(10, 1), 0.35)   # Zusammenbruch, LOS!
# Zähler: Klick je Liegestütz (gleicher Takt wie reps() in scene.js)
for t0, t1, per in [(SENT[6] + 0.2, SENT[8], 0.62), (SENT[10] + 0.3, DUR - 0.3, 0.55)]:
    n = 1
    while t0 + (n - 0.5) * per < t1: add('click', t0 + (n - 0.5) * per, 0.28); n += 1
# Stich-Szene: Summen beim Anflug, Treffer, Kalender rattert
add(buzz(WT(8, 1) + 1.2 - (SENT[8] - 0.2), 230), SENT[8] - 0.2, 0.09); add('impact', WT(8, 1), 0.35)
for k in range(14): add('click', SENT[9] + 0.1 + k * (WT(9, 5) + 0.15 - SENT[9]) / 14, 0.14)
add('riser', SENT[9] - 0.3, 0.16)
add(buzz(DUR - SENT[10] - 0.3, 240), SENT[10] + 0.3, 0.06)
mix = np.clip(mix, -1, 1)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('ok', DUR)
