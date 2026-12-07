# Wenn du einen Laden verlässt, ohne etwas zu kaufen 👀 (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14,4 s, 1080×1920, Musik + Effekte, -14 LUFS. Positionen/Akkus über Keyframe-Listen (XI, XO, XE, XS, BAT).
Introvertiert („Hmm… nicht meine Größe!“, Blickkontakt mit Verkäufer Sam, Akku fällt), Omnivertiert („Schönen Tag noch!“),
Extrovertiert („Süßer Laden! TSCHÜÜÜSS!“, Akku 100 %). Introvertiert immer noch da (Steckbrief „HAT NICHTS GEKAUFT“) –
Sam: „Alles gefunden? 😊“ – Akku 0 % – *kauft 3 Sachen*, SCHULD-STEUER 47 €, „Bis morgen! 😊“

    node tools/canvas_render.js laden --events && python3 laden/audio.py
    python3 tools/synth_music.py laden/build/music_synth.wav 18 100 verspielt 46
    python3 tools/mix_music.py laden/build/audio.wav laden/build/music_synth.wav laden/build/mix.wav -17 -16 0
    node tools/canvas_render.js laden --out laden/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
