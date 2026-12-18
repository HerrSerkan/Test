// ===== Baukasten „Stadt der Gewinner“ =====
// Alles, was in jeder Folge wiederkommt: Gebäudetypen, Stadt-Layout aus stand.js, Tor, Bewohnerzähler,
// leere Baustelle, Normalien (graue Nachbarstadt), Schilder. Eine neue Folge braucht nur noch scene.js + Text.

const GREY_D = '#2a2b2e', GREY_L = '#6b6d72';

// --- Gebäudetypen: Umriss (Pfad) + Fenster + Dach-Extras. Maße relativ zu Breite w / Höhe h.
const TYPEN = {
  haus:       { w: 170, h: 200, roof: 'gable' },
  turm:       { w: 120, h: 420, roof: 'antenna' },
  halle:      { w: 200, h: 210, roof: 'pediment', cols: 4 },
  kuppel:     { w: 190, h: 200, roof: 'dome' },
  fabrik:     { w: 200, h: 190, roof: 'saw', chimney: 1 },
  arena:      { w: 220, h: 150, roof: 'bowl' },
  bibliothek: { w: 200, h: 230, roof: 'pediment', cols: 3 },
  bank:       { w: 180, h: 240, roof: 'pediment', cols: 4 },
  schule:     { w: 190, h: 210, roof: 'gable', bell: 1 },
  labor:      { w: 170, h: 240, roof: 'dome', antenna: 1 },
  studio:     { w: 180, h: 260, roof: 'flat', dish: 1 },
  leuchtturm: { w: 110, h: 400, roof: 'light', taper: 1 },
  park:       { w: 200, h: 140, roof: 'trees' },
  statue:     { w: 120, h: 300, roof: 'statue' },
};

function bldPath(T, w, h) {
  const p = new Path2D(); const tp = T.taper ? w * 0.18 : 0;
  if (T.roof === 'park' || T.roof === 'trees') { p.rect(-w / 2, -16, w, 16); return p; }
  if (T.roof === 'statue') { p.rect(-w / 2, -90, w, 90); return p; }
  p.moveTo(-w / 2, 0); p.lineTo(-w / 2 + tp, -h);
  if (T.roof === 'gable') { p.lineTo(0, -h - w * 0.42); }
  if (T.roof === 'pediment') { p.lineTo(-w / 2 - 12, -h); p.lineTo(0, -h - 60); p.lineTo(w / 2 + 12, -h); }
  if (T.roof === 'dome') { p.arc(0, -h, w / 2, Math.PI, 0); }
  if (T.roof === 'saw') { for (let i = 0; i < 3; i++) { const x0 = -w / 2 + i * w / 3; p.lineTo(x0 + w / 3, -h - 40); p.lineTo(x0 + w / 3, -h); } }
  if (T.roof === 'bowl') { p.quadraticCurveTo(0, -h - 50, w / 2, -h); }
  p.lineTo(w / 2 - tp, -h); p.lineTo(w / 2, 0); p.closePath(); return p;
}

