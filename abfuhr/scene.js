// „Die Abfuhr“ – Querformat 1920×1080. Zeiten aus words.js (WORDS, SENT).
const SI = SENT.map(s => WORDS.findIndex(w => Math.abs(w[1] - s) < 1e-6));
const WT = (i, k = 0) => WORDS[SI[i] + k][1];
const GY = 930, GREY = '#8c8f96';
function fadeBlock(t, t1, fn, d = 0.25) { const k = prog(t, t1, t1 + d, 'io'); if (k >= 1) return; ctx.save(); ctx.globalAlpha *= 1 - k; if (k > 0) ctx.filter = `blur(${k * 12}px)`; fn(); ctx.restore(); }

/* ---------------- Grundbausteine ---------------- */
const BOKEH = (() => { const r = rng(3), a = []; for (let i = 0; i < 26; i++) a.push({ x: r() * W, y: r() * H, r: 10 + r() * 34, a: 0.02 + r() * 0.04, v: 3 + r() * 6 }); return a; })();
function bg(t) {
  ctx.fillStyle = '#030303'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * 0.55, 40, W / 2, H * 0.55, W * 0.6); g.addColorStop(0, 'rgba(36,36,38,0.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const b of BOKEH) { ctx.fillStyle = `rgba(255,255,255,${b.a})`; ctx.beginPath(); ctx.arc((b.x + t * b.v) % W, b.y, b.r, 0, 7); ctx.fill(); }
}
function ground(y = GY, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.restore(); }
function cone(x, a = 1, w = 200) {
  ctx.save(); ctx.globalAlpha *= a; ctx.filter = 'blur(20px)'; const g = ctx.createLinearGradient(0, 0, 0, GY);
  g.addColorStop(0, 'rgba(255,255,255,0.13)'); g.addColorStop(1, 'rgba(255,255,255,0.05)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x - w * 0.35, -20); ctx.lineTo(x + w * 0.35, -20); ctx.lineTo(x + w, GY + 20); ctx.lineTo(x - w, GY + 20); ctx.closePath(); ctx.fill();
  const f = ctx.createRadialGradient(x, GY, 5, x, GY, w * 1.2); f.addColorStop(0, 'rgba(255,255,255,0.14)'); f.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(x, GY, w * 1.2, 40, 0, 0, 7); ctx.fill(); ctx.restore();
}
function grain(t, a = 0.035) { const r = rng(Math.floor(t * 30) + 3); ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 600; i++) { ctx.fillStyle = r() > 0.5 ? '#fff' : '#000'; ctx.fillRect(r() * W, r() * H, 2, 2); } ctx.restore(); }
function vig(a = 0.75) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

const hero = (x, y, p, o = {}) => figure(x, y, p, { s: o.s || 1, glow: o.glow ?? 30, f: o.f || 1, alpha: o.alpha, sy: o.sy });
function girl(x, y, p, o = {}) {
  const r = figure(x, y, p, { s: o.s || 0.94, col: o.col || GREY, glow: o.glow ?? 0, f: o.f || -1, alpha: o.alpha ?? 1, glowCol: o.glowCol });
  const s = o.s || 0.94, f = o.f || -1; ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.fillStyle = o.col || GREY; if (o.glow) { ctx.shadowColor = o.glowCol || 'rgba(255,255,255,0.8)'; ctx.shadowBlur = o.glow; }
  ctx.beginPath(); ctx.arc(r.head[0] - f * -22 * s, r.head[1] - 18 * s, 13 * s, 0, 7); ctx.fill(); ctx.restore(); return r;
}
const HIP = { ...POSE.stand, aRs: 30, aRe: -95, aLs: -8 }; // Hand in der Hüfte
const STOP = { lean: 0, head: 0, aLs: -90, aLe: 0, aRs: 90, aRe: 0, lLh: 10, lLk: 0, lRh: -10, lRk: 0 }; // Arme abweisend
const TALK = { ...POSE.stand, aRs: 55, aRe: -35 };
const CHEER = { lean: 0, head: -8, aLs: -160, aLe: 15, aRs: 160, aRe: -15, lLh: 14, lLk: 0, lRh: -14, lRk: 0 };
const WIDE = { lean: 0, head: -6, aLs: -120, aLe: 0, aRs: 120, aRe: 0, lLh: 18, lLk: 0, lRh: -18, lRk: 0 };
function runPose(ph) { const s = Math.sin(ph), c = Math.cos(ph); return { lean: 16, head: -4, aLs: -60 * s, aLe: 75, aRs: 60 * s, aRe: 75, lLh: 46 * s + 8, lLk: -Math.max(0, -c) * 90 - 14, lRh: -46 * s + 8, lRk: -Math.max(0, c) * 90 - 14 }; }

