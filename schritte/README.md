# Sie kannte die Schritte. (deutsche Version)

Idee: @sovrionvisuals. Animation ohne Sprecher, 15,5 s, 1080×1920, ruhige Klaviermusik + Effekte, -14 LUFS. Einstellungen über Keyframe-Liste SHOTS.
Früher (warmes Zimmer): Schritte und Schatten unter der Tür, rote Rufe („WER HAT DAS HIER LIEGEN LASSEN?!“, „RÄUM DAS AUF!“) –
sie macht das Licht aus und versteckt sich, Nahaufnahme mit Träne. Heute (blaues Zimmer): wieder Schritte, Licht aus –
doch an der Tür steht jemand Freundliches mit zwei Tassen Kakao und klopft. „JEMAND KLOPFT JETZT. SIE VERSTECKT SICH TROTZDEM.“

    node tools/canvas_render.js schritte --events && python3 schritte/audio.py
    python3 tools/sad_piano.py schritte/build/music_synth.wav 20 66 13
    python3 tools/mix_music.py schritte/build/audio.wav schritte/build/music_synth.wav schritte/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js schritte --out schritte/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
