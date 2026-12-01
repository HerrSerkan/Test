# Vor der Prüfung / nach der Prüfung (deutsche Version)

Idee: @readysleep_. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS.
Büffler / Ängstlich / Entspannt mit Akku vor den Spinden. Davor: „ich hab alles vergessen.“ – danach: „ICH BIN SICHER
DURCHGEFALLEN.“ (versteckt sich unter einer Decke), „Moment, es gab ein Kapitel 7?“. Noten 2 / 1 / 4 („bestanden!“).
Pointe: „ÄNGSTLICHER SCHÜLER: ‚ICH BIN SICHER DURCHGEFALLEN.‘ BEKOMMT EINE 1.“ Endet wieder bei „vor der Prüfung“ (Loop).
Figurenfarben über die neue Option `col` in tools/nobody_figur.js.

    node tools/canvas_render.js pruefung --events && python3 pruefung/audio.py
    python3 tools/synth_music.py pruefung/build/music_synth.wav 16 112 verspielt 24
    python3 tools/mix_music.py pruefung/build/audio.wav pruefung/build/music_synth.wav pruefung/build/mix.wav -17 -16 0
    node tools/canvas_render.js pruefung --out pruefung/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