// Texte
function cap(str, x, y, t, t0, o = {}) { // kleine, gesperrte Überschrift, Buchstabe für Buchstabe
  if (t < t0) return; ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.font = `700 ${o.size || 30}px M`; ctx.letterSpacing = (o.ls ?? 9) + 'px'; ctx.textBaseline = 'middle';
  const tw = ctx.measureText(str).width; let cx = x - tw / 2;
  [...str].forEach((ch, i) => { const p = E.out(clamp((t - t0 - i * 0.025) / 0.2)); const w = ctx.measureText(ch).width; if (p > 0) { ctx.save(); ctx.globalAlpha *= p * 0.85; ctx.fillStyle = '#e8e8ea'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 8; ctx.fillText(ch, cx, y + (1 - p) * 6); ctx.restore(); } cx += w; });
  ctx.restore();
}
function big(str, x, y, t, t0, o = {}) { // große Zeile, Wort für Wort aus Unschärfe
  if (t < t0) return; const red = o.red, size = o.size || 92; const p = prog(t, t0, t0 + 0.28, 'out');
  text(str, x, y, { size, w: 900, color: red ? '#ff3346' : '#fff', glow: red ? 'rgba(255,30,50,0.95)' : 'rgba(255,255,255,0.55)', glowSize: red ? 34 : 26, alpha: (o.alpha ?? 1) * clamp(p * 1.7), scale: lerp(1.18, 1, p), blur: (1 - p) * 10, align: o.align || 'center' });
}
function rpill(x, y, str, a, o = {}) {
  if (a <= 0) return; const size = o.size || 26, red = o.red !== false; ctx.save(); ctx.translate(x, y); const s = lerp(0.6, 1, E.back(clamp(a))); ctx.scale(s, s); ctx.globalAlpha *= clamp(a * 1.5);
  ctx.font = `800 ${size}px M`; ctx.letterSpacing = '2px'; const w = ctx.measureText(str).width + size * 1.6, h = size * 1.7;
  ctx.fillStyle = red ? '#ff3346' : '#f4f4f6'; ctx.shadowColor = red ? 'rgba(255,30,50,0.95)' : 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 26; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = red ? '#fff' : '#222'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 2); ctx.restore();
}
function xMark(x, y, a, r = 22, ring = 0) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); const s = E.back(clamp(a)); ctx.scale(s, s); ctx.globalAlpha *= clamp(a * 2);
  ctx.fillStyle = '#ff3346'; ctx.shadowColor = 'rgba(255,30,50,0.95)'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.17; ctx.lineCap = 'round'; const k = r * 0.38; ctx.beginPath(); ctx.moveTo(-k, -k); ctx.lineTo(k, k); ctx.moveTo(k, -k); ctx.lineTo(-k, k); ctx.stroke();
  if (ring > 0) { ctx.globalAlpha *= 1 - ring; ctx.strokeStyle = '#ff3346'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r * (1.3 + ring * 1.4), 0, 7); ctx.stroke(); }
  ctx.restore();
}
function check(x, y, a, r = 18) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(E.back(clamp(a)), E.back(clamp(a))); ctx.fillStyle = '#ff3346'; ctx.shadowColor = 'rgba(255,30,50,0.95)'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.4, 0); ctx.lineTo(-r * 0.1, r * 0.3); ctx.lineTo(r * 0.42, -r * 0.3); ctx.stroke(); ctx.restore(); }
// Sprechblase: lines = [[text, farbe]...] pro Zeile
function bubble(x, y, lines, a, o = {}) {
  if (a <= 0) return; const size = o.size || 26; ctx.save(); ctx.translate(x, y); const s = lerp(0.7, 1, E.back(clamp(a))); ctx.scale(s, s); ctx.globalAlpha *= clamp(a * 1.6);
  ctx.font = `800 ${size}px M`; ctx.letterSpacing = '1px'; const lw = Math.max(...lines.map(l => ctx.measureText(l.map(p => p[0]).join('')).width)); const w = lw + size * 1.6, h = lines.length * size * 1.25 + size * 1.0;
  ctx.fillStyle = 'rgba(8,8,9,0.92)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,255,255,0.55)'; ctx.shadowBlur = 14;
  const tx = o.tail ?? -w * 0.3; ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, 18); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 12, -2); ctx.lineTo(tx - 16, 26); ctx.lineTo(tx + 14, -2); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - 12, 0); ctx.lineTo(tx - 16, 26); ctx.lineTo(tx + 14, 0); ctx.stroke();
  ctx.shadowBlur = 0; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => { const lwid = ctx.measureText(l.map(p => p[0]).join('')).width; let cx = -lwid / 2; const yy = -h + size * 0.5 + (i + 0.5) * size * 1.25 + 2;
    for (const [str, col] of l) { ctx.fillStyle = col || '#fff'; if (col) { ctx.shadowColor = 'rgba(255,30,50,0.9)'; ctx.shadowBlur = 14; } ctx.fillText(str, cx, yy); ctx.shadowBlur = 0; cx += ctx.measureText(str).width; } });
  ctx.restore();
}
function redRing(x, y, r, a, lt = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(255,40,60,0.85)'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,30,50,0.9)'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, r * lerp(1.3, 1, E.out(clamp(lt / 0.3))), 0, 7); ctx.stroke(); ctx.restore(); }
function footRing(x, a, w = 110) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,40,60,0.85)'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,30,50,0.9)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.ellipse(x, GY + 4, w, 20, 0, 0, 7); ctx.stroke(); ctx.restore(); }
function dots(x0, x1, y, a, t) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(255,255,255,0.75)'; const n = Math.floor((x1 - x0) / 16); for (let i = 0; i < n; i++) { const u = i / n; if (u > a * 1.2) break; ctx.beginPath(); ctx.arc(x0 + i * 16, y, 2.6, 0, 7); ctx.fill(); } ctx.restore(); }
function cam(cx, cy, z, fn) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore(); }

