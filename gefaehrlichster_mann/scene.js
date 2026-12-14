// „Der gefährlichste Mann“ – Szenen. Zeiten kommen aus words.js (WORDS, SENT).
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
const WT = (i, k = 0) => WORDS[SI[i] + k][1];
const GOLD = '#f3c437', GOLD_GLOW = 'rgba(243,196,55,0.85)', GREY = '#8e929c';
const TIE = '#ff2a40';
const H_ = H;
function fadeBlock(t, t1, fn, d = 0.25) { const k = prog(t, t1, t1 + d, 'io'); if (k >= 1) return; ctx.save(); ctx.globalAlpha *= 1 - k; if (k > 0) ctx.filter = `blur(${k * 12}px)`; fn(); ctx.restore(); }

/* ---------------- Grundbausteine ---------------- */
const COPY = document.createElement('canvas'); COPY.width = W; COPY.height = H; const cc = COPY.getContext('2d');
function sky(top = '#262b39', bot = '#11131a') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
// Boden spiegelt alles darüber (nasser Asphalt)
function floor(gy, a = 0.24) {
  gy = Math.round(gy); if (gy >= H) return;
  cc.clearRect(0, 0, W, H); cc.drawImage(cv, 0, 0);
  const h = Math.min(gy, H - gy);
  ctx.save(); ctx.globalAlpha = a; ctx.setTransform(1, 0, 0, -1, 0, 2 * gy); ctx.filter = 'blur(2px)';
  ctx.drawImage(COPY, 0, gy - h, W, h, 0, gy - h, W, h); ctx.restore();
  const g = ctx.createLinearGradient(0, gy, 0, H); g.addColorStop(0, 'rgba(6,7,10,0.35)'); g.addColorStop(0.5, 'rgba(4,4,6,0.8)'); g.addColorStop(1, 'rgba(2,2,3,0.98)');
  ctx.fillStyle = g; ctx.fillRect(0, gy, W, H - gy);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); ctx.restore();
}
function grain(t, a = 0.04) { const r = rng(Math.floor(t * 30) + 3); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 500; i++) { ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H, 2, 2); } ctx.restore(); }
function vig(a = 0.7) { const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.45, H * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

function hero(x, y, p, o = {}) { return figure(x, y, p, { s: o.s || 0.75, glow: o.glow ?? 34, tie: TIE, f: o.f || 1, alpha: o.alpha, sy: o.sy }); }
function grey(x, y, p, o = {}) { return figure(x, y, p, { s: o.s || 0.75, col: o.col || GREY, glow: 0, f: o.f || 1, alpha: o.alpha ?? 1 }); }
function runPose(ph) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return { lean: 14, head: -4, aLs: -55 * s, aLe: 70, aRs: 55 * s, aRe: 70, lLh: 42 * s + 6, lLk: -Math.max(0, -c) * 85 - 12, lRh: -42 * s + 6, lRk: -Math.max(0, c) * 85 - 12 };
}
const WALK = ph => walkPose(ph);

