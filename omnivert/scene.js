// "Omnivertiert: alles oder nichts." – deutsche Version (Idee: @pipmelody), ohne Sprecher, 12 s.
// Party: Omnivertiert dreht voll auf und bricht ein. Zu Hause: Decke – bis Nachrichten kommen. Keyframe-gesteuert.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, keys, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 440, BAT_Y = 680, FEET = 1300, X = [215, 520, 815], S = 0.82;
const CRASH = 3.4, HOME = 4.0, PINGS = [7.0, 7.6, 8.1], OUT = 8.6, TITLE2 = 8.0, BELL = 10.4, LOOP = 11.4;
const COL = [["#f2ece2", "#d8cfc2", "#e2d9cc"], ["#f6e2b8", "#e0c890", "#ead4a4"], ["#b8c0d8", "#9aa4c0", "#a8b0cc"]];
const NAMES = [["INTROVERTIERT", "#e8e4f2"], ["OMNIVERTIERT", "#f4b740"], ["EXTROVERTIERT", "#e8e4f2"]];
const BAT = [
  [[0, 100], [CRASH, 50], [HOME, 12], [7.6, 100], [LOOP, 100], [12, 100]],
  [[0, 100], [2.6, 100], [CRASH, 6], [OUT, 6], [OUT + 0.5, 100], [LOOP, 100]],
  [[0, 10], [CRASH, 100], [HOME, 100], [OUT, 12], [LOOP, 10]],
];
const SPEECH = [[0.9, 1.8, 0, ["~~~"]], [1.4, 2.4, 2, ["WOO!"]], [2.6, 3.3, 1, ["🎶🎶"]], [OUT + 0.2, 10.2, 1, ["was geht heute? 😎"]], [BELL, LOOP, 0, ["…wer klingelt?"]]];
const FACE = [
  [[0, "smile"], [2.5, "tired"], [HOME, "calm"], [BELL, "shock"]],
  [[0, "happy"], [2.6, "awe"], [CRASH, "zone"], [HOME, "tired"], [OUT, "awe"], [OUT + 0.4, "happy"]],
  [[0, "smile"], [1.4, "happy"], [HOME, "neutral"], [6.0, "tired"], [BELL, "awe"]],
];
let T = 0;
function batAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
const atParty = t => t < HOME || t >= LOOP;

