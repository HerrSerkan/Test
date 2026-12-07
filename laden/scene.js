// "Wenn du einen Laden verlässt, ohne etwas zu kaufen 👀" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14,4 s.
// Introvertiert / Omnivertiert / Extrovertiert mit Akku, Verkäufer Sam an der Tür. Positionen über Keyframes.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.4;
const { ramp, clamp, lerp, back, stateAt, keys, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 410, SUB_Y = 530, BAT_Y = 640, FEET = 1270, CAP_Y = 1370, DOOR_X = 820;
const PH = [[0, "Der Introvertierte:"], [3.4, "Der Omnivertierte:"], [5.6, "Der Extrovertierte:"], [8.5, "Der Introvertierte. Immer noch."], [11.0, "Dann fragt Sam…"]];
const CAPS = [[0, 3.3, "„Hmm… nicht meine Größe!“"], [3.5, 5.5, "„Schönen Tag noch!“"], [5.7, 8.4, "„Süßer Laden! TSCHÜÜÜSS!“"], [8.6, 10.9, "Ganz normal verhalten."], [12.4, 14.4, "*kauft 3 Sachen*"]];
// Keyframes für x-Positionen [t, x]
const XI = [[0, 210], [2.8, 330], [12.6, 330], [14.4, 420]];
const XO = [[0, 440], [3.6, 440], [5.3, DOOR_X + 40]];
const XE = [[0, 580], [5.8, 580], [8.2, DOOR_X + 40]];
const XS = [[0, 720], [11.0, 720], [11.6, 520], [12.6, 520], [13.2, 720]];
const BAT = [
  [[0, 68], [1.0, 36], [2.2, 30], [8.5, 30], [9.2, 24], [10.0, 16], [10.8, 10], [11.4, 2], [12.0, 0]],
  [[0, 66], [3.6, 66], [4.4, 62], [5.6, 64], [8, 68]],
  [[0, 70], [5.6, 70], [6.5, 88], [7.5, 100]],
];
const DELTA = [[0.6, 0, "−32 %"], [2.0, 0, "−8 %"], [6.0, 2, "+18 %"], [7.2, 2, "+12 %"], [9.0, 0, "−14 %"], [10.4, 0, "−8 %"]];
let T = 0;
function val(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }

function shop(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14303a"); g.addColorStop(0.55, "#1c3e4a"); g.addColorStop(1, "#0e2026");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.04)"; for (let x = 0; x < W; x += 40) ctx.fillRect(x, 700, 18, FEET - 700);
  // Regale mit bunten Pullis
  for (const [y, n] of [[780, 9], [860, 9]]) for (let k = 0; k < n; k++) { ctx.fillStyle = ["#ff6a7a", "#ffd23f", "#7fc8ff", "#7fe08a", "#c8a0ff", "#ff9a3a"][k % 6]; rr(60 + k * 58, y, 46, 30, 4); ctx.fill(); }
  ctx.fillStyle = "#4a3a2a"; ctx.fillRect(50, 812, 540, 8); ctx.fillRect(50, 892, 540, 8);
  // Kleiderständer
  ctx.strokeStyle = "#8a8e98"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(60, 990); ctx.lineTo(330, 990); ctx.stroke();
  for (let k = 0; k < 7; k++) { ctx.fillStyle = ["#ffd23f", "#7fc8ff", "#ff6a7a", "#7fe08a", "#c8a0ff", "#ff9a3a", "#f2eee8"][k]; ctx.beginPath(); ctx.moveTo(80 + k * 36, 996); ctx.lineTo(108 + k * 36, 996); ctx.lineTo(112 + k * 36, 1090); ctx.lineTo(76 + k * 36, 1090); ctx.fill(); }
  // Ausgang
  ctx.fillStyle = "#2a5a3a"; rr(DOOR_X - 60, 760, 120, 40, 6); ctx.fill(); ctx.fillStyle = "#7fe08a"; ctx.font = "900 24px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("EXIT", DOOR_X, 781);
  ctx.fillStyle = "#cfe8f0"; rr(DOOR_X - 60, 820, 120, FEET - 820, 4); ctx.fill(); ctx.fillStyle = "#ffe7a6"; ctx.globalAlpha = 0.5; ctx.fillRect(DOOR_X - 52, 828, 104, FEET - 828); ctx.globalAlpha = 1;
  ctx.fillStyle = "#e8e2d4"; ctx.fillRect(0, FEET - 6, W, H); ctx.fillStyle = "rgba(0,0,0,0.06)"; for (let x = 0; x < W; x += 90) ctx.fillRect(x, FEET, 3, 300);
  ctx.fillStyle = "#0e2026"; ctx.fillRect(0, FEET + 230, W, H);
}
function battery(x, y, pct, name, ncol) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 21px InterBlk"; ctx.fillStyle = ncol; ctx.fillText(name, x, y - 44);
  const w = 120, h = 46, col = pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  ctx.strokeStyle = pct <= 0 ? "#ff4d5e" : "#f2eee8"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 9); ctx.stroke();
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 3, y - 9, 7, 18, 3); ctx.fill();
  const segs = Math.ceil(pct / 20 - 0.001);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < segs ? col : "rgba(255,255,255,0.08)"; rr(x - w / 2 + 7 + i * 21.6, y - h / 2 + 7, 17, h - 14, 3); ctx.fill(); }
  if (pct <= 0) { ctx.strokeStyle = "#ff4d5e"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 26, y - 14); ctx.lineTo(x + 26, y + 14); ctx.moveTo(x + 26, y - 14); ctx.lineTo(x - 26, y + 14); ctx.stroke(); }
  ctx.font = "900 24px InterBlk"; ctx.fillStyle = col; ctx.fillText(`${Math.round(pct)} %`, x, y + 44);
  ctx.restore();
}
function sam(x, t, face) {
  const f = NB.blob(x, FEET, { s: 0.55, t, face, aR: 10, aL: 10 });
  ctx.fillStyle = "#3aa86a"; rr(x - 34, FEET - 140, 68, 80, 10); ctx.fill();
  ctx.fillStyle = "#ffffff"; rr(x - 22, FEET - 128, 44, 22, 4); ctx.fill(); ctx.fillStyle = "#2a6a4a"; ctx.font = "900 14px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("SAM", x, FEET - 117);
  return f;
}
function bubble(lines, x, y, tx, ty, p, size) { NB.bubble(lines, x, y, tx, ty, p, size); }

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  shop(t);
  let pi = 0; PH.forEach((p, k) => { if (t >= p[0]) pi = k; });
  const active = [0, 1, 2, 0, 0][pi];
  const red = ramp(t, 8.5, 8.8) * (1 - ramp(t, 12.4, 12.8));
  // Titel + Phase
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 46px InterBlk"; ctx.fillStyle = "#ffffff";
  ctx.fillText("WENN DU EINEN LADEN VERLÄSST,", 540, TITLE_Y); ctx.fillText("OHNE ETWAS ZU KAUFEN 👀", 540, TITLE_Y + 56);
  const pp = ramp(t, PH[pi][0], PH[pi][0] + 0.25); ctx.globalAlpha = pp; ctx.font = "800 30px InterBlk"; ctx.fillStyle = "#f4c430"; ctx.fillText(PH[pi][1], 540, SUB_Y); ctx.restore();
  // Akkus
  [["INTROVERTIERT", "#9fb7ff"], ["OMNIVERTIERT", "#f4b740"], ["EXTROVERTIERT", "#ff8ab0"]].forEach(([n, c], i) => battery([230, 540, 850][i], BAT_Y, val(BAT[i], t), n, c));
  DELTA.forEach(([a, i, txt]) => { const p = ramp(t, a, a + 0.15) * (1 - ramp(t, a + 0.9, a + 1.1)); if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.font = "900 24px InterBlk"; ctx.textAlign = "center"; ctx.fillStyle = txt[0] === "+" ? "#7fe08a" : "#ff6a7a"; ctx.fillText(txt, [230, 540, 850][i], BAT_Y - 74 - (t - a) * 20); ctx.restore(); } });
  // Steckbrief
  if (t > 8.8 && t < 12.6) {
    const p = back(ramp(t, 8.8, 9.1)); ctx.save(); ctx.translate(200, 820); ctx.rotate(-0.08); ctx.scale(p, p);
    ctx.fillStyle = "#f2dcae"; rr(-70, -80, 140, 160, 6); ctx.fill(); ctx.fillStyle = "#8a2a2a"; ctx.font = "900 22px InterBlk"; ctx.textAlign = "center"; ctx.fillText("GESUCHT", 0, -52);
    ctx.fillStyle = "#efe8dd"; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#3a3230"; ctx.beginPath(); ctx.arc(-10, -4, 4, 0, 7); ctx.arc(10, -4, 4, 0, 7); ctx.fill();
    ctx.font = "800 13px InterBlk"; ctx.fillStyle = "#3a3230"; ctx.fillText("HAT NICHTS", 0, 48); ctx.fillText("GEKAUFT", 0, 64); ctx.restore();
  }
  // Figuren
  const xi = val(XI, t), xo = val(XO, t), xe = val(XE, t), xs = val(XS, t);
  const walk = (K, a, b) => t > a && t < b;
  const alphaOut = (K, b) => 1 - ramp(t, b - 0.3, b);
  const dim = i => (i === active || (pi >= 3 && i === 0)) ? 1 : 0.45;
  ctx.save(); ctx.globalAlpha = dim(1) * alphaOut(XO, 5.4);
  if (t < 5.4) NB.blob(xo, FEET, { s: 0.72, t, col: ["#f6e2b8", "#e0c890", "#ead4a4"], face: pi === 1 ? "smile" : "neutral", walk: walk(XO, 3.6, 5.3), aR: pi === 1 ? 150 + Math.sin(t * 10) * 15 : 10, aL: 10 });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = dim(2) * alphaOut(XE, 8.3);
  if (t < 8.3) NB.blob(xe, FEET - (pi === 2 ? Math.abs(Math.sin(t * 8)) * 18 : 0), { s: 0.72, t, col: ["#b8c0e8", "#9aa4d0", "#a8b0dc"], face: pi === 2 ? "happy" : "neutral", walk: walk(XE, 5.8, 8.2), aR: pi === 2 ? 165 : 10, aL: pi === 2 ? 160 : 10 });
  ctx.restore();
  const spot = active === 0;
  if (spot) { const sg = ctx.createRadialGradient(xi, FEET - 150, 20, xi, FEET - 150, 260); sg.addColorStop(0, `rgba(255,${red > 0 ? 120 : 240},${red > 0 ? 120 : 200},0.25)`); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(xi - 260, 760, 520, 560); }
  const intoFace = pi === 0 ? "worried" : pi >= 3 && t < 11.0 ? "squint" : t < 12.4 ? "shock" : "tired";
  const I = NB.blob(xi, FEET, { s: 0.78, t, face: pi === 1 || pi === 2 ? "neutral" : intoFace, walk: walk(XI, 0.2, 2.8) || t > 12.6, aR: t > 12.4 ? 40 : 10, aL: 10, shiver: (pi === 0 || pi >= 3) && t < 12.4, sweat: pi === 0 || pi >= 3 });
  ctx.save(); ctx.globalAlpha = 1; const S = sam(xs, t, t > 11 ? "happy" : "smile"); ctx.restore();
  // Blickkontakt-Linie
  if (pi === 0 || pi === 3) { ctx.save(); ctx.setLineDash([10, 10]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = "rgba(244,196,48,0.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(I.headX + 40, I.headY); ctx.lineTo(S.headX - 20, S.headY); ctx.stroke(); ctx.restore(); ctx.font = "900 36px InterBlk"; ctx.textAlign = "center"; ctx.fillText("👀", S.headX, S.headY - 60); }
  // Einkaufstüte + Schuld-Steuer
  if (t > 12.4) {
    const h = I.handR; ctx.fillStyle = "#ff6aa8"; rr(h[0] - 24, h[1] - 10, 48, 54, 6); ctx.fill(); ctx.strokeStyle = "#ff6aa8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h[0], h[1] - 10, 14, Math.PI, 0); ctx.stroke();
    const p = back(ramp(t, 12.9, 13.2)); ctx.save(); ctx.translate(xi - 150, 900); ctx.rotate(-0.06); ctx.scale(p, p);
    ctx.fillStyle = "#ffffff"; rr(-80, -48, 160, 96, 10); ctx.fill(); ctx.fillStyle = "#8a8e9a"; ctx.font = "800 15px InterBlk"; ctx.textAlign = "center"; ctx.fillText("SCHULD-STEUER", 0, -22);
    ctx.fillStyle = "#e8434a"; ctx.font = "900 42px InterBlk"; ctx.fillText("47 €", 0, 26); ctx.restore();
  }
  if (red > 0) { ctx.fillStyle = `rgba(255,90,90,${0.18 * red})`; ctx.fillRect(0, 700, W, FEET + 230 - 700); }
  // Sprechblasen
  bubble(["Alles gefunden? 😊"], xs + 30, S.headY - 70, S.headX, S.headY - 30, ramp(t, 11.6, 11.8) * (1 - ramp(t, 12.4, 12.6)), 24);
  bubble(["Bis morgen! 😊"], xs + 20, S.headY - 70, S.headX, S.headY - 30, ramp(t, 13.2, 13.4), 24);
  // Untertitel-Kasten unter der Szene
  const c = CAPS.find(x => t >= x[0] && t < x[1]);
  if (c) { const p = ramp(t, c[0], c[0] + 0.2); ctx.save(); ctx.globalAlpha = p; ctx.font = "800 34px InterBlk"; const w = ctx.measureText(c[2]).width + 50; ctx.fillStyle = "rgba(10,20,26,0.92)"; rr(540 - w / 2, CAP_Y - 34, w, 68, 14); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(c[2], 540, CAP_Y + 1); ctx.restore(); }
};
window.exportEvents = function () {
  return { duration: window.DURATION, phases: PH.map(p => p[0]), deltas: DELTA.map(d => d[0]), walkI: [0.2, 2.8], walkO: [3.6, 5.3], walkE: [5.8, 8.2], ask: 11.6, buy: 12.4, tax: 12.9, bye: 13.2 };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
