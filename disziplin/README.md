# Der Wecker klingelte für alle drei. (deutsche Version)

Idee: @mindsetempire636. Animation ohne Sprecher, 65 s, 1080×1920, treibende Musik + Effekte, -14 LUFS.
Drei Betten: TALENT (drückt die Schlummertaste), MOTIVATION (steht an Tag 1 auf, setzt sich an Tag 2 und 3 nur kurz auf,
ab Tag 4 bleibt sie liegen), DISZIPLIN (steht jeden Tag auf, geht durch die Tür, joggt draußen im Fenster).
Tag 1–4, dann schnelle Schnitte bis Tag 365. Text: „DER WECKER KLINGELTE FÜR ALLE DREI. / EINER STAND JEDEN TAG AUF. / STEH AUF.“
(Ordner `disziplin/`, weil `wecker/` schon ein anderes Video enthält.)

    node tools/canvas_render.js disziplin --events && python3 disziplin/audio.py
    python3 tools/tension_music.py disziplin/build/music_synth.wav 70 96 4
    python3 tools/mix_music.py disziplin/build/audio.wav disziplin/build/music_synth.wav disziplin/build/mix.wav -17.5 -16 0
    node tools/canvas_render.js disziplin --out disziplin/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
