# Friseur anrufen (deutsche Version)

Idee: @milo.hoodie. Animation ohne Sprecher, 53 s, 1080×1920, 30 fps, ruhige Klaviermusik + Handy-Töne, -14 LUFS.
Alles über Keyframe-Listen in scene.js gesteuert (PANEL, PANEL_A, ZOOM, HAND, FACE, BLUSH, SWEAT, BPM, POSE, TALK, CAPS).
„POV: du musst zum Friseur… aber du musst anrufen.“ – er sucht „friseur in der nähe“, schreibt ein Anruf-Skript, übt flüsternd,
ruft an (Puls 98 → 150), stottert, legt auf, versteckt das Gesicht – und bucht dann online.
Schluss: „er hat ein Skript geschrieben für einen Anruf. und dann doch online gebucht.“ / „für alle, die lieber schreiben als anrufen.“

    node tools/canvas_render.js friseur --events && python3 friseur/audio.py
    python3 tools/sad_piano.py friseur/build/music.wav 54 76 39
    python3 tools/mix_music.py friseur/build/audio.wav friseur/build/music.wav friseur/build/mix.wav -16 -16 0
    node tools/canvas_render.js friseur --out friseur/build/silent.mp4
    ffmpeg -i friseur/build/silent.mp4 -i friseur/build/mix.wav -c:v copy -c:a aac -b:a 192k -shortest friseur/friseur.mp4
