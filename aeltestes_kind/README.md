# Das älteste Kind – 1:1-Nachbau (Deutsch)

Hochkant-Kurzvideo (1080×1920, 30 fps, 48,2 s), Bild für Bild per Keyframes auf Canvas animiert.

**Ergebnis:** `das_aelteste_kind.mp4` – ohne Hintergrundmusik (nur Stimme + dezente Soundeffekte).

## Aufbau (Zeitleiste)
| Zeit | Szene |
|---|---|
| 0–2,75 s | Drei Geschwister, „DAS ÄLTESTE KIND“ / AM KLÜGSTEN., Glühbirne über dem Ältesten |
| 2,75–5 s | Jüngere tippen am Handy: TIPPEN SCHON … – Blasen „NIE IM LEBEN“, „CAP“, „??“ |
| 5–12,2 s | Spotlight: ABER DENK MAL DARÜBER NACH. → WLAN-PASSWORT? (Karte) → HAUSAUFGABEN (Blatt mit Haken) → WARUM EINE ANTWORT? (Glühbirne, Warum-Blasen) |
| 12,2–15,25 s | NORWEGEN TESTETE fast 250.000 JUNGE MÄNNER – Zähler + Figurenraster |
| 15,25–21,45 s | Balkendiagramm 103 / 101 / 100 (HÖCHSTE WERTE.), dann gedimmt: DAS VERRÜCKTE. |
| 21,45–26,9 s | Podeste 1./2.: Figur wandert auf Platz 1, ALS ÄLTESTE – SCHNITTEN GENAUSO GUT AB. + Vergleichsbalken |
| 26,9–29,7 s | Karte „Geburtsreihenfolge“ wird rot durchgekreuzt: AN DER AUFGABE. |
| 29,7–35,6 s | Tafel: LEHRER DER FAMILIE. → 7 × 8 = 56, „HILFE?“, „WIE?“, ZUERST BEANTWORTET. |
| 35,6–39 s | Gehirn-Netzwerk leuchtet rot auf: WIRD DEIN EIGENES GEHIRN STÄRKER. |
| 39–44 s | BESSERWISSER SPIELEN, „EIGENTLICH …“ → LASS SIE. SIE HABEN ES SICH VERDIENT. (Medaille) |
| 44–48,2 s | WER IST DAS ÄLTESTE KIND? – roter Marker, „@ MARKIER ES“, Abblende |

## Dateien
- `scene.html` – lädt `engine.js` (Grundfunktionen, Strichmännchen-Rig) und `scene.js` (alle Szenen + Zeitleiste); im Browser mit Schieberegler scrubbbar
- `render.js` / `stills.js` – Video bzw. Prüfbilder rendern (Playwright → ffmpeg)
- `audio.py` – Mix aus Stimme und Soundeffekten (keine Musik)
- `sprechertext.txt` – deutscher Sprechertext (ElevenLabs, Stimme „Jessica“, eleven_v3 mit Regie-Tags; Pausen gekürzt, Tempo ×1,25, Kompressor). `WARP` in engine.js/audio.py rechnet die Zeiten der Stimme auf die Animations-Zeitleiste um.
- `fonts/` – Montserrat u. a. (OFL)

## Neu bauen
```bash
node render.js video_noaudio.mp4
python3 audio.py vo.mp3 sfx/ mix.wav
ffmpeg -i video_noaudio.mp4 -i mix.wav -c:v copy -af loudnorm=I=-15:TP=-1 -c:a aac -b:a 192k -shortest das_aelteste_kind.mp4
```
