# Schreib nicht deinem Ex – Nacht 23 (deutsche Version)

Idee: @youandthemanimated. Animation ohne Sprecher, 14,5 s, 1080×1920, Spannungsmusik + Tipp-/Kommentar-Töne, -14 LUFS.
Fortschritt der Nachricht „ich liebe dich noch“ über die Keyframe-Liste PROG: der Chat tippt NEIN und löscht Buchstaben,
die Person tippt weiter („FAST GESENDET!“, „NOCH 1 BUCHSTABE!“) – dann tippt der ganze Chat NEIN: Text gelöscht,
„NACHT 23 ÜBERLEBT · NEUER REKORD“, Morgen. Schluss: „Hättest DU NEIN getippt? Wir spielen es LIVE 🔴“

    node tools/canvas_render.js ex --events && python3 ex/audio.py
    python3 tools/tension_music.py ex/build/music_synth.wav 18 110 6
    python3 tools/mix_music.py ex/build/audio.wav ex/build/music_synth.wav ex/build/mix.wav -18 -16 0
    node tools/canvas_render.js ex --out ex/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
