// "Wenn sie dir „Happy Birthday“ singen" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 20 s.
// Peinlichkeits-Anzeige steigt, wohin soll man gucken, "Noch nicht!", Kerzen aus – "Noch einmal!"
"use strict";
const W = 1080, H = 1920;
window.DURATION = 20.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 420, METER_Y = 590, FEET = 1320, TABLE = 1190, X = [235, 540, 845], S = 0.8;
const LOOK = [3.0, 5.2], NOTYET = [11.5, 13.6], BLOW = 15.0, AGAIN = 16.5, END1 = 14.9;
const AWK = [[0, 22], [3, 50], [5, 65], [8, 80], [10, 90], [12.5, 100], [BLOW, 100], [BLOW + 0.5, 93], [16.2, 14], [AGAIN, 14], [AGAIN + 0.6, 100], [20, 100]];
const SPEECH = [
  [LOOK[0], LOOK[1], 1, ["Wohin soll", "ich gucken?"]],
  [NOTYET[0], NOTYET[1], 2, ["Noch nicht!"]],
  [BLOW + 0.4, AGAIN, 0, ["Endlich."]],
  [AGAIN, 20, 2, ["NOCH EINMAL!"]],
];
const FACE_MID = [[0, "smile"], [LOOK[0], "side"], [5.2, "smug"], [8.0, "worried"], [11.2, "hope"], [NOTYET[0], "shock"], [NOTYET[1], "worried"], [BLOW, "calm"], [BLOW + 0.5, "happy"], [AGAIN + 0.2, "shock"], [17.4, "tired"]];
let T = 0;
const singing = t => (t > 0.2 && t < END1) || t > AGAIN + 0.2;
function awkAt(t) { for (let i = 1; i < AWK.length; i++) if (t <= AWK[i][0]) return lerp(AWK[i - 1][1], AWK[i][1], (t - AWK[i - 1][0]) / (AWK[i][0] - AWK[i - 1][0])); return 100; }

