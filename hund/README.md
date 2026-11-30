# Gleicher Hund. 3 verschiedene Gehirne (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Effekte, -14 LUFS.
Ein Hund kommt durch die Tür: die meisten („oh, ein Hund.“), Hundemensch („WELPE!!!“), Angst (Kynophobie, flüchtet auf die Kommode).
Zoomies, Schnüffeln, „…irgendwie süß?“ – *WUFF!* – „…er hat nur hallo gesagt.“

    node tools/canvas_render.js hund --events && python3 hund/audio.py
    python3 tools/synth_music.py hund/build/music_synth.wav 18 110 verspielt 11
    python3 tools/mix_music.py hund/build/audio.wav hund/build/music_synth.wav hund/build/mix.wav -17 -16 0
    node tools/canvas_render.js hund --out hund/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
