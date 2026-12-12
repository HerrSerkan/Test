// „Zombie“ – 1:1-Nachbau auf Deutsch. Alle Zeitpunkte hängen an den Wörtern der deutschen Stimme (words.js).
function Tn(word, n = 1) { let k = 0; for (const w of WORDS) if (nrm(w[0]) === nrm(word) && ++k === n) return w[1]; throw new Error('Wort fehlt: ' + word + ' #' + n); }
const SRC_Y = 1812;
function source(str, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.font = '700 17px M'; ctx.letterSpacing = '1px'; ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, W / 2, SRC_Y); ctx.restore(); }
function ground(y = 1575, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.restore(); }
function HD(t, ws, y, o = {}) { header(ws, o.x ?? HX, y, t, o); }

/* ======================= Intro: filmische Szenen ======================= */
function grade(tint = 'rgba(20,60,70,0.25)') {
  ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H_);
  const g = ctx.createRadialGradient(W / 2, H_ / 2, H_ * 0.2, W / 2, H_ / 2, H_ * 0.7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_);
}
const H_ = 1920;
function noise(t, a = 0.06) { const r = rng(Math.floor(t * 30) + 1); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 900; i++) { ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H_, 2, 2); } ctx.restore(); }
function bokeh(t, list) { for (const [x, y, r, c] of list) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
function caption(t) {
  if (t >= Tn('aber', 2)) return;
  let cur = null; for (const w of WORDS) { if (w[1] <= t + 0.02) cur = w; else break; }
  if (!cur) return;
  const word = cur[0].replace(/[.,?!]/g, ''), red = ['gebissen', 'verrotten', 'blinzeln', 'nirgendwo'].includes(nrm(word));
  const p = E.out(clamp((t - cur[1]) / 0.12));
  ctx.save(); ctx.font = '800 92px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.translate(W / 2, 1295); ctx.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); ctx.globalAlpha = p;
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18; ctx.fillStyle = red ? '#ff3d5c' : '#fff'; ctx.fillText(word, 0, 0); ctx.restore();
}
// A: Unterarm, eine Hand packt zu, Bisswunde
// Realistische Intro-Bilder (KI-generiert über Canva, 1080×1920)
const IMGS = [1, 2, 3, 4].map(i => { const im = new Image(); im.src = 'img/shot' + i + '.jpg'; return im; });
const _loadFonts = loadFonts;
loadFonts = () => Promise.all([_loadFonts(), ...IMGS.map(im => im.complete && im.naturalWidth ? 0 : new Promise(r => { im.onload = r; im.onerror = r; }))]);
// Bild mit Kamerafahrt: Zoom z um Punkt (fx,fy), Versatz (dx,dy), leichtes Handkamera-Wackeln
function photo(im, t, z, fx, fy, dx = 0, dy = 0, shake = 1) {
  const sx = Math.sin(t * 1.7) * 4 * shake + Math.sin(t * 4.3) * 1.5 * shake, sy = Math.cos(t * 1.3) * 4 * shake;
  ctx.save(); ctx.translate(fx + dx + sx, fy + dy + sy); ctx.scale(z, z); ctx.translate(-fx, -fy); ctx.drawImage(im, 0, 0, W, H_); ctx.restore();
}
function film(t, tint) {
  grade(tint);
  noise(t, 0.05);
  // Kinobalken-Look: leichte Vignette oben/unten
  const g = ctx.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(0.15, 'rgba(0,0,0,0)'); g.addColorStop(0.85, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_);
}
// A: Unterarm, Biss
function introA(t) {
  const tb = Tn('gebissen'), b = prog(t, tb, tb + 0.12, 'out'), kick = Math.max(0, 1 - Math.abs(t - tb - 0.05) / 0.25);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H_);
  photo(IMGS[0], t, 1.08 + t * 0.05 + kick * 0.06, 540, 1150, 0, 0, 1 + kick * 4);
  if (b > 0) { // Biss pulsiert rot
    const pulse = 0.5 + 0.5 * Math.sin((t - tb) * 9);
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(540, 1150, 0, 540, 1150, 140 + 40 * pulse); g.addColorStop(0, `rgba(255,30,50,${0.55 * b})`); g.addColorStop(1, 'rgba(255,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_);
    ctx.restore();
  }
  film(t, 'rgba(15,50,60,0.12)');
  if (kick > 0) { ctx.fillStyle = `rgba(255,40,60,${0.2 * kick})`; ctx.fillRect(0, 0, W, H_); }
}
// B: gesenkter Kopf, grüne Adern breiten sich aus
function introB(t) {
  const t0 = Tn('dein'), lt = t - t0;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H_);
  photo(IMGS[1], t, 1.12 + lt * 0.07, 530, 820);
  const v = prog(t, Tn('beginnt'), Tn('du') - 0.1, 'out'), r = rng(5);
  // Adern am Hals und im Gesicht (in Bildkoordinaten, mitgezoomt)
  const z = 1.12 + lt * 0.07; ctx.save(); ctx.translate(530, 820); ctx.scale(z, z); ctx.translate(-530, -820);
  ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = 'rgba(70,200,110,0.4)'; ctx.shadowColor = 'rgba(60,255,120,0.5)'; ctx.shadowBlur = 6; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let k = 0; k < 10; k++) { const side = k % 2 ? 1 : -1; let x = 530 + side * (45 + r() * 40), y = 880 + r() * 30; ctx.beginPath(); ctx.moveTo(x, y); const n = Math.floor(8 * v); for (let i = 0; i < n; i++) { x += side * r() * 6 + (r() - 0.5) * 10; y -= 6 + r() * 5; ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.restore();
  film(t, 'rgba(15,50,60,0.12)');
  if (t > Tn('verrotten')) { ctx.fillStyle = `rgba(30,90,45,${0.2 * prog(t, Tn('verrotten'), Tn('verrotten') + 0.4)})`; ctx.fillRect(0, 0, W, H_); }
}
// C: Auge in Nahaufnahme, Adern werden rot
function introC(t) {
  const t0 = Tn('du'), lt = t - t0;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H_);
  photo(IMGS[2], t, 1.05 + lt * 0.1, 577, 960, 0, 0, 0.6);
  const veins = prog(t, Tn('blinzeln'), Tn('blinzeln') + 0.6);
  if (veins > 0) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; const g = ctx.createRadialGradient(577, 960, 120, 577, 960, 700); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, `rgba(200,70,70,${1})`); ctx.globalAlpha = 0.6 * veins; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_); ctx.restore(); }
  film(t, 'rgba(10,30,35,0.1)');
}
// D: Gestalt läuft im Flur auf die Kamera zu – kommt aber nicht näher; bei „nirgendwo“ Nahaufnahme der Hand
function introD(t) {
  const t0 = Tn('du', 2), lt = t - t0;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H_);
  const close = prog(t, Tn('nirgendwo') - 0.1, Tn('nirgendwo') + 0.2, 'io');
  const bob = Math.sin(lt * 6) * 0.012; // Schritte auf der Stelle
  ctx.save(); ctx.filter = close > 0 ? `blur(${close * 1.5}px)` : 'none';
  photo(IMGS[3], t, lerp(1.04 + bob, 2.6, close), lerp(540, 721, close), lerp(900, 848, close), 0, Math.sin(lt * 6) * 8 * (1 - close), 1.2);
  ctx.restore();
  film(t, 'rgba(10,45,55,0.14)');
}

