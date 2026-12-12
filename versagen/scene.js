/* =========================================================
   „Was ist, wenn wir versagen?“ – Szenen (nutzt engine.js, words.js, helpers.js)
   Gleicher Stil wie „Wer wird gewinnen?“: Sternenhimmel, Montserrat,
   Kopfzeile Buchstabe für Buchstabe, große Zeile zoomt ein, Rot mit Glow.
   ========================================================= */
// n-tes Vorkommen eines Wortes (Präfix) → Zeitpunkt im Video
function Tn(prefix, n = 1) { let k = 0; for (const w of WORDS) if (nrm(w[0]) === prefix && ++k === n) return VO + w[1]; throw new Error('Wort fehlt: ' + prefix + ' #' + n); }
function idxOf(prefix, n = 1) { let k = 0; for (let i = 0; i < WORDS.length; i++) if (nrm(WORDS[i][0]) === prefix && ++k === n) return i; throw new Error('Wort fehlt: ' + prefix); }
// Kopfzeile ab einem Wort: aufeinanderfolgende Wörter der Stimme, kleingeschrieben
function seq(str, prefix, n = 1, red = []) {
  const i0 = idxOf(prefix, n);
  return str.split(' ').map((s, k) => [s, VO + WORDS[i0 + k][1], red.includes(s) ? 'red' : undefined]);
}
function strike(x, y, w, t, t0, d = 0.35) {
  const p = E.io(prog(t, t0, t0 + d)); if (p <= 0) return;
  ctx.save(); ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 18; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2 + w * p, y); ctx.stroke(); ctx.restore();
}
function lineW(str, size) { ctx.save(); ctx.font = `900 ${size}px M`; const w = Math.min(ctx.measureText(str).width, W - 140); ctx.restore(); return w; }

