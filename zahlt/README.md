# Er zahlt immer. (deutsche Version)

Idee: @milo.hoodie. Animation ohne Sprecher, 59,7 s, 1080×1920, 30 fps, traurige Klaviermusik + Geräusche, -14 LUFS.
Alles über Keyframe-Listen in scene.js gesteuert (SHOT, FADES, BAL, BUB, GIFT, WALK, FACES_A/B, PHONE_DOWN, CHAT_MSG, ENDTXT).
Freitag, 21 Uhr im Diner: „teilen?“ – „nee, ich mach das 😊“ (86,20 € → 41,70 €). Vor dem Diner schenkt er Kopfhörer (→ 6,40 €),
alle gehen glücklich heim – außer ihm. Im Bett: 6,40 € für 12 Tage, „vielleicht, wenn ich genug gebe… gehen sie nicht weg.“
Leo fragt, ob alles ok ist – er antwortet „mir geht's gut! 😊 wie geht's DIR?“. Schluss: „deine Anwesenheit reicht. 🖤“

    node tools/canvas_render.js zahlt --events && python3 zahlt/audio.py
    python3 tools/sad_piano.py zahlt/build/music.wav 61 68 42
    python3 tools/mix_music.py zahlt/build/audio.wav zahlt/build/music.wav zahlt/build/mix.wav -16 -16 0
    node tools/canvas_render.js zahlt --out zahlt/build/silent.mp4   # dann mit ffmpeg zusammenführen
