// "POV: du musst zum Friseur … aber du musst anrufen." – deutsche Version (Idee: @milo.hoodie), ohne Sprecher, 53 s.
// Er sucht den Friseur, schreibt ein Anruf-Skript, übt flüsternd, ruft an, stottert, legt auf – und bucht dann online.
// Alles über Keyframe-Listen [t, wert] gesteuert (valAt = linear, stateAt = Stufe).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 53.0;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

// ------------------------------------------------------------ Keyframes
const stateAt = (L, t) => { let v = L[0][1]; for (const k of L) if (t >= k[0]) v = k[1]; return v; };
function valAt(L, t, i = 1) {
  if (t <= L[0][0]) return L[0][i];
  for (let k = 1; k < L.length; k++) if (t <= L[k][0]) { const a = L[k - 1], b = L[k]; return lerp(a[i], b[i], easeIO((t - a[0]) / Math.max(1e-6, b[0] - a[0]))); }
  return L[L.length - 1][i];
}
const INTRO_END = 4.1;
const PANEL = [[0, "none"], [4.4, "search"], [6.0, "map"], [8.5, "notes"], [17.2, "map"], [21.0, "call"], [25.4, "talk"], [32.3, "none"], [36.6, "map2"], [39.35, "book"], [41.0, "booked"], [43.4, "none"]];
const PANEL_A = [[4.2, 0], [4.55, 1], [31.9, 1], [32.3, 0], [36.5, 0], [36.9, 1], [42.9, 1], [43.4, 0]];
const ZOOM = [[0, 1], [6.7, 1], [7.1, 1.16], [8.0, 1.16], [8.4, 1], [42.3, 1], [43.3, 0.9]];
const SEARCH_TXT = "friseur in der nähe", SEARCH_TYPE = [4.7, 5.8];
const NOTES = ["hallo, ich würde gern einen Haarschnitt buchen", "für Samstag, so gegen 14 Uhr?", "ich heiße Jonas", "danke, tschüss"];
const NOTE_TYPE = [[9.0, 10.0], [10.1, 10.9], [11.0, 11.5], [11.6, 12.1]];
const PRACTICE = [12.4, 13.85, 15.3], LINE_DUR = 0.36;
const SCROLL = [[36.9, 0], [37.9, 160]];
const CALL_PULSE = [17.4, 20.5];
const PRESS = [20.5, 39.1, 40.0, 40.5, 40.9];
const DAY_SEL = 40.0, TIME_SEL = 40.5, CONFIRM = 40.9, BOOKED = 41.0;
// Zeigefinger [t, x, y, alpha]
const HAND = [[17.6, 380, 1010, 0], [18.0, 322, 840, 1], [18.5, 318, 816, 1], [18.9, 380, 950, 1], [19.4, 336, 880, 1], [20.2, 310, 818, 1], [20.5, 304, 806, 1], [20.85, 340, 930, 0],
  [38.3, 620, 1010, 0], [38.75, 548, 790, 1], [39.1, 540, 768, 1], [39.45, 600, 640, 1], [39.8, 626, 578, 1], [40.0, 626, 568, 1], [40.3, 390, 770, 1], [40.5, 369, 752, 1], [40.72, 520, 850, 1], [40.9, 540, 832, 1], [41.25, 620, 1010, 0]];
// Gespräch (Sprechblasen)
const TALK = [[25.6, "l", "Salon Schnittpunkt, hallo?"], [26.6, "r", "h-hallo… ich hätte gern einen… einen Haar… einen Schnitt…", 29.0], [29.2, "l", "klar! für wann?"], [30.2, "r", "äh… ja."], [31.2, "l", "…wie bitte?"]];
const BPM = [[21.4, 98], [22.4, 111], [23.1, 125], [23.8, 138], [24.4, 147], [25.0, 150], [32.3, 150]];
const HEART = [21.4, 32.3];
const RINGS = [21.4, 23.4], CONNECT = 25.4, HANGUP = 32.25;
const POSE = [[0, "hold"], [21.0, "ear"], [32.3, "face"], [36.4, "hold"]];
const TOSS = [32.5, 33.1];
const FACE = [[0, "annoyed"], [1.0, "blow"], [1.5, "smug"], [2.0, "neutral"], [2.5, "worried"], [3.2, "neutral"],
  [INTRO_END, "neutral"], [6.9, "wide"], [7.6, "worried"], [8.5, "neutral"], [9.4, "focus"], [12.3, "whisper"], [16.9, "neutral"], [17.5, "wide"], [18.6, "worried"], [19.2, "closed"], [20.1, "worried"], [20.6, "wide"],
  [21.5, "worried"], [25.5, "wide"], [26.6, "stammer"], [29.2, "worried"], [30.2, "stammer"], [31.2, "shock"], [32.3, "cringe"], [36.4, "sad"], [37.0, "neutral"], [38.2, "wide"], [39.4, "focus"], [41.0, "happy"], [42.4, "calm"], [43.6, "sad"]];