function room(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14142a"); g.addColorStop(0.55, "#22223e"); g.addColorStop(1, "#0e0e1e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(255,255,255,0.15)"; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, 680 + Math.sin(x / W * Math.PI) * 20); ctx.stroke();
  for (let x = 30; x < W; x += 56) { const y = 682 + Math.sin(x / W * Math.PI) * 20; ctx.fillStyle = `rgba(255,236,190,${0.5 + 0.4 * Math.sin(t * 3 + x)})`; ctx.beginPath(); ctx.arc(x, y + 6, 4, 0, 7); ctx.fill(); }
  // Fenster / Kerzenlicht-Schein
  const glow = ctx.createRadialGradient(540, 1120, 20, 540, 1120, 520); glow.addColorStop(0, `rgba(255,200,120,${t < BLOW || t > AGAIN ? 0.22 : 0.06})`); glow.addColorStop(1, "rgba(255,200,120,0)");
  ctx.fillStyle = glow; ctx.fillRect(0, 600, W, 1000);
  // Stehlampe links
  ctx.fillStyle = "#e9c46a"; ctx.beginPath(); ctx.moveTo(40, 840); ctx.lineTo(110, 840); ctx.lineTo(98, 800); ctx.lineTo(52, 800); ctx.fill();
  ctx.fillStyle = "#2a2a40"; ctx.fillRect(72, 840, 6, FEET - 840);
  // Sofa hinten
  ctx.fillStyle = "#2c2c4c"; rr(360, 960, 360, 240, 30); ctx.fill();
}
function meter(t) {
  const v = awkAt(t);
  const col = v < 60 ? "#f4d35e" : v < 88 ? "#f4a35e" : "#ff6a7a";
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 22px InterBlk"; ctx.letterSpacing = "3px"; ctx.fillStyle = "#e8e4f2"; ctx.fillText("PEINLICHKEIT", 540, METER_Y - 26);
  ctx.fillStyle = "rgba(255,255,255,0.1)"; rr(340, METER_Y - 12, 400, 24, 12); ctx.fill();
  ctx.fillStyle = col; rr(340, METER_Y - 12, Math.max(24, 400 * v / 100), 24, 12); ctx.fill();
  ctx.font = "900 34px InterBlk"; ctx.letterSpacing = "0px"; ctx.fillStyle = col; ctx.fillText(`${Math.round(v)} %`, 540 + (v > 99 ? Math.sin(t * 40) * 3 : 0), METER_Y + 52);
  ctx.restore();
}
function cake(t) {
  const x = 540, y = TABLE - 10;
  ctx.fillStyle = "#f2a6b8"; rr(x - 120, y - 70, 240, 70, 12); ctx.fill();
  ctx.fillStyle = "#f8c8d4"; rr(x - 95, y - 130, 190, 64, 12); ctx.fill();
  ctx.fillStyle = "#ffffff"; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(x - 105 + k * 30, y - 70, 12, 0, Math.PI); ctx.fill(); }
  for (let k = 0; k < 5; k++) {
    const cx = x - 60 + k * 30;
    ctx.fillStyle = ["#7fc8ff", "#ffd23f", "#ff8ab0", "#7fe08a", "#c8a0ff"][k]; rr(cx - 5, y - 175, 10, 46, 3); ctx.fill();
    const lit = t < BLOW || t > AGAIN + 0.1;
    if (lit) { const f = 1 + 0.15 * Math.sin(t * 20 + k); ctx.fillStyle = "#ffcc4a"; ctx.beginPath(); ctx.ellipse(cx, y - 190, 7 * f, 13 * f, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff4c8"; ctx.beginPath(); ctx.ellipse(cx, y - 186, 3, 6, 0, 0, 7); ctx.fill(); }
    else if (t < BLOW + 1.5) { ctx.strokeStyle = `rgba(200,200,220,${1 - (t - BLOW) / 1.5})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, y - 180); ctx.quadraticCurveTo(cx + 10, y - 210, cx - 4, y - 240 - (t - BLOW) * 30); ctx.stroke(); }
  }
}
function partyHat(x, y, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x + 30, y); ctx.lineTo(x + 4, y - 80); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x + 4, y - 82, 8, 0, 7); ctx.fill(); }

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  room(t); meter(t);
  const sing = singing(t);
  const sway = Math.sin(t * Math.PI * 105 / 60 / 1.5);
  const singer = i => NB.blob(X[i], FEET, { s: S, t, face: sing ? (Math.sin(t * 7 + i) > 0 ? "awe" : "happy") : t > BLOW && t < AGAIN ? "happy" : "smile", lean: sing ? sway * 6 * (i ? -1 : 1) : 0,
    aR: i === 2 && t > NOTYET[0] && t < NOTYET[1] ? 150 : i === 2 && t > AGAIN && t < AGAIN + 1.5 ? 165 : 30, aL: 30 });
  const L = singer(0), R = singer(2);
  // Geburtstagskind hinter dem Tisch
  const lookSide = t > LOOK[0] && t < LOOK[1] ? Math.sin(t * 3) : t > 5.2 && t < 11 ? Math.sin(t * 1.3) * 0.5 : 0;
  const lean = t > 11.2 && t < NOTYET[0] + 0.3 ? 12 : t > BLOW - 0.3 && t < BLOW + 0.4 ? 14 : 0;
  const M = NB.blob(X[1], FEET - 205, { s: S, t, face: stateAt(FACE_MID, t), side: lookSide, lean, aR: t > 5.5 && t < 11 ? 40 + Math.abs(Math.sin(t * 5.5)) * 30 : 10, aL: t > 5.5 && t < 11 ? 40 + Math.abs(Math.sin(t * 5.5)) * 30 : 10, sweat: t > 8 && t < BLOW, shiver: t > 12.5 && t < BLOW });
  partyHat(M.headX, M.headY - 46, "#ff6aa8");
  partyHat(L.headX, L.headY - 46, "#7fc8ff"); partyHat(R.headX, R.headY - 46, "#ffd23f");
  // Tisch + Torte
  ctx.fillStyle = "#4a3a5a"; rr(300, TABLE, 480, 30, 8); ctx.fill(); ctx.fillStyle = "#3a2c48"; ctx.fillRect(330, TABLE + 30, 18, FEET + 20 - TABLE - 30); ctx.fillRect(732, TABLE + 30, 18, FEET + 20 - TABLE - 30);
  cake(t);
  ctx.fillStyle = "#0e0e1e"; ctx.fillRect(0, FEET + 20, W, H);
  // Noten beim Singen
  if (sing) for (const [f, sd] of [[L, -1], [R, 1]]) for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k / 2 + (sd > 0 ? 0.3 : 0)) % 1; NB.note(f.headX + sd * (50 + u * 60), f.headY - 30 - u * 120, Math.sin(u * Math.PI) * 0.9, "#f6e7b8", 1); }
  // Pustewind
  if (t > BLOW - 0.2 && t < BLOW + 0.4) { ctx.strokeStyle = "rgba(220,230,255,0.7)"; ctx.lineWidth = 4; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(540 - 40 + k * 40, M.headY + 50); ctx.lineTo(540 - 50 + k * 50, TABLE - 230); ctx.stroke(); } }
  // Titel
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 50px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("WENN SIE DIR", 540, TITLE_Y); ctx.fillText("„HAPPY BIRTHDAY“ SINGEN", 540, TITLE_Y + 58); ctx.restore();
  const figs = [L, M, R];
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 140, f.headX, f.headY - 100, p, 25);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, sing: [[0.3, END1], [AGAIN + 0.2, 20]], speech: SPEECH.map(s => s[0]), blow: BLOW, notyet: NOTYET[0], again: AGAIN };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
