# Konsequenz-Kreislauf – gemeinsame Engine

- `scene.js`: komplette Animation, deterministisch über `render(t)`, Keyframes über `kf(t, [[zeit, wert, easing], …])`
  (Easings lin/out/in/io/back). Liest `window.THEMA` und `window.WORDS` aus dem Themenordner.
- `render.js`: Playwright (4 Seiten parallel) → JPEG-Pipe → ffmpeg (libx264, crf 17, yuv420p), danach Master mit loudnorm.
- `stills.js`: Prüfbilder / Kontaktbogen.
- `audio.py`: numpy-Mix (Stimme + Effekte, optional Musik-Bett), Standard ohne Musik.
- `fonts/`: lokale Schriften (OFL) + Lizenztexte.

Neues Thema: Ordner mit `thema.js`, `words.json`/`words.js`, `scene.html` (Kopie) und `build/voice.mp3` anlegen.
Das Skript muss dieselbe 13-Beat-Struktur mit 114 Wörtern haben (die Engine adressiert Beats über Wort-Indizes).