const BLUSH = [[0, 0], [21.3, 0], [22.5, 0.35], [25.5, 0.6], [26.5, 1], [36.4, 1], [38, 0.6], [41.5, 0.5], [43.6, 0.7]];
const SWEAT = [[0, 0], [2.4, 0], [2.6, 1], [3.1, 1], [3.2, 0], [7.5, 0], [7.6, 1], [8.4, 1], [8.5, 0], [17.4, 0], [17.5, 1], [32.2, 1], [32.3, 0]];
const WHISPER = [12.4, 16.8];
const DIM = [[0, 0], [43.4, 0], [44.2, 0.58]];
const CAPS = [
  [43.8, 47.9, [["er hat ein Skript geschrieben", 43.9, false], ["für einen Anruf.", 44.5, false], ["und dann doch online gebucht.", 45.2, true]]],
  [48.2, 52.6, [["für alle, die lieber", 48.3, false], ["schreiben", 48.9, true], ["als anrufen.", 49.5, false]]],
];
let T = 0;

// ------------------------------------------------------------ Raum
const PX = 180, PY = 380, PW = 720, PH = 500;
const BX = 540, SEAT = 1330;
function room(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#081217"); g.addColorStop(0.5, "#123038"); g.addColorStop(1, "#060c10");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(540, 1000, 200, 540, 1000, 1000); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)");
  // Fenster mit Mond
  ctx.fillStyle = "#0b1a20"; rr(712, 552, 176, 336, 10); ctx.fill();
  const sky = ctx.createLinearGradient(0, 566, 0, 874); sky.addColorStop(0, "#9bc0d0"); sky.addColorStop(1, "#5c8494");
  ctx.fillStyle = sky; rr(724, 566, 152, 308, 6); ctx.fill();
  ctx.fillStyle = "#f2e2b0"; ctx.beginPath(); ctx.arc(840, 610, 22, 0, 7); ctx.fill();
  ctx.fillStyle = "#0b1a20"; ctx.fillRect(796, 566, 8, 308);
  ctx.fillStyle = "rgba(10,26,32,0.7)"; ctx.fillRect(724, 566, 30, 308); ctx.fillRect(846, 566, 30, 308);
  // Kopfteil des Betts
  ctx.fillStyle = "#16343d"; rr(170, 1010, 740, 300, 44); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.04)"; rr(170, 1010, 740, 34, 17); ctx.fill();
  // Kissen links/rechts
  ctx.fillStyle = "#1d4652"; ctx.beginPath(); ctx.ellipse(270, 1250, 110, 50, -0.15, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(810, 1250, 110, 50, 0.15, 0, 7); ctx.fill();
  // Uhr
  ctx.fillStyle = "#1a0a0a"; rr(92, 1166, 120, 44, 8); ctx.fill();
  ctx.fillStyle = "#ff5a5a"; ctx.font = "700 26px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("16:10", 152, 1189);
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
function blanket(t) {
  ctx.fillStyle = "#1a3c46"; ctx.beginPath(); ctx.moveTo(40, 1360); ctx.quadraticCurveTo(540, 1270, 1040, 1360); ctx.lineTo(1040, 1580); ctx.quadraticCurveTo(540, 1610, 40, 1580); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 4;
  for (const k of [0.3, 0.6]) { ctx.beginPath(); ctx.moveTo(60, 1360 + k * 220); ctx.quadraticCurveTo(540, 1290 + k * 240, 1020, 1360 + k * 220); ctx.stroke(); }
  // Handy auf der Decke, wenn weggeworfen
  if (stateAt(POSE, t) === "face" && t >= TOSS[0]) {
    const p = easeOut(ramp(t, TOSS[0], TOSS[1]));
    const x = lerp(560, 780, p), y = lerp(1260, 1420, p) - Math.sin(p * Math.PI) * 120;
    ctx.save(); ctx.translate(x, y); ctx.rotate(lerp(0, 2.6, p)); ctx.fillStyle = "#0a0c12"; rr(-46, -24, 92, 48, 8); ctx.fill(); ctx.restore();
  }
  const f = ctx.createLinearGradient(0, 1560, 0, H); f.addColorStop(0, "#060c10"); f.addColorStop(1, "#03070a");
  ctx.fillStyle = f; ctx.fillRect(0, 1580, W, H - 1580);
}

// ------------------------------------------------------------ Junge mit Kapuze
const INK = "#14171f", SKIN = "#f2eee6";
function face(x, hy, kind, t) {
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const ey = hy + 14, ex = 25;
  const dot = (dy = 0) => { for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * ex, ey + dy, 7, 9, 0, 0, 7); ctx.fill(); } };
  const ring = (r = 17, pr = 6) => { for (const s of [-1, 1]) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + s * ex, ey, r, 0, 7); ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + s * ex, ey, pr, 0, 7); ctx.fill(); } ctx.lineWidth = 4.5; };
  const line = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
  const brows = (inner, outer) => { line([x - 40, ey - 22 + outer, x - 14, ey - 22 + inner]); line([x + 40, ey - 22 + outer, x + 14, ey - 22 + inner]); };
  const wob = (w, y0, a) => { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16; const px = x - w + 2 * w * u, py = y0 + Math.sin(u * Math.PI * 3 + t * 18) * a; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); };
  const my = hy + 50;
  switch (kind) {
    case "annoyed": for (const s of [-1, 1]) { line([x + s * ex - 10, ey - 2, x + s * ex + 10, ey - 2]); ctx.beginPath(); ctx.arc(x + s * ex, ey + 2, 6, 0, Math.PI); ctx.fill(); } line([x - 10, my, x + 10, my]); break;
    case "blow": dot(); ctx.beginPath(); ctx.ellipse(x + 6, my, 7, 9, 0, 0, 7); ctx.stroke(); break;
    case "smug": for (const s of [-1, 1]) { line([x + s * ex - 10, ey - 3, x + s * ex + 10, ey - 3]); ctx.beginPath(); ctx.arc(x + s * ex + 4, ey + 1, 6, 0, Math.PI); ctx.fill(); } ctx.beginPath(); ctx.moveTo(x - 12, my); ctx.quadraticCurveTo(x + 4, my + 6, x + 16, my - 6); ctx.stroke(); break;
    case "wide": ring(); line([x - 8, my, x + 8, my]); break;
    case "shock": ring(19, 4); ctx.beginPath(); ctx.ellipse(x, my + 2, 9, 12, 0, 0, 7); ctx.fill(); break;
    case "worried": dot(); brows(-6, 4); wob(12, my, 3); break;
    case "stammer": ring(16, 5); brows(-8, 4); wob(14, my, 4); break;
    case "closed": for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * ex, ey - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } line([x - 8, my, x + 8, my]); break;
    case "focus": dot(4); brows(2, 0); line([x - 8, my, x + 8, my]); break;
    case "whisper": for (const s of [-1, 1]) { line([x + s * ex - 10, ey, x + s * ex + 10, ey]); ctx.beginPath(); ctx.arc(x + s * ex, ey + 3, 6, 0, Math.PI); ctx.fill(); } { const o = 3 + 4 * Math.abs(Math.sin(t * 9)); ctx.beginPath(); ctx.ellipse(x, my, 6, o, 0, 0, 7); ctx.fill(); } break;
    case "cringe": for (const s of [-1, 1]) line([x + s * ex - 10 * s, ey - 8, x + s * ex + 8 * s, ey, x + s * ex - 10 * s, ey + 8]); wob(14, my, 3); break;
    case "sad": dot(5); brows(-4, 6); ctx.beginPath(); ctx.arc(x, my + 10, 11, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); break;
    case "happy": for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * ex, ey + 4, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); } ctx.beginPath(); ctx.arc(x, my - 8, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); break;
    case "calm": for (const s of [-1, 1]) line([x + s * ex - 9, ey + 2, x + s * ex + 9, ey + 2]); ctx.beginPath(); ctx.arc(x, my - 6, 9, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); break;
    default: dot(); line([x - 8, my, x + 8, my]);
  }
}
function boy(t, o) {
  const x = BX, y = SEAT, hy = y - 230;
  const jit = o.jitter ? Math.sin(t * 53) * o.jitter : 0;
  ctx.save(); ctx.translate(jit, 0);
  // Hoodie
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x - 130, y + 20); ctx.quadraticCurveTo(x - 140, y - 150, x, y - 172); ctx.quadraticCurveTo(x + 140, y - 150, x + 130, y + 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, y - 150); ctx.lineTo(x - 18, y - 100); ctx.moveTo(x + 14, y - 150); ctx.lineTo(x + 18, y - 100); ctx.stroke();
  ctx.fillStyle = "#e9c46a"; ctx.font = "800 22px InterBlk"; ctx.textAlign = "center"; ctx.fillText("M", x + 46, y - 112);
  // Kapuze + Gesicht
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, hy, 94, 0, 7); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(x, hy + 12, 68, 0, 7); ctx.fill();
  // Pony (zu lang -> Friseur!) ; blow hebt ihn an
  const lift = o.blow || 0;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x - 72, hy + 4); ctx.lineTo(x - 52, hy - 30 + 4 * lift);
  ctx.lineTo(x - 34, hy + 2 - 24 * lift); ctx.lineTo(x - 14, hy - 34); ctx.lineTo(x + 6, hy - 4 - 20 * lift); ctx.lineTo(x + 26, hy - 36); ctx.lineTo(x + 46, hy - 2 - 18 * lift); ctx.lineTo(x + 62, hy - 30); ctx.lineTo(x + 74, hy + 6); ctx.lineTo(x + 72, hy - 72); ctx.lineTo(x - 72, hy - 72); ctx.closePath(); ctx.fill();
  // Röte
  if (o.blush > 0) { ctx.fillStyle = `rgba(255,110,130,${0.55 * o.blush})`; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 40, hy + 40, 18, 11, 0, 0, 7); ctx.fill(); } }
  if (o.pose !== "face") face(x, hy, o.face, t);
  // Schweiß
  if (o.sweat > 0) {
    const k = (t * 0.9) % 1; ctx.globalAlpha = o.sweat * (1 - k * 0.6);
    ctx.fillStyle = "#8fd6ff"; const sx = x + 64, sy = hy - 24 + k * 30;
    ctx.beginPath(); ctx.moveTo(sx, sy - 18); ctx.quadraticCurveTo(sx + 12, sy, sx, sy + 6); ctx.quadraticCurveTo(sx - 12, sy, sx, sy - 18); ctx.fill(); ctx.globalAlpha = 1;
  }
  // Arme / Handy
  if (o.pose === "hold") {
    const py = y - 85;
    const gl = ctx.createRadialGradient(x, py - 60, 10, x, py - 60, 260); gl.addColorStop(0, "rgba(140,200,255,0.25)"); gl.addColorStop(1, "rgba(140,200,255,0)"); ctx.fillStyle = gl; ctx.fillRect(x - 260, py - 320, 520, 520);
    ctx.fillStyle = "#0a0c12"; rr(x - 28, py - 44, 56, 84, 9); ctx.fill(); ctx.fillStyle = "#8fd0ff"; rr(x - 22, py - 38, 44, 70, 5); ctx.fill();
    ctx.fillStyle = SKIN; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 32, py + 22, 15, 13, 0, 0, 7); ctx.fill(); }
  } else if (o.pose === "ear") {
    // rechter Arm (Bildseite links) zum Ohr
    ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 92, y - 110); ctx.quadraticCurveTo(x - 150, y - 170, x - 92, hy + 30); ctx.stroke();
    ctx.save(); ctx.translate(x - 74, hy + 8); ctx.rotate(-0.25); ctx.fillStyle = "#0a0c12"; rr(-16, -48, 32, 96, 8); ctx.fill(); ctx.restore();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(x - 92, hy + 34, 17, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x + 60, y - 30, 20, 15, 0, 0, 7); ctx.fill();
  } else if (o.pose === "face") {
    // Hände vors Gesicht, Röte schaut raus
    const sh = Math.sin(t * 6) * 3;
    ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.lineCap = "round";
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 96, y - 110); ctx.quadraticCurveTo(x + s * 110, y - 60, x + s * 34, hy + 52); ctx.stroke(); }
    ctx.fillStyle = SKIN; ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 3;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 30, hy + 22 + sh * s, 34, 40, s * 0.2, 0, 7); ctx.fill(); ctx.stroke(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, hy + 74, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------ Herz
function drawHeart(x, y, s, col) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 10); ctx.bezierCurveTo(-26, -8, -14, -30, 0, -16); ctx.bezierCurveTo(14, -30, 26, -8, 0, 10); ctx.fill(); ctx.restore(); }
function heart(t) {
  if (t < HEART[0] || t >= HEART[1]) return;
  const a = ramp(t, HEART[0], HEART[0] + 0.3) * (1 - ramp(t, HEART[1] - 0.2, HEART[1]));
  const bpm = Math.round(valAt(BPM, t)), ph = beatPhase(t), s = 1 + 0.18 * Math.exp(-ph * 9);
  ctx.save(); ctx.globalAlpha = a;
  const hx = BX, hy = SEAT - 60;
  const g = ctx.createRadialGradient(hx, hy, 4, hx, hy, 90); g.addColorStop(0, "rgba(255,60,80,0.5)"); g.addColorStop(1, "rgba(255,60,80,0)"); ctx.fillStyle = g; ctx.fillRect(hx - 90, hy - 90, 180, 180);
  ctx.translate(hx, hy); ctx.scale(s, s); drawHeart(0, 4, 2.2, "#ff3b55"); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "rgba(20,8,10,0.85)"; rr(720, 1226, 170, 56, 16); ctx.fill();
  ctx.save(); ctx.translate(752, 1254); ctx.scale(s, s); drawHeart(0, 2, 1.0, "#ff3b55"); ctx.restore();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 30px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(bpm, 774, 1255);
  ctx.fillStyle = "#ff8a9a"; ctx.font = "700 18px InterSB"; ctx.fillText("bpm", 832, 1258);
  ctx.restore();
}
// Schläge: Phase seit dem letzten Schlag (in Sekunden), Schläge über die BPM-Keyframes integriert
const BEATS = (() => { const b = []; let t = HEART[0]; while (t < HEART[1]) { b.push(t); t += 60 / valAt(BPM, t); } return b; })();
function beatPhase(t) { let last = -9; for (const b of BEATS) if (b <= t) last = b; return t - last; }

