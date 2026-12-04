# Wenn du die Nadel siehst 💉 (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS.
Spritzen kommen von oben näher (25 cm → 1 cm → FERTIG). Die meisten schauen weg („sag einfach, wann“ – Pieks schon bei
„3…“: „DU HAST ‚BEI DREI‘ GESAGT“), einer schaut gern zu („darf ich zuschauen?“, „kann ich nochmal?“ mit Lolli),
Nadel-Angst (Trypanophobie) zieht den Arm weg und kippt um („…ist es vorbei?“). Endet wieder bei 25 cm (Loop).

    node tools/canvas_render.js nadel --events && python3 nadel/audio.py
    python3 tools/synth_music.py nadel/build/music_synth.wav 16 108 verspielt 36
    python3 tools/mix_music.py nadel/build/audio.wav nadel/build/music_synth.wav nadel/build/mix.wav -17 -16 0
    node tools/canvas_render.js nadel --out nadel/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
