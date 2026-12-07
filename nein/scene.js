// "Sie sagte NEIN." – deutsche Version (Idee: @strange.odds), ohne Sprecher, 65 s.
// Split-Screen: oben PANIK (blau), unten LASS ES PASSIEREN (rot). Gleiche Abfuhr, zwei Wege danach.
// Alles über Keyframe-Listen [t, wert] gesteuert (valAt = linear mit Easing, stateAt = Stufe).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 65.0;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const off = document.createElement("canvas"); off.width = W; off.height = H;

const stateAt = (L, t) => { let v = L[0][1]; for (const k of L) if (t >= k[0]) v = k[1]; return v; };
function valAt(L, t, i = 1) {
  if (t <= L[0][0]) return L[0][i];
  for (let k = 1; k < L.length; k++) if (t <= L[k][0]) { const a = L[k - 1], b = L[k]; return lerp(a[i], b[i], easeIO((t - a[0]) / Math.max(1e-6, b[0] - a[0]))); }
  return L[L.length - 1][i];
}
const win = (t, a, b, f = 0.3) => ramp(t, a, a + f) * (1 - ramp(t, b - f, b));

// ------------------------------------------------------------ Keyframes
const PW = 1080, PH = 650, TOPY = 250, BOTY = 910;
// Schauplatz je Hälfte
const TOP = [[0, "party"], [3.0, "close"], [6.0, "party"], [21.0, "small"], [22.3, "party"], [28.0, "close"], [30.0, "party"], [36.4, "outside"], [40.0, "bed"], [43.8, "bedclose"], [47.0, "bed"], [56.4, "window"]];
const BOT = [[0, "party"], [3.0, "close"], [6.0, "party"], [28.0, "close"], [30.0, "party"], [45.0, "cafe"], [47.0, "text"], [50.5, "park"], [53.5, "city"], [56.4, "window"]];
// Bewegung der Figur je Hälfte
const TOP_MOVE = [[0, "stiff"], [3, "stiff"], [11, "stiff2"], [18.3, "stumble"], [19.2, "stiff2"], [22.3, "talk"], [24.0, "stiff"], [26, "stiff"], [30, "stiff"], [32.3, "slump"], [33.0, "walk"], [36.4, "slump"], [40, "phone"]];
const BOT_MOVE = [[0, "free"], [3, "calm"], [6, "free"], [19.0, "wave"], [21.5, "free"], [22.3, "talk"], [24.0, "calm"], [26, "calm"], [30, "free2"], [33, "free"], [41.4, "free2"], [43.2, "phone"], [45, "cheers"], [47, "phone"], [50.5, "walk2"], [53.5, "close2"], [56.4, "close2"]];
const TOP_FACE = [[0, "love"], [3, "panic"], [6, "worried"], [18.3, "shock"], [19.2, "worried"], [24.2, "hope"], [26.0, "shock"], [28, "dizzy"], [30, "worried"], [32.3, "sad"], [40, "sad"], [43.8, "cry"], [47, "sad"]];
const BOT_FACE = [[0, "love"], [3, "calm"], [4.4, "sigh"], [4.9, "smile"], [6, "happy"], [24.2, "hope"], [26.0, "oh"], [28, "calm"], [29, "smile"], [30, "happy"], [41.4, "smile"], [42.3, "love"], [45, "happy"], [47, "love"], [50.5, "happy"], [53.5, "love"]];
const TOP_X = [[0, 300], [33.0, 300], [35.6, 120]];
const GIRL_A = [[0, 1], [32.6, 1], [33.4, 0]];          // erste Person (lila), unten verschwindet sie
const GIRL_TOP_A = [[0, 1], [34.0, 1], [35.0, 0.6]];
const FRIENDS_A = [[33.2, 0], [34.0, 1]];
const NEWGIRL = [[41.2, 0], [41.9, 1]];
const SPARK = [4.8, 5.8];
const SPLIT_TXT = [[0, 3.0, ["SIE SAGTE", "NEIN."], [0, 1]], [47.0, 49.0, ["AM SELBEN", "ABEND"], []], [50.5, 52.0, ["1 WOCHE", "SPÄTER"], []], [53.5, 55.0, ["1 MONAT", "SPÄTER"], []]];
const LABELS = [[3.0, 6.0], [30.0, 32.6]];
const QUEST = [[6.3, 8.4, ["WAS, WENN SIE", "LACHT?"]], [9.0, 11.0, ["WAS, WENN ICH", "ERSTARRE?"]]];
const BOT_TITLE = [[45.0, 47.0, "2. DATE"], [52.0, 53.5, "3. DATE"]];
// Sprechblasen [von, bis, Hälfte (0 oben, 1 unten, 2 beide), wer (b=Junge, g=Mädchen), Inhalt]
const BUBS = [[22.4, 24.0, 0, "b", "~scribble"], [22.4, 24.0, 1, "b", "🙂"], [24.2, 26.0, 2, "g", "❤️?"], [26.0, 28.0, 2, "g", "SORRY."], [30.2, 32.2, 0, "b", "~dots"], [44.0, 45.0, 1, "b", "✅"]];
// Entwürfe im Bett oben [von, bis, Text, durchgestrichen]
const DRAFTS = [[48.0, 49.0, "HI."], [49.0, 50.3, "HEY."], [50.3, 51.0, "HI?"], [51.4, 52.2, "HI."], [52.4, 53.4, "HEY."], [54.2, 55.0, "HI.", true], [55.0, 55.8, "HEY."], [55.8, 56.4, "HI?"]];
const SCROLL = [[40.0, 0], [43.8, 1]];
const END = [59.2, 65.0];
const ENDTXT = [[59.6, "EIN NEIN IST"], [60.4, "EINE UMLEITUNG."]];
let T = 0;