// Texte
function head(str, x, y, t, t0, o = {}) {
  if (t < t0) return; const p = prog(t, t0, t0 + 0.3, 'out');
  text(str, x, y, { size: o.size || 76, w: 900, color: o.color || '#fff', glow: o.glow || (o.color === GOLD ? GOLD_GLOW : 'rgba(255,255,255,0.45)'), glowSize: o.gs || 26, alpha: (o.alpha ?? 1) * clamp(p * 1.6), scale: lerp(o.from || 1.25, 1, p), blur: (1 - p) * 10, ls: o.ls });
}
function wpill(x, y, str, a, o = {}) {
  if (a <= 0) return; const size = o.size || 26; ctx.save(); ctx.translate(x, y); const s = lerp(0.85, 1, E.back(clamp(a))); ctx.scale(s, s); ctx.globalAlpha *= clamp(a);
  ctx.font = `900 ${size}px M`; ctx.letterSpacing = '1px'; const w = ctx.measureText(str).width + size * 1.4, h = size * 1.75;
  ctx.fillStyle = o.bg || '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.55)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  if (o.ring) { ctx.shadowBlur = 0; ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, h / 2); ctx.stroke(); }
  ctx.shadowBlur = 0; ctx.fillStyle = o.fg || '#141414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 2); ctx.restore();
}
function small(str, x, y, a, o = {}) { if (a <= 0) return; text(str, x, y, { size: o.size || 17, w: 800, color: o.color || 'rgba(255,255,255,0.6)', ls: o.ls ?? 3, alpha: a }); }
// gestrichelte Box (Vorhaben) → gefüllt (erledigt)
function plan(x, y, str, a, fill = 0, o = {}) {
  if (a <= 0) return; const size = o.size || 34; ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.font = `900 ${size}px M`;
  const w = ctx.measureText(str).width + size * 1.3, h = size * 1.9;
  if (fill > 0) { ctx.save(); ctx.globalAlpha *= fill; const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, o.gold ? '#7d6a2a' : '#fff'); g.addColorStop(1, o.gold ? '#4e421a' : '#d9d9de'); ctx.fillStyle = g; ctx.shadowColor = o.gold ? GOLD_GLOW : 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 26; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); }
  ctx.setLineDash([9, 7]); ctx.strokeStyle = o.gold ? GOLD : '#fff'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 8; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.setLineDash([]);
  ctx.shadowBlur = 10; ctx.fillStyle = fill > 0.5 && !o.gold ? '#222' : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 3); ctx.restore();
}
// massiver Block (Gewohnheit), y = Oberkante
function slab(x, y, w, h, str, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1; const gold = o.gold;
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, gold ? '#ffd955' : '#ffffff'); g.addColorStop(1, gold ? '#d9a21e' : '#d5d6dc');
  ctx.fillStyle = g; ctx.shadowColor = gold ? GOLD_GLOW : 'rgba(255,255,255,0.55)'; ctx.shadowBlur = o.glow ?? 22; ctx.fillRect(x - w / 2, y, w, h);
  ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x - w / 2, y + h - 4, w, 4);
  let size = o.size || h * 0.42; ctx.font = `900 ${size}px M`; const tw = ctx.measureText(str).width; if (tw > w * 0.86) { size *= w * 0.86 / tw; ctx.font = `900 ${size}px M`; }
  ctx.fillStyle = '#17171a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + h / 2 + 2); ctx.restore();
}