// Ein Gebäude zeichnen. grow 0..1 = Bau-Fortschritt (wächst von unten), lit 0..1 = Fenster leuchten.
function gebaeude(typ, x, base, s, col, o = {}) {
  const T = TYPEN[typ] || TYPEN.haus, w = T.w, h = T.h, grow = o.grow ?? 1, a = o.alpha ?? 1; if (grow <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, base); ctx.scale(s, s);
  ctx.save(); ctx.beginPath(); ctx.rect(-w, -h * 2.2 * grow - 10, w * 2, h * 2.2 * grow + 12); ctx.clip();
  const path = bldPath(T, w, h);
  ctx.fillStyle = 'rgba(14,14,15,0.97)'; ctx.fill(path);
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.shadowColor = col; ctx.shadowBlur = o.glow ?? 18; ctx.stroke(path); ctx.shadowBlur = 0;
  // Fenster
  if (!['trees', 'statue', 'bowl'].includes(T.roof)) {
    ctx.fillStyle = col; const lit = o.lit ?? 1, rows = Math.floor((h - 50) / 44), cols = T.cols || Math.max(2, Math.floor(w / 60));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (T.cols && r === rows - 1) continue; const on = ((r * 7 + c * 3) % 5) !== 0; ctx.globalAlpha = (on ? 0.9 : 0.25) * lit * a; const fx = -w / 2 + (c + 0.5) * w / cols - 9; ctx.fillRect(fx, -h + 30 + r * 44, 18, 22); }
    ctx.globalAlpha = a;
    if (T.cols) { ctx.strokeStyle = col; ctx.lineWidth = 4; for (let c = 0; c < T.cols; c++) { const cx = -w / 2 + (c + 0.5) * w / T.cols; ctx.beginPath(); ctx.moveTo(cx, -8); ctx.lineTo(cx, -h * 0.42); ctx.stroke(); } }
    // Tür
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(-18, -44); ctx.arc(0, -44, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.stroke();
  }
  if (T.roof === 'bowl') { ctx.strokeStyle = col; ctx.lineWidth = 3; for (let r = 1; r < 4; r++) { ctx.beginPath(); ctx.moveTo(-w / 2 + r * 10, -r * 32); ctx.lineTo(w / 2 - r * 10, -r * 32); ctx.stroke(); } }
  if (T.roof === 'trees') { for (let i = 0; i < 3; i++) { const tx = -w / 3 + i * w / 3, th = 70 + (i % 2) * 30; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx, -16); ctx.lineTo(tx, -16 - th); ctx.stroke(); ctx.beginPath(); ctx.arc(tx, -16 - th, 32, 0, 7); ctx.fillStyle = 'rgba(14,14,15,0.97)'; ctx.fill(); ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0; } }
  if (T.roof === 'statue') { ctx.restore(); ctx.restore(); pawn(x, base - 90 * s, { s: 1.1 * s, col, glowCol: col, arm: 160, alpha: a * clamp(grow * 2 - 0.8) }); ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, base); ctx.scale(s, s); ctx.save(); }
  if (T.roof === 'antenna' || T.antenna) { ctx.strokeStyle = col; ctx.lineWidth = 4; const top = T.roof === 'dome' ? -h - w / 2 : -h; ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(0, top - 70); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, top - 74, 7, 0, 7); ctx.fill(); }
  if (T.chimney) { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.strokeRect(w / 2 - 50, -h - 110, 28, 110); }
  if (T.bell) { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.strokeRect(-20, -h - w * 0.42 - 50, 40, 50); }
  if (T.dish) { ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(w / 4, -h - 10, 28, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  if (T.roof === 'light') { ctx.fillStyle = col; ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t_now * 4)); ctx.fillRect(-26, -h - 46, 52, 46); }
  ctx.restore();
  // Icon-Plakette an der Fassade
  if (o.icon && grow > 0.85) { ctx.save(); const ih = T.roof === 'trees' ? -80 : T.roof === 'statue' ? -45 : -h * 0.62; ctx.translate(0, ih); ctx.globalAlpha = a * clamp((grow - 0.85) / 0.15); ctx.fillStyle = 'rgba(10,10,11,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.stroke(); SCOL = col; icon(o.icon, 0, 0, 20, 1); SCOL = null; ctx.restore(); }
  ctx.restore();
  // Baugerüst-Linien, solange gebaut wird
  if (grow < 1) { ctx.save(); ctx.globalAlpha = a * (1 - grow); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.strokeRect(x - w * s / 2 - 10, base - h * s - 10, w * s + 20, h * s + 10); ctx.restore(); }
}
let t_now = 0;

// Namensschild unter/über einem Gebäude
function schild(x, y, str, col = GOLD, a = 1, size = 24) {
  if (a <= 0) return; const w = textW(str, size, 900) + 40;
  ctx.save(); ctx.globalAlpha *= clamp(a); ctx.fillStyle = 'rgba(10,10,11,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 10; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.9, w, size * 1.8, 8); ctx.fill(); ctx.stroke(); ctx.restore();
  text(str, x, y + 1, { size, w: 900, color: col, alpha: clamp(a) });
}

