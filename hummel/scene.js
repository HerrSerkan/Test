/* „Die Hummel“ – deutsche Nachbildung. Zeiten kommen aus words.js (WORDS, SENT). */
const H_ = 1920, GY = 1500;                       // Bodenlinie
const SI = SENT.map(s => WORDS.findIndex(w => w[1] === s));
const WT = (i, k = 0) => WORDS[SI[i] + k][1];       // Zeit des k-ten Wortes in Satz i
const WS = (i, k) => WORDS[SI[i] + k][0];
const APP_NAME = 'Deine App';                      // Platzhalter – App-Name/Logo kommt vom Nutzer
function hdr(t, i, a, b, y = 280, o = {}) { const ws = []; for (let k = a; k <= b; k++) ws.push([WS(i, k), WT(i, k)]); header(ws, o.x ?? HX, y, t, { size: o.size || 50, align: o.align }); }
function noise(t, a = 0.05) { const r = rng(Math.floor(t * 30) + 1); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 700; i++) { ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H_, 2, 2); } ctx.restore(); }
function bg(t) { darkBg(); stars(t, 0.7); }
function ground(a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(0, GY); ctx.lineTo(W, GY); ctx.stroke(); ctx.restore(); }
function vign(a) { const g = ctx.createRadialGradient(W / 2, H_ / 2, H_ * 0.25, W / 2, H_ / 2, H_ * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_); }

// Zwischenspeicher: teure, unveränderliche Ebenen (Fell, Haut) nur einmal zeichnen
const CACHE = {};
function cached(key, w, h, draw) {
  if (!CACHE[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; const old = ctx; ctx = c.getContext('2d'); try { draw(); } finally { ctx = old; } CACHE[key] = c; }
  return CACHE[key];
}
/* ======================= Figuren ======================= */
// rotes Stirnband am Kopf (Mittelpunkt h, Radius r, Neigung a)
function band(h, r, a = 0, s = 1) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(a); ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 14; ctx.beginPath(); ctx.roundRect(-r * 1.08, -r * 0.42, r * 2.16, r * 0.42, r * 0.12); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 1.0, -r * 0.3); ctx.lineTo(-r * 1.75, -r * 0.05 + Math.sin(performance ? 0 : 0) * 0); ctx.lineTo(-r * 1.6, -r * 0.42); ctx.closePath(); ctx.fill(); ctx.restore(); }
function stander(x, p = POSE.stand, o = {}) { const s = o.s || 1; const r = figure(x, GY, p, { s, col: o.col || '#fff', glow: o.glow ?? 26, f: o.f || 1, alpha: o.alpha }); if (o.band !== false) band(r.head, 30 * s, (o.f || 1) < 0 ? Math.PI : 0); return r; }
// Liegestütz-Figur, Blick nach rechts. x = Füße, d = 0 oben … 1 unten, 1.3 = flach am Boden
function pushup(x, d, o = {}) {
  const s = o.s || 1, col = o.col || '#fff', L = 300 * s, armH = lerp(128, 34, clamp(d)) * s - (d > 1 ? (d - 1) * 60 * s : 0);
  const ang = Math.asin(clamp(Math.max(armH, 14 * s) / L, 0, 1));
  const ft = [x, GY - 10 * s], shd = [x + Math.cos(ang) * L, GY - 10 * s - Math.sin(ang) * L], hip = [lerp(ft[0], shd[0], 0.45), lerp(ft[1], shd[1], 0.45)];
  const hand = [shd[0] + 10 * s, GY - 4 * s];
  // Ellbogen (Zwei-Knochen, Ellbogen zeigt nach hinten oben)
  const A = 70 * s, dx = hand[0] - shd[0], dy = hand[1] - shd[1], dist = Math.min(Math.hypot(dx, dy), A * 2 - 0.01);
  const base = Math.atan2(dy, dx), off = Math.acos(dist / (2 * A)), el = [shd[0] + Math.cos(base + off) * A, shd[1] + Math.sin(base + off) * A];
  const hd = [shd[0] + Math.cos(ang) * 46 * s - 0 * s, shd[1] - Math.sin(ang) * 46 * s - 24 * s];
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = o.glow ?? 24;
  ctx.lineWidth = 22 * s; ctx.beginPath(); ctx.moveTo(ft[0], ft[1]); ctx.lineTo(hip[0], hip[1]); ctx.stroke();
  ctx.lineWidth = 32 * s; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(shd[0], shd[1]); ctx.stroke();
  ctx.lineWidth = 18 * s; ctx.beginPath(); ctx.moveTo(shd[0], shd[1]); ctx.lineTo(el[0], el[1]); ctx.lineTo(hand[0], hand[1]); ctx.stroke();
  ctx.beginPath(); ctx.arc(hd[0], hd[1], 30 * s, 0, 7); ctx.fill(); ctx.restore();
  if (o.band !== false) band(hd, 30 * s, -ang * 0.6);
  return { head: hd, shd };
}
// Liegestütz-Takt: liefert Tiefe d und Anzahl fertiger Wiederholungen
function reps(t, t0, per = 0.62) { const u = Math.max(0, t - t0) / per; const ph = u % 1; return { d: 0.5 - 0.5 * Math.cos(ph * Math.PI * 2), n: Math.floor(u + 0.5) }; }

