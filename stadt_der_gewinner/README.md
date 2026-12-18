# Serie „Stadt der Gewinner“ – Baukasten + Folgen

## Aufbau
- `basis/` – gemeinsame Technik (engine.js, pawn.js, edit.js, common.js, Schriften). Nicht pro Folge kopieren.
- `kit.js` – der Baukasten:
  - 14 Gebäudetypen (`TYPEN`): haus, turm, halle, kuppel, fabrik, arena, bibliothek, bank, schule, labor, studio, leuchtturm, park, statue
  - `gebaeude(typ, x, boden, größe, farbe, {grow, icon})` – ein Gebäude, `grow` 0→1 = Bau-Animation
  - `stadt(t, {neu: {grow}})` – zeichnet die ganze Stadt aus `stand.js`; neueste Gebäude vorne, ältere rutschen automatisch in hintere Reihen
  - `tor`, `schild`, `bewohner` (Zähler), `baustelle` (leerer Platz mit „?“ für die Abstimmung)
  - `normalien` (graue Nachbarstadt), `ausrede` (rote Ausreden-Blase)
- `stand.js` – Stand der Stadt: Bewohnerzahl pro Folge und Liste aller Gebäude (Folge, Typ, Name, Icon, wer es gewünscht hat).
- `werkzeuge/` – Stimme (voice.py, finish.py, check.py), Kontaktbogen (sheet.sh), Soundeffekte (sfx/).
- `PROMPT_NEUER_CHAT.md` – fertiger Prompt, um die Serie in einem neuen Chat weiterzuführen.
- `folgeNN/` – nur das, was pro Folge neu ist: sprechertext.txt, words.js, dauer.js, scene.js, audio.py, render.js/stills.js, Video.

## Feste Folgen-Struktur (~30 s)
1. Hook/Rückblick („Tag N in der Stadt der Gewinner …“ / „Gestern hat @name gewählt: …“)
2. Bewohner-Zähler (echte Followerzahl)
3. Neues Gebäude (Top-Kommentar der letzten Folge) wird gebaut
4. Normalien-Moment (was die Stadt der Ausreden macht)
5. Cliffhanger (der Überläufer aus Normalien)
6. Abstimmung: „Welches Gebäude als Nächstes? Top-Kommentar wird gebaut.“

## Neue Folge in 4 Schritten
1. Top-Kommentar + Followerzahl aus TikTok holen.
2. In `stand.js` eintragen: `{ folge: N, typ: '…', name: '…', icon: '…', von: '@name' }` und `bewohner: { …, N: zahl }`.
3. `folge01/` nach `folgeNN/` kopieren, Sprechertext schreiben, Stimme erzeugen, Schlagwörter (KW) und die Szenen in scene.js anpassen.
4. Rendern: `node render.js out.mp4`, Ton mit `python3 audio.py stimme.wav sfx mix.wav`, dann zusammenfügen.

## Folge 1 „Die Gründung“ (30,6 s, Stimme Jessica)
Tor der Stadt, Gründer = Bewohner Nr. 1 („Du könntest Nummer 2 sein“), erstes Gebäude „Haus der Fehler“,
Kamerafahrt nach Normalien (Ausreden: „Morgen.“), Cliffhanger: einer aus Normalien schaut rüber, Abstimmung über das nächste Gebäude.