/* ---------------- Stadt ---------------- */
const WIN = (() => { const r = rng(7), a = []; for (let i = 0; i < 30; i++) a.push({ x: r() * 2400 - 600, y: 230 + r() * 560, w: 34 + r() * 16, h: 40 + r() * 22, c: r() < 0.55 ? 'rgba(170,135,95,' : 'rgba(80,100,150,', a: 0.35 + r() * 0.5 }); return a; })();
function city(gy, off = 0, o = {}) {
  sky('#232836', '#12141b');
  // Fassaden
  ctx.save(); ctx.fillStyle = 'rgba(14,16,24,0.55)'; ctx.fillRect(0, 140, W, gy - 140);
  for (const w of WIN) { const x = ((w.x - off) % 2400 + 2400) % 2400 - 600; ctx.fillStyle = w.c + w.a + ')'; ctx.fillRect(x, w.y, w.w, w.h); }
  ctx.restore();
  // Schaufenster mit warmem Licht
  if (o.shops !== false) for (const [sx, col] of [[40, 'rgba(110,140,200,0.35)'], [760, 'rgba(230,160,90,0.45)']]) {
    const x = sx - off * 0.9; ctx.save(); const g = ctx.createLinearGradient(0, gy - 300, 0, gy); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0.1)'); ctx.fillStyle = g; ctx.fillRect(x, gy - 300, 280, 300);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 3; ctx.strokeRect(x, gy - 300, 280, 300); ctx.restore();
  }
  // Lichtkegel der Laternen
  for (const lx of o.lamps || [-30, 560]) lampCone(lx - off * 0.95, gy);
}
function lampCone(x, gy, a = 1, post = false) {
  ctx.save(); ctx.globalAlpha *= a; ctx.filter = 'blur(14px)'; const g = ctx.createLinearGradient(0, 80, 0, gy);
  g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(1, 'rgba(255,255,255,0.05)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x - 40, 80); ctx.lineTo(x + 40, 80); ctx.lineTo(x + 330, gy); ctx.lineTo(x - 330, gy); ctx.closePath(); ctx.fill(); ctx.filter = 'none';
  if (post) { ctx.strokeStyle = 'rgba(230,230,235,0.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 60, gy); ctx.lineTo(x - 60, 120); ctx.quadraticCurveTo(x - 60, 80, x - 10, 80); ctx.stroke(); }
  ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.ellipse(x, 80, 26, 8, 0, 0, 7); ctx.fill(); ctx.restore();
}
function phoneGlow(x, y, s = 1) { ctx.save(); ctx.fillStyle = '#bfe0ff'; ctx.shadowColor = 'rgba(120,190,255,1)'; ctx.shadowBlur = 40 * s; ctx.fillRect(x - 11 * s, y - 18 * s, 22 * s, 36 * s); ctx.restore(); }

/* ======================= 1  Straße: Der gefährlichste Mann ======================= */
function sStreet(t) {
  const t0 = 0, tz = WT(1, 3), gy = 1470;
  const z = kf(t, [[0, 1], [tz - 0.35, 1], [tz + 0.25, 2.05, 'io']]);
  ctx.save(); ctx.translate(500, 1180); ctx.scale(z, z); ctx.translate(-500, -1180);
  city(gy, t * 12);
  // Passanten
  const walkers = [[-80, 1, 0.9], [160, 1, 0.75], [300, -1, 0.85], [700, -1, 0.95], [880, 1, 0.8], [1050, -1, 0.7], [1250, -1, 0.9]];
  walkers.forEach(([x0, f, v], i) => { const x = x0 + f * t * 95 * v; grey(x, gy, WALK(t * 6.5 * v + i), { f, s: 0.7 + (i % 3) * 0.03, alpha: 0.85 }); });
  hero(500, gy, POSE.stand, { s: 0.78 });
  // Handy-Mann zieht im Zoom vorbei
  if (t > tz - 0.4) { const x = lerp(760, 560, prog(t, tz - 0.4, SENT[2], 'lin')); const r = grey(x, gy + 30, { ...WALK(t * 7), aRs: 40, aRe: 105, head: 26, lean: 14 }, { f: -1, s: 0.82, col: '#777b85' }); phoneGlow(r.hand[0] - 8, r.hand[1] - 22, 0.8); }
  ctx.restore();
  floor(lerp(gy, 1180 + (gy - 1180) * 2.05, (z - 1) / 1.05));
  // Titel
  ctx.save(); ctx.globalAlpha = 1 - prog(t, SENT[2] - 0.2, SENT[2]);
  head('DER GEFÄHRLICHSTE', W / 2, 225, t, WT(0, 1), { size: 86 });
  head('MANN DER WELT', W / 2, 335, t, WT(0, 2), { size: 112, color: TIE, glow: 'rgba(255,30,60,0.95)', gs: 34 });
  wpill(W / 2, 450, 'SELBSTKONTROLLE', prog(t, WT(1, 5) - 0.05, WT(1, 5) + 0.25), { size: 28 });
  ctx.restore();
}

/* ======================= 2  Schlafzimmer ======================= */
function bedroom(off, gy) {
  sky('#1d2130', '#101219');
  ctx.save(); ctx.translate(-off, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 10;
  ctx.strokeRect(120, 330, 1400, gy - 330);           // Zimmerwand
  // Fenster mit Skyline
  ctx.fillStyle = '#16203a'; ctx.fillRect(330, 470, 420, 260); ctx.save(); ctx.beginPath(); ctx.rect(330, 470, 420, 260); ctx.clip();
  const r = rng(11); for (let i = 0; i < 14; i++) { const bx = 330 + i * 32, bh = 60 + r() * 120; ctx.fillStyle = '#0b1020'; ctx.fillRect(bx, 730 - bh, 28, bh); ctx.fillStyle = 'rgba(160,190,255,0.5)'; for (let k = 0; k < 4; k++) ctx.fillRect(bx + 6 + (k % 2) * 10, 740 - bh + 12 + Math.floor(k / 2) * 18, 4, 5); }
  ctx.restore(); ctx.strokeRect(330, 470, 420, 260); ctx.beginPath(); ctx.moveTo(540, 470); ctx.lineTo(540, 730); ctx.stroke();
  // Nachttisch + Bett
  ctx.strokeRect(150, gy - 220, 130, 220); ctx.beginPath(); ctx.moveTo(150, gy - 150); ctx.lineTo(280, gy - 150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(320, gy); ctx.lineTo(320, gy - 260); ctx.moveTo(320, gy - 150); ctx.lineTo(820, gy - 150); ctx.lineTo(820, gy); ctx.moveTo(820, gy - 200); ctx.lineTo(820, gy - 150); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fillRect(330, gy - 185, 480, 35); ctx.beginPath(); ctx.ellipse(380, gy - 195, 48, 20, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function alarm(x, y, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.fillStyle = '#120b0d'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.roundRect(x - 62, y - 36, 124, 72, 10); ctx.fill(); ctx.stroke();
  const on = Math.sin(t * 18) > -0.2; ctx.fillStyle = on ? TIE : '#5a1018'; ctx.shadowColor = 'rgba(255,30,60,0.9)'; ctx.shadowBlur = on ? 18 : 0; ctx.font = '900 40px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('5:00', x, y + 2);
  if (on) { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.shadowBlur = 0; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 76, y - 30); ctx.lineTo(x + s * 92, y - 44); ctx.moveTo(x + s * 78, y - 12); ctx.lineTo(x + s * 98, y - 12); ctx.stroke(); } }
  ctx.restore();
}
function sBedroom(t) {
  const t0 = SENT[2], tUp = WT(2, 1), tG = WT(2, 3), gy = 1470;
  const off = kf(t, [[t0, 0], [tUp, 0], [tUp + 0.6, 300, 'io']]);
  ctx.save(); ctx.translate(540, gy); ctx.scale(1.3, 1.3); ctx.translate(-540, -gy);
  bedroom(off, gy);
  alarm(215 - off, gy - 270, t, 1);
  ctx.save(); ctx.translate(-off, 0);
  const up = prog(t, tUp - 0.1, tUp + 0.45, 'io');
  if (up < 0.5) { ctx.save(); ctx.translate(470, gy - 215); ctx.rotate(-Math.PI / 2); hero(0, 0, POSE.stand, { s: 0.62 }); ctx.restore(); }
  else hero(lerp(780, 900, E.out(prog(t, tUp + 0.1, tUp + 0.6))), gy, POSE.stand, { s: 0.78, alpha: clamp((up - 0.5) * 4) });
  ctx.restore();
  // Vorhaben: gestrichelt → gefüllt, fällt herunter
  const fill = prog(t, tG - 0.05, tG + 0.2), drop = prog(t, tG + 0.15, SENT[3], 'in');
  plan(lerp(700, 380, prog(t, tUp, tUp + 0.6, 'io')) , lerp(560, 600, drop) + drop * 200, '5:00 LAUFEN', 1 - drop * 0.6, fill, { size: 38 });
  ctx.restore();
  floor(gy);
}

/* ======================= 3  Sprung auf den Block ======================= */
function sJump(t) {
  const t0 = SENT[3], gy = 1470, tl = lerp(t0, SENT[4], 0.45);
  const z = kf(t, [[t0, 1.0], [SENT[4], 1.12, 'io']]);
  ctx.save(); ctx.translate(540, 1300); ctx.scale(z, z); ctx.translate(-540, -1300);
  sky('#1d2130', '#101219');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(930, 0); ctx.lineTo(930, gy); ctx.moveTo(60, gy); ctx.lineTo(60, gy - 260); ctx.stroke(); ctx.shadowBlur = 0;
  slab(540, gy - 150, 380, 150, '5:00 LAUFEN', { size: 52 });
  const j = prog(t, t0, tl), land = prog(t, tl, tl + 0.25);
  const x = lerp(190, 540, E.io(j)), y = j < 1 ? lerp(gy, gy - 150, E.out(j)) - Math.sin(j * Math.PI) * 300 : gy - 150;
  const p = j < 1 ? lerpObj(POSE.jump, { ...POSE.jump, lLh: 40, lLk: -80, lRh: 20, lRk: -60 }, j) : lerpObj(POSE.land, POSE.stand, E.out(land));
  hero(x, y, j < 0.05 ? POSE.land : p, { s: 0.8 });
  ctx.restore();
  floor(1300 + (gy - 1300) * z);
}

/* ======================= 4  Lauf: keine Laune, keine Ausreden, kein Morgen ======================= */
function sRun(t) {
  const t0 = SENT[4], gy = 1470, lt = t - t0;
  city(gy, lt * 520, { shops: false, lamps: [] });
  ctx.save(); ctx.fillStyle = 'rgba(8,9,14,0.35)'; ctx.fillRect(0, 0, W, gy); ctx.restore();
  // Block rutscht links raus
  if (lt < 0.6) slab(540 - lt * 900, gy - 150, 380, 150, '5:00 LAUFEN', { size: 52 });
  const hx = lerp(560, 430, prog(t, t0, t0 + 0.5, 'out'));
  // Wörter ziehen vorbei (Parallaxe)
  const RW = [[WT(4, 1), 'LAUNE'], [WT(4, 3), 'AUSREDEN'], [WT(4, 5), 'MORGEN']];
  RW.forEach(([tw, w], i) => {
    if (t < tw - 0.12) return; const u = t - (tw - 0.12), end = i < 2 ? RW[i + 1][0] - 0.12 : SENT[5];
    const a = clamp(u * 6) * (1 - prog(t, end - 0.05, end + 0.15)); if (a <= 0) return;
    text(w, 700 - u * 90, 1040, { size: 104, w: 900, color: 'rgba(210,213,220,0.95)', glow: 'rgba(255,255,255,0.3)', glowSize: 20, alpha: a, scale: lerp(1.15, 1, clamp(u * 5)), blur: (1 - clamp(u * 5)) * 8 });
  });
  const ph = lt * 13; hero(hx, gy - Math.abs(Math.sin(ph)) * 18, runPose(ph), { s: 0.8 });
  floor(gy);
}

/* ======================= 5  Studie: 1.000 Kinder ======================= */
const KIDS = (() => { const r = rng(5), a = []; for (let row = 0; row < 14; row++) for (let c = 0; c < 30; c++) a.push({ row, c, gold: r() < 0.34, mark: r(), ph: r() * 6 }); return a; })();
function kid(x, y, s, col, glow) { ctx.fillStyle = col; if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 10 * s; } ctx.beginPath(); ctx.arc(x, y - 21 * s, 5.5 * s, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 4.5 * s, y - 14 * s, 9 * s, 14 * s, 3 * s); ctx.fill(); if (glow) ctx.shadowBlur = 0; }
function sStudy(t) {
  const t0 = SENT[5], tAge = WT(5, 4), tSC = SENT[6], tG = SENT[7], tK = WT(8, 3), tIn = WT(8, 9), gy = 1430;
  sky('#23252b', '#121317');
  // Zurückblende: Laterne verschwindet
  lampCone(170, gy, 1 - prog(t, t0, t0 + 0.5), true);
  // Gitter: Kinder wachsen mit dem Alter, Zoom bei „klüger“
  const age = Math.round(lerp(5, 32, prog(t, tAge, tAge + 1.2, 'io')));
  const grow = prog(t, tAge, tAge + 1.2, 'io'), zoomOut = prog(t, tK - 0.2, tK + 0.4, 'io');
  const sc = lerp(1.25, 1.75, grow) * lerp(1, 0.78, zoomOut), cols = 30, rows = 14;
  const sx = lerp(30, 44, grow) * lerp(1, 0.78, zoomOut), sy = lerp(40, 58, grow) * lerp(1, 0.78, zoomOut);
  const visRows = Math.ceil(rows * prog(t, t0 + 0.05, t0 + 0.7, 'out'));
  const top = gy - rows * sy;
  const gold = prog(t, tSC + 0.25, tSC + 0.8);
  ctx.save();
  for (const k of KIDS) {
    if (k.row >= visRows) continue;
    const x = W / 2 + (k.c - (cols - 1) / 2) * sx, y = top + (k.row + 1) * sy;
    if (x < -20 || x > W + 20) continue;
    const g = k.gold && k.mark < gold * 1.01;
    kid(x, y, sc * 0.9, g ? GOLD : (t > tSC ? '#8b8d93' : '#f2f2f4'), g ? GOLD_GLOW : null);
    // Herzen / Haken / Warnzeichen
    if (t > tG && k.mark > 0.55) {
      const sel = t < WT(7, 2) ? 'h' : 'c'; const a = prog(t, (sel === 'h' ? tG : WT(7, 2)) + k.mark * 0.5, (sel === 'h' ? tG : WT(7, 2)) + k.mark * 0.5 + 0.2) * (1 - prog(t, tK - 0.3, tK));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${14 * sc}px M`; ctx.textAlign = 'center';
        if (sel === 'h' && k.gold) { ctx.fillStyle = '#ff4f6d'; ctx.fillText('♥', x + 10 * sc, y - 18 * sc); }
        else if (sel === 'c') { ctx.fillStyle = k.gold ? '#5fe28a' : '#ff4f6d'; ctx.fillText(k.gold ? '✓' : '!', x + 10 * sc, y - 18 * sc); }
        ctx.restore(); }
    }
  }
  ctx.restore();
  // Münzen bei „reicher“
  if (t > WT(7, 1) && t < WT(7, 2) + 0.3) { const r = rng(9); for (let i = 0; i < 22; i++) { const u = clamp((t - WT(7, 1) - r() * 0.3) / 0.8); if (u <= 0) continue; ctx.save(); ctx.globalAlpha = (1 - u); ctx.fillStyle = GOLD; ctx.shadowColor = GOLD_GLOW; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(80 + r() * 920, top + 40 + r() * 500 - u * 120, 9, 0, 7); ctx.fill(); ctx.restore(); } }
  floor(gy, 0.18);
  // Texte oben
  const ty = 190;
  fadeBlock(t, tAge - 0.05, () => { wpill(W / 2, ty, '1.000 KINDER', prog(t, WT(5, 2) - 0.1, WT(5, 2) + 0.2), { size: 34 }); small('DUNEDIN-STUDIE · NEUSEELAND', W / 2, ty + 60, prog(t, WT(5, 3), WT(5, 3) + 0.3)); }, 0.15);
  if (t >= tAge - 0.05) fadeBlock(t, tSC - 0.05, () => { head('ALTER ' + age, W / 2, ty, t, tAge, { size: 92 }); small('32 JAHRE LANG BEGLEITET', W / 2, ty + 70, prog(t, tAge + 0.1, tAge + 0.4)); }, 0.15);
  if (t >= tSC - 0.05) fadeBlock(t, tG - 0.05, () => wpill(W / 2, ty, 'MEISTE SELBSTKONTROLLE', prog(t, tSC + 0.1, tSC + 0.35), { size: 32 }), 0.15);
  const word = (i, s, tA, tB, col) => { if (t >= tA - 0.05 && t < tB + 0.3) fadeBlock(t, tB - 0.05, () => head(s, W / 2, ty, t, tA, { size: s.length > 14 ? 78 : 96, color: col }), 0.15); };
  word(0, 'GESÜNDER', tG, WT(7, 1), GOLD); word(1, 'REICHER', WT(7, 1), WT(7, 2), GOLD); word(2, 'WENIGER PROBLEME', WT(7, 2), SENT[8], GOLD);
  if (t > tG && t < SENT[8] + 0.2) small('MOFFITT ET AL. · PNAS 2011', W / 2, ty + 72, prog(t, tG, tG + 0.3) * (1 - prog(t, SENT[8] - 0.1, SENT[8] + 0.15)), { size: 16 });
  word(3, 'NICHT KLÜGER', SENT[8], tIn, '#e9eaee');
  if (t >= tIn - 0.05) head('IM GRIFF.', W / 2, ty, t, tIn, { size: 100, color: GOLD });
}

/* ======================= 6  Versprechen an alle ======================= */
const PROMS = [['AB MONTAG', 0], ['ICH RUF DICH AN', 1], ['NEUE DIÄT', 2], ['LETZTES MAL', 4], ['AB MORGEN', 5], ['KEIN SNOOZE', 6], ['EINES TAGES', 7]];
function sPromises(t) {
  const t0 = SENT[9], gy = 1400, lt = t - t0;
  sky('#25272d', '#121317');
  lampCone(250, gy, 1, true);
  const xs = [140, 260, 420, 560, 680, 800, 900, 1000];
  xs.forEach((x, i) => grey(x, gy, POSE.stand, { s: 0.62, alpha: 0.9, f: i % 2 ? -1 : 1 }));
  // Held geht durch die Menge
  const hx = lerp(80, 760, prog(t, t0, SENT[10] + 0.2, 'lin'));
  hero(hx, gy, WALK(lt * 7), { s: 0.64 });
  // Versprechen flackern auf und zerfallen
  PROMS.forEach(([s, i], n) => { const tA = t0 + 0.15 + n * 0.17, a = prog(t, tA, tA + 0.15) * (1 - prog(t, tA + 0.9, tA + 1.3)) * (0.75 + 0.25 * Math.sin(t * 30 + n));
    if (a <= 0) return; const x = xs[i], y = gy - 330 - (n % 2) * 34; ctx.save(); ctx.globalAlpha = a; ctx.font = '800 28px M'; const w = ctx.measureText(s).width + 22;
    ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(x - w / 2, y - 21, w, 42); ctx.setLineDash([]);
    ctx.fillStyle = '#eee'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + 1); ctx.restore(); });
  floor(gy);
}

/* ======================= 7  Ein Versprechen an sich selbst → Turm ======================= */
const STACK = ['5:00 LAUFEN', 'KEIN HANDY', 'LESEN', 'TRAINING', '5:00 LAUFEN', 'SPAREN', 'KEIN ZUCKER', 'ARBEIT', 'FOKUS', '22 UHR SCHLAFEN'];
function sPromise(t) {
  const t0 = SENT[10], tH = WT(10, 6), t11 = SENT[11], tB = SENT[12], gy0 = 1400;
  // Kamera: erst nah, dann Turm-Totale
  const n = Math.round(lerp(0, 1, prog(t, tH + 0.35, tH + 0.6)) + lerp(0, 1, prog(t, t11 + 0.3, t11 + 0.55)) + lerp(0, STACK.length - 2, prog(t, tB - 0.2, tB + 0.9, 'io')));
  const zoom = kf(t, [[t0, 1.55], [t11, 1.55], [tB - 0.2, 1.4], [tB + 1.0, 0.85, 'io']]);
  const bh = 92, top = gy0 - n * bh;
  const focusY = kf(t, [[t0, 1150], [t11, 1150 - 0], [tB - 0.2, top - 60], [tB + 1.0, 790, 'io']]);
  sky('#24262c', '#111216');
  ctx.save(); ctx.translate(540, 1150); ctx.scale(zoom, zoom); ctx.translate(-540, -focusY);
  // Zuschauer mit Handys
  const crowd = [70, 180, 290, 790, 900, 1010, -40, 1120];
  crowd.forEach((x, i) => { const up = t > tB; const r = grey(x, gy0, up ? { ...POSE.stand, aRs: 160, aRe: 10, aLs: i % 2 ? -150 : -6, aLe: 4 } : POSE.stand, { s: 0.7, f: x < 540 ? 1 : -1, col: '#80838c' }); if (up) phoneGlow(r.hand[0], r.hand[1] - 20, 0.9 * prog(t, tB, tB + 0.4)); });
  // Blöcke
  for (let i = 0; i < n; i++) { const a = i < STACK.length ? 1 : 0; const rise = i === n - 1 ? E.back(clamp(((t - [tH + 0.35, t11 + 0.3][i] || tB) - 0) / 0.3)) : 1;
    slab(540, gy0 - (i + 1) * bh + (1 - (isNaN(rise) ? 1 : rise)) * bh, 230, bh - 6, STACK[i], { gold: i === 0, size: 26, a }); }
  // Vorhaben schwebt über dem Kopf, bis es eingelöst wird
  const hy = gy0 - n * bh;
  if (n === 0) plan(540, hy - 330, '5:00 LAUFEN', prog(t, t0 + 0.1, t0 + 0.35), prog(t, tH - 0.1, tH + 0.2), { gold: true, size: 30 });
  hero(540, hy, POSE.stand, { s: 0.7 });
  ctx.restore();
  floor(1150 + (gy0 - focusY) * zoom, 0.2);
  // Schlussfrage
  if (t > tB - 0.05) { head('BIST DU DIESER MANN?', W / 2, 200, t, tB, { size: 80 }); wpill(W / 2, 300, 'ODER DER, DER ZUSCHAUT?', prog(t, WT(12, 4) - 0.05, WT(12, 4) + 0.25), { size: 30 }); }
}

/* ======================= Ablauf ======================= */
const SCENES = [
  { a: 0, f: sStreet }, { a: SENT[2], f: sBedroom }, { a: SENT[3], f: sJump }, { a: SENT[4], f: sRun },
  { a: SENT[5], f: sStudy }, { a: SENT[9], f: sPromises }, { a: SENT[10], f: sPromise },
];
const HARD = new Set([0, 1, 2, 3]);
const XF = document.createElement('canvas'); XF.width = W; XF.height = H; const xc = XF.getContext('2d');
function render(t) {
  ctx.save(); ctx.clearRect(0, 0, W, H);
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].a) i = k;
  const S = SCENES[i], lt = t - S.a, TD = 0.35;
  if (i > 0 && !HARD.has(i) && lt < TD) { SCENES[i - 1].f(t); const p = lt / TD; xc.clearRect(0, 0, W, H); xc.drawImage(cv, 0, 0); S.f(t); ctx.save(); ctx.globalAlpha = 1 - p; ctx.filter = `blur(${p * 10}px)`; ctx.drawImage(XF, 0, 0); ctx.restore(); }
  else S.f(t);
  vig(0.55); grain(t, 0.03);
  ctx.fillStyle = `rgba(0,0,0,${prog(t, DUR - 0.8, DUR - 0.05, 'io')})`; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
