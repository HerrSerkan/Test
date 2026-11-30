# Gleiches Team. Anderer Chef. (deutsche Version)

Idee: @rovo.animation. Animation ohne Sprecher, 15 s, 1080×1920, Musik + Effekte, -14 LUFS.
Oben der schlechte Chef (frisst den Gewinn – „ER NIMMT ALLES.“, „SCHNELLER!“), unten der gute Chef („ER TEILT.“, Bonus).
Über die Monate kündigen oben alle („AUSHILFE GESUCHT“, Gewinn fällt auf 180.000 €), unten kommt jemand neu ins Team,
Upgrade, Gewinn steigt auf 1,68 Mio. €. Zahlen sind wie im Original erfunden/illustrativ.

    node tools/canvas_render.js chef --events && python3 chef/audio.py
    python3 tools/synth_music.py chef/build/music_synth.wav 19 108 cool 12
    python3 tools/mix_music.py chef/build/audio.wav chef/build/music_synth.wav chef/build/mix.wav -17 -16 0
    node tools/canvas_render.js chef --out chef/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
