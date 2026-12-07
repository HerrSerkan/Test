// "Überraschungstest." – deutsche Version (Idee: @strange.odds), ohne Sprecher, 63 s.
// Split-Screen: oben PANIK (blau), unten LASS ES PASSIEREN (warm). Beide bekommen eine 6 – nur einer lässt sie los.
// Alles über Keyframe-Listen [t, wert] gesteuert (valAt = linear mit Easing, stateAt = Stufe).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 63.0;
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
const TOP = [[0, "class"], [2.5, "close"], [6, "class"], [9.3, "paper"], [12.5, "closeq"], [15.3, "clock"], [18.4, "think"], [22, "fan"], [25, "paper2"], [28, "erase"], [31, "drop"], [33, "class"], [37.5, "grade"], [40.4, "cry"], [43.3, "headdown"], [46, "empty"], [50, "train"]];
const BOT = [[0, "class"], [2.5, "close"], [6, "class"], [9.3, "paper"], [12.5, "class"], [15.3, "clock"], [18.4, "paper"], [22, "class"], [25, "close"], [28, "class"], [31, "window"], [33, "class"], [37.5, "grade"], [40.4, "holdgrade"], [43.3, "toss"], [46, "friends"], [50, "train"]];
const TOP_FACE = [[0, "worried"], [2.5, "panic"], [6, "worried"], [12.5, "dizzy"], [15.3, "panic"], [18.4, "worried"], [21.0, "panic"], [22, "worried"], [31, "shock"], [33, "panic"], [35.5, "worried"]];
const BOT_FACE = [[0, "smile"], [2.5, "calm"], [3.6, "smile"], [6, "smile"], [22, "hope"], [23.6, "happy"], [24.2, "smile"], [25, "calm"], [26, "smile"], [33, "smile"], [35.5, "oh"], [36.2, "smile"]];
const TEACH_SHOW = [[0, 2.5], [6, 9.3], [33, 37.5]];
const TEACH_X = [[0, 150], [6.0, 150], [7.0, 360], [8.3, 360], [9.2, 760], [32.9, 760], [33.0, 140], [34.0, 360], [37.5, 360]];
const HAND_OUT = [[7.0, 8.3], [34.0, 34.9], [35.6, 36.6]];
const PAPER_ON_DESK = [[0, 0], [7.5, 1], [34.5, 1], [34.6, 0], [36.1, 0], [36.2, 1]];
const QMARKS = [[9.6, 0], [12.2, 9]];
const SQUIGGLE = [[9.6, 0], [12.4, 2.2], [18.6, 2.2], [21.8, 7]];
const CLOCK_SPIN = [15.3, 18.3];
const THINK = [18.6, 21.8], THINK_Q = 21.0;
const PAPER2 = [[25.0, 0], [26.8, 1]], BREAK = 26.8;
const ERASE = [28.0, 29.8], RIP = 29.9;
const DROP = [31.3, 32.4];
const GRADE = 37.9;
const TOSS = [43.8, 44.7];
const LEAVERS = [[43.3, -200], [46.0, 1200]];
const SPLIT_TXT = [[0, 2.5, ["ÜBERRASCHUNGS-", "TEST."], "red"], [33.0, 35.5, ["ZEIT IST", "UM."], "yellow"]];
const END = [58.0, 63.0];
const ENDTXT = [[58.4, "EINE NOTE", "#ffc23a"], [59.0, "BESTIMMT NICHT", "#ffffff"], [59.6, "DEIN LEBEN.", "#ffffff"]];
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

