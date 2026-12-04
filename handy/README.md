# Gleiches Handy. 3 verschiedene Gehirne (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Effekte, -14 LUFS.
Die meisten / spürt Fake-Vibrationen („BZZ?“ – „…es ist in meiner Hand.“, ignoriert den echten Anruf → 2 verpasste Anrufe
von Mama) / Akku-Panik (5 % → 0 %, „NEEEIN“). Pointe: „MOMENT… IHR SPÜRT KEINE FAKE-VIBRATIONEN??“

    node tools/canvas_render.js handy --events && python3 handy/audio.py
    python3 tools/synth_music.py handy/build/music_synth.wav 18 100 verspielt 33
    python3 tools/mix_music.py handy/build/audio.wav handy/build/music_synth.wav handy/build/mix.wav -17 -16 0
    node tools/canvas_render.js handy --out handy/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
