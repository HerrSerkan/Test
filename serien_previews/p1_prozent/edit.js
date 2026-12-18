// Gemeinsamer Edit-Baukasten (Schlagwörter, Zoom-Punch, Blitz, Glitch, Symbole) – aus der Edit-Fassung „Finde deine Stärke“
const GOLD = '#f5c451', RD = '#e3262e', GREY = '#8d8f94';
const CX = 540, VY = 1360; // Bodenlinie der Bildwelt (über dem Beschreibungsbereich von TikTok)

function kwNow(t) { let c = -1; for (let i = 0; i < KW.length; i++) if (t >= KW[i][0] - 0.03) c = i; return c; }

// Großes Schlagwort: knallt herein (zu groß + unscharf → scharf), roter Versatz-Schatten, Kontur-Echos, RGB-Versatz beim Aufschlag
function keyword(t) {
  const i = kwNow(t); if (i < 0 || t > KW_END) return;
  const [t0, str, col, strong] = KW[i]; const lt = t - t0;
  const p = prog(lt, 0, 0.16, 'out');
  ctx.font = '400 100px A'; const w100 = ctx.measureText(str).width;
  const size = Math.min(strong ? 230 : 170, 100 * 960 / w100), y = 500;
  const sc = lerp(strong ? 1.6 : 1.3, 1, p) * (1 + 0.02 * Math.sin(lt * 3));
  ctx.save(); ctx.translate(CX, y); ctx.scale(sc, sc);
  ctx.font = `400 ${size}px A`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Kontur-Echos
  if (strong) for (let k = 1; k <= 3; k++) { const e = prog(lt, 0.05 * k, 0.05 * k + 0.5); if (e <= 0 || e >= 1) continue; ctx.save(); ctx.globalAlpha = 0.5 * (1 - e); ctx.scale(1 + e * 0.35, 1 + e * 0.35); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.strokeText(str, 0, 0); ctx.restore(); }
  ctx.globalAlpha = clamp(p * 2.5);
  if (p < 1) ctx.filter = `blur(${(1 - p) * 10}px)`;
  // RGB-Versatz in den ersten Frames
  const ca = strong ? 1 - prog(lt, 0.03, 0.22) : 0;
  if (ca > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.7 * ca; ctx.fillStyle = '#ff0033'; ctx.fillText(str, -14 * ca, 0); ctx.fillStyle = '#00e5ff'; ctx.fillText(str, 14 * ca, 0); ctx.restore(); }
  ctx.fillStyle = col === WH ? '#7a0e14' : col === GOLD ? '#6b4a07' : col === RD ? '#3a0508' : '#2b2b2e'; ctx.fillText(str, 6, 8);
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(str, 0, 0);
  ctx.shadowColor = col === WH ? 'rgba(255,255,255,0.35)' : col; ctx.shadowBlur = strong ? 40 : 18;
  ctx.fillStyle = col; ctx.fillText(str, 0, 0);
  ctx.restore();
}
// kleine Untertitelzeile (ganzer Satz, Wort für Wort) direkt unter der TikTok-Kopfzeile