// zusätzliche Posen fürs Klassenzimmer
function poseX(move, t, seed = 0) {
  const p = poseOf("calm", t, seed);
  switch (move) {
    case "desk": return Object.assign(p, { aL: 0.55, aR: 0.55, eL: 1.7, eR: 1.7, bob: 0 });
    case "write": return Object.assign(p, { aL: 0.55, aR: 0.7 + 0.05 * Math.sin(t * 14), eL: 1.7, eR: 1.5, bob: 0 });
    case "head": return Object.assign(p, { aL: 2.6, aR: 2.6, eL: 2.4, eR: 2.4, bob: 0 });
    case "shrug": return Object.assign(p, { aL: 0.9, aR: 0.9, eL: 1.9, eR: 1.9, bob: 0 });
    case "throw": return Object.assign(p, { aL: 0.2, aR: 2.4 - 1.2 * ramp(t, TOSS[0] - 0.4, TOSS[0]), eL: 0.2, eR: 0.4 });
    case "cheer": return Object.assign(p, { aL: 0.2, aR: 2.8 + 0.15 * Math.sin(t * 10), eL: 0.2, eR: 0.3 });
    case "sitwin": return Object.assign(p, { aL: 0.4, aR: 1.0, eL: 1.8, eR: 1.4, bob: 0 });
    default: return poseOf(move, t, seed);
  }
}
const PAL = [{ wall: ["#3a5aa8", "#24387a"], floor: "#1c2a5a", desk: "#6a4a3a", board: "#1e4a3e" }, { wall: ["#e8b86a", "#c8883a"], floor: "#8a5a2a", desk: "#a8703a", board: "#2e5a3a" }];
function classroom(t, k, dim = 0) {
  const P = PAL[k];
  const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, P.wall[0]); g.addColorStop(1, P.wall[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  // Tafel mit Dreieck
  ctx.fillStyle = "#5a3a2a"; rr(90, 70, 470, 250, 8); ctx.fill(); ctx.fillStyle = P.board; rr(102, 82, 446, 226, 4); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(230, 270); ctx.lineTo(320, 120); ctx.lineTo(410, 270); ctx.closePath(); ctx.stroke();
  ctx.font = "700 26px InterSB"; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillText("a² + b² = c²", 130, 120);
  // Uhr
  ctx.fillStyle = "#f2efe8"; ctx.beginPath(); ctx.arc(640, 110, 34, 0, 7); ctx.fill(); ctx.strokeStyle = "#1a1a24"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 110); ctx.lineTo(640 + Math.cos(t * 0.3 - 1.5) * 22, 110 + Math.sin(t * 0.3 - 1.5) * 22); ctx.moveTo(640, 110); ctx.lineTo(654, 98); ctx.stroke();
  // Fenster mit Baum
  ctx.fillStyle = "#f2efe8"; rr(720, 60, 300, 280, 6); ctx.fill(); ctx.fillStyle = k ? "#bfe6f0" : "#8ab0d8"; rr(732, 72, 276, 256, 4); ctx.fill();
  ctx.fillStyle = k ? "#5aa04a" : "#3a7a5a"; ctx.beginPath(); ctx.arc(900, 170, 70, 0, 7); ctx.arc(850, 210, 50, 0, 7); ctx.fill(); ctx.fillStyle = "#f2efe8"; ctx.fillRect(866, 72, 8, 256);
  // Mitschüler hinten
  for (const [x, c] of [[110, "#c86a3a"], [960, "#7a5ac8"], [180, "#e0a83a"], [890, "#c84a6a"]]) { ctx.fillStyle = PAL[k].desk; rr(x - 60, 400, 120, 40, 6); ctx.fill(); ctx.fillStyle = c; rr(x - 26, 352, 52, 52, 14); ctx.fill(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(x, 334, 22, 0, 7); ctx.fill(); ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(x, 328, 23, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = P.floor; ctx.fillRect(0, 440, PW, PH - 440);
  if (dim) { ctx.fillStyle = `rgba(0,0,20,${dim})`; ctx.fillRect(0, 0, PW, PH); }
}
function desk(t, k, paper) {
  const P = PAL[k];
  if (paper) { ctx.fillStyle = "#f8f6f0"; ctx.beginPath(); ctx.moveTo(470, 470); ctx.lineTo(610, 470); ctx.lineTo(630, 500); ctx.lineTo(450, 500); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = P.desk; rr(250, 495, 580, 34, 8); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(280, 529, 520, 121);
  ctx.fillStyle = P.desk; ctx.fillRect(290, 529, 26, 121); ctx.fillRect(764, 529, 26, 121);
}
function seated(t, k, o) {
  guy(540, 650, 1.15, { col: k ? "#4ac07a" : "#4a8aea", pose: o.pose, face: o.face, sweat: o.sweat, hair: o.hair }, t);
}
function teacher(t) {
  const sh = TEACH_SHOW.find(([a, b]) => t >= a && t < b); if (!sh) return;
  const x = valAt(TEACH_X, t), moving = TEACH_X.some((k, i) => i > 0 && t > TEACH_X[i - 1][0] && t < k[0] && k[1] !== TEACH_X[i - 1][1]);
  const out = HAND_OUT.some(([a, b]) => t >= a && t < b);
  const st = moving ? Math.sin(t * 8) * 0.3 : 0;
  ctx.save(); ctx.translate(x, 620);
  ctx.strokeStyle = "#1a1e30"; ctx.lineWidth = 30; ctx.lineCap = "round";
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 22, -150); ctx.lineTo(k * 22 + Math.sin(st * k) * 120, -30); ctx.stroke(); }
  ctx.fillStyle = "#0e0e14"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 22 + Math.sin(st * k) * 120 + k * 8, -24, 24, 11, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#232a48"; rr(-60, -330, 120, 190, 22); ctx.fill();
  ctx.fillStyle = "#f2f2f2"; ctx.beginPath(); ctx.moveTo(-20, -330); ctx.lineTo(20, -330); ctx.lineTo(0, -280); ctx.fill(); ctx.fillStyle = "#8a3ac8"; ctx.fillRect(-6, -320, 12, 70);
  ctx.strokeStyle = "#232a48"; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(-52, -310); ctx.lineTo(-62, -200); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, -310); if (out) ctx.lineTo(150, -240); else ctx.lineTo(62, -200); ctx.stroke();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(out ? 158 : 64, out ? -238 : -190, 13, 0, 7); ctx.fill();
  if (out || t < 2.5 || (t >= 6 && t < 7)) { ctx.save(); ctx.translate(out ? 170 : 60, out ? -250 : -205); ctx.rotate(-0.15); ctx.fillStyle = "#f8f6f0"; rr(-40, -12, 80, 24, 3); ctx.fill(); ctx.strokeStyle = "#c8ccd8"; ctx.lineWidth = 2; ctx.strokeRect(-40, -12, 80, 24); ctx.restore(); }
  ctx.translate(0, -380);
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(0, 0, 44, 52, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#b8b8c0"; ctx.beginPath(); ctx.arc(-44, 6, 10, 0, 7); ctx.arc(44, 6, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = "#1a1a24"; ctx.lineWidth = 3.5; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 17, -2, 12, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(5, -2); ctx.stroke();
  ctx.fillStyle = "#1a1a24"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 17, -2, 3.5, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#6a6a72"; rr(-20, 22, 40, 10, 5); ctx.fill();
  ctx.restore();
}
function paperClose(t, k, mode) {
  ctx.fillStyle = k ? "#b07a3a" : "#3a4a7a"; ctx.fillRect(0, 0, PW, PH);
  ctx.save(); ctx.translate(540, 360); ctx.rotate(-0.03);
  ctx.fillStyle = "#fbfaf6"; rr(-300, -330, 600, 760, 10); ctx.fill();
  ctx.fillStyle = "#3a4a8a"; rr(-260, -290, 300, 22, 6); ctx.fill(); ctx.strokeStyle = "#8a90a8"; ctx.lineWidth = 3; ctx.strokeRect(150, -296, 110, 40);
  for (let i = 0; i < 7; i++) { const y = -220 + i * 70; ctx.strokeStyle = "#8a90a8"; ctx.beginPath(); ctx.arc(-250, y, 10, 0, 7); ctx.stroke(); ctx.strokeStyle = "#c0c6da"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-220, y); ctx.lineTo(240 - (i % 3) * 60, y); ctx.stroke(); ctx.lineWidth = 3; }
  if (mode === "q") {
    const n = valAt(QMARKS, t); ctx.fillStyle = "#4a3ac8"; ctx.font = "900 70px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = 0; i < Math.floor(n); i++) { const x = -150 + ((i * 137) % 380), y = -200 + ((i * 89) % 420); ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(i) * 0.3); ctx.scale(back(clamp(n - i)), back(clamp(n - i))); ctx.fillText("?", 0, 0); ctx.restore(); }
  } else if (mode === "write") {
    const n = valAt(SQUIGGLE, t); ctx.strokeStyle = "#3a3ab0"; ctx.lineWidth = 4;
    for (let i = 0; i < Math.ceil(n); i++) { const y = -236 + i * 70, f = clamp(n - i); ctx.beginPath(); for (let u = 0; u <= f; u += 0.02) { const px = -210 + u * 300, py = y + Math.sin(u * 30) * 8; u ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    const i = Math.min(6, Math.floor(n)), hx = -210 + clamp(n - i) * 300 + 10, hy = -236 + i * 70;
    pencilHand(hx, hy, "#4ac07a", t);
  } else if (mode === "q2") {
    ctx.fillStyle = "#4a3ac8"; ctx.font = "900 60px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; for (const [x, y] of [[-150, -200], [60, -200], [-60, -60]]) ctx.fillText("?", x, y);
    const broke = t >= BREAK;
    pencilHand(lerp(-140, 60, valAt(PAPER2, t)), -60 + Math.sin(t * 20) * 4, "#4a8aea", t, broke);
    if (broke) { ctx.fillStyle = "#1a1a24"; ctx.font = "900 40px InterBlk"; ctx.fillText("✕", 80, -50); }
    ctx.fillStyle = "#8fd6ff"; for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; ctx.beginPath(); ctx.ellipse(-100 + i * 120, -260 + ph * 300, 6, 10, 0, 0, 7); ctx.fill(); }
  } else if (mode === "erase") {
    const e = ramp(t, ERASE[0], ERASE[1]), ripped = t >= RIP;
    ctx.fillStyle = "rgba(160,170,190,0.5)"; ctx.beginPath(); ctx.ellipse(0, -60, 60 + e * 140, 30 + e * 30, 0, 0, 7); ctx.fill();
    if (ripped) { ctx.fillStyle = "#2a2230"; ctx.beginPath(); ctx.moveTo(-160, -60); for (let i = 0; i <= 10; i++) ctx.lineTo(-160 + i * 32, -60 + (i % 2 ? -36 : 30)); for (let i = 10; i >= 0; i--) ctx.lineTo(-160 + i * 32, -50 + (i % 2 ? 20 : -10)); ctx.fill(); }
    const ex = Math.sin(t * 22) * 120 * (ripped ? 0.2 : 1);
    ctx.save(); ctx.translate(ex + 40, -70); ctx.rotate(-0.5); ctx.fillStyle = "#ff7aa0"; rr(-50, -22, 60, 44, 6); ctx.fill(); ctx.fillStyle = "#4a6ad8"; rr(10, -22, 60, 44, 6); ctx.fill(); ctx.restore();
    ctx.strokeStyle = "#4a8aea"; ctx.lineWidth = 60; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(ex + 80, -40); ctx.lineTo(ex + 260, 400); ctx.stroke(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(ex + 80, -40, 34, 0, 7); ctx.fill();
  } else if (mode === "grade") {
    const s = back(ramp(t, GRADE, GRADE + 0.35)); if (s > 0.01) { ctx.save(); ctx.translate(30, 40); ctx.scale(s, s); ctx.rotate(-0.12); ctx.strokeStyle = "#e8242e"; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 200, 0, 7); ctx.stroke(); ctx.fillStyle = "#e8242e"; ctx.font = "900 300px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("6", 0, 16); ctx.restore(); }
  }
  ctx.restore();
  if (mode !== "erase") { ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(200, 640, 40, 0, 7); ctx.arc(880, 640, 40, 0, 7); ctx.fill(); }
}
function pencilHand(x, y, col, t, broke = false) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = col; ctx.lineWidth = 60; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(60, 60); ctx.lineTo(260, 460); ctx.stroke();
  ctx.save(); ctx.rotate(-0.55); ctx.fillStyle = "#f2c94c"; ctx.fillRect(-8, broke ? -40 : -110, 16, broke ? 120 : 190); if (!broke) { ctx.fillStyle = "#f2d9b0"; ctx.beginPath(); ctx.moveTo(-8, -110); ctx.lineTo(8, -110); ctx.lineTo(0, -130); ctx.fill(); } ctx.restore();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(50, 50, 34, 0, 7); ctx.fill();
  ctx.restore();
}
function clockClose(t, k) {
  ctx.fillStyle = k ? "#c8a050" : "#2a4a6a"; ctx.fillRect(0, 0, PW, PH);
  const spin = k === 0 && t >= CLOCK_SPIN[0] && t < CLOCK_SPIN[1];
  const zoom = 1 + (k === 0 ? 0.08 * Math.sin(t * 10) * (spin ? 1 : 0) : 0);
  ctx.save(); ctx.translate(540, 325); ctx.scale(zoom, zoom);
  if (spin) { ctx.strokeStyle = "rgba(255,255,255,0.3)"; ctx.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * 7; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 290, Math.sin(a) * 290); ctx.lineTo(Math.cos(a) * 330, Math.sin(a) * 330); ctx.stroke(); } }
  ctx.fillStyle = k ? "#6a3a1a" : "#1a2440"; ctx.beginPath(); ctx.arc(0, 0, 270, 0, 7); ctx.fill();
  ctx.fillStyle = "#fbf6e8"; ctx.beginPath(); ctx.arc(0, 0, 240, 0, 7); ctx.fill();
  ctx.strokeStyle = "#1a1a24"; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = i % 3 ? 5 : 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 205, Math.sin(a) * 205); ctx.lineTo(Math.cos(a) * 228, Math.sin(a) * 228); ctx.stroke(); }
  const el = t - CLOCK_SPIN[0], mA = -Math.PI / 2 + (spin ? el * 4 : el * 0.05) + 4.2, hA = -Math.PI / 2 + 5.2 + (spin ? el * 0.35 : 0), sA = -Math.PI / 2 + el * (spin ? 14 : 6.28 / 6);
  ctx.lineCap = "round"; ctx.strokeStyle = "#1a1a24"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hA) * 120, Math.sin(hA) * 120); ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(mA) * 185, Math.sin(mA) * 185); ctx.stroke();
  ctx.strokeStyle = "#e8242e"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sA) * 200, Math.sin(sA) * 200); ctx.stroke();
  ctx.fillStyle = "#1a1a24"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill();
  ctx.restore();
}
function thinkCloud(t) {
  const a = win(t, THINK[0], THINK[1]); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(760, 150); const s = back(ramp(t, THINK[0], THINK[0] + 0.4)); ctx.scale(s, s);
  ctx.fillStyle = "#eef0f8"; ctx.beginPath(); for (let i = 0; i < 9; i++) { const an = i / 9 * 7; ctx.moveTo(Math.cos(an) * 150 + 60, Math.sin(an) * 70); ctx.arc(Math.cos(an) * 150, Math.sin(an) * 70, 60, 0, 7); } ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 160, 80, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(-170, 120, 18, 0, 7); ctx.arc(-200, 160, 11, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a4a9a"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (t < THINK_Q) { ctx.font = "800 40px InterBlk"; [["x²", -110, -20], ["π", -20, -40], ["√9", 90, -20], ["Σ", 20, 30], ["Δ", -70, 40]].forEach(([s0, x, y], i) => { ctx.save(); ctx.translate(x + Math.sin(t * 3 + i) * 10, y + Math.cos(t * 4 + i) * 8); ctx.rotate(Math.sin(t * 2 + i) * 0.4); ctx.fillText(s0, 0, 0); ctx.restore(); });
    ctx.save(); ctx.translate(60 + Math.sin(t * 5) * 30, 10); ctx.rotate(t * 2); ctx.fillStyle = "#ff7aa0"; rr(-24, -12, 24, 24, 4); ctx.fill(); ctx.fillStyle = "#4a6ad8"; rr(0, -12, 24, 24, 4); ctx.fill(); ctx.restore(); }
  else { ctx.font = "900 110px InterBlk"; const p = back(ramp(t, THINK_Q, THINK_Q + 0.3)); ctx.save(); ctx.scale(p, p); ctx.fillText("?", 0, 6); ctx.restore(); }
  ctx.restore();
}
function headDown(t, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; rr(-130, -40, 260, 70, 34); ctx.fill(); rr(-60, -110, 120, 100, 30); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(0, -60, 54, 46, 0, 0, 7); ctx.fill();
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(0, -84, 56, 30, 0, Math.PI, 0); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-50 + i * 25, -98); ctx.lineTo(-40 + i * 25, -126); ctx.lineTo(-30 + i * 25, -98); ctx.fill(); }
  ctx.strokeStyle = "#1a1420"; ctx.lineWidth = 4; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * 18, -54, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  ctx.fillStyle = "#8fd6ff"; const d = (t * 1.2) % 1; ctx.beginPath(); ctx.ellipse(20, -40 + d * 30, 4, 7, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function trainWin(t, k) {
  // Landschaft
  const g = ctx.createLinearGradient(0, 0, 0, PH);
  if (k) { g.addColorStop(0, "#f07a4a"); g.addColorStop(0.55, "#f8b85a"); g.addColorStop(1, "#c8604a"); } else { g.addColorStop(0, "#1a2a5a"); g.addColorStop(1, "#2a3a6a"); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
  if (k) { ctx.fillStyle = "#ffe8a0"; ctx.beginPath(); ctx.arc(820, 240, 70, 0, 7); ctx.fill(); }
  const sx = (t * 140) % 600;
  for (let r = 0; r < 2; r++) { ctx.fillStyle = k ? (r ? "#a8504a" : "#c86a50") : (r ? "#3a4a7a" : "#2a3a6a"); ctx.beginPath(); ctx.moveTo(300, PH); for (let x = 300; x <= PW + 600; x += 60) ctx.lineTo(x - sx * (r ? 1 : 0.6), 330 - r * 40 - Math.abs(Math.sin(x * 0.004 + r)) * (k ? 80 : 200)); ctx.lineTo(PW, PH); ctx.fill(); }
  if (!k) { ctx.strokeStyle = "rgba(200,220,255,0.35)"; ctx.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = 320 + (i * 97 + t * 400) % 760, y = (i * 61 + t * 700) % PH; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 24); ctx.stroke(); } }
  else { ctx.strokeStyle = "#5a2a2a"; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const x = 500 + i * 60 + Math.sin(t + i) * 20, y = 140 + i * 16; ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x, y + 6); ctx.lineTo(x + 10, y); ctx.stroke(); } }
  // Wagen innen: Fensterrahmen + Sitz
  ctx.fillStyle = k ? "#5a6a8a" : "#2a3a6a"; ctx.fillRect(0, 0, 300, PH); ctx.fillRect(0, 0, PW, 40); ctx.fillRect(0, 520, PW, PH - 520);
  ctx.strokeStyle = k ? "#8a9ab8" : "#4a5a8a"; ctx.lineWidth = 16; rr(300, 40, 770, 480, 30); ctx.stroke();
  ctx.fillStyle = k ? "#7a8aa8" : "#33447a"; rr(40, 150, 240, 500, 40); ctx.fill();
}

