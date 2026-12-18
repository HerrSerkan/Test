# Prompt für einen neuen Chat – Serie „Stadt der Gewinner“

> **So nutzt du ihn:** Starte eine neue Claude-Code-Cloud-Sitzung mit dem Repository **herrserkan/test** und kopiere alles ab der Linie unten hinein. Hänge am Ende die Angaben für die neue Folge an (Top-Kommentar, Name, Followerzahl).

---

Du arbeitest an meiner TikTok-Serie **„Stadt der Gewinner“**. Nutze ausschließlich diese Anleitung und die Dateien im Repository – keine Informationen aus anderen Chats oder aus einem Gedächtnis.

## Wo alles liegt
- Repository `herrserkan/test`, Branch **`claude/new-session-e4dgl7`** (auschecken: `git fetch origin claude/new-session-e4dgl7 && git checkout claude/new-session-e4dgl7`). Arbeite und pushe auf diesem Branch.
- Ordner **`stadt_der_gewinner/`**. Lies zuerst `stadt_der_gewinner/README.md`.
  - `basis/` – gemeinsame Technik (engine.js, pawn.js, edit.js, common.js, Schriften). Nicht pro Folge kopieren.
  - `kit.js` – Baukasten: 14 Gebäudetypen (`TYPEN`), `gebaeude()`, `stadt()`, `tor()`, `schild()`, `bewohner()`, `baustelle()`, `normalien()`, `ausrede()`.
  - `stand.js` – Stand der Stadt: Bewohnerzahl pro Folge und alle Gebäude (Folge, Typ, Name, Icon, wer es gewünscht hat). Die Stadt wird daraus automatisch gezeichnet.
  - `folge01/` – fertige Folge 1 „Die Gründung“ als Vorlage (scene.js, audio.py, dauer.js, scene.html, sprechertext.txt, words.js, render.js, stills.js).
  - `werkzeuge/` – `voice.py` (Stimme erzeugen), `finish.py` (Pausen kürzen, Tempo, Kompressor, words.js schreiben), `check.py` (Stimme gegen Text prüfen), `sheet.sh` (Kontaktbogen), `sfx/` (whoosh, pop, click, impact, riser).

## Die Serie
- Jeder Follower ist ein Bewohner der goldenen „Stadt der Gewinner“. Der Top-Kommentar jeder Folge bestimmt das nächste Gebäude.
- Nebenan liegt **Normalien**, die graue Stadt der Ausreden („Morgen.“, „Keine Zeit.“). Ein Bewohner aus Normalien schaut seit Folge 1 zu uns rüber (Cliffhanger, kann überlaufen).
- Stil: Edit-Look auf Schwarz, weiße Strichfiguren (pawn), Gold = Gewinner, Rot = Ausreden/Fehler, Grau = Normalien. Großes Schlagwort pro Moment (Anton) mit Zoom-Punch, Blitz und Glitch an den Schnitten.

## Feste Folgen-Struktur (~30 s)
1. **Hook/Rückblick** in der ersten Sekunde: „Tag N in der Stadt der Gewinner.“ / „Gestern hat @name gewählt: …“
2. **Bewohner-Zähler** mit der echten Followerzahl
3. **Neues Gebäude** (Top-Kommentar der letzten Folge) wird gebaut, mit Namensschild und Dank an @name
4. **Normalien-Moment** (was die Stadt der Ausreden macht)
5. **Cliffhanger**
6. **Abstimmung (CTA):** „Welches Gebäude bauen wir als Nächstes? Schreib es in die Kommentare. Der Top-Kommentar wird gebaut.“ mit `baustelle()` und `ctaScene()`

## Ablauf für eine neue Folge N
1. Frag mich nach **Top-Kommentar, Nutzername und Followerzahl**, falls ich sie nicht angegeben habe. Erfinde keine Zahlen oder Namen.
2. In `stand.js` eintragen: `{ folge: N, typ: '…', name: '…', icon: '…', von: '@name' }` und `bewohner: { …, N: zahl }`. Passenden Typ aus `TYPEN` und Icon wählen (code, cam, mic, chart, music, pen, tool, key, bulb, warn, dollar, heart, star, target, q).
3. `folge01/` nach `folgeNN/` kopieren (ohne Video). Sprechertext schreiben (eine Zeile pro Satzblock, 6 Blöcke wie oben, ~85–95 Wörter), mir kurz zeigen.
4. Stimme: `python3 werkzeuge/voice.py folgeNN/sprechertext.txt <ordner> <betonte,wörter>` – Stimme **Jessica** (`cgSgspJ2msm6clMCkdW9`), Modell `eleven_v3`, Tag `[energetic, motivational, fast-paced]`. Dann `python3 werkzeuge/finish.py <ordner> folgeNN/sprechertext.txt folgeNN/words.js 1.2` und an words.js anhängen: `const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));`. Mit `check.py` prüfen, ob alles richtig gesagt wurde.
5. `dauer.js` = Stimmlänge + 0,9 s. In `scene.js` die Schlagwörter (KW) auf die Wortzeiten legen, `seriesTag(t, 'STADT DER GEWINNER', 'FOLGE N')`, Szenen anpassen; das neue Gebäude mit `stadt(t, { neu: { grow } })` oder `gebaeude(...)` bauen. `audio.py` Extras anpassen.
6. Prüfen: `node stills.js <ordner> <zeiten…>` und `bash werkzeuge/sheet.sh <ordner> bogen.jpg 5x4 tt` (rote Flächen = TikTok-Bedienelemente, dort nichts Wichtiges).
7. Rendern: `node render.js v.mp4`, Ton `python3 audio.py stimme.wav ../werkzeuge/sfx mix.wav`, zusammenfügen:
   `ffmpeg -i v.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -af loudnorm=I=-15:TP=-1.5 -c:a aac -b:a 192k -ar 44100 -shortest stadt_der_gewinner_folgeNN.mp4`
8. Kontaktbogen des fertigen Videos ansehen, committen, pushen, mir das Video schicken und die verbrauchten ElevenLabs-Credits nennen.

## Regeln
- Alles auf Deutsch. Hochformat 1080×1920, 30 fps.
- **Keine Hintergrundmusik** (kommt in TikTok dazu). Kein TikTok-Logo, keine Endkarte – Ende mit Schwarzblende.
- TikTok-Sicherheitszonen: oben bis y≈230, unten ab y≈1480 und rechts ab x≈940 (y 700–1480) nichts Wichtiges.
- ElevenLabs läuft über den Proxy: Header `xi-api-key: proxy-injected`. Fehlt der Schlüssel, frag ihn über das Credential-Formular an (nie im Chat). Höchstens 2 Anfragen gleichzeitig.
- Chromium + Playwright sind vorinstalliert (`require('playwright')`), nichts neu installieren. ffmpeg und numpy werden gebraucht; `check.py` braucht `faster_whisper` (bei Bedarf `pip install faster-whisper`).

## Stand
- Folge 1 „Die Gründung“ ist fertig (Bewohner: 1, Gebäude: Haus der Fehler).
- Als Nächstes: **Folge 2** – das Gebäude aus dem Top-Kommentar unter Folge 1.

**Angaben für diese Folge:**
- Top-Kommentar: …
- Nutzername: …
- Followerzahl: …