/* ---------- Bildwelt ---------- */
function bgE(t, tint = 0) {
  ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(CX, VY - 300, 40, CX, VY - 300, 1100);
  g.addColorStop(0, tint ? `rgba(${tint === 2 ? '120,90,20' : '110,14,22'},0.55)` : 'rgba(60,60,66,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // langsam treibende Staubpartikel
  const r = rng(3); ctx.save(); ctx.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) { const x = r() * W, y0 = r() * H, sp = 20 + r() * 60, s = 1 + r() * 2.5; const y = (y0 - t * sp) % H; ctx.globalAlpha = 0.08 + r() * 0.18; ctx.fillRect(x, y < 0 ? y + H : y, s, s); }
  ctx.restore();
}
function floor(a = 1) { groundP(VY, a, 40, W - 40); }
function cone(x, a = 1, w = 200) { coneP(x, a, w, VY); }
function goldGlow(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(245,196,81,0.55)'); g.addColorStop(1, 'rgba(245,196,81,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
function diamond(x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.shadowColor = GOLD; ctx.shadowBlur = 25; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-40, -12); ctx.lineTo(-22, -34); ctx.lineTo(22, -34); ctx.lineTo(40, -12); ctx.lineTo(0, 40); ctx.closePath(); ctx.moveTo(-40, -12); ctx.lineTo(40, -12); ctx.moveTo(-22, -34); ctx.lineTo(-8, -12); ctx.lineTo(0, 40); ctx.lineTo(8, -12); ctx.lineTo(22, -34); ctx.stroke(); ctx.restore(); }
function rays(x, y, a, t, col = '255,255,255') { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.15); for (let k = 0; k < 14; k++) { ctx.rotate(Math.PI * 2 / 14); const g = ctx.createLinearGradient(0, 0, 0, -900); g.addColorStop(0, `rgba(${col},${0.16 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.lineTo(14, 0); ctx.fill(); } ctx.restore(); }
function bar(x, y, w, h, col, a = 1) { if (a <= 0 || h <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.globalAlpha *= 0.25; ctx.fillRect(x - w / 2 + 8, y - h + 8, w - 16, h - 16); ctx.restore(); }
function block(x, y, w, h, col, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a; ctx.fillStyle = col === GOLD ? 'rgba(60,44,10,0.95)' : 'rgba(18,18,20,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = col === GOLD ? 26 : 10; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }

/* ---------- Symbole: springen herein (zu groß → Einrasten), schweben leicht, farbiger Ring ---------- */
function sym(kind, x, y, r, t, t0, col = WH, o = {}) {
  if (t < t0) return; r *= 1.35; const p = prog(t, t0, t0 + 0.28, 'back'), out = o.t1 ? 1 - prog(t, o.t1, o.t1 + 0.25) : 1; const a = clamp(p * 2) * out * (o.a ?? 1); if (a <= 0) return;
  const fy = y + Math.sin((t - t0) * 2.2 + x * 0.01) * (o.float ?? 8);
  ctx.save(); ctx.translate(x, fy); const sc = lerp(0.3, 1, p); ctx.scale(sc, sc);
  if (o.ring !== false) { ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,10,11,0.88)'; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
  SCOL = col === WH ? null : col; icon(kind, 0, 0, r * 0.62, a); SCOL = null; ctx.restore();
  // kleiner Ring-Impuls beim Erscheinen
  const lt = t - t0; if (lt < 0.4 && o.ping !== false) { ctx.save(); ctx.globalAlpha = (1 - lt / 0.4) * 0.6 * out; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, fy, r * (1 + lt * 2.5), 0, 7); ctx.stroke(); ctx.restore(); }
}
// aufsteigende €-Zeichen (Geldregen nach oben)
function euroRise(x, y, t, t0, t1, col = GOLD, n = 14, spread = 160) { if (t < t0) return; const r = rng(31); for (let i = 0; i < n; i++) { const st = t0 + r() * (t1 - t0), d = t - st, dx = (r() - 0.5) * spread, sp = 260 + r() * 260, sz = 26 + r() * 26; if (d < 0 || d > 1.2) continue; text('€', x + dx + Math.sin(d * 5 + i) * 20, y - d * sp, { size: sz, w: 900, color: col, alpha: 1 - d / 1.2, glow: col, glowSize: 14 }); } }

/* ---------- Glitch: horizontale Streifen des fertigen Bildes versetzen ---------- */
function glitch(t, amt) {
  if (amt <= 0) return; const r = rng(Math.floor(t * 30) * 13 + 1);
  for (let k = 0; k < 7; k++) { const y = Math.floor(r() * H), h = 20 + Math.floor(r() * 90), dx = (r() - 0.5) * 120 * amt; ctx.drawImage(cv, 0, y, W, h, dx, y, W, h); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 * amt; ctx.fillStyle = r() < 0.5 ? '#ff0033' : '#00e5ff'; ctx.fillRect(0, Math.floor(r() * H), W, 6 + r() * 30); ctx.restore();
}

function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
  let s = 0; for (let i = 0; i < SENT.length; i++) if (t >= (i ? SENT[i] - 0.05 : 0)) s = i;
  const lt = t - (s ? SENT[s] - 0.05 : 0);
  // Zoom-Punch beim Schnitt + auf jedem Schlagwort, kurzer Shake bei starken Treffern
  let z = 1 + 0.1 * (s ? 1 - E.out(clamp(lt / 0.35)) : 0), sx = 0, sy = 0;
  for (const [h, g] of HITS) { const d = t - h; if (d < 0 || d > 0.3) continue; z += 0.035 * g * Math.exp(-d * 14); if (g > 0.9) { const a = 12 * Math.exp(-d * 16); sx += a * Math.sin(d * 90); sy += a * Math.cos(d * 70); } }
  ctx.save(); ctx.translate(CX + sx, 1060 + sy); ctx.scale(z, z); ctx.translate(-CX, -1060);
  VS[s](t);
  ctx.restore();
  vigP(0.85);
  // Blitz beim Schnitt
  if (s && lt < 0.14) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - lt / 0.14)})`; ctx.fillRect(0, 0, W, H); }
  // Glitch kurz nach starken Treffern und an den Schnitten
  let gA = s && lt < 0.1 ? 1 - lt / 0.1 : 0; for (const [h, g] of HITS) { const d = t - h; if (g > 0.9 && d >= 0 && d < 0.12) gA = Math.max(gA, 1 - d / 0.12); }
  glitch(t, gA);
  keyword(t); // nur das große Schlagwort – keine zweite Untertitelzeile
  if (typeof SERIES === "function") SERIES(t);
  grainP(t, 0.045);
  // Schwarzblende am Ende
  const fo = prog(t, DUR - 0.6, DUR); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

/* ---------- zusätzliche Symbole ---------- */
function lineStyle(col, lw = 5, a = 1) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
function magnifier(x, y, s, col = GOLD, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineStyle(col, 7, a); ctx.fillStyle = 'rgba(12,12,13,0.6)'; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(44, 44); ctx.lineTo(100, 100); ctx.stroke(); ctx.restore(); }
function dumbbell(x, y, s, col = WH, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineStyle(col, 5, a); ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke(); for (const sx of [-1, 1]) { ctx.beginPath(); ctx.roundRect(sx * 26 - (sx > 0 ? 0 : 12), -18, 12, 36, 3); ctx.roundRect(sx * 38 - (sx > 0 ? 0 : 8), -11, 8, 22, 3); ctx.stroke(); } ctx.restore(); }
function phoneI(x, y, s, col = WH, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineStyle(col, 5, a); ctx.beginPath(); ctx.roundRect(-20, -34, 40, 68, 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(6, -26); ctx.stroke(); ctx.restore(); }
function bubbleI(x, y, s, col = WH, a = 1, dots = 0) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineStyle(col, 5, a); ctx.fillStyle = 'rgba(12,12,13,0.85)'; ctx.beginPath(); ctx.roundRect(-60, -42, 120, 76, 22); ctx.moveTo(-24, 34); ctx.lineTo(-38, 58); ctx.lineTo(-4, 34); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; for (let k = 0; k < 3; k++) { const b = Math.max(0, Math.sin(dots * 7 - k * 0.9)); ctx.beginPath(); ctx.arc(-26 + k * 26, -4 - b * 8, 7, 0, 7); ctx.fill(); } ctx.restore(); }
// symbolischer Kreis mit eigenem Zeichen (fn zeichnet bei 0,0)
function symFn(fn, x, y, r, t, t0, col = WH, o = {}) {
  if (t < t0) return; r *= 1.35; const p = prog(t, t0, t0 + 0.28, 'back'), out = o.t1 ? 1 - prog(t, o.t1, o.t1 + 0.25) : 1, a = clamp(p * 2) * out; if (a <= 0) return;
  const fy = y + Math.sin((t - t0) * 2.2 + x * 0.01) * (o.float ?? 8);
  ctx.save(); ctx.translate(x, fy); ctx.scale(lerp(0.3, 1, p), lerp(0.3, 1, p)); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,10,11,0.88)'; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; fn(r / 60); ctx.restore();
}
// CTA-Bild: Sprechblase tippt, Pfeil zeigt auf den Kommentar-Knopf rechts
function ctaScene(t, t0, tC, col = GOLD) {
  const a = prog(t, t0, t0 + 0.3, 'back');
  bubbleI(CX - 60, 1020, 2.4 * a, col, clamp(a), t);
  if (t > tC) {
    const p = prog(t, tC, tC + 0.45, 'out'); ctx.save(); lineStyle(col, 9, 1); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -t * 60;
    const x0 = CX + 140, y0 = 1080, cx = lerp(x0, 820, p), cy = lerp(y0, 990, p), ex = lerp(x0, 948, p), ey = lerp(y0, 1162, p); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke(); ctx.setLineDash([]);
    // Pfeilspitze genau am Linienende, ausgerichtet an der Tangente der Kurve
    if (p > 0.9) { ctx.globalAlpha = clamp((p - 0.9) * 10); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.translate(ex, ey); ctx.rotate(Math.atan2(ey - cy, ex - cx) - Math.PI / 2); ctx.beginPath(); ctx.moveTo(-22, -30); ctx.lineTo(0, 0); ctx.lineTo(22, -30); ctx.stroke(); }
    ctx.restore();
    const pulse = 0.5 + 0.5 * Math.sin(t * 9); ctx.save(); ctx.globalAlpha = 0.5 * pulse * p; lineStyle(col, 4); ctx.beginPath(); ctx.arc(1015, 1185, 55 + pulse * 10, 0, 7); ctx.stroke(); ctx.restore();
  }
}
