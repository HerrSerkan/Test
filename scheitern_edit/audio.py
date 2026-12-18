# Ton für die Edit-Fassung: Stimme + Schnitt-Effekte (Whoosh an Schnitten, Sub-Bass-Schläge auf starken Wörtern,
# Glitch-Stotterer, Riser zum Schluss). Keine Musik – die kommt in TikTok/CapCut dazu.
# Aufruf: python3 audio.py stimme.wav sfx_ordner ausgabe.wav
import sys, json, re, subprocess, numpy as np, wave, os
vo, sfx, out = sys.argv[1:4]; SR = 44100; D = os.path.dirname(os.path.abspath(sys.argv[0]))
src = open(D + '/words.js').read()
W = json.loads(re.search(r'WORDS = (\[.*?\]);', src, re.S).group(1)); SENT = json.loads(re.search(r'SENT = (\[.*?\]);', src).group(1))
DUR = float(re.search(r'DUR = ([\d.]+)', open(D + '/engine.js').read()).group(1))
KW = re.findall(r"\[([\d.]+), '[^']*', \w+(, 1)?\]", open(D + '/scene.js').read())
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
v = load(vo); N = int(DUR * SR); mix = np.zeros(N, np.float32); mix[:min(N, len(v))] += v[:N]
S = {k: load(f'{sfx}/{k}.mp3') for k in ['whoosh', 'pop', 'click', 'impact', 'riser']}
# synthetischer Sub-Bass-Schlag (80 → 38 Hz) und Glitch-Stotterer
tt = np.arange(int(0.7 * SR)) / SR
S['boom'] = (np.sin(2 * np.pi * np.cumsum(38 + 42 * np.exp(-tt * 9)) / SR) * np.exp(-tt * 5.5)).astype(np.float32)
r = np.random.default_rng(3); g = np.zeros(int(0.16 * SR), np.float32)
for k in range(4): i = int(k * 0.04 * SR); g[i:i + int(0.018 * SR)] = r.uniform(-1, 1, int(0.018 * SR)) * (0.9 - k * 0.15)
S['glitch'] = g
def add(k, t, gain):
    s = S[k] * gain; i = max(0, int(t * SR)); e = min(N, i + len(s)); mix[i:e] += s[:e - i]
for s in SENT[1:]: add('whoosh', s - 0.18, 0.2); add('glitch', s - 0.02, 0.05)
for t, strong in KW:
    t = float(t)
    if strong: add('boom', t, 0.5); add('impact', t, 0.12); add('glitch', t, 0.04)
    else: add('pop', t, 0.07)
# Extras „Scheitern“: Blätter-Stapel, Altersticks, Donner, Stürme, Karten, Schlösser, Jahre, 100er-Raster, Riser vor dem CTA
for k in range(9): add('click', 8.445 + k * 0.16, 0.08)
for k in range(8): add('click', 11.3 + k * 0.27, 0.07)
add('boom', 16.218, 0.7); add('impact', 16.218, 0.2)
for k in range(3): add('impact', 17.7 + k * 0.55, 0.08)
for k in range(3): add('pop', 22.7 + k * 0.25, 0.08)
for k in range(3): add('click', 27.1 + k * 0.12, 0.15)
for k in range(10): add('click', 30.4 + k * 0.14, 0.07)
for k in range(16): add('click', 33.2 + k * 0.125, 0.05)
add('riser', SENT[8] - 1.3, 0.12)
m = np.clip(mix, -1, 1); w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype('<i2').tobytes()); w.close(); print('ok', DUR, len(KW))