// ------------------------------------------------------------ Handy-Oberflächen
function phoneFrame(dark = true) {
  ctx.fillStyle = dark ? "#11151d" : "#f3eedc"; rr(0, 0, PW, PH, 28); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2; rr(0, 0, PW, PH, 28); ctx.stroke();
  ctx.fillStyle = dark ? "#c8cfdb" : "#4a4434"; ctx.font = "700 16px InterSB"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("16:10", 30, 20);
  rr(PW - 62, 13, 32, 14, 3); ctx.fill();
}
function searchBar(txt, caret) {
  ctx.fillStyle = "#232a36"; rr(24, 40, PW - 48, 52, 26); ctx.fill();
  ctx.strokeStyle = "#8a93a6"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(54, 64, 9, 0, 7); ctx.moveTo(61, 71); ctx.lineTo(68, 78); ctx.stroke();
  ctx.fillStyle = txt ? "#e8ecf2" : "#6c7486"; ctx.font = "600 22px InterSB"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText((txt || "Suchen") + (caret ? "|" : ""), 84, 66);
}
function pill(x, y, w, h, label, bg, fg, ring = 0) {
  ctx.fillStyle = bg; rr(x, y, w, h, h / 2); ctx.fill();
  if (ring > 0) { ctx.strokeStyle = `rgba(255,255,255,${ring})`; ctx.lineWidth = 4; rr(x - 5, y - 5, w + 10, h + 10, h / 2 + 5); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.font = "700 21px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}
function mapUI(t, scroll) {
  phoneFrame();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 102, PW, PH - 102); ctx.clip(); ctx.translate(0, -scroll);
  // Karte
  ctx.fillStyle = "#1b2430"; ctx.fillRect(0, 104, PW, 150);
  ctx.strokeStyle = "#2c3746"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(0, 190); ctx.lineTo(PW, 150); ctx.moveTo(240, 104); ctx.lineTo(300, 254); ctx.moveTo(520, 104); ctx.lineTo(470, 254); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 236); ctx.lineTo(PW, 220); ctx.moveTo(620, 104); ctx.lineTo(660, 254); ctx.stroke();
  const pinY = 166 - Math.abs(Math.sin(t * 3)) * 6;
  ctx.fillStyle = "#b8e04a"; ctx.beginPath(); ctx.arc(380, pinY, 14, Math.PI, 0); ctx.lineTo(380, pinY + 24); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#1b2430"; ctx.beginPath(); ctx.arc(380, pinY, 5, 0, 7); ctx.fill();
  // Infos
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff"; ctx.font = "900 34px InterBlk"; ctx.fillText("Salon Schnittpunkt", 28, 296);
  ctx.fillStyle = "#f2c94c"; ctx.font = "700 20px InterSB"; ctx.fillText("★ 4,8", 28, 334); ctx.fillStyle = "#9aa3b5"; ctx.fillText("(212) · Friseur", 96, 334);
  ctx.fillStyle = "#6fd66f"; ctx.fillText("Geöffnet", 28, 366); ctx.fillStyle = "#9aa3b5"; ctx.fillText("· schließt um 19 Uhr · 0,6 km", 122, 366);
  const pulse = t > CALL_PULSE[0] && t < CALL_PULSE[1] ? 0.5 + 0.5 * Math.sin(t * 8) : (t > 6.8 && t < 8.4 ? 0.8 : 0);
  const pressed = Math.abs(t - PRESS[0]) < 0.12;
  pill(24, 394, 200, 56, "📞 Anrufen", pressed ? "#1f5fd0" : "#2f7bff", "#ffffff", pulse);
  pill(240, 394, 180, 56, "Route", "#262e3c", "#d4dae4");
  pill(436, 394, 160, 56, "Teilen", "#262e3c", "#d4dae4");
  ctx.fillStyle = "#9aa3b5"; ctx.font = "600 19px InterSB"; ctx.textAlign = "left"; ctx.fillText("Öffnungszeiten: Mo–Sa 10–19 Uhr", 28, 480);
  // Online buchen (erst nach dem Scrollen sichtbar)
  const glow = t > 37.9 && t < 39.35 ? 0.6 + 0.4 * Math.sin(t * 8) : 0;
  const onP = Math.abs(t - PRESS[1]) < 0.12;
  ctx.fillStyle = onP ? "#1f7a3a" : "#2a9a4a"; rr(24, 510, PW - 48, 66, 20); ctx.fill();
  if (glow > 0) { ctx.strokeStyle = `rgba(200,240,60,${glow})`; ctx.lineWidth = 5; rr(18, 504, PW - 36, 78, 24); ctx.stroke(); }
  ctx.fillStyle = "#ffffff"; ctx.font = "900 26px InterBlk"; ctx.textAlign = "center"; ctx.fillText("📅 Online buchen", PW / 2, 544);
  ctx.fillStyle = "#9aa3b5"; ctx.font = "600 18px InterSB"; ctx.fillText("sofortige Bestätigung · kein Anruf nötig", PW / 2, 604);
  ctx.restore();
  searchBar(SEARCH_TXT, false);
}
function searchUI(t) {
  phoneFrame();
  const p = clamp((t - SEARCH_TYPE[0]) / (SEARCH_TYPE[1] - SEARCH_TYPE[0]));
  searchBar(SEARCH_TXT.slice(0, Math.floor(SEARCH_TXT.length * p)), Math.sin(t * 10) > 0);
  ctx.fillStyle = "#1a202b"; for (let i = 0; i < 4; i++) { rr(24, 120 + i * 90, PW - 48, 70, 14); ctx.fill(); }
}
function notesUI(t) {
  phoneFrame(false);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#c79a1e"; ctx.font = "700 18px InterSB"; ctx.fillText("‹ Notizen", 28, 52);
  ctx.fillStyle = "#2a2618"; ctx.font = "900 34px InterBlk"; ctx.fillText("Anruf-Skript 😬", 28, 100);
  // aktuelle Übungszeile
  let hl = -1, round = 0;
  PRACTICE.forEach((s, r) => { if (t >= s && t < s + LINE_DUR * 4) { hl = Math.floor((t - s) / LINE_DUR); round = r + 1; } });
  NOTES.forEach((ln, i) => {
    const [a, b] = NOTE_TYPE[i]; if (t < a) return;
    const n = Math.floor(ln.length * clamp((t - a) / (b - a)));
    const y = 160 + i * 58;
    if (i === hl) { ctx.fillStyle = "#c8f03c"; rr(18, y - 24, PW - 36, 48, 8); ctx.fill(); }
    ctx.fillStyle = "#3a3524"; ctx.font = "600 25px InterSB"; ctx.fillText(ln.slice(0, n) + (n < ln.length && Math.sin(t * 10) > 0 ? "|" : ""), 30, y);
  });
  if (round > 0 || t > PRACTICE[2] + LINE_DUR * 4) {
    const r = Math.max(1, round || 3);
    ctx.fillStyle = "#2a2618"; rr(PW / 2 - 110, PH - 70, 220, 46, 23); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "700 20px InterSB"; ctx.textAlign = "center"; ctx.fillText(`Übung ${r}… 😬`, PW / 2, PH - 46);
  }
}
function poleAvatar(x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.translate(x, y); ctx.rotate(-0.7); const sw = r * 0.42;
  for (let i = -6; i <= 6; i++) { ctx.fillStyle = i % 2 ? "#e0383e" : "#2f5fd0"; ctx.fillRect(i * sw * 1.5, -2 * r, sw * 0.75, 4 * r); }
  ctx.restore(); ctx.strokeStyle = "#e9eef5"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}