/* ======================= Hummel (Intro) ======================= */
const FUR = (() => { const r = rng(42), a = []; for (let i = 0; i < 7000; i++) { const th = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.95; a.push([Math.cos(th) * rr, Math.sin(th) * rr, 0.6 + r() * 0.7, (r() - 0.5) * 0.7, r()]); } a.sort((p, q) => Math.hypot(p[0], p[1]) - Math.hypot(q[0], q[1])); return a; })();
function furCol(u, v, k) {
  u += (k - 0.5) * 0.14;
  // u: -1 Hinterleib … +1 vorn; Bänder wie im Original (weißes Ende, schwarz, gelb, schwarz, gelb)
  let c = u < -0.42 ? [238, 236, 230] : u < -0.12 ? [28, 24, 22] : u < 0.18 ? [236, 188, 46] : u < 0.48 ? [30, 26, 24] : [228, 180, 40];
  const sh = 1 - 0.38 * clamp((v + 0.2) / 1.2) + 0.18 * clamp(-v) + (k - 0.5) * 0.16;
  return `rgb(${c.map(x => Math.round(clamp(x * sh, 0, 255))).join(',')})`;
}
function beeLeg(x0, y0, x1, y1, x2, y2, s, pollen) {
  ctx.strokeStyle = '#141212'; ctx.lineCap = 'round'; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 + 8 * s, y2 + 10 * s); ctx.stroke();
  if (pollen) { const g = ctx.createRadialGradient(x1 + 3 * s, y1 + 12 * s, 2, x1, y1 + 14 * s, 18 * s); g.addColorStop(0, '#ffc98a'); g.addColorStop(1, '#d9772f'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x1, y1 + 16 * s, 11 * s, 18 * s, 0.2, 0, 7); ctx.fill(); }
}
// realistische, flauschige Hummel (Blick nach rechts)
function bee(cx, cy, s, t, o = {}) {
  const RX = 170 * s, RY = 118 * s;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot || 0);
  // Flügel hinten
  const flap = o.flap ?? Math.sin(t * 95);
  if (o.wings !== false) { ctx.save(); ctx.translate(20 * s, -80 * s); ctx.rotate(-0.9 + flap * 0.5); ctx.fillStyle = 'rgba(210,225,240,0.32)'; ctx.strokeStyle = 'rgba(80,90,110,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -90 * s, 42 * s, 105 * s, 0.2, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  // Beine (hinten, unter dem Körper)
  const g = o.legs ?? 1; // 1 hängend, 0 greifend
  beeLeg(-60 * s, 70 * s, -80 * s, lerp(150, 120, 1 - g) * s, -70 * s, lerp(250, 150, 1 - g) * s, s, true);
  beeLeg(10 * s, 80 * s, 0, lerp(160, 130, 1 - g) * s, 18 * s, lerp(240, 160, 1 - g) * s, s, false);
  beeLeg(80 * s, 70 * s, 100 * s, lerp(150, 120, 1 - g) * s, 130 * s, lerp(230, 160, 1 - g) * s, s, false);
  // Stachel
  if (o.sting) { ctx.fillStyle = '#1a1716'; ctx.beginPath(); ctx.moveTo(-RX * 0.86, 30 * s); ctx.lineTo(-RX * 0.86 - 10 * s, 60 * s + o.sting * 60 * s); ctx.lineTo(-RX * 0.86 + 10 * s, 36 * s); ctx.closePath(); ctx.fill(); }
  // Körper: Grund + Fell (zwischengespeichert)
  const cw = Math.ceil(RX * 2.8), ch = Math.ceil(RY * 2.9);
  const img = cached('fur' + s.toFixed(3), cw, ch, () => { ctx.translate(cw / 2, ch / 2);
  const base = ctx.createRadialGradient(-20 * s, -40 * s, 10, 0, 0, RX * 1.1); base.addColorStop(0, '#5a4a20'); base.addColorStop(1, '#141210'); ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(0, 0, RX * 0.92, RY * 0.92, 0, 0, 7); ctx.fill();
  ctx.lineCap = 'round'; ctx.lineWidth = 1.7 * Math.max(0.8, s);
  for (const [u, v, l, c, k] of FUR) {
    const x = u * RX, y = v * RY, len = l * (12 + 10 * Math.hypot(u, v)) * s, nx = u + c * 0.4, ny = v - 0.15;
    const nl = Math.hypot(nx, ny) || 1;
    ctx.strokeStyle = furCol(u, v, k); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + nx / nl * len * 0.6 + c * 6 * s, y + ny / nl * len * 0.6, x + nx / nl * len, y + ny / nl * len + 4 * s); ctx.stroke();
  }
  // Licht von oben, Schatten unten (wie Studiolicht)
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, RX * 1.12, RY * 1.15, 0, 0, 7); ctx.clip();
  const sh = ctx.createLinearGradient(0, -RY * 1.2, 0, RY * 1.2); sh.addColorStop(0, 'rgba(255,250,235,0.16)'); sh.addColorStop(0.45, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,5,0,0.45)'); ctx.fillStyle = sh; ctx.fillRect(-RX * 1.2, -RY * 1.3, RX * 2.4, RY * 2.6); ctx.restore();
  });
  ctx.save(); ctx.filter = 'blur(0.6px)'; ctx.drawImage(img, -cw / 2, -ch / 2); ctx.restore();
  // Kopf
  if (!o.noHead) {
    const hx = RX * 0.95, hy = 18 * s;
    const hg = ctx.createRadialGradient(hx + 10 * s, hy - 20 * s, 4, hx, hy, 70 * s); hg.addColorStop(0, '#3a3230'); hg.addColorStop(1, '#0c0b0b'); ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(hx, hy, 62 * s, 66 * s, 0, 0, 7); ctx.fill();
    const hw = Math.ceil(160 * s); ctx.drawImage(cached('head' + s.toFixed(3), hw, hw, () => { const r = rng(9); ctx.translate(hw / 2, hw / 2); ctx.strokeStyle = '#221d1b'; ctx.lineWidth = 1.6 * s; for (let i = 0; i < 420; i++) { const a = r() * 7, rr = 54 * s + r() * 16 * s; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 40 * s, Math.sin(a) * 40 * s); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.stroke(); } }), hx - hw / 2, hy - hw / 2);
    ctx.fillStyle = '#070707'; ctx.beginPath(); ctx.ellipse(hx + 30 * s, hy - 8 * s, 16 * s, 22 * s, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.ellipse(hx + 34 * s, hy - 20 * s, 6 * s, 8 * s, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#141212'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(hx + 30 * s, hy - 50 * s); ctx.quadraticCurveTo(hx + 70 * s, hy - 120 * s, hx + 130 * s, hy - 110 * s); ctx.stroke();
  }
  // Flügel vorn
  if (o.wings !== false) { ctx.save(); ctx.translate(40 * s, -85 * s); ctx.rotate(-0.6 + flap * 0.55); ctx.fillStyle = 'rgba(220,232,245,0.38)'; ctx.strokeStyle = 'rgba(70,80,100,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -100 * s, 46 * s, 112 * s, 0.25, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function blueBg(t, blur = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, H_); g.addColorStop(0, '#2a6cbd'); g.addColorStop(1, '#1d56a3'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H_);
  ctx.save(); ctx.filter = `blur(${40 * blur}px)`; ctx.fillStyle = 'rgba(190,215,245,0.55)'; ctx.fillRect(250, -100, 110, 1400); ctx.fillRect(-100, 260, 1300, 90); ctx.fillStyle = 'rgba(160,195,240,0.35)'; ctx.fillRect(820, -100, 80, 1400); ctx.restore();
}
function skin(y0, t, o = {}) {
  ctx.drawImage(cached('skin' + JSON.stringify([y0, o]), W, H_, () => skinDraw(y0, t, o)), 0, 0);
}
function skinDraw(y0, t, o = {}) {
  ctx.save(); if (!o.full) { ctx.beginPath(); ctx.moveTo(-50, H_); ctx.lineTo(-50, y0 + 70); ctx.quadraticCurveTo(W / 2, y0 - 70, W + 50, y0 + 70); ctx.lineTo(W + 50, H_); ctx.closePath(); ctx.clip(); if (o.blur) ctx.filter = `blur(${o.blur}px)`; }
  const g = ctx.createLinearGradient(0, y0, 0, H_); g.addColorStop(0, '#f6d3c2'); g.addColorStop(0.3, '#eebba6'); g.addColorStop(1, '#e0a08b'); ctx.fillStyle = g; ctx.fillRect(0, y0, W, H_ - y0);
  // Rand des Arms leicht unscharf
  if (!o.full) { const e = ctx.createLinearGradient(0, y0 - 50, 0, y0 + 30); e.addColorStop(0, 'rgba(246,211,194,0)'); e.addColorStop(1, 'rgba(246,211,194,1)'); ctx.fillStyle = e; ctx.fillRect(0, y0 - 50, W, 80); }
  const r = rng(o.seed || 3), sc = o.sc || 1;
  ctx.fillStyle = 'rgba(170,100,85,0.18)'; for (let i = 0; i < 900; i++) { const x = r() * W, y = y0 + Math.pow(r(), 0.8) * (H_ - y0); ctx.beginPath(); ctx.ellipse(x, y, 3 * sc, 2 * sc, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = 'rgba(205,150,135,0.35)'; ctx.lineWidth = 1.5; for (let i = 0; i < 160; i++) { const x = r() * W, y = y0 + r() * (H_ - y0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 120 * sc, y + (r() - 0.5) * 40 * sc); ctx.stroke(); }
  // Haare
  ctx.strokeStyle = 'rgba(60,40,32,0.85)'; ctx.lineCap = 'round';
  for (let i = 0; i < (o.hairs || 40); i++) { const x = r() * W * 1.2 - 100, y = y0 + 30 + r() * (H_ - y0), l = (120 + r() * 260) * sc, a = -0.5 - r() * 0.6; ctx.lineWidth = (1.6 + r() * 1.6) * sc; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 - 20 * sc, x + Math.cos(a) * l, y + Math.sin(a) * l + 10 * sc); ctx.stroke(); }
  ctx.restore();
}
function caption(t) {
  let cur = null; for (const w of WORDS) { if (w[1] <= t + 0.02) cur = w; else break; }
  if (!cur || t >= SENT[2]) return;
  let word = cur[0].replace(/[.,?!]/g, ''); const key = nrm(word), red = key === 'wehtut';
  if (key === 'hummel') word = 'HUMMEL'; if (red) word = 'WEHTUT';
  const p = E.out(clamp((t - cur[1]) / 0.12));
  ctx.save(); ctx.font = '900 96px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.translate(W / 2, 1300); ctx.scale(0.88 + 0.12 * p, 0.88 + 0.12 * p); ctx.globalAlpha = p;
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineJoin = 'round'; ctx.strokeText(word, 0, 0);
  ctx.shadowColor = red ? RED_GLOW : 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 20; ctx.fillStyle = red ? '#ff3150' : '#fff'; ctx.fillText(word, 0, 0); ctx.restore();
}
// A: Hummel fliegt heran
function introA(t) {
  blueBg(t);
  const k = clamp(t / SENT[1]);
  ctx.save(); const z = 1 + 0.08 * k; ctx.translate(W / 2, 1000); ctx.scale(z, z); ctx.translate(-W / 2, -1000);
  skin(1400, t, { hairs: 18, sc: 0.6, blur: 2.5 });
  const y = lerp(700, 860, E.io(k)) + Math.sin(t * 7) * 10, x = lerp(500, 540, k) + Math.sin(t * 3.1) * 8;
  ctx.save(); bee(x, y, 1.15, t, { rot: -0.08 + Math.sin(t * 4) * 0.03 }); ctx.restore();
  ctx.restore();
  vign(0.35);
}
// B: Hummel sitzt auf der Haut, greift zu
function introB(t) {
  const t0 = SENT[1], lt = t - t0, k = clamp(lt / (WT(1, 4) - t0));
  blueBg(t, 1.4);
  ctx.save(); const z = 1.02 + 0.06 * k; ctx.translate(540, 1150); ctx.scale(z, z); ctx.translate(-540, -1150);
  skin(1080, t, { hairs: 46, seed: 5 });
  ctx.save(); bee(470, 900, 2.25, t, { legs: 0, flap: Math.sin(t * 20) * 0.15, rot: 0.04, sting: clamp((lt - 0.4) / 0.5) * 0.5 }); ctx.restore();
  ctx.restore();
  vign(0.3);
}
// C: Nahaufnahme – Stachel in der Haut, rote Stelle pulsiert
function introC(t) {
  const t0 = WT(1, 4), lt = t - t0, tw = WT(1, 6);
  ctx.save(); const z = 1 + 0.05 * clamp(lt / 1.2); ctx.translate(560, 1050); ctx.scale(z, z); ctx.translate(-560, -1050);
  skin(0, t, { full: true, hairs: 26, seed: 11, sc: 1.6 });
  // Stich-Stelle
  const red = clamp((t - tw + 0.1) / 0.25), pulse = 0.75 + 0.25 * Math.sin(t * 9);
  const g = ctx.createRadialGradient(560, 1060, 4, 560, 1060, 160); g.addColorStop(0, `rgba(235,30,40,${0.85 * red * pulse})`); g.addColorStop(0.35, `rgba(240,80,80,${0.35 * red})`); g.addColorStop(1, 'rgba(240,120,120,0)'); ctx.fillStyle = g; ctx.fillRect(300, 800, 520, 520);
  // Stachel
  ctx.fillStyle = '#151212'; ctx.beginPath(); ctx.moveTo(610, 760); ctx.lineTo(548, 1062); ctx.lineTo(640, 770); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(630, 772); ctx.lineTo(556, 1050); ctx.stroke();
  // weißes Fell oben rechts (Hinterleib, unscharf)
  ctx.save(); ctx.filter = 'blur(3px)'; ctx.drawImage(cached('ball', 1000, 1000, () => {ctx.translate(500, 500); const r = rng(77); ctx.lineCap = 'round';
  const fg = ctx.createRadialGradient(-80, -80, 40, 0, 0, 470); fg.addColorStop(0, '#fbfaf8'); fg.addColorStop(1, '#bdb8b2'); ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, 420, 0, 7); ctx.fill();
  for (let i = 0; i < 1400; i++) { const a = r() * 7, rr = 330 + r() * 90, l = 30 + r() * 50; ctx.strokeStyle = r() > 0.5 ? 'rgba(250,248,245,0.9)' : 'rgba(200,195,190,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); ctx.lineTo(Math.cos(a) * (rr + l), Math.sin(a) * (rr + l)); ctx.stroke(); }
}), 320, -160); ctx.restore();
  ctx.restore();
  vign(0.3);
}

/* ======================= Textblock ======================= */
const BLOCK = [[0, 1], [2], [3, 4, 5], [6, 7, 8], [9]]; // Wortindizes in Satz 2
function textBlock(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H_);
  ctx.save(); ctx.font = '800 112px M'; ctx.textBaseline = 'alphabetic';
  BLOCK.forEach((line, li) => {
    let x = 112; const y = 560 + li * 138;
    for (const k of line) {
      const w = WS(2, k), t0 = WT(2, k), red = k === 2 || k === 9, str = red ? w.replace(/[,.]/g, '') + '…' : w;
      const p = E.out(clamp((t - t0) / 0.14));
      if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = red ? '#ff3150' : '#fff'; ctx.shadowColor = red ? RED_GLOW : 'rgba(255,255,255,0.25)'; ctx.shadowBlur = red ? 22 : 8; if (p < 1) ctx.filter = `blur(${(1 - p) * 6}px)`; ctx.fillText(str, x, y + (1 - p) * 14); ctx.restore(); }
      x += ctx.measureText(str + ' ').width;
    }
  });
  ctx.restore();
}

