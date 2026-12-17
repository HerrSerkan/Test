# Ton: Stimme + Effekte.  python3 audio.py vo.wav sfx_ordner mix.wav
import sys, json, re, subprocess, numpy as np, wave, os
vo, sfx, out = sys.argv[1:4]; SR = 44100; D = os.path.dirname(os.path.abspath(sys.argv[0]))
src = open(D + '/words.js').read()
W = json.loads(re.search(r'WORDS = (\[.*?\]);', src, re.S).group(1)); SENT = json.loads(re.search(r'SENT = (\[.*?\]);', src).group(1))
SI = [next(i for i, w in enumerate(W) if abs(w[1] - s) < 1e-6) for s in SENT]
WT = lambda i, k=0: W[SI[i] + k][1]
DUR = float(re.search(r'DUR = ([\d.]+)', open(D + '/engine.js').read()).group(1))
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
v = load(vo); N = int(DUR * SR); mix = np.zeros(N, np.float32); mix[:min(N, len(v))] += v[:N]
S = {k: load(f'{sfx}/{k}.mp3') for k in ['whoosh', 'pop', 'click', 'impact', 'riser']}
def add(k, t, g):
    s = S[k] * g if isinstance(k, str) else k * g; i = max(0, int(t * SR)); e = min(N, i + len(s)); mix[i:e] += s[:e - i]
def save():
    m = np.clip(mix, -1, 1); w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype('<i2').tobytes()); w.close(); print('ok', DUR)
# --- Effekte „Nur dieses eine Mal“ (Jenga) ---
add('whoosh', 1.0, 0.15); add('impact', SENT[1] + 0.2, 0.4); add('impact', SENT[1] + 0.6, 0.3)
for i in [2, 3, 11, 13, 16, 19]: add('whoosh', SENT[i] - 0.1, 0.18)
for k in range(11): add('click', WT(2, k), 0.06)
POPS = [(3, 4), (3, 7), (4, 4), (4, 7), (5, 4), (5, 6), (6, 3), (7, 0), (7, 5), (8, 6), (9, 7), (10, 7), (10, 11), (11, 9), (11, 11), (12, 6), (12, 14), (13, 6), (14, 5), (15, 7), (15, 11), (16, 7), (16, 11), (17, 4), (17, 6), (18, 2), (18, 4), (18, 14), (18, 16), (19, 2), (19, 4), (20, 6), (20, 10), (21, 1), (21, 4), (21, 7), (22, 1), (22, 5)]
for i, k in POPS: add('pop', WT(i, k), 0.2)
for i, k in [(3, 4), (4, 4), (5, 4), (7, 3)]: add('whoosh', WT(i, k), 0.12)       # Stein gezogen
for i, k, n in [(8, 6, 5), (9, 4, 4), (10, 5, 4)]:
    for j in range(n): add('click', WT(i, k) + j * 0.22 + 0.9, 0.2)            # Steine fallen
add('impact', WT(12, 14), 0.35); add('impact', WT(14, 5), 0.3); add('impact', WT(15, 11), 0.3)
for k in range(12): add('click', SENT[14] + k * (WT(14, 5) - SENT[14]) / 12, 0.08)
add('riser', WT(16, 3) - 0.8, 0.12); add('impact', WT(16, 3) + 0.4, 0.45)
for j in range(6): add('click', WT(16, 3) + 0.5 + j * 0.08, 0.2)
for i, k in [(20, 4), (21, 1), (21, 4), (21, 7), (22, 7)]: add('click', WT(i, k), 0.3)   # Stein zurück
add('impact', WT(22, 7) + 0.05, 0.3)
save()
