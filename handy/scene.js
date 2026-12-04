// "Gleiches Handy. 3 verschiedene Gehirne" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s.
// Die meisten / spürt Fake-Vibrationen (Phantomvibration) / Panik bei wenig Akku (Nomophobie).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 430, SEAT = 1240, LABEL_Y = 1400;
const X = [215, 520, 815], S = 0.8;
const BZZ = [0.0, 4.4, 13.0], DIE = 6.6, RING = [7.4, 9.2], MISSED = 9.4, BIG = 10.8;
const BAT = [[0, null], [1.4, 5], [3.0, 4], [4.0, 3], [5.0, 2], [5.6, 1], [DIE, 0]];
const SPEECH = [
  [0.5, 1.6, 1, ["…nichts?"]],
  [1.6, 2.8, 2, ["5 %?!"]],
  [5.0, 6.2, 1, ["…es ist in", "meiner Hand."]],
  [DIE, 7.6, 2, ["NEEEIN"]],
  [7.9, 9.2, 1, ["fall ich nicht", "drauf rein 😏"]],
  [9.7, 10.7, 1, ["…oh nein."]],
];
const FACE = [
  [[0, "neutral"], [BIG, "curious"]],
  [[0, "shock"], [0.6, "curious"], [1.6, "neutral"], [4.4, "shock"], [5.0, "tired"], [7.9, "smug"], [MISSED, "shock"], [BIG, "shock"]],
  [[0, "neutral"], [1.4, "worried"], [3.0, "shock"], [4.0, "worried"], [DIE, "shock"], [7.6, "tired"]],
];
let T = 0;

