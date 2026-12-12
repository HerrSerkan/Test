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
  if (t >= Tn('aber')) return;
  let cur = null; for (const w of WORDS) { if (w[1] <= t + 0.02) cur = w; else break; }
  if (!cur) return;
  const word = cur[0].replace(/[.,?!]/g, ''), red = ['gebissen', 'verrotten', 'blinzeln', 'nirgendwo'].includes(nrm(word));
  const p = E.out(clamp((t - cur[1]) / 0.12));
  ctx.save(); ctx.font = '800 92px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.translate(W / 2, 1295); ctx.scale(0.9 + 0.1 * p, 0.9 + 0.1 * p); ctx.globalAlpha = p;
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 18; ctx.fillStyle = red ? '#ff3d5c' : '#fff'; ctx.fillText(word, 0, 0); ctx.restore();
}
// A: Unterarm, eine Hand packt zu, Bisswunde
function introA(t) {
  ctx.fillStyle = '#0d1113'; ctx.fillRect(0, 0, W, H_);
  const zoom = 1 + t * 0.05; ctx.save(); ctx.translate(W / 2, 900); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -900);
  bokeh(t, [[540, 170, 150, 'rgba(255,190,120,0.85)'], [430, 330, 260, 'rgba(160,110,60,0.35)'], [700, 420, 220, 'rgba(110,80,50,0.3)'], [180, 520, 160, 'rgba(60,70,70,0.35)'], [900, 600, 200, 'rgba(60,70,70,0.3)']]);
  // unscharfe Silhouetten im Hintergrund
  ctx.save(); ctx.filter = 'blur(16px)'; ctx.fillStyle = 'rgba(10,12,14,0.9)'; for (const x of [250, 820]) { ctx.beginPath(); ctx.ellipse(x, 640, 140, 260, 0, 0, 7); ctx.fill(); } ctx.restore();
  // Arm
  const sk = ctx.createLinearGradient(0, 860, 0, 1080); sk.addColorStop(0, '#d9b49a'); sk.addColorStop(0.5, '#b88d72'); sk.addColorStop(1, '#5a3d30');
  ctx.save(); ctx.fillStyle = sk; ctx.beginPath(); ctx.moveTo(-50, 1080); ctx.bezierCurveTo(300, 1040, 560, 980, 760, 920); ctx.lineTo(880, 900); ctx.bezierCurveTo(960, 890, 1000, 930, 960, 960); ctx.lineTo(800, 1010); ctx.bezierCurveTo(560, 1090, 300, 1160, -50, 1200); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.25; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 1100); ctx.bezierCurveTo(300, 1060, 560, 1000, 860, 925); ctx.stroke(); ctx.restore();
  // greifende Hand von oben (dunkler Ärmel)
  ctx.save(); ctx.fillStyle = '#1a2a30'; ctx.beginPath(); ctx.moveTo(380, 600); ctx.bezierCurveTo(430, 760, 470, 880, 520, 960); ctx.lineTo(660, 940); ctx.bezierCurveTo(620, 820, 600, 700, 560, 600); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7d5a48'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(500 + i * 42, 1000 + i * 6, 20, 52, -0.2, 0, 7); ctx.fill(); } ctx.restore();
  // Biss
  const b = prog(t, Tn('gebissen'), Tn('gebissen') + 0.15, 'out');
  if (b > 0) { ctx.save(); ctx.fillStyle = '#8b0d18'; ctx.shadowColor = '#ff2040'; ctx.shadowBlur = 16 * b;
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.09); ctx.beginPath(); ctx.ellipse(300 + Math.cos(a) * 70, 1070 - Math.sin(a) * 30, 9 * b, 6 * b, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(300 + Math.cos(a) * 70, 1110 + Math.sin(a) * 26, 9 * b, 6 * b, 0, 0, 7); ctx.fill(); }
    ctx.restore(); }
  ctx.restore();
  grade('rgba(15,50,60,0.2)');
  if (b > 0 && b < 1) { ctx.fillStyle = `rgba(255,40,60,${0.25 * (1 - b)})`; ctx.fillRect(0, 0, W, H_); }
}
// B: Kopf von der Seite, Adern breiten sich aus
function introB(t) {
  const t0 = Tn('dein'), lt = t - t0;
  ctx.fillStyle = '#0b1012'; ctx.fillRect(0, 0, W, H_);
  bokeh(t, [[640, 960, 260, 'rgba(255,150,70,0.75)'], [700, 900, 120, 'rgba(255,220,170,0.6)']]);
  ctx.save(); ctx.translate(W / 2, 960); ctx.scale(1 + lt * 0.06, 1 + lt * 0.06); ctx.translate(-W / 2, -960);
  // Schulter / Arm im Vordergrund
  const sk = ctx.createLinearGradient(0, 700, 0, 1500); sk.addColorStop(0, '#8b6a58'); sk.addColorStop(1, '#2b1f1a');
  ctx.fillStyle = sk; ctx.beginPath(); ctx.moveTo(0, 1500); ctx.bezierCurveTo(200, 1250, 420, 1150, 700, 1180); ctx.bezierCurveTo(900, 1200, 1080, 1300, 1080, 1500); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
  // Kopf gesenkt, Haare
  ctx.fillStyle = '#1b1411'; ctx.beginPath(); ctx.ellipse(430, 760, 230, 280, -0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3328'; ctx.beginPath(); ctx.ellipse(500, 880, 160, 200, -0.4, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,170,110,0.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(430, 760, 232, 282, -0.5, -0.9, 0.5); ctx.stroke();
  // Adern
  const v = prog(t, Tn('beginnt'), Tn('du') - 0.1, 'out'), r = rng(5);
  ctx.save(); ctx.strokeStyle = 'rgba(80,200,120,0.85)'; ctx.shadowColor = 'rgba(60,255,120,0.7)'; ctx.shadowBlur = 12; ctx.lineWidth = 4;
  for (let k = 0; k < 7; k++) { let x = 420 + k * 70, y = 1260 + r() * 60; ctx.beginPath(); ctx.moveTo(x, y); const n = Math.floor(14 * v); for (let i = 0; i < n; i++) { x += (r() - 0.5) * 50; y -= 18 + r() * 14; ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.restore();
  ctx.restore();
  grade('rgba(15,50,60,0.18)');
  if (t > Tn('verrotten')) { ctx.fillStyle = `rgba(30,80,40,${0.18 * prog(t, Tn('verrotten'), Tn('verrotten') + 0.4)})`; ctx.fillRect(0, 0, W, H_); }
}
// C: Auge in Nahaufnahme, blinzelt nicht mehr
function introC(t) {
  const t0 = Tn('du'), lt = t - t0;
  const sk = ctx.createRadialGradient(540, 900, 100, 540, 900, 1100); sk.addColorStop(0, '#a88a74'); sk.addColorStop(1, '#2c2119'); ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H_);
  ctx.save(); ctx.translate(540, 900); const z = 1 + lt * 0.08; ctx.scale(z, z);
  // Augenform
  ctx.save(); ctx.beginPath(); ctx.moveTo(-420, 0); ctx.bezierCurveTo(-200, -230, 220, -240, 430, -10); ctx.bezierCurveTo(220, 190, -200, 200, -420, 0); ctx.closePath();
  ctx.fillStyle = '#d8cfc6'; ctx.fill(); ctx.clip();
  const veins = prog(t, Tn('blinzeln'), Tn('blinzeln') + 0.6); const r = rng(8);
  ctx.strokeStyle = `rgba(180,20,30,${0.7 * veins})`; ctx.lineWidth = 3; for (let k = 0; k < 14; k++) { let x = (r() > 0.5 ? 1 : -1) * (300 + r() * 120), y = (r() - 0.5) * 120; ctx.beginPath(); ctx.moveTo(x, y); for (let i = 0; i < 6; i++) { x -= Math.sign(x) * (20 + r() * 25); y += (r() - 0.5) * 30; ctx.lineTo(x, y); } ctx.stroke(); }
  const ir = ctx.createRadialGradient(0, -10, 20, 0, -10, 165); ir.addColorStop(0, '#2b3b40'); ir.addColorStop(0.6, lerp(0, 1, veins) > 0.5 ? '#6f7c80' : '#4f6a70'); ir.addColorStop(1, '#1a2224');
  ctx.fillStyle = ir; ctx.beginPath(); ctx.arc(0, -10, 165, 0, 7); ctx.fill();
  ctx.fillStyle = '#050505'; ctx.beginPath(); ctx.arc(0, -10, 62 + 20 * veins, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(48, -60, 22, 15, -0.4, 0, 7); ctx.fill();
  // Oberlid-Schatten
  const sh = ctx.createLinearGradient(0, -230, 0, 0); sh.addColorStop(0, 'rgba(40,25,20,0.85)'); sh.addColorStop(1, 'rgba(40,25,20,0)'); ctx.fillStyle = sh; ctx.fillRect(-450, -240, 900, 240);
  ctx.restore();
  // Wimpern
  ctx.strokeStyle = '#140d0a'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i <= 24; i++) { const u = i / 24, x = lerp(-380, 400, u), y = -Math.sin(u * Math.PI) * 205 + 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - 40, x + 24, y - 70); ctx.stroke(); }
  ctx.restore();
  grade('rgba(10,30,35,0.15)');
}
// D: Gestalt läuft im Flur auf die Kamera zu – kommt aber nicht näher
function zombieMan(cx, base, s, t) {
  const bob = Math.sin(t * 6) * 10, sway = Math.sin(t * 3) * 0.05;
  ctx.save(); ctx.translate(cx, base); ctx.scale(s, s); ctx.rotate(sway);
  // Beine
  ctx.fillStyle = '#1c2f36'; ctx.beginPath(); ctx.roundRect(-90, -420 + bob, 80, 420, 30); ctx.fill(); ctx.beginPath(); ctx.roundRect(10, -420 - bob, 80, 420, 30); ctx.fill();
  // Oberkörper gestreift
  ctx.save(); ctx.beginPath(); ctx.roundRect(-150, -860 + bob, 300, 460, 60); ctx.clip(); ctx.fillStyle = '#2f5b66'; ctx.fillRect(-160, -870, 320, 480);
  ctx.fillStyle = '#244852'; for (let i = 0; i < 12; i++) ctx.fillRect(-160, -860 + i * 40 + bob, 320, 16); ctx.restore();
  // Arme nach vorn (verkürzt)
  ctx.fillStyle = '#9b7563'; ctx.beginPath(); ctx.ellipse(-190, -660 + bob, 60, 150, 0.35, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(190, -640 + bob, 60, 150, -0.35, 0, 7); ctx.fill();
  ctx.fillStyle = '#b88d72'; ctx.beginPath(); ctx.ellipse(-230, -540 + bob, 70, 55, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(230, -520 + bob, 70, 55, 0, 0, 7); ctx.fill();
  // Kopf
  ctx.fillStyle = '#8a6553'; ctx.beginPath(); ctx.ellipse(0, -950 + bob, 85, 105, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#17110e'; ctx.beginPath(); ctx.ellipse(0, -1000 + bob, 92, 70, 0, Math.PI, 0); ctx.fill();
  ctx.restore();
}
function introD(t) {
  const t0 = Tn('du', 2), lt = t - t0;
  ctx.fillStyle = '#0c1416'; ctx.fillRect(0, 0, W, H_);
  // Flur in Perspektive
  const vx = 540, vy = 820;
  ctx.fillStyle = '#132226'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(vx + 160, vy - 220); ctx.lineTo(vx - 160, vy - 220); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a2a2c'; ctx.beginPath(); ctx.moveTo(0, H_); ctx.lineTo(W, H_); ctx.lineTo(vx + 160, vy + 120); ctx.lineTo(vx - 160, vy + 120); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0f1b1e'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(vx - 160, vy - 220); ctx.lineTo(vx - 160, vy + 120); ctx.lineTo(0, H_); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(vx + 160, vy - 220); ctx.lineTo(vx + 160, vy + 120); ctx.lineTo(W, H_); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,60,0.35)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(vx + i * 26, vy + 120); ctx.lineTo(vx + i * 200, H_); ctx.stroke(); }
  for (const f of [0.25, 0.5, 0.75]) { const y = vy + 120 + (H_ - vy - 120) * f * f, x0 = lerp(vx - 160, 0, f * f), x1 = lerp(vx + 160, W, f * f); ctx.strokeStyle = 'rgba(160,190,190,0.12)'; ctx.strokeRect(x0, y - 400 * f, 0, 0); ctx.fillStyle = 'rgba(255,200,140,0.08)'; ctx.fillRect(x0, lerp(vy - 220, 0, f * f), 18, 300); }
  bokeh(t, [[vx, vy - 200, 180, 'rgba(255,210,150,0.45)'], [vx + 120, vy + 40, 90, 'rgba(255,180,120,0.35)']]);
  // Gestalt: läuft auf der Stelle; bei „nirgendwo“ Nahaufnahme der Hand
  const close = prog(t, Tn('nirgendwo') - 0.1, Tn('nirgendwo') + 0.2, 'io');
  const s = lerp(0.95 + lt * 0.04, 2.6, close), base = lerp(1780, 2900, close), cx = lerp(540, 380, close);
  ctx.save(); ctx.filter = close > 0 ? `blur(${close * 2}px)` : 'none'; zombieMan(cx, base, s, t); ctx.restore();
  grade('rgba(10,45,55,0.25)');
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
      const key = nrm(w), t0 = Tn(key, { du: 3, ein: 2 }[key] || 1);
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
function timerPhone(t, a = 1) {
  const sec = Math.min(31, Math.max(28, Math.floor(t - 1.8))), red = sec >= 30;
  const cx = 540, cy = 1072;
  ctx.save(); ctx.globalAlpha *= a;
  phone(cx, cy, 360, 675, { lw: 9, fill: '#0b0b0e' }, () => {
    ctx.font = '700 24px M'; ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.textAlign = 'center'; ctx.letterSpacing = '3px'; ctx.fillText('LÄUFT', 0, -55);
    ctx.letterSpacing = '0px'; ctx.font = '900 112px M'; ctx.fillStyle = red ? RED : '#fff'; ctx.shadowColor = red ? RED_GLOW : 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 22; ctx.textBaseline = 'middle'; ctx.fillText('0:' + sec, 0, 30);
  });
  // Finger unten, der nicht wischt
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.roundRect(510, 1385, 62, 360, 31); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#555'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(522, 1393, 38, 52, 14); ctx.stroke();
  ctx.restore();
}
function sceneTest(t) {
  darkBg(); stars(t, 0.6);
  const tT = Tn('test'), tDu = Tn('du', 4), t30 = Tn('30'), tO = Tn('ohne');
  // „EIN TEST.“ riesig, verschwindet wenn „du schaust“ kommt
  fadeBlock(t, tDu - 0.1, () => bigLine('EIN TEST.', W / 2, 322, t, tT, { size: 210, align: 'center', from: 1.3 }), 0.2);
  if (t > tT - 0.1) timerPhone(t, prog(t, tT - 0.1, tT + 0.2));
  HD(t, [['du', tDu], ['schaust', Tn('schaust')], ['seit', Tn('schaust') + 0.15]], 280, { size: 50 });
  bigLine('30+ SEKUNDEN', HX, 395, t, t30, { color: 'red', size: 120 });
  HD(t, [['ohne', tO], ['zu', Tn('zu', 4)], ['wischen.', Tn('wischen')]], 500, { size: 46 });
}
function sceneEnd(t) {
  darkBg(); stars(t, 0.6);
  const tW = Tn('wenn'), tL = Tn('lang'), tA = Tn('angefühlt'), tG = Tn('gebissen', 2);
  const z = 1 + 2.4 * prog(t, tG + 0.25, DUR, 'io');
  ctx.save(); ctx.translate(540, 1500); ctx.scale(z, z); ctx.translate(-540, -1500);
  ground(1575);
  const P = { ...POSE.stand, aRs: 86, aRe: 4, aLs: 70, aLe: 10, lean: 2, head: 8 };
  const r = figure(470, 1575, P, { s: 0.85, col: '#fff', glow: 28 });
  ctx.save(); ctx.translate(r.hand[0] + 12, r.hand[1] - 10); ctx.rotate(-0.3); ctx.fillStyle = '#9fc4ff'; ctx.shadowColor = '#9fc4ff'; ctx.shadowBlur = 24; ctx.fillRect(-14, -26, 30, 52); ctx.restore();
  // Bissring am Handgelenk
  if (t > tG) { ctx.save(); const p = prog(t, tG, tG + 0.3, 'out'); ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 18; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(r.hand[0] - 20, r.hand[1], 75 * p, 0, 7); ctx.stroke();
    ctx.fillStyle = RED; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; ctx.beginPath(); ctx.arc(r.hand[0] - 20 + Math.cos(a) * 22, r.hand[1] + Math.sin(a) * 12, 4 * p, 0, 7); ctx.fill(); } ctx.restore(); }
  ctx.restore();
  HD(t, [['wenn', tW], ['sich', Tn('sich')], ['das', Tn('das', 3)]], 280, { size: 50 });
  bigLine('LANG…', W / 2, 390, t, tL, { size: 130, align: 'center', burst: true });
  HD(t, [['angefühlt', tA], ['hat,', Tn('hat', 3)], ['wurdest', Tn('wurdest')], ['du', Tn('du', 5)], ['schon', Tn('schon', 3)]], 500, { size: 46 });
  bigLine('GEBISSEN.', W / 2, 625, t, tG, { color: 'red', size: 140, align: 'center', burstR: 170 });
}

/* ======================= Zeitleiste ======================= */
const SCENES = [
  { a: 0, f: introA }, { a: Tn('dein'), f: introB }, { a: Tn('du'), f: introC }, { a: Tn('du', 2), f: introD },
  { a: Tn('aber'), f: textBlock }, { a: Tn('oxford'), f: sceneOxford }, { a: Tn('2004'), f: scene2004 },
  { a: Tn('heute') + 0.15, f: sceneNow }, { a: Tn('forscher'), f: scene71 }, { a: Tn('je'), f: sceneBars },
  { a: Tn('und', 1), f: sceneMovie }, { a: Tn('also') + 0.15, f: sceneTest }, { a: Tn('wenn'), f: sceneEnd },
];
const HARD = new Set([0, 1, 2, 3, 4, 5, 7, 11]); // harte Schnitte (Intro, Textblock, Test); sonst weiche Blende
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
