# Gleiche langweilige Stunde. 3 verschiedene Gehirne (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Effekte, -14 LUFS.
Die meisten / macht absichtlich unscharf (Bild verschwimmt per Filter) / Augenzittern auf Kommando (willkürlicher Nystagmus).
„PASS AUF!“, Versuch mit Schielen (Doppelbild), Pointe: „MOMENT… IHR KÖNNT DAS NICHT??“

    node tools/canvas_render.js unterricht --events && python3 unterricht/audio.py
    python3 tools/synth_music.py unterricht/build/music_synth.wav 18 104 verspielt 23
    python3 tools/mix_music.py unterricht/build/audio.wav unterricht/build/music_synth.wav unterricht/build/mix.wav -17 -16 0
    node tools/canvas_render.js unterricht --out unterricht/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
