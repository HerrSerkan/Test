# Kugel im Rohr – 1:1-Nachbau (Deutsch)

Hochkant-Kurzvideo (1080×1920, 30 fps, 34,5 s), Bild für Bild per Keyframes auf Canvas animiert.

**Ergebnis:** `kugel_im_rohr.mp4` – ohne Hintergrundmusik (nur Stimme + Soundeffekte), damit eigene Musik darunter gelegt werden kann.

## Aufbau (Zeitleiste)
| Zeit | Szene |
|---|---|
| 0–4,45 s | 3D-Intro: Raster-Raum, Rohr-Ring, Mann feuert, Makro, Blick ins Rohr, Draufsicht, Kugel kommt zurück (Untertitel Wort für Wort, „zurück“/„weh“ rot) |
| 4,45–8,5 s | Schwarzer Bildschirm, Text baut sich Wort für Wort auf, „Gegenteil“ rot |
| 8,5–16 s | Spotlight-Welt: LERNEN→SCROLLEN, GEHEN→BLEIBEN, ANFANGEN + Kalender HEUTE→MO |
| 16–19 s | Roter Ring: jedes „SPÄTER“ ist ein weiterer Schuss |
| 19–23,3 s | 5×4 Figuren-Raster: PSYCHOLOGEN / FAST DIE HÄLFTE / TAT ES NIE |
| 23,3–29,8 s | Ring mit Jahreszahl 2026→2030, alle kommen zurück, „HÄTTE ICH DOCH NUR.“ |
| 29,8–34,5 s | Finale: WEIL DU ES ABGEFEUERT HAST., Abblende |

## Dateien
- `scene.html` / `scene.js` – komplette Animation (`render(t)`), im Browser mit Schieberegler scrubbbar
- `render.js` – rendert alle Frames via Playwright direkt in ffmpeg
- `stills.js` – einzelne Prüfbilder: `node stills.js ordner 1.0 9.5 …`
- `audio.py` – Mix aus Stimme und Soundeffekten; optional synthetisierte Musik (ohne `--ohne-musik`)
- `sprechertext.txt` – deutscher Sprechertext (ElevenLabs, Stimme „Brian“, eleven_multilingual_v2)
- `fonts/` – Montserrat, Anton, Playfair Display, Space Mono (alle OFL)

## Typografie
- **Anton** (condensed, kantig): weiße Headlines – mit 3D-Tiefe, Metall-Verlauf, Glanz-Sweep
- **Playfair Display Black Italic**: rote Schlüsselwörter (Scrollen., Bleiben., Heute., „Hätte ich doch nur.“ …)
- **Space Mono**: kleine Kopfzeilen mit Schreibmaschinen-Cursor
- Aufprall-Effekte: Buchstaben fliegen gestaffelt ein, Farbversatz (rot/cyan), anamorpher Lichtstreifen, Kamera-Shake

## Neu bauen
```bash
node render.js video_noaudio.mp4
python3 audio.py vo.mp3 sfx/ mix.wav --ohne-musik   # ohne Flag: mit synthetisierter Musik
ffmpeg -i video_noaudio.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -shortest kugel_im_rohr.mp4
```
