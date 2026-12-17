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
# --- Effekte „Jag nicht dem Geld hinterher“ ---
for i in range(1, 13):
    if i not in (8, 10): add('whoosh', SENT[i] - 0.1, 0.16)
for k in range(6): add('whoosh', 0.3 + k * 0.6, 0.06)
add('pop', WT(0, 6), 0.22)
add('pop', WT(1, 7), 0.22); add('whoosh', WT(1, 7), 0.15)
for k in range(5): add('click', SENT[2] + k * 0.6 + 1.3, 0.12)
add('pop', WT(2, 7), 0.22)
add('pop', WT(3, 3), 0.22); add('impact', WT(3, 5), 0.25)
add('pop', WT(4, 5), 0.25); add('pop', WT(4, 10), 0.22)
add('pop', WT(5, 9), 0.22); add('riser', WT(5, 9), 0.1); add('impact', WT(5, 18), 0.22)
add('pop', WT(6, 9), 0.25)
add('pop', WT(7, 4), 0.2); add('pop', WT(7, 13), 0.2)
add('whoosh', SENT[8] + 0.1, 0.22); add('pop', WT(8, 5), 0.2)
add('pop', WT(9, 6), 0.22)
for k in range(8): add('click', WT(9, 6) + 0.3 + k * (SENT[10] - WT(9, 6)) / 8, 0.12)
add('riser', SENT[10] - 0.4, 0.12); add('impact', SENT[10] + 0.6, 0.3)
for k in range(10): add('pop', SENT[10] + 0.1 + k * 0.25, 0.07)
add('pop', WT(11, 5), 0.25); add('pop', WT(11, 5) + 0.4, 0.15)
add('riser', WT(12, 9) - 0.6, 0.14); add('impact', WT(12, 9) + 0.4, 0.35)
save()
