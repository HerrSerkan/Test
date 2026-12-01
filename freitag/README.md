# Freitagabend. (deutsche Version)

Idee: @milo.hoodie. Animation ohne Sprecher, 35,5 s, 1080×1920, ruhige Klaviermusik + Handy-Töne, -14 LUFS.
Er sitzt allein auf dem Sofa, fragt in der Gruppe „die Jungs“: „hat jemand am Wochenende Zeit? 🙂“ – Gesehen von 6,
keiner antwortet. Er schaut immer wieder nach (19:42 → 19:58 → 20:21 → 20:33), die anderen schreiben weiter über
Pizza, er löscht seine Nachricht. Schluss: „er hat gefragt. 6 Leute haben's gesehen. keiner hat geantwortet.“ –
„wenn sich jemand meldet, antworte. man weiß nie, wie lange es gedauert hat, bis er sich getraut hat zu fragen.“

    node tools/canvas_render.js freitag --events && python3 freitag/audio.py
    python3 tools/sad_piano.py freitag/build/music_synth.wav 40 64 7
    python3 tools/mix_music.py freitag/build/audio.wav freitag/build/music_synth.wav freitag/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js freitag --out freitag/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