function callButtons(cx, y, s) {
  const b = [["#2a3140", -1], ["#e8434a", 0], ["#2a3140", 1]];
  for (const [c, k] of b) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx + k * 80 * s, y, 26 * s, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.arc(cx, y + 4 * s, 11 * s, 1.1 * Math.PI, 1.9 * Math.PI); ctx.stroke();
  ctx.fillStyle = "#c8cfdb"; ctx.beginPath(); ctx.arc(cx - 80 * s, y, 6 * s, 0, 7); ctx.fill(); rr(cx + 72 * s, y - 8 * s, 16 * s, 16 * s, 3 * s); ctx.fill();
}
function callUI(t) {
  // kleine Anrufkarte, mittig über dem Kopf
  const cw = 380, ch = 290, x0 = 160, y0 = 40;
  ctx.fillStyle = "#11151d"; rr(x0, y0, cw, ch, 26); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2; rr(x0, y0, cw, ch, 26); ctx.stroke();
  poleAvatar(x0 + cw / 2, y0 + 78, 46);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 26px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Salon Schnittpunkt", x0 + cw / 2, y0 + 152);
  ctx.fillStyle = "#9aa3b5"; ctx.font = "600 19px InterSB"; ctx.fillText("klingelt" + ".".repeat(1 + Math.floor(t * 2.5) % 3), x0 + cw / 2, y0 + 184);
  callButtons(x0 + cw / 2, y0 + 240, 1);
}
function wrap(txt, maxW) {
  const words = txt.split(" "), out = []; let cur = "";
  for (const w of words) { const n = cur ? cur + " " + w : w; if (ctx.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; }
  if (cur) out.push(cur); return out;
}
function talkUI(t, a) {
  // Mini-Anrufleiste oben, Sprechblasen darunter (frei im Raum)
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "#11151d"; rr(330, 300, 420, 80, 22); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2; rr(330, 300, 420, 80, 22); ctx.stroke();
  poleAvatar(372, 340, 24);
  ctx.fillStyle = "#fff"; ctx.font = "800 20px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Salon Schnittpunkt", 408, 328);
  const sec = Math.max(0, Math.floor(t - CONNECT)); ctx.fillStyle = "#6fd66f"; ctx.font = "600 16px InterSB"; ctx.fillText(`0:${String(sec).padStart(2, "0")}`, 408, 354);
  ctx.fillStyle = "#e8434a"; ctx.beginPath(); ctx.arc(714, 340, 20, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(714, 343, 8, 1.1 * Math.PI, 1.9 * Math.PI); ctx.stroke();
  let y = 412;
  ctx.font = "700 27px InterSB";
  for (const [s, side, txt, done] of TALK) {
    if (t < s) break;
    const p = ramp(t, s, s + 0.25);
    const shown = done ? txt.slice(0, Math.max(1, Math.floor(txt.length * clamp((t - s) / (done - s))))) : txt;
    const lines = wrap(txt, 520), shownLines = wrap(shown, 520);
    let wMax = 0; for (const l of lines) wMax = Math.max(wMax, ctx.measureText(l).width);
    const bw = wMax + 44, bh = 26 + lines.length * 38;
    const bx = side === "l" ? 170 : 910 - bw;
    ctx.save(); ctx.globalAlpha = a * p; ctx.translate(bx + bw / 2, y + bh / 2); const sc = 0.85 + 0.15 * back(p); ctx.scale(sc, sc); ctx.translate(-(bx + bw / 2), -(y + bh / 2));
    ctx.fillStyle = side === "l" ? "#2a3140" : "#f2f4f7"; rr(bx, y, bw, bh, 22); ctx.fill();
    ctx.fillStyle = side === "l" ? "#eef1f6" : "#1a1f2a"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    shownLines.forEach((l, i) => ctx.fillText(l, bx + 22, y + 32 + i * 38));
    ctx.restore();
    y += bh + 16;
  }
  ctx.restore();
}
function bookUI(t) {
  phoneFrame();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff"; ctx.font = "900 30px InterBlk"; ctx.fillText("‹ Online buchen", 24, 58);
  ctx.fillStyle = "#9aa3b5"; ctx.font = "600 19px InterSB"; ctx.fillText("Salon Schnittpunkt · Haarschnitt", 26, 96);
  ctx.fillStyle = "#c8cfdb"; ctx.font = "700 19px InterSB"; ctx.fillText("Tag", 26, 134);
  const days = [["Do", "3"], ["Fr", "4"], ["Sa", "5"], ["So", "6"]];
  days.forEach(([d, n], i) => {
    const x = 24 + i * 172, sel = i === 2 && t >= DAY_SEL;
    ctx.fillStyle = sel ? "#c8f03c" : "#232a36"; rr(x, 152, 156, 72, 14); ctx.fill();
    ctx.fillStyle = sel ? "#14200a" : "#d4dae4"; ctx.textAlign = "center"; ctx.font = "600 17px InterSB"; ctx.fillText(d, x + 78, 172); ctx.font = "900 26px InterBlk"; ctx.fillText(n, x + 78, 203);
  });
  ctx.textAlign = "left"; ctx.fillStyle = "#c8cfdb"; ctx.font = "700 19px InterSB"; ctx.fillText("Uhrzeit", 26, 258);
  ["13:00", "13:30", "14:00", "14:30"].forEach((h, i) => {
    const x = 24 + (i % 2) * 342, y = 276 + Math.floor(i / 2) * 62, sel = i === 2 && t >= TIME_SEL;
    ctx.fillStyle = sel ? "#c8f03c" : "#232a36"; rr(x, y, 330, 50, 12); ctx.fill();
    ctx.fillStyle = sel ? "#14200a" : "#d4dae4"; ctx.textAlign = "center"; ctx.font = "700 21px InterSB"; ctx.fillText(h, x + 165, y + 26);
  });
  const pr = Math.abs(t - CONFIRM) < 0.12;
  ctx.fillStyle = pr ? "#1f5fd0" : "#2f7bff"; rr(24, 418, PW - 48, 58, 16); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 24px InterBlk"; ctx.textAlign = "center"; ctx.fillText("Termin bestätigen", PW / 2, 448);
}
function bookedUI(t) {
  bookUI(t);
  const p = ramp(t, BOOKED, BOOKED + 0.35);
  ctx.fillStyle = `rgba(8,10,14,${0.88 * p})`; rr(0, 0, PW, PH, 28); ctx.fill();
  const s = back(ramp(t, BOOKED + 0.05, BOOKED + 0.45));
  if (!(s > 0.01)) return;
  ctx.save(); ctx.translate(PW / 2, 170); ctx.scale(s, s);
  ctx.fillStyle = "#c8f03c"; ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fill();
  ctx.strokeStyle = "#14200a"; ctx.lineWidth = 13; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-28, 2); ctx.lineTo(-8, 24); ctx.lineTo(30, -22); ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = p; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff"; ctx.font = "900 38px InterBlk"; ctx.fillText("Gebucht ✓", PW / 2, 290);
  ctx.fillStyle = "#c8cfdb"; ctx.font = "700 24px InterSB"; ctx.fillText("Sa., 5. Dez. · 14:00 Uhr", PW / 2, 336);
  ctx.fillStyle = "#8a93a6"; ctx.font = "600 19px InterSB"; ctx.fillText("Salon Schnittpunkt · kein Anruf nötig", PW / 2, 372);
  ctx.globalAlpha = 1;
}
function panel(t) {
  const mode = stateAt(PANEL, t), a = valAt(PANEL_A, t);
  if (mode === "none" || a <= 0.001) return;
  if (mode === "talk") { talkUI(t, a); return; }
  const z = valAt(ZOOM, t), pop = 0.92 + 0.08 * a;
  ctx.save(); ctx.globalAlpha = a;
  // Zoom um den Anrufen-Knopf (Karte) bzw. die Mitte
  const fx = mode === "map" ? PX + 124 : PX + PW / 2, fy = mode === "map" ? PY + 422 : PY + PH / 2;
  ctx.translate(fx, fy); ctx.scale(z * pop, z * pop); ctx.translate(-fx, -fy);
  ctx.translate(PX, PY);
  if (mode === "search") searchUI(t);
  else if (mode === "map") mapUI(t, 0);
  else if (mode === "map2") mapUI(t, valAt(SCROLL, t));
  else if (mode === "notes") notesUI(t);
  else if (mode === "call") callUI(t);
  else if (mode === "book") bookUI(t);
  else if (mode === "booked") bookedUI(t);
  ctx.restore();
}
function pointer(t) {
  const a = valAt(HAND, t, 3); if (a <= 0.01) return;
  const x = valAt(HAND, t, 1), y = valAt(HAND, t, 2);
  const pr = PRESS.some(p => Math.abs(t - p) < 0.12);
  ctx.save(); ctx.globalAlpha = a;
  if (pr) { ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.stroke(); }
  ctx.fillStyle = SKIN; ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3;
  rr(x - 13, y - 2, 26, 70, 13); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 14, y + 92, 40, 46, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.fillRect(x - 30, y + 130, 90, 80);
  ctx.restore();
}