/* ======================= Textblock „Aber dafür …“ ======================= */
const BLOCK = [[['Aber', 'dafür']], [['brauchst', 'du']], [['keinen', 'Biss.']], [['Es', 'passiert']], [['schon', 'längst…']], [['ein', 'Wisch']], [['nach', 'dem']], [['anderen.']]];
function textBlock(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H_);
  const words = BLOCK.flat(2); let k = 0; const occ = {};
  ctx.save(); ctx.font = '800 108px M'; ctx.textBaseline = 'alphabetic';
  BLOCK.forEach((line, li) => {
    let x = 112; const y = 600 + li * 132;
    for (const w of line[0]) {
      const key = nrm(w), t0 = Tn(key, { du: 3, ein: 2, aber: 2 }[key] || 1);
      const p = E.out(clamp((t - t0) / 0.14)), red = key === 'biss' || key === 'wisch';
      if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = red ? '#ff3d5c' : '#fff'; if (red) { ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 20; } ctx.fillText(w, x, y + (1 - p) * 14); ctx.restore(); }
      x += ctx.measureText(w + ' ').width;
    }
  });
  ctx.restore();
}

/* ======================= Strichfiguren-Szenen ======================= */
function shambler(x, t, i, o = {}) {
  const ph = t * 3.2 + i * 1.7, wp = walkPose(ph), P = { ...POSE.phone, lLh: wp.lLh * 0.5, lLk: wp.lLk * 0.5, lRh: wp.lRh * 0.5, lRk: wp.lRk * 0.5, lean: 26 + Math.sin(ph) * 3 };
  const r = figure(x, o.y || 1575, P, { s: o.s || 0.62, col: o.col || '#8d8d93', glow: o.glow ?? 0, alpha: o.alpha ?? 1, f: 1 });
  if (o.screen) { ctx.save(); ctx.fillStyle = '#cfe0ff'; ctx.shadowColor = '#9fc0ff'; ctx.shadowBlur = 26; ctx.fillRect(r.hand[0] - 7, r.hand[1] - 22, 16, 26); ctx.restore(); }
  return r;
}
function crowd(t, o = {}) {
  darkBg(); stars(t, 0.7);
  const drift = o.drift ?? 0;
  [[-20, 0], [110, 1], [230, 2], [360, 3], [700, 5], [820, 6], [950, 7], [1070, 8]].forEach(([x, i]) => shambler(x + drift, t, i, { screen: true, alpha: 0.85 }));
  // Licht um die Hauptfigur
  const g = ctx.createRadialGradient(540, 1430, 10, 540, 1430, 260); g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1100, W, 600);
  shambler(540, t, 4, { col: '#fff', glow: 26, s: 0.72, screen: true });
  ground(1575);
}
function sceneOxford(t) {
  crowd(t);
  const tB = Tn('brain'), tW = Tn('wort');
  HD(t, [['Oxfords', Tn('oxford')], ...(t >= tW ? [['Wort', tW], ['des', Tn('des')], ['Jahres:', Tn('jahres')]] : [])], 300, { size: 52 });
  bigLine('BRAIN ROT', HX, 425, t, tB, { color: 'red', size: 150 });
  source('OXFORD UNIVERSITY PRESS · WORT DES JAHRES 2024', prog(t, tB, tB + 0.4));
}
function ringProg(cx, cy, r, p, col, lw = 12, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  if (p > 0) { ctx.strokeStyle = col; ctx.shadowColor = col === '#fff' ? 'rgba(255,255,255,0.9)' : RED_GLOW; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); ctx.stroke(); }
  ctx.restore();
}
function monitor(cx, cy, s = 1, a = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 16; ctx.lineJoin = 'round';
  ctx.fillStyle = '#20232b'; ctx.beginPath(); ctx.roundRect(-205, -150, 410, 280, 18); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(180,200,230,0.55)'; for (let i = 0; i < 6; i++) ctx.fillRect(-150, -100 + i * 34, [290, 240, 270, 200, 260, 150][i], 9);
  ctx.beginPath(); ctx.moveTo(-40, 130); ctx.lineTo(-55, 200); ctx.lineTo(55, 200); ctx.lineTo(40, 130); ctx.stroke(); ctx.restore();
}
function feedPhone(cx, cy, s = 1, a = 1) {
  phone(cx, cy, 210, 400, { s, alpha: a, lw: 8, fill: '#1a1c22' }, (w, h) => { ctx.fillStyle = 'rgba(180,190,210,0.4)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-w / 2 + 40, -h / 2 + 50 + i * 62, 14, 0, 7); ctx.fill(); ctx.fillRect(-w / 2 + 66, -h / 2 + 42 + i * 62, 100, 10); } });
}
function scene2004(t) {
  darkBg(); stars(t, 0.6);
  const t0 = Tn('2004'), tH = Tn('heute'), tM = Tn('menschen'), tZ = Tn('zweieinhalb');
  const out = prog(t, tH - 0.25, tH + 0.15, 'io');
  ctx.save(); ctx.translate(-out * 760, 0);
  bigLine('2004', W / 2, 255, t, t0, { size: 150, align: 'center', burst: false });
  HD(t, [['ein', tM], ['Bildschirm:', tM + 0.12]], 405, { align: 'center', x: W / 2, size: 46 });
  const p = prog(t, t0 + 0.3, tZ + 0.3, 'io');
  ringProg(540, 1045, 345, p, '#fff', 13);
  monitor(540, 1030, 1);
  bigLine('2,5 MIN', W / 2, 1594, t, tZ, { size: 110, align: 'center', burst: true, burstR: 130 });
  ctx.restore();
  source('GLORIA MARK, UC IRVINE · DURCHSCHN. AUFMERKSAMKEIT AUF EINEM BILDSCHIRM');
  if (out > 0) { ctx.save(); ctx.translate((1 - out) * 760, 0); sceneNowInner(t); ctx.restore(); }
}
function sceneNowInner(t) {
  const tH = Tn('heute'), t47 = Tn('47');
  bigLine('HEUTE?', W / 2, 255, t, tH, { size: 150, align: 'center', burst: true, burstR: 160 });
  ringProg(540, 1045, 345, 0.29 * prog(t, tH + 0.1, t47 + 0.4, 'out'), RED, 13);
  feedPhone(540, 1045, 1);
  bigLine('47 SEK.', W / 2, 1594, t, t47, { size: 110, align: 'center', color: 'red', burstR: 140 });
}
function sceneNow(t) { darkBg(); stars(t, 0.6); ctx.save(); ctx.translate(-760 * prog(t, Tn('forscher') - 0.4, Tn('forscher'), 'in'), 0); sceneNowInner(t); ctx.restore(); source('GLORIA MARK, UC IRVINE · DURCHSCHN. AUFMERKSAMKEIT AUF EINEM BILDSCHIRM'); }
function doc(x, y, s, a) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.fillStyle = '#e9e9ec'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.roundRect(-34, -44, 68, 88, 6); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#6d6f78'; for (let i = 0; i < 5; i++) ctx.fillRect(-22, -28 + i * 13, i === 4 ? 26 : 44, 5); ctx.restore(); }
function scene71(t) {
  darkBg(); stars(t, 0.6);
  const t0 = Tn('forscher'), t71 = Tn('71'), tK = Tn('kurzvideos');
  for (let i = 0; i < 81; i++) { const c = i % 9, r = Math.floor(i / 9), ti = t0 + 0.1 + i * 0.016; const p = E.back(clamp((t - ti) / 0.22)); if (p <= 0) continue; doc(75 + c * 116 + 46, 610 + r * 108, 0.6 + 0.4 * p, Math.min(1, p)); }
  bigLine('71 STUDIEN', W / 2, 300, t, t71, { color: 'red', size: 150, align: 'center', burstR: 170 });
  HD(t, [['zu', tK], ['Kurzvideos', tK + 0.1]], 420, { align: 'center', x: W / 2, size: 46 });
  source('PSYCHOLOGICAL BULLETIN 2025 · META-ANALYSE · KORRELATION');
}
function sceneBars(t) {
  darkBg(); stars(t, 0.6);
  const tJ = Tn('je'), tS = Tn('süchtiger'), tD = Tn('desto'), tSc = Tn('schlechter'), tF = Tn('fokus');
  HD(t, [['je', tJ]], 285, { size: 50 });
  bigLine('SÜCHTIGER,', HX + 90, 395, t, tS, { color: 'red', size: 125 });
  HD(t, [['desto', tD], ['schlechter', tSc], ['der', tSc + 0.2]], 520, { size: 50 });
  bigLine('FOKUS.', HX + 90, 640, t, tF, { size: 125, burst: true });
  const base = 1400, hk = lerp(420, 520, prog(t, tS, tS + 0.6, 'out')) * prog(t, tJ, tJ + 0.5, 'out'), fk = lerp(480, 140, prog(t, tSc, tSc + 0.6, 'io')) * prog(t, tJ, tJ + 0.5, 'out');
  ctx.save(); ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 26; ctx.fillRect(214, base - hk, 198, hk);
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.fillRect(664, base - fk, 192, fk); ctx.restore();
  ctx.save(); ctx.fillStyle = '#fff'; ctx.font = '900 40px M'; ctx.textAlign = 'center'; ctx.fillText('↑', 313, base - hk - 30); if (t > tSc) ctx.fillText('↓', 760, base - fk - 30); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(140, base); ctx.lineTo(940, base); ctx.stroke(); ctx.font = '800 38px M'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('SÜCHTIG', 313, base + 55); ctx.fillText('FOKUS', 760, base + 55); ctx.restore();
  source('PSYCHOLOGICAL BULLETIN 2025 · META-ANALYSE · KORRELATION');
}
function sceneMovie(t) {
  crowd(t, { drift: -(t - Tn('und', 1)) * 18 });
  const tG = Tn('gruseligste'), tZ = Tn('zombiefilm'), tZs = Tn('zombies'), tN = Tn('nie');
  const swap = prog(t, tZs - 0.1, tZs + 0.15, 'io');
  fadeBlock(t, tZs - 0.15, () => {
    HD(t, [['das', Tn('das', 1)], ['Gruseligste', tG], ['an', Tn('an', 2)], ['jedem', Tn('jedem')]], 300, { size: 50 });
    bigLine('ZOMBIEFILM?', HX, 420, t, tZ, { size: 120, burst: true });
  }, 0.2);
  if (t > tZs - 0.1) {
    bigLine('ZOMBIES MERKEN ES', W / 2, 300, t, tZs, { size: 96, align: 'center' });
    // „NIE.“ fliegt riesig auf die Kamera zu (wie „KNOW.“)
    const tz = prog(t, tN + 0.45, Tn('also') + 0.1, 'in');
    ctx.save(); ctx.translate(W / 2, 430); ctx.scale(1 + tz * 3.5, 1 + tz * 3.5); ctx.translate(-W / 2, -430);
    bigLine('NIE.', W / 2, 430, t, tN, { color: 'red', size: 170, align: 'center', burstR: 170 });
    ctx.restore();
  }
}
// Herzschlag: zwei Schläge pro Periode, Rate steigt mit k (0..1)
function heartbeat(t, k) { const per = lerp(0.9, 0.42, k), ph = (t % per) / per; return Math.max(Math.exp(-(((ph) / 0.06) ** 2)), 0.6 * Math.exp(-(((ph - 0.22) / 0.06) ** 2))); }
function redEdges(a) { if (a <= 0) return; const g = ctx.createRadialGradient(W / 2, H_ / 2, H_ * 0.28, W / 2, H_ / 2, H_ * 0.72); g.addColorStop(0, 'rgba(255,0,30,0)'); g.addColorStop(1, `rgba(200,0,30,${Math.min(0.75, a)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_); }
function shakeAt(t, t0, amp = 22, d = 0.35) { const k = prog(t, t0, t0 + d); if (t < t0 || k >= 1) return [0, 0]; const f = (1 - k) * amp; return [Math.sin(t * 91) * f, Math.cos(t * 77) * f]; }
function timerPhone(t, a = 1, tT = 0) {
  const sec = Math.min(31, Math.max(28, Math.floor(t - 1.8))), red = sec >= 30;
  const fr = (t - 1.8) % 1, pop = 1 + 0.12 * Math.exp(-fr * 9) * (t > tT + 0.3 ? 1 : 0);
  const cx = 540, cy = 1072;
  ctx.save(); ctx.globalAlpha *= a;
  // Sekundenring um das Handy
  ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(cx, cy, 420, 0, 7); ctx.stroke();
  ctx.strokeStyle = red ? RED : '#fff'; ctx.shadowColor = red ? RED_GLOW : 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 24; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, 420, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fr); ctx.stroke(); ctx.restore();
  phone(cx, cy, 360, 675, { lw: 9, fill: '#0b0b0e' }, () => {
    ctx.font = '700 24px M'; ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.textAlign = 'center'; ctx.letterSpacing = '3px'; ctx.fillText('LÄUFT', 0, -55);
    ctx.letterSpacing = '0px'; ctx.save(); ctx.translate(0, 30); ctx.scale(pop, pop); ctx.font = '900 112px M'; ctx.fillStyle = red ? RED : '#fff'; ctx.shadowColor = red ? RED_GLOW : 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 22 + 30 * (pop - 1) * 8; ctx.textBaseline = 'middle'; ctx.fillText('0:' + sec, 0, 0); ctx.restore();
  });
  // Finger unten: zittert, will wischen – tut es aber nicht
  const tr = clamp((t - tT) / 3) * 7, fx = Math.sin(t * 53) * tr, fy = Math.sin(t * 2.3) * 18 * clamp((t - tT) / 3);
  ctx.translate(fx, fy);
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.roundRect(510, 1385, 62, 360, 31); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#555'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(522, 1393, 38, 52, 14); ctx.stroke();
  ctx.restore();
}
function sceneTest(t) {
  darkBg(); stars(t, 0.6);
  const tT = Tn('test'), tDu = Tn('du', 4), t30 = Tn('30'), tO = Tn('ohne'), tEnd = Tn('wenn');
  const k = prog(t, tT, tEnd), hb = heartbeat(t, k);
  // Kamera schiebt sich langsam aufs Handy, pulsiert im Herzschlag
  const [sx, sy] = shakeAt(t, t30, 26), [sx2, sy2] = shakeAt(t, tT, 18, 0.25);
  const z = 1 + 0.16 * E.io(k) + 0.012 * hb;
  ctx.save(); ctx.translate(540 + sx + sx2, 1072 + sy + sy2); ctx.scale(z, z); ctx.translate(-540, -1072);
  if (t > tT - 0.1) timerPhone(t, prog(t, tT - 0.1, tT + 0.2), tT);
  ctx.restore();
  redEdges((0.12 + 0.45 * k) * hb + (t > t30 ? 0.18 : 0));
  if (t > t30 && t < t30 + 0.18) { ctx.fillStyle = `rgba(255,30,50,${0.35 * (1 - (t - t30) / 0.18)})`; ctx.fillRect(0, 0, W, H_); }
  ctx.save(); ctx.translate(sx, sy);
  fadeBlock(t, tDu - 0.1, () => bigLine('EIN TEST.', W / 2, 322, t, tT, { size: 210, align: 'center', from: 1.3 }), 0.2);
  HD(t, [['du', tDu], ['schaust', Tn('schaust')], ['seit', Tn('schaust') + 0.15]], 280, { size: 50 });
  bigLine('30+ SEKUNDEN', HX, 395, t, t30, { color: 'red', size: 120, burst: true });
  HD(t, [['ohne', tO], ['zu', Tn('zu', 4)], ['wischen.', Tn('wischen')]], 500, { size: 46 });
  ctx.restore();
}
function sceneEnd(t) {
  darkBg(); stars(t, 0.6);
  const tW = Tn('wenn'), tL = Tn('lang'), tA = Tn('angefühlt'), tG = Tn('gebissen', 2);
  const k = prog(t, tW, tG), hb = heartbeat(t, 0.6 + 0.4 * k);
  const [sx, sy] = shakeAt(t, tG, 40, 0.5), [lx, ly] = shakeAt(t, tL, 12, 0.3);
  // Kamera: erst langsamer Push, nach dem Biss schneller Zoom aufs Handgelenk
  const z = (1 + 0.12 * E.io(k) + 0.01 * hb) * (1 + 2.4 * prog(t, tG + 0.2, DUR, 'io'));
  ctx.save(); ctx.translate(540 + sx + lx, 1500 + sy + ly); ctx.scale(z, z); ctx.translate(-540, -1500);
  // Zombies schlurfen von beiden Seiten heran und kreisen die Figur ein
  const close = E.out(prog(t, tW, tG + 0.1));
  [[-260, 0, -1], [-120, 1, -1], [-380, 2, -1], [1340, 5, 1], [1200, 6, 1], [1460, 7, 1]].forEach(([x0, i, side]) => {
    const target = side < 0 ? 250 + i * 55 : 700 + (i - 5) * 55;
    shambler(lerp(x0, target, close), t, i, { screen: true, alpha: 0.4 + 0.5 * close, col: '#8d8d93' });
  });
  const g = ctx.createRadialGradient(470, 1430, 10, 470, 1430, 300); g.addColorStop(0, `rgba(255,255,255,${0.2 - 0.12 * close})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1100, W, 600);
  ground(1575);
  const bitten = prog(t, tG, tG + 0.4);
  const P = { ...POSE.stand, aRs: 86, aRe: 4, aLs: 70, aLe: 10, lean: 2 + 22 * bitten, head: 8 + 20 * bitten };
  const col = bitten > 0 ? `rgb(${Math.round(lerp(255, 160, bitten))},${Math.round(lerp(255, 160, bitten))},${Math.round(lerp(255, 166, bitten))})` : '#fff';
  const r = figure(470, 1575, P, { s: 0.85, col, glow: 28 * (1 - 0.6 * bitten) });
  ctx.save(); ctx.translate(r.hand[0] + 12, r.hand[1] - 10); ctx.rotate(-0.3); ctx.fillStyle = '#9fc4ff'; ctx.shadowColor = '#9fc4ff'; ctx.shadowBlur = 24 + 20 * hb; ctx.fillRect(-14, -26, 30, 52); ctx.restore();
  // Bissring am Handgelenk, pulsiert
  if (t > tG) { ctx.save(); const p = prog(t, tG, tG + 0.3, 'out'), pu = 1 + 0.12 * hb; ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 18 + 20 * hb; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r.hand[0] - 20, r.hand[1], 75 * p * pu, 0, 7); ctx.stroke();
    ctx.fillStyle = RED; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; ctx.beginPath(); ctx.arc(r.hand[0] - 20 + Math.cos(a) * 22, r.hand[1] + Math.sin(a) * 12, 4 * p, 0, 7); ctx.fill(); } ctx.restore(); }
  ctx.restore();
  redEdges(0.25 * hb + 0.35 * k + 0.3 * bitten);
  // Biss: roter Blitz + Farbversatz
  if (t > tG && t < tG + 0.25) { const f = 1 - (t - tG) / 0.25; ctx.fillStyle = `rgba(255,20,40,${0.5 * f})`; ctx.fillRect(0, 0, W, H_);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.5 * f; ctx.drawImage(cv, 14 * f, 0); ctx.restore(); }
  ctx.save(); ctx.translate(sx * 0.6, sy * 0.6);
  HD(t, [['wenn', tW], ['sich', Tn('sich')], ['das', Tn('das', 3)]], 280, { size: 50 });
  bigLine('LANG…', W / 2, 390, t, tL, { size: 130 + 30 * prog(t, tL, tG), align: 'center', burst: true });
  HD(t, [['angefühlt', tA], ['hat,', Tn('hat', 3)], ['wurdest', Tn('wurdest')], ['du', Tn('du', 5)], ['schon', Tn('schon', 3)]], 500, { size: 46 });
  bigLine('GEBISSEN.', W / 2, 625, t, tG, { color: 'red', size: 140 + 18 * hb * (t > tG + 0.3 ? 1 : 0), align: 'center', burstR: 170 });
  ctx.restore();
}

