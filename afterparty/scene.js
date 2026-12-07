// "Deine Wohnung. Ihre Party." – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s. Keyframe-gesteuert.
// Sam: "Afterparty bei dir!!" – Introvertiert / Ambivertiert / Extrovertiert mit Akku (auch über 100 %).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, keys, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 430, CLOCK_Y = 545, BAT_Y = 660, FEET = 1290, X = [215, 520, 815], S = 0.8;
const INSIDE = 1.6, THREE = 5.0, TITLE = 7.4, MORNING = 9.4, BREAKFAST = 10.9, DEAD = 11.6, ROUND2 = 12.3;
const NAMES = [["INTROVERTIERT", "#9fb7ff"], ["AMBIVERTIERT", "#f4b740"], ["EXTROVERTIERT", "#ff8ab0"]];
const BAT = [
  [[0, 100], [0.6, 60], [INSIDE, 50], [3.0, 38], [4.5, 26], [6.5, 14], [MORNING, 8], [10.6, 20], [DEAD - 0.1, 18], [DEAD, 0]],
  [[0, 80], [INSIDE, 76], [5, 62], [MORNING, 40], [12, 44]],
  [[0, 45], [0.6, 70], [INSIDE, 95], [3, 120], [6, 150], [MORNING, 150], [10.5, 84], [ROUND2, 85], [ROUND2 + 0.4, 118], [14, 120]],
];
// Delta-Anzeigen: [Zeit, Figur, Text]
const DELTA = [[0.5, 0, "−40 %"], [0.5, 2, "+25 %"], [2.6, 0, "−12 %"], [2.6, 2, "+25 %"], [4.4, 0, "−12 %"], [4.4, 2, "+30 %"], [6.3, 0, "−8 %"], [MORNING + 0.5, 0, "+12 %"], [MORNING + 0.5, 2, "−70 %"], [ROUND2 + 0.2, 2, "+33 %"]];
const SPEECH = [
  [0.2, 1.5, 3, ["AFTERPARTY", "BEI DIR!!"]],
  [0.5, 1.5, 0, ["BEI MIR?!"]],
  [2.6, 4.8, 2, ["WOOO!!"]],
  [5.4, 7.2, 0, ["…es ist 3 Uhr."]],
  [MORNING + 0.6, 10.8, 0, ["*puh*"]],
  [BREAKFAST, 13.0, 3, ["Frühstück? 😋"]],
  [ROUND2 + 0.2, 14, 2, ["RUNDE 2!!"]],
];
const FACE = [
  [[0, "smile"], [0.5, "shock"], [INSIDE, "worried"], [5.4, "tired"], [MORNING, "calm"], [BREAKFAST, "shock"], [DEAD, "zone"]],
  [[0, "smile"], [INSIDE, "happy"], [5, "smile"], [MORNING, "tired"], [BREAKFAST, "neutral"]],
  [[0, "happy"], [INSIDE, "awe"], [3, "happy"], [MORNING, "neutral"], [ROUND2, "awe"], [ROUND2 + 0.3, "happy"]],
];
let T = 0;
function valAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }

