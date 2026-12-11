/* =========================================================
   „Wer wird gewinnen?“ – Szenen (nutzt engine.js, sim.js, words.js)
   Stil wie im Original: Sternenhimmel, Montserrat, kleine weiße
   Kopfzeile (Buchstabe für Buchstabe), große Zeile zoomt weich ein,
   rote Zeilen mit Glow + rotem Kreis-Burst. Alles per Keyframes.
   ========================================================= */
const VO = 8.3;                     // Stimme beginnt nach dem Simulations-Intro
const HX = 70, HY = 300, BY = 430;   // Kopfzeile / große Zeile
const CC = { x: 540, y: 1050, r: 430 }; // Kreis-Arena
const BLUE = '#6f5cff', GREEN = '#36e39a';
// Zeitpunkt eines Wortes (Präfix, kleingeschrieben), ab Stimmzeit „after“
const nrm = s => s.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
function T(prefix, after = 0) { const w = WORDS.find(w => w[1] >= after - 0.001 && nrm(w[0]).startsWith(prefix)); if (!w) throw new Error('Wort fehlt: ' + prefix); return VO + w[1]; }
// Wörter für die Kopfzeile ab Stimmzeit „after“: header-Liste [text, t0, farbe]
function words(str, after, red = []) {
  const out = []; let a = after;
  for (const s of str.split(' ')) { const t0 = T(nrm(s), a); out.push([s, t0, red.includes(s) ? 'red' : undefined]); a = t0 - VO + 0.01; }
  return out;
}

/* ---------- Text-Bausteine (wie im vorigen Video) ---------- */
function header(ws, x, y, t, o = {}) {
  let size = o.size || 50;
  ctx.save(); ctx.font = `700 ${size}px M`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let total = ws.reduce((s, w, i) => s + ctx.measureText(w[0] + (i < ws.length - 1 ? ' ' : '')).width, 0);
  const maxW = W - 2 * HX; if (total > maxW) { size *= maxW / total; ctx.font = `700 ${size}px M`; total = maxW; }
  let cx = o.align === 'center' ? x - total / 2 : x;
  for (const [str, t0, col] of ws) {
    const chars = [...str + ' '];
    for (let i = 0; i < chars.length; i++) {
      const p = E.out(clamp((t - t0 - i * 0.02) / 0.15)), cw = ctx.measureText(chars[i]).width;
      if (p > 0 && chars[i] !== ' ') {
        ctx.save(); ctx.globalAlpha *= p; if (p < 1) ctx.filter = `blur(${(1 - p) * 6}px)`;
        ctx.fillStyle = col === 'red' ? RED : '#fff'; ctx.shadowColor = col === 'red' ? RED_GLOW : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = col === 'red' ? 22 : 8;
        ctx.fillText(chars[i], cx + (1 - p) * 10, y); ctx.restore();
      }
      cx += cw;
    }
  }
  ctx.restore();
}
function bigLine(str, x, y, t, t0, o = {}) {
  if (t < t0) return;
  const lt = t - t0, red = o.color === 'red';
  let size = o.size || 100; ctx.save(); ctx.font = `900 ${size}px M`;
  let tw = ctx.measureText(str).width; const maxW = o.maxW || (W - 140);
  if (tw > maxW) { size *= maxW / tw; tw = maxW; }
  const p = E.out(clamp(lt / 0.32));
  const cx = o.align === 'center' ? x : x + tw / 2;
  ctx.translate(cx, y); if (o.italic) ctx.transform(1, 0, -0.2, 1, 0, 0);
  const sc = lerp(o.from || 1.85, 1, p); ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(p * 1.6);
  if (p < 1) ctx.filter = `blur(${(1 - p) * 14}px)`;
  ctx.font = `900 ${size}px M`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = red ? RED : '#fff';
  ctx.shadowColor = red ? 'rgba(255,35,65,0.95)' : 'rgba(255,255,255,0.45)'; ctx.shadowBlur = red ? 34 : 18;
  ctx.fillText(str, 0, 0); if (red) { ctx.shadowBlur = 10; ctx.fillText(str, 0, 0); }
  // feiner roter Rand unter weißen Zeilen (wie im Original)
  if (!red && o.edge !== false) { ctx.globalCompositeOperation = 'destination-over'; ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,40,70,0.75)'; ctx.fillText(str, 3, 4); }
  ctx.restore();
  if (red && o.burst !== false) burst(cx + (o.bx || 0), y + 4, lt - 0.12, o.burstR || 140);
  else if (!red && o.burst) burst(cx + (o.bx || 0), y + 4, lt - 0.12, o.burstR || 140);
}
function fadeBlock(t, t1, fn, d = 0.25) {
  const k = prog(t, t1, t1 + d, 'io'); if (k >= 1) return;
  ctx.save(); ctx.globalAlpha *= 1 - k; if (k > 0) ctx.filter = `blur(${k * 12}px)`; fn(); ctx.restore();
}
function inOut(t, a, b, d = 0.25) { return Math.min(prog(t, a, a + d, 'out'), 1 - prog(t, b - d, b, 'io')); }
function pill(x, y, str, a = 1, s = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  const size = o.size || 30; ctx.font = `800 ${size}px M`; const w = ctx.measureText(str).width + size * 1.1, h = size * 1.6;
  ctx.fillStyle = '#0b0b0d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 2); ctx.restore();
}
function glowCircle(x, y, r, a = 1, col = '#fff', lw = 7) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.shadowColor = col === '#fff' ? 'rgba(255,255,255,0.9)' : col; ctx.shadowBlur = 22;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
// Gesichts-Ball (weiß, Augen offen oder müde)
function faceBall(x, y, r, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.95)'; ctx.shadowBlur = o.glow ?? 34;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#111'; ctx.strokeStyle = '#111'; ctx.lineCap = 'round';
  const ex = r * 0.3, ey = y - r * 0.05;
  if (o.sleepy) { ctx.lineWidth = r * 0.1; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * ex - r * 0.13, ey); ctx.lineTo(x + s * ex + r * 0.13, ey); ctx.stroke(); } }
  else for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * ex, ey, r * 0.08, r * 0.14, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  if (o.ring) glowCircle(x, y, r * 1.45, o.ring, '#fff', 6);
}
function sparkleAt(x, y, lt, R = 70) {
  if (lt < 0 || lt > 1.1) return; const p = E.out(clamp(lt / 1.1));
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.globalAlpha = 1 - p;
  ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, R * (0.4 + 0.5 * p), 0, Math.PI * 2); ctx.stroke();
  const r = rng(Math.floor(x * 3 + y * 7));
  for (let i = 0; i < 7; i++) { const a = r() * 6.283, d = R * (0.8 + 0.7 * p) * (0.8 + r() * 0.5), s = 8 + r() * 6, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - s, py); ctx.lineTo(px + s, py); ctx.moveTo(px, py - s); ctx.lineTo(px, py + s); ctx.stroke(); }
  ctx.restore();
}
function bg(t) { darkBg(); stars(t, 0.9); }

