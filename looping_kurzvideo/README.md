# Konsequenz-Kreislauf: Wagen im Looping

Hochkant-Kurzvideo 1080×1920, 30 fps, 35.75 s (Stimme endet bei 33.25 s, danach Halten und Abblende).
Stimme: ElevenLabs „Brian“ (`nPczCjzI2devNBz1zQrb`), `eleven_multilingual_v2`, de, stability 0.5 · similarity 0.8 · style 0.15 · speed 1.2.
Wort-Zeitstempel: `words.json` (aus der ElevenLabs-Ausrichtung) → `words.js`. Alle Einblendungen, Schnitte und Effekte hängen an diesen Zeiten.

## Zeitleiste

| Szene | von | bis |
|---|---|---|
| Szene 1 – 3D-Intro (6 Schnitte) | 0.00 s | 4.16 s |
| Szene 2 – Schwarzer Text | 4.16 s | 8.98 s |
| Szene 3 – Spotlight-Welt | 8.98 s | 16.04 s |
| Szene 4 – Roter Ring | 16.04 s | 18.96 s |
| Szene 5 – Menschen-Raster | 18.96 s | 23.82 s |
| Szene 6 – Jahre | 23.82 s | 30.71 s |
| Szene 7 – Finale + Abblende | 30.71 s | 35.75 s |

## Dateien

- `thema.js`: Themen-Parameter (Wörter, Requisiten, Objekt). Die Animation selbst liegt in `../kreislauf_engine/scene.js` (gemeinsam für alle Themen, `render(t)`).
- `scene.html`: Vorschau mit Zeit-Schieberegler (im Browser öffnen).
- `sprechertext.txt`, `words.json`, `words.js`
- `looping.mp4`: fertiges Video (ohne Musik, Platz für eigenen Sound in der App)
- `build/`: Zwischenstände (Stimme, Mix, Events). Nicht im Repo.

## Neu bauen

```bash
# build/voice.mp3 muss vorhanden sein (ElevenLabs-Download)
node kreislauf_engine/render.js looping_kurzvideo --events      # build/events.json + meta.json
python3 kreislauf_engine/audio.py looping_kurzvideo             # build/mix.wav (Standard: --ohne-musik)
python3 kreislauf_engine/audio.py looping_kurzvideo --mit-musik # optional: dunkles Synth-Bett
node kreislauf_engine/render.js looping_kurzvideo               # Frames -> ffmpeg -> looping.mp4 (−16 LUFS, −1 dBTP)
node kreislauf_engine/stills.js looping_kurzvideo --fps 2       # Kontaktbogen build/kontaktbogen.jpg
node kreislauf_engine/stills.js looping_kurzvideo --times 1.5,8,20
```

Soundeffekte: Liegt `sfx/<name>.mp3` (z. B. von ElevenLabs) im Themen- oder Engine-Ordner, wird sie statt des Synth-Ersatzes benutzt.
Namen: whoosh, impact, pop, zap, riser, click, shot_looping, travel_looping.

Schriften (SIL OFL, Lizenzen in `../kreislauf_engine/fonts/`): Anton, Playfair Display Black Italic, Space Mono Bold, Montserrat ExtraBold.