/* ======================= 1  Heute Abend: raus, hübscheste Frau ======================= */
function sTonight(t) {
  bg(t); const tF = WT(0, 7), pan = kf(t, [[0, 0], [0.9, 0], [tF, 820, 'io']]);
  const z = kf(t, [[0, 1.35], [0.9, 1.35], [tF, 1.0, 'io']]);
  cam(700 + pan, 760, z, () => {
    cone(560, 1 - prog(t, 1, 2)); ground();
    // Tür
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 12; ctx.strokeRect(470, GY - 380, 190, 380);
    const op = prog(t, 0, 0.5, 'out'); ctx.beginPath(); ctx.moveTo(470, GY - 380); ctx.lineTo(470 + 30 * op, GY - 360); ctx.lineTo(470 + 30 * op, GY - 20); ctx.lineTo(470, GY); ctx.stroke(); ctx.restore();
    const hx = lerp(560, 860, prog(t, 0.2, 1.6, 'io')); hero(hx, GY, t < 1.6 && t > 0.2 ? walkPose(t * 9) : POSE.stand, { s: 1.0 });
    // Menge
    const xs = [1140, 1270, 1400, 1530, 1660, 1790, 1920];
    xs.forEach((x, i) => { const isG = i === 4; if (isG) girl(x, GY, POSE.stand, { col: lerp(0, 1, prog(t, tF, tF + 0.4)) > 0.5 ? '#f2f2f4' : GREY, glow: t > tF + 0.2 ? 24 : 0, s: 0.94 }); else (i % 3 === 1 ? girl : (a, b, c, d) => figure(a, b, c, { s: 0.94, col: GREY, glow: 0, f: -1, alpha: 0.85 }))(x, GY, POSE.stand, { s: 0.94, alpha: 0.85 }); });
    const lt = t - tF; redRing(1660, GY - 170, 230, prog(t, tF, tF + 0.2), lt); footRing(1660, prog(t, tF + 0.1, tF + 0.4));
  });
  fadeBlock(t, tF - 0.35, () => cap('HEUTE ABEND', W / 2, 150, t, WT(0, 1)), 0.25);
  cap('DIE HÜBSCHESTE FRAU IM RAUM', W / 2, 240, t, tF);
}
/* ======================= 2  Direkt auf sie zu ======================= */
function sApproach(t) {
  bg(t); const t0 = SENT[1], t2 = SENT[2];
  cam(960, 700, 1.25, () => {
    cone(lerp(560, 900, prog(t, t0, t2)), 0.9); ground();
    const hx = lerp(560, 1030, prog(t, t0 + 0.2, t2 - 0.1, 'io')), walking = t < t2 - 0.1;
    hero(hx, GY, walking ? walkPose((t - t0) * 9) : TALK, { s: 1.0 });
    girl(1250, GY, POSE.stand, {});
    dots(hx + 50, 1210, GY - 300, prog(t, t0 + 0.1, t0 + 0.6), t);
    footRing(1250, prog(t, t0, t0 + 0.4), 90);
    bubble(hx + 60, GY - 430, [[['DARF ICH DICH']], [['ZUM ESSEN EINLADEN?']]], prog(t, t2, t2 + 0.3), { size: 34, tail: -90 });
  });
  fadeBlock(t, t2 - 0.1, () => cap('DIREKT AUF SIE ZU', W / 2, 210, t, WT(1, 1)), 0.3);
}
/* ======================= 3  Welcher Spruch auch immer – benutz ihn ======================= */
function sLine(t) {
  bg(t); const t0 = SENT[3];
  big('JEDER SPRUCH', W / 2, 470, t, WT(3, 2), { size: 128 });
  big('BENUTZ IHN.', W / 2, 610, t, WT(3, 7), { size: 128, red: true });
}
/* ======================= 4  Was dir einfällt – sag es ======================= */
function sNatural(t) {
  bg(t); const t0 = SENT[4], tS = WT(4, 5);
  cam(960, 720, 1.25, () => {
    cone(700, 0.9); ground();
    const r = hero(700, GY, TALK, { s: 1.0 }); girl(1250, GY, POSE.stand, { alpha: 0.9 });
    // Gedanken-Kästchen steigen auf
    for (let i = 0; i < 5; i++) { const ti = t0 + 0.35 + i * 0.32, u = prog(t, ti, ti + 0.3, 'out'); if (u <= 0) continue; const x = 770 + i * 34, y = GY - 460 - i * 28;
      ctx.save(); ctx.globalAlpha = u * (1 - prog(t, tS + 0.4, tS + 0.9)) * 0.85; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.roundRect(x - 26, y - 13, 52, 26, 13); ctx.stroke(); ctx.restore(); }
    rpill(900, GY - 640, 'SAG ES', prog(t, tS - 0.05, tS + 0.25), { red: false, size: 30 });
  });
  cap('WAS AUCH IMMER DIR EINFÄLLT', W / 2, 150, t, WT(4, 1));
}
/* ======================= 5  Abgewiesen ======================= */
function sRejected(t) {
  bg(t); const t0 = SENT[5], tR = WT(5, 5);
  cam(960, 720, 1.2, () => {
    cone(700, 0.7); ground();
    const back = prog(t, tR, tR + 0.6, 'out');
    hero(lerp(700, 640, back), GY, lerpObj(TALK, { ...POSE.stand, lean: -8, head: -10 }, back), { s: 1.0 });
    girl(1250, GY, lerpObj(POSE.stand, STOP, prog(t, tR - 0.1, tR + 0.25, 'out')), {});
    rpill(1040, GY - 560, 'ABGEWIESEN', prog(t, tR, tR + 0.3), { size: 36 });
    xMark(1300, GY - 640, prog(t, tR + 0.2, tR + 0.5), 26, prog(t, tR + 0.3, tR + 0.9));
  });
}
/* ======================= 6/7  Direkt ins Gesicht – Hau ab ======================= */
function sFace(t) {
  bg(t); const t0 = SENT[6], t7 = SENT[7], tC = WT(7, 2);
  const z = kf(t, [[t0, 1.55], [t7, 1.35], [t7 + 0.4, 1.0, 'io']]);
  cam(960, 700, z, () => {
    cone(780, 0.8); ground();
    hero(780, GY, POSE.stand, { s: 1.05 }); girl(1150, GY, HIP, { s: 1.0 });
    dots(820, 1110, GY - 330, prog(t, t0 + 0.2, t0 + 0.8) * (1 - prog(t, t7, t7 + 0.3)), t);
  });
  fadeBlock(t, t7 - 0.1, () => cap('DIREKT INS GESICHT', W / 2, 200, t, WT(6, 3)), 0.3);
  if (t > t7 - 0.05) bubble(1240, 330, [[['HAU AB, ']], [['DU '], ['WIDERLING.', t > tC ? '#ff3346' : null]]], prog(t, t7, t7 + 0.3), { size: 44, tail: -110 });
}
/* ======================= 8  Gut. Das musst du erleben. ======================= */
function sGood(t) {
  bg(t); const t0 = SENT[8];
  big('GUT.', W / 2, 400, t, t0, { size: 96, red: true });
  big('DAS MUSST DU', W / 2, 510, t, WT(8, 1), { size: 96 });
  big('ERLEBEN.', W / 2, 620, t, WT(8, 4), { size: 96 });
}
/* ======================= 9/10  Die Abfuhr essen ======================= */
function sMeal(t) {
  bg(t); const t0 = SENT[9], tA = WT(9, 3), tE = WT(9, 4), t10 = SENT[10];
  cam(900, 700, 1.2, () => {
    cone(600, 0.8); ground();
    // Tisch + Stuhl
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(640, GY - 250); ctx.lineTo(1320, GY - 250); ctx.moveTo(680, GY - 250); ctx.lineTo(680, GY); ctx.moveTo(1280, GY - 250); ctx.lineTo(1280, GY); ctx.stroke();
    ctx.strokeRect(480, GY - 140, 110, 140); ctx.restore();
    // Teller
    ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(820, GY - 254); ctx.lineTo(1040, GY - 254); ctx.stroke(); ctx.restore();
    // essender Sitzender
    const eat = t > t10 ? Math.max(0, Math.sin((t - t10) * 7)) : 0;
    figure(540, GY - 140 + 176, { ...POSE.sit, aRs: lerp(60, 95, eat), aRe: lerp(30, -60, eat), lean: 4 }, { s: 0.95, glow: 28 });
    // Glocke hebt sich
    const lift = prog(t, tA - 0.35, tA + 0.15, 'io'); ctx.save(); ctx.translate(930, GY - 258 - lift * 260); ctx.globalAlpha = 1 - prog(t, tA + 0.15, tA + 0.5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(0, 0, 100, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -106, 9, 0, 7); ctx.stroke(); ctx.restore();
    // Abfuhr-Teller: X werden „gegessen“
    const eaten = t > t10 ? Math.floor((t - t10) / ((WT(10, 7) + 0.4 - t10) / 4)) : 0;
    rpill(930, GY - 360, 'ABFUHR', prog(t, tA, tA + 0.3) * (1 - prog(t, WT(10, 7), WT(10, 7) + 0.4)), { size: 34 });
    for (let i = 0; i < 4; i++) { if (i < eaten) continue; xMark(870 + i * 40, GY - 285, prog(t, tA + 0.1 + i * 0.08, tA + 0.35 + i * 0.08), 16, prog(t, tA + 0.2 + i * 0.08, tA + 0.8 + i * 0.08)); }
  });
  cap('DAS KÖSTLICHSTE ESSEN DEINES LEBENS', W / 2, 170, t, WT(10, 3));
}
/* ======================= 11  So wirst du ein Mann ======================= */
function sMan(t) {
  bg(t); const t0 = SENT[11], tM = WT(11, 4);
  cam(960, 650, 1.3, () => {
    cone(960, 1); ground();
    const c = prog(t, tM - 0.15, tM + 0.2, 'out');
    hero(960, GY - Math.sin(c * Math.PI) * 30, lerpObj(POSE.stand, CHEER, c), { s: 1.0 });
    if (c > 0) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r0 = 220 + c * 20; ctx.globalAlpha = c * (0.6 + 0.4 * Math.sin(t * 6 + i)); ctx.beginPath(); ctx.moveTo(960 + Math.cos(a) * r0, GY - 190 + Math.sin(a) * r0); ctx.lineTo(960 + Math.cos(a) * (r0 + 40), GY - 190 + Math.sin(a) * (r0 + 40)); ctx.stroke(); } ctx.restore(); }
    footRing(960, c, 110);
    rpill(960, GY - 560, 'SO WIRST DU EIN MANN', prog(t, tM, tM + 0.3), { red: false, size: 28 });
  });
}
/* ======================= 12  Ein paar Wochen später: Kalender ======================= */
function calendar(x, y, n, s = 1, a = 1, label = 'TAGE SPÄTER') {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 14; ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.roundRect(-110, -110, 220, 220, 16); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-110, -62); ctx.lineTo(110, -62); ctx.moveTo(-55, -128); ctx.lineTo(-55, -94); ctx.moveTo(55, -128); ctx.lineTo(55, -94); ctx.stroke();
  ctx.shadowBlur = 6; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '700 17px M'; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, -86);
  ctx.letterSpacing = '0px'; ctx.fillStyle = '#fff'; ctx.shadowBlur = 20; ctx.font = '900 100px M'; ctx.fillText(String(n), 0, 22); ctx.restore();
}
function sWeeks(t) {
  bg(t); const t0 = SENT[12], t13 = SENT[13], tW = WT(13, 3), t13x = WT(13, 6), tEnd = SENT[14];
  const n = Math.round(lerp(1, 14, prog(t, t0 + 0.15, t13 + 0.35, 'in')));
  const k = prog(t, tW - 0.3, tW + 0.3, 'io');
  calendar(lerp(960, 200, k), lerp(540, 470, k), n, lerp(1.25, 0.75, k), 1 - k * 0.55 - prog(t, t13x - 0.3, t13x) * 0.4);
  cap('EIN PAAR WOCHEN SPÄTER', lerp(960, 200, k), lerp(760, 670, k), t, WT(12, 2), { alpha: 1 - k * 0.6, size: lerp(30, 20, k) });
  // Handy mit Nachrichten
  const pa = prog(t, tW - 0.2, tW + 0.2), px = lerp(900, lerp(700, 560, prog(t, t13x - 0.4, t13x, 'io')), E.out(pa));
  if (pa > 0) { ctx.save(); ctx.globalAlpha = pa; ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 14; ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.beginPath(); ctx.roundRect(px - 115, 290, 230, 400, 26); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(px - 22, 306); ctx.lineTo(px + 22, 306); ctx.stroke();
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = '700 14px M'; ctx.textAlign = 'center'; ctx.fillText('DM', px, 336);
    for (let i = 0; i < 3; i++) { const u = prog(t, tW + 0.1 + i * 0.25, tW + 0.3 + i * 0.25); if (u > 0) { ctx.globalAlpha = pa * u; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(px - 80 + (i % 2) * 20, 370 + i * 56, 140, 38, 12); ctx.stroke(); } }
    ctx.restore(); }
  // 12 Absagen, dann die 13.
  for (let i = 0; i < 12; i++) { const ti = tW + 0.35 + i * ((t13x - 0.2 - tW - 0.35) / 12); xMark(1180 + (i % 4) * 92, 360 + Math.floor(i / 4) * 92, prog(t, ti, ti + 0.2), 26, prog(t, ti + 0.05, ti + 0.6)); }
  const a13 = prog(t, t13x - 0.1, t13x + 0.25); if (a13 > 0) { ctx.save(); ctx.globalAlpha = a13; ctx.translate(1318, 650); ctx.scale(E.back(a13), E.back(a13)); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,255,255,0.9)'; ctx.shadowBlur = 16; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '900 32px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('13', 0, 2); ctx.restore(); }
  cap('DIE 13. HÜBSCHE FRAU', 1318, 750, t, t13x + 0.1, { size: 26 });
}
/* ======================= 14/15  Endlich: Ja. ======================= */
function sYes(t) {
  bg(t); const t0 = SENT[14], tJ = WT(14, 1), t15 = SENT[15];
  cam(960, 650, 1.2, () => {
    const c = prog(t, tJ + 0.05, tJ + 0.35, 'out');
    cone(760, 0.5 + 0.5 * c); ground();
    const p = c < 1 ? lerpObj(POSE.stand, WIDE, c) : lerpObj(WIDE, CHEER, prog(t, tJ + 0.35, tJ + 0.7, 'io'));
    hero(760, GY - Math.sin(c * Math.PI) * 40, p, { s: 1.0 });
    girl(1160, GY, POSE.stand, {});
    redRing(760, GY - 190, 210, c * (1 - prog(t, tJ + 0.6, tJ + 1.1) * 0.6), t - tJ);
    footRing(760, c, 110);
    bubble(1220, GY - 470, [[['JA.', '#ff3346']]], prog(t, tJ - 0.05, tJ + 0.25), { size: 62, tail: -30 });
    check(1305, GY - 590, prog(t, tJ + 0.15, tJ + 0.45), 18);
  });
  cap('ENDLICH', 1272, 120, t, t0);
  cap('DU WIRST VERSTEHEN', 560, 120, t, t15);
}
/* ======================= 16  Genau, wovon ich rede ======================= */
function sExactly(t) {
  bg(t); const t0 = SENT[16];
  big('GENAU', W / 2, 400, t, t0 - 0.1, { size: 100, red: true });
  big('WOVON ICH', W / 2, 515, t, t0 + 0.45, { size: 100 });
  big('REDE.', W / 2, 630, t, t0 + 0.95, { size: 100 });
}
/* ======================= 17  Hör auf zu warten – handle ======================= */
function dashedMan(x, y, a) { // gestrichelter, unsicherer Umriss
  ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - 300, 24, 0, 7); ctx.moveTo(x, y - 270); ctx.lineTo(x, y - 160); ctx.moveTo(x, y - 160); ctx.lineTo(x - 14, y); ctx.moveTo(x, y - 160); ctx.lineTo(x + 10, y); ctx.moveTo(x, y - 250); ctx.lineTo(x - 18, y - 170); ctx.moveTo(x, y - 250); ctx.lineTo(x + 10, y - 165); ctx.stroke(); ctx.restore();
}
function sAction(t) {
  bg(t); const t0 = SENT[17], tH = WT(17, 2), lt = t - t0;
  const solid = prog(t, t0 + 0.4, t0 + 0.9);
  const run = prog(t, tH - 0.2, tH + 0.2);
  const x = 860 + Math.max(0, t - (t0 + 0.9)) * lerp(160, 520, run);
  cam(960, 650, 1.3, () => {
    cone(x, 0.9); ground();
    dashedMan(860, GY, 1 - solid);
    if (solid > 0) hero(x, GY - (run > 0.5 ? Math.abs(Math.sin(lt * 12)) * 16 : 0), run > 0.5 ? runPose(lt * 13) : walkPose(lt * 9), { s: 1.0, alpha: solid });
    rpill(x + 20, GY - 470, 'HANDLE.', prog(t, tH, tH + 0.3), { size: 34 });
  });
  fadeBlock(t, tH - 0.1, () => cap('HÖR AUF ZU WARTEN', W / 2, 200, t, t0 + 0.05), 0.3);
}

