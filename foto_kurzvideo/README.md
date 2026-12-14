# Dein Handyfoto ist gar kein Foto – Kurzvideo (9:16)

Erklärt, wie Handykameras ein Foto aus vielen Einzelbildern bauen: laufender Zwischenspeicher vor dem Auslösen,
Belichtungsreihe (dunkel/hell), Ausrichten gegen Verwackeln, Himmel aus dunklen und Schatten aus hellen Bildern, Rauschen herausrechnen.
Alles über Keyframes in `scene.js` (`kf(t, [[zeit, wert, easing], …])`), die Zeiten hängen an den Wort-Zeitstempeln in `words.json`.

- `foto.mp4` – fertiges Video, 1080×1920, 30 fps, 42,2 s, −16 LUFS, ohne Musik
- `scene.html` – Vorschau mit Zeitregler
- Stimme: ElevenLabs Jessica (`cgSgspJ2msm6clMCkdW9`), eleven_multilingual_v2, Deutsch, Tempo 1,15, `with-timestamps`;
  `python3 tools/elevenlabs_words.py build/tts_resp.json` schreibt `build/voice.mp3`, `words.json`, `words.js`

## Bauen
```
node kreislauf_engine/render.js foto_kurzvideo --events
python3 kreislauf_engine/audio.py foto_kurzvideo
node kreislauf_engine/render.js foto_kurzvideo
```
