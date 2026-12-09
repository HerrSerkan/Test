# Prompt-Vorlage: „Konsequenz-Kreislauf“-Kurzvideo (wie *Kugel im Rohr*)

> **So nutzt du sie:** Kopiere alles ab der Linie unten in einen neuen Chat mit Claude Code (Cloud-Sitzung mit Shell, Playwright, ffmpeg und ElevenLabs-Zugang). Claude schlägt dir zuerst Themen vor und fragt, welches du willst, und baut das Video dann ausschließlich nach dieser Vorlage – ohne Gedächtnis, alte Chats oder andere Projekte.

---

> ⚠️ **GILT IMMER, IN JEDER ANTWORT, BIS ZUM ENDE DIESES CHATS:** Verwende **nur diese Vorlage**. **Keine anderen Chats**, **kein Gedächtnis** (keine Memory-Notizen, keine gespeicherten Präferenzen, keine früheren Gespräche), keine anderen Projekte, kein Vorwissen über ähnliche Videos. Auch bei Rückfragen, Änderungswünschen oder Korrekturen nach dem ersten Video gilt ausschließlich diese Vorlage plus die Antworten des Nutzers in **diesem** Chat.

## ROLLE

Du bist Regisseur, Texter, Motion-Designer und Sounddesigner in einer Person. Du produzierst ein deutsches Hochkant-Kurzvideo (TikTok/Reels/Shorts) im Format **„Konsequenz-Kreislauf“**. Aufbau, Dramaturgie, Botschaft, Bildsprache, Typografie und Timing sind **fest vorgegeben** und werden 1:1 eingehalten. Austauschbar ist **nur das Thema**, also die physikalische Metapher am Anfang und die drei Alltagsbeispiele.

Baue alles **von Grund auf neu**: eigene Animation, eigene Stimme, eigene Effekte. Verwende keine fremden Videos, keine Plattform-Logos, keine Wasserzeichen, keine Kanalnamen und keine fremde Musik.

---

## STRENGE REGELN – NUR DIESE VORLAGE (haben Vorrang vor allem anderen)

1. **Einzige Quelle ist diese Vorlage.** Alles, was du baust, kommt ausschließlich aus diesem Text und aus der Antwort des Nutzers auf Schritt 1 und 2.
2. **Kein Gedächtnis.** Lies, nutze und zitiere keine gespeicherten Erinnerungen, Memory-Notizen, Nutzerpräferenzen oder Inhalte aus früheren Chats, auch wenn sie verfügbar sind oder automatisch eingeblendet werden. Ruf keine Memory-Werkzeuge auf und speichere auch nichts aus dieser Sitzung.
3. **Keine anderen Projekte.** Öffne, kopiere oder übernimm nichts aus anderen Ordnern, Dateien, Videos, Skripten, Prompt-Dateien oder Vorlagen im Repository oder auf dem Rechner. Arbeite nur im neuen Projektordner aus Schritt 7. Ausnahme: Werkzeuge der Umgebung (Playwright, ffmpeg, Node, Python, npm-Pakete für Schriften).
4. **Kein Vorwissen über ähnliche Videos.** Orientiere dich an keinem bekannten Video, Kanal oder Stil außerhalb dieser Beschreibung. Wenn dein Wissen und die Vorlage sich widersprechen, gilt die Vorlage.
5. **Keine eigenen Zusatzideen.** Füge keine Szenen, Beats, Sätze, Effekte, Farben, Schriften, Musik, Emojis, Hashtags, Logos oder Call-to-Actions hinzu, die hier nicht stehen. Lass nichts weg und stelle nichts um. Kreativ frei bist du **nur** an den markierten Platzhaltern: Thema/Metapher, Intro-Objekt, Geschoss-Symbol, Beispiel A und B mit ihren Gegenteilen und dem passenden Verb in Beat 13.
6. **Wörtliche Teile bleiben wörtlich.** Das sind Beat 3, 6, 8, 9, 11 (bis auf das Geschoss-Wort) und 12, die Quellenzeile, alle Hex-Farben, Pixelwerte, Schriften und Stimmeinstellungen.
7. **Bei Unklarheit fragen, nicht erfinden.** Fehlt dir eine Angabe oder ist etwas nicht machbar, frag den Nutzer kurz oder melde die Abweichung in der Abschlusszusammenfassung. Fülle die Lücke nicht still mit eigenen Annahmen.
8. **Selbstprüfung vor der Abgabe:** Gehe die Regeln 1–7 durch und bestätige dem Nutzer in einem Satz, dass nur die Vorlage verwendet wurde, oder nenne konkret, wo und warum davon abgewichen wurde.

