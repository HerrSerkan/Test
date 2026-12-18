// Gemeinsame Bausteine im hellen Figuren-Stil (Querformat 1920×1080, monochrom mit weißem Glühen)
const WT = (i, k = 0) => WORDS[SI[i] + k][1];
const SEND = i => (i + 1 < SENT.length ? SENT[i + 1] : DUR);
const GY = 900;
const WH = '#f2f2f2', DIMC = '#7d7f84';

/* ---------- Hintergrund ---------- */
function bgP(t, o = {}) {
  ctx.fillStyle = '#0b0b0c'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 0.5, 60, W / 2, H * 0.5, W * 0.62);
  g.addColorStop(0, 'rgba(48,48,50,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (o.grid !== false) { // feines Punktraster
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let y = 30; y < H; y += 46) for (let x = 30; x < W; x += 46) ctx.fillRect(x, y, 2, 2);
  }
}
function vigP(a = 0.8) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function grainP(t, a = 0.03) { const r = rng(Math.floor(t * 30) + 7); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 500; i++) { ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H, 2, 2); } ctx.restore(); }
function groundP(y = GY, a = 1, x0 = 0, x1 = W) { ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([14, 10]); ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore(); }
function coneP(x, a = 1, w = 230, y = GY) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.filter = 'blur(24px)';
  const g = ctx.createLinearGradient(0, 0, 0, y); g.addColorStop(0, 'rgba(255,255,255,0.16)'); g.addColorStop(1, 'rgba(255,255,255,0.06)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x - w * 0.32, -30); ctx.lineTo(x + w * 0.32, -30); ctx.lineTo(x + w, y + 30); ctx.lineTo(x - w, y + 30); ctx.closePath(); ctx.fill();
  const f = ctx.createRadialGradient(x, y, 5, x, y, w * 1.2); f.addColorStop(0, 'rgba(255,255,255,0.18)'); f.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(x, y, w * 1.2, 46, 0, 0, 7); ctx.fill(); ctx.restore();
}
function cam(cx, cy, z, fn) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); }
function fadeIn(t, t0, d = 0.25) { const k = 1 - prog(t, t0, t0 + d, 'out'); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); } }
function glowDot(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }

/* ---------- Figur: Kopf + glockenförmiger Körper + dicke Arme ---------- */
// o: s (Größe), col, glow, arm (Winkel rechter Arm in Grad, 0 = nach unten, 90 = waagerecht, 150 = hoch), armL, f (Blickrichtung ±1), alpha, sit
function pawn(x, y, o = {}) {
  const s = o.s || 1, col = o.col || WH, f = o.f || 1;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(x, y); ctx.scale(s * f, s);
  if (o.glow !== 0) { ctx.shadowColor = o.glowCol || 'rgba(255,255,255,0.85)'; ctx.shadowBlur = o.glow ?? 26; }
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  const bh = o.sit ? 66 : 84;
  // Körper
  ctx.beginPath(); ctx.moveTo(-17, -bh); ctx.bezierCurveTo(-30, -bh + 6, -34, -30, -38, 0); ctx.lineTo(38, 0); ctx.bezierCurveTo(34, -30, 30, -bh + 6, 17, -bh); ctx.quadraticCurveTo(0, -bh - 8, -17, -bh); ctx.fill();
  // Kopf
  ctx.beginPath(); ctx.arc(0, -bh - 30, 23, 0, 7); ctx.fill();
  // Arme
  ctx.lineWidth = 15;
  const arm = (a, sx) => { if (a == null) return; const L = 52; const ax = sx * Math.sin(a * D2R) * L, ay = Math.cos(a * D2R) * L; ctx.beginPath(); ctx.moveTo(sx * 18, -bh + 12); ctx.lineTo(sx * 18 + ax, -bh + 12 + ay); ctx.stroke(); };
  arm(o.arm, 1); arm(o.armL, -1);
  ctx.restore();
  return { head: [x, y - (bh + 30) * s], hand: o.arm != null ? [x + f * s * (18 + Math.sin(o.arm * D2R) * 52), y + s * (-bh + 12 + Math.cos(o.arm * D2R) * 52)] : null };
}