/* ======================= Ablauf ======================= */
const SCENES = [
  { a: 0, f: sTonight }, { a: SENT[1], f: sApproach }, { a: SENT[3], f: sLine }, { a: SENT[4], f: sNatural }, { a: SENT[5], f: sRejected },
  { a: SENT[6], f: sFace }, { a: SENT[8], f: sGood }, { a: SENT[9], f: sMeal }, { a: SENT[11], f: sMan }, { a: SENT[12], f: sWeeks },
  { a: SENT[14], f: sYes }, { a: SENT[16], f: sExactly }, { a: SENT[17], f: sAction },
];
const XF = document.createElement('canvas'); XF.width = W; XF.height = H; const xc = XF.getContext('2d');
function render(t) {
  ctx.save(); ctx.clearRect(0, 0, W, H);
  let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].a) i = k;
  const S = SCENES[i], lt = t - S.a, TD = 0.35;
  if (i > 0 && lt < TD) { SCENES[i - 1].f(t); const p = lt / TD; xc.clearRect(0, 0, W, H); xc.drawImage(cv, 0, 0); S.f(t); ctx.save(); ctx.globalAlpha = 1 - p; ctx.filter = `blur(${p * 12}px)`; ctx.drawImage(XF, 0, 0); ctx.restore(); }
  else S.f(t);
  vig(0.7); grain(t, 0.03);
  ctx.fillStyle = `rgba(0,0,0,${prog(t, DUR - 0.9, DUR - 0.05, 'io')})`; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