function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0e1e26"); g.addColorStop(0.55, "#16303a"); g.addColorStop(1, "#0a141a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Fenster mit Skyline
  ctx.fillStyle = "#24404a"; rr(380, 560, 320, 240, 8); ctx.fill();
  ctx.fillStyle = "#0c1830"; ctx.fillRect(392, 572, 296, 216);
  const R = NB.rng(6);
  for (let i = 0; i < 9; i++) { const bx = 392 + i * 33, bh = 50 + R() * 110; ctx.fillStyle = "#1a2a48"; ctx.fillRect(bx, 788 - bh, 30, bh); for (let k = 0; k < 6; k++) if (R() > 0.5) { ctx.fillStyle = "rgba(255,220,140,0.7)"; ctx.fillRect(bx + 5 + (k % 2) * 12, 788 - bh + 10 + Math.floor(k / 2) * 18, 6, 8); } }
  ctx.fillStyle = "#f2eee0"; ctx.beginPath(); ctx.arc(650, 605, 16, 0, 7); ctx.fill(); ctx.fillStyle = "#0c1830"; ctx.beginPath(); ctx.arc(658, 600, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#24404a"; ctx.fillRect(536, 572, 8, 216);
  // Lampe, Pflanze
  ctx.fillStyle = "#e9b866"; ctx.beginPath(); ctx.moveTo(80, 640); ctx.lineTo(160, 640); ctx.lineTo(146, 596); ctx.lineTo(94, 596); ctx.fill();
  ctx.fillStyle = "#2a3a40"; ctx.fillRect(117, 640, 6, 420);
  const lg = ctx.createRadialGradient(120, 660, 5, 120, 700, 300); lg.addColorStop(0, "rgba(255,210,140,0.25)"); lg.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = lg; ctx.fillRect(0, 500, 500, 600);
  ctx.fillStyle = "#c8784a"; rr(760, 760, 50, 40, 6); ctx.fill(); ctx.fillStyle = "#4caf50"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(772 + k * 9, 740, 8, 24, (k - 1.5) * 0.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#3a2e2a"; ctx.fillRect(740, 800, 100, 8);
  // Sofa-Lehne
  ctx.fillStyle = "#5a3a4a"; rr(40, 1030, 1000, 220, 40); ctx.fill();
}
function sofaFront() {
  ctx.fillStyle = "#6a4658"; rr(30, 1220, 1020, 90, 30); ctx.fill();
  ctx.fillStyle = "#4a2e3c"; ctx.fillRect(30, 1290, 1020, 30);
  ctx.fillStyle = "#081016"; ctx.fillRect(0, 1320, W, H);
}
function phone(x, y, col, dead, ring) {
  ctx.save(); ctx.translate(x + (ring ? Math.sin(T * 60) * 3 : 0), y);
  ctx.fillStyle = "#1a1d2a"; rr(-20, -34, 40, 66, 8); ctx.fill();
  ctx.fillStyle = dead ? "#1e222e" : col; rr(-15, -28, 30, 54, 5); ctx.fill();
  if (ring) { ctx.strokeStyle = "#7fe08a"; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(0, 0, 44, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke(); } }
  ctx.restore();
}
function pill(txt, x, y, col, p) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(Math.min(1, p * 1.3)); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = "800 24px InterBlk"; const w = ctx.measureText(txt).width + 30;
  ctx.fillStyle = "rgba(10,16,24,0.9)"; rr(-w / 2, -20, w, 40, 20); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; rr(-w / 2, -20, w, 40, 20); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 1); ctx.restore();
}
function battery(x, y, pct) {
  const col = pct > 3 ? "#f4b740" : "#ff4d5e";
  ctx.save(); ctx.fillStyle = "rgba(10,16,24,0.9)"; rr(x - 60, y - 24, 120, 48, 12); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 3; rr(x - 50, y - 14, 50, 28, 5); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(x + 1, y - 6, 4, 12);
  if (pct > 0) { ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(T * 6)); ctx.fillRect(x - 46, y - 10, Math.max(4, 42 * pct / 20), 20); ctx.globalAlpha = 1; }
  ctx.font = "900 24px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = col; ctx.fillText(`${pct} %`, x + 10, y + 1);
  ctx.restore();
}
function sfxText(txt, x, y, a, b, t, col, size = 46) {
  const p = ramp(t, a, a + 0.12) * (1 - ramp(t, b - 0.2, b));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); const k = back(ramp(t, a, a + 0.25)); ctx.scale(k, k); ctx.globalAlpha = p;
  ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center"; ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.strokeStyle = "#0a141a"; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
}
function label(i, top, sub, col) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 25px InterBlk"; ctx.fillStyle = col; ctx.fillText(top, X[i], LABEL_Y);
  ctx.font = "600 22px InterSB"; ctx.fillStyle = "rgba(235,230,245,0.75)"; ctx.fillText(sub, X[i], LABEL_Y + 34);
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(t);
  const jump = BZZ.reduce((m, b) => Math.max(m, Math.sin(clamp((t - b) / 0.4) * Math.PI)), 0);
  const dead = t > DIE;
  const figs = [
    NB.blob(X[0], SEAT, { s: S, t, sit: true, face: stateAt(FACE[0], t), aR: 40, aL: 40, side: t > BIG ? 0.8 : 0.3 }),
    NB.blob(X[1], SEAT - jump * 70, { s: S, t, sit: true, face: stateAt(FACE[1], t), aR: jump > 0.2 ? 120 : t > BIG ? 125 : 40, aL: jump > 0.2 ? 20 : t > BIG ? 125 : 40, side: t > BIG ? -0.4 : 0 }),
    NB.blob(X[2], SEAT, { s: S, t, sit: true, face: stateAt(FACE[2], t), aR: dead && t < 7.6 ? 165 : 40, aL: dead && t < 7.6 ? 165 : 40, armLenR: dead && t < 7.6 ? 82 : 105, armLenL: dead && t < 7.6 ? 82 : 105, shiver: t > 3 && t < DIE, sweat: t > 1.4, lean: dead && t > 7.6 ? 8 : 0 }),
  ];
  sofaFront();
  // Handys
  phone(X[0], SEAT - 110, "#5a9aff", false, false);
  const ringing = t > RING[0] && t < RING[1];
  if (jump < 0.2 && t < BIG) phone(X[1], SEAT - 110, ringing ? "#7fe08a" : "#5a9aff", false, ringing);
  phone(X[2], SEAT - 110, dead ? "#1e222e" : "#ff6a7a", dead, false);
  // Akku-Anzeige rechts, Zähler in der Mitte
  const pct = stateAt(BAT, t);
  if (pct !== null) battery(X[2] + 10, 905, pct);
  const checks = t < 3.0 ? 0 : t < 4.4 ? 2 : 3;
  if (checks) pill(`${checks}× gecheckt`, X[1], 905, "#9fd0ff", ramp(t, 3.0, 3.2));
  // Lautmalerei
  BZZ.forEach(b => sfxText("BZZ?", X[1] + 70, SEAT - 300, b, b + 0.9, t, "#7fc8ff"));
  sfxText("RING RING", X[1] - 30, SEAT - 380, RING[0], RING[1], t, "#7fe08a", 44);
  // verpasste Anrufe
  const mp = ramp(t, MISSED, MISSED + 0.25) * (1 - ramp(t, BIG - 0.2, BIG));
  if (mp > 0) {
    ctx.save(); ctx.translate(X[1], 905); const s = back(Math.min(1, mp * 1.3)); ctx.scale(s, s); ctx.globalAlpha = clamp(mp * 3);
    ctx.fillStyle = "#ffffff"; rr(-170, -32, 340, 64, 14); ctx.fill(); ctx.fillStyle = "#ff3b4a"; rr(-156, -20, 40, 40, 10); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "900 22px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("📞", -136, 1);
    ctx.fillStyle = "#8a8e9a"; ctx.font = "700 16px InterSB"; ctx.textAlign = "left"; ctx.fillText("2 VERPASSTE ANRUFE", -104, -10);
    ctx.fillStyle = "#1a1d2a"; ctx.font = "800 22px InterBlk"; ctx.fillText("Mama ❤️", -104, 13); ctx.restore();
  }
  // Titel
  ctx.save(); ctx.textAlign = "center";
  ctx.font = "900 66px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("GLEICHES HANDY.", 540, TITLE_Y);
  ctx.font = "600 32px InterSB"; ctx.fillStyle = "rgba(230,235,245,0.8)"; ctx.fillText("3 verschiedene Gehirne:", 540, TITLE_Y + 50);
  ctx.restore();
  label(0, "DIE MEISTEN", "(normal)", "#e8e4f2");
  label(1, "FAKE-VIBRATION", "(Phantomvibration)", "#7fc8ff");
  label(2, "AKKU-PANIK", "(Nomophobie)", "#ff6b8a");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 88, f.headX, f.headY - 46, p, 25);
  }
  const bp = ramp(t, BIG, BIG + 0.3) * (1 - ramp(t, 12.9, 13.0));
  if (bp > 0) NB.bubble(["MOMENT… IHR SPÜRT KEINE", "FAKE-VIBRATIONEN??"], 500, 840, figs[1].headX, figs[1].headY - 50, bp, 36);
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), bzz: BZZ, die: DIE, ring: RING, missed: MISSED, big: BIG, bat: BAT.slice(1).map(b => b[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
