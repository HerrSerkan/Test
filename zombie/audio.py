# Ton: deutsche Stimme + dezente Effekte, auf die Wortzeiten gelegt.  python3 audio.py vo.wav sfx_ordner mix.wav
import sys, json, re, subprocess, numpy as np, wave
vo, sfx, out = sys.argv[1:4]; SR = 44100
W = json.loads(re.search(r'=\s*(\[.*\]);', open(__file__.replace('audio.py', 'words.js')).read(), re.S).group(1))
nrm = lambda s: re.sub(r'[^a-zäöüß0-9]', '', s.lower())
def T(w, n=1):
    k = 0
    for a, t in W:
        if nrm(a) == w:
            k += 1
            if k == n: return t
    raise KeyError(w)
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).copy()
v = load(vo); N = int(36.4 * SR); mix = np.zeros(N, np.float32); mix[:len(v)] += v[:N]
S = {k: load(f'{sfx}/{k}.mp3') for k in ['whoosh', 'pop', 'click', 'impact', 'riser']}
def add(k, t, g):
    s = S[k] * g; i = int(t * SR); e = min(N, i + len(s)); mix[i:e] += s[:e - i]
add('impact', T('gebissen'), 0.35)
for w, n in [('dein', 1), ('du', 1), ('du', 2), ('aber', 1), ('oxford', 1), ('2004', 1), ('forscher', 1), ('je', 1), ('und', 1), ('wenn', 1)]: add('whoosh', T(w, n) - 0.12, 0.22)
for w, n in [('brain', 1), ('47', 1), ('71', 1), ('süchtiger', 1), ('nie', 1), ('30', 1), ('gebissen', 2)]: add('pop', T(w, n), 0.4)
add('impact', T('test'), 0.3)
for s in range(4): add('click', T('test') + 0.2 + s, 0.25)
add('riser', T('lang') - 0.2, 0.18); add('impact', T('gebissen', 2), 0.35)
mix = np.clip(mix, -1, 1)
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
