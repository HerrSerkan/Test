# Die neun körperlichen Phobien (deutsche Version)

Idee: @white_tais. Animation ohne Sprecher, 68,3 s, 1080×1920, 30 fps, ruhige Spannungsmusik + Geräusche, -14 LUFS.
„Jeder hat vor etwas Angst.“ – nachts auf einer Brücke. Pro Phobie ein Auftritt auf der Brücke, dann die Szene:
Thalassophobie (Hai unter dem Rettungsring), Nyktophobie (Augen im Dunkeln), Arachnophobie (Spinne am Faden),
Akrophobie (Glasboden reißt), Coulrophobie (Clown springt heraus), Astraphobie (Blitz klappt den Schirm um),
Trypanophobie (Spritze, Puls steigt), Megalophobie (riesiger Schiffsrumpf), Klaustrophobie (Aufzugwände rücken zusammen).
Schluss: alle neun mit Etiketten, „WELCHE HAST DU?“, Licht aus – nur noch Augen.
Keyframe-Listen in scene.js: SEG, SHARK, EYES, TORCH_OFF, SPIDER, CRACK, FLASH, BPM, NEEDLE, ZOOMOUT, SQUEEZE …

    node tools/canvas_render.js phobien --events && python3 phobien/audio.py
    python3 tools/tension_music.py phobien/build/music.wav 70 92 40
    python3 tools/mix_music.py phobien/build/audio.wav phobien/build/music.wav phobien/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js phobien --out phobien/build/silent.mp4   # dann mit ffmpeg zusammenführen