// ------------------------------------------------------------ Figur
const SKIN = "#f6d7b8", HAIR = "#4a2e1c";
function face(kind, t) {
  ctx.fillStyle = "#1a1420"; ctx.strokeStyle = "#1a1420"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const ey = -6, ex = 17, my = 22;
  const dot = (dy = 0, r = 5) => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * ex, ey + dy, r, 0, 7); ctx.fill(); } };
  const big = (pr = 3) => { for (const k of [-1, 1]) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(k * ex, ey, 12, 0, 7); ctx.fill(); ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "#1a1420"; ctx.beginPath(); ctx.arc(k * ex, ey, pr, 0, 7); ctx.fill(); } ctx.lineWidth = 4; };
  const arcs = (up) => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * ex, ey + (up ? 3 : -2), 7, up ? 1.15 * Math.PI : 0.15 * Math.PI, up ? 1.85 * Math.PI : 0.85 * Math.PI); ctx.stroke(); } };
  const brows = (i, o) => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 28, ey - 15 + o); ctx.lineTo(k * 9, ey - 15 + i); ctx.stroke(); } };
  const wob = () => { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; const px = -11 + 22 * u, py = my + Math.sin(u * 9 + t * 16) * 2.5; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); };
  switch (kind) {
    case "love": dot(); ctx.beginPath(); ctx.arc(0, my - 6, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.fillStyle = "rgba(255,110,130,0.45)"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 26, 12, 9, 6, 0, 0, 7); ctx.fill(); } break;
    case "panic": big(2.5); brows(-6, 3); wob(); break;
    case "worried": dot(); brows(-5, 3); wob(); break;
    case "shock": big(2); ctx.beginPath(); ctx.ellipse(0, my, 7, 9, 0, 0, 7); ctx.fill(); break;
    case "dizzy": for (const k of [-1, 1]) { ctx.beginPath(); for (let a = 0; a < 12; a += 0.4) { const r = a * 0.9; const px = k * ex + Math.cos(a + t * 8) * r, py = ey + Math.sin(a + t * 8) * r; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = 2.5; ctx.stroke(); } ctx.lineWidth = 4; wob(); break;
    case "sad": dot(3); brows(-4, 4); ctx.beginPath(); ctx.arc(0, my + 8, 8, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); break;
    case "cry": arcs(false); brows(-5, 4); ctx.beginPath(); ctx.arc(0, my + 8, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = "#8fd6ff"; for (const k of [-1, 1]) { const d = (t * 1.4 + (k > 0 ? 0.5 : 0)) % 1; ctx.beginPath(); ctx.ellipse(k * (ex + 2), ey + 10 + d * 28, 3.5, 6, 0, 0, 7); ctx.fill(); } break;
    case "hope": dot(); brows(-3, 1); ctx.beginPath(); ctx.arc(0, my - 4, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); break;
    case "oh": dot(); ctx.beginPath(); ctx.ellipse(0, my, 5, 6, 0, 0, 7); ctx.fill(); break;
    case "calm": arcs(false); ctx.beginPath(); ctx.moveTo(-7, my); ctx.lineTo(7, my); ctx.stroke(); break;
    case "sigh": arcs(false); ctx.beginPath(); ctx.ellipse(6, my, 5, 4, 0, 0, 7); ctx.stroke(); break;
    case "smile": dot(); ctx.beginPath(); ctx.arc(0, my - 6, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); break;
    case "happy": arcs(true); ctx.beginPath(); ctx.moveTo(-11, my - 6); ctx.quadraticCurveTo(0, my + 10, 11, my - 6); ctx.closePath(); ctx.fill(); break;
    default: dot(); ctx.beginPath(); ctx.moveTo(-7, my); ctx.lineTo(7, my); ctx.stroke();
  }
}
// Pose aus Bewegungsart + Zeit: Winkel 0 = Arm hängt, π = Arm nach oben
function poseOf(move, t, seed = 0) {
  const w = t * 2 * Math.PI * 2.0 + seed;   // ~120 BPM
  const p = { aL: 0.15, aR: 0.15, eL: 0.2, eR: 0.2, lL: 0.08, lR: 0.08, bob: 0, lean: 0, jit: 0, phone: false, cup: false };
  switch (move) {
    case "stiff": Object.assign(p, { aL: 0.35, aR: 0.35, eL: 2.0, eR: 2.0, bob: Math.abs(Math.sin(w / 2)) * 3, jit: 1.5 }); break;
    case "stiff2": Object.assign(p, { aL: 0.4, aR: 0.35 + 0.15 * Math.sin(w), eL: 1.9, eR: 1.8, bob: Math.abs(Math.sin(w / 2)) * 6, lL: 0.1 + 0.05 * Math.sin(w / 2), lR: 0.1 - 0.05 * Math.sin(w / 2) }); break;
    case "stumble": Object.assign(p, { aL: 1.9, aR: 1.2, eL: 0.4, eR: 0.8, lean: -0.35, lL: 0.4, lR: -0.1, bob: 10 }); break;
    case "talk": Object.assign(p, { aL: 0.2, aR: 0.7 + 0.2 * Math.sin(t * 5), eL: 0.2, eR: 1.4 }); break;
    case "slump": Object.assign(p, { aL: 0.05, aR: 0.05, eL: 0.1, eR: 0.1, lean: 0.08 }); break;
    case "walk": { const s = Math.sin(t * 7); Object.assign(p, { aL: 0.1 + 0.25 * s, aR: 0.1 - 0.25 * s, lL: 0.35 * s, lR: -0.35 * s, bob: Math.abs(s) * 5 }); break; }
    case "walk2": { const s = Math.sin(t * 6); Object.assign(p, { aL: 0.1 + 0.25 * s, aR: 0.9, eR: 0.2, lL: 0.3 * s, lR: -0.3 * s, bob: Math.abs(s) * 4 }); break; }
    case "free": Object.assign(p, { aL: 2.5 + 0.45 * Math.sin(w), aR: 2.5 + 0.45 * Math.sin(w + Math.PI), eL: 0.6, eR: 0.6, lL: 0.2 + 0.15 * Math.sin(w), lR: 0.2 - 0.15 * Math.sin(w), bob: Math.abs(Math.sin(w)) * 14, lean: 0.12 * Math.sin(w / 2) }); break;
    case "free2": Object.assign(p, { aL: 0.6 + 0.4 * Math.sin(w), aR: 2.7, eL: 1.5, eR: 0.4, lL: 0.25 * Math.sin(w), lR: -0.25 * Math.sin(w), bob: Math.abs(Math.sin(w)) * 12, lean: 0.1 * Math.sin(w / 2) }); break;
    case "calm": Object.assign(p, { aL: 0.12, aR: 0.12, eL: 0.25, eR: 0.25, bob: Math.sin(t * 2) * 2 }); break;
    case "wave": Object.assign(p, { aL: 0.15, aR: 2.7 + 0.25 * Math.sin(t * 12), eL: 0.2, eR: 0.3 }); break;
    case "phone": Object.assign(p, { aL: 0.45, aR: 0.45, eL: 2.2, eR: 2.2, phone: true }); break;
    case "cheers": Object.assign(p, { aL: 0.2, aR: 1.5 + 0.1 * Math.sin(t * 4), eL: 0.2, eR: 1.3, cup: true }); break;
    case "close2": Object.assign(p, { aL: 0.15, aR: 1.0, eL: 0.2, eR: 0.3, bob: Math.sin(t * 2) * 2 }); break;
  }
  return p;
}
function arm(side, sx, sy, a, e, col, L1 = 62, L2 = 56) {
  const ux = side * Math.sin(a), uy = Math.cos(a);
  const ex = sx + ux * L1, ey = sy + uy * L1;
  const a2 = a + e * (a > Math.PI / 2 ? -1 : 1) * -1;
  const hx = ex + side * Math.sin(a2) * L2 * 1 + (e > 1.5 ? -side * 30 : 0), hy = ey + Math.cos(a2) * L2;
  ctx.strokeStyle = col; ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(hx, hy, 13, 0, 7); ctx.fill();
  return [hx, hy];
}
// Junge, Fußpunkt (x, y), Maßstab s
function guy(x, y, s, o, t) {
  const p = o.pose;
  ctx.save(); ctx.translate(x + (p.jit ? Math.sin(t * 47) * p.jit : 0), y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.translate(0, -p.bob);
  // Beine
  ctx.strokeStyle = "#2a2a3a"; ctx.lineWidth = 28; ctx.lineCap = "round";
  for (const [k, a] of [[-1, p.lL], [1, p.lR]]) { ctx.beginPath(); ctx.moveTo(k * 22, -125); ctx.lineTo(k * 22 + Math.sin(a) * 120 * k, -125 + Math.cos(a) * 120); ctx.stroke(); }
  ctx.fillStyle = "#f2f2f2"; for (const [k, a] of [[-1, p.lL], [1, p.lR]]) { ctx.beginPath(); ctx.ellipse(k * 22 + Math.sin(a) * 120 * k + k * 8, -125 + Math.cos(a) * 120 + 4, 22, 11, 0, 0, 7); ctx.fill(); }
  ctx.rotate(p.lean);
  // Körper
  ctx.fillStyle = o.col; rr(-56, -248, 112, 136, 30); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.15)"; rr(-36, -170, 72, 34, 12); ctx.fill();
  ctx.strokeStyle = "#f4f4f4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-10, -236); ctx.lineTo(-12, -205); ctx.moveTo(10, -236); ctx.lineTo(12, -205); ctx.stroke();
  // Arme
  const hL = arm(-1, -46, -228, p.aL, p.eL, o.col), hR = arm(1, 46, -228, p.aR, p.eR, o.col);
  if (p.phone) { ctx.fillStyle = "#14141c"; rr(-20, -200, 40, 60, 7); ctx.fill(); ctx.fillStyle = "#8fd0ff"; rr(-16, -196, 32, 50, 4); ctx.fill(); }
  if (p.cup) { ctx.fillStyle = "#f2efe8"; rr(hR[0] - 14, hR[1] - 40, 28, 36, 5); ctx.fill(); }
  // Kopf
  ctx.translate(0, -300);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fill();
  ctx.fillStyle = o.hair || HAIR; ctx.beginPath(); ctx.arc(0, -6, 54, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(30, -28, 0, -24); ctx.quadraticCurveTo(-30, -30, -52, -16); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -58); ctx.quadraticCurveTo(6, -76, 18, -60); ctx.fill();
  if (o.flip) ctx.scale(-1, 1);
  face(o.face, t);
  if (o.sweat) { const k = (t * 1.1) % 1; ctx.globalAlpha = 1 - k * 0.6; ctx.fillStyle = "#8fd6ff"; ctx.beginPath(); ctx.ellipse(46, -16 + k * 26, 6, 9, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
// leuchtende Silhouette
function girl(x, y, s, col, a, t, wave = 0) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  const sw = Math.sin(t * 2) * 0.03; ctx.rotate(sw);
  ctx.beginPath();
  ctx.moveTo(-14, -258); ctx.lineTo(-40, -240); ctx.quadraticCurveTo(-46, -200, -30, -170); ctx.quadraticCurveTo(-24, -150, -42, -120); ctx.quadraticCurveTo(-50, -100, -30, -90);
  ctx.lineTo(-26, 0); ctx.lineTo(-6, 0); ctx.lineTo(-2, -80); ctx.lineTo(2, -80); ctx.lineTo(6, 0); ctx.lineTo(26, 0); ctx.lineTo(30, -90);
  ctx.quadraticCurveTo(50, -100, 42, -120); ctx.quadraticCurveTo(24, -150, 30, -170); ctx.quadraticCurveTo(46, -200, 40, -240); ctx.lineTo(14, -258); ctx.closePath();
  ctx.moveTo(30, -296); ctx.arc(0, -296, 30, 0, 7);
  ctx.fillStyle = col + "55"; ctx.fill();
  ctx.shadowColor = col; ctx.shadowBlur = 24; ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
  // Arme
  ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-38, -236); ctx.lineTo(-52, -150); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, -236); if (wave) ctx.lineTo(70, -300 + Math.sin(t * 10) * 10); else ctx.lineTo(52, -150); ctx.stroke();
  // Haar
  ctx.beginPath(); ctx.moveTo(-30, -300); ctx.quadraticCurveTo(-40, -250, -24, -236); ctx.moveTo(30, -300); ctx.quadraticCurveTo(40, -250, 24, -236); ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------ Hintergründe (lokal 1080×650)
const PAL = [{ wall: ["#22337a", "#141c50"], floor: "#101640", acc: "#7aa0ff", crowd: "#0c1238" }, { wall: ["#8a3446", "#521c2c"], floor: "#2e1420", acc: "#ffb070", crowd: "#3a0e1c" }];
function party(t, k) {
  const P = PAL[k];
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, P.wall[0]); g.addColorStop(1, P.wall[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  // Fenster
  for (const wx of [380, 640]) { ctx.fillStyle = "rgba(0,0,0,0.35)"; rr(wx, 110, 180, 220, 6); ctx.fill(); ctx.fillStyle = "rgba(255,230,160,0.35)"; for (let i = 0; i < 9; i++) ctx.fillRect(wx + 18 + (i % 3) * 56, 140 + Math.floor(i / 3) * 62, 14, 22); ctx.fillStyle = P.wall[1]; ctx.fillRect(wx + 86, 110, 8, 220); }
  // Lichterkette + Discokugel
  for (let i = 0; i < 18; i++) { const x = 30 + i * 60, y = 40 + Math.sin(i / 17 * Math.PI) * 20; ctx.fillStyle = ["#ff6a8a", "#ffd24a", "#6affc0", "#7aa0ff"][i % 4]; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4 + i); ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(540, 40); ctx.stroke();
  ctx.fillStyle = "#cfd6e6"; ctx.beginPath(); ctx.arc(540, 64, 24, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 6; i++) ctx.fillRect(528 + (i % 3) * 9, 54 + Math.floor(i / 3) * 10, 6, 6);
  // Lichtkegel
  for (let i = 0; i < 3; i++) { const an = Math.sin(t * 0.8 + i * 2) * 0.5; ctx.save(); ctx.translate(200 + i * 340, 0); ctx.rotate(an); ctx.fillStyle = "rgba(255,255,255,0.07)"; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(120, PH); ctx.lineTo(-120, PH); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // Lautsprecher
  ctx.fillStyle = "#0a0a14"; rr(30, 330, 90, 160, 8); ctx.fill(); ctx.fillStyle = "#2a2a3a"; ctx.beginPath(); ctx.arc(75, 380, 22, 0, 7); ctx.arc(75, 445, 28, 0, 7); ctx.fill();
  // Boden
  ctx.fillStyle = P.floor; ctx.fillRect(0, 480, PW, PH - 480);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = ["rgba(255,90,140,0.25)", "rgba(90,200,255,0.25)", "rgba(255,210,80,0.25)"][i % 3]; ctx.beginPath(); ctx.ellipse((i * 211 + t * 60) % 1200 - 60, 560 + (i % 2) * 50, 90, 22, 0, 0, 7); ctx.fill(); }
  // Menge
  for (let i = 0; i < 9; i++) { const x = 140 + i * 105, j = Math.abs(Math.sin(t * 6 + i * 1.7)) * 14; ctx.fillStyle = P.crowd; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(x, 330 - j, 22, 0, 7); ctx.fill(); rr(x - 22, 352 - j, 44, 90, 14); ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = P.crowd; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 18, 362 - j); ctx.lineTo(x - 40, 310 - j + Math.sin(t * 6 + i) * 10); ctx.moveTo(x + 18, 362 - j); ctx.lineTo(x + 40, 310 - j - Math.sin(t * 6 + i) * 10); ctx.moveTo(x - 10, 440 - j); ctx.lineTo(x - 14, 490); ctx.moveTo(x + 10, 440 - j); ctx.lineTo(x + 14, 490); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function outside(t) {
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#0a1240"); g.addColorStop(1, "#1a2a6a"); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`; ctx.fillRect((i * 137) % PW, (i * 71) % 300, 3, 3); }
  ctx.fillStyle = "#e8ecf8"; ctx.beginPath(); ctx.arc(150, 90, 34, 0, 7); ctx.fill(); ctx.fillStyle = "#0a1240"; ctx.beginPath(); ctx.arc(166, 80, 30, 0, 7); ctx.fill();
  // Haus mit Party
  ctx.fillStyle = "#121a48"; ctx.fillRect(560, 180, 420, 330); ctx.beginPath(); ctx.moveTo(540, 190); ctx.lineTo(770, 70); ctx.lineTo(1000, 190); ctx.fill();
  for (let i = 0; i < 2; i++) { const c = ["#ff4aa0", "#4ad0ff", "#ffd24a"][(Math.floor(t * 2) + i) % 3]; ctx.fillStyle = c; rr(610 + i * 190, 260, 150, 130, 6); ctx.fill();
    ctx.fillStyle = "rgba(20,10,40,0.8)"; for (let j = 0; j < 3; j++) { const x = 630 + i * 190 + j * 46, b = Math.abs(Math.sin(t * 6 + j + i)) * 10; ctx.beginPath(); ctx.arc(x + 12, 300 - b, 10, 0, 7); ctx.fill(); ctx.fillRect(x + 2, 312 - b, 20, 60); } }
  // Laterne
  ctx.fillStyle = "#0a0e2a"; ctx.fillRect(296, 120, 10, 400); ctx.fillStyle = "#ffe8a0"; ctx.beginPath(); ctx.arc(301, 118, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,232,160,0.12)"; ctx.beginPath(); ctx.moveTo(290, 130); ctx.lineTo(312, 130); ctx.lineTo(420, 520); ctx.lineTo(180, 520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#0c1236"; ctx.fillRect(0, 510, PW, PH - 510);
}
function bedroom(t, k, mess) {
  const cold = k === 0;
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, cold ? "#141c4a" : "#7a3440"); g.addColorStop(1, cold ? "#0a0f2e" : "#4a1c26"); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  // Uhr
  ctx.fillStyle = "#e8ecf4"; ctx.beginPath(); ctx.arc(620, 90, 36, 0, 7); ctx.fill(); ctx.strokeStyle = "#1a1f2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(620, 90); ctx.lineTo(620 + Math.cos(t * 0.8) * 24, 90 + Math.sin(t * 0.8) * 24); ctx.moveTo(620, 90); ctx.lineTo(634, 76); ctx.stroke();
  // Bett
  ctx.fillStyle = cold ? "#1e2a6a" : "#e08a3a"; rr(40, 360, 700, 200, 30); ctx.fill();
  ctx.fillStyle = cold ? "#e8ecf8" : "#fff4e8"; rr(60, 330, 160, 70, 30); ctx.fill();
  ctx.fillStyle = cold ? "#0a0f2e" : "#3a1820"; ctx.fillRect(0, 560, PW, PH - 560);
  if (mess) { ctx.fillStyle = "#c0503a"; for (let i = 0; i < 3; i++) { rr(80 + i * 30, 570 - i * 16, 150, 22, 4); ctx.fill(); } ctx.fillStyle = "#e8e2d6"; rr(330, 572, 70, 24, 4); ctx.fill(); }
}
function phoneUI(x, y, s, t, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#e8ecf4"; rr(-100, -170, 200, 340, 26); ctx.fill(); ctx.fillStyle = "#14141c"; rr(-90, -160, 180, 320, 20); ctx.fill();
  ctx.save(); rr(-90, -160, 180, 320, 20); ctx.clip();
  if (kind === "couples") {
    const sc = valAt(SCROLL, t) * 300;
    for (let i = 0; i < 5; i++) { const cy = -150 + i * 150 - sc; ctx.fillStyle = ["#f2a0c0", "#a0c8f2", "#c8a0f2", "#f2c890", "#a0f2c8"][i]; rr(-80, cy, 160, 138, 14); ctx.fill();
      ctx.fillStyle = "#2a2240"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 28, cy + 70, 18, 0, 7); ctx.fill(); rr(k * 28 - 22, cy + 90, 44, 48, 12); ctx.fill(); }
      ctx.fillStyle = "#ff3b6a"; ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("❤", 0, cy + 34); }
  } else {
    ctx.fillStyle = "#fff4f6"; ctx.fillRect(-90, -160, 180, 320);
    const n = Math.floor(clamp((t - 47.2) / 0.5, 0, 6));
    for (let i = 0; i < n; i++) { const mine = i % 2 === 0; ctx.fillStyle = mine ? "#ff7aa0" : "#e0e4ec"; rr(mine ? -10 : -80, -140 + i * 46, 90, 34, 14); ctx.fill(); ctx.fillStyle = mine ? "#fff" : "#ff3b6a"; ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(mine ? "❤️ 😊" : "😍", mine ? 35 : -35, -123 + i * 46); }
  }
  ctx.restore(); ctx.restore();
}
function cafe(t) {
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#f08a4a"); g.addColorStop(1, "#c0503a"); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  ctx.fillStyle = "rgba(255,240,200,0.5)"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(200 + i * 230, 70, 18, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#3a1a10"; ctx.fillRect(0, 560, PW, PH - 560);
}
function park(t) {
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#7ac8f0"); g.addColorStop(1, "#c8ecf8"); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(880, 100, 50, 0, 7); ctx.fill();
  ctx.fillStyle = "#5ab04a"; ctx.fillRect(0, 470, PW, PH - 470);
  for (const tx of [120, 350, 760, 980]) { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(tx - 12, 300, 24, 190); ctx.fillStyle = "#3a9a3a"; ctx.beginPath(); ctx.arc(tx, 270, 80, 0, 7); ctx.arc(tx - 50, 310, 56, 0, 7); ctx.arc(tx + 50, 310, 56, 0, 7); ctx.fill(); }
}
function city(t) {
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#f06a4a"); g.addColorStop(0.6, "#f0a84a"); g.addColorStop(1, "#f0c86a"); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  ctx.fillStyle = "#ffe8a0"; ctx.beginPath(); ctx.arc(540, 380, 90, 0, 7); ctx.fill();
  for (let i = 0; i < 12; i++) { const bx = i * 92, bh = 160 + ((i * 53) % 180); ctx.fillStyle = "#7a2a3a"; ctx.fillRect(bx, 520 - bh, 84, bh); ctx.fillStyle = "rgba(255,220,140,0.6)"; for (let yy = 540 - bh; yy < 500; yy += 34) for (let xx = bx + 12; xx < bx + 72; xx += 24) if ((xx + yy) % 3 === 0) ctx.fillRect(xx, yy, 10, 14); }
  ctx.fillStyle = "#4a1a28"; ctx.fillRect(0, 520, PW, PH - 520);
}
function windowRoom(t, k) {
  const cold = k === 0;
  ctx.fillStyle = cold ? "#121a4a" : "#6a2a3a"; ctx.fillRect(0, 0, PW, PH);
  ctx.fillStyle = "#0a1030"; rr(220, 60, 640, 420, 10); ctx.fill();
  for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,${cold ? 255 : 220},${cold ? 255 : 160},${0.4 + 0.4 * Math.sin(t * 2 + i)})`; ctx.fillRect(240 + (i * 97) % 600, 300 + (i * 53) % 160, 4, 5); }
  ctx.fillStyle = "#e8ecf8"; ctx.beginPath(); ctx.arc(740, 140, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#0a1030"; ctx.beginPath(); ctx.arc(754, 130, 26, 0, 7); ctx.fill();
  ctx.fillStyle = cold ? "#0e1640" : "#c0404a"; ctx.fillRect(160, 40, 80, 480); ctx.fillRect(840, 40, 80, 480);
  ctx.fillStyle = cold ? "#0a0f30" : "#3a1420"; ctx.fillRect(0, 540, PW, PH - 540);
}
function hearts(t, x, y, n = 5) {
  for (let i = 0; i < n; i++) { const ph = (t * 0.5 + i / n) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.fillStyle = "#ff4a7a"; ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.fillText("❤", x + Math.sin(i * 2.3 + t) * 70, y - ph * 160); }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------ Sprechblasen
function bubble(content, x, y, p, t) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = 0.6 + 0.4 * back(Math.min(1, p)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 1.5);
  ctx.font = "900 44px InterBlk"; const isTxt = !content.startsWith("~");
  const w = isTxt ? Math.max(90, ctx.measureText(content).width + 44) : 150, h = 76;
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1a1420"; ctx.lineWidth = 5; rr(-w / 2, -h, w, h, 24); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -3); ctx.lineTo(-30, 22); ctx.lineTo(8, -3); ctx.fill();
  ctx.fillStyle = "#1a1420"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (content === "~scribble") { ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30; const px = -50 + 100 * u, py = -38 + Math.sin(u * 20 + t * 3) * 12 * Math.sin(u * 3); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  else if (content === "~dots") { for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.3 + 0.7 * (Math.floor(t * 3) % 3 === i ? 1 : 0.3); ctx.beginPath(); ctx.arc(-30 + i * 30, -38, 9, 0, 7); ctx.fill(); } }
  else ctx.fillText(content, 0, -36);
  ctx.restore();
}

// ------------------------------------------------------------ Hälften
function half(k, t) {
  const where = stateAt(k ? BOT : TOP, t), move = stateAt(k ? BOT_MOVE : TOP_MOVE, t), fc = stateAt(k ? BOT_FACE : TOP_FACE, t);
  const col = k ? "#4ac07a" : "#4a8aea";
  const pose = poseOf(move, t, k);
  const sweat = k === 0 && t < 33;
  if (where === "party" || where === "small" || where === "close") {
    party(t, k);
    if (where === "close") {
      const sp = k === 1 && t >= SPARK[0] && t < SPARK[1];
      guy(540, 1180, 2.5, { col, pose: poseOf(k ? "calm" : "stiff", t), face: fc, sweat: k === 0 }, t);
      if (sp) { ctx.fillStyle = "#ffe066"; for (let i = 0; i < 5; i++) { const a = i / 5 * 7 + t * 2, r = 160 + 20 * Math.sin(t * 8 + i); ctx.save(); ctx.translate(540 + Math.cos(a) * r, 430 + Math.sin(a) * r * 0.6); ctx.rotate(t * 3); ctx.fillRect(-4, -14, 8, 28); ctx.fillRect(-14, -4, 28, 8); ctx.restore(); } }
      if (k === 0 && t >= 28) { ctx.fillStyle = "#e8ecf8"; for (let i = 0; i < 10; i++) { const a = i / 10 * 7 + t * 1.5; ctx.font = "34px InterBlk"; ctx.textAlign = "center"; ctx.fillText("*", 540 + Math.cos(a) * 230, 300 + Math.sin(a) * 140); } }
      return;
    }
    const small = where === "small";
    const gA = k ? valAt(GIRL_A, t) : valAt(GIRL_TOP_A, t);
    girl(small ? 720 : 780, 600, small ? 1.6 : 1.05, "#b07aff", gA, t);
    const bx = k ? 300 : valAt(TOP_X, t), by = 600;
    let ga = 1; if (k === 0 && t > 35.2) ga = 1 - ramp(t, 35.2, 35.8);
    if (k === 0 && t >= 32.8) { ctx.fillStyle = "#3a2a60"; rr(60, 230, 130, 270, 6); ctx.fill(); ctx.fillStyle = "#ffd24a"; ctx.beginPath(); ctx.arc(170, 370, 7, 0, 7); ctx.fill(); }
    if (k === 1 && t >= 33.2) {
      const fa = valAt(FRIENDS_A, t), nx = valAt(NEWGIRL, t);
      ctx.globalAlpha = fa;
      [[470, "#f08a2a", "#c03a1a", 1], [620, "#a07ae0", "#2a1a14", 2], [140, "#e0d04a", "#6a3a1a", 3]].forEach(([fx, fcol, fh, sd], i) => { if (i === 2 && t > 41.2) return; if (i === 0 && t > 41.6) return; const fo = i === 0 && t > 41.2 ? 1 - ramp(t, 41.2, 41.6) : 1; ctx.globalAlpha = fa * fo; guy(fx + (i === 1 && t > 41.2 ? 200 * ramp(t, 41.2, 41.8) : 0), 600, 0.85, { col: fcol, hair: fh, pose: poseOf("free", t, sd * 1.3), face: "happy" }, t); });
      ctx.globalAlpha = 1;
      if (t > 41.2) { girl(470, 600, 1.0, "#3ad0b0", nx, t, t < 42.5 ? 1 : 0); if (t > 42.2) hearts(t, 390, 320, 4); }
    }
    ctx.globalAlpha = ga;
    guy(bx, by, small ? 0.45 : 0.9, { col, pose, face: fc, sweat }, t);
    ctx.globalAlpha = 1;
    if (small) { ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, by - 70, 110, 0, 7); ctx.stroke(); }
    for (const [a, b, wh, who, c] of BUBS) if (t >= a && t < b && (wh === k || wh === 2)) {
      const p = ramp(t, a, a + 0.3) * (1 - ramp(t, b - 0.15, b));
      if (who === "b") bubble(c, bx + 120, by - 330, p, t); else bubble(c, 700, 260, p, t);
    }
  } else if (where === "outside") {
    outside(t); guy(330, 560, 0.85, { col, pose: poseOf("slump", t), face: "sad" }, t);
  } else if (where === "bed" || where === "bedclose") {
    bedroom(t, k, t > 53.5);
    if (where === "bedclose") { guy(480, 1150, 2.3, { col, pose: poseOf("phone", t), face: "cry" }, t); return; }
    guy(380, 590, 0.85, { col, pose: poseOf("phone", t), face: fc }, t);
    phoneUI(880, 330, 0.95, t, "couples");
    const d = DRAFTS.find(([a, b]) => t >= a && t < b);
    if (d && k === 0) { const p = ramp(t, d[0], d[0] + 0.2); bubble(d[2], 230, 150, p, t); if (d[3]) { ctx.strokeStyle = "#e8434a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(190, 112); ctx.lineTo(190 + 80 * ramp(t, d[0] + 0.3, d[0] + 0.6), 112); ctx.stroke(); } }
  } else if (where === "cafe") {
    cafe(t);
    guy(380, 600, 0.9, { col, pose, face: fc }, t); girl(680, 600, 1.0, "#3ad0b0", 1, t);
    ctx.fillStyle = "#8a4a2a"; rr(260, 470, 560, 30, 8); ctx.fill(); ctx.fillRect(520, 500, 40, 100);
    ctx.fillStyle = "#f2efe8"; rr(600, 430, 30, 40, 5); ctx.fill(); hearts(t, 540, 360, 4);
  } else if (where === "text") {
    bedroom(t, 1, false); guy(380, 590, 0.85, { col, pose, face: fc }, t); phoneUI(860, 330, 0.95, t, "chat"); hearts(t, 380, 230, 4);
  } else if (where === "park") {
    park(t); const wx = 300 + Math.sin(t * 0.5) * 30;
    guy(wx, 600, 0.9, { col, pose, face: fc }, t); girl(wx + 210, 600, 1.0, "#3ad0b0", 1, t); hearts(t, wx + 100, 260, 3);
  } else if (where === "city") {
    city(t); guy(420, 600, 0.9, { col, pose, face: fc }, t); girl(600, 600, 1.0, "#3ad0b0", 1, t); hearts(t, 510, 260, 6);
  } else if (where === "window") {
    windowRoom(t, k);
    if (k === 0) guy(540, 620, 0.85, { col, pose: poseOf("slump", t), face: "sad" }, t);
    else { guy(450, 620, 0.85, { col, pose: poseOf("close2", t), face: "love" }, t); girl(620, 620, 0.95, "#3ad0b0", 1, t); hearts(t, 540, 260, 5); }
  }
}
function drawHalf(k, t) {
  const y0 = k ? BOTY : TOPY;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, PW, PH); ctx.clip(); ctx.translate(0, y0);
  half(k, t);
  // Panel-Labels
  const L = LABELS.find(([a, b]) => t >= a && t < b);
  if (L) { const p = win(t, L[0], L[1], 0.2); ctx.globalAlpha = p; ctx.font = "900 40px InterBlk"; const txt = k ? "LASS ES PASSIEREN" : "PANIK", w = ctx.measureText(txt).width + 36;
    ctx.fillStyle = k ? "#2ab07a" : "#e8343e"; rr(40, 30, w, 60, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, 58, 62); ctx.globalAlpha = 1; }
  if (k === 0) { const q = QUEST.find(([a, b]) => t >= a && t < b); if (q) { const p = win(t, q[0], q[1], 0.25); ctx.globalAlpha = p; ctx.fillStyle = "rgba(10,12,30,0.92)"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; rr(290, 30, 500, 140, 22); ctx.fill(); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "900 44px InterBlk"; ctx.fillStyle = "#fff"; ctx.fillText(q[2][0], 540, 78); ctx.fillStyle = "#ffc23a"; ctx.fillText(q[2][1], 540, 128); ctx.globalAlpha = 1; } }
  if (k === 1) { const bt = BOT_TITLE.find(([a, b]) => t >= a && t < b); if (bt) { const p = win(t, bt[0], bt[1], 0.25); ctx.globalAlpha = p; ctx.font = "900 56px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 8; ctx.strokeStyle = "#1a1420"; ctx.strokeText(bt[2], 540, 80); ctx.fillStyle = "#ffc23a"; ctx.fillText(bt[2], 540, 80); ctx.globalAlpha = 1; } }
  ctx.restore();
  ctx.fillStyle = k ? "#2ab07a" : "#e8343e"; ctx.fillRect(0, k ? y0 : y0 + PH - 4, PW, 4);
}
function splitText(t) {
  const s = SPLIT_TXT.find(([a, b]) => t >= a && t < b); if (!s) return;
  const [a, b, lines, red] = s, p = win(t, a, b, 0.25);
  ctx.save(); ctx.globalAlpha = p; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  lines.forEach((l, i) => { const y = TOPY + PH + (i ? 50 : -50); const sc = 0.8 + 0.2 * back(ramp(t, a + i * 0.25, a + i * 0.25 + 0.35));
    ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc); ctx.font = `900 ${i && red.length ? 110 : 84}px InterBlk`; ctx.lineWidth = 12; ctx.strokeStyle = "#0a0a14"; ctx.strokeText(l, 0, 0);
    ctx.fillStyle = red.includes(i) && i ? "#ff3a3a" : (i && !red.length ? "#ffc23a" : "#ffffff"); ctx.fillText(l, 0, 0); ctx.restore(); });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = "none";
  ctx.fillStyle = "#0a0b18"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(540, 905, 100, 540, 905, 1000); g.addColorStop(0, "#161a36"); g.addColorStop(1, "#06070f"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawHalf(0, t); drawHalf(1, t);
  if (t >= END[0]) {
    // Weichzeichnen + Schlusstext
    const b = ramp(t, END[0], END[0] + 0.6);
    const o = off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.drawImage(cv, 0, 0);
    ctx.filter = `blur(${(14 * b).toFixed(1)}px)`; ctx.drawImage(off, 0, 0); ctx.filter = "none";
    ctx.fillStyle = `rgba(6,6,16,${0.35 * b})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ENDTXT.forEach(([s0, txt], i) => { const p = ramp(t, s0, s0 + 0.4); if (p <= 0) return; ctx.globalAlpha = p; const y = 860 + i * 110;
      ctx.save(); ctx.translate(540, y); const sc = 0.85 + 0.15 * back(p); ctx.scale(sc, sc); ctx.font = `900 ${i ? 82 : 92}px InterBlk`; ctx.lineWidth = 12; ctx.strokeStyle = "#0a0a14"; ctx.strokeText(txt, 0, 0);
      ctx.fillStyle = i ? "#ffc23a" : "#ffffff"; ctx.fillText(txt, 0, 0);
      if (i) { const w = ctx.measureText(txt).width; ctx.fillRect(-w / 2, 52, w * ramp(t, s0 + 0.3, s0 + 0.9), 8); }
      ctx.restore(); });
    ctx.restore();
  }
  splitText(t);
  const f = Math.max(1 - ramp(t, 0, 0.4), ramp(t, 64.4, 65.0));
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  const cuts = []; for (const L of [TOP, BOT]) for (const [a] of L) if (a > 0 && !cuts.includes(a)) cuts.push(a);
  return { duration: window.DURATION, cuts: cuts.sort((a, b) => a - b), split: SPLIT_TXT.map(s => s[0]), labels: LABELS.map(l => l[0]), quest: QUEST.map(q => q[0]),
    bubs: BUBS.map(b => b[0]), sorry: 26.0, stumble: 18.3, door: 35.5, spark: SPARK[0], drafts: DRAFTS.map(d => d[0]), titles: BOT_TITLE.map(b => b[0]), newgirl: 41.3, check: 44.0, end: ENDTXT.map(e => e[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
