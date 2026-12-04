# Wenn jemand schreibt: „Kann ich dich was fragen?“ (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Herzschlag + Chat-Töne, -14 LUFS.
Introvertiert (Herz auf der Brust, BPM-Anzeige 72 → 211), Omnivertiert, Extrovertiert. Bestie: „kann ich dich was fragen?“ –
„egal“ – „doch warte“ – „hast du ein Ladekabel?“ („…bin 10 Jahre gealtert.“) – „ach und… kann ich dich noch was fragen?“
Der Herzschlag im Ton folgt der BPM-Anzeige.

    node tools/canvas_render.js fragen --events && python3 fragen/audio.py
    python3 tools/synth_music.py fragen/build/music_synth.wav 18 104 verspielt 32
    python3 tools/mix_music.py fragen/build/audio.wav fragen/build/music_synth.wav fragen/build/mix.wav -17.5 -16 0
    node tools/canvas_render.js fragen --out fragen/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
