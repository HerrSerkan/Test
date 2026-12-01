# Gleiche Schlafenszeit. 3 verschiedene Gehirne (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Effekte, -14 LUFS.
Schläft normal / Einschlafzuckung („*Stufe verpasst*“, „*fällt von einem Hochhaus*“) / Exploding-Head-Syndrom („KNALL!“).
Uhr 23:58 → 00:41 → 03:12 → 07:00. Pointe: „…keiner hat den KNALL gehört??“

    node tools/canvas_render.js schlafenszeit --events && python3 schlafenszeit/audio.py
    python3 tools/synth_music.py schlafenszeit/build/music_synth.wav 18 90 spuk 25
    python3 tools/mix_music.py schlafenszeit/build/audio.wav schlafenszeit/build/music_synth.wav schlafenszeit/build/mix.wav -18 -16 0
    node tools/canvas_render.js schlafenszeit --out schlafenszeit/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