function outside(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0e1430"); g.addColorStop(0.6, "#1a2448"); g.addColorStop(1, "#0a0e1e"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f6eec8"; ctx.beginPath(); ctx.arc(900, 470, 40, 0, 7); ctx.fill();
  // Haus
  ctx.fillStyle = "#b8743a"; ctx.fillRect(60, 880, 340, 410); ctx.fillStyle = "#8a4a2a"; ctx.beginPath(); ctx.moveTo(30, 890); ctx.lineTo(230, 740); ctx.lineTo(430, 890); ctx.fill();
  ctx.fillStyle = "#ffd88a"; for (const [x, y] of [[100, 960], [290, 960]]) ctx.fillRect(x, y, 70, 70); ctx.fillStyle = "#5a3018"; ctx.fillRect(190, 1110, 80, 180);
  ctx.fillStyle = "#121628"; ctx.fillRect(0, FEET - 6, W, H);
}
function inside(t, morning) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, morning ? "#3a3a5a" : "#1a1236"); g.addColorStop(0.6, morning ? "#4a4a6a" : "#2a1a4a"); g.addColorStop(1, "#14101e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 20; i++) { const x = 20 + i * 54, y = 575 + Math.sin(i / 19 * Math.PI) * 16; ctx.fillStyle = ["#ff6aa8", "#7fc8ff", "#ffd23f", "#7fe08a"][i % 4]; ctx.globalAlpha = morning ? 0.4 : 1; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  if (!morning) {
    for (const [x, c, ph] of [[200, "255,80,180", 0], [880, "80,180,255", 2]]) { ctx.save(); ctx.globalAlpha = 0.3; const lg = ctx.createLinearGradient(x, 580, x, 1300); lg.addColorStop(0, `rgba(${c},0.7)`); lg.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = lg; const sw = Math.sin(t * 1.5 + ph) * 200; ctx.beginPath(); ctx.moveTo(x - 20, 580); ctx.lineTo(x + 20, 580); ctx.lineTo(x + sw + 150, 1300); ctx.lineTo(x + sw - 150, 1300); ctx.closePath(); ctx.fill(); ctx.restore(); }
    const R = NB.rng(4); for (let i = 0; i < 11; i++) { const x = 40 + i * 100, hop = Math.abs(Math.sin(t * 6 + i)) * 14; ctx.fillStyle = ["#7a5ac8", "#c85a9a", "#5ab88a", "#d8a05a"][i % 4]; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(x, 1200 - hop, 32, 46, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, 1130 - hop, 24, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  } else {
    // Morgenlicht + Fenster, Becher auf dem Boden
    ctx.fillStyle = "#ffe7a6"; rr(470, 760, 120, 150, 6); ctx.fill(); ctx.fillStyle = "#e8c070"; ctx.fillRect(526, 760, 8, 150); ctx.fillRect(470, 830, 120, 8);
    for (const [x, r] of [[360, 0.4], [640, -0.3], [700, 1.2], [930, 0.2], [110, -0.8]]) { ctx.save(); ctx.translate(x, FEET + 30); ctx.rotate(r); ctx.fillStyle = "#e84a4a"; rr(-12, -16, 24, 32, 4); ctx.fill(); ctx.restore(); }
    // Deckenzelt links mit Katze
    ctx.fillStyle = "#6a4a9a"; ctx.beginPath(); ctx.moveTo(X[0], 880); ctx.lineTo(X[0] + 170, FEET); ctx.lineTo(X[0] - 170, FEET); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#14101e"; ctx.fillRect(0, FEET - 6, W, H);
}
function battery(x, y, pct, name, ncol, charging) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 21px InterBlk"; ctx.letterSpacing = "1px"; ctx.fillStyle = ncol; ctx.fillText(name, x, y - 46);
  const w = 130, h = 50, over = pct > 100, dead = pct <= 0;
  const col = over ? "#ffd23f" : pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  if (over) { ctx.shadowColor = "#ffd23f"; ctx.shadowBlur = 20 + 10 * Math.sin(T * 8); }
  ctx.strokeStyle = dead ? "#ff4d5e" : "#f2eee8"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 9); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 3, y - 10, 8, 20, 3); ctx.fill();
  const segs = Math.ceil(Math.min(100, pct) / 20 - 0.001);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < segs ? col : "rgba(255,255,255,0.08)"; rr(x - w / 2 + 8 + i * 23.4, y - h / 2 + 8, 19, h - 16, 3); ctx.fill(); }
  if (dead) { ctx.strokeStyle = "#ff4d5e"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 30, y - 16); ctx.lineTo(x + 30, y + 16); ctx.moveTo(x + 30, y - 16); ctx.lineTo(x - 30, y + 16); ctx.stroke(); }
  ctx.font = "900 26px InterBlk"; ctx.fillStyle = col; ctx.fillText(`${Math.round(pct)} %`, x, y + 48);
  if (charging) { ctx.fillStyle = "#ffd23f"; ctx.font = "900 30px InterBlk"; ctx.fillText("⚡", x - w / 2 - 22, y + 2); }
  ctx.restore();
}
function sam(x, y, t, lying) {
  ctx.save(); ctx.translate(x, y); if (lying) ctx.rotate(-Math.PI / 2 * lying);
  NB.blob(0, 0, { s: 0.55, t, face: lying > 0.5 ? "calm" : "happy", aR: lying > 0.5 ? 10 : 150, aL: lying > 0.5 ? 10 : 30 });
  ctx.fillStyle = "#ffffff"; rr(-30, -96, 60, 30, 4); ctx.fill(); ctx.fillStyle = "#3aa86a"; ctx.font = "900 16px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("SAM", 0, -81);
  // Partyhut
  ctx.fillStyle = "#ff6aa8"; ctx.beginPath(); ctx.moveTo(-18, -186); ctx.lineTo(18, -186); ctx.lineTo(2, -236); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function cat(x, y, t) {
  ctx.fillStyle = "#e8a050"; ctx.beginPath(); ctx.ellipse(x, y - 24, 36, 22, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + 28, y - 44, 18, 0, 7); ctx.fill();
  for (const ex of [18, 38]) { ctx.beginPath(); ctx.moveTo(ex + x - 9, y - 56); ctx.lineTo(ex + x - 2, y - 72); ctx.lineTo(ex + x + 5, y - 56); ctx.fill(); }
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const morning = t >= MORNING;
  if (t < INSIDE) outside(t); else inside(t, morning);
  // Uhr
  const clock = t < THREE ? null : morning ? "6 Uhr" : "3 Uhr";
  if (clock) { ctx.save(); ctx.font = "900 26px InterBlk"; const w = ctx.measureText(clock).width + 64; ctx.fillStyle = "rgba(10,10,20,0.9)"; rr(540 - w / 2, CLOCK_Y - 24, w, 48, 24); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(540 - w / 2 + 26, CLOCK_Y, 10, 0, 7); ctx.fill(); ctx.fillStyle = "#1a1a2a"; ctx.fillRect(540 - w / 2 + 25, CLOCK_Y - 7, 2, 8); ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(clock, 540 - w / 2 + 44, CLOCK_Y + 1); ctx.restore(); }
  const pct = BAT.map(K => valAt(K, t));
  X.forEach((x, i) => battery(x, BAT_Y, pct[i], NAMES[i][0], NAMES[i][1], (i === 2 && !morning && t > 0.4) || (i === 0 && morning && t < DEAD) || (i === 2 && t > ROUND2)));
  DELTA.forEach(([a, i, txt]) => { const p = ramp(t, a, a + 0.15) * (1 - ramp(t, a + 0.9, a + 1.1)); if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.font = "900 24px InterBlk"; ctx.textAlign = "center"; ctx.fillStyle = txt[0] === "+" ? "#7fe08a" : "#ff6a7a"; ctx.fillText(txt, X[i], BAT_Y - 78 - (t - a) * 20); ctx.restore(); } });
  // Figuren
  const party = t > INSIDE && !morning;
  const figs = X.map((x, i) => {
    const hop = party && i === 2 ? Math.abs(Math.sin(t * 6)) * 22 : party && i === 1 ? Math.abs(Math.sin(t * 6 + 1)) * 8 : (i === 2 && t > ROUND2) ? Math.abs(Math.sin(t * 6)) * 18 : 0;
    const inFort = morning && i === 0;
    return NB.blob(x, FEET - hop + (inFort ? 10 : 0), { s: inFort ? S * 0.9 : S, t, face: stateAt(FACE[i], t),
      aR: (i === 2 && (party || t > ROUND2)) ? 165 : i === 0 && party && t > 5.4 ? 165 : 30, aL: (i === 2 && (party || t > ROUND2)) ? 160 : i === 0 && party && t > 5.4 ? 165 : 30,
      armLenR: i === 0 && party && t > 5.4 ? 82 : 105, armLenL: i === 0 && party && t > 5.4 ? 82 : 105, shiver: i === 0 && party, sweat: i === 0 && party && t > 3 });
  });
  if (morning) { ctx.fillStyle = "#d86a6a"; rr(X[0] - 85, FEET - 120, 170, 120, 36); ctx.fill(); cat(X[0] + 110, FEET, t); }
  // Sam
  if (t < INSIDE) sam(668, FEET + 70, t, 0);
  else if (!morning) sam(640 + Math.sin(t * 3) * 30, FEET + 40, t, 0);
  else sam(540, FEET + 170, t, t < BREAKFAST ? 1 : 1 - ramp(t, BREAKFAST, BREAKFAST + 0.3));
  // Runde 2: Freunde kommen zurück
  if (t > ROUND2) { const k = NB.easeOut(ramp(t, ROUND2, ROUND2 + 0.6)); for (let i = 0; i < 3; i++) { ctx.fillStyle = ["#7a5ac8", "#c85a9a", "#5ab88a"][i]; ctx.globalAlpha = 0.85; const x = lerp(1150, 700 + i * 70, k); ctx.beginPath(); ctx.ellipse(x, FEET - 60, 30, 46, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x, FEET - 130, 22, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
  // Übergangsblitz
  const fl = Math.max(0, 1 - Math.abs(t - INSIDE) * 5), fm = Math.max(0, 1 - Math.abs(t - MORNING) * 5);
  if (fl + fm > 0) { ctx.fillStyle = `rgba(230,230,240,${0.7 * Math.max(fl, fm)})`; ctx.fillRect(0, 0, W, H); }
  // Titel
  const tp = ramp(t, TITLE, TITLE + 0.3) * (1 - ramp(t, MORNING - 0.2, MORNING));
  if (tp > 0) {
    ctx.save(); ctx.textAlign = "center"; ctx.globalAlpha = tp; ctx.font = "900 56px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("DEINE WOHNUNG.", 540, TITLE_Y);
    ctx.globalAlpha = tp * ramp(t, TITLE + 0.5, TITLE + 0.8); ctx.fillStyle = "#f4c430"; ctx.fillText("IHRE PARTY.", 540, TITLE_Y + 64); ctx.restore();
  }
  const samHead = t < INSIDE ? [668, FEET - 90] : !morning ? [640 + Math.sin(t * 3) * 30, FEET - 120] : [540, FEET + 10];
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    if (who === 3) { NB.bubble(lines, samHead[0] + 40, samHead[1] - (t < INSIDE ? 70 : 40), samHead[0], samHead[1], p, 24); continue; }
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 88, f.headX, f.headY - 46, p, 24);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, inside: INSIDE, three: THREE, title: TITLE, morning: MORNING, breakfast: BREAKFAST, dead: DEAD, round2: ROUND2, deltas: DELTA.map(d => d[0]), speech: SPEECH.map(s => s[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
