"""Platzhalter-Stimme mit Piper (lokal, Thorsten) + Wort-Zeiten.
Erzeugt build/voice.mp3 und words.json/words.js. Wird durch ElevenLabs ersetzt, sobald verfügbar.
python3 tools/platzhalter_stimme.py <modell.onnx>"""
import re, sys, os, json, subprocess, wave, numpy as np
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
model = sys.argv[1]
text = open(os.path.join(D, 'sprechertext.txt')).read().strip()
# Phrasen an Satzzeichen trennen (Satzzeichen bleibt beim Wort)
phr = [p.strip() for p in re.split(r'(?<=[.:,])\s+', text) if p.strip()]
SR = 16000
tmp = os.path.join(D, 'build', 'piper'); os.makedirs(tmp, exist_ok=True)
audio = [np.zeros(int(0.15 * SR))]; words = []; t = 0.15
for i, p in enumerate(phr):
    f = os.path.join(tmp, f'{i:02d}.wav')
    spoken = p.replace('„', '').replace('“', '')
    subprocess.run([sys.executable, '-m', 'piper', '-m', model, '-f', f, '--length-scale', '0.86',
                    '--sentence-silence', '0'], input=spoken.encode(), check=True, capture_output=True)
    with wave.open(f) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    a = np.abs(x); thr = 0.02
    nz = np.where(a > thr)[0]
    x = x[max(0, nz[0] - 160): nz[-1] + 480]
    dur = len(x) / SR
    ws = p.split()
    wt = [max(2, len(re.sub(r'[^\wÄÖÜäöüß]', '', w))) + 1.5 for w in ws]
    tot = sum(wt); c = t
    for w, k in zip(ws, wt):
        d = dur * k / tot
        words.append([w, round(c, 3), round(c + d * 0.92, 3)]); c += d
    audio.append(x)
    gap = 0.32 if p.endswith(('.', ':')) else 0.1
    audio.append(np.zeros(int(gap * SR)))
    t += dur + gap
y = np.concatenate(audio)
wav = os.path.join(tmp, 'voice.wav')
with wave.open(wav, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-ar', '48000', '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80',
                '-b:a', '192k', os.path.join(D, 'build', 'voice.mp3')], check=True)
json.dump(words, open(os.path.join(D, 'words.json'), 'w'), ensure_ascii=False)
open(os.path.join(D, 'words.js'), 'w').write('window.WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
print(len(words), 'Wörter, Stimme', round(len(y) / SR, 2), 's')
