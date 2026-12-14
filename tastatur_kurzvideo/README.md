# Die unsichtbare Tastatur – Kurzvideo (9:16)

Eigene Version zum Thema „unsichtbare Trefferzonen der Handy-Tastatur“ (eigenes Skript, QWERTZ, Beispiel „Hallo“).
Alles ist über Keyframes in `scene.js` animiert (`kf(t, [[zeit, wert, easing], …])`), die Zeiten hängen an den Wort-Zeitstempeln in `words.json`.

- `tastatur.mp4` – fertiges Video, 1080×1920, 30 fps, 45,4 s, −16 LUFS, ohne Musik
- `scene.html` – Vorschau mit Zeitregler im Browser
- `sprechertext.txt` – Skript

## Stimme
ElevenLabs **Jessica** (`cgSgspJ2msm6clMCkdW9`), eleven_multilingual_v2, Deutsch, Tempo 1,15, mit `with-timestamps`.
`python3 tools/elevenlabs_words.py build/tts_resp.json` schreibt daraus `build/voice.mp3`, `words.json`, `words.js`.
Notlösung ohne ElevenLabs: `tools/platzhalter_stimme.py` (Piper, lokal).

## Bauen
```
node kreislauf_engine/render.js tastatur_kurzvideo --events
python3 kreislauf_engine/audio.py tastatur_kurzvideo
node kreislauf_engine/render.js tastatur_kurzvideo
node kreislauf_engine/stills.js tastatur_kurzvideo --fps 1   # Kontaktbogen
```
