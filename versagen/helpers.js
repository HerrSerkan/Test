/* Gemeinsame Bausteine (aus „Wer wird gewinnen?“): Text, Kreise, Handy, Couch, Gedankenblase */
const VO = 0.4;                      // Stimme beginnt kurz nach Videostart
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
