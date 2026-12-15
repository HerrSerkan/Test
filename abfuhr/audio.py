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
# --- Effekte „Die Abfuhr“ ---
for i in [1, 3, 4, 5, 6, 8, 9, 11, 12, 14, 16, 17]: add('whoosh', SENT[i] - 0.12, 0.18)
add('pop', WT(0, 7), 0.3)                                                    # roter Kreis
add('pop', SENT[2], 0.3)                                                     # Sprechblase
add('pop', WT(3, 2), 0.3); add('impact', WT(3, 7), 0.3)
for k in range(5): add('click', SENT[4] + 0.35 + k * 0.32, 0.12)
add('pop', WT(4, 5), 0.3)
add('impact', WT(5, 5), 0.38); add('pop', WT(5, 5) + 0.2, 0.3)             # abgewiesen + X
add('pop', SENT[7], 0.3); add('impact', WT(7, 2), 0.25)
add('impact', SENT[8], 0.3); add('pop', WT(8, 1), 0.25); add('pop', WT(8, 4), 0.25)
add('whoosh', WT(9, 3) - 0.35, 0.2)                                          # Glocke hebt sich
for i in range(4): add('pop', WT(9, 3) + 0.1 + i * 0.08, 0.2)
for i in range(4): add('click', SENT[10] + i * (WT(10, 7) + 0.4 - SENT[10]) / 4, 0.2)
add('riser', WT(11, 4) - 0.8, 0.14); add('impact', WT(11, 4), 0.38)
for k in range(13): add('click', SENT[12] + 0.15 + (SENT[13] + 0.35 - SENT[12] - 0.15) * ((k / 13) ** (1 / 3)), 0.14)
tW, tX = WT(13, 3), WT(13, 6)
for i in range(12): add('pop', tW + 0.35 + i * ((tX - 0.2 - tW - 0.35) / 12), 0.16)
add('impact', tX, 0.3)
add('pop', WT(14, 1), 0.38); add('impact', WT(14, 1) + 0.05, 0.3)
add('riser', SENT[16] - 1.0, 0.14); add('impact', SENT[16] - 0.1, 0.3); add('pop', SENT[16] + 0.45, 0.25); add('pop', SENT[16] + 0.95, 0.25)
add('impact', WT(17, 2), 0.4); add('whoosh', WT(17, 2) + 0.1, 0.25)
save()
