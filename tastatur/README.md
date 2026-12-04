# Seine Tastatur wusste es schon. (deutsche Version)

Idee: @milo.hoodie. Animation ohne Sprecher, 20,5 s, 1080×1920, ruhige Klaviermusik + Handy-Töne, -14 LUFS.
23:52, er sitzt allein auf dem Sofa. Leo: „yo, wie geht's dir so in letzter Zeit?“ – er tippt „ich bin“, die Wortvorschläge:
okay · müde · sorry („seine Tastatur wusste es schon.“). Daumen über „müde“, dann „okay“: „ich bin okay, bro 👍“ – „nice nice 🙌“.
Schluss: „seine Tastatur kennt ihn besser als seine Freunde. tipp ‚ich bin‘ in deine Tastatur. was schlägt sie vor? 👇“

    node tools/canvas_render.js tastatur --events && python3 tastatur/audio.py
    python3 tools/sad_piano.py tastatur/build/music_synth.wav 25 66 11
    python3 tools/mix_music.py tastatur/build/audio.wav tastatur/build/music_synth.wav tastatur/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js tastatur --out tastatur/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