/* ---------- Simulation „Wer wird gewinnen?“ ---------- */
const SIM = simulate(285, { sp: 900, pc: 0.8, s0: 4, pc2: 0.08, R: CC.r, T: 8.5 });
const SIM_COL = (() => {
  const last = SIM.frames[SIM.frames.length - 1];
  const surv = last.map((b, i) => [i, b.alive, b.str.length]).filter(b => b[1]).sort((a, b) => b[2] - a[2]);
  const pal = ['#ff3b5c', '#ff4fd8', '#ffd23f', '#3fd0ff', '#ff8a3d', '#b8ff3d'], col = []; let k = 0;
  for (let i = 0; i < last.length; i++) col[i] = i === surv[0][0] ? GREEN : i === surv[1]?.[0] ? BLUE : pal[k++];
  return col;
})();
function drawSim(f, o = {}) {
  const fr = SIM.frames[Math.max(0, Math.min(SIM.frames.length - 1, f))];
  const cx = o.x ?? CC.x, cy = o.y ?? CC.y, s = o.s ?? 1;
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  fr.forEach((b, i) => {
    if (!b.alive && (b.out < 0 || f / 30 - b.out > 0.35)) return;
    const pop = b.alive ? 1 : 1 - (f / 30 - b.out) / 0.35;
    ctx.strokeStyle = SIM_COL[i]; ctx.lineWidth = 2 * Math.max(0.6, s); ctx.globalAlpha = (o.alpha ?? 1) * 0.85 * pop;
    ctx.beginPath(); for (const p of b.str) { const dx = b.x - p[0], dy = b.y - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * 5 * s, ny = dx / l * 5 * s;
      for (const k of [-1, 0, 1]) { ctx.moveTo(cx + p[0] * s + nx * k, cy + p[1] * s + ny * k); ctx.lineTo(cx + b.x * s + nx * k * 0.3, cy + b.y * s + ny * k * 0.3); } } ctx.stroke();
  });
  fr.forEach((b, i) => {
    if (!b.alive && (b.out < 0 || f / 30 - b.out > 0.35)) return;
    const pop = b.alive ? 1 : 1 + (f / 30 - b.out) * 2;
    ctx.globalAlpha = (o.alpha ?? 1) * (b.alive ? 1 : 1 - (f / 30 - b.out) / 0.35);
    ctx.fillStyle = SIM_COL[i]; ctx.shadowColor = SIM_COL[i]; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(cx + b.x * s, cy + b.y * s, SIM.BR * s * pop, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * s; ctx.stroke();
  });
  ctx.restore();
  glowCircle(cx, cy, CC.r * s, o.alpha ?? 1, '#fff', 7 * Math.max(0.5, s));
}
function titleItalic(str, t, o = {}) {
  ctx.save(); ctx.translate(540, o.y || 300); ctx.transform(1, 0, -0.2, 1, 0, 0); ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.font = '900 84px M'; { const w = ctx.measureText(str).width; if (w > 900) ctx.font = `900 ${Math.floor(84 * 900 / w)}px M`; } ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const red = o.red || 0;
  ctx.fillStyle = red > 0 ? `rgb(255,${lerp(255, 45, red)},${lerp(255, 75, red)})` : '#fff';
  ctx.shadowColor = red > 0 ? `rgba(255,40,70,${0.4 + 0.5 * red})` : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 24;
  ctx.fillText(str, 0, 0);
  if (o.strike > 0) { const w = ctx.measureText(str).width; ctx.shadowColor = RED; ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, 4); ctx.lineTo(-w / 2 - 10 + (w + 20) * o.strike, 4); ctx.stroke(); }
  ctx.restore();
}

