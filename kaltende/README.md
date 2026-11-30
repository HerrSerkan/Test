# Beende jede Dusche kalt – 30 Tage (deutsche Version)

Idee: @body.simulated. Erklärvideo mit Sprecher, 59 s, 1080×1920, Musik + Effekte, -14 LUFS.
Eigener deutscher Text (script.py, 24 Sätze, inkl. Warnhinweise: Herz/Blutdruck/Schwangerschaft auslassen,
Schwindel → hinsetzen, Brustschmerz → Hilfe holen). Wochenplan 10 s / 20 s / 30 s / 1 min, ≈ 16 min in 30 Tagen.
„In einer Studie … um etwa ein Fünftel“ ist wie im Original ohne genaue Quellenangabe.
Stimme: Edge TTS „Florian“ (+15 %), weil das ElevenLabs-Guthaben aufgebraucht war; mit Thomas neu erzeugen:
python3 kaltende/script.py --text → ElevenLabs → voice_prep.py → script.py --voice.

    python3 kaltende/script.py --edge
    python3 kaltende/voice_prep.py kaltende/build/take_edge.mp3 kaltende/build/voice_el.wav 1.06
    python3 kaltende/script.py --voice kaltende/build/voice_el.wav
    node kaltende/render.js --events && python3 tools/synth_music.py kaltende/build/music_synth.wav 64 100 cool 41
    python3 kaltende/audio.py && node kaltende/render.js
