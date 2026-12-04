// "Wenn du die Nadel siehst 💉" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 12 s.
// Die meisten (schauen weg) / schaut gern zu / Angst vor Nadeln (Trypanophobie).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 420, PILL_Y = 520, FEET = 1330, LABEL_Y = 1400;
const X = [215, 520, 815], S = 0.8;
const TAP = 2.5, YOINK = 4.4, FAINT = 5.0, POKE = 5.9, DONE = 6.0, LOOP = 11.4;
const SPEECH = [
  [0.5, 1.6, 0, ["sag einfach,", "wann 😅"]],
  [1.4, 2.5, 2, ["NEIN NEIN NEIN 😱"]],
  [3.0, 4.2, 1, ["ooh, darf ich", "zuschauen? 🤩"]],
  [6.3, 7.6, 0, ["DU HAST „BEI DREI“", "GESAGT 😭"]],
  [8.0, 9.6, 1, ["kann ich", "nochmal? 😁"]],
  [10.0, 11.3, 2, ["…ist es vorbei? 😳"]],
];
const FACE = [
  [[0, "worried"], [0.5, "squint"], [POKE, "shock"], [7.6, "tired"], [LOOP, "worried"]],
  [[0, "happy"], [3.0, "awe"], [DONE, "happy"], [8.0, "love"], [LOOP, "happy"]],
  [[0, "shock"], [1.4, "worried"], [YOINK, "shock"], [FAINT, "zone"], [10.0, "worried"], [LOOP, "shock"]],
];
let T = 0;
// Abstand Nadel – Arm in cm
function dist(t) { if (t >= LOOP) return 25; if (t >= DONE) return 0; return Math.max(1, Math.round(lerp(25, 1, clamp(t / 5.8) ** 1.3))); }