// ------------------------------------------------------------ Hälften
function half(k, t) {
  const where = stateAt(k ? BOT : TOP, t), fc = stateAt(k ? BOT_FACE : TOP_FACE, t);
  const col = k ? "#4ac07a" : "#4a8aea";
  const writing = k === 1 && ((t > 9.3 && t < 25) || (t > 28 && t < 31));
  switch (where) {
    case "class": {
      classroom(t, k); teacher(t);
      seated(t, k, { pose: poseX(writing ? "write" : "desk", t), face: fc, sweat: k === 0 });
      desk(t, k, valAt(PAPER_ON_DESK, t) > 0.5);
      if (k === 1 && t > 22 && t < 23.6) { ctx.fillStyle = "#fff"; ctx.font = "900 50px InterBlk"; ctx.textAlign = "center"; ctx.fillText("?", 660, 250 + Math.sin(t * 4) * 6); }
      if (k === 1 && t >= 23.6 && t < 24.4) { ctx.fillStyle = "#ffe066"; ctx.font = "60px sans-serif"; ctx.textAlign = "center"; ctx.fillText("💡", 660, 250); }
      break;
    }
    case "close": {
      classroom(t, k);
      if (k === 0 && t < 6) { ctx.save(); ctx.translate(-220, -40); ctx.scale(1.1, 1.1); teacher(Math.min(t, 2.4)); ctx.restore(); }
      guy(540, 1180, 2.4, { col, pose: poseX(k ? "calm" : "stiff", t), face: fc, sweat: k === 0 }, t);
      break;
    }
    case "closeq": {
      classroom(t, k); guy(540, 1180, 2.4, { col, pose: poseX("stiff", t), face: "dizzy", sweat: true }, t);
      ctx.fillStyle = "#fff"; ctx.font = "900 48px InterBlk"; ctx.textAlign = "center"; for (let i = 0; i < 7; i++) { const a = i / 7 * 7 + t * 1.2; ctx.fillText("?", 540 + Math.cos(a) * 260, 300 + Math.sin(a) * 150); }
      break;
    }
    case "paper": paperClose(t, k, k ? "write" : "q"); break;
    case "paper2": paperClose(t, k, "q2"); break;
    case "erase": paperClose(t, k, "erase"); break;
    case "grade": paperClose(t, k, "grade"); break;
    case "clock": clockClose(t, k); break;
    case "think": classroom(t, k); seated(t, k, { pose: poseX("head", t), face: t < THINK_Q ? "worried" : "panic", sweat: true }); desk(t, k, true); thinkCloud(t); break;
    case "fan": {
      classroom(t, k);
      ctx.save(); ctx.translate(540, 30); ctx.fillStyle = "#1a2440"; ctx.fillRect(-6, -30, 12, 50); ctx.beginPath(); ctx.ellipse(0, 24, 26, 12, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.09; ctx.save(); ctx.translate(0, 24); ctx.scale(1, 0.25); ctx.rotate(a); ctx.fillStyle = "#2a3456"; rr(20, -24, 220, 48, 20); ctx.fill(); ctx.restore(); }
      ctx.restore();
      const look = Math.sin(t * 2.5);
      seated(t, k, { pose: poseX("desk", t), face: look > 0.3 ? "worried" : look < -0.3 ? "panic" : "worried", sweat: true }); desk(t, k, true);
      break;
    }
    case "drop": {
      classroom(t, k); seated(t, k, { pose: poseX("desk", t), face: fc, sweat: true }); desk(t, k, true);
      const p = ramp(t, DROP[0], DROP[1]); ctx.save(); ctx.translate(lerp(610, 760, p), 500 + p * p * 140); ctx.rotate(p * 9); ctx.fillStyle = "#f2c94c"; ctx.fillRect(-60, -6, 120, 12); ctx.restore();
      break;
    }
    case "window": {
      classroom(t, k); ctx.save(); ctx.translate(-700, -60); ctx.scale(1.9, 1.9); ctx.fillStyle = "#f2efe8"; rr(720, 60, 300, 280, 6); ctx.fill(); ctx.fillStyle = "#bfe6f0"; rr(732, 72, 276, 256, 4); ctx.fill();
      ctx.fillStyle = "#5aa04a"; ctx.beginPath(); ctx.arc(900, 170, 70, 0, 7); ctx.arc(850, 210, 50, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#e8a03a"; for (let i = 0; i < 6; i++) { const ph = (t * 0.3 + i / 6) % 1; ctx.save(); ctx.translate(700 + Math.sin(i * 3 + t) * 200, ph * 600); ctx.rotate(t * 2 + i); ctx.beginPath(); ctx.ellipse(0, 0, 14, 7, 0, 0, 7); ctx.fill(); ctx.restore(); }
      guy(330, 900, 1.6, { col, pose: poseX("calm", t), face: "smile", flip: true }, t);
      break;
    }
    case "cry": classroom(t, k); guy(540, 1180, 2.4, { col, pose: poseX("calm", t), face: "cry" }, t); break;
    case "holdgrade": {
      classroom(t, k); guy(540, 1100, 2.0, { col, pose: poseX("shrug", t), face: "smile" }, t);
      ctx.save(); ctx.translate(540, 560); ctx.rotate(-0.05); ctx.fillStyle = "#fbfaf6"; rr(-80, -100, 160, 200, 8); ctx.fill(); ctx.fillStyle = "#e8242e"; ctx.font = "900 120px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("6", 0, 8); ctx.restore();
      break;
    }
    case "headdown": case "empty": {
      const e = where === "empty";
      classroom(t, k, e ? 0.25 : 0);
      if (!e) { const lx = valAt(LEAVERS, t); [[0, "#c86a3a"], [140, "#7a5ac8"]].forEach(([o, c]) => guy(lx - o, 600, 0.6, { col: c, pose: poseOf("walk", t + o), face: "happy" }, t)); }
      ctx.save(); if (e) { ctx.translate(540, 560); ctx.scale(0.6, 0.6); ctx.translate(-540, -560); }
      desk(t, k, false); headDown(t, 540, 500, 1, col); ctx.restore();
      if (e) { for (const x of [200, 880]) { ctx.fillStyle = PAL[0].desk; rr(x - 110, 520, 220, 22, 6); ctx.fill(); } }
      break;
    }
    case "toss": {
      classroom(t, k);
      ctx.fillStyle = "#5a6a7a"; ctx.beginPath(); ctx.moveTo(760, 470); ctx.lineTo(880, 470); ctx.lineTo(866, 610); ctx.lineTo(774, 610); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#3a4a5a"; ctx.fillRect(756, 462, 128, 14);
      const thrown = t >= TOSS[0]; guy(330, 620, 0.9, { col, pose: poseX(t >= TOSS[1] ? "cheer" : "throw", t), face: "happy" }, t);
      const p = ramp(t, TOSS[0], TOSS[1]);
      if (p < 1) { const bx = thrown ? lerp(420, 820, p) : 420, by = thrown ? lerp(330, 470, p) - Math.sin(p * Math.PI) * 220 : 330; ctx.fillStyle = "#f2efe8"; ctx.beginPath(); ctx.arc(bx, by, 22, 0, 7); ctx.fill(); ctx.strokeStyle = "#c0c6da"; ctx.lineWidth = 2; ctx.stroke(); }
      if (t >= TOSS[1] && t < TOSS[1] + 0.8) { ctx.fillStyle = "#ffe066"; ctx.font = "900 40px InterBlk"; ctx.textAlign = "center"; ctx.fillText("✨", 820, 420); }
      break;
    }
    case "friends": {
      const g = ctx.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, "#f8b04a"); g.addColorStop(1, "#f0d08a"); ctx.fillStyle = g; ctx.fillRect(0, 0, PW, PH);
      for (const x of [100, 360, 720, 980]) { ctx.fillStyle = "#6a3a1a"; ctx.fillRect(x - 10, 260, 20, 240); ctx.fillStyle = "#e8702a"; ctx.beginPath(); ctx.arc(x, 230, 80, 0, 7); ctx.arc(x - 50, 270, 50, 0, 7); ctx.arc(x + 50, 270, 50, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#c8805a"; ctx.fillRect(0, 500, PW, PH - 500);
      ctx.fillStyle = "#e8702a"; for (let i = 0; i < 10; i++) { const ph = (t * 0.25 + i / 10) % 1; ctx.save(); ctx.translate((i * 113 + Math.sin(t + i) * 40) % PW, ph * 520); ctx.rotate(t + i); ctx.beginPath(); ctx.ellipse(0, 0, 12, 6, 0, 0, 7); ctx.fill(); ctx.restore(); }
      [[340, "#a07ae0", "#2a1a14", 1.3], [540, col, HAIR, 0], [740, "#f08a2a", "#c03a1a", 2.1]].forEach(([x, c, h, sd]) => guy(x, 610, 0.85, { col: c, hair: h, pose: poseOf("walk", t + sd), face: "happy" }, t));
      break;
    }
    case "train": {
      trainWin(t, k);
      if (k === 0) {
        guy(190, 790, 1.6, { col, pose: poseX("head", t), face: "cry" }, t);
        // Mütze
        ctx.save(); ctx.translate(190, 790 - 300 * 1.6 - 46); ctx.scale(1.07, 1.07); ctx.fillStyle = "#b8303a"; ctx.beginPath(); ctx.arc(0, 0, 80, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#e8e2d6"; rr(-84, -8, 168, 26, 10); ctx.fill(); ctx.beginPath(); ctx.arc(0, -82, 16, 0, 7); ctx.fill(); ctx.restore();
      } else guy(190, 790, 1.6, { col, pose: poseX("sitwin", t), face: t % 6 < 3 ? "smile" : "calm" }, t);
      break;
    }
  }
}
function drawHalf(k, t) {
  const y0 = k ? BOTY : TOPY;
  ctx.save(); ctx.beginPath(); ctx.rect(0, y0, PW, PH); ctx.clip(); ctx.translate(0, y0);
  half(k, t);
  if (t > 2.5 && t < END[0] && !SPLIT_TXT.some(([a, b]) => t >= a && t < b)) {
    ctx.font = "900 34px InterBlk"; const txt = k ? "LASS ES PASSIEREN" : "PANIK", w = ctx.measureText(txt).width + 30;
    ctx.globalAlpha = ramp(t, 2.5, 2.8); ctx.fillStyle = k ? "#2ab07a" : "#e8343e"; rr(30, 24, w, 52, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, 45, 52); ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.fillStyle = k ? "#2ab07a" : "#e8343e"; ctx.fillRect(0, k ? y0 : y0 + PH - 4, PW, 4);
}
function splitText(t) {
  const s = SPLIT_TXT.find(([a, b]) => t >= a && t < b); if (!s) return;
  const [a, b, lines, style] = s, p = win(t, a, b, 0.25);
  ctx.save(); ctx.globalAlpha = p; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  lines.forEach((l, i) => { const y = TOPY + PH + (i ? 52 : -52); const sc = 0.8 + 0.2 * back(ramp(t, a + i * 0.25, a + i * 0.25 + 0.35));
    ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc); ctx.font = `900 ${l.length > 10 ? 84 : 100}px InterBlk`; ctx.lineWidth = 12; ctx.strokeStyle = "#0a0a14"; ctx.strokeText(l, 0, 0);
    ctx.fillStyle = style === "red" ? (i ? "#ffffff" : "#ff3a3a") : (i ? "#ffc23a" : "#ffffff"); ctx.fillText(l, 0, 0); ctx.restore(); });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = "none";
  const g = ctx.createRadialGradient(540, 905, 100, 540, 905, 1000); g.addColorStop(0, "#161a36"); g.addColorStop(1, "#06070f"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawHalf(0, t); drawHalf(1, t);
  if (t >= END[0]) {
    const b = ramp(t, END[0], END[0] + 0.6);
    const o = off.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.drawImage(cv, 0, 0);
    ctx.filter = `blur(${(14 * b).toFixed(1)}px)`; ctx.drawImage(off, 0, 0); ctx.filter = "none";
    ctx.fillStyle = `rgba(6,6,16,${0.35 * b})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ENDTXT.forEach(([s0, txt, c], i) => { const p = ramp(t, s0, s0 + 0.4); if (p <= 0) return; ctx.globalAlpha = p;
      ctx.save(); ctx.translate(540, 800 + i * 105); const sc = 0.85 + 0.15 * back(p); ctx.scale(sc, sc); ctx.font = "900 86px InterBlk"; ctx.lineWidth = 12; ctx.strokeStyle = "#0a0a14"; ctx.strokeText(txt, 0, 0); ctx.fillStyle = c; ctx.fillText(txt, 0, 0); ctx.restore(); });
    ctx.restore();
  }
  splitText(t);
  const f = Math.max(1 - ramp(t, 0, 0.4), ramp(t, 62.4, 63.0));
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  const cuts = []; for (const L of [TOP, BOT]) for (const [a] of L) if (a > 0 && !cuts.includes(a)) cuts.push(a);
  const scratch = [[9.6, 12.4], [18.6, 21.8], [12.5, 15.3], [22.0, 25.0], [28.0, 31.0]];
  return { duration: window.DURATION, cuts: cuts.sort((a, b) => a - b), split: SPLIT_TXT.map(s => s[0]), handout: HAND_OUT.map(h => h[0]), qmarks: [9.6, 12.2], scratch,
    clock: CLOCK_SPIN, think: THINK[0], thinkQ: THINK_Q, brk: BREAK, erase: ERASE, rip: RIP, drop: DROP[1], grade: GRADE, toss: TOSS, train: 50.0, end: ENDTXT.map(e => e[0]), idea: 23.6 };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