function bg(t) {
  const party = atParty(t);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, party ? "#1a1236" : "#0e1222"); g.addColorStop(0.55, party ? "#2a1a4a" : "#161c30"); g.addColorStop(1, "#0a0a16");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (party) {
    for (let i = 0; i < 20; i++) { const x = 20 + i * 54, y = 560; ctx.fillStyle = ["#ff6aa8", "#7fc8ff", "#ffd23f", "#7fe08a"][i % 4]; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 22, y); ctx.lineTo(x + 11, y + 26); ctx.fill(); }
    // Discokugel
    ctx.strokeStyle = "#888"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(540, 380); ctx.lineTo(540, 450); ctx.stroke();
    ctx.fillStyle = "#c8ccd8"; ctx.beginPath(); ctx.arc(540, 480, 30, 0, 7); ctx.fill();
    for (let k = 0; k < 6; k++) { const a = t * 1.5 + k; ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.15 * Math.sin(t * 6 + k)})`; ctx.beginPath(); ctx.moveTo(540, 480); ctx.lineTo(540 + Math.cos(a) * 600, 1300); ctx.lineTo(540 + Math.cos(a + 0.08) * 600, 1300); ctx.fill(); }
    const R = NB.rng(5); for (let i = 0; i < 10; i++) { const x = 40 + i * 110, hop = Math.abs(Math.sin(t * 6 + i)) * 12; ctx.fillStyle = ["#7a5ac8", "#c85a9a", "#5ab88a"][i % 3]; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.ellipse(x, 1180 - hop, 32, 46, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, 1110 - hop, 24, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  } else {
    ctx.fillStyle = "#e9b866"; ctx.beginPath(); ctx.moveTo(40, 1000); ctx.lineTo(110, 1000); ctx.lineTo(98, 960); ctx.lineTo(52, 960); ctx.fill(); ctx.fillStyle = "#2a2440"; ctx.fillRect(72, 1000, 6, 300);
    const lg = ctx.createRadialGradient(75, 1010, 5, 75, 1050, 320); lg.addColorStop(0, "rgba(255,210,140,0.25)"); lg.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = lg; ctx.fillRect(0, 760, 450, 560);
    ctx.fillStyle = "#1e2a48"; rr(760, 760, 140, 180, 8); ctx.fill(); ctx.fillStyle = "#0c1430"; ctx.fillRect(772, 772, 116, 156);
  }
  ctx.fillStyle = "#3a2e6a"; rr(60, 1130, 960, 170, 30); ctx.fill();
  ctx.fillStyle = "#0a0a16"; ctx.fillRect(0, 1290, W, H);
}
function battery(x, y, pct, name, ncol, charging) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 22px InterBlk"; ctx.letterSpacing = "1px"; ctx.fillStyle = ncol; ctx.fillText(name, x, y - 46);
  const w = 130, h = 50;
  ctx.strokeStyle = pct < 8 ? "#ff4d5e" : "#f2eee8"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 9); ctx.stroke();
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 3, y - 10, 8, 20, 3); ctx.fill();
  const col = pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  const segs = Math.ceil(pct / 20 - 0.001);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < segs ? col : "rgba(255,255,255,0.08)"; if (i === segs - 1 && pct < 8) ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 6)); rr(x - w / 2 + 8 + i * 23.4, y - h / 2 + 8, 19, h - 16, 3); ctx.fill(); ctx.globalAlpha = 1; }
  if (charging) { ctx.fillStyle = "#ffd23f"; ctx.font = "900 30px InterBlk"; ctx.fillText("⚡", x, y + 2); }
  ctx.restore();
}
function phone(x, y, badge) {
  ctx.fillStyle = "#1a1d2a"; rr(x - 20, y - 34, 40, 66, 8); ctx.fill(); ctx.fillStyle = "#9fd0ff"; rr(x - 15, y - 28, 30, 54, 5); ctx.fill();
  if (badge) { ctx.fillStyle = "#ff3b4a"; ctx.beginPath(); ctx.arc(x + 20, y - 34, 16, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 16px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(badge), x + 20, y - 33); }
}
function book(x, y) { ctx.fillStyle = "#e9eefc"; rr(x - 44, y - 30, 88, 60, 4); ctx.fill(); ctx.strokeStyle = "#8a94b8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, y + 30); ctx.stroke(); }
function blanket(x, k) {
  if (k <= 0) return;
  const top = lerp(FEET + 20, FEET - 330, NB.easeOut(k));
  ctx.save(); ctx.beginPath(); ctx.moveTo(x - 125, FEET + 10); ctx.quadraticCurveTo(x - 135, top, x, top); ctx.quadraticCurveTo(x + 135, top, x + 125, FEET + 10); ctx.closePath();
  ctx.fillStyle = "#4a5ab8"; ctx.fill(); ctx.clip();
  ctx.strokeStyle = "rgba(20,30,90,0.6)"; ctx.lineWidth = 6;
  for (let k2 = -6; k2 < 8; k2++) { ctx.beginPath(); ctx.moveTo(x - 140 + k2 * 36, FEET - 340); ctx.lineTo(x - 140 + k2 * 36, FEET + 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 140, FEET - 140 + k2 * 36); ctx.lineTo(x + 140, FEET - 140 + k2 * 36); ctx.stroke(); }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(t);
  const party = atParty(t);
  const pct = BAT.map(K => batAt(K, t));
  X.forEach((x, i) => battery(x, BAT_Y, pct[i], NAMES[i][0], NAMES[i][1], (i === 2 && party && t < CRASH) || (i === 0 && !party && t < 7.6) || (i === 1 && t > OUT && t < OUT + 0.5)));
  const hop = i => party ? Math.abs(Math.sin(t * 6 + i)) * (i === 1 && t < CRASH ? 28 : i === 2 ? 14 : 0) : 0;
  const figs = X.map((x, i) => NB.blob(x, FEET - hop(i), { s: S, t, col: COL[i], face: stateAt(FACE[i], t),
    aR: party ? (i === 1 && t < CRASH ? 165 : i === 2 ? 160 : 40) : i === 1 && t > OUT ? 70 : 40,
    aL: party ? (i === 1 && t < CRASH ? 150 : i === 2 ? 160 : 40) : 40,
    shiver: i === 1 && t > CRASH && t < HOME }));
  if (!party) {
    book(X[0], FEET - 130);
    phone(X[2], FEET - 130, 0);
    const bk = ramp(t, HOME + 0.3, HOME + 0.7) * (1 - ramp(t, OUT - 0.2, OUT));
    blanket(X[1], bk);
    // Handy neben der Decke mit wachsenden Nachrichten
    const badge = t < PINGS[0] ? 0 : t < PINGS[1] ? 1 : t < PINGS[2] ? 6 : 23;
    if (t < OUT) { ctx.fillStyle = "#14182a"; rr(X[1] - 40, FEET + 6, 120, 34, 8); ctx.fill(); if (badge) { ctx.fillStyle = "#9fd0ff"; rr(X[1] - 34, FEET + 10, 108, 26, 6); ctx.fill(); ctx.fillStyle = "#ff3b4a"; ctx.beginPath(); ctx.arc(X[1] + 80, FEET + 8, 15, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 15px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(badge), X[1] + 80, FEET + 9); } }
    else phone(X[1], FEET - 130, 23);
    // Klingel
    if (t > BELL) { const p = back(ramp(t, BELL, BELL + 0.25)); ctx.save(); ctx.translate(830, 850); ctx.scale(p, p); ctx.rotate(Math.sin(t * 30) * 0.2); ctx.font = "900 60px InterBlk"; ctx.textAlign = "center"; ctx.fillText("🔔", 0, 0); ctx.restore(); }
  }
  // Titel
  if (t > TITLE2 && t < LOOP) {
    ctx.save(); ctx.textAlign = "center"; ctx.globalAlpha = 1 - ramp(t, LOOP - 0.25, LOOP);
    const p1 = back(ramp(t, TITLE2, TITLE2 + 0.25)), p2 = back(ramp(t, OUT, OUT + 0.25));
    ctx.save(); ctx.translate(540, TITLE_Y); ctx.scale(p1, p1); ctx.font = "900 52px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("OMNIVERTIERT:", 0, 0); ctx.restore();
    if (p2 > 0) { ctx.save(); ctx.translate(540, TITLE_Y + 70); ctx.scale(p2, p2); ctx.font = "900 64px InterBlk"; const w1 = ctx.measureText("ALLES ODER ").width, w2 = ctx.measureText("NICHTS.").width; ctx.textAlign = "left"; ctx.fillStyle = "#ffffff"; ctx.fillText("ALLES ODER ", -(w1 + w2) / 2, 0); ctx.fillStyle = "#f4c430"; ctx.fillText("NICHTS.", -(w1 + w2) / 2 + w1, 0); ctx.restore(); }
    ctx.restore();
  }
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 88, f.headX, f.headY - 46, p, 25);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, crash: CRASH, home: HOME, pings: PINGS, out: OUT, title: TITLE2, bell: BELL, loop: LOOP, speech: SPEECH.map(s => s[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