function bg() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#123a36"); g.addColorStop(0.55, "#1c4a44"); g.addColorStop(1, "#0c2420");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(540, 1000, 50, 540, 1000, 700); rg.addColorStop(0, "rgba(120,220,200,0.18)"); rg.addColorStop(1, "rgba(120,220,200,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // Erste-Hilfe-Schild an der Wand
  ctx.fillStyle = "rgba(255,255,255,0.12)"; rr(70, 640, 70, 70, 10); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.4)"; ctx.fillRect(97, 652, 16, 46); ctx.fillRect(82, 667, 46, 16);
  ctx.fillStyle = "#0a1e1a"; ctx.fillRect(0, FEET - 6, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(0, FEET - 6, W, 5);
}
function syringe(x, tipY, squirt) {
  const top = tipY - 46 - 170;
  ctx.save();
  ctx.strokeStyle = "#c8ccd4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, tipY - 46); ctx.lineTo(x, tipY); ctx.stroke();
  ctx.fillStyle = "#f2f4f8"; rr(x - 15, top, 30, 170, 6); ctx.fill();
  ctx.fillStyle = "#5ab0ff"; rr(x - 11, top + 60, 22, 106, 4); ctx.fill();
  ctx.strokeStyle = "rgba(40,60,90,0.4)"; ctx.lineWidth = 2; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x - 15, top + 30 + k * 26); ctx.lineTo(x - 5, top + 30 + k * 26); ctx.stroke(); }
  ctx.fillStyle = "#c8ccd4"; ctx.fillRect(x - 4, top - 120, 8, 120); rr(x - 22, top - 128, 44, 12, 4); ctx.fill();
  // Handschuh
  ctx.fillStyle = "#3a86ff"; ctx.beginPath(); ctx.ellipse(x + 2, top + 40, 30, 36, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#2a6ae0"; rr(x - 26, top - 30, 52, 50, 16); ctx.fill();
  if (squirt > 0) { ctx.fillStyle = `rgba(140,200,255,${squirt})`; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + (k - 2) * 6, tipY + 10 + k * 8, 3, 0, 7); ctx.fill(); } }
  ctx.restore();
}
function pill(t) {
  const d = dist(t), done = d === 0;
  const txt = done ? "✅ FERTIG" : `💉 ${d} cm`;
  ctx.save(); ctx.font = "900 30px InterBlk"; const w = ctx.measureText(txt).width + 40;
  ctx.fillStyle = "rgba(8,20,18,0.9)"; rr(540 - w / 2, PILL_Y - 26, w, 52, 26); ctx.fill();
  ctx.strokeStyle = done ? "#4cd964" : d < 6 ? "#ff4d5e" : "#ffffff"; ctx.lineWidth = 3; rr(540 - w / 2, PILL_Y - 26, w, 52, 26); ctx.stroke();
  ctx.fillStyle = done ? "#4cd964" : d < 6 ? "#ff6a7a" : "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 540, PILL_Y + 2);
  ctx.restore();
}
function sfxText(txt, x, y, a, b, t, col, size = 50) {
  const p = ramp(t, a, a + 0.12) * (1 - ramp(t, b - 0.2, b));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); const k = back(ramp(t, a, a + 0.25)); ctx.scale(k, k); ctx.globalAlpha = p;
  ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center"; ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.strokeStyle = "#ffffff"; ctx.strokeText(txt, 0, 0);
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
  bg();
  const fainted = t > FAINT && t < 10.0, f2 = ramp(t, FAINT, FAINT + 0.3) * (1 - ramp(t, 10.0, 10.4));
  const figs = [
    NB.blob(X[0], FEET, { s: S, t, face: stateAt(FACE[0], t), aR: 70, aL: t > POKE && t < 7.6 ? 165 : 10, armLenL: 82, side: t > 0.5 && t < POKE ? -0.9 : 0, shiver: t > 0.5 && t < POKE }),
    NB.blob(X[1], FEET, { s: S, t, face: stateAt(FACE[1], t), aR: 70, aL: t > 8 && t < 9.6 ? 160 : 10, lean: t > 3 && t < DONE ? 8 : 0, side: t > 3 && t < DONE ? 0.8 : 0 }),
    NB.blob(X[2] - f2 * 150, FEET - f2 * 58, { s: S, t, face: stateAt(FACE[2], t), lean: f2 * 85, aR: fainted ? 170 : t > YOINK ? -40 : 70, aL: fainted ? 10 : t < 2.5 ? 165 : 10, armLenL: 82, shiver: !fainted && t < FAINT, sweat: t < FAINT + 0.5 }),
  ];
  // Spritzen (von oben, Spitze nähert sich dem rechten Arm jeder Figur)
  const d = dist(t);
  X.forEach((x, i) => {
    const arm = figs[i].handR ? [figs[i].handR[0] - 40, figs[i].handR[1] - 40] : [x + 90, FEET - 260];
    let tip = arm[1] - 20 - d * 14;
    if (i === 2 && t > YOINK) tip = Math.min(tip, FEET - 380);                         // Arm weggezogen
    if (i === 0 && t > POKE && t < LOOP) tip = arm[1] - 20 + 10 * (1 - ramp(t, POKE, POKE + 0.3));
    const al = t < LOOP ? 1 - ramp(t, DONE + 0.5, DONE + 1.1) : ramp(t, LOOP, LOOP + 0.2);
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al;
    syringe(i === 2 && t > YOINK && t < LOOP ? x + 90 : arm[0] + 10, tip, t < 0.6 || t > LOOP ? 1 - ramp(t % LOOP, 0.3, 0.6) : 0);
    ctx.restore();
  });
  // Pflaster nach dem Pieks
  if (t > DONE + 0.3 && t < LOOP) X.forEach((x, i) => { if (i === 2) return; const h = figs[i].handR; if (!h) return; ctx.save(); ctx.translate(h[0] - 40, h[1] - 30); ctx.rotate(0.5); ctx.fillStyle = "#e8b88a"; rr(-16, -7, 32, 14, 4); ctx.fill(); ctx.restore(); });
  // Lolli bei "kann ich nochmal"
  if (t > 8 && t < LOOP) { const h = figs[1].handL; if (h) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + 4, h[1] - 50); ctx.stroke(); ctx.fillStyle = "#ff6aa8"; ctx.beginPath(); ctx.arc(h[0] + 4, h[1] - 64, 16, 0, 7); ctx.fill(); } }
  // Sterne über der Ohnmacht
  if (fainted) for (let k = 0; k < 3; k++) { const a = t * 3 + k * 2.1; ctx.fillStyle = "#ffd23f"; ctx.font = "900 30px InterBlk"; ctx.textAlign = "center"; ctx.fillText("★", X[2] + 70 + Math.cos(a) * 50, FEET - 110 + Math.sin(a) * 14); }
  pill(t);
  // Titel
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 58px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("WENN DU DIE NADEL SIEHST 💉", 540, TITLE_Y); ctx.restore();
  sfxText("*spritz*", 300, 700, 0.0, 0.9, t, "#5ab0ff", 44);
  sfxText("*tipp tipp*", 420, 720, TAP, TAP + 1.0, t, "#5ab0ff", 44);
  sfxText("*ZACK*", X[2], 760, YOINK, YOINK + 0.9, t, "#f4b740", 46);
  sfxText("3…", 540, 820, FAINT, POKE, t, "#ffffff", 80);
  sfxText("*kippt um*", X[2] - 20, 1080, FAINT + 0.1, FAINT + 1.4, t, "#f4b740", 36);
  sfxText("*PIEKS*", X[0] + 30, 800, POKE, POKE + 1.0, t, "#ff4d6d", 56);
  sfxText("*spritz*", 300, 700, LOOP, 12.0, t, "#5ab0ff", 44);
  label(0, "DIE MEISTEN", "(schauen weg)", "#e8e4f2");
  label(1, "SCHAUT ZU", "(findet's spannend)", "#7fc8ff");
  label(2, "NADEL-ANGST", "(Trypanophobie)", "#ff6b8a");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], Math.max(980, f.headY - 88), f.headX, f.headY - 46, p, 24);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), tap: TAP, yoink: YOINK, faint: FAINT, poke: POKE, done: DONE, loop: LOOP };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
