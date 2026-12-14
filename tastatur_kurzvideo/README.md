# Die unsichtbare Tastatur – Kurzvideo (9:16)

Eigene Version zum Thema „unsichtbare Trefferzonen der Handy-Tastatur“ (eigenes Skript, QWERTZ, Beispiel „Hallo“).
Alles ist über Keyframes in `scene.js` animiert (`kf(t, [[zeit, wert, easing], …])`), die Zeiten hängen an den Wort-Zeitstempeln in `words.json`.

- `tastatur.mp4` – fertiges Video, 1080×1920, 30 fps, 42,5 s, −16 LUFS, ohne Musik
- `scene.html` – Vorschau mit Zeitregler im Browser
- `sprechertext.txt` – Skript

## Stimme
Aktuell eine **Platzhalter-Stimme** (Piper, lokal, „thorsten-low“), weil ElevenLabs keine Credits/Freigabe hatte:
`python3 tools/platzhalter_stimme.py <de-thorsten-low.onnx>` schreibt `build/voice.mp3`, `words.json`, `words.js`.

Für ElevenLabs (Brian, eleven_multilingual_v2, Tempo 1,2): Stimme mit `with-timestamps` erzeugen, daraus `build/voice.mp3`
und `words.json`/`words.js` (Format `[[wort, start, ende], …]`, gleiche 130 Wörter) schreiben, dann neu bauen.

## Bauen
```
node kreislauf_engine/render.js tastatur_kurzvideo --events
python3 kreislauf_engine/audio.py tastatur_kurzvideo
node kreislauf_engine/render.js tastatur_kurzvideo
node kreislauf_engine/stills.js tastatur_kurzvideo --fps 1   # Kontaktbogen
```