/* ======================= Ausgelacht ======================= */
function sceneLaugh(t) {
  bg(t); const t0 = SENT[3], tG = WT(3, 6), tL = WT(3, 5);
  ground();
  // Liegestütze bis „gelacht“, dann bricht er zusammen
  const down = prog(t, tG - 0.1, tG + 0.25, 'out');
  const r = reps(t, t0 - 0.2, 0.7); pushup(190, lerp(r.d * 0.8, 1.35, down), { s: 0.95 });
  // zwei Graue lachen
  const laugh = prog(t, t0 + 0.3, t0 + 0.6);
  for (const [x, i] of [[800, 0], [930, 1]]) { const b = Math.sin(t * 18 + i) * 6 * laugh; figure(x, GY, { ...POSE.stand, lean: -8 - 6 * laugh + b * 0.4, head: -14 * laugh, aLs: 20, aLe: 70, aRs: -20, aRe: -70 }, { s: 0.92, col: '#7d7d84', glow: 0, f: -1 }); }
  if (laugh > 0) { const sc = 0.8 + 0.2 * E.back(clamp(laugh)) + Math.sin(t * 16) * 0.03; ctx.save(); ctx.translate(820, 1040); ctx.scale(sc, sc);
    ctx.fillStyle = '#0b0b0d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.roundRect(-110, -42, 220, 84, 42); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, 42); ctx.lineTo(34, 72); ctx.lineTo(44, 40); ctx.stroke();
    ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 16; ctx.fillStyle = RED; ctx.font = '900 44px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HA HA', 0, 3); ctx.restore(); }
  // roter Pfeil (Spott) auf den Liegenden
  if (t > tG) { const p = prog(t, tG, tG + 0.2, 'out'); ctx.save(); ctx.globalAlpha = 1 - prog(t, tG + 0.8, tG + 1.1); ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 16; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(560, 1180); ctx.lineTo(lerp(560, 470, p), lerp(1180, 1290, p)); ctx.stroke(); ctx.restore(); }
  hdr(t, 3, 0, 4, 280);
  bigLine('LIEGESTÜTZE.', HX, 400, t, tL, { color: 'red', size: 138 });
}
// Allein: überall Augen in der Dunkelheit
function sceneAlone(t) {
  bg(t); const t0 = SENT[4], tW = WT(4, 6);
  ground();
  const eyes = [[90, 1040], [250, 1060], [470, 1030], [700, 1040], [880, 1050], [1010, 1035], [160, 1190], [380, 1170], [620, 1180], [930, 1200], [520, 880], [800, 900]];
  eyes.forEach(([x, y], i) => { const a = prog(t, t0 + 0.15 * i, t0 + 0.15 * i + 0.3), bl = ((t * 0.9 + i * 0.37) % 1) < 0.06 ? 0.15 : 1, dx = Math.sin(t * 1.3 + i) * 4;
    ctx.save(); ctx.globalAlpha = a * (0.55 + 0.45 * (i % 3) / 2); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; for (const o of [-14, 14]) { ctx.beginPath(); ctx.ellipse(x + o + dx, y, 7, 7 * bl, 0, 0, 7); ctx.fill(); } ctx.restore(); });
  const look = Math.sin((t - t0) * 2.2) * 10;
  stander(560, { ...POSE.stand, aLs: -28, aLe: 40, aRs: 28, aRe: 40, head: look, lean: -3 });
  hdr(t, 4, 0, 6, 280);
  bigLine('DICH KEINER', W / 2, 400, t, WT(4, 7), { size: 132, align: 'center' });
  bigLine('SIEHT.', W / 2, 535, t, WT(4, 9), { size: 132, align: 'center', burst: true });
}
// Das Gift
function sceneVenom(t) {
  const t0 = SENT[5], tg = WT(5, 3);
  darkBg(); const rg = ctx.createRadialGradient(540, 1000, 50, 540, 1000, 900); rg.addColorStop(0, `rgba(150,10,30,${0.55 + 0.1 * Math.sin(t * 6)})`); rg.addColorStop(1, 'rgba(20,0,5,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H_);
  stars(t, 0.5);
  // riesiges GIFT im Hintergrund
  if (t > tg) { const p = E.out(prog(t, tg, tg + 0.4)); ctx.save(); ctx.globalAlpha = 0.28 * p; ctx.font = '900 420px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = RED; ctx.filter = 'blur(3px)'; ctx.fillText('GIFT', 540 + (1 - p) * 120, 640); ctx.restore(); }
  // pulsierender Gifttropfen mit Fäden
  const pu = 1 + 0.08 * Math.sin(t * 8), R = 74 * pu * (1 + 0.25 * prog(t, tg, tg + 0.3, 'out'));
  ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.shadowColor = RED; ctx.shadowBlur = 20; const r = rng(4);
  for (let i = 0; i < 8; i++) { const a = r() * 7 + t * 0.4, l = R + 30 + 20 * Math.sin(t * 5 + i); ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * R * 0.9, 1000 + Math.sin(a) * R * 0.9); ctx.quadraticCurveTo(540 + Math.cos(a + 0.3) * l, 1000 + Math.sin(a + 0.3) * l, 540 + Math.cos(a + 0.1) * (l + 20), 1000 + Math.sin(a + 0.1) * (l + 20)); ctx.stroke(); }
  const dg = ctx.createRadialGradient(520, 980, 5, 540, 1000, R); dg.addColorStop(0, '#ff6b80'); dg.addColorStop(1, '#e0102e'); ctx.fillStyle = dg; ctx.shadowBlur = 50; ctx.beginPath(); ctx.arc(540, 1000, R, 0, 7); ctx.fill(); ctx.restore();
  bigLine('DAS IST DAS', W / 2, 400, t, t0, { size: 128, align: 'center' });
  bigLine('GIFT.', W / 2, 560, t, tg, { color: 'red', size: 190, align: 'center', burstR: 180 });
}

/* ======================= Nachts – das Handy zählt ======================= */
function windowMoon(x, y, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 12;
  ctx.strokeRect(x, y, 220, 250); ctx.beginPath(); ctx.moveTo(x + 110, y); ctx.lineTo(x + 110, y + 250); ctx.moveTo(x, y + 125); ctx.lineTo(x + 220, y + 125); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 165, y + 55, 24, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(x + 176, y + 47, 21, 0, 7); ctx.fill(); ctx.restore();
}
function counterPhone(x, n, t, a = 1, tn = 0) {
  const pop = 1 + 0.18 * Math.exp(-tn * 10);
  phone(x, GY - 150, 165, 300, { lw: 6, fill: '#0b0b0d', alpha: a, rot: -0.06 }, (w, h) => {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; const c = 16; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * 55, sy * 95 - sy * -c); ctx.lineTo(sx * 55, sy * 95); ctx.lineTo(sx * 55 - sx * c, sy * 95); ctx.stroke(); }
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(-50, -115, 6, 0, 7); ctx.fill();
    ctx.save(); ctx.scale(pop, pop); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 14; ctx.font = '900 92px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 6); ctx.restore();
  });
}
function flag(x, y, a, t, label) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; const rise = E.out(clamp(a));
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(x, y + 260); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 24; ctx.beginPath(); ctx.moveTo(x, y + (1 - rise) * 120);
  for (let i = 0; i <= 12; i++) { const u = i / 12; ctx.lineTo(x + u * 190, y + (1 - rise) * 120 + Math.sin(t * 6 + u * 5) * 8 * u); } for (let i = 12; i >= 0; i--) { const u = i / 12; ctx.lineTo(x + u * 190, y + 120 + (1 - rise) * 120 + Math.sin(t * 6 + u * 5) * 8 * u); } ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 10; ctx.font = '900 34px M'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(label, x + 40, y + 300); ctx.restore();
}
function sceneNight(t) {
  bg(t); const t0 = SENT[6], tApp = SENT[7], tUnd = SENT[8];
  ground(); windowMoon(150, 690);
  const r = reps(t, t0 + 0.2, 0.62), tn = (Math.max(0, t - t0 - 0.2) / 0.62 + 0.5) % 1 * 0.62;
  pushup(300, r.d, { s: 1 });
  counterPhone(880, r.n, t, prog(t, t0 + 0.1, t0 + 0.4), tn);
  // +1 je Wiederholung zur Flagge
  const fa = prog(t, WT(8, 4) - 0.1, WT(8, 4) + 0.35);
  flag(760, 640, fa, t, 'DEIN LAND');
  if (fa > 0.5) { const u = (tn / 0.62); ctx.save(); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.font = '900 46px M'; ctx.textAlign = 'center'; ctx.fillText('+1', 880 - u * 60, GY - 330 - u * 280); ctx.restore(); }
  // Texte
  fadeBlock(t, tApp - 0.05, () => { hdr(t, 6, 0, 4, 280); bigLine('KEINER ZUSCHAUT.', HX, 400, t, WT(6, 5), { size: 124 }); }, 0.2);
  if (t >= tApp - 0.05) fadeBlock(t, tUnd - 0.05, () => { hdr(t, 7, 0, 5, 280); bigLine('JEDEN', HX, 400, t, WT(7, 6), { size: 130, maxW: 900 }); bigLine('LIEGESTÜTZ…', HX, 530, t, WT(7, 7), { size: 130, burst: true }); }, 0.2);
  if (t >= tUnd - 0.05) { hdr(t, 8, 0, 3, 280); bigLine('DEIN LAND.', HX, 400, t, WT(8, 4), { color: 'red', size: 140 }); }
}