/* ---------- Requisiten ---------- */
function phone(x, y, w, h, o = {}, content) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1); ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.fillStyle = o.fill || '#0a0a0c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = o.lw || 8; ctx.shadowColor = 'rgba(255,255,255,0.85)'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.16); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.lineWidth = Math.max(3, (o.lw || 8) * 0.6); ctx.beginPath(); ctx.moveTo(-w * 0.12, -h / 2 + h * 0.04); ctx.lineTo(w * 0.12, -h / 2 + h * 0.04); ctx.stroke();
  if (content) { ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, w * 0.13); ctx.clip(); content(w, h); ctx.restore(); }
  ctx.restore();
}
function couch(x, a = 1) {
  ctx.save(); propStyle(a); ctx.lineWidth = 6;
  const L = x - 310, R = x + 310, seat = GROUND - 100;
  ctx.beginPath(); ctx.roundRect(L + 30, seat, R - L - 60, 48, 10); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(L, seat - 70, 42, 140, 14); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(R - 42, seat - 70, 42, 140, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(L + 30, seat + 48); ctx.lineTo(L + 30, GROUND); ctx.moveTo(R - 30, seat + 48); ctx.lineTo(R - 30, GROUND); ctx.stroke();
  ctx.restore();
}
const SITPHONE = { lean: 22, head: 26, aLs: 118, aLe: -78, aRs: 128, aRe: -72, lLh: 88, lLk: -88, lRh: 84, lRk: -86 };
const SITUP = { lean: -2, head: -14, aLs: 60, aLe: -10, aRs: 66, aRe: -6, lLh: 88, lLk: -88, lRh: 84, lRk: -86 };
function sitter(x, look = 0, o = {}) {
  const p = lerpObj(SITPHONE, SITUP, look);
  const r = figure(x, GROUND, p, { s: o.s || 1.12 });
  // Handy in den Händen
  const hx = (r.hand[0] + r.handL[0]) / 2, hy = (r.hand[1] + r.handL[1]) / 2;
  ctx.save(); ctx.translate(hx + 26, hy - 8 + look * 24); ctx.rotate(lerp(0.7, 0.35, look));
  ctx.fillStyle = '#9fc4ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(160,200,255,0.9)'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.roundRect(-36, -50, 72, 100, 12); ctx.fill(); ctx.stroke(); ctx.restore();
  return r;
}
function thought(cx, cy, t, t0, t1, icon, headPos) {
  const a = inOut(t, t0, t1, 0.3); if (a <= 0) return;
  const s = E.back(clamp((t - t0) / 0.4));
  ctx.save(); ctx.globalAlpha *= a;
  // kleine Gedankenblasen zum Kopf
  [[0.25, 12], [0.55, 18]].forEach(([k, r], i) => { const q = clamp((t - t0 - i * 0.08) / 0.25); if (q <= 0) return; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(lerp(headPos[0], cx, k), lerp(headPos[1] - 60, cy + 150, k), r * q, 0, Math.PI * 2); ctx.fill(); });
  ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 30; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  icon(t - t0); ctx.restore();
}
function iconBook() {
  ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -42); ctx.quadraticCurveTo(s * 40, -58, s * 78, -46); ctx.lineTo(s * 78, 46); ctx.quadraticCurveTo(s * 40, 34, 0, 50); ctx.closePath(); ctx.stroke();
    ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * 18, -20 + i * 22); ctx.lineTo(s * 60, -24 + i * 22); ctx.stroke(); } ctx.lineWidth = 7; }
}
function iconBricks(lt = 9) {
  ctx.lineWidth = 6; ctx.strokeStyle = '#fff';
  const B = [[-60, 30], [0, 30], [60, 30], [-30, -10], [30, -10], [0, -50]];
  B.forEach(([x, y], i) => { if (lt < i * 0.08) return; ctx.beginPath(); ctx.roundRect(x - 28, y - 18, 56, 36, 5); ctx.stroke(); });
}
function iconDumbbell() {
  ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10;
  ctx.fillRect(-60, -7, 120, 14);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * 62 - (s > 0 ? 0 : 22), -40, 22, 80, 6); ctx.fill(); ctx.beginPath(); ctx.roundRect(s * 90 - (s > 0 ? 0 : 16), -28, 16, 56, 5); ctx.fill(); }
}
// Inhalte auf dem großen Handy
function screenBalls(t) { return (w, h) => { ctx.save(); ctx.translate(0, 0); const f = Math.floor((t * 30) % SIM.frames.length); drawSim(f, { x: 0, y: 0, s: (w * 0.42) / CC.r }); ctx.restore(); }; }
function screenBuild(lt) { return (w, h) => {
  const n = Math.min(6, Math.floor(lt / 0.45) + 1), base = h * 0.36;
  figure(-w * 0.26, base, POSE.point, { s: 0.42, glow: 10 });
  const B = [[0, 0], [52, 0], [104, 0], [26, -36], [78, -36], [52, -72]];
  ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 4;
  for (let i = 0; i < n; i++) { const [x, y] = B[i]; const drop = i === n - 1 ? (1 - E.out(clamp((lt % 0.45) / 0.3))) * 60 : 0; ctx.beginPath(); ctx.roundRect(-30 + x, base - 34 + y - drop, 46, 30, 4); ctx.fill(); }
}; }
function screenGym(lt) { return (w, h) => {
  const up = (Math.sin(lt * 4.2 - 1.57) + 1) / 2, base = h * 0.32;
  const p = { lean: 0, head: 0, aLs: lerp(-150, -170, up), aLe: lerp(-40, 0, up), aRs: lerp(150, 170, up), aRe: lerp(40, 0, up), lLh: 14, lLk: 0, lRh: -14, lRk: 0 };
  const r = figure(0, base, p, { s: 0.5, glow: 10 });
  const by = (r.hand[1] + r.handL[1]) / 2; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10;
  ctx.fillRect(-w * 0.36, by - 5, w * 0.72, 10); for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(s * w * 0.36 - 9, by - 34, 18, 68, 5); ctx.fill(); }
}; }
function screenFeed(lt, red) { return (w, h) => {
  ctx.fillStyle = `rgba(150,20,40,${0.55 * red})`; ctx.fillRect(-w / 2, -h / 2, w, h);
  const off = (lt * 220) % 150;
  for (let i = -1; i < 7; i++) { const y = -h / 2 + 30 + i * 150 - off; ctx.fillStyle = `rgba(${lerp(60, 200, red)},${lerp(60, 40, red)},${lerp(66, 60, red)},0.9)`;
    ctx.beginPath(); ctx.roundRect(-w / 2 + 26, y, w - 52, 124, 14); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(-w / 2 + 70, y + 40, 20, 0, 6.283); ctx.fill(); ctx.fillRect(-w / 2 + 104, y + 30, w * 0.45, 12); ctx.fillRect(-w / 2 + 104, y + 54, w * 0.3, 10); }
}; }

