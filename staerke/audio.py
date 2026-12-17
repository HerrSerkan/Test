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
# --- Effekte „Finde deine Stärke“ ---
for i in range(1, 19):
    if i not in (8, 9, 18): add('whoosh', SENT[i] - 0.1, 0.16)
add('riser', 0.2, 0.08); add('impact', WT(0, 9), 0.3)                      # Diamant
for k in range(15): add('pop', SENT[1] + 0.05 + (k // 5 + k % 5) * 0.07, 0.08)
add('pop', WT(1, 6), 0.25); add('pop', WT(2, 6), 0.25)
add('whoosh', WT(2, 11) - 0.5, 0.2); add('impact', WT(2, 11), 0.3)          # Tresor
for k in range(6): add('click', SENT[3] + 0.35 + k * 0.5, 0.12)
add('pop', WT(3, 12), 0.25)
for k in range(6): add('whoosh', SENT[4] + 0.15 + k * 0.32, 0.07)
add('pop', WT(4, 2), 0.25); add('pop', WT(5, 6), 0.25)
for k in range(10): add('pop', WT(6, 2) + k * 0.05, 0.08)
add('pop', WT(6, 7), 0.25); add('impact', WT(6, 11), 0.25)
for k in range(5): add('click', SENT[8] + 0.2 + k * 0.6, 0.14)
add('pop', WT(8, 6), 0.25); add('riser', SENT[9], 0.1); add('pop', WT(9, 6), 0.25)
add('pop', WT(10, 10), 0.25); add('riser', WT(11, 5) - 0.3, 0.12); add('pop', WT(11, 8), 0.25)
add('whoosh', WT(12, 5) - 0.5, 0.2); add('pop', WT(12, 5), 0.25)
add('impact', WT(13, 4), 0.28)
add('pop', WT(14, 7), 0.2); add('impact', WT(14, 13), 0.25)
for k in range(3): add('whoosh', SENT[15] + 0.2 + k * 0.7, 0.08)
add('pop', WT(15, 7), 0.25)
add('click', SENT[16] + 0.6, 0.2); add('pop', WT(16, 8), 0.25); add('pop', WT(16, 10), 0.25)
add('pop', WT(17, 12), 0.2); add('pop', WT(17, 12) + 0.1, 0.2)
add('riser', WT(18, 5) - 1.0, 0.14); add('impact', WT(18, 5) + 0.35, 0.35)
save()
