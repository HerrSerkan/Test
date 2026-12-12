# Was ist, wenn wir versagen? – Motivationsvideo (deutsch)

**Ergebnis:** `was_wenn_wir_versagen.mp4` – 1080×1920, 30 fps, ohne Hintergrundmusik (nur Stimme + dezente Soundeffekte).
Gleicher Stil wie `wer_gewinnt/`: Sternenhimmel, Strichfiguren, Montserrat, rote Schlüsselzeilen mit Glow.

- `engine.js` – Grundbausteine (Easing, Strichfigur, Sterne, Bursts)
- `helpers.js` – Text- und Requisiten-Bausteine aus „Wer wird gewinnen?“
- `words.js` – Wort-Zeitstempel der Stimme (aus der ElevenLabs-Generierung, auf gekürzte Pausen umgerechnet)
- `scene.js` – Szenen und Zeitleiste; Einblendungen über `Tn('wort', n)` an das n-te gesprochene Wort gekoppelt
- `audio.py` – Mix aus Stimme und Soundeffekten (keine Musik)
- `sprechertext.txt` – Sprechertext (ElevenLabs, Stimme „Jessica“, eleven_v3; Pausen gekürzt, dramatische Pausen 0,5 s, Tempo ×1,25)
