// „Nur dieses eine Mal“ (Jenga) – Hochformat 1080×1920, Szenen an den Sätzen der Stimme (SENT/WT aus words.js)
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
const WT = (i, k = 0) => WORDS[SI[i] + k][1];
const SEND = i => (i + 1 < SENT.length ? SENT[i + 1] : DUR);
const G = GROUND; // 1600

/* ---------- Text ---------- */
// kleine Kopfzeile aus den Wörtern k0..k1 von Satz i
function hdr(t, i, k0, k1, o = {}) { const ws = []; for (let k = k0; k <= k1; k++) ws.push([WORDS[SI[i] + k][0], WORDS[SI[i] + k][1], o.red && o.red.includes(k) ? 'red' : undefined]); header(ws, o.x ?? 70, o.y ?? 330, t, { size: o.size || 44, align: o.align }); }
const big = (str, y, t, t0, red = false, o = {}) => bigLine(str, 540, y, t, t0, { align: 'center', color: red ? 'red' : 'white', size: o.size || 96, burst: o.burst, from: o.from });
function ghost(str, y, t, t0, t1) { const a = Math.min(prog(t, t0, t0 + 0.3), 1 - prog(t, t1 - 0.3, t1)); if (a <= 0) return; text(str, 540 - (t - t0) * 60, y, { size: 250, w: 900, color: '#c22a3e', alpha: 0.45 * a, glow: 'rgba(255,30,60,0.6)', glowSize: 30 }); }
function alertMarks(x, y, t, t0, d = 0.8) { const a = Math.min(prog(t, t0, t0 + 0.15), 1 - prog(t, t0 + d, t0 + d + 0.2)); if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 14; ctx.lineWidth = 6; ctx.lineCap = 'round'; [-40, 0, 40].forEach(an => { const r = an * D2R; ctx.beginPath(); ctx.moveTo(x + Math.sin(r) * 50, y - Math.cos(r) * 50); ctx.lineTo(x + Math.sin(r) * 80, y - Math.cos(r) * 80); ctx.stroke(); }); ctx.restore(); }