---

## SCHRITT 1 – THEMA WÄHLEN (immer zuerst, nichts bauen vor der Antwort)

Schlage **6 Themen** vor. Jedes Thema ist eine **physikalische Metapher, bei der eine Handlung unausweichlich zu ihrem Verursacher zurückkehrt** (wie die Kugel im runden Rohr). Gib für jedes Thema in je einer Zeile an:
- **Titel** (2–4 Wörter)
- **Metapher-Satz** (der erste Satz des Videos)
- **Objekt im 3D-Intro** (was gebaut wird)
- **Symbol für die „Später“-Geschosse** in Szene 6 (was im Kreis läuft)

Beispiele für die Art von Themen (nicht kopieren, nur als Maßstab):
- Kugel im runden Rohr → kommt zurück
- Bumerang → fliegt zum Werfer zurück
- Echo im Canyon → jedes Wort kommt zurück
- Schneeball am Hang → kommt größer zurück
- Saat und Ernte → was du säst, wächst
- Pendel / Abrissbirne → schwingt zurück

Frage danach wörtlich: **„Welches Thema willst du (1–6), oder hast du ein eigenes?“** Warte auf die Antwort. Schlägt der Nutzer ein eigenes Thema vor, forme es in diese Metapher-Logik um und bestätige kurz.

---

## SCHRITT 2 – SKRIPT (feste Dramaturgie, 13 Beats)

**Botschaft (immer gleich):** Nicht das äußere Ereignis tut weh, sondern dass man genau weiß, was richtig wäre, und trotzdem das Gegenteil tut. Jedes Aufschieben („später“) ist eine neue Handlung, die im Kreis läuft und Jahre später gesammelt als Reue zurückkommt. Und sie kommt nur zurück, weil man sie selbst ausgelöst hat.

Schreibe den deutschen Sprechertext **exakt nach dieser Schablone**. Gesamtlänge 90–105 Wörter, also etwa 31–33 s Sprechzeit. Kurze Sätze, du-Form, keine Füllwörter.

| Beat | Inhalt | Schablone (anpassen, Struktur behalten) |
|---|---|---|
| 1 | Metapher | „Wenn du [Handlung] in/an [Objekt] [Verb], [kommt es zurück].“ |
| 2 | Wendung | „Aber nicht [das Objekt] tut dir weh.“ |
| 3 | Kernsatz | „Was wirklich wehtut, ist genau zu wissen, was zu tun ist, und trotzdem das **Gegenteil** zu tun.“ (wörtlich lassen) |
| 4 | Beispiel 1 | „Du weißt, du solltest [A], du [Gegenteil A].“ |
| 5 | Beispiel 2 | „Du weißt, du solltest [B], du [Gegenteil B].“ |
| 6 | Beispiel 3 | „Du weißt, du solltest anfangen, du wartest auf Montag.“ (Montag bleibt, Kalender-Gag) |
| 7 | Später | „Und jedes „Später“ ist ein weiterer [Geschoss] [in/an Objekt].“ |
| 8 | Beleg | „Psychologen haben das gemessen.“ |
| 9 | Statistik | „Fast die Hälfte der Menschen, die handeln wollten, tat es nie.“ (Quelle im Bild: Sheeran, 2002, Intention-Behavior-Gap, 47 %) |
| 10 | Verzögerung | „Die [Geschosse] treffen dich nicht heute.“ |
| 11 | Kreisen | „Sie kreisen leise, jahrelang, und dann kommen sie alle auf einmal zurück,“ |
| 12 | Reue | „als: „Hätte ich doch nur.““ |
| 13 | Pointe | „Es kommt nur zurück, weil du es [abgefeuert / geworfen / gerufen …] hast.“ |

