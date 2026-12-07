# Omnivertiert: alles oder nichts. (deutsche Version)

Idee: @pipmelody. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS. Ablauf über Keyframe-Listen (BAT, FACE, SPEECH).
Party: Omnivertiert dreht voll auf und bricht bei 3,4 s ein (Akku 100 → 6 %), Extrovertiert lädt auf. Zu Hause: Introvertiert liest
und lädt, Omnivertiert verschwindet unter der Decke, bis das Handy 1 → 6 → 23 Nachrichten zeigt – sofort 100 %, „was geht heute? 😎“.
„OMNIVERTIERT: ALLES ODER NICHTS.“ Klingel, dann wieder Party (Loop). Musik zu Hause gedämpft.

    node tools/canvas_render.js omnivert --events && python3 omnivert/audio.py
    python3 tools/synth_music.py omnivert/build/music_synth.wav 16 122 cool 47   # Zuhause-Teil tiefpassgefiltert
    python3 tools/mix_music.py omnivert/build/audio.wav omnivert/build/music_synth.wav omnivert/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js omnivert --out omnivert/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
