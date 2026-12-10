// Prüfbilder / Kontaktbogen
// node stills.js <themaordner> [--times 0.5,2,3.4] [--fps 2] [--out datei.jpg] [--cols 6]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const dir = path.resolve(process.argv[2]);
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  await page.goto('file://' + path.join(dir, 'scene.html'));
  await page.evaluate(() => window.ready);
  const dur = await page.evaluate(() => window.DURATION);
  let times;
  if (arg('--times')) times = arg('--times').split(',').map(Number);
  else { const fps = +(arg('--fps') || 2); times = []; for (let t = 0; t < dur; t += 1 / fps) times.push(+t.toFixed(3)); }
  const cols = +(arg('--cols') || 6);
  const out = arg('--out') || path.join(dir, 'build', 'kontaktbogen.jpg');
  const scale = +(arg('--scale') || 0.25);
  const data = await page.evaluate(({ times, cols, scale }) => {
    const w = 1080 * scale, h = 1920 * scale, rows = Math.ceil(times.length / cols);
    const sh = document.createElement('canvas'); sh.width = w * cols; sh.height = (h + 22) * rows;
    const c = sh.getContext('2d'); c.fillStyle = '#222'; c.fillRect(0, 0, sh.width, sh.height);
    const src = document.getElementById('c');
    times.forEach((t, i) => {
      window.render(t);
      const x = (i % cols) * w, y = Math.floor(i / cols) * (h + 22);
      c.drawImage(src, x, y, w, h);
      c.fillStyle = '#ff0'; c.font = '16px monospace'; c.fillText(t.toFixed(2) + 's', x + 4, y + h + 16);
    });
    return sh.toDataURL('image/jpeg', 0.85);
  }, { times, cols, scale });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(data.split(',')[1], 'base64'));
  console.log('geschrieben:', out, times.length, 'Bilder, Dauer', dur.toFixed(2));
  await browser.close();
})();