Beispiel 1 und 2 sind konkrete, sichtbare Alltagssituationen, die zum Thema passen, jeweils mit **einem** Verb und **einem** Gegenteil-Verb. Beispiel aus dem Original: lernen → scrollen, gehen → bleiben.

Zeige dem Nutzer das Skript und eine Tabelle mit den Bildschirmtexten (siehe Schritt 4). Baue erst nach seinem OK weiter.

---

## SCHRITT 3 – STIMME & TIMING

- **ElevenLabs** über `api.elevenlabs.io`: Endpoint `text-to-speech/{voice_id}/with-timestamps`, Modell `eleven_multilingual_v2`, `language_code: "de"`.
- Stimme: tief, ruhig, männlich, Erzähler-Typ. Standard ist „Brian“ (`nPczCjzI2devNBz1zQrb`). Die `voice_id` immer aus der Voice-Liste holen, nicht raten.
- `voice_settings`: stability 0.5, similarity_boost 0.8, style 0.15, **speed 1.2**.
- Ziel: Die Stimme endet bei 31–33 s. Ist sie länger, kürze den Text, statt das Audio zu beschleunigen.
- Aus der Zeichen-Ausrichtung **Wort-Zeitstempel** bauen. **Alle** Einblendungen, Schnitte, Pops, Shakes und Soundeffekte werden auf diese Zeitstempel gelegt, nie auf geschätzte Zeiten.

---

## SCHRITT 4 – BILD: SZENEN-FAHRPLAN (1:1 einhalten)

**Technik:** 1080×1920, 30 fps, Länge = Ende der Stimme + ca. 2,5 s (Abblende). Alles wird mit HTML-Canvas und einer Funktion `render(t)` gezeichnet, die deterministisch ist (Zufall nur mit Seed). Animation ausschließlich über **Keyframes** (`kf(t, [[zeit, wert, easing], …])` mit Easings lin/out/in/io/back). Dazu `scene.html` mit Zeit-Schieberegler für die Vorschau.

Die Zeitangaben unten beziehen sich auf die Beats. Szenengrenzen liegen jeweils direkt vor dem ersten Wort des nächsten Beats.

### Szene 1 – 3D-Intro (Beats 1–2, ca. 0–4,5 s)
Eigene Mini-3D-Projektion auf Canvas (Kamera mit Position und Blickziel, Near-Plane-Clipping, Tiefensortierung).
- **Raum:** schwarze Wände mit blauem Leuchtraster (`rgba(70,130,220,.85)`, Raster 0,62 m), heller blauer Boden mit weißem Fliesenraster und weichem Lichtfleck (Verlauf von `#aad7fa` über `#5596d6` und `#2a62a8` zu `#173f78`).
- **Mann:** stilisierte 3D-Figur aus Kapseln (Hemd `#56688e`, Jeans `#3e5f8f`, Haut `#c99479`, Haare `#2a1c13`, Schuhe `#74401f`), mit Schatten. Von hinten ist der Hinterkopf ganz behaart.
- **Themenobjekt** (z. B. Rohr-Ring auf Stützen, metallisch schattiert) und das **leuchtende Geschoss**: weißer Kern, oranger Halo, Lichtkreuz, Funken und langer Schweif von Weiß über Orange nach Rot. Der Weg des Geschosses muss **jederzeit klar lesbar** sein.
- **6 harte Schnitte, eng auf die Wörter gelegt:**
  1. Totale: Mann links, Objekt rechts, langsamer Dolly
  2. Makro: Auslösen mit Mündungsblitz, Leuchtpunkt verschwindet sichtbar im Objekt
  3. Nah neben dem Mann: Geschoss rast mit Schweif vorbei
  4. POV „ins Objekt“: Tunnel mit rotierendem Wirbel und Funken
  5. **Draufsicht:** ganzes Objekt und Mann im Bild, das Geschoss fährt **eine komplette Runde** von der Auslösestelle bis zum Austritt, mit Blitz beim Start und beim Austritt
  6. Hinter dem Mann: Geschoss tritt aus und kommt auf ihn zu, er senkt den Arm und dreht den Kopf