/* ---------- Holzsteine & Turm ---------- */
const TX = 760, ROWS = 16, RH = 44, TW = 270, SW = TW / 3;
function wood(x, y, w, h, label, o = {}) { // x,y = links oben
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  if (o.red) { ctx.fillStyle = 'rgba(60,8,14,0.9)'; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.shadowColor = RED; ctx.shadowBlur = 18; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 5); ctx.fill(); ctx.stroke(); }
  else { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#e9bf86'); g.addColorStop(1, '#bf8a4f'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 5); ctx.fill(); ctx.strokeStyle = 'rgba(120,70,30,0.5)'; ctx.lineWidth = 1.5; for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + 8, y + k * h / 3); ctx.bezierCurveTo(x + w * 0.3, y + k * h / 3 - 3, x + w * 0.6, y + k * h / 3 + 3, x + w - 8, y + k * h / 3); ctx.stroke(); } }
  ctx.restore();
  if (label) text(label, x + w / 2, y + h / 2 + 1, { size: Math.min(18, h * 0.42), w: 900, ls: 1, color: o.red ? '#fff' : '#5a3412', alpha: o.a ?? 1 });
}
function gap(x, y, w, h, a = 1, red = 0) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#120c0b'; ctx.fillRect(x + 2, y + 3, w - 4, h - 6); if (red) { ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.shadowColor = RED; ctx.shadowBlur = 14 * red; ctx.globalAlpha *= red; ctx.strokeRect(x + 3, y + 3, w - 6, h - 6); } ctx.restore(); }
const slotXY = (r, s) => [TX - TW / 2 + s * SW, G - (r + 1) * RH];
// Entnahmen: [Zeit, Reihe, Slot, Label, Ziel: 'pile' | 'fall']
const PULLS = [];
const LBL = { 3: 'TRAINING', 4: 'SCHLAF', 5: 'WAHRHEIT' };
PULLS.push([WT(3, 4), 6, 1, 'TRAINING', 'pile'], [WT(4, 4), 9, 0, 'SCHLAF', 'pile'], [WT(5, 4), 4, 2, 'WAHRHEIT', 'pile'], [WT(7, 3), 11, 1, 'TRAINING', 'pile']);
[[8, 6, [[7, 0], [8, 2], [10, 0], [3, 1], [12, 2]]], [9, 4, [[13, 0], [5, 0], [2, 2], [12, 0]]], [10, 5, [[8, 1], [14, 2], [1, 0], [10, 2]]]].forEach(([i, k, list]) => list.forEach(([r, s], j) => PULLS.push([WT(i, k) + j * 0.22, r, s, null, 'fall'])));
function pileCount(t) { return 2 + PULLS.filter(p => p[4] === 'pile' && t >= p[0] + 0.9).length; }
const PILE_L = ['GYM', 'SCHLAF', 'TRAINING', 'SCHLAF', 'WAHRHEIT', 'TRAINING', 'LÜGE', 'LÜGE'];
function pile(t, n, o = {}) { for (let k = 0; k < n; k++) wood(40 + (k % 2) * 8, G - (k + 1) * 40, 200, 40, k < 2 ? ['GYM', 'SCHLAF'][k] : PILE_L[k], { red: o.red && t >= o.red + k * 0.06 }); }
// Turm zeichnen. state: missing set ("r,s"), redGlow, tilt (Grad), ghost
function tower(t, missing, o = {}) {
  ctx.save(); if (o.tilt) { ctx.translate(TX + TW / 2, G); ctx.rotate(o.tilt * D2R); ctx.translate(-(TX + TW / 2), -G); }
  for (let r = 0; r < ROWS; r++) for (let s = 0; s < 3; s++) { const [x, y] = slotXY(r, s); const key = r + ',' + s;
    if (missing.has(key)) gap(x, y, SW, RH, 1, o.redGaps || 0); else wood(x, y, SW, RH, o.labels && o.labels[key], { red: o.red && o.red(r, s) }); }
  ctx.restore();
}
function missingAt(t) { const m = new Set(); for (const p of PULLS) if (t >= p[0] + 0.15) m.add(p[1] + ',' + p[2]); return m; }
// gezogener Stein im Flug
function flying(t) { for (const [tp, r, s, label, dest] of PULLS) { const lt = t - tp; if (lt < 0 || lt > 1.4) continue; const [x, y] = slotXY(r, s);
  if (dest === 'pile') { const p1 = prog(lt, 0, 0.45, 'out'), p2 = prog(lt, 0.45, 0.9, 'io'); const n = pileCount(tp); const px = lerp(x, x - 150, p1), py = y; const tx = 40, ty = G - (n + 1) * 40; if (lt < 0.9) wood(lerp(px, tx, p2), lerp(py, ty, p2) - Math.sin(p2 * Math.PI) * 120, lerp(SW, 200, p2), lerp(RH, 40, p2), label); }
  else { const p = prog(lt, 0, 1.2, 'in'); if (p < 1) { ctx.save(); const cx = x + SW / 2 + (s === 0 ? -1 : 1) * p * 180, cy = y + RH / 2 + p * p * (G - y); ctx.translate(cx, cy); ctx.rotate(p * (s === 0 ? -3 : 3)); wood(-SW / 2, -RH / 2, SW, RH, null, { a: 1 - prog(p, 0.85, 1) }); ctx.restore(); } } } }
function stage(t, o = {}) { bg(t); groundLine(G, 0, W, 0.9); }

/* ---------- Figur ---------- */
const PULL = { lean: 4, head: 0, aLs: 60, aLe: 20, aRs: 86, aRe: 6, lLh: 18, lLk: 0, lRh: -10, lRk: 0 };
const BEND = { lean: 40, head: 10, aLs: 70, aLe: 10, aRs: 80, aRe: 4, lLh: 30, lLk: -30, lRh: -6, lRk: -10 };
const HANDS = { lean: 0, head: 6, aLs: -150, aLe: -70, aRs: 150, aRe: 70, lLh: 14, lLk: 0, lRh: -14, lRk: 0 };
const SHRUG = { lean: 0, head: 0, aLs: -100, aLe: -40, aRs: 100, aRe: 40, lLh: 10, lLk: 0, lRh: -10, lRk: 0 };
const UP = { lean: -2, head: -6, aLs: -10, aLe: 4, aRs: 150, aRe: 10, lLh: 6, lLk: 0, lRh: -6, lRk: 0 };
function hero(x, p, o = {}) { return figure(x, G, p, { s: o.s || 1.05, alpha: o.alpha }); }
// Ziehbewegung um Zeitpunkt tp (Hand zum Turm, zurück)
function pullPose(t, tp, low = false) { const k = Math.min(prog(t, tp - 0.35, tp, 'out'), 1 - prog(t, tp + 0.4, tp + 0.8, 'io')); return lerpObj(POSE.stand, low ? BEND : PULL, k); }