/* ======================= Länderkampf ======================= */
const NATIONS = [ // Name, Start, Tempo, Flagge
  ['USA', 2496, 9.0, 'us'], ['Großbritannien', 2473, 10.6, 'gb'], ['Frankreich', 2427, 8.0, 'fr'], ['Italien', 2407, 9.4, 'it'], ['Deutschland', 2365, 8.8, 'de'],
  ['Spanien', 2332, 7.4, 'es'], ['Niederlande', 2305, 6.8, 'nl'], ['Kanada', 2261, 6.4, 'ca'], ['Polen', 2236, 7.0, 'pl']];
function flagIcon(x, y, k) {
  const w = 40, h = 27; ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.roundRect(0, -h / 2, w, h, 4); ctx.clip();
  const H3 = (a, b, c) => { ctx.fillStyle = a; ctx.fillRect(0, -h / 2, w, h / 3); ctx.fillStyle = b; ctx.fillRect(0, -h / 6, w, h / 3); ctx.fillStyle = c; ctx.fillRect(0, h / 6, w, h / 3 + 1); };
  const V3 = (a, b, c) => { ctx.fillStyle = a; ctx.fillRect(0, -h / 2, w / 3, h); ctx.fillStyle = b; ctx.fillRect(w / 3, -h / 2, w / 3, h); ctx.fillStyle = c; ctx.fillRect(2 * w / 3, -h / 2, w / 3 + 1, h); };
  if (k === 'us') { for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#c8102e'; ctx.fillRect(0, -h / 2 + i * h / 7, w, h / 7 + 0.5); } ctx.fillStyle = '#012169'; ctx.fillRect(0, -h / 2, w * 0.45, h * 0.55); }
  if (k === 'gb') { ctx.fillStyle = '#012169'; ctx.fillRect(0, -h / 2, w, h); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -h / 2); ctx.lineTo(w, h / 2); ctx.moveTo(w, -h / 2); ctx.lineTo(0, h / 2); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillRect(w / 2 - 6, -h / 2, 12, h); ctx.fillRect(0, -6, w, 12); ctx.fillStyle = '#c8102e'; ctx.fillRect(w / 2 - 3.5, -h / 2, 7, h); ctx.fillRect(0, -3.5, w, 7); }
  if (k === 'fr') V3('#0055a4', '#fff', '#ef4135'); if (k === 'it') V3('#009246', '#fff', '#ce2b37'); if (k === 'de') H3('#000', '#dd0000', '#ffce00');
  if (k === 'es') { ctx.fillStyle = '#c60b1e'; ctx.fillRect(0, -h / 2, w, h); ctx.fillStyle = '#ffc400'; ctx.fillRect(0, -h / 4, w, h / 2); }
  if (k === 'nl') H3('#ae1c28', '#fff', '#21468b'); if (k === 'ca') { V3('#d52b1e', '#fff', '#d52b1e'); ctx.fillStyle = '#d52b1e'; ctx.beginPath(); ctx.arc(w / 2, 0, 5, 0, 7); ctx.fill(); }
  if (k === 'pl') { ctx.fillStyle = '#fff'; ctx.fillRect(0, -h / 2, w, h / 2); ctx.fillStyle = '#dc143c'; ctx.fillRect(0, 0, w, h / 2); }
  ctx.restore();
}
function board(t, t0, o = {}) {
  const x = 70, y = o.y ?? 640, w = 940, rowH = 62, a = o.a ?? 1, el = Math.max(0, t - t0);
  ctx.save(); ctx.globalAlpha *= a;
  ctx.fillStyle = 'rgba(10,10,12,0.92)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(x, y, w, 140 + rowH * 9, 26); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff'; ctx.font = '900 42px M'; ctx.textBaseline = 'middle'; ctx.fillText('LÄNDERKAMPF', x + 36, y + 52);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '700 20px M'; ctx.fillText('LIEGESTÜTZ-WELTMEISTERSCHAFT', x + 36, y + 92);
  const live = 0.6 + 0.4 * Math.sin(t * 7); ctx.fillStyle = RED; ctx.globalAlpha *= 1; ctx.beginPath(); ctx.arc(x + w - 118, y + 52, 9 * live, 0, 7); ctx.fill(); ctx.font = '900 28px M'; ctx.fillText('LIVE', x + w - 100, y + 54);
  const sc = NATIONS.map(([n, b, v], i) => b + v * el + Math.floor(Math.sin(el * 3 + i) * 2) + (i === 1 ? Math.max(0, el - 1.5) * 6 : 0));
  // weiche Rangposition (für flüssiges Umsortieren)
  NATIONS.forEach(([name, , , fk], i) => {
    let rank = 0; sc.forEach((s2, j) => { if (j !== i) rank += 1 / (1 + Math.exp(-(s2 - sc[i]) / 3)); });
    const yy = y + 150 + rank * rowH;
    if (o.hide === i) return;
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = '800 26px M'; ctx.textAlign = 'left'; ctx.fillText(String(Math.round(rank) + 1), x + 40, yy);
    flagIcon(x + 86, yy, fk);
    ctx.fillStyle = '#fff'; ctx.font = '800 30px M'; ctx.fillText(name, x + 146, yy);
    ctx.textAlign = 'right'; ctx.font = '900 30px M'; ctx.fillText(String(Math.floor(sc[i])), x + w - 40, yy); ctx.textAlign = 'left';
  });
  ctx.restore();
  return { x, y, w, h: 140 + rowH * 9, sc };
}
function sceneBattle(t) {
  bg(t); const t0 = SENT[9], tF = SENT[10], tT = SENT[11], tEr = WT(11, 6);
  const zoomIn = E.out(prog(t, t0, t0 + 0.5));
  const lift = E.io(prog(t, tT - 0.1, tT + 0.4));
  ctx.save(); ctx.translate(540, 1000); const zz = lerp(0.85, 1, zoomIn); ctx.scale(zz, zz); ctx.translate(-540, -1000);
  const b = board(t, t0, { y: lerp(650, 560, lift) });
  ctx.restore();
  // +1 Popups über dem Brett
  for (let i = 0; i < 3; i++) { const u = ((t - t0) * 1.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - u) * 0.85 * (1 - lift); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.font = '900 36px M'; ctx.fillText('+1', 200 + i * 290, 1300 - u * 120); ctx.restore(); }
  // Pfeil nach oben bei „kämpft“
  if (t > WT(10, 5) && t < tT) { const p = (t - WT(10, 5)) % 0.6 / 0.6; ctx.save(); ctx.globalAlpha = 1 - p; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(540, 600 - p * 40); ctx.lineTo(515, 640 - p * 40); ctx.lineTo(565, 640 - p * 40); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // Suche nach dem Typen, der gelacht hat
  if (t > tT - 0.1) {
    const sa = prog(t, tT - 0.1, tT + 0.2), q = 'der Typ, der gelacht hat', nch = Math.floor(clamp((t - tT) / (tEr - tT - 0.1)) * q.length), sy = 1430;
    ctx.save(); ctx.globalAlpha *= sa; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.fillStyle = '#0b0b0d'; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.roundRect(90, sy - 42, 900, 84, 42); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(140, sy - 4, 14, 0, 7); ctx.moveTo(150, sy + 6); ctx.lineTo(164, sy + 20); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 34px M'; ctx.textBaseline = 'middle'; const s = q.slice(0, nch) + ((t * 2) % 1 < 0.5 ? '|' : ''); ctx.fillText(s, 186, sy + 2); ctx.restore();
    // kleiner grauer Typ unten
    figure(540, 1760, { ...POSE.stand, lean: 4, head: 10 }, { s: 0.5, col: '#6f6f76', glow: 0, alpha: sa });
  }
  // NICHT GEFUNDEN Stempel
  if (t > WT(11, 9)) { const p = E.back(clamp((t - WT(11, 9)) / 0.25)); ctx.save(); ctx.translate(540, 1180); ctx.rotate(-0.1); ctx.scale(lerp(2, 1, clamp(p)), lerp(2, 1, clamp(p))); ctx.globalAlpha *= clamp(p * 2);
    ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 20; ctx.fillStyle = 'rgba(30,0,5,0.75)'; ctx.beginPath(); ctx.roundRect(-330, -58, 660, 116, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = RED; ctx.font = '900 60px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('NICHT GEFUNDEN', 0, 4); ctx.restore(); }
  // Texte
  fadeBlock(t, tF - 0.05, () => { hdr(t, 9, 0, 2, 280); bigLine('LÄNDERKAMPF.', HX, 400, t, WT(9, 3), { color: 'red', size: 138 }); }, 0.2);
  if (t >= tF - 0.05) fadeBlock(t, tT - 0.05, () => { hdr(t, 10, 0, 4, 280); bigLine('KÄMPFT', W / 2, 410, t, WT(10, 5), { size: 150, align: 'center', burst: true }); }, 0.2);
  if (t >= tT - 0.05) { hdr(t, 11, 0, 5, 260); bigLine('ER IST NICHT', W / 2, 370, t, tEr, { size: 120, align: 'center' }); bigLine('MAL DRAUF.', W / 2, 490, t, WT(11, 9), { color: 'red', size: 132, align: 'center' }); }
}

/* ======================= Der Stich ======================= */
function cartoonBee(x, y, s, t, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 12;
  const fl = Math.sin(t * 60) * 0.3; ctx.save(); ctx.rotate(-0.4 + fl); ctx.beginPath(); ctx.ellipse(-6, -36, 16, 26, 0, 0, 7); ctx.stroke(); ctx.restore(); ctx.save(); ctx.rotate(0.3 - fl); ctx.beginPath(); ctx.ellipse(14, -34, 14, 24, 0, 0, 7); ctx.stroke(); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 30, 0, 0, 7); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#111'; for (const sx of [-20, 0, 20]) ctx.fillRect(sx - 5, -40, 10, 80); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0, 44, 30, 0, 0, 7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(48, -4, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(52, -7, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-62, 4); ctx.lineTo(-44, 8); ctx.fill(); ctx.restore();
}
function calendar(x, y, n, s = 1, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.fillStyle = '#f4f4f6'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(-110, -100, 220, 200, 18); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-110, -100, 220, 56, [18, 18, 0, 0]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 30px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('TAG', 0, -71);
  ctx.fillStyle = '#121214'; ctx.font = `900 ${n > 99 ? 96 : 110}px M`; ctx.fillText(String(n), 0, 30); ctx.restore();
}
function sceneSting(t) {
  bg(t); const t0 = SENT[12], tSt = WT(12, 1), tE = WT(12, 3), tG = SENT[13], tJ = WT(13, 5);
  ground();
  // Hummel fliegt an, sticht bei „Stich“, fliegt weg
  const inP = E.io(prog(t, t0 - 0.2, tSt)), outP = E.in(prog(t, tSt + 0.35, tSt + 1.2));
  const bx = lerp(1150, 520, inP) + outP * 700, by = lerp(1000, 1215, inP) - outP * 500 + Math.sin(t * 14) * 8;
  cartoonBee(bx, by, 1, t, 1 - outP);
  // Gift breitet sich aus (Tag 1 … 365)
  const days = Math.round(lerp(1, 365, E.in(prog(t, tG + 0.1, tJ + 0.25))));
  const spread = prog(t, tSt, tJ + 0.4), slump = E.io(prog(t, tG, tJ + 0.6));
  const r = stander(430, { ...POSE.stand, lean: 12 * slump, head: 20 * slump, aLs: -8 - 10 * slump, aRs: 8 + 6 * slump }, {});
  // rote Stelle an der Brust, wächst
  if (t > tSt) { const R = 14 + 46 * spread, pu = 1 + 0.08 * Math.sin(t * 9); ctx.save(); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(470, GY - 250, R * pu, 0, 7); ctx.fill(); ctx.restore();
    burst(470, GY - 250, t - tSt, 150); }
  calendar(800, 1130, days, lerp(0.55, 1, E.out(prog(t, tE, tE + 0.3))), prog(t, tE - 0.05, tE + 0.2));
  fadeBlock(t, tG - 0.05, () => { hdr(t, 12, 0, 2, 280); bigLine('EINE SEKUNDE.', W / 2, 400, t, tE, { size: 128, align: 'center' }); }, 0.2);
  if (t >= tG - 0.05) { bigLine('GIB IHM NICHT', W / 2, 330, t, tG, { size: 126, align: 'center' }); bigLine('EIN GANZES JAHR.', W / 2, 455, t, WT(13, 3), { color: 'red', size: 116, align: 'center' }); }
}

/* ======================= Schluss: App ======================= */
function appCard(t, t0) {
  const p = E.back(clamp((t - t0) / 0.4)), a = clamp((t - t0) / 0.25);
  ctx.save(); ctx.translate(540, 760); ctx.scale(lerp(0.8, 1, p), lerp(0.8, 1, p)); ctx.globalAlpha *= a;
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.roundRect(-430, -150, 860, 300, 40); ctx.fill(); ctx.shadowBlur = 0;
  // Platzhalter-Icon
  const ig = ctx.createLinearGradient(-390, -110, -170, 110); ig.addColorStop(0, '#ff4d63'); ig.addColorStop(1, '#b3122b'); ctx.fillStyle = ig; ctx.beginPath(); ctx.roundRect(-390, -110, 220, 220, 48); ctx.fill();
  ctx.save(); ctx.translate(-280, 0); ctx.strokeStyle = '#fff'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, 40); ctx.lineTo(40, -10); ctx.moveTo(40, -10); ctx.lineTo(50, 40); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(62, -28, 20, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#111'; ctx.font = '900 74px M'; ctx.textBaseline = 'middle'; ctx.fillText(APP_NAME, -130, -50);
  ctx.fillStyle = '#8a8a90'; ctx.font = '700 34px M'; ctx.fillText('Liegestütz-Battles', -130, 12);
  const pulse = 1 + 0.05 * Math.sin((t - t0) * 6); ctx.save(); ctx.translate(-50, 82); ctx.scale(pulse, pulse); ctx.fillStyle = '#1f7bff'; ctx.beginPath(); ctx.roundRect(-80, -30, 160, 60, 30); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 32px M'; ctx.textAlign = 'center'; ctx.fillText('LADEN', 0, 2); ctx.restore();
  ctx.restore();
  // Knopf darunter
  const b = clamp((t - t0 - 0.2) / 0.3); ctx.save(); ctx.globalAlpha *= b; pill(540, 1000, 'JETZT KOSTENLOS LADEN', 1, 1, { size: 34 }); ctx.restore();
}
function sceneEnd(t) {
  bg(t); const t0 = SENT[14];
  ground();
  appCard(t, t0 + 0.05);
  const r = reps(t, t0 + 0.4, 0.62), tn = (Math.max(0, t - t0 - 0.4) / 0.62 + 0.5) % 1;
  pushup(260, r.d, { s: 1 });
  // Zähler oben
  const n = r.n + 1, pop = 1 + 0.25 * Math.exp(-tn * 0.62 * 9);
  ctx.save(); ctx.globalAlpha *= prog(t, t0 + 0.3, t0 + 0.6); ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '900 34px M'; ctx.letterSpacing = '4px'; ctx.fillText('LIEGESTÜTZE', 540, 300); ctx.letterSpacing = '0px';
  ctx.translate(540, 420); ctx.scale(pop, pop); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 26; ctx.font = '900 150px M'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 0); ctx.restore();
  // Hummel fliegt davon
  const bp = prog(t, t0 + 1.0, DUR - 0.3); cartoonBee(lerp(820, 1250, E.in(bp)), lerp(1300, 1000, bp) + Math.sin(t * 12) * 10, 0.9, t, 1 - bp * 0.5);
}

/* ======================= Ablauf ======================= */
const SCENES = [
  { a: 0, f: introA }, { a: SENT[1], f: introB }, { a: WT(1, 4), f: introC }, { a: SENT[2], f: textBlock },
  { a: SENT[3], f: sceneLaugh }, { a: SENT[4], f: sceneAlone }, { a: SENT[5], f: sceneVenom }, { a: SENT[6], f: sceneNight },
  { a: SENT[9], f: sceneBattle }, { a: SENT[12], f: sceneSting }, { a: SENT[14], f: sceneEnd },
];
const HARD = new Set([0, 1, 2, 3, 4, 6]); // harte Schnitte; sonst weiche Blende
function render(t) {
  ctx.save(); ctx.clearRect(0, 0, W, H_);
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].a) i = k;
  const S = SCENES[i], lt = t - S.a, TD = 0.3;
  if (i > 0 && !HARD.has(i) && lt < TD) { const p = lt / TD; SCENES[i - 1].f(t); ctx.save(); ctx.globalAlpha = p; ctx.filter = `blur(${(1 - p) * 10}px)`; S.f(t); ctx.restore(); }
  else S.f(t);
  if (i <= 2) { caption(t); noise(t, 0.035); }
  ctx.fillStyle = `rgba(0,0,0,${prog(t, DUR - 0.7, DUR - 0.05, 'io')})`; ctx.fillRect(0, 0, W, H_);
  ctx.restore();
}
