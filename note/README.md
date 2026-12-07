# Überraschungstest. (deutsche Version)

Idee: @strange.odds. Split-Screen ohne Sprecher, 63 s, 1080×1920, 30 fps, Spannungsmusik → Klavier, -14 LUFS.
Oben PANIK (blau), unten LASS ES PASSIEREN (warm): Test austeilen, Fragezeichen vs. ruhiges Schreiben, rasende Uhr,
Formel-Wolke, abgebrochener Stift, Radieren bis zum Loch, „ZEIT IST UM.“ – beide bekommen eine 6. Oben Kopf auf den Tisch,
leeres Klassenzimmer, Zugfahrt im Regen; unten Zettel in den Mülleimer, mit Freunden durchs Herbstlaub, Zug im Sonnenuntergang.
Schluss: „EINE NOTE BESTIMMT NICHT DEIN LEBEN.“  Keyframe-Listen: TOP/BOT, TOP_FACE/BOT_FACE, TEACH_X, QMARKS, SQUIGGLE, PAPER2 …
Die Figuren-Funktionen (face, poseOf, guy) stammen aus nein/scene.js.

    node tools/canvas_render.js note --events && python3 note/audio.py
    python3 tools/tension_music.py note/build/tense.wav 42 112 49 && python3 tools/sad_piano.py note/build/piano.wav 66 72 49
    # Spannung bis 39,5 s, Klavier ab 38,2 s -> note/build/music.wav
    python3 tools/mix_music.py note/build/audio.wav note/build/music.wav note/build/mix.wav -16 -16 0
    node tools/canvas_render.js note --out note/build/silent.mp4   # dann mit ffmpeg zusammenführen