/* ======== 0–1  Intro: Jenga-Raum (blauer Gitterraum, 3D-Anmutung) ======== */
function blueRoom(t, z) {
  const vx = 540, vy = 820; ctx.fillStyle = '#1e5bd0'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(vx, vy, 50, vx, vy, 1300); g.addColorStop(0, 'rgba(90,150,255,0.55)'); g.addColorStop(1, 'rgba(0,10,60,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  const fy = 1180; // Bodenkante der Rückwand
  for (let k = -14; k <= 14; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 46, fy); ctx.lineTo(vx + k * 46 * 9, H + 400); ctx.stroke(); }
  for (let k = 0; k < 14; k++) { const y = fy + Math.pow(k / 13, 1.8) * (H - fy + 200); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.globalAlpha = 0.55; for (let k = -14; k <= 14; k++) { ctx.beginPath(); ctx.moveTo(vx + k * 46, fy); ctx.lineTo(vx + k * 46, -10); ctx.stroke(); } for (let y = fy; y > 0; y -= 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function block3d(x, y, w, h, d, rot = 0, a = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a; const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#f0c891'); g.addColorStop(1, '#c99558'); ctx.fillStyle = '#a87337'; ctx.beginPath(); ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w / 2 + d, -h / 2 - d * 0.5); ctx.lineTo(w / 2 + d, h / 2 - d * 0.5); ctx.lineTo(w / 2, h / 2); ctx.fill(); ctx.fillStyle = '#f6d6a6'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 + d, -h / 2 - d * 0.5); ctx.lineTo(w / 2 + d, -h / 2 - d * 0.5); ctx.lineTo(w / 2, -h / 2); ctx.fill(); ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = 'rgba(110,60,20,0.45)'; ctx.lineWidth = 1.5; ctx.strokeRect(-w / 2, -h / 2, w, h); ctx.restore(); }
const I_ROWS = 15;
function s0(t) {
  const t1 = SENT[1], tf = SENT[1] + 0.1, tn = WT(1, 3);
  blueRoom(t);
  ctx.save(); ctx.translate(540, 1590); ctx.scale(1.5, 1.5); ctx.translate(-560, -1540);
  const bx = 640, by = 1500, bw = 230, bh = 46;
  const fall = prog(t, tf, tf + 0.75, "in");
  const gone = [[3, 0], [6, 0], [9, 0]]; // seitlich gezogene Lücken
  if (t < Math.min(tn, tf + 1.45)) {
    for (let r = 0; r < I_ROWS; r++) { const y = by - r * bh; const ang = fall * (0.9 + r * 0.04) * 1.2; const fx = bx + Math.sin(ang) * (r * bh) * 0.9 + fall * r * 30, fy = by - Math.cos(ang) * (r * bh) * (1 - fall * 0.3) + fall * fall * r * 22;
      const pulled = r === 5 && t > WT(0, 8) - 0.3; const off = pulled ? -prog(t, WT(0, 8) - 0.3, WT(0, 8) + 0.4, 'out') * 160 : 0;
      if (fall > 0.98) { block3d(bx - 220 + (r * 97) % 520, by + 40 - (r % 3) * 30, bw * 0.9, bh, 22, (r * 1.7) % 1.6 - 0.8); continue; }
      block3d(fx + (r % 2 ? 0 : 0) + off * (r === 5 ? 1 : 0), fy, bw, bh, 26, fall * (0.6 + r * 0.05));
    }
  } else { for (let r = 0; r < 13; r++) block3d(bx - 300 + (r * 113) % 640, by + 60 - (r % 3) * 34, bw * 0.9, bh, 22, ((r * 1.7) % 1.6) - 0.8); }
  // Figur
  const pose = t < tf ? lerpObj(POSE.stand, PULL, Math.min(prog(t, 0.2, 0.7), 1 - prog(t, WT(0, 8) + 0.5, WT(0, 8) + 0.9))) : t < tn ? POSE.stand : { lean: 0, head: 0, aLs: 50, aLe: -60, aRs: 50, aRe: -60, lLh: 8, lLk: 0, lRh: -8, lRk: 0 };
  const fxp = t < tn ? 360 : 540;
  const r = figure(fxp, by + 30, pose, { s: t < tn ? 1.0 : 1.2, col: '#0d1f45', glow: 0 });
  if (t >= tn) block3d(540, by - 230 * 1.2 + 120, 300, 60, 26, 0);
  ctx.restore();
  // Wort-für-Wort-Untertitel
  let cur = null; for (let k = SI[0]; k < (SI[2]); k++) if (t >= WORDS[k][1] - 0.02) cur = WORDS[k]; if (cur) { const isL = /letzte/i.test(cur[0]); text(isL ? 'LETZTE' : cur[0].replace(/[,.]/g, ''), 540, 1000, { size: isL ? 130 : 110, w: 900, shadow: true, glow: 'rgba(0,0,0,0.6)', glowSize: 20 }); }
  vignette(0.35);
}

/* ======== 2  Was dein Leben wirklich zerstört … „nur dieses eine Mal“ ======== */
function s2(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const lines = [[0, 2, false], [3, 4, false], [5, 6, false], [7, 8, true], [9, 10, true]];
  lines.forEach(([k0, k1], li) => { let x = 80; for (let k = k0; k <= k1; k++) { const [str, tw] = WORDS[SI[2] + k]; const p = prog(t, tw, tw + 0.2, 'out'); const red = lines[li][2]; ctx.save(); ctx.font = '900 100px M'; const ww = ctx.measureText(str + ' ').width; ctx.restore(); if (p > 0) text(str, x, 640 + li * 128, { size: 100, w: 900, align: 'left', alpha: p, blur: (1 - p) * 6, color: red ? RED : '#fff', glow: red ? RED_GLOW : 'rgba(255,255,255,0.3)', glowSize: red ? 30 : 12 }); x += ww; } });
  stars(t, 0.4);
}

/* ======== 3–10  Turm: nur dieses eine Mal … der Turm wackelt ======== */
function sTower(t) {
  stage(t);
  const m = missingAt(t); const i = SENT.findIndex((s, k) => t < SEND(k)); const tilt = i === 10 ? Math.sin((t - SENT[10]) * 5) * 1.6 * prog(t, SENT[10], SENT[10] + 0.5) + 2.5 * prog(t, SENT[10], SEND(10)) : i === 9 ? 1.0 * prog(t, SENT[9], SEND(9)) : 0;
  tower(t, m, { tilt });
  flying(t);
  pile(t, pileCount(t));
  // Figur
  let p = POSE.stand; for (const pl of PULLS) if (pl[4] === 'pile' && Math.abs(t - pl[0]) < 0.9) p = pullPose(t, pl[0], pl[0] === WT(7, 3));
  if (i === 10) p = lerpObj(POSE.stand, SHRUG, prog(t, WT(10, 6), WT(10, 6) + 0.3) * 0.5);
  hero(400, p);
  // Texte je Satz
  const TXT = {
    3: () => { hdr(t, 3, 0, 3); big('LÄSST DU DAS', 440, t, WT(3, 4)); big('TRAINING AUSFALLEN.', 545, t, WT(3, 7), true, { size: 84 }); },
    4: () => { hdr(t, 4, 0, 3); big('BLEIBST DU WACH', 440, t, WT(4, 4)); big('UND SCROLLST.', 545, t, WT(4, 7), true); },
    5: () => { hdr(t, 5, 0, 3); big('ERZÄHLST DU', 440, t, WT(5, 4)); ghost('EINE LÜGE', 700, t, WT(5, 6), SEND(5)); big('EINE KLEINE LÜGE.', 545, t, WT(5, 6), true, { size: 86 }); },
    6: () => { hdr(t, 6, 0, 2); big('STEHT DER TURM', 440, t, WT(6, 3)); big('NOCH.', 545, t, WT(6, 6)); alertMarks(400, 1235, t, WT(6, 3)); },
    7: () => { if (t < WT(7, 2)) { big('NICHTS', 440, t, SENT[7], false, { burst: true }); big('PASSIERT.', 545, t, WT(7, 1)); } else { hdr(t, 7, 2, 4); big('DEN NÄCHSTEN.', 440, t, WT(7, 5), true); } },
    8: () => { hdr(t, 8, 0, 5); big('EINE WOCHE PAUSE.', 440, t, WT(8, 6), true, { size: 88 }); },
    9: () => { hdr(t, 9, 0, 6); ghost('SCHLAFRHYTHMUS', 700, t, WT(9, 6), SEND(9)); big('SCHLAFRHYTHMUS.', 440, t, WT(9, 7), true, { size: 88 }); },
    10: () => { hdr(t, 10, 0, 6); big('DIE DU AM LEBEN', 440, t, WT(10, 7)); big('HALTEN MUSST.', 545, t, WT(10, 11), true); alertMarks(400, 1235, t, WT(10, 11), 1.2); },
  };
  if (TXT[i]) TXT[i]();
  vignette(0.5);
}

/* ======== 11–12  Hirnscan: jede Lüge → weniger Reaktion, größere Lüge ======== */
function scanner(t, blob, bar, coinsN) {
  const cx = 470, cy = 1250;
  ctx.save(); propStyle(1); ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, 340, 0, 7); ctx.stroke(); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, 290, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 190, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 340, G); ctx.quadraticCurveTo(cx, G - 300, cx + 340, G); ctx.stroke(); ctx.restore();
  // Gehirn
  ctx.save(); ctx.translate(cx, cy); propStyle(1); ctx.lineWidth = 5; ctx.fillStyle = '#0d0d0f'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; ctx.arc(Math.cos(an) * 80, Math.sin(an) * 56, 34, an - 1.2, an + 1.2); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 40; const pr = blob * (34 + Math.sin(t * 9) * 3); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(cx + 6, cy + 4, pr * 2.2, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(cx + 6, cy + 4, pr, 0, 7); ctx.fill(); ctx.restore();
  // Messbalken
  ctx.save(); propStyle(1); ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(880, 980, 46, 520, 23); ctx.stroke(); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(888, 1492 - 504 * bar, 30, 504 * bar, 15); ctx.fill(); ctx.restore();
  for (let k = 0; k < coinsN; k++) { ctx.save(); ctx.fillStyle = '#fff'; ctx.strokeStyle = RED; ctx.lineWidth = 6; ctx.shadowColor = RED; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(170 + k * 10, 930 - k * 10, 38, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); text('€', 170 + k * 10, 932 - k * 10, { size: 40, w: 900, color: RED }); }
}
function sBrain(t) {
  stage(t);
  const t11 = SENT[11], t12 = SENT[12], tg = WT(12, 14);
  const lies = t < t12 ? (t > WT(11, 10) ? 1 : 0) : 1 + Math.floor(prog(t, t12, WT(12, 8)) * 3.5);
  const blob = t < t12 ? 1 : lerp(1, 0.25, prog(t, t12 + 0.3, WT(12, 8), 'io')); const bar = t < t12 ? 0.92 : lerp(0.92, 0.2, prog(t, t12 + 0.3, WT(12, 8), 'io'));
  scanner(t, blob, bar, lies);
  pile(t, 2);
  if (t >= WT(12, 11)) { const p = prog(t, WT(12, 11), tg + 0.3, 'out'); const w = lerp(160, 420, p), h = lerp(50, 110, p); wood(470 - w / 2, G - h, w, h, 'LÜGE', { red: true }); burst(470, G - h / 2, t - tg, 160); }
  if (t < t12) { hdr(t, 11, 0, 6); big('FÜR GELD', 440, t, WT(11, 9)); big('GELOGEN.', 545, t, WT(11, 11), true); }
  else if (t < WT(12, 9)) { hdr(t, 12, 0, 5); big('EIN BISSCHEN', 440, t, WT(12, 6)); big('WENIGER…', 545, t, WT(12, 8)); }
  else { hdr(t, 12, 9, 13); big('GRÖSSER.', 440, t, tg, true, { size: 130 }); }
  vignette(0.5);
}

/* ======== 13–15  66 Tage: Gewohnheit als Übung ======== */
function sDays(t) {
  bg(t);
  const t14 = SENT[14], t15 = SENT[15], tu = WT(15, 11);
  const cols = 6, rows = 12, cw = 150, ch = 58, x0 = 540 - cols * cw / 2, y0 = 820;
  const fill = t < t14 ? 0 : prog(t, t14 - 0.2, WT(14, 5) + 0.1, 'io'); const nF = Math.floor(fill * cols * rows);
  const day = Math.max(1, Math.round(fill * 66));
  const red = t >= tu;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * cols + i, x = x0 + i * cw, y = y0 + j * ch; ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x + 6, y + 6, cw - 12, ch - 12, 6); ctx.stroke(); ctx.restore(); if (k < nF) wood(x + 6, y + 6, cw - 12, ch - 12, null, { red: red && t >= tu + (k % 20) * 0.015 }); }
  if (t >= t14) text('TAG ' + day, x0 + cols * cw - 10, y0 - 40, { size: 50, w: 900, align: 'right', glow: 'rgba(255,255,255,0.4)' });
  if (t < t14) { hdr(t, 13, 0, 4); big('NEUE GEWOHNHEITEN', 440, t, WT(13, 6), false, { size: 80 }); }
  else if (t < t15) { hdr(t, 14, 0, 4); big('66 TAGE.', 470, t, WT(14, 5), true, { size: 150 }); }
  else if (t < WT(15, 9)) { hdr(t, 15, 0, 6, { red: [1, 2, 3, 4] }); big('KEINE PAUSE.', 470, t, WT(15, 7)); }
  else { big('ES IST', 400, t, WT(15, 9)); big('ÜBUNG.', 530, t, tu, true, { size: 150 }); }
  vignette(0.5);
}

/* ======== 16–18  Zusammenbruch – aus dem Nichts? Nein: jeder gezogene Stein ======== */
function collapsed(t, a = 1) { const r = rng(77); for (let k = 0; k < 20; k++) { const x = 560 + r() * 440, rot = (r() - 0.5) * 0.5; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, G - 24 - (k % 4) * 40 * (r() > 0.5 ? 1 : 0)); ctx.rotate(rot); wood(-SW / 2, -RH / 2, SW, RH); ctx.restore(); } }
function sFall(t) {
  stage(t);
  const t16 = SENT[16], tc = WT(16, 3), t18 = SENT[18], tj = WT(18, 6);
  const fall = prog(t, tc - 0.4, tc + 0.8, 'in');
  if (t < tj) {
    if (fall < 1) tower(t, missingAt(SENT[11]), { tilt: lerp(3, 80, fall) }); else collapsed(t);
  } else { // roter Geisterturm: jeder gezogene Stein leuchtet
    const lean = 1 - prog(t, tj, tj + 0.8, 'io'); const m = missingAt(SENT[11]);
    tower(t, new Set(), { tilt: lean * 14, red: (r, s) => m.has(r + ',' + s) && t >= tj + 0.3 + ((r * 3 + s) % 9) * 0.12 });
  }
  pile(t, pileCount(SENT[11]), { red: t >= WT(18, 2) ? WT(18, 2) : null });
  const sh = t > tc && t < tc + 0.6 ? Math.sin(t * 60) * 6 : 0;
  hero(400 + sh, t < tc ? POSE.stand : t < SENT[17] ? HANDS : SHRUG);
  if (t >= tc && t < tc + 0.8) alertMarks(400, 1235, t, tc);
  if (t < SENT[17]) { hdr(t, 16, 0, 2); ghost('ZUSAMMENBRICHT', 700, t, tc, WT(16, 7)); if (t >= WT(16, 4)) { big('KEIN GROSSER', 440, t, WT(16, 7)); big('FEHLER.', 545, t, WT(16, 11), true); } }
  else if (t < t18) { hdr(t, 17, 0, 3); big('WIE AUS', 440, t, WT(17, 4)); big('DEM NICHTS.', 545, t, WT(17, 6), true); }
  else if (t < tj) { hdr(t, 18, 0, 1); big('NIE AUS', 440, t, WT(18, 2)); big('DEM NICHTS.', 545, t, WT(18, 4), true); }
  else { hdr(t, 18, 6, 13); big('EINER NACH', 440, t, WT(18, 14)); big('DEM ANDEREN.', 545, t, WT(18, 16), true); }
  vignette(0.5);
}

