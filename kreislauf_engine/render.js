// Render-Pipeline: Playwright rendert alle Frames als JPEG und schiebt sie per Pipe in ffmpeg.
//   node kreislauf_engine/render.js <themaordner> --events         -> build/events.json + build/meta.json
//   node kreislauf_engine/render.js <themaordner> [--out x.mp4]    -> build/video.mp4, dann Master mit build/mix.wav
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');

const FPS = 30, WORKERS = 4;
(async () => {
  const dir = path.resolve(process.argv[2]);
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const build = path.join(dir, 'build'); fs.mkdirSync(build, { recursive: true });
  const browser = await chromium.launch();
  const mkPage = async () => {
    const p = await browser.newPage();
    p.on('pageerror', e => console.error('[pageerror]', e.message));
    await p.goto('file://' + path.join(dir, 'scene.html'));
    await p.evaluate(() => window.ready);
    return p;
  };
  const p0 = await mkPage();
  const meta = await p0.evaluate(() => ({ id: window.THEMA.id, titel: window.THEMA.titel, duration: window.DURATION, times: window.TIMES }));
  fs.writeFileSync(path.join(build, 'meta.json'), JSON.stringify(meta, null, 1));
  fs.writeFileSync(path.join(build, 'events.json'), JSON.stringify(await p0.evaluate(() => window.getEvents()), null, 1));
  if (process.argv.includes('--events')) { console.log('events.json + meta.json geschrieben, Dauer', meta.duration.toFixed(2)); await browser.close(); return; }

  const nFrames = Math.round(meta.duration * FPS);
  const vid = path.join(build, 'video.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', vid], { stdio: ['pipe', 'inherit', 'inherit'] });
  const pages = [p0]; for (let i = 1; i < WORKERS; i++) pages.push(await mkPage());
  const results = new Map(); let next = 0, written = 0;
  const t0 = Date.now();
  const write = async () => {
    while (results.has(written)) {
      const buf = results.get(written); results.delete(written);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      written++;
      if (written % 150 === 0) console.log(`  ${written}/${nFrames} Frames (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
  };
  let writing = Promise.resolve();
  await Promise.all(pages.map(async pg => {
    while (true) {
      const f = next++; if (f >= nFrames) break;
      while (f - written > 60) await new Promise(r => setTimeout(r, 5));
      const b64 = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93).split(',')[1]; }, f / FPS);
      results.set(f, Buffer.from(b64, 'base64'));
      writing = writing.then(write);
    }
  }));
  await writing; await write();
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  console.log(`Video: ${vid} (${nFrames} Frames, ${((Date.now() - t0) / 1000).toFixed(0)} s)`);

  // Master: Mix auf -16 LUFS / -1 dBTP (zweistufiges loudnorm) und muxen
  const mix = path.join(build, 'mix.wav');
  const out = path.resolve(arg('--out') || path.join(dir, meta.id + '.mp4'));
  if (!fs.existsSync(mix)) { console.log('Kein build/mix.wav – nur stummes Video geschrieben.'); return; }
  const err = execFileSync('bash', ['-c', `ffmpeg -hide_banner -i "${mix}" -af loudnorm=I=-16:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p'`]).toString();
  const m = JSON.parse(err);
  const af = `loudnorm=I=-16:TP=-1:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', vid, '-i', mix, '-af', af, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ac', '2', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
  console.log('Fertig:', out);
})();
