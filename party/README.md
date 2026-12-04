# Die Party ist ein Ladegerät. …für manche von uns. (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Effekte, -14 LUFS.
Auf der Party: Introvertiert wird leer, Extrovertiert lädt auf („WOO!“). Licht an: „NEIN, NICHT SCHON VORBEI!“ / „endlich… 🙏“.
Zu Hause: Introvertiert im Deckenzelt mit Katze lädt auf 100 %, Extrovertiert sitzt allein mit dem Handy (6 %, „…ist keiner wach?“).
Pointe: „DIE PARTY IST EIN LADEGERÄT. …FÜR MANCHE VON UNS.“ Dann wieder Party (Loop). Musik zu Hause gedämpft wie durch die Wand.

    node tools/canvas_render.js party --events && python3 party/audio.py
    python3 tools/synth_music.py party/build/music_synth.wav 18 124 cool 31   # danach Zuhause-Teil tiefpassgefiltert (siehe Verlauf)
    python3 tools/mix_music.py party/build/audio.wav party/build/music_synth.wav party/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js party --out party/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
