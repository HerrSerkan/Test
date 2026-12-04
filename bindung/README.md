# Wenn dein Schwarm den ganzen Tag schreibt / nicht mehr antwortet (deutsche Version)

Idee: @readysleep_. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS.
Sicher / Ängstlich / Vermeidend mit Akku. Viele Nachrichten: der Vermeidende wird leer, der Ängstliche ist voll.
Keine Antwort mehr: der Ängstliche verschwindet unter der Decke (0 %), der Vermeidende lädt mit Musik auf, der Sichere liest.
„Schatz 💌 sorry, war beschäftigt ❤️“ – sofort 100 %. Pointe: „ÄNGSTLICHE BINDUNG: ALLES ODER NICHTS.“ (Loop)

    node tools/canvas_render.js bindung --events && python3 bindung/audio.py
    python3 tools/synth_music.py bindung/build/music_synth.wav 16 96 cool 37
    python3 tools/mix_music.py bindung/build/audio.wav bindung/build/music_synth.wav bindung/build/mix.wav -17 -16 0
    node tools/canvas_render.js bindung --out bindung/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
