# Sie sagte NEIN. (deutsche Version)

Idee: @strange.odds. Split-Screen ohne Sprecher, 65 s, 1080×1920, 30 fps, Party-Groove → Klavier, -14 LUFS.
Oben PANIK (blau), unten LASS ES PASSIEREN (rot). Dieselbe Party, dieselbe Abfuhr („SORRY.“) – oben geht er allein
nach Hause und schreibt nie „HI.“, unten tanzt er weiter, lernt jemanden kennen: 2. Date, am selben Abend, 1 Woche
später 3. Date, 1 Monat später. Schluss: „EIN NEIN IST EINE UMLEITUNG.“
Alles über Keyframe-Listen in scene.js gesteuert (TOP/BOT, TOP_MOVE/BOT_MOVE, TOP_FACE/BOT_FACE, BUBS, DRAFTS, SPLIT_TXT …).

    node tools/canvas_render.js nein --events && python3 nein/audio.py
    python3 tools/synth_music.py nein/build/party.wav 40 120 cool 44 && python3 tools/sad_piano.py nein/build/piano.wav 66 72 44
    # Party 0–37,5 s ausblenden, Klavier ab 35 s einblenden -> nein/build/music.wav
    python3 tools/mix_music.py nein/build/audio.wav nein/build/music.wav nein/build/mix.wav -16 -16 0
    node tools/canvas_render.js nein --out nein/build/silent.mp4   # dann mit ffmpeg zusammenführen