// --- Stadt-Layout: neueste Gebäude vorne, ältere wandern in hintere Reihen (kleiner, dunkler).
const REIHEN = [{ xs: [180, 400, 620, 830], s: 1, a: 1, y: 0 }, { xs: [290, 510, 730], s: 0.72, a: 0.55, y: -150 }, { xs: [180, 400, 620, 830], s: 0.52, a: 0.35, y: -260 }];
function stadtSlots(n) {
  const out = []; let left = n, r = 0;
  while (left > 0 && r < REIHEN.length) { const R = REIHEN[r], k = Math.min(left, R.xs.length); for (let i = 0; i < k; i++) out.push({ x: R.xs[i], s: R.s, a: R.a, dy: R.y }); left -= k; r++; }
  return out; // Index 0 = neuestes
}
// Zeichnet die Stadt aus STADT.gebaeude (stand.js). o.bis = nur Gebäude bis Folge X, o.neu = {grow} für das neueste, o.alpha = Gesamt-Deckkraft
function stadt(t, o = {}) {
  t_now = t;
  const L = STADT.gebaeude.filter(g => g.folge <= (o.bis ?? 999)); const slots = stadtSlots(L.length);
  const order = L.map((g, i) => ({ g, slot: slots[L.length - 1 - i], newest: i === L.length - 1 }));
  order.sort((A, B) => A.slot.s - B.slot.s);
  for (const { g, slot, newest } of order) {
    const grow = newest && o.neu ? o.neu.grow : 1;
    gebaeude(g.typ, slot.x, VY + slot.dy, slot.s, g.farbe || GOLD, { grow, alpha: slot.a * (o.alpha ?? 1), icon: g.icon });
    if (slot.s === 1 && (o.schilder ?? 1)) schild(slot.x, VY + 46, g.name, g.farbe || GOLD, (o.alpha ?? 1) * (newest && o.neu ? clamp(o.neu.grow * 3 - 2) : 1), 18);
  }
  return slots;
}

// Leere Baustelle mit „?“ (für die Abstimmung am Ende jeder Folge)
function baustelle(x, t, a = 1, col = GOLD, w = 170, h = 230) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 40; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.strokeRect(x - w / 2, VY - h, w, h); ctx.restore();
  text('?', x, VY - h / 2, { size: 110, w: 900, color: col, alpha: a * (0.7 + 0.3 * Math.sin(t * 5)) });
}

// Stadttor mit Schild
function tor(x, t, a = 1, label = 'STADT DER GEWINNER') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.shadowColor = GOLD; ctx.shadowBlur = 22;
  ctx.beginPath(); ctx.moveTo(x - 260, VY); ctx.lineTo(x - 260, VY - 380); ctx.moveTo(x + 260, VY); ctx.lineTo(x + 260, VY - 380); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 300, VY - 380); ctx.quadraticCurveTo(x, VY - 470, x + 300, VY - 380); ctx.stroke(); ctx.restore();
  schild(x, VY - 330, label, GOLD, a, 34);
}

// Bewohner-Zähler
function bewohner(x, y, n, a = 1, col = GOLD) {
  if (a <= 0) return; text('BEWOHNER', x, y - 75, { size: 30, w: 800, ls: 6, color: '#bbb', alpha: a }); text(String(n), x, y + 20, { size: 140, w: 900, color: col, alpha: a });
}

// --- Normalien: graue Nachbarstadt der Ausreden
const NORM_HAEUSER = [[640, 80, 140], [740, 90, 180], [840, 70, 120], [540, 70, 110], [450, 90, 150]];
function normalien(t, o = {}) {
  const a = o.alpha ?? 1; if (a <= 0) return;
  for (const [x, w, h] of NORM_HAEUSER) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = GREY_D; ctx.strokeStyle = GREY_L; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(x - w / 2, VY - h, w, h); ctx.moveTo(x - w / 2 - 6, VY - h); ctx.lineTo(x, VY - h - 34); ctx.lineTo(x + w / 2 + 6, VY - h); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#3d3f44'; ctx.fillRect(x - 12, VY - 40, 24, 40); ctx.restore(); }
  if (o.schild !== 0) schild(o.sx ?? 650, VY - 260, 'NORMALIEN', '#9a9ba0', a, 30);
}
// Ausreden-Sprechblase (grau/rot)
function ausrede(x, y, str, a = 1, col = RD) {
  if (a <= 0) return; const w = textW(str, 30, 900) + 50; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(lerp(0.5, 1, clamp(a)), lerp(0.5, 1, clamp(a)));
  ctx.fillStyle = 'rgba(20,20,22,0.96)'; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(-w / 2, -36, w, 72, 20); ctx.moveTo(-14, 36); ctx.lineTo(-24, 64); ctx.lineTo(8, 36); ctx.fill(); ctx.stroke(); ctx.restore();
  text(str, x, y + 1, { size: 30, w: 900, color: col, alpha: clamp(a) });
}
