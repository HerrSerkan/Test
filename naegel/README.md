# Worte sind Nägel. (deutsche Version)

Idee: @sovrionvisuals. Animation ohne Sprecher, 15,6 s, 1080×1920, Klaviermusik + Effekte, -14 LUFS.
Roter Raum: „DUMM.“, „NERVIG.“, „ICH BIN FERTIG MIT DIR.“ fliegen als Worte und werden zu Nägeln.
Nachts in der Küche: Rücken voller Nägel, der andere kommt, zieht einen Nagel heraus – „DU KANNST DEN NAGEL HERAUSZIEHEN.“
Danach Pflaster überall, am Ende ein sichtbares Loch – „DAS LOCH BLEIBT.“
Musik: tools/sad_piano.py (neu, a-Moll–F–C–G).

    node tools/canvas_render.js naegel --events && python3 naegel/audio.py
    python3 tools/sad_piano.py naegel/build/music_synth.wav 20 72 3
    python3 tools/mix_music.py naegel/build/audio.wav naegel/build/music_synth.wav naegel/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js naegel --out naegel/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