/* ---------- Beschriftung ---------- */
function pill(x, y, str, a, o = {}) {
  if (a <= 0) return; const size = tsz(o.size || 22); ctx.save(); ctx.translate(x, y); const sc = lerp(0.75, 1, E.back(clamp(a))); ctx.scale(sc, sc); ctx.globalAlpha *= clamp(a * 1.6);
  ctx.font = `800 ${size}px M`; ctx.letterSpacing = '4px'; const w = ctx.measureText(str).width + size * 2.0, h = size * 1.9;
  ctx.fillStyle = '#f4f4f4'; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#1d1d1f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 2, 2); ctx.restore();
}
const fmt = v => Math.round(v).toLocaleString('de-DE') + ' €';
function counter(x, y, label, value, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  text(label, x, y - (o.size || 64) * 0.78, { size: (o.size || 64) * 0.3, w: 800, ls: 5, color: '#cfcfd2', align: o.align || 'left' });
  text(typeof value === 'number' ? fmt(value) : value, x, y, { size: o.size || 64, w: 900, glow: 'rgba(255,255,255,0.45)', glowSize: 22, align: o.align || 'left', color: o.color || '#fff' });
  ctx.restore();
}
function title(str, x, y, t, t0, o = {}) { if (t < t0) return; const p = prog(t, t0, t0 + 0.45, 'out'); text(str, x, y, { size: o.size || 60, w: 900, ls: 4, alpha: p, blur: (1 - p) * 8, glow: 'rgba(255,255,255,0.6)', glowSize: 30 }); }

