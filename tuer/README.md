# Wenn dir jemand zu früh die Tür aufhält (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 12 s, 1080×1920, Musik + Effekte, -14 LUFS.
Jemand hält schon aus 15 m die Tür auf („lass dir Zeit! 😊“). Introvertiert („bitte geh einfach…“, *Fake-Jogging*, Akku 55 → 1 %),
Omnivertiert („renn ich??“, „danke! danke!“), Extrovertiert („WIE NETT!!“, „DANKE, LEGENDE!!“, Akku 100 %).
Bei 0 m wartet die nächste Tür – „…eine zweite Tür.“ / „nochmal danke…“ / „WIE GEHT'S DIR?!“

    node tools/canvas_render.js tuer --events && python3 tuer/audio.py
    python3 tools/synth_music.py tuer/build/music_synth.wav 16 116 verspielt 35
    python3 tools/mix_music.py tuer/build/audio.wav tuer/build/music_synth.wav tuer/build/mix.wav -17 -16 0
    node tools/canvas_render.js tuer --out tuer/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
