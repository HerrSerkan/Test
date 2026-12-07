// "Planer oder Aufschieber?" – deutsche Version (Idee: @nobodytoldme_1), ohne Sprecher, 12 s. Keyframe-gesteuert.
// Planer packt ab 4. Dezember Geschenke ein, der Aufschieber macht alles andere – bis zum 24. Dann Chaos-Wolke.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, keys, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const FLOOR = 1180, LX = 300, RX = 745, LABEL_Y = 1235, TITLE_X = 540, TITLE_Y = 1395;
const DAYS = [[0, 4], [1.4, 5], [1.9, 7], [2.4, 9], [2.9, 12], [3.4, 16], [3.9, 20], [4.4, 24], [11.4, 4]];
const SHOCK = 4.5, CHAOS = [5.0, 7.2], SWITCH = 7.4, LOOP = 11.4;
// Aufschieber-Posen: [Zeit, Pose]
const POSE = [[0, "phone"], [1.4, "flip"], [1.9, "phone"], [2.4, "snack"], [2.9, "game"], [3.4, "sleep"], [3.9, "flip"], [SHOCK, "shock"], [CHAOS[0], "chaos"], [CHAOS[1], "proud"], [LOOP, "phone"]];
let T = 0;

function room(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1e2448"); g.addColorStop(0.6, "#2a3060"); g.addColorStop(1, "#141830");
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  // Fenster mit Schnee
  ctx.fillStyle = "#f2eee0"; rr(760, 560, 200, 210, 6); ctx.fill(); ctx.fillStyle = "#121a40"; ctx.fillRect(770, 570, 180, 190);
  ctx.fillStyle = "#f2eee0"; ctx.fillRect(856, 570, 8, 190); ctx.fillRect(770, 660, 180, 8);
  ctx.beginPath(); ctx.arc(915, 600, 14, 0, 7); ctx.fill();
  const R = NB.rng(3); for (let i = 0; i < 14; i++) { const x = 772 + R() * 176, y = 570 + ((t * 40 + R() * 190) % 190); ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#e8eef8"; ctx.fillRect(770, 744, 180, 16);
  // Kalender
  const day = stateAt(DAYS, t), flip = DAYS.some(([a]) => a > 0 && t > a && t < a + 0.2);
  ctx.save(); ctx.translate(200, 650);
  ctx.fillStyle = "#ffffff"; rr(-60, -60, 120, 130, 10); ctx.fill(); ctx.fillStyle = "#d8323e"; rr(-60, -60, 120, 36, 10); ctx.fill(); ctx.fillRect(-60, -36, 120, 12);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 22px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("DEZ", 0, -42);
  ctx.fillStyle = day === 24 ? "#d8323e" : "#1a1d2a"; ctx.font = "900 58px InterBlk"; ctx.fillText(String(day), 0, 18);
  if (flip) { ctx.fillStyle = "rgba(240,240,240,0.9)"; ctx.save(); ctx.rotate(-0.5); rr(-50, -40, 100, 80, 6); ctx.fill(); ctx.restore(); }
  ctx.restore();
  // Weihnachtsbaum
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(525, 1060, 30, 70);
  for (const [y, w] of [[1070, 170], [960, 140], [860, 110], [770, 80]]) { ctx.fillStyle = "#2a8a4a"; ctx.beginPath(); ctx.moveTo(540, y - 120); ctx.lineTo(540 + w, y); ctx.lineTo(540 - w, y); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = "#ffd23f"; ctx.font = "900 50px InterBlk"; ctx.textAlign = "center"; ctx.fillText("★", 540, 668);
  const RB = NB.rng(7); for (let i = 0; i < 16; i++) { const y = 700 + RB() * 360, w = (y - 650) * 0.38; ctx.fillStyle = ["#ff5a6a", "#ffd23f", "#7fc8ff", "#ffffff"][i % 4]; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4 + i); ctx.beginPath(); ctx.arc(540 + (RB() - 0.5) * 2 * w, y, 7, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  // Teppich, Boden
  ctx.fillStyle = "#4a3428"; ctx.fillRect(-200, FLOOR, W + 400, H);
  ctx.fillStyle = "#8a2a32"; ctx.beginPath(); ctx.ellipse(540, FLOOR + 40, 480, 46, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#141830"; ctx.fillRect(-200, FLOOR + 110, W + 400, H);
}
function gift(x, y, s, col, messy) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (messy) ctx.rotate(-0.15);
  ctx.fillStyle = col; rr(-30, -40, 60, 40, 4); ctx.fill();
  ctx.fillStyle = "#ffd23f"; ctx.fillRect(-4, -40, 8, 40); ctx.fillRect(-30, -24, 60, 8);
  if (messy) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-30 + k * 14, -40); ctx.lineTo(-20 + k * 12, -2); ctx.stroke(); } ctx.fillStyle = "#c8c8c8"; ctx.fillRect(10, -46, 26, 10); }
  ctx.beginPath(); ctx.fillStyle = "#ffd23f"; ctx.ellipse(-8, -46, 10, 6, -0.5, 0, 7); ctx.ellipse(8, -46, 10, 6, 0.5, 0, 7); ctx.fill();
  ctx.restore();
}
function sofa() {
  ctx.fillStyle = "#b8323e"; rr(RX - 170, FLOOR - 220, 340, 150, 30); ctx.fill();
  ctx.fillStyle = "#c83c48"; rr(RX - 190, FLOOR - 110, 380, 90, 24); ctx.fill();
  ctx.fillStyle = "#8a2028"; ctx.fillRect(RX - 170, FLOOR - 22, 20, 22); ctx.fillRect(RX + 150, FLOOR - 22, 20, 22);
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#1e2448"; ctx.fillRect(0, 0, W, H);
  ctx.translate(540, 1000); ctx.scale(1.14, 1.14); ctx.translate(-540, -1010);
  room(t);
  // Planer am Tisch: packt in Ruhe ein, Stapel wächst
  const piles = t >= LOOP ? 1 : Math.min(7, 1 + Math.floor(t / 0.8));
  for (let k = 0; k < piles; k++) gift(LX - 150 + (k % 4) * 46, FLOOR - 4 - Math.floor(k / 4) * 40, 0.75, ["#ff5a6a", "#7fc8ff", "#7fe08a", "#c8a0ff"][k % 4], false);
  const wrap = Math.sin(t * 6);
  const tea = t > CHAOS[0] && t < LOOP;
  const P = NB.blob(LX, FLOOR - 20, { s: 0.7, t, sit: true, face: tea ? "calm" : "smile", aR: tea ? 120 : 60 + wrap * 12, aL: tea ? 10 : 60 - wrap * 12 });
  ctx.fillStyle = "#6a4a2a"; rr(LX - 110, FLOOR - 110, 220, 22, 6); ctx.fill(); ctx.fillRect(LX - 100, FLOOR - 88, 14, 88); ctx.fillRect(LX + 86, FLOOR - 88, 14, 88);
  if (!tea) gift(LX, FLOOR - 112, 0.9, "#ff5a6a", false);
  else { const h = P.handR; ctx.fillStyle = "#f2eee8"; rr(h[0] - 16, h[1] - 30, 32, 34, 6); ctx.fill(); for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k / 2) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(h[0] - 6 + k * 10, h[1] - 36); ctx.quadraticCurveTo(h[0] + 6 + k * 10, h[1] - 50 - u * 30, h[0] - 4 + k * 10, h[1] - 70 - u * 40); ctx.stroke(); } }
  // Aufschieber auf dem Sofa
  sofa();
  const pose = stateAt(POSE, t);
  let A;
  if (pose === "chaos") {
    const k = ramp(t, CHAOS[0], CHAOS[0] + 0.3) * (1 - ramp(t, CHAOS[1] - 0.3, CHAOS[1]));
    const R = NB.rng(Math.floor(t * 12));
    for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(220,220,235,${0.85 * k})`; ctx.beginPath(); ctx.arc(RX + (R() - 0.5) * 220, FLOOR - 160 + (R() - 0.5) * 200, 50 + R() * 50, 0, 7); ctx.fill(); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = ["#ff5a6a", "#ffd23f", "#7fc8ff"][i % 3]; ctx.save(); ctx.translate(RX + Math.cos(t * 9 + i) * 180, FLOOR - 160 + Math.sin(t * 7 + i) * 150); ctx.rotate(t * 10 + i); ctx.fillRect(-14, -8, 28, 16); ctx.restore(); }
    ctx.fillStyle = "#3a3230"; ctx.font = "900 34px InterBlk"; ctx.textAlign = "center"; ctx.globalAlpha = k; ctx.fillText("*raschel* *reiß* *klebe*", RX - 60, FLOOR - 300); ctx.globalAlpha = 1;
    A = { headX: RX, headY: FLOOR - 330 };
  } else {
    const flip = pose === "flip", sleep = pose === "sleep";
    const face = { phone: "smile", flip: "happy", snack: "happy", game: "awe", sleep: "calm", shock: "shock", proud: "smug" }[pose];
    ctx.save();
    if (flip) { ctx.translate(RX, FLOOR - 160); ctx.rotate(Math.PI); ctx.translate(-RX, -(FLOOR - 160)); }
    A = NB.blob(RX, FLOOR - (flip ? 40 : 60), { s: 0.7, t, sit: true, face, lean: sleep ? -25 : 0, aR: pose === "proud" ? 60 : pose === "shock" ? 165 : 50, aL: pose === "shock" ? 165 : 40, armLenR: pose === "shock" ? 82 : 105, armLenL: pose === "shock" ? 82 : 105, shiver: pose === "shock", sweat: pose === "shock" || pose === "proud" });
    ctx.restore();
    if (pose === "phone" || pose === "game") { ctx.fillStyle = "#1a1d2a"; rr(RX + 10, FLOOR - 170, 36, 56, 6); ctx.fill(); ctx.fillStyle = pose === "game" ? "#ff9a3a" : "#8a6bff"; rr(RX + 14, FLOOR - 166, 28, 48, 4); ctx.fill(); }
    if (pose === "snack") { ctx.fillStyle = "#3a6ad8"; ctx.beginPath(); ctx.ellipse(RX + 20, FLOOR - 140, 50, 22, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = "#ffd23f"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(RX - 15 + k * 17, FLOOR - 144, 9, 0, 7); ctx.fill(); } }
    if (sleep) { ctx.fillStyle = "#1a1d2a"; rr(A.headX - 28, A.headY - 20, 56, 34, 6); ctx.fill(); for (let k = 0; k < 3; k++) { const u = (t * 0.6 + k / 3) % 1; ctx.fillStyle = `rgba(230,230,250,${Math.sin(u * Math.PI)})`; ctx.font = `900 ${24 + k * 6}px InterBlk`; ctx.fillText("Z", A.headX + 60 + u * 40, A.headY - 40 - u * 80); } }
    if (pose === "shock") { ctx.fillStyle = "#ff4d6d"; ctx.font = "900 70px InterBlk"; ctx.textAlign = "center"; ctx.fillText("!", A.headX + 80, A.headY - 70); }
    if (pose === "proud") gift(RX + 70, FLOOR - 100, 1.1, "#7fe08a", true);
  }
  // Schilder
  NB.label("PLANER", LX, LABEL_Y, 22); NB.label("AUFSCHIEBER", RX, LABEL_Y, 22);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  NB.title(t < LOOP ? t : t - LOOP, t < LOOP ? SWITCH : 99, [["PLANER ODER", 56, "#ffffff"], ["AUFSCHIEBER?", 76, "#f4b740"]],
    [["ES IST KEIN ZEITPROBLEM.", 42, "#ffffff"], ["ES IST EIN", 56, "#ffffff"], ["GEFÜHLSPROBLEM.", 70, "#f4b740"]], TITLE_X, TITLE_Y);
};
window.exportEvents = function () {
  return { duration: window.DURATION, days: DAYS.slice(1).map(d => d[0]), shock: SHOCK, chaos: CHAOS, switch: SWITCH, loop: LOOP };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
