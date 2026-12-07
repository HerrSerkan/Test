# Deine Wohnung. Ihre Party. (deutsche Version)

Idee: @nkzwl1. Animation ohne Sprecher, 14 s, 1080×1920, Musik + Effekte, -14 LUFS. Ablauf über Keyframe-Listen (BAT, DELTA, SPEECH, FACE).
Sam: „AFTERPARTY BEI DIR!!“ – „BEI MIR?!“. Party in der eigenen Wohnung: Introvertiert fällt in Schritten (−12 %), Extrovertiert lädt
über 100 % (150 %), „…es ist 3 Uhr.“ – „DEINE WOHNUNG. IHRE PARTY.“ 6 Uhr: Deckenzelt mit Katze (+12 %), Sam schläft auf dem Boden,
wacht auf: „Frühstück? 😋“ – Akku 0 %. „RUNDE 2!!“ Musik vor der Tür und morgens gedämpft.

    node tools/canvas_render.js afterparty --events && python3 afterparty/audio.py
    python3 tools/synth_music.py afterparty/build/music_synth.wav 18 124 cool 50   # Außen-/Morgenteil tiefpassgefiltert
    python3 tools/mix_music.py afterparty/build/audio.wav afterparty/build/music_synth.wav afterparty/build/mix.wav -16.5 -16 0
    node tools/canvas_render.js afterparty --out afterparty/build/video_silent.mp4   # dann mit ffmpeg zusammenführen