/* ---------- Requisiten ---------- */
let SCOL = null; // optionale Linienfarbe für Symbole
function strokeStyle(a = 1, lw = 4) { ctx.strokeStyle = SCOL || WH; ctx.lineWidth = lw; ctx.shadowColor = SCOL || 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 12; ctx.globalAlpha *= a; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
// Icons (Strichzeichnung, Mittelpunkt x,y, Größe r)
function icon(kind, x, y, r = 22, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); strokeStyle(a, Math.max(2, r * 0.13)); const k = r;
  ctx.beginPath();
  switch (kind) {
    case 'code': ctx.moveTo(-k * .35, -k * .5); ctx.lineTo(-k * .8, 0); ctx.lineTo(-k * .35, k * .5); ctx.moveTo(k * .35, -k * .5); ctx.lineTo(k * .8, 0); ctx.lineTo(k * .35, k * .5); ctx.moveTo(k * .15, -k * .6); ctx.lineTo(-k * .15, k * .6); break;
    case 'cam': ctx.roundRect(-k * .8, -k * .45, k * 1.6, k * 1.05, k * .15); ctx.moveTo(k * .3, 0); ctx.arc(0, k * .07, k * .3, 0, 7); ctx.moveTo(-k * .3, -k * .45); ctx.lineTo(-k * .2, -k * .65); ctx.lineTo(k * .2, -k * .65); ctx.lineTo(k * .3, -k * .45); break;
    case 'mic': ctx.roundRect(-k * .25, -k * .75, k * .5, k * .9, k * .25); ctx.moveTo(-k * .5, -k * .05); ctx.quadraticCurveTo(-k * .5, k * .45, 0, k * .45); ctx.quadraticCurveTo(k * .5, k * .45, k * .5, -k * .05); ctx.moveTo(0, k * .45); ctx.lineTo(0, k * .75); break;
    case 'chart': ctx.moveTo(-k * .75, -k * .7); ctx.lineTo(-k * .75, k * .7); ctx.lineTo(k * .75, k * .7); ctx.moveTo(-k * .5, k * .3); ctx.lineTo(-k * .1, -k * .1); ctx.lineTo(k * .15, k * .15); ctx.lineTo(k * .6, -k * .45); break;
    case 'music': ctx.moveTo(-k * .25, k * .45); ctx.lineTo(-k * .25, -k * .6); ctx.lineTo(k * .55, -k * .75); ctx.lineTo(k * .55, k * .3); ctx.moveTo(-k * .25, -k * .25); ctx.lineTo(k * .55, -k * .4); ctx.stroke(); ctx.fillStyle = SCOL || WH; ctx.beginPath(); ctx.ellipse(-k * .45, k * .5, k * .22, k * .16, -0.4, 0, 7); ctx.ellipse(k * .35, k * .35, k * .22, k * .16, -0.4, 0, 7); ctx.fill(); ctx.beginPath(); break;
    case 'pen': ctx.moveTo(-k * .6, k * .6); ctx.lineTo(k * .45, -k * .45); ctx.lineTo(k * .65, -k * .25); ctx.lineTo(-k * .4, k * .8); ctx.lineTo(-k * .7, k * .75); ctx.closePath(); break;
    case 'tool': ctx.moveTo(-k * .6, k * .6); ctx.lineTo(k * .2, -k * .2); ctx.moveTo(k * .2, -k * .2); ctx.arc(k * .4, -k * .4, k * .28, 2.4, 2.4 + 5); break;
    case 'key': ctx.arc(-k * .4, 0, k * .28, 0, 7); ctx.moveTo(-k * .12, 0); ctx.lineTo(k * .75, 0); ctx.moveTo(k * .5, 0); ctx.lineTo(k * .5, k * .25); ctx.moveTo(k * .7, 0); ctx.lineTo(k * .7, k * .25); break;
    case 'bulb': ctx.arc(0, -k * .2, k * .55, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(k * .25, k * .55); ctx.lineTo(-k * .25, k * .55); ctx.closePath(); ctx.moveTo(-k * .22, k * .75); ctx.lineTo(k * .22, k * .75); ctx.moveTo(-k * .12, k * .3); ctx.lineTo(-k * .12, -k * .1); ctx.lineTo(k * .12, -k * .1); ctx.lineTo(k * .12, k * .3); break;
    case 'warn': ctx.moveTo(0, -k * .75); ctx.lineTo(k * .8, k * .6); ctx.lineTo(-k * .8, k * .6); ctx.closePath(); ctx.moveTo(0, -k * .25); ctx.lineTo(0, k * .15); ctx.moveTo(0, k * .37); ctx.lineTo(0, k * .4); break;
    case 'dollar': ctx.arc(0, 0, k * .8, 0, 7); ctx.stroke(); text('€', 0, 2, { size: k * 1.0, w: 900, color: SCOL || WH }); ctx.beginPath(); break;
    case 'heart': ctx.moveTo(0, k * .6); ctx.bezierCurveTo(-k * .9, 0, -k * .5, -k * .75, 0, -k * .3); ctx.bezierCurveTo(k * .5, -k * .75, k * .9, 0, 0, k * .6); break;
    case 'star': for (let i = 0; i < 10; i++) { const rr = i % 2 ? k * .35 : k * .75, an = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); break;
    case 'target': ctx.arc(0, 0, k * .75, 0, 7); ctx.moveTo(k * .4, 0); ctx.arc(0, 0, k * .4, 0, 7); ctx.moveTo(k * .1, 0); ctx.arc(0, 0, k * .1, 0, 7); break;
    case 'q': ctx.stroke(); text('?', 0, 2, { size: k * 1.3, w: 900, color: SCOL || WH }); ctx.beginPath(); break;
  }
  ctx.stroke(); ctx.restore();
}
const ICONS = ['tool', 'cam', 'pen', 'code', 'mic', 'chart', 'music', 'pen', 'tool', 'cam', 'tool', 'code', 'mic', 'chart', 'music'];
function circIcon(kind, x, y, r, a = 1) { if (a <= 0) return; ctx.save(); strokeStyle(a, 3); ctx.fillStyle = 'rgba(10,10,10,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); icon(kind, x, y, r * 0.62, a); }
// Karte mit kleiner Figur und Icon
function card(x, y, w, h, kind, a = 1, o = {}) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const s = o.pop != null ? lerp(0.6, 1, E.back(clamp(o.pop))) : 1; ctx.scale(s, s); strokeStyle(a * (o.pop != null ? clamp(o.pop * 2) : 1), 3);
  ctx.fillStyle = 'rgba(14,14,15,0.9)'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.restore();
  const pa = a * (o.pop != null ? clamp(o.pop * 2) : 1); const sc = (o.pop != null ? lerp(0.6, 1, E.back(clamp(o.pop))) : 1);
  pawn(x, y - h * 0.06 * sc, { s: w / 260 * sc, glow: 8, alpha: pa * 0.9 });
  if (kind) icon(kind, x, y + h * 0.26 * sc, w * 0.15 * sc, pa);
}
function xBadge(x, y, a, r = 16) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const s = E.back(clamp(a)); ctx.scale(s, s); strokeStyle(1, 3); ctx.fillStyle = '#0b0b0c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); const k = r * 0.42; ctx.beginPath(); ctx.moveTo(-k, -k); ctx.lineTo(k, k); ctx.moveTo(k, -k); ctx.lineTo(-k, k); ctx.stroke(); ctx.restore(); }
function okBadge(x, y, a, r = 16) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); const s = E.back(clamp(a)); ctx.scale(s, s); ctx.fillStyle = WH; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#111'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * .42, 0); ctx.lineTo(-r * .1, r * .32); ctx.lineTo(r * .45, -r * .3); ctx.stroke(); ctx.restore(); }
// Gebäude mit Fensterraster (h wächst von unten), lit 0..1 Anteil beleuchteter Fenster
function building(x, w, h, a = 1, o = {}) {
  if (a <= 0 || h <= 2) return; const y = o.y ?? GY; ctx.save(); strokeStyle(a, o.lw || 3); ctx.fillStyle = 'rgba(12,12,13,0.95)';
  ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  const cols = o.cols || Math.max(2, Math.round(w / 26)), cw = (w - 12) / cols, r = rng(o.seed || 5), rows = Math.floor((h - 10) / (cw * 1.15));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const on = r() < (o.lit ?? 0.55); ctx.fillStyle = on ? 'rgba(245,245,245,0.92)' : 'rgba(255,255,255,0.13)'; ctx.fillRect(x - w / 2 + 6 + i * cw + cw * 0.15, y - 8 - (j + 1) * cw * 1.15 + cw * 0.15, cw * 0.7, cw * 0.8); }
  ctx.restore();
}
function house(x, w, a = 1, y = GY) { if (a <= 0) return; ctx.save(); strokeStyle(a, 3); ctx.fillStyle = 'rgba(14,14,15,0.95)'; const h = w * 0.75; ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - w / 2, y - h * 0.62); ctx.lineTo(x + w / 2, y - h * 0.62); ctx.stroke(); ctx.strokeRect(x - w * 0.12, y - h * 0.38, w * 0.24, h * 0.38); ctx.restore(); }
function crane(x, y, h, a = 1, hook = 0) {
  if (a <= 0) return; ctx.save(); strokeStyle(a, 3); const top = y - h;
  ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x - 10, top); ctx.moveTo(x + 10, y); ctx.lineTo(x + 10, top);
  for (let yy = y; yy > top; yy -= 22) { ctx.moveTo(x - 10, yy); ctx.lineTo(x + 10, yy - 22); }
  ctx.moveTo(x - 240, top); ctx.lineTo(x + 70, top); ctx.moveTo(x - 240, top + 14); ctx.lineTo(x + 70, top + 14);
  for (let xx = x - 240; xx < x + 70; xx += 22) { ctx.moveTo(xx, top + 14); ctx.lineTo(xx + 22, top); }
  ctx.moveTo(x, top); ctx.lineTo(x, top - 40); ctx.lineTo(x - 200, top); ctx.moveTo(x, top - 40); ctx.lineTo(x + 70, top);
  ctx.stroke(); ctx.fillStyle = WH; ctx.fillRect(x + 50, top + 14, 30, 22);
  const hx = x - 120 - hook * 60; ctx.beginPath(); ctx.moveTo(hx, top + 14); ctx.lineTo(hx, top + 60); ctx.arc(hx + 8, top + 60, 8, Math.PI, Math.PI * 2.6, true); ctx.stroke(); ctx.restore();
}
function coins(x, y, n, a = 1) { if (a <= 0) return; ctx.save(); strokeStyle(a, 3); ctx.fillStyle = '#e9e9ea'; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.ellipse(x, y - i * 9, 26, 9, 0, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore(); }
function bill(x, y, rot, a = 1, s = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); strokeStyle(a, 2.5); ctx.fillStyle = 'rgba(230,230,230,0.92)'; ctx.beginPath(); ctx.roundRect(-26, -13, 52, 26, 3); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.stroke(); ctx.restore(); }
function desk(x, a = 1, y = GY) { if (a <= 0) return; ctx.save(); strokeStyle(a, 5); ctx.beginPath(); ctx.moveTo(x - 70, y - 92); ctx.lineTo(x + 110, y - 92); ctx.moveTo(x + 95, y - 92); ctx.lineTo(x + 95, y); ctx.moveTo(x - 50, y - 92); ctx.lineTo(x - 50, y); ctx.stroke(); ctx.restore(); }
function arrowPath(pts, a, p) { // gestrichelte Bahn, bis Anteil p gezeichnet
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([8, 9]); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.5; ctx.beginPath(); const n = Math.max(1, Math.floor(pts.length * p)); ctx.moveTo(...pts[0]); for (let i = 1; i < n; i++) ctx.lineTo(...pts[i]); ctx.stroke(); ctx.restore();
}
function qbez(p0, p1, p2, u) { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; return [a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]; }
function bezPts(p0, p1, p2, n = 60) { const r = []; for (let i = 0; i <= n; i++) r.push(qbez(p0, p1, p2, i / n)); return r; }
