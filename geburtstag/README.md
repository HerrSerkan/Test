# Wenn sie dir „Happy Birthday“ singen (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 20 s, 1080×1920, Musik + Effekte, -14 LUFS.
Zwei singen, das Geburtstagskind sitzt hinter der Torte, die PEINLICHKEIT-Anzeige steigt von 22 % auf 100 %.
„Wohin soll ich gucken?“ – „Noch nicht!“ – Kerzen aus, „Endlich.“ (14 %) – „NOCH EINMAL!“ (100 %).
Musik: die gemeinfreie Geburtstagsmelodie, zwei leicht schief singende Stimmen über Klavier (geburtstag/birthday_music.py).

    node tools/canvas_render.js geburtstag --events && python3 geburtstag/audio.py && python3 geburtstag/birthday_music.py
    python3 tools/mix_music.py geburtstag/build/audio.wav geburtstag/build/music_synth.wav geburtstag/build/mix.wav -15.5 -17 0
    node tools/canvas_render.js geburtstag --out geburtstag/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
