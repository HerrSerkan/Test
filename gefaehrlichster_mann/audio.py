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
# --- Effekte „Der gefährlichste Mann“ ---
for i in [2, 3, 4, 5, 9, 10]: add('whoosh', SENT[i] - 0.12, 0.2)
add('pop', WT(0, 1), 0.3); add('impact', WT(0, 2), 0.3); add('pop', WT(1, 5), 0.35)
for k in range(10): add('click', SENT[2] + 0.05 + k * 0.12, 0.12)            # Wecker
add('pop', WT(2, 3), 0.3)
add('impact', SENT[3] + (SENT[4] - SENT[3]) * 0.45, 0.35)                   # Landung auf dem Block
for k in (1, 3, 5): add('whoosh', WT(4, k) - 0.15, 0.18)
add('pop', WT(5, 2), 0.35); add('pop', WT(5, 4), 0.3)
for k in range(12): add('click', WT(5, 4) + k * 0.1, 0.12)                  # Alter zählt hoch
add('pop', SENT[6], 0.3); add('riser', SENT[6] - 0.2, 0.1)
for k in range(4): add('pop', WT(7, k) if k < 4 else 0, 0.32)
add('pop', WT(8, 3), 0.28); add('impact', WT(8, 9), 0.3)
for n in range(7): add('click', SENT[9] + 0.15 + n * 0.17, 0.15)          # leere Versprechen
add('pop', SENT[10] + 0.1, 0.3); add('impact', WT(10, 6) + 0.35, 0.35); add('impact', SENT[11] + 0.3, 0.35)
add('riser', SENT[12] - 1.2, 0.18)
for k in range(8): add('impact', SENT[12] + k * 0.12, 0.16)                  # Turm wächst
add('pop', WT(12, 4), 0.32)
save()
