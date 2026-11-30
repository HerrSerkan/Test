# 1 Minute kalt duschen am Tag – 100 Tage lang (deutsche Version)

Idee: @ironpep8. Animation ohne Sprecher, 19,6 s, 1080×1920, Musik + Effekte, -14 LUFS.
Schnelle Schnitte mit großer Schlagzeile (Oswald Bold, tools/fonts): Dusche mit Timer (Tag x / 100),
Röntgenblick (Herz, Lunge), Haut-Querschnitt mit Kälterezeptoren, Blutgefäße (ziehen sich zusammen / öffnen sich),
Gehirn (Noradrenalin), 100-Tage-Plan mit Kreuzen und ruhiger werdender Atemkurve. Ende: „100 MINUTEN KÄLTE.“,
„GLEICHE KÄLTE.“, „NEUES ICH.“, dann wieder Tag 1 (Loop). Keine Zahlenangaben außer Tagen/Minuten.

    node tools/canvas_render.js kalt --events && python3 kalt/audio.py
    python3 tools/synth_music.py kalt/build/music_synth.wav 23 104 cool 31
    python3 tools/mix_music.py kalt/build/audio.wav kalt/build/music_synth.wav kalt/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js kalt --out kalt/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