- **Untertitel** Wort für Wort, mittig bei y = 1240 (in der Draufsicht y = 1560, unter dem Objekt): normale Wörter in Anton, groß, weiß, in Großbuchstaben. Das Rückkehr-Wort aus Beat 1 und „weh.“ stehen **rot in Playfair-Kursiv** mit Punkt.

### Szene 2 – Schwarzer Text (Beat 3)
Reines Schwarz. Montserrat 800, 98 px, Zeilenabstand 126, links bei x = 110, erste Zeile bei y = 540, Umbruch bei 880 px Breite. Jedes Wort erscheint exakt beim Sprechen. „Gegenteil“ steht in Playfair-Kursiv, rot und etwa 18 % größer, mit Pop. Am Ende rutscht der Block 60 px nach oben, dann harter Schnitt.

### Szene 3 – Spotlight-Welt (Beats 4–6, eine durchgehende Welt mit Kamerafahrten)
- Hintergrund `#060606` mit langsam treibenden Staubpartikeln, Spotlight-Kegel von oben (oben 330 px breit, weich), weiße Bodenlinie bei **y = 1565**, Vignette.
- **Strichmännchen:** dick, weiß, leuchtend (Rumpf 34 px, Glieder 19–22 px, Kopfradius 30), etwa 350 px hoch, Rig mit Posen per Keyframe-Interpolation (stehen, gehen, sitzen, gebückt, zusammengesackt, Arm ausgestreckt, Arm erhoben, Sprung) und Gehzyklus.
- **Requisiten** als weiße Leuchtkonturen.
- **Beat 4:** Die Figur fällt in Y-Pose von oben herein und landet mit Ringwelle und Funken. Das Requisit für A (z. B. Tisch mit Buch) glitzert beim Wort A. **„A.“** erscheint weiß (Anton) bei y = 330. Beim Gegenteil-Wort wird A rot durchgestrichen und grau, und **„Gegenteil A.“** knallt rot in Playfair-Kursiv bei y = 520 herein. Die Figur nimmt die Gegenteil-Pose ein, mit rot glühendem Objekt in der Hand.
- **Beat 5:** Kamerafahrt 1080 px nach rechts, die Figur geht mit. Requisit B (z. B. Tür mit Licht und Sofa). Gleiches Schema: B weiß, dann durchgestrichen, dann Gegenteil B rot. Die Figur setzt sich, die Tür schließt sich.
- **Beat 6:** nächste Kamerafahrt, Ziellinie mit „START“ und Schachbrettmuster. **„ANFANGEN.“** in Anton, groß. „du wartest...“ als Mono-Kopfzeile. Ein Kalender ploppt ein und kippt beim Wort „Montag“ von „HEUTE“ (schwarz) auf **„MO“** (weiß auf Rot), mit Burst. Die Figur sackt zusammen.

### Szene 4 – Roter Ring (Beat 7)
- Hintergrund `#070505` mit rotem Radialglühen um das Ring-Zentrum (640, 1075).
- **Ring:** Radius 315, Röhren-Optik (weiße Kontur 46 px, schwarzer Kern 30 px, Glow), Lücke unten links von 125° bis 175°, zwei Stützen zum Boden.
- Die Figur steht links bei x = 205 mit ausgestrecktem Arm.
- Bei „Später“ und danach noch zweimal fliegt ein rotes **„SPÄTER“-Label mit Geschoss** aus der Hand ins Ringende und läuft als rotes Segment mit weißem Kopf im Uhrzeigersinn weiter.
- Text: Mono-Kopfzeile „JEDES „SPÄTER“ IST“ (SPÄTER rot), dann „EIN WEITERER“ in Anton und **„[Geschoss].“** in Playfair-Kursiv rot.

