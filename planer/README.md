# Planer oder Aufschieber? (deutsche Version)

Idee: @nobodytoldme_1. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS. Ablauf über Keyframe-Listen (DAYS, POSE).
Kalender 4. → 24. Dezember: Der Planer packt in Ruhe Geschenke ein (Stapel wächst), der Aufschieber macht alles andere
(Handy, kopfüber, Snacks, zocken, schlafen). Am 24.: Schreck, Chaos-Wolke, zerknülltes Geschenk – der Planer trinkt Tee.
Titel unter der Szene: „PLANER ODER AUFSCHIEBER?“ → „ES IST KEIN ZEITPROBLEM. ES IST EIN GEFÜHLSPROBLEM.“ (Loop)

    node tools/canvas_render.js planer --events && python3 planer/audio.py
    python3 tools/synth_music.py planer/build/music_synth.wav 16 110 verspielt 51
    python3 tools/mix_music.py planer/build/audio.wav planer/build/music_synth.wav planer/build/mix.wav -17 -16 0
    node tools/canvas_render.js planer --out planer/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