/* ---------- Requisiten ---------- */
function room(cx, cy, w, h, o = {}) {
  ctx.save(); propStyle(o.alpha ?? 1); ctx.lineWidth = 7;
  ctx.beginPath(); ctx.rect(cx - w / 2, cy - h / 2, w, h); ctx.stroke();
  // Fenster (Tag/Nacht)
  const wx = cx + w * 0.18, wy = cy - h * 0.22, ww = w * 0.26, wh = h * 0.26;
  if (o.sky !== undefined) { const d = o.sky; ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = `rgba(${lerp(10, 120, d)},${lerp(14, 170, d)},${lerp(40, 230, d)},0.85)`; ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = d > 0.5 ? '#ffe27a' : '#e8ecff'; ctx.beginPath(); ctx.arc(wx + ww * (0.25 + 0.5 * ((o.skyPh ?? 0) % 1)), wy + wh * 0.35, wh * 0.14, 0, 6.283); ctx.fill(); ctx.restore(); }
  ctx.lineWidth = 6; ctx.strokeRect(wx, wy, ww, wh); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
  ctx.restore();
}
function bed(x, y, a = 1) {
  ctx.save(); propStyle(a); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(x - 230, y - 70, 460, 50, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 230, y - 20); ctx.lineTo(x - 230, y); ctx.moveTo(x + 230, y - 20); ctx.lineTo(x + 230, y); ctx.moveTo(x - 230, y - 70); ctx.lineTo(x - 230, y - 160); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x - 210, y - 112, 90, 40, 14); ctx.stroke();
  ctx.restore();
}
function desk(x, y, a = 1, screenRed = 0) {
  ctx.save(); propStyle(a); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 220, y - 190); ctx.lineTo(x + 220, y - 190); ctx.moveTo(x - 200, y - 190); ctx.lineTo(x - 200, y); ctx.moveTo(x + 200, y - 190); ctx.lineTo(x + 200, y); ctx.stroke();
  ctx.fillStyle = `rgba(${lerp(40, 160, screenRed)},${lerp(60, 20, screenRed)},${lerp(90, 40, screenRed)},0.9)`;
  ctx.beginPath(); ctx.roundRect(x - 20, y - 400, 230, 160, 10); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 95, y - 240); ctx.lineTo(x + 95, y - 190); ctx.moveTo(x + 50, y - 192); ctx.lineTo(x + 140, y - 192); ctx.stroke();
  ctx.restore();
}
function clock(x, y, r, t, speed) {
  ctx.save(); propStyle(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke(); }
  const m = t * speed, h = m / 12;
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(h * 6.283) * r * 0.5, y - Math.cos(h * 6.283) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(m * 6.283) * r * 0.75, y - Math.cos(m * 6.283) * r * 0.75); ctx.stroke();
  ctx.restore();
}
function calendar(x, y, label, flip, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a;
  ctx.fillStyle = '#f4f4f4'; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.roundRect(-150, -150, 300, 300, 18); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-150, -150, 300, 80, [18, 18, 0, 0]); ctx.fill();
  ctx.fillStyle = '#111'; ctx.font = '900 120px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 40);
  if (flip > 0 && flip < 1) { // Blatt klappt nach oben weg
    ctx.save(); ctx.translate(0, -70); ctx.scale(1, Math.cos(flip * Math.PI)); ctx.fillStyle = flip < 0.5 ? '#f4f4f4' : '#cfcfcf';
    ctx.beginPath(); ctx.rect(-150, 0, 300, 220); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function speech(x, y, str, t, t0, t1) { const a = inOut(t, t0, t1, 0.2); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; pill(x, y, str, 1, E.back(clamp((t - t0) / 0.3)), { size: 34 }); ctx.restore(); }

/* =========================================================
   Szenen
   ========================================================= */
const EDGE = 640; // Abgrund-Kante
// 0 · „Was ist, wenn wir versagen?“ – Figur am Abgrund
function s0(t) {
  bg(t); spotlight(470, 0.8);
  // Boden bis zur Kante, dahinter Abgrund mit rotem Glimmen
  groundLine(GROUND, 0, EDGE, 1);
  ctx.save(); const g = ctx.createRadialGradient(860, H, 40, 860, H, 520); g.addColorStop(0, 'rgba(255,30,60,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(EDGE, GROUND, W - EDGE, H - GROUND); ctx.restore();
  ctx.save(); propStyle(); ctx.beginPath(); ctx.moveTo(EDGE, GROUND); ctx.lineTo(EDGE, GROUND + 260); ctx.stroke(); ctx.restore();
  // Figur zittert leicht, schaut nach unten
  const sway = Math.sin(t * 13) * 2.5;
  figure(470 + sway, GROUND, { ...POSE.stand, lean: 10, head: 28, aLs: -16, aRs: 18 }, { s: 1.25 });
  const tv = Tn('versagen');
  header(seq('was ist, wenn wir', 'was'), 540, HY, t, { align: 'center', size: 56 });
  bigLine('VERSAGEN?', 540, BY + 30, t, tv - 0.05, { color: 'red', align: 'center', size: 170 });
}
// 1 · „Schau dir mal an, wo wir gerade sind.“ – Zoom heraus: Figur im kleinen Zimmer
function s1(t) {
  bg(t);
  const t0 = Tn('schau'), z = E.io(prog(t, t0 - 0.2, t0 + 1.2)), sc = lerp(2.2, 1, z);
  ctx.save(); ctx.translate(540, 1240); ctx.scale(sc, sc); ctx.translate(-540, -1240);
  room(540, 1240, 760, 720, { sky: 0.15 });
  groundLine(1600, 160, 920, 0.9);
  figure(420, 1600, { ...POSE.slump, head: 30 }, { s: 1.0 });
  ctx.restore();
  header(seq('schau dir mal an,', 'schau'), HX, HY, t);
  bigLine('WO WIR GERADE SIND.', HX, BY, t, Tn('wo') - 0.05);
}
// 2 · „Kein Geld auf dem Konto.“
function s2(t) {
  bg(t);
  const t0 = Tn('kein'), tk = Tn('konto');
  bigLine('KEIN GELD', 540, 330, t, t0 - 0.05, { align: 'center', size: 120 });
  bigLine('AUF DEM KONTO.', 540, 460, t, Tn('auf') - 0.05, { align: 'center', size: 90, color: 'red', burst: false });
  const k = E.out(prog(t, t0, tk + 0.3)), lt = t - t0;
  phone(540, 1080, 380, 680, { s: lerp(0.85, 1, E.out(clamp(lt / 0.4))), alpha: prog(t, t0 - 0.1, t0 + 0.25) }, (w, h) => {
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '800 30px M'; ctx.fillText('KONTOSTAND', 0, -170);
    const v = lerp(48.9, 0, k);
    ctx.font = '900 84px M'; ctx.fillStyle = k > 0.98 ? RED : '#fff'; ctx.shadowColor = k > 0.98 ? RED_GLOW : 'rgba(255,255,255,0.4)'; ctx.shadowBlur = 18;
    ctx.fillText(v.toFixed(2).replace('.', ',') + ' €', 0, -80); ctx.shadowBlur = 0;
    // Abbuchungen
    ['Miete', 'Abo', 'Essen', 'Abo'].forEach((s, i) => { const a = prog(t, t0 + 0.15 + i * 0.18, t0 + 0.35 + i * 0.18); if (a <= 0) return;
      ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.roundRect(-150, 0 + i * 70, 300, 56, 12); ctx.fill();
      ctx.font = '700 28px M'; ctx.textAlign = 'left'; ctx.fillStyle = '#ddd'; ctx.fillText(s, -130, 38 + i * 70); ctx.textAlign = 'right'; ctx.fillStyle = RED; ctx.fillText('−' + [12, 9.99, 14, 12.9][i].toFixed(2).replace('.', ',') + ' €', 130, 38 + i * 70); ctx.textAlign = 'center'; ctx.globalAlpha = 1; });
  });
}
// 3 · „Dasselbe Zimmer.“ – Tage rasen, Figur liegt im Bett
function s3(t) {
  bg(t);
  const t0 = Tn('dasselbe'), lt = Math.max(0, t - t0);
  const days = Math.floor(1 + Math.pow(lt / 1.3, 1.6) * 600);
  room(540, 1240, 860, 720, { sky: (Math.sin(lt * 9) + 1) / 2, skyPh: lt * 1.4 });
  groundLine(1600, 110, 970, 0.9);
  bed(420, 1600);
  // liegende Figur auf dem Bett
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 22;
  const yb = 1600 - 92, br = Math.sin(t * 2.2) * 3;
  ctx.beginPath(); ctx.arc(270, yb - 24, 30, 0, 6.283); ctx.fill();
  ctx.lineWidth = 32; ctx.beginPath(); ctx.moveTo(305, yb - 8 - br); ctx.lineTo(470, yb - 8); ctx.stroke();
  ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(470, yb - 8); ctx.lineTo(560, yb - 30); ctx.lineTo(640, yb - 8); ctx.stroke();
  ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(330, yb - 14); ctx.lineTo(300, yb - 70); ctx.lineTo(255, yb - 92); ctx.stroke();
  ctx.fillStyle = '#9fc4ff'; ctx.shadowColor = 'rgba(160,200,255,0.9)'; ctx.beginPath(); ctx.roundRect(214, yb - 150, 64, 44, 8); ctx.fill();
  ctx.restore();
  bigLine('DASSELBE ZIMMER.', 540, 330, t, t0 - 0.05, { align: 'center', size: 110 });
  ctx.save(); ctx.globalAlpha = prog(t, t0, t0 + 0.3); ctx.font = '900 64px M'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 14;
  ctx.fillText('TAG ' + Math.min(days, 1095), 540, 760); ctx.restore();
}
// 4 · „Derselbe Job, den wir hassen.“
function s4(t) {
  bg(t);
  const t0 = Tn('derselbe'), th = Tn('hassen');
  groundLine(GROUND, 0, W, 0.9);
  desk(620, GROUND, 1, prog(t, th, th + 0.3));
  // Bürostuhl + Figur zusammengesunken
  ctx.save(); propStyle(); ctx.beginPath(); ctx.moveTo(300, GROUND - 100); ctx.lineTo(420, GROUND - 100); ctx.moveTo(360, GROUND - 100); ctx.lineTo(360, GROUND); ctx.moveTo(300, GROUND - 100); ctx.lineTo(290, GROUND - 260); ctx.stroke(); ctx.restore();
  figure(370, GROUND, { lean: lerp(10, 26, prog(t, th, th + 0.5)), head: lerp(10, 34, prog(t, th, th + 0.5)), aLs: 80, aLe: -10, aRs: 86, aRe: -4, lLh: 88, lLk: -88, lRh: 84, lRk: -86 }, { s: 1.05 });
  clock(820, 820, 90, t - t0, 1.6);
  ctx.save(); ctx.font = '800 34px M'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.textAlign = 'center'; ctx.fillText('9:00 – 17:00', 820, 960); ctx.restore();
  bigLine('DERSELBE JOB,', 540, 330, t, t0 - 0.05, { align: 'center', size: 110 });
  bigLine('DEN WIR HASSEN.', 540, 460, t, Tn('den') - 0.05, { color: 'red', align: 'center', size: 96 });
}
// 5 · „Dieselben Ausreden … jeden Montag.“
function s5(t) {
  bg(t);
  const t0 = Tn('dieselben'), tm = Tn('montag');
  groundLine(GROUND, 0, W, 0.9); couch(560); sitter(590);
  // Kalender blättert immer wieder auf „MO“
  const lt = Math.max(0, t - (tm - 0.1)), flip = (lt / 0.42) % 1;
  calendar(540, 880, 'MO', t > tm - 0.1 ? flip : 0, prog(t, t0, t0 + 0.3));
  speech(250, 620, '„Ab Montag!“', t, t0 + 0.2, 99); speech(820, 660, '„Nächste Woche.“', t, t0 + 0.55, 99); speech(300, 1160, '„Morgen dann.“', t, t0 + 0.9, 99);
  bigLine('DIESELBEN AUSREDEN …', 540, 330, t, t0 - 0.05, { align: 'center', size: 96 });
  bigLine('JEDEN MONTAG.', 540, 450, t, Tn('jeden') - 0.05, { align: 'center', size: 96, color: 'red' });
}
// 6 · „Wir haben Angst zu versagen … dabei versagen wir schon. Jeden Tag. Nur leise.“
function s6(t) {
  redBg(prog(t, Tn('dabei'), Tn('dabei') + 0.5) * 0.7); stars(t, 0.6);
  const t0 = Tn('wir', 4), td = Tn('dabei'), tj = Tn('jeden', 2), tl = Tn('nur');
  // Fortschrittsbalken „DEIN LEBEN“: Tage laufen, Balken bleibt bei 0 %
  const bx = 140, by = 1080, bw = 800, bh = 70;
  ctx.save(); ctx.globalAlpha = prog(t, t0, t0 + 0.3);
  ctx.font = '900 46px M'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('DEIN LEBEN', bx, by - 40);
  ctx.textAlign = 'right'; ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 16; ctx.fillText('0 %', bx + bw, by - 40); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, bh / 2); ctx.stroke();
  const wob = 14 + 6 * Math.sin(t * 7); ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.beginPath(); ctx.roundRect(bx + 8, by + 8, wob, bh - 16, (bh - 16) / 2); ctx.fill();
  // Tageszähler darunter
  const days = Math.floor(1 + Math.max(0, t - t0) * 140);
  ctx.shadowBlur = 0; ctx.font = '800 40px M'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillText(`Tag ${days} · Tag ${days + 1} · Tag ${days + 2} …`, 540, by + 160);
  ctx.restore();
  // flache Linie (Herzmonitor ohne Ausschlag)
  ctx.save(); ctx.globalAlpha = prog(t, t0, t0 + 0.3); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 4; ctx.shadowColor = '#fff'; ctx.shadowBlur = 8;
  const sx = ((t * 500) % 1100) - 10; ctx.beginPath(); ctx.moveTo(-10, 1420); ctx.lineTo(sx, 1420); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx, 1420, 9, 0, 6.283); ctx.fill(); ctx.restore();
  fadeBlock(t, td - 0.2, () => { header(seq('wir haben Angst zu versagen …', 'wir', 4), HX, HY, t); });
  if (t >= td - 0.1) { header(seq('dabei', 'dabei'), HX, HY, t); bigLine('VERSAGEN WIR SCHON.', HX, BY, t, Tn('versagen', 3) - 0.05, { color: 'red' }); }
  bigLine('JEDEN TAG.', 540, 640, t, tj - 0.05, { align: 'center', size: 96 });
  bigLine('NUR LEISE.', 540, 760, t, tl - 0.05, { align: 'center', size: 70, from: 1.3, edge: false });
}
// 7 · Vergleich: ein paar Monate vs. ein ganzes Leben
function s7(t) {
  bg(t);
  const t0 = Tn('wenn', 2), tm = Tn('monate'), t2 = Tn('wenn', 3), tL = Tn('leben');
  const bar = (y, label, val, max, col, tin, tgrow, a = 1) => {
    const pa = prog(t, tin, tin + 0.3); if (pa <= 0) return;
    ctx.save(); ctx.globalAlpha = pa * a;
    ctx.font = '900 40px M'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText(label, 120, y - 30);
    const w = 840 * (val / max) * E.out(prog(t, tgrow, tgrow + 0.7));
    ctx.fillStyle = col; ctx.shadowColor = col === RED ? RED_GLOW : 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 22; ctx.beginPath(); ctx.roundRect(120, y, Math.max(24, w), 90, 14); ctx.fill();
    ctx.restore();
  };
  bar(1000, 'VERSUCHEN & SCHEITERN', 1, 18, '#fff', t0, tm - 0.2);
  bar(1280, 'NIE VERSUCHEN', 18, 18, RED, t2, tL - 0.2);
  ctx.save(); ctx.font = '800 36px M'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.globalAlpha = prog(t, tm, tm + 0.3); ctx.fillText('ein paar Monate', 190, 1060);
  ctx.globalAlpha = prog(t, tL, tL + 0.3); ctx.fillStyle = '#fff'; ctx.fillText('ein ganzes Leben', 140, 1430); ctx.restore();
  fadeBlock(t, t2 - 0.2, () => { header(seq('wenn du es versuchst und scheiterst, kostet dich das', 'wenn', 2), HX, HY, t); bigLine('EIN PAAR MONATE.', HX, BY, t, Tn('ein', 1) - 0.05); });
  if (t >= t2 - 0.1) { header(seq('wenn du es nie versuchst, kostet dich das', 'wenn', 3), HX, HY, t); bigLine('DEIN GANZES LEBEN.', HX, BY, t, Tn('dein', 1) - 0.05, { color: 'red' }); }
}
// 8 · „Die Frage ist also nicht … Was ist, wenn es klappt?“ – Tür öffnet sich
function s8(t) {
  bg(t);
  const t0 = Tn('die', 1), tw = Tn('was', 2), t2 = Tn('die', 2), tk = Tn('klappt');
  // Tür im dunklen Raum, öffnet sich bei „klappt“
  const open = E.io(prog(t, tk - 0.2, tk + 0.8)), dx = 690, dy = GROUND, dw = 230, dh = 420;
  if (open > 0) { ctx.save(); ctx.globalAlpha = open; const g = ctx.createLinearGradient(dx, 0, 0, 0); g.addColorStop(0, 'rgba(255,240,200,0.45)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(dx - dw / 2, dy - dh); ctx.lineTo(dx + dw / 2, dy - dh); ctx.lineTo(dx + dw / 2, dy); ctx.lineTo(0, dy + 200); ctx.lineTo(0, dy - dh - 200); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,245,220,${0.9 * open})`; ctx.fillRect(dx - dw / 2, dy - dh, dw, dh); ctx.restore(); }
  ctx.save(); propStyle(); ctx.lineWidth = 7; ctx.strokeRect(dx - dw / 2, dy - dh, dw, dh);
  ctx.fillStyle = '#0b0b0d'; ctx.beginPath(); const fw = dw * (1 - open * 0.85); ctx.rect(dx - dw / 2, dy - dh, fw, dh); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(dx - dw / 2 + fw - 26, dy - dh / 2, 8, 0, 6.283); ctx.stroke(); ctx.restore();
  groundLine(GROUND, 0, W, 0.9);
  figure(330, GROUND, lerpObj({ ...POSE.slump, head: 30 }, { ...POSE.stand, head: -6 }, open), { s: 1.1 });
  // Texte
  header(seq('die Frage ist also nicht:', 'die', 1), 540, HY, t, { align: 'center' });
  const s1 = 'WAS, WENN WIR VERSAGEN?', s2 = 'WAS, WENN ES KLAPPT?';
  fadeBlock(t, t2 - 0.15, () => {
    bigLine(s1, 540, BY, t, tw - 0.05, { align: 'center', size: 84 });
    strike(540, BY + 4, lineW(s1, 84), t, Tn('versagen', 4) + 0.35);
  }, 0.3);
  if (t >= t2 - 0.1) {
    ctx.save(); ctx.globalAlpha = prog(t, t2 - 0.1, t2 + 0.2); ctx.fillStyle = '#000'; ctx.fillRect(0, HY - 50, W, 100); ctx.restore();
    header(seq('die Frage ist:', 'die', 2), 540, HY, t, { align: 'center' });
    bigLine(s2, 540, BY, t, Tn('was', 3) - 0.05, { align: 'center', size: 90, color: tk <= t ? 'red' : undefined, burst: false });
    if (t >= tk) burst(540, BY, t - tk - 0.05, 220);
  }
}
// 9 · „Fang heute an!“ – Figur geht ins Licht
function s9(t) {
  bg(t);
  const t0 = Tn('fang'), walk = prog(t, t0 + 0.1, t0 + 2.6);
  const dx = 690, dw = 230, dh = 420;
  ctx.save(); const g = ctx.createRadialGradient(dx, GROUND - dh / 2, 20, dx, GROUND - dh / 2, 700); g.addColorStop(0, 'rgba(255,240,210,0.5)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.fillStyle = 'rgba(255,245,220,0.95)'; ctx.shadowColor = 'rgba(255,240,200,0.9)'; ctx.shadowBlur = 60; ctx.fillRect(dx - dw / 2, GROUND - dh, dw, dh); ctx.restore();
  ctx.save(); propStyle(); ctx.lineWidth = 7; ctx.strokeRect(dx - dw / 2, GROUND - dh, dw, dh); ctx.restore();
  groundLine(GROUND, 0, W, 0.9);
  const x = lerp(330, dx, E.io(walk)), sc = lerp(1.1, 0.75, E.in(walk));
  figure(x, GROUND, walkPose(t * 8), { s: sc, alpha: 1 - prog(walk, 0.85, 1), col: '#fff' });
  bigLine('FANG HEUTE AN!', 540, 520, t, t0 - 0.05, { align: 'center', size: 130, color: 'red', burstR: 220 });
}

/* =========================================================
   Zeitleiste + weiche Blur-Übergänge
   ========================================================= */
const SCENES = [
  { a: 0, b: Tn('schau') - 0.25, f: s0 },
  { a: Tn('schau') - 0.25, b: Tn('kein') - 0.15, f: s1 },
  { a: Tn('kein') - 0.15, b: Tn('dasselbe') - 0.15, f: s2 },
  { a: Tn('dasselbe') - 0.15, b: Tn('derselbe') - 0.15, f: s3 },
  { a: Tn('derselbe') - 0.15, b: Tn('dieselben') - 0.15, f: s4 },
  { a: Tn('dieselben') - 0.15, b: Tn('wir', 4) - 0.2, f: s5 },
  { a: Tn('wir', 4) - 0.2, b: Tn('wenn', 2) - 0.2, f: s6 },
  { a: Tn('wenn', 2) - 0.2, b: Tn('die', 1) - 0.2, f: s7 },
  { a: Tn('die', 1) - 0.2, b: Tn('fang') - 0.15, f: s8 },
  { a: Tn('fang') - 0.15, b: DUR, f: s9 },
];
const TD = 0.38;
const bufA = document.createElement('canvas'), bufB = document.createElement('canvas');
bufA.width = bufB.width = W; bufA.height = bufB.height = H;
function render(t) {
  const main = cv.getContext('2d');
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = 'none'; main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
  let idx = SCENES.findIndex(s => t >= s.a && t < s.b); if (idx < 0) idx = SCENES.length - 1;
  for (let i = 1; i < SCENES.length; i++) {
    const b = SCENES[i].a;
    if (t >= b - TD / 2 && t < b + TD / 2) {
      const out = SCENES[i - 1], inn = SCENES[i], p = E.io((t - (b - TD / 2)) / TD);
      drawTo(bufA, () => out.f(Math.min(t, out.b - 0.001)));
      drawTo(bufB, () => inn.f(Math.max(t, inn.a)));
      main.fillStyle = '#000'; main.fillRect(0, 0, W, H);
      main.save(); main.globalAlpha = 1 - p; main.filter = `blur(${p * 22}px)`; main.translate(W / 2, H / 2); main.scale(1 + p * 0.04, 1 + p * 0.04); main.drawImage(bufA, -W / 2, -H / 2); main.restore();
      main.save(); main.globalAlpha = p; main.filter = `blur(${(1 - p) * 22}px)`; main.translate(W / 2, H / 2); main.scale(1.04 - p * 0.04, 1.04 - p * 0.04); main.drawImage(bufB, -W / 2, -H / 2); main.restore();
      finish(main, t); return;
    }
  }
  drawTo(null, () => SCENES[idx].f(t));
  finish(main, t);
}
function drawTo(buf, fn) {
  const target = buf ? buf.getContext('2d') : cv.getContext('2d');
  target.setTransform(1, 0, 0, 1, 0, 0); target.globalAlpha = 1; target.filter = 'none'; target.shadowBlur = 0; target.globalCompositeOperation = 'source-over';
  const prev = ctx; ctx = target; try { fn(); vignette(0.5); } finally { ctx = prev; }
}
function finish(main, t) {
  const fo = prog(t, DUR - 1.0, DUR - 0.1, 'io');
  if (fo > 0) { main.save(); main.globalAlpha = fo; main.fillStyle = '#000'; main.fillRect(0, 0, W, H); main.restore(); }
}
