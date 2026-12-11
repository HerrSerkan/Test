# Axt in der Zielscheibe – 1:1-Nachbau (Deutsch)

Hochkant-Kurzvideo (1080×1920, 30 fps, 33,5 s), Bild für Bild per Keyframes auf Canvas animiert – gleiche Technik und Typografie wie `../kugel_1zu1`.

**Ergebnis:** `axt_in_der_zielscheibe.mp4` – ohne Hintergrundmusik (nur Stimme + Soundeffekte), damit eigene Musik darunter gelegt werden kann.

## Aufbau (Zeitleiste)
| Zeit | Szene |
|---|---|
| 0–3,95 s | Echtes 3D-Intro (three.js): Über-die-Schulter-Schwenk, Kamera fliegt seitlich mit der rotierenden Axt mit, Einschlag mit Holzsplittern, Bogen um die Scheibe, Makro auf die Klinge |
| 3,95–7,6 s | Schwarzer Bildschirm, Text baut sich Wort für Wort auf („stecken“, „letztes Jahr“ rot) |
| 7,6–15,25 s | Strichmännchen wirft 3× auf die Zielscheibe: IN FORM. / GEHEN. / ANFANGEN. – jeweils „Gleicher Körper / Ort / Montag.“ |
| 15,25–18,05 s | Holzklotz: jedes „NÄCHSTE JAHR“ treibt die Klinge tiefer |
| 18,05–22,55 s | Figuren-Raster: Neujahrsvorsätze – nach 2 Jahren nur 19 % |
| 22,55–25,72 s | Laufband mit Monatskalender: „es fühlt sich nie festgefahren an“ |
| 25,72–28,25 s | Rückblick: Zielscheiben 2026 / 2025 / 2024 / 2023 sehen gleich aus |
| 28,25–33,5 s | Finale: „Sie bleibt nur STECKEN, weil du sie immer wieder AN DIESELBE Stelle wirfst.“, Abblende |

## Dateien
- `scene.html` / `scene.js` – komplette Animation (`render(t)`), im Browser mit Schieberegler scrubbbar
- `intro3d.js` – 3D-Intro mit three.js: weiche Schatten, Metall-/Holz-Materialien, Volumen-Modelle (Mann, Axt, Zielscheibe auf Staffelei)
- `lib/three.min.js` – three.js r170 als Browser-Bundle (MIT-Lizenz, `lib/THREE_LICENSE.txt`)
- `render.js` – rendert alle Frames via Playwright direkt in ffmpeg
- `stills.js` – einzelne Prüfbilder: `node stills.js ordner 1.0 9.5 …`
- `audio.py` – Mix aus Stimme und Soundeffekten (keine Musik): rotierender Axtflug, Einschlag ins Holz, Holzspalten am Klotz – jeweils auf den Einschlag-Frame ausgerichtet
- `sprechertext.txt` – deutscher Sprechertext (ElevenLabs, Stimme „Brian“, eleven_multilingual_v2)
- `fonts/` – Montserrat, Anton, Playfair Display, Space Mono (alle OFL)

## Neu bauen
```bash
node render.js video_noaudio.mp4
python3 audio.py vo.mp3 sfx/ mix.wav
ffmpeg -i video_noaudio.mp4 -i mix.wav -c:v copy -af loudnorm=I=-15:TP=-1 -c:a aac -b:a 192k -shortest axt_in_der_zielscheibe.mp4
```
