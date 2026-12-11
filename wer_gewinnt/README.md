# Wer wird gewinnen? – 1:1-Nachbau (deutsch)

**Ergebnis:** `wer_wird_gewinnen.mp4` – 1080×1920, 30 fps, ohne Hintergrundmusik (nur Stimme + dezente Soundeffekte).

Komplett per Keyframes auf Canvas gezeichnet, deterministisch (`render(t)`).

- `engine.js` – Grundbausteine (Easing, Strichfigur, Sterne, Bursts)
- `sim.js` – Ball-Simulation fürs Intro: Wandkontakt spannt einen Faden, kreuzende Bälle kappen Fäden (Seed 285)
- `words.js` – Wort-Zeitstempel der deutschen Stimme (lokal mit Vosk ausgerichtet)
- `scene.js` – alle Szenen und die Zeitleiste; Zeitpunkte über `T('wort')` direkt an die Stimme gekoppelt
- `audio.py` – Mix aus Stimme und Soundeffekten (keine Musik)
- `sprechertext.txt` – deutscher Sprechertext (ElevenLabs, Stimme „Jessica“, eleven_v3 mit Regie-Tags; Pausen gekürzt, Tempo ×1,25, Kompressor)
- `scene.html` – Vorschau im Browser mit Schieberegler; `render.js` rendert alle Frames, `stills.js` Einzelbilder

Bewusst weggelassen: TikTok-Logo, Kanalname und TikTok-Endkarte.