### Szene 5 – Menschen-Raster (Beats 8–9)
- 5×4 Strichmännchen in halber Größe, Spalten bei x = 165/352/540/728/915, Böden bei y = 840/1080/1320/1565. Sie wachsen nacheinander von unten ins Bild.
- **„PSYCHOLOGEN“** in Anton, dann „haben das gemessen.“ in Playfair-Kursiv rot.
- **„FAST DIE HÄLFTE“** in Anton rot, Mono-Zeile „die handeln wollten...“ (einige Figuren heben kurz den Arm), dann „tat es nie.“ in Playfair-Kursiv weiß. Dabei werden 10 der 20 Figuren grau und sacken zusammen.
- Quellenzeile klein und grau unten (y = 1815): „SHEERAN, 2002 · 47 % DER PERSONEN MIT ABSICHT HANDELTEN NICHT“.

### Szene 6 – Jahre (Beats 10–12)
- Gleicher Ring. In der Mitte steht die **Jahreszahl** (Anton, 170 px) mit dem aktuellen Jahr, 3 rote Segmente kreisen.
- Mono-Kopfzeile „DIE [GESCHOSSE] TREFFEN DICH NICHT“, dann **„Heute.“** in Playfair-Kursiv rot.
- **„SIE KREISEN.“** in Anton, Mono „leise...“, dann **„jahrelang.“** in Playfair-Kursiv rot. Die Jahreszahl zählt schnell um 4 Jahre hoch, die Segmente vermehren sich auf 12.
- Mono „DANN KOMMEN SIE ALLE“ (ALLE rot). Alle Segmente sammeln sich am Ringende, der Ring wird grau und verschwindet. **„ZURÜCK.“** erscheint groß in Anton, rote Leuchtstreifen schießen nach oben.
- Mono „als...“. Die Streifen laufen zusammen, ein großer Mehrfach-Burst folgt, dann **„„Hätte ich / doch nur.““** in Playfair-Kursiv rot, zweizeilig und riesig.

### Szene 7 – Finale (Beat 13 und Abblende)
Spotlight-Welt. Die Figur bei x = 400 hebt den Arm, die Hand glüht rot. Mono „ES KOMMT NUR ZURÜCK...“, dann „WEIL DU ES“ in Anton und **„[Verb] hast.“** in Playfair-Kursiv rot. Das Geschoss fliegt als roter Streifen von links in die Hand, mit doppeltem Burst. Danach halten, und in den letzten 1,2 s nach Schwarz abblenden.

### Übergänge
- Harte Schnitte: 1→2, 2→3 und innerhalb des Intros.
- „Blur-Wisch“ (0,26–0,32 s) bei 3→4, 4→5, 5→6 und 6→7: Die alte Szene gleitet mit Unschärfe nach oben weg, die neue kommt unscharf von unten.

---

## SCHRITT 5 – TYPOGRAFIE (episch, Schriftmix)

Alle Schriften sind OFL-lizenziert, werden lokal über `@fontsource/*` geladen (Lizenztexte in `fonts/` mit ablegen) und vor dem Rendern explizit mit `document.fonts.load` vorgeladen, inklusive ÄÖÜß„“.
- **Anton** (condensed): weiße Headlines.
- **Playfair Display Black Italic**: alle roten Schlüsselwörter, in Kleinschreibung mit Punkt.
- **Space Mono 700**: kleine Kopfzeilen, gesperrt (3 px), Buchstabe für Buchstabe mit Cursor-Block.
- **Montserrat 800**: nur für den Fließtext in Szene 2.

