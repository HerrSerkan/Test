// Rendert alle Frames (30 fps) und schickt sie direkt an ffmpeg: node render.js out.mp4
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const out = process.argv[2] || 'video_noaudio.mp4', FPS = 30;
  const b = await chromium.launch(); const pg = await b.newPage();
  pg.on('pageerror', e => console.error('PAGEERR', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'scene.html'));
  await pg.evaluate(() => Promise.all([700, 800, 900].map(w => document.fonts.load(w + ' 50px M', 'ÄÖÜß„“'))));
  const dur = await pg.evaluate(() => DUR); const N = Math.round(dur * FPS);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) {
    const d = await pg.evaluate(t => { render(t); return cv.toDataURL('image/jpeg', 0.93); }, i / FPS);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 150 === 0) console.log(`Frame ${i}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('fertig', out);
})();