// ------------------------------------------------------------ Intro (POV-Karte)
function intro(t) {
  room(t);
  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, 0, W, H);
  ctx.save(); rr(80, 330, 920, 1240, 30); ctx.clip();
  room(t);
  // Poster mit Basketball
  ctx.fillStyle = "#e8622a"; rr(190, 600, 170, 220, 8); ctx.fill();
  ctx.fillStyle = "#f08a3a"; ctx.beginPath(); ctx.arc(275, 690, 48, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5a1e08"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(275, 690, 48, 0, 7); ctx.moveTo(227, 690); ctx.lineTo(323, 690); ctx.moveTo(275, 642); ctx.lineTo(275, 738); ctx.stroke();
  ctx.fillStyle = "#fff4e0"; ctx.font = "900 26px InterBlk"; ctx.textAlign = "center"; ctx.fillText("KORB", 275, 782);
  // Junge groß, stehend
  const bob = Math.sin(t * 2.2) * 4;
  ctx.save(); ctx.translate(540, 1520 + bob); ctx.scale(2.0, 2.0); ctx.translate(-BX, -SEAT);
  ctx.fillStyle = "#16343d"; ctx.fillRect(0, 0, 0, 0);
  boy(t, { pose: "none", face: stateAt(FACE, t), blush: 0, sweat: valAt(SWEAT, t), blow: t > 1.0 && t < 2.0 ? Math.sin(ramp(t, 1.0, 2.0) * Math.PI) : 0 });
  // verschränkte Arme
  ctx.fillStyle = INK; rr(BX - 110, SEAT - 110, 220, 56, 28); ctx.fill();
  ctx.fillStyle = SKIN; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(BX + s * 96, SEAT - 84, 15, 13, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  ctx.strokeStyle = "#b8862a"; ctx.lineWidth = 8; rr(80, 330, 920, 1240, 30); ctx.stroke();
  // Titel
  ctx.fillStyle = "rgba(8,12,18,0.9)"; rr(150, 390, 780, 150, 18); ctx.fill();
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff"; ctx.font = "900 44px InterBlk";
  ctx.fillText("POV: du musst zum Friseur…", 540, 436);
  const a = "aber du musst ", b = "anrufen", c = ".";
  const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width, wc = ctx.measureText(c).width, x0 = 540 - (wa + wb + wc + 20) / 2;
  ctx.textAlign = "left"; ctx.fillText(a, x0, 496);
  ctx.fillStyle = "#c8f03c"; rr(x0 + wa - 4, 468, wb + 16, 56, 8); ctx.fill();
  ctx.fillStyle = "#14200a"; ctx.fillText(b, x0 + wa + 4, 498);
  ctx.fillStyle = "#ffffff"; ctx.fillText(c, x0 + wa + wb + 20, 496);
}

function captions(t) {
  const c = CAPS.find(x => t >= x[0] && t < x[1]);
  if (!c) return;
  const [a, b, lines] = c;
  const out = 1 - ramp(t, b - 0.3, b);
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  let y = 660 - (lines.length - 1) * 36;
  lines.forEach(([txt, s, hl]) => {
    const p = ramp(t, s, s + 0.3) * out;
    if (p > 0) {
      ctx.globalAlpha = p; ctx.font = "900 50px InterBlk";
      const sc = 0.85 + 0.15 * back(ramp(t, s, s + 0.3));
      ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc);
      if (hl) { const w = ctx.measureText(txt).width + 30; ctx.fillStyle = "#c8f03c"; rr(-w / 2, -34, w, 68, 8); ctx.fill(); ctx.fillStyle = "#14200a"; }
      else ctx.fillStyle = "#ffffff";
      ctx.fillText(txt, 0, 3); ctx.restore();
    }
    y += 76;
  });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < INTRO_END) {
    intro(t);
    const f = ramp(t, 3.5, 4.0);
    if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
    return;
  }
  room(t);
  const pose = stateAt(POSE, t);
  const inCall = t >= HEART[0] && t < HEART[1];
  boy(t, { pose, face: stateAt(FACE, t), blush: valAt(BLUSH, t), sweat: valAt(SWEAT, t), jitter: inCall ? valAt(BPM, t) / 150 * 2.5 : 0 });
  heart(t);
  blanket(t);
  if (t >= WHISPER[0] && t < WHISPER[1]) {
    ctx.globalAlpha = ramp(t, WHISPER[0], WHISPER[0] + 0.3) * (1 - ramp(t, WHISPER[1] - 0.3, WHISPER[1]));
    ctx.fillStyle = "rgba(10,14,20,0.85)"; rr(230, 1040, 170, 46, 23); ctx.fill();
    ctx.fillStyle = "#d4dae4"; ctx.font = "italic 700 21px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("(flüstert)", 315, 1064);
    ctx.globalAlpha = 1;
  }
  panel(t);
  pointer(t);
  const dim = valAt(DIM, t);
  if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, H); }
  captions(t);
  const fade = Math.max(1 - ramp(t, INTRO_END, INTRO_END + 0.4), ramp(t, 52.4, 53.0));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  const typeTicks = [];
  const addType = (a, b) => { for (let x = a; x < b; x += 0.085) typeTicks.push(+x.toFixed(3)); };
  addType(...SEARCH_TYPE); NOTE_TYPE.forEach(([a, b]) => addType(a, b));
  const lines = []; PRACTICE.forEach(s => { for (let i = 0; i < 4; i++) lines.push(+(s + i * LINE_DUR).toFixed(3)); });
  const panels = PANEL.filter(p => p[1] !== "none" && p[0] > 4).map(p => p[0]);
  return { duration: window.DURATION, typeTicks, practice: lines, press: PRESS, rings: RINGS, connect: CONNECT, hangup: HANGUP, beats: BEATS,
    talk: TALK.map(x => [x[0], x[1], x[3] || x[0] + 0.6]), panels, toss: TOSS, booked: BOOKED, blow: 1.1, sweat: [2.5, 7.6, 17.5],
    caps: CAPS.flatMap(c => c[2].map(l => l[1])), intro: [0.2, 3.5] };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  await document.fonts.load("500 50px InterMed");
  return { duration: window.DURATION };
};
