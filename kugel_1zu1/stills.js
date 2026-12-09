// Einzelbilder zum Prüfen: node stills.js out_dir t1 t2 ...
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [out, ...ts] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage();
  pg.on('pageerror', e => console.error('PAGEERR', e.message)); pg.on('console', m => m.type() === 'error' && console.error('CONSOLE', m.text()));
  await pg.goto('file://' + path.resolve(__dirname, 'scene.html')); await pg.evaluate(() => Promise.all([700, 800, 900].map(w => document.fonts.load(w + ' 50px M', 'ÄÖÜß„“'))));
  for (const t of ts) {
    const d = await pg.evaluate(t => { render(+t); return cv.toDataURL('image/jpeg', 0.85); }, t);
    fs.writeFileSync(path.join(out, `t_${(+t).toFixed(2)}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