/* =========================================================
   Szenen
   ========================================================= */
// 0 · Intro-Simulation + „Wer wird gewinnen?“
function s0(t) {
  bg(t);
  const f = Math.min(Math.round(t * 30), SIM.frames.length - 1);
  drawSim(f);
  const t0 = T('wer');
  titleItalic('WER WIRD GEWINNEN?', t, { red: prog(t, t0, t0 + 0.3) });
  // Pause-Symbol, wenn die Simulation einfriert
  const pa = Math.min(prog(t, 8.45, 8.6), 1 - prog(t, 9.0, 9.3));
  if (pa > 0) { ctx.save(); ctx.globalAlpha = pa * 0.9; ctx.fillStyle = 'rgba(20,20,20,0.85)'; ctx.beginPath(); ctx.arc(CC.x, CC.y, 70, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(CC.x - 24, CC.y - 30, 16, 60); ctx.fillRect(CC.x + 8, CC.y - 30, 16, 60); ctx.restore(); }
}
// 1 · „Aber in dir steckt mehr Potenzial … als den ganzen Tag zu scrollen.“
function s1(t) {
  bg(t);
  const lines = [['Aber in dir', 'aber', 1.0], ['steckt mehr Potenzial…', 'steckt', 1.5], ['als den ganzen', 'als', 3.0], ['Tag zu scrollen.', 'tag', 3.8]];
  const y0 = 760; ctx.save(); ctx.font = '800 80px M'; ctx.textBaseline = 'middle';
  lines.forEach(([ln, first, after], li) => {
    let x = 100, a = after;
    for (const wd of ln.split(' ')) {
      const t0 = T(nrm(wd), a); a = t0 - VO + 0.01;
      const red = ['Potenzial…', 'scrollen.'].includes(wd), p = E.out(clamp((t - t0) / 0.22));
      const ww = ctx.measureText(wd + ' ').width;
      if (p > 0) { ctx.save(); ctx.globalAlpha = p; if (p < 1) ctx.filter = `blur(${(1 - p) * 10}px)`; ctx.translate(x, y0 + li * 100 + (1 - p) * 26);
        ctx.fillStyle = red ? RED : '#fff'; ctx.shadowColor = red ? RED_GLOW : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = red ? 30 : 10; ctx.fillText(wd, 0, 0); ctx.restore(); }
      x += ww;
    }
  });
  ctx.restore();
}
// 2 · Couch: könntest … / schaust …
const COUCH_X = 560;
function s2(t) {
  bg(t);
  groundLine(GROUND, 0, W, 0.9); couch(COUCH_X);
  const r = sitter(COUCH_X + 30);
  const head = r.head;
  // Abschnitte (Stimmzeit)
  const A = [
    { could: T('du', 4.9), cBig: T('etwas', 5.5), watch: T('du', 6.6), wBig: T('bällen'), end: T('du', 8.6), icon: iconBook, cTxt: 'ETWAS NEUES LERNEN.', wHead: 'du schaust', wTxt: 'BÄLLEN BEIM SPRINGEN ZU.', screen: screenBalls },
    { could: T('du', 8.6), cBig: T('etwas', 9.2), watch: T('du', 10.2), wBig: T('wie', 10.8), end: T('du', 12.5), icon: iconBricks, cTxt: 'ETWAS AUFBAUEN.', wHead: 'du schaust zu,', wTxt: 'WIE ES JEMAND ANDERES TUT.', screen: screenBuild },
    { could: T('du', 12.5), cBig: T('trainieren'), watch: T('du', 13.7), wBig: T('einem', 14), end: T('das', 15.4), icon: iconDumbbell, cTxt: 'TRAINIEREN.', wHead: 'du schaust', wTxt: 'EINEM TYPEN IM GYM ZU.', screen: screenGym },
  ];
  A.forEach((s, i) => {
    // „du weißt, du könntest“ + Gedankenblase
    if (t >= s.could - 0.05 && t < s.watch) {
      const hw = words('Du weißt, du könntest', s.could - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
      fadeBlock(t, s.watch - 0.22, () => { header(hw, HX, HY, t); bigLine(s.cTxt, HX, BY, t, s.cBig - 0.05); }, 0.22);
      thought(540, 840, t, s.could + 0.1, s.watch + 0.05, s.icon, head);
    }
    // „du schaust …“ + großes Handy
    if (t >= s.watch - 0.05 && t < s.end + 0.3) {
      const hw = s.wHead.split(' ').map((w, k) => [w, s.watch + k * 0.14]);
      fadeBlock(t, s.end - 0.22, () => { header(hw, HX, HY, t); bigLine(s.wTxt, HX, BY, t, s.wBig - 0.05, { color: 'red' }); }, 0.22);
      const a = inOut(t, s.watch, s.end + 0.15, 0.3), lt = t - s.watch;
      phone(540, 880, 360, 620, { alpha: a, s: lerp(0.85, 1, E.out(clamp(lt / 0.4))) }, s.screen === screenBalls ? screenBalls(t) : s.screen(lt));
    }
  });
  // „Das ist so eine Zeitverschwendung.“ – roter Feed
  const z0 = T('das', 15.4);
  if (t >= z0 - 0.05) {
    header(words('Das ist so eine', z0 - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]), HX, HY, t);
    bigLine('ZEITVERSCHWENDUNG.', HX, BY, t, T('zeitverschwendung') - 0.05, { color: 'red' });
    const lt = t - z0;
    phone(540, 880, 360, 620, { alpha: prog(t, z0, z0 + 0.3), s: lerp(0.85, 1, E.out(clamp(lt / 0.4))) }, screenFeed(lt, prog(t, T('zeitverschwendung'), T('zeitverschwendung') + 0.4)));
  }
}
// 3 · Fäden: „Jede Stunde, die du scrollst, kappt einen Faden …“
const LABELS = [['GEWOHNHEITEN', -135], ['ZIELE', -45], ['TRÄUME', 135], ['PLÄNE', 45]];
function s3(t) {
  const out = T('bist', 21);
  redBg(1 - 0.0 * prog(t, out, out + 0.4)); stars(t, 0.6);
  const cx = CC.x, cy = CC.y + 30, R = 400;
  // Schnittzeitpunkte (Handy fliegt durch je einen Faden)
  const cuts = [T('kappt'), T('faden', 19) + 0.25, T('wenn', 20.3), T('weg', 20.9) + 0.15];
  const order = [0, 1, 3, 2]; // Reihenfolge der gekappten Fäden
  const fall = prog(t, out, out + 0.9, 'in');
  const bx = cx, by = cy + fall * 0;
  ctx.save();
  LABELS.forEach(([lab, deg], i) => {
    const k = order.indexOf(i), tc = cuts[k], cutP = prog(t, tc, tc + 0.25);
    const a = deg * D2R, wx = cx + Math.cos(a) * R, wy = cy + Math.sin(a) * R;
    const mx = lerp(bx, wx, 0.5), my = lerp(by, wy, 0.5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.lineCap = 'round';
    if (cutP <= 0) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(wx, wy); ctx.stroke(); pill(lerp(bx, wx, 0.48), lerp(by, wy, 0.48), lab, 1, 1, { size: 28 }); }
    else { // gekappt: beide Enden schnappen zurück, Label fällt weg
      const s1 = 1 - E.out(cutP);
      ctx.globalAlpha = 1 - cutP * 0.9; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(lerp(wx, mx, s1), lerp(wy, my, s1) + cutP * 40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(lerp(bx, mx, s1), lerp(by, my, s1) + cutP * 40); ctx.stroke(); ctx.globalAlpha = 1;
      pill(lerp(bx, wx, 0.48), lerp(by, wy, 0.48) + cutP * 260, lab, 1 - cutP, 1, { size: 28 });
      if (t - tc < 0.9) burst(mx, my, t - tc - 0.02, 90);
    }
  });
  ctx.restore();
  glowCircle(cx, cy, R, 1, t > out ? RED : '#fff');
  // Handy fliegt durch die Fäden
  cuts.forEach((tc, k) => {
    const i = order[k], a = LABELS[i][1] * D2R, mx = cx + Math.cos(a) * R * 0.5, my = cy + Math.sin(a) * R * 0.5;
    const p = (t - tc) / 0.5; if (p < -0.6 || p > 0.6) return;
    const dx = -Math.sin(a), dy = Math.cos(a); // senkrecht zum Faden
    const x = mx + dx * p * 900, y = my + dy * p * 900;
    for (let g = 3; g >= 0; g--) phone(x - dx * g * 40, y - dy * g * 40, 90, 160, { alpha: g ? 0.12 : 1, rot: a, lw: 6, fill: '#9fc4ff' });
  });
  // Ball: müde, fällt bei „raus“
  const sleepy = t > cuts[1];
  faceBall(bx, by + fall * 0, 62, { sleepy, glow: 40 });
  if (t > out) { glowCircle(cx, cy, R, (1 - prog(t, out, out + 1)) * 0.9, RED, 14); burst(bx, by, t - out, 160); }
  // Texte
  const h1 = words('Jede Stunde, die du scrollst,', T('jede', 17.3) - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
  fadeBlock(t, T('und', 20.2) - 0.25, () => { header(h1, HX, HY, t); bigLine('KAPPT EINEN FADEN.', HX, BY, t, T('kappt') - 0.05, { color: 'red' }); });
  if (t >= T('und', 20.2) - 0.05) {
    const h2 = words('und wenn der letzte', T('und', 20.2) - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
    fadeBlock(t, out - 0.12, () => { header(h2, HX, HY, t); bigLine('WEG IST …', HX, BY, t, T('weg', 20.9) - 0.05); }, 0.15);
    bigLine('BIST DU RAUS.', 540, HY + 40, t, out - 0.05, { color: 'red', align: 'center', size: 120 });
  }
}
// 4 · Ball springt: Stunde → Abend → Jahr → nirgendwo
const BOUNCE = (() => { // Sprungpunkte auf dem Kreis (Sehnen), deterministisch
  const pts = [], R = CC.r - 46; let a = 1.2; for (let i = 0; i < 80; i++) { pts.push([Math.cos(a) * R, Math.sin(a) * R]); a += 2.35 + 0.18 * Math.sin(i * 1.7); } return pts; })();
function bouncePos(u) { const i = Math.floor(u), f = u - i, A = BOUNCE[i % BOUNCE.length], B = BOUNCE[(i + 1) % BOUNCE.length]; return [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; }
function s4(t) {
  const t0 = T('dann'), tE = T('aus', 24.5), tY = T('jahr', 25.9), tN = T('und', 27.6);
  const redK = prog(t, T('nirgendwo') - 0.1, T('nirgendwo') + 0.3);
  if (redK > 0) { redBg(redK * 0.8); ctx.save(); ctx.globalAlpha = 1 - redK; bg(t); ctx.restore(); stars(t, 0.6); } else bg(t);
  // Sprung-Fortschritt: wird mit jeder Stufe schneller
  const lt = t - (t0 - 0.4);
  const u = lt * 0.9 + Math.max(0, t - tE) * 0.9 + Math.max(0, t - tY) * 1.4;
  const cx = CC.x, cy = CC.y;
  const col = redK > 0 ? `rgb(255,${lerp(255, 60, redK)},${lerp(255, 80, redK)})` : '#fff';
  // Spur: die letzten Sehnen
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.shadowColor = col; ctx.shadowBlur = 6;
  const n = Math.floor(u), keep = t > tE ? 14 : 3;
  for (let i = Math.max(0, n - keep); i <= n; i++) { const A = BOUNCE[i % BOUNCE.length], B = i < n ? BOUNCE[(i + 1) % BOUNCE.length] : bouncePos(u);
    ctx.globalAlpha = 0.25 + 0.6 * (1 - (n - i) / (keep + 1)); ctx.beginPath(); ctx.moveTo(cx + A[0], cy + A[1]); ctx.lineTo(cx + B[0], cy + B[1]); ctx.stroke(); }
  ctx.restore();
  glowCircle(cx, cy, CC.r, 1, col);
  const [px, py] = bouncePos(u); faceBall(cx + px, cy + py, 40, { sleepy: true, glow: 30 });
  // Zähler unter dem Kreis
  const lab = t < tE ? '1 STUNDE' : t < tY ? '1 ABEND' : '1 JAHR';
  ctx.save(); ctx.font = '900 54px M'; ctx.textAlign = 'center'; ctx.fillStyle = redK > 0 ? RED : '#fff'; ctx.shadowColor = redK > 0 ? RED_GLOW : 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 16;
  ctx.globalAlpha = prog(t, t0 - 0.2, t0 + 0.2); ctx.fillText(lab, cx, cy + CC.r + 120); ctx.restore();
  // Texte
  const L = (str, after) => words(str, after - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
  fadeBlock(t, tE - 0.2, () => { header(L('Dann wird aus einer Stunde', t0), HX, HY, t); bigLine('EIN GANZER ABEND.', HX, BY, t, T('ein', 23.6) - 0.05, { burst: true }); });
  if (t >= tE - 0.05) fadeBlock(t, T('du', 26.3) - 0.2, () => { header(L('aus einem Abend wird', tE), HX, HY, t); bigLine('EIN JAHR.', 540, BY, t, T('ein', 25.7) - 0.05, { align: 'center', size: 120, burst: true }); });
  if (t >= T('du', 26.3) - 0.05) { header(L('Du springst hin und her …', T('du', 26.3)), HX, HY, t); bigLine('UND KOMMST NIRGENDWO AN.', HX, BY, t, tN - 0.05, { color: 'red' }); }
}
// 5 · Statistik: 2+ Stunden am Tag → mehr als ein Monat
function s5(t) {
  bg(t);
  const t0 = T('der', 29.2), tH = T('über'), tM = T('das', 32.8), tJ = T('jedes', 34);
  const L = (str, after) => words(str, after - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
  // Handy mit Zähler
  const pa = inOut(t, t0, tM + 0.1, 0.3);
  if (pa > 0) {
    const k = E.io(prog(t, t0 + 0.3, tH + 0.9)), mins = Math.round(k * 141);
    phone(540, 1000, 330, 560, { alpha: pa }, (w, h) => {
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '800 30px M'; ctx.fillText('SOCIAL MEDIA', 0, -110);
      ctx.fillStyle = '#fff'; ctx.font = '900 70px M'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 12; ctx.fillText(`${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`, 0, -20);
      ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.font = '900 38px M'; ctx.fillText('PRO TAG', 0, 40); ctx.shadowBlur = 0;
      [0.45, 0.6, 0.5, 0.75, 0.68, 0.72, 1].forEach((v, i) => { ctx.fillStyle = i === 6 ? RED : 'rgba(255,255,255,0.35)'; const bh = 110 * v * (0.3 + 0.7 * k); ctx.fillRect(-114 + i * 34, 210 - bh, 22, bh); });
    });
    ctx.save(); ctx.globalAlpha = pa * 0.6; ctx.font = '700 26px M'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('DataReportal / GWI, Digital 2025', 540, 1760); ctx.restore();
  }
  fadeBlock(t, tM - 0.2, () => { header(L('Der Durchschnittsmensch verbringt', t0), HX, HY, t); bigLine('ÜBER 2 STUNDEN AM TAG.', HX, BY, t, tH - 0.05, { color: 'red' }); });
  // Raster: 365 Tage, 35 davon rot
  if (t >= tM - 0.1) {
    const ga = prog(t, tM - 0.1, tM + 0.25), cols = 19, size = 40, gap = 7, x0 = 540 - (cols * (size + gap) - gap) / 2, y0 = 690;
    const fill = Math.round(35 * E.io(prog(t, tM + 0.4, tJ + 0.4)));
    ctx.save(); ctx.globalAlpha = ga;
    for (let i = 0; i < 365; i++) { const r = Math.floor(i / cols), c = i % cols, idx = 364 - i; const red = idx < fill;
      ctx.fillStyle = red ? RED : 'rgba(255,255,255,0.13)'; ctx.shadowColor = red ? RED_GLOW : 'transparent'; ctx.shadowBlur = red ? 10 : 0;
      ctx.fillRect(x0 + c * (size + gap), y0 + r * (size + gap), size, size); }
    ctx.restore();
    header(L('das ist mehr als', tM), HX, HY, t);
    bigLine('EIN MONAT. JEDES JAHR.', HX, BY, t, T('ein', 33.5) - 0.05);
    ctx.save(); ctx.globalAlpha = prog(t, tJ, tJ + 0.3); ctx.font = '900 64px M'; ctx.textAlign = 'center'; ctx.fillStyle = RED; ctx.shadowColor = RED_GLOW; ctx.shadowBlur = 24; ctx.fillText('35 TAGE', 540, 1700); ctx.restore();
  }
}
// 6 · Startlinie: Pause → aufschauen → alle sind vorne
function s6(t) {
  bg(t);
  const t0 = T('es', 35.3), tP = T('es', 37), tB = T('bis', 38), tU = T('und', 39.5), tM = T('meilenweit');
  const L = (str, after) => words(str, after - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
  // Kamera zoomt nach dem Aufschauen heraus
  const z = E.io(prog(t, tU - 0.1, tU + 0.9)), sc = lerp(1, 0.52, z);
  ctx.save(); ctx.translate(540, GROUND); ctx.scale(sc, sc); ctx.translate(-540 - z * 600, -GROUND);
  groundLine(GROUND, -1400, 3200, 0.9);
  // START-Linie
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.setLineDash([18, 14]); ctx.shadowColor = '#fff'; ctx.shadowBlur = 8;
  ctx.beginPath(); ctx.moveTo(180, GROUND - 420); ctx.lineTo(180, GROUND); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '900 40px M'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('START', 180, GROUND - 450); ctx.restore();
  couch(COUCH_X);
  sitter(COUCH_X + 30, E.io(prog(t, tB + 0.3, tB + 0.8)));
  // Läufer weit voraus
  if (z > 0) for (let i = 0; i < 4; i++) { const x = 1500 + i * 150 + (t - tU) * 60 + (i % 2) * 30; figure(x, GROUND, walkPose(t * 9 + i * 1.3), { s: 0.95, alpha: z }); }
  if (z > 0) { ctx.save(); ctx.globalAlpha = z; ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 14; ctx.lineWidth = 9; const ax = 820, ay = GROUND + 120;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 600 * E.out(prog(t, tU + 0.3, tM)), ay); ctx.stroke(); const ex = ax + 600 * E.out(prog(t, tU + 0.3, tM));
    ctx.beginPath(); ctx.moveTo(ex - 28, ay - 22); ctx.lineTo(ex, ay); ctx.lineTo(ex - 28, ay + 22); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  // Texte
  fadeBlock(t, tP - 0.2, () => { header(L('Es fühlt sich nie wie', t0), HX, HY, t); bigLine('VERSCHWENDUNG AN.', HX, BY, t, T('verschwendung') - 0.05); });
  if (t >= tP - 0.05) fadeBlock(t, tB - 0.2, () => { header(L('Es fühlt sich an wie', tP), HX, HY, t); bigLine('EINE PAUSE.', 540, BY, t, T('eine', 37.7) - 0.05, { align: 'center', size: 130 }); });
  if (t >= tB - 0.05) fadeBlock(t, tU - 0.2, () => { header(L('Bis du', tB), HX, HY, t); bigLine('AUFSCHAUST …', HX, BY, t, T('aufschaust') - 0.05); });
  if (t >= tU - 0.05) { header(L('und alle, mit denen du gestartet bist,', tU), HX, HY, t); bigLine('MEILENWEIT VORNE SIND.', HX, BY, t, tM - 0.05, { color: 'red' }); }
}
// 7 · Neue Fäden: Buch, Workout, erledigt
function s7(t) {
  bg(t);
  const t0 = T('aber', 42.6), tJ = T('jede', 44.5), tN = T('neuer'), tB = T('buch'), tW = T('workout'), tS = T('eine', 49.3);
  const L = (str, after) => words(str, after - VO - 0.05).map(w => [w[0].toLowerCase(), w[1]]);
  const cx = CC.x, cy = CC.y + 40, R = 400;
  // Ball liegt unten, wird beim ersten Faden in die Mitte gezogen
  const rise = E.io(prog(t, tN - 0.1, tN + 0.6));
  const bx = cx, by = lerp(cy + R - 52, cy, rise);
  const S = [[tN, -112, '1 STUNDE'], [tB, -30, 'BUCH'], [tW, 160, 'WORKOUT'], [tS, 50, 'ERLEDIGT']];
  ctx.save();
  S.forEach(([ts, deg, lab]) => {
    const p = E.out(prog(t, ts - 0.05, ts + 0.3)); if (p <= 0) return;
    const a = deg * D2R, wx = cx + Math.cos(a) * R, wy = cy + Math.sin(a) * R;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(lerp(bx, wx, p), lerp(by, wy, p)); ctx.stroke();
    pill(lerp(bx, wx, 0.5), lerp(by, wy, 0.5), lab, prog(t, ts + 0.1, ts + 0.35), E.back(prog(t, ts + 0.1, ts + 0.4)), { size: 28 });
    sparkleAt(wx, wy, t - ts - 0.25, 60);
  });
  ctx.restore();
  glowCircle(cx, cy, R, 1);
  faceBall(bx, by, 52, { sleepy: t < tN, ring: prog(t, tS, tS + 0.4), glow: 40 });
  if (t > tS) sparkleAt(bx, by, t - tS, 110);
  // Texte
  fadeBlock(t, tJ - 0.2, () => { header(L('Aber es funktioniert', t0), HX, HY, t); bigLine('IN BEIDE RICHTUNGEN.', HX, BY, t, T('beide') - 0.05); });
  if (t >= tJ - 0.05) fadeBlock(t, tB - 0.25, () => { header(L('jede Stunde, die du dir zurückholst, ist ein', tJ), HX, HY, t); bigLine('NEUER FADEN.', HX, BY, t, tN - 0.05, { burst: true }); });
  bigLine('EIN BUCH.', 540, 300, t, tB - 0.05, { align: 'center', size: 96, burst: true });
  bigLine('EIN WORKOUT.', 540, 410, t, tW - 0.05, { align: 'center', size: 96 });
  bigLine('EINE ERLEDIGTE SACHE.', 540, 520, t, tS - 0.05, { align: 'center', size: 96, color: 'red' });
}
// 8 · Schluss: „Wer wird gewinnen? – Du!“
function s8(t) {
  bg(t);
  const t0 = T('wer', 50.5), tDu = T('du', 51.4);
  const k = E.io(prog(t, tDu - 0.05, tDu + 0.5));
  drawSim(SIM.frames.length - 1, { alpha: 1 - k * 0.75 });
  // weißer Ball mit Fäden (Gewinner)
  if (k > 0) {
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10;
    for (let i = 0; i < 12; i++) { const a = i * 0.5236 + 0.2, p = E.out(prog(t, tDu + i * 0.04, tDu + 0.35 + i * 0.04)); ctx.beginPath(); ctx.moveTo(CC.x, CC.y); ctx.lineTo(CC.x + Math.cos(a) * CC.r * p, CC.y + Math.sin(a) * CC.r * p); ctx.stroke(); }
    ctx.restore();
    faceBall(CC.x, CC.y, 70 * E.back(clamp(k * 1.2)), { ring: k, glow: 50 });
    sparkleAt(CC.x, CC.y, t - tDu, 160);
  }
  titleItalic('WER WIRD GEWINNEN?', t, { alpha: 1 - prog(t, tDu - 0.1, tDu + 0.15), strike: E.io(prog(t, t0 + 0.6, tDu - 0.05)) });
  if (t >= tDu - 0.05) bigLine('DU!', 540, 300, t, tDu - 0.05, { align: 'center', size: 130, italic: true });
}

/* =========================================================
   Zeitleiste + weiche Blur-Übergänge
   ========================================================= */
const SCENES = [
  { a: 0, b: T('aber') - 0.15, f: s0 },
  { a: T('aber') - 0.15, b: T('du') - 0.15, f: s1 },
  { a: T('du') - 0.15, b: T('jede') - 0.2, f: s2 },
  { a: T('jede') - 0.2, b: T('dann') - 0.25, f: s3 },
  { a: T('dann') - 0.25, b: T('der', 29.2) - 0.2, f: s4 },
  { a: T('der', 29.2) - 0.2, b: T('es', 35.3) - 0.2, f: s5 },
  { a: T('es', 35.3) - 0.2, b: T('aber', 42.6) - 0.2, f: s6 },
  { a: T('aber', 42.6) - 0.2, b: T('wer', 50.5) - 0.15, f: s7 },
  { a: T('wer', 50.5) - 0.15, b: DUR, f: s8 },
];
const TD = 0.42;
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
