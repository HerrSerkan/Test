# Wenn du unten das Licht ausmachst 😨 (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS.
*klick* – Licht aus, oben die Sprint-Tempo-Anzeige. Angst (Nyktophobie) sprintet mit 37 km/h hoch (*RUMMS*),
die meisten gehen „ganz normal“ und sprinten beim *knaaarz* doch, wer das Dunkel liebt findet Katze Mochi.
Am Ende geht oben das Licht aus: „WER HAT DAS AUSGEMACHT?!“

    node tools/canvas_render.js licht --events && python3 licht/audio.py
    python3 tools/synth_music.py licht/build/music_synth.wav 16 96 spuk 4
    python3 tools/mix_music.py licht/build/audio.wav licht/build/music_synth.wav licht/build/mix.wav -17 -16 0
    node tools/canvas_render.js licht --out licht/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
