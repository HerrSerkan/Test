// "Die Party ist ein Ladegerät. …für manche von uns." – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s.
// Introvertiert / Omnivertiert / Extrovertiert mit Akku: auf der Party und danach zu Hause.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 440, BAT_Y = 660, FEET = 1300, X = [215, 520, 815], S = 0.8;
const LIGHTS = 4.0, HOME = 5.4, T1 = 9.4, T2 = 10.0, LOOP = 12.0;
const NAMES = [["INTROVERTIERT", "#9fb7ff"], ["OMNIVERTIERT", "#f4b740"], ["EXTROVERTIERT", "#ff8ab0"]];
const BAT = [
  [[0, 39], [LIGHTS, 9], [HOME, 9], [11.2, 100], [LOOP, 100], [14, 40]],
  [[0, 74], [LIGHTS, 56], [HOME, 50], [11.2, 75], [LOOP, 75]],
  [[0, 42], [LIGHTS, 100], [HOME, 100], [11.2, 6], [LOOP, 6], [14, 45]],
];
const SPEECH = [
  [0.4, 1.6, 2, ["WOO!"]], [2.0, 3.6, 2, ["noch eine Runde!"]],
  [LIGHTS + 0.2, HOME, 2, ["NEIN, NICHT", "SCHON VORBEI!"]],
  [LIGHTS + 0.3, HOME, 0, ["endlich… 🙏"]],
  [6.8, 8.6, 2, ["…ist keiner wach? 😭"]],
  [LOOP + 0.3, 13.8, 2, ["WOO!"]],
];
let T = 0;
function batAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
const atParty = t => t < HOME || t >= LOOP;

