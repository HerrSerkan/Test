# Not everyone wants you to make it. (English version)

Same animation as hochziehen/ (idea: @rovo.animation), with English text: scene.html sets window.LANG = "en"
and loads ../hochziehen/scene.js. Audio is the same mix (no narration).

    node tools/canvas_render.js hochziehen_en --out hochziehen_en/build/video_silent.mp4
    ffmpeg -i hochziehen_en/build/video_silent.mp4 -i hochziehen/build/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest hochziehen_en/hochziehen_en.mp4
