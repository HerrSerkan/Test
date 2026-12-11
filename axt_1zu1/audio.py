"""Tonspur „Axt in der Zielscheibe“: deutsche Stimme + Soundeffekte, KEINE Musik
(damit eigene Musik, z. B. ein TikTok-Sound, darunter gelegt werden kann).
Aufruf: python3 audio.py <vo.mp3> <sfx_ordner> <ausgabe.wav>
"""
import subprocess, sys, wave, numpy as np

SR = 44100
DUR = 33.5


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


vo_path, sfx_dir, out = [a for a in sys.argv[1:] if not a.startswith('--')][:3]
N = int(DUR * SR)
t = np.arange(N) / SR
mix = np.zeros((N, 2), np.float32)


def place(buf, start, gain=1.0):
    i = int(start * SR)
    if i < 0 or i >= N:
        return
    seg = buf[: N - i] * gain
    mix[i:i + len(seg)] += seg


S = {n: load(f'{sfx_dir}/{n}.mp3') for n in
     ['axespin', 'axespin_short', 'axehit', 'woodsplit', 'flip', 'whoosh', 'impact', 'pop', 'riser', 'click']}
# Hinweis zur Synchronität: axehit hat seinen Einschlag nach ~0,01 s, woodsplit nach ~0,10 s,
# die Flug-Sounds setzen sofort ein – die Startzeiten unten gleichen das aus.

# Intro: Axt verlässt die Hand (1,6 s), dreht sich durch die Luft, schlägt bei 2,38 s ein
place(S['axespin'], 1.58, 0.85)
place(S['axehit'], 2.375, 1.0)
place(S['whoosh'], 2.9, 0.18)
# Schwarzer Text: Klicks pro Wort
for w in [3.98, 4.19, 4.34, 4.42, 4.59, 4.91, 5.19, 5.56, 5.69, 5.97, 6.33, 6.47, 6.56, 6.93, 7.09]:
    place(S['click'], w, 0.28)
place(S['whoosh'], 7.45, 0.35)
# Drei Würfe auf die Zielscheibe: Flug 0,36 s, dann Einschlag
for h in (9.27, 11.70, 14.19):
    place(S['axespin_short'], h - 0.38, 0.75)
    place(S['axehit'], h - 0.01, 0.85)
# Holzklotz: Axt fällt von oben, dann spaltet jeder Schlag das Holz tiefer
place(S['axespin_short'], 15.3, 0.6)
for i, h in enumerate((15.7, 16.52, 16.9, 17.44)):
    place(S['woodsplit'], h - 0.10, 0.7 + 0.12 * i)
    place(S['axehit'], h - 0.01, 0.35)
place(S['impact'], 17.44, 0.35)
# Headlines und rote Wörter
for p in [8.66, 11.08, 13.65, 15.81, 18.71, 23.31, 26.0, 28.73, 29.99]:
    place(S['pop'], p - 0.02, 0.45)
for p in [19.0, 25.10, 27.25]:
    place(S['pop'], p - 0.02, 0.55); place(S['whoosh'], p - 0.15, 0.2)
place(S['impact'], 21.05, 0.5)
# Szenenwechsel
for p in [15.25, 18.05, 22.55, 25.72, 28.25]:
    place(S['whoosh'], p - 0.15, 0.35)
# Laufband: Kalenderblätter
k = 0
while 22.6 + k * 0.228 < 25.6:
    place(S['flip'], 22.6 + k * 0.228, 0.22); k += 1
place(S['riser'], 24.9, 0.4)
# Finale
place(S['impact'], 30.36, 0.65)

mix *= 0.55  # Effekte unter die Stimme legen
vo = load(vo_path)
mix[: min(N, len(vo))] += vo[:N]
peak = float(np.max(np.abs(mix)))
mix = mix / max(1.0, peak / 0.95)
mix *= np.clip((DUR - t) / 1.2, 0, 1)[:, None]
pcm = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', out, 'peak', round(peak, 3))