function partyBg(t) {
  const lit = ramp(t, LIGHTS, LIGHTS + 0.1) * (t < LOOP ? 1 : 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1236"); g.addColorStop(0.55, "#2a1a4a"); g.addColorStop(1, "#120c24");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 20; i++) { const x = 20 + i * 54, y = 560 + Math.sin(i / 19 * Math.PI) * 20; ctx.fillStyle = ["#ff6aa8", "#7fc8ff", "#ffd23f", "#7fe08a"][i % 4]; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); }
  // Discolichter
  for (const [x, c, ph] of [[200, "255,80,180", 0], [540, "80,180,255", 2], [880, "255,210,60", 4]]) {
    const sw = Math.sin(t * 1.6 + ph) * 220;
    ctx.save(); ctx.globalAlpha = 0.35 * (1 - lit); const lg = ctx.createLinearGradient(x, 560, x, 1300); lg.addColorStop(0, `rgba(${c},0.7)`); lg.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 20, 560); ctx.lineTo(x + 20, 560); ctx.lineTo(x + sw + 160, 1300); ctx.lineTo(x + sw - 160, 1300); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // Menge im Hintergrund
  const R = NB.rng(4);
  for (let i = 0; i < 12; i++) {
    const x = 40 + i * 90 + R() * 30, y = 1150 + R() * 40, hop = Math.abs(Math.sin(t * 6 + i)) * 14 * (1 - lit);
    ctx.fillStyle = ["#7a5ac8", "#5a7ad8", "#c85a9a", "#5ab88a", "#d8a05a"][i % 5]; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(x, y - 60 - hop, 34, 50, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, y - 130 - hop, 26, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (lit > 0) { ctx.fillStyle = `rgba(200,200,215,${0.55 * lit})`; ctx.fillRect(0, 0, W, H); }
  ctx.fillStyle = "#0e0a1c"; ctx.fillRect(0, FEET - 6, W, H);
  ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * Math.sin(t * 8)})`; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(120 + i * 170, FEET + 30, 60, 10, 0, 0, 7); ctx.fill(); }
}
function homeBg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0e1424"); g.addColorStop(0.55, "#182238"); g.addColorStop(1, "#0a0e18");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#24304a"; rr(700, 780, 190, 170, 8); ctx.fill(); ctx.fillStyle = "#0e1630"; ctx.fillRect(712, 792, 166, 146);
  ctx.fillStyle = "#f2eee0"; ctx.beginPath(); ctx.arc(840, 825, 13, 0, 7); ctx.fill();
  // Deckenzelt mit Lichterkette links
  ctx.fillStyle = "#6a4a9a"; ctx.beginPath(); ctx.moveTo(X[0], 860); ctx.lineTo(X[0] + 190, FEET); ctx.lineTo(X[0] - 190, FEET); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3a2a5a"; ctx.beginPath(); ctx.moveTo(X[0], 900); ctx.lineTo(X[0] + 130, FEET); ctx.lineTo(X[0] - 130, FEET); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 12; i++) { const u = i / 11; ctx.fillStyle = `rgba(255,220,140,${0.6 + 0.4 * Math.sin(t * 3 + i)})`; ctx.beginPath(); ctx.arc(lerp(X[0], X[0] - 180, u), lerp(870, FEET - 10, u), 5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(lerp(X[0], X[0] + 180, u), lerp(870, FEET - 10, u), 5, 0, 7); ctx.fill(); }
  const warm = ctx.createRadialGradient(X[0], 1150, 20, X[0], 1150, 300); warm.addColorStop(0, "rgba(255,200,120,0.25)"); warm.addColorStop(1, "rgba(255,200,120,0)"); ctx.fillStyle = warm; ctx.fillRect(0, 850, 560, 500);
  ctx.fillStyle = "#0a0e18"; ctx.fillRect(0, FEET - 6, W, H);
}
function battery(x, y, pct, name, ncol, charging) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 22px InterBlk"; ctx.letterSpacing = "1px"; ctx.fillStyle = ncol; ctx.fillText(name, x, y - 46);
  const w = 130, h = 50, col = pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  ctx.strokeStyle = "#f2eee8"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 9); ctx.stroke();
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 3, y - 10, 8, 20, 3); ctx.fill();
  const segs = Math.ceil(pct / 20 - 0.001);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < segs ? col : "rgba(255,255,255,0.08)"; if (i === segs - 1 && pct < 10) ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 6)); rr(x - w / 2 + 8 + i * 23.4, y - h / 2 + 8, 19, h - 16, 3); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.font = "900 26px InterBlk"; ctx.fillStyle = col; ctx.fillText(`${Math.round(pct)} %`, x, y + 48);
  if (charging) { ctx.fillStyle = "#ffd23f"; ctx.font = "900 30px InterBlk"; ctx.fillText("⚡", x - w / 2 - 22, y + 2); }
  ctx.restore();
}
function cup(x, y) { ctx.fillStyle = "#e84a4a"; ctx.beginPath(); ctx.moveTo(x - 18, y - 26); ctx.lineTo(x + 18, y - 26); ctx.lineTo(x + 13, y + 22); ctx.lineTo(x - 13, y + 22); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.fillRect(x - 18, y - 26, 36, 6); }
function mug(x, y) { ctx.fillStyle = "#e8a050"; rr(x - 18, y - 22, 36, 44, 6); ctx.fill(); ctx.strokeStyle = "#e8a050"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + 20, y, 11, -1.2, 1.2); ctx.stroke(); }
function cat(x, y, t) {
  ctx.fillStyle = "#e8a050"; ctx.beginPath(); ctx.ellipse(x, y - 24, 38, 24, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 30, y - 46, 20, 0, 7); ctx.fill();
  for (const ex of [18, 42]) { ctx.beginPath(); ctx.moveTo(ex + x - 10, y - 60); ctx.lineTo(ex + x - 2, y - 78); ctx.lineTo(ex + x + 6, y - 60); ctx.fill(); }
  ctx.strokeStyle = "#e8a050"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - 34, y - 20); ctx.quadraticCurveTo(x - 64, y - 40 + Math.sin(t * 3) * 8, x - 54, y - 70); ctx.stroke();
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 24, y - 46, 4, 0.2, Math.PI - 0.2); ctx.arc(x + 38, y - 46, 4, 0.2, Math.PI - 0.2); ctx.stroke();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const party = atParty(t);
  if (party) partyBg(t); else homeBg(t);
  const lit = t > LIGHTS && t < HOME;
  const pct = BAT.map(K => batAt(K, t));
  X.forEach((x, i) => battery(x, BAT_Y, pct[i], NAMES[i][0], NAMES[i][1], (i === 2 && party && !lit) || (i === 0 && !party && t < 11.2)));
  let figs;
  if (party) {
    const hop = i => (!lit && i === 2) ? Math.abs(Math.sin(t * 6)) * 24 : 0;
    figs = [
      NB.blob(X[0], FEET, { s: S, t, face: lit ? "bliss" : t > 2 ? "tired" : "worried", aR: 50, aL: 10, shiver: !lit, sweat: !lit && t > 1.5 }),
      NB.blob(X[1], FEET, { s: S, t, face: lit ? "neutral" : "smile", aR: 50, aL: 10, lean: lit ? 0 : Math.sin(t * 6) * 4 }),
      NB.blob(X[2], FEET - hop(2), { s: S, t, face: lit ? "shock" : "happy", aR: lit ? 120 : 165, aL: lit ? 120 : 165 }),
    ];
    cup(figs[0].handR[0], figs[0].handR[1] - 20); cup(figs[1].handR[0], figs[1].handR[1] - 20);
  } else {
    const k = ramp(t, HOME, HOME + 0.3);
    figs = [
      NB.blob(X[0], FEET + 10, { s: S * 0.95, t, col: ["#efe8dd", "#d6ccbd", "#cfc8bd"], face: "bliss", aR: 40, aL: 40 }),
      NB.blob(X[1], FEET, { s: S, t, face: "calm", aR: 60, aL: 10 }),
      NB.blob(X[2], FEET, { s: S, t, face: t > 6.8 ? "tired" : "neutral", aR: 45, aL: 45, col: ["#c8ccd8", "#aab0c0", "#b8bcc8"] }),
    ];
    // Decke um den Introvertierten
    ctx.fillStyle = "#d86a6a"; rr(X[0] - 90, FEET - 170, 180, 170, 40); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.15)"; rr(X[0] - 90, FEET - 170, 180, 20, 10); ctx.fill();
    cat(X[0] + 120, FEET, t);
    mug(figs[1].handR[0], figs[1].handR[1] - 20);
    const h = figs[2].handR; if (h) { ctx.fillStyle = "#1a1d2a"; rr(X[2] - 22, FEET - 150, 44, 70, 8); ctx.fill(); ctx.fillStyle = "#6fa8ff"; rr(X[2] - 17, FEET - 144, 34, 58, 5); ctx.fill(); }
    if (k < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - k})`; ctx.fillRect(0, 0, W, H); }
  }
  // Titel / Pointe
  ctx.save(); ctx.textAlign = "center";
  const tp = ramp(t, T1, T1 + 0.3) * (1 - ramp(t, LOOP - 0.3, LOOP));
  if (tp > 0) {
    ctx.globalAlpha = tp; ctx.font = "900 52px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("DIE PARTY IST EIN LADEGERÄT.", 540, TITLE_Y);
    const p2 = ramp(t, T2, T2 + 0.3); ctx.globalAlpha = tp * p2; ctx.font = "900 40px InterBlk"; ctx.fillStyle = "#f4c430"; ctx.fillText("…FÜR MANCHE VON UNS.", 540, TITLE_Y + 60);
  }
  ctx.restore();
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 88, f.headX, f.headY - 46, p, 25);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, lights: LIGHTS, home: HOME, t1: T1, loop: LOOP, speech: SPEECH.map(s => s[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