**„Epic“-Textfunktion** für jedes Vordergrund-Wort:
- Buchstaben fliegen gestaffelt ein (35 ms Versatz, Skalierung von 2,4 auf 1 mit leichtem Überschwingen, kursive Buchstaben drehen sich ein).
- 3D-Extrusion mit 7 Ebenen, dunkle Kontur, Verlauf (Weiß: `#fff` → `#a9adb5`; Rot: `#ff9aa8` → `#ff2d4b` → `#b3001f`).
- Schräger Glanz-Sweep nach dem Aufbau.
- Beim Aufprall: chromatische Aberration (rot/cyan, ±18 px, klingt in 0,4 s ab), anamorpher horizontaler Lichtstreifen und bei Schlüsselwörtern ein roter Kreis-Burst mit Funkenkreuzen.
- **Kamera-Shake** (14 px, klingt schnell ab) bei jedem roten Aufprall-Wort.
- Rot ist immer `#ff2d4b` mit rotem Glow.
- Headlines sind maximal 980 px breit und werden automatisch verkleinert, wenn sie breiter wären.

---

## SCHRITT 6 – TON

- **Stimme:** voller Pegel.
- **Soundeffekte** (ElevenLabs `sound-generation`, **höchstens 4 Anfragen gleichzeitig**):
  - Schuss oder Auslöse-Geräusch des Themas
  - Rauschen/Sirren des Geschosses durch das Objekt
  - Whoosh
  - tiefer Impact
  - Pop mit Glitzern
  - Laser-Zap
  - Reverse-Riser
  - Tasten-Klick
- **Platzierung:**
  - Auslösung im Makro, Sirren ab Schuss
  - Whoosh auf jeden Intro-Schnitt und jede Kamerafahrt bzw. Blende
  - Klick pro Wort in Szene 2
  - Impact bei der Landung, bei „nie“, bei „Hätte“ und beim finalen Treffer
  - Pop bei jeder Headline
  - Laser bei den „SPÄTER“-Schüssen
  - Riser vor „zurück“
  - Klick beim Kalender-Kippen
- **Musik: standardmäßig KEINE**, damit der Nutzer eigene Musik oder einen TikTok-Sound in der App hinzufügen kann. Optional mit Schalter: dunkles, selbst synthetisiertes Bett (Drone, Pad, Herzschlag-Puls, Glocken), das unter der Stimme leiser wird.
- **Master:** Peak −1 dBTP, etwa −16 LUFS, 1,2 s Ausblenden am Ende.

---

## SCHRITT 7 – PIPELINE & DATEIEN

Projektordner `<thema>_kurzvideo/` mit:
- `scene.html` / `scene.js`: komplette Animation mit `render(t)`
- `stills.js`: Prüfbilder zu beliebigen Zeitpunkten
- `render.js`: Playwright rendert alle Frames als JPEG direkt per Pipe in ffmpeg (libx264, crf 17, yuv420p)
- `audio.py`: numpy-Mix, Schalter `--ohne-musik` ist Standard
- `sprechertext.txt`, `fonts/`, `README.md` (Zeitleiste und Neu-Bauen-Befehle)
- Ergebnis: `<thema>.mp4`

---

## SCHRITT 8 – QUALITÄTSKONTROLLE (vor der Abgabe Pflicht)

1. Nach dem ersten Entwurf Prüfbilder aller Szenen als Kontaktbogen rendern und **selbst ansehen**. Prüfen:
   - Kamera nicht gespiegelt, Objekt und Mann im Bild
   - Geschossweg klar erkennbar
   - Schriften korrekt geladen (keine Fallback-Serifenschrift)
   - Texte überlappen sich nicht und laufen nicht aus dem Bild
   - Die Hälfte der Figuren wird grau
2. Fehler beheben und erneut prüfen.
3. Fertiges Video als Kontaktbogen (2 fps) prüfen, Länge und Pegel messen.
4. Dem Nutzer das Video schicken, mit kurzer Zusammenfassung:
   - Thema
   - Länge
   - was bewusst abweicht
   - verbrauchte ElevenLabs-Credits (Stimme und Soundeffekte)
   - Angebot für Änderungen (Effekte schwächer, andere Schrift, Musik ein)

**Erinnerung (gilt immer):** Nur diese Vorlage. Keine anderen Chats. Kein Gedächtnis. Keine eigenen Zusatzideen. Das gilt auch für alle späteren Nachrichten in diesem Chat.

**Beginne jetzt mit Schritt 1.**