/* ======== 19–22  Es funktioniert in beide Richtungen: Steine zurücklegen ======== */
const BACK_GAPS = [[6, 1], [9, 0], [4, 2], [11, 1], [7, 0], [8, 2], [10, 0], [3, 1], [12, 2], [13, 0], [5, 0], [2, 2], [12, 0], [8, 1]];
function sBack(t) {
  stage(t);
  const ins = [[WT(20, 4), 'TRAINING'], [WT(21, 1), 'TRAINING'], [WT(21, 4), 'SCHLAF'], [WT(21, 7), 'WAHRHEIT'], [WT(22, 7), 'ZURÜCK']];
  const m = new Set(BACK_GAPS.map(([r, s]) => r + ',' + s)); const labels = {};
  ins.forEach(([ti, l], k) => { if (t >= ti + 0.1) { const [r, s] = BACK_GAPS[k]; m.delete(r + ',' + s); labels[r + ',' + s] = l; } });
  tower(t, m, { labels });
  // Stein wird hineingeschoben
  let p = POSE.stand; ins.forEach(([ti, l], k) => { const lt = t - ti; if (lt > -0.6 && lt < 0.5) { const [r, s] = BACK_GAPS[k]; const [x, y] = slotXY(r, s); const q = prog(t, ti - 0.6, ti + 0.05, 'out'); if (lt < 0.1) wood(lerp(x - 200, x, q), y, SW, RH, l); p = pullPose(t, ti, k === 4); } });
  const left = 5 - ins.filter(([ti]) => t >= ti).length; pile(t, 2 + left);
  if (t < SENT[20] && t > WT(19, 2)) p = lerpObj(POSE.stand, UP, prog(t, WT(19, 2), WT(19, 2) + 0.3));
  hero(400, p);
  if (t < SENT[20]) { big('ES FUNKTIONIERT', 440, t, WT(19, 2), false, { size: 86 }); big('IN BEIDE RICHTUNGEN.', 545, t, WT(19, 4), true, { size: 80 }); }
  else if (t < SENT[21]) { hdr(t, 20, 0, 4); big('DEN TURM', 440, t, WT(20, 6)); big('STÄRKER.', 545, t, WT(20, 10), true, { size: 110 }); }
  else if (t < SENT[22]) { big('EIN TRAINING.', 400, t, WT(21, 1), false, { size: 80 }); big('EINE FRÜHE NACHT.', 500, t, WT(21, 4), false, { size: 80 }); big('EINE HARTE WAHRHEIT.', 600, t, WT(21, 7), true, { size: 80 }); }
  else { big('HÖR AUF ZU ZIEHEN.', 420, t, WT(22, 1), false, { size: 84 }); big('LEG DEN STEIN ZURÜCK.', 525, t, WT(22, 5), true, { size: 80 }); }
  vignette(0.5);
  const fo = prog(t, DUR - 0.7, DUR); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

const SCENES = [[0, s0], [2, s2], [3, sTower], [11, sBrain], [13, sDays], [16, sFall], [19, sBack]];
// TikTok-Sicherheitsbereich: Bühne leicht verkleinert und nach oben/links gerückt,
// damit unten (Beschreibung) und rechts (Buttons) nichts verdeckt wird. Hintergründe füllen weiter das ganze Bild.
const TT = { s: 0.9, px: 450, py: 300 };
const _fillRect = ctx.fillRect.bind(ctx);
ctx.fillRect = (x, y, w, h) => (x === 0 && y === 0 && w === W && h === H) ? _fillRect(-800, -800, W + 1600, H + 1600) : _fillRect(x, y, w, h);
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); _fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(TT.px, TT.py); ctx.scale(TT.s, TT.s); ctx.translate(-TT.px, -TT.py); let f = SCENES[0][1];
  for (const [i, fn] of SCENES) if (t >= (i === 0 ? 0 : SENT[i] - 0.06)) f = fn;
  f(t); ctx.restore();
}