/* ======================= Zeitleiste ======================= */
const SCENES = [
  { a: 0, f: introA }, { a: Tn('dein'), f: introB }, { a: Tn('du'), f: introC }, { a: Tn('du', 2), f: introD },
  { a: Tn('aber', 2), f: textBlock }, { a: Tn('oxford'), f: sceneOxford }, { a: Tn('2004'), f: scene2004 },
  { a: Tn('heute') + 0.15, f: sceneNow }, { a: Tn('forscher'), f: scene71 }, { a: Tn('je'), f: sceneBars },
  { a: Tn('und', 1), f: sceneMovie }, { a: Tn('also') + 0.15, f: sceneTest }, { a: Tn('wenn'), f: sceneEnd },
];
const HARD = new Set([0, 1, 2, 3, 4, 5, 7, 11, 12]); // harte Schnitte (Intro, Textblock, Test); sonst weiche Blende
function render(t) {
  ctx.save(); ctx.clearRect(0, 0, W, H_);
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].a) i = k;
  const S = SCENES[i], lt = t - S.a, TD = 0.35;
  if (i > 0 && !HARD.has(i) && lt < TD && i - 1 !== 6) {
    const p = lt / TD; SCENES[i - 1].f(t); ctx.save(); ctx.globalAlpha = p; ctx.filter = `blur(${(1 - p) * 10}px)`; S.f(t); ctx.restore();
  } else S.f(t);
  if (i <= 3) { caption(t); noise(t, 0.05); }
  ctx.fillStyle = `rgba(0,0,0,${prog(t, DUR - 0.8, DUR - 0.05, 'io')})`; ctx.fillRect(0, 0, W, H_);
  ctx.restore();
}
