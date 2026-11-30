# Leicht vs. schwer – was baut mehr Muskeln auf? (deutsche Version)

Idee: @appforthegym. Animation ohne Sprecher, 16 s, 1080×1920, Musik + Effekte, -14 LUFS.
Zwei glänzende Figuren machen Kniebeugen (leicht 25–35 Wdh. schnell, schwer 8–12 Wdh. langsam), 8 Wochen laufen durch,
Balken wachsen. Ergebnis: „Gleicher Muskel. Schwer: mehr Kraft. Leicht: mehr Ausdauer.“
Zahlen wie im Original angegeben: Schoenfeld et al., 2015 (8 Wochen, trainierte Männer, jeder Satz bis zum Versagen) –
Muskeln +9,5 / +9,3 %, Kraft +8,8 / +19,6 %, Ausdauer +16,6 / −1,2 %. Endet wieder auf dem Titel (Loop).

    node tools/canvas_render.js gewicht --events && python3 gewicht/audio.py
    python3 tools/synth_music.py gewicht/build/music_synth.wav 20 100 cool 21
    python3 tools/mix_music.py gewicht/build/audio.wav gewicht/build/music_synth.wav gewicht/build/mix.wav -17 -16 0
    node tools/canvas_render.js gewicht --out gewicht/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
