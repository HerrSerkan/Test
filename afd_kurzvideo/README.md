# AfD regiert in Sachsen-Anhalt – genau hinsehen (Kurzvideo 9:16)

Meinungsstarkes Erklärvideo auf Basis überprüfter Fakten (Stand 14.12.2026).
`afd.mp4`: 1080×1920, 30 fps, 53,4 s, −16 LUFS, Stimme ElevenLabs Jessica, ohne Musik. Keyframes in `scene.js`.

## Faktenbasis
- Landtagswahl 6.9.2026: AfD 43,8 %, 39 von 83 Sitzen (Mehrheit 42) – Landeswahlleiter / Landtag Sachsen-Anhalt
- 8.12.2026: Ulrich Siegmund (AfD) im 2. Wahlgang mit 44 Stimmen zum Ministerpräsidenten gewählt; geheime Wahl,
  Herkunft der zusätzlichen Stimmen nicht belegt (im Video bewusst keiner Fraktion zugeordnet) – Landtag, bpb, ZDF, ORF
- Landesamt für Verfassungsschutz Sachsen-Anhalt: AfD-Landesverband „gesichert rechtsextremistisch“
- Der Verfassungsschutz ist Teil des Innenministeriums; Sachsen-Anhalt hat 4 von 69 Stimmen im Bundesrat
- Antrag der AfD-Fraktion: Kündigung der Rundfunkstaatsverträge zum 31.12.2029; ZDF-Gremien: „größte Sorge“ (Mainzer Erklärung) – zdfheute, LTO

## Bauen
```
node kreislauf_engine/render.js afd_kurzvideo --events
python3 kreislauf_engine/audio.py afd_kurzvideo
node kreislauf_engine/render.js afd_kurzvideo
```
