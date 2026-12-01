# Du antwortest in 3 Sekunden. Schau, wie lange SIE brauchen. (deutsche Version)

Idee: @youandthemanimated. Animation ohne Sprecher, 61,5 s, 1080×1920, Musik + Chat-Töne, -14 LUFS.
Oben SIE, unten DU, dazwischen ein Timer (3 Sek. → 10 Min. „gesehen“ → 1 Std. online → 5 Std. Story → 1 Tag fast „?“ →
2 Tage 12 Likes → 3 Tage 4 Std. „sorry, hab's gerade erst gesehen“). Karten: „DU hast geantwortet in 3 Sekunden /
SIE haben geantwortet in 3 Tagen / Sie waren nicht beschäftigt.“ – „Und du?“ – 3 Sekunden, schon wieder.
Ende: „Wie lange lassen SIE DICH auf ‚zugestellt‘?“ Tag/Nacht-Wechsel in beiden Zimmern.

    node tools/canvas_render.js antwort --events && python3 antwort/audio.py
    python3 tools/synth_music.py antwort/build/music_synth.wav 66 88 cool 26
    python3 tools/mix_music.py antwort/build/audio.wav antwort/build/music_synth.wav antwort/build/mix.wav -17.5 -16 0
    node tools/canvas_render.js antwort --out antwort/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
