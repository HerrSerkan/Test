# Gleicher Text. 3 verschiedene Gehirne (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS. Ablauf über Keyframe-Listen (LEVELS, CHECK, SPEECH, FACE).
Laut vorlesen, Level 1–5: „der Hund“, „der Bub badet“, „die dicke Puppe“, „wahrscheinlich“ (b/d/p/q tanzen und spiegeln sich bei
Legasthenie), Level 5 „Worcestershire“: die anderen scheitern, Legasthenie liest „Wuss-ter-schir 😏“. „1 von 10 Menschen hat das 🧠“.

    node tools/canvas_render.js lesen --events && python3 lesen/audio.py
    python3 tools/synth_music.py lesen/build/music_synth.wav 16 108 verspielt 43
    python3 tools/mix_music.py lesen/build/audio.wav lesen/build/music_synth.wav lesen/build/mix.wav -17 -16 0
    node tools/canvas_render.js lesen --out lesen/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
