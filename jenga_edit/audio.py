# Ton für die Edit-Fassung: Stimme + Schnitt-Effekte (Whoosh an Schnitten, Sub-Bass-Schläge auf starken Wörtern,
# Glitch-Stotterer, Riser zum Schluss). Keine Musik – die kommt in TikTok/CapCut dazu.
# Aufruf: python3 audio.py stimme.wav sfx_ordner ausgabe.wav
import sys, json, re, subprocess, numpy as np, wave, os
vo, sfx, out = sys.argv[1:4]; SR = 44100; D = os.path.dirname(os.path.abspath(sys.argv[0]))
src = open(D + '/words.js').read()
W = json.loads(re.search(r'WORDS = (\[.*?\]);', src, re.S).group(1)); SI = json.loads(re.search(r'SI = (\[.*?\]);', src).group(1))
SENT = [W[i][1] for i in SI]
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
# Extras „Jenga“: Holz-Klacken beim Ziehen, Einsturz, Steine zurücklegen, Riser vor dem CTA
for t in (5.4, 8.3, 10.9, 13.7): add('click', t, 0.35)
for k in range(5): add('click', 18.618 + k * 0.22, 0.3)
for k in range(12): add('click', 24.404 + 0.1 + k * 0.09, 0.25 * (1 - k / 14))
add('boom', 24.404, 0.8); add('impact', 24.6, 0.35)
for k in range(12): add('click', 31.775 + k * 0.17, 0.22)
add('impact', 35.677, 0.25); add('riser', SENT[13] - 1.3, 0.12)
m = np.clip(mix, -1, 1); w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype('<i2').tobytes()); w.close(); print('ok', DUR, len(KW))
