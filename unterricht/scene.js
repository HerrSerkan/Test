// "Gleiche langweilige Stunde. 3 verschiedene Gehirne" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s.
// Die meisten / kann absichtlich unscharf sehen / kann die Augen zittern lassen (willkürlicher Nystagmus).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
const off = document.createElement("canvas"); off.width = W; off.height = H;
const octx = off.getContext("2d");

const TITLE_Y = 430, FEET = 1330, DESK = 1215, LABEL_Y = 1400;
const X = [215, 520, 815], S = 0.8;
const BLUR = [1.5, 3.0], FOCUS = 3.0, SHAKE = [4.4, 5.4], ATT = 6.5, CROSS = [8.0, 9.6], BIG = 10.5;
const SPEECH = [
  [0.1, 1.2, 0, ["so langweilig."]],
  [1.0, 1.6, 1, ["pass auf."]],
  [1.9, 3.0, 1, ["ahh, verschwommen 😌"]],
  [3.9, 4.6, 2, ["ich kann DAS."]],
  [5.0, 5.6, 0, ["WAS?!"]],
  [5.6, 6.4, 1, ["…wie??"]],
  [7.4, 8.0, 0, ["…ich versuch's mal."]],
  [9.6, 10.4, 0, ["…ich kann's nicht 😩"]],
];
const FACE = [
  [[0, "tired"], [1.5, "neutral"], [5.0, "shock"], [5.6, "curious"], [ATT, "shock"], [7.2, "neutral"], [CROSS[0], "zone"], [9.6, "tired"], [BIG, "neutral"]],
  [[0, "neutral"], [1.0, "smug"], [1.9, "bliss"], [FOCUS, "neutral"], [5.6, "curious"], [ATT, "shock"], [7.2, "neutral"], [BIG, "shock"]],
  [[0, "neutral"], [3.9, "smug"], [SHAKE[0], "neutral"], [5.6, "smug"], [ATT, "shock"], [7.2, "neutral"], [BIG, "curious"]],
];

function scene(c, t) {
  NB.ctx = c;
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1a2436"); g.addColorStop(0.55, "#253552"); g.addColorStop(1, "#141c2c");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Vorhang-Streifen an der Wand
  c.fillStyle = "rgba(255,255,255,0.03)"; for (let x = 0; x < W; x += 54) c.fillRect(x, 520, 24, DESK - 520);
  // Tafel
  c.fillStyle = "#a8743c"; rr(140, 555, 790, 350, 14); c.fill();
  c.fillStyle = "#2f5a44"; rr(158, 573, 754, 314, 8); c.fill();
  c.fillStyle = "#f2f2ea"; c.font = "700 54px InterSB"; c.textAlign = "left"; c.textBaseline = "alphabetic";
  c.fillText("2x + 4 = 10", 200, 650); c.fillText("x = ?", 200, 722);
  c.font = "600 30px InterSB"; c.fillStyle = "rgba(242,242,234,0.8)"; c.fillText("(Seite 47)", 620, 770);
  c.strokeStyle = "#f4d35e"; c.lineWidth = 5; c.beginPath();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; c.lineTo(690 + Math.cos(a) * 36, 640 + Math.sin(a) * 36); } c.closePath(); c.stroke();
  c.beginPath(); c.arc(820, 645, 30, 0, 7); c.stroke(); c.beginPath(); c.arc(820, 645, 12, 0, 7); c.stroke();
  c.strokeStyle = "rgba(242,242,234,0.7)"; c.lineWidth = 4; c.beginPath(); c.moveTo(200, 830); c.bezierCurveTo(300, 800, 380, 860, 520, 820); c.stroke();
  c.fillStyle = "#e8e8e0"; rr(260, 880, 40, 12, 3); c.fill(); c.fillStyle = "#ff8a8a"; rr(310, 880, 40, 12, 3); c.fill(); c.fillStyle = "#8ac8ff"; rr(360, 880, 40, 12, 3); c.fill();
  // Uhr
  c.fillStyle = "#e9e4d8"; c.beginPath(); c.arc(880, 520, 30, 0, 7); c.fill();
  c.strokeStyle = "#2a2a2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(880, 520); c.lineTo(880 + Math.cos(t * 0.8) * 20, 520 + Math.sin(t * 0.8) * 20); c.moveTo(880, 520); c.lineTo(872, 506); c.stroke();
  // "PASS AUF!"
  const ap = ramp(t, ATT, ATT + 0.15) * (1 - ramp(t, 7.6, 7.9));
  if (ap > 0) {
    c.save(); c.translate(540, 760); c.rotate(-0.04); const k = back(ramp(t, ATT, ATT + 0.25)); c.scale(k, k); c.globalAlpha = ap;
    c.font = "900 80px InterBlk"; c.textAlign = "center"; c.lineWidth = 12; c.strokeStyle = "#ffffff"; c.lineJoin = "round"; c.strokeText("PASS AUF!", 0, 0);
    c.fillStyle = "#ff4d6d"; c.fillText("PASS AUF!", 0, 0); c.restore();
  }
  // Figuren hinter dem Tisch
  const jolt = ramp(t, ATT, ATT + 0.12) * (1 - ramp(t, 7.0, 7.4));
  const figs = X.map((x, i) => {
    const shake = i === 2 && t > SHAKE[0] && t < SHAKE[1];
    const side = shake ? Math.sin(t * 70) : i === 0 && t > 5.6 && t < ATT ? Math.sin(t * 3) : 0;
    const arms = jolt > 0.3 ? [165, 165] : i === 1 && t > BIG ? [120, 120] : [10, 10];
    return NB.blob(x, FEET - jolt * 40, { s: S * (1 + 0.28 * jolt), t, face: stateAt(FACE[i], t), side, aR: arms[0], aL: arms[1], armLenR: jolt > 0.3 ? 82 : 105, armLenL: jolt > 0.3 ? 82 : 105, shiver: jolt > 0.3 });
  });
  // Tisch
  c.fillStyle = "#7a4e2c"; c.fillRect(0, DESK, W, 26); c.fillStyle = "#5c3a20"; c.fillRect(0, DESK + 26, W, FEET + 120 - DESK);
  c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(0, DESK, W, 5);
  c.fillStyle = "#0f1420"; c.fillRect(0, FEET + 120, W, H);
  return figs;
}

function label(i, top, sub, col) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 26px InterBlk"; ctx.fillStyle = col; ctx.fillText(top, X[i], LABEL_Y);
  ctx.font = "600 22px InterSB"; ctx.fillStyle = "rgba(235,230,245,0.75)"; ctx.fillText(sub, X[i], LABEL_Y + 34);
  ctx.restore();
}
function sfxText(txt, x, y, a, b, t, col) {
  const p = ramp(t, a, a + 0.15) * (1 - ramp(t, b - 0.2, b));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); const k = back(ramp(t, a, a + 0.25)); ctx.scale(k, k); ctx.globalAlpha = p;
  ctx.font = "900 60px InterBlk"; ctx.textAlign = "center"; ctx.lineWidth = 10; ctx.lineJoin = "round"; ctx.strokeStyle = "#ffffff"; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
}

window.renderFrame = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = "none"; ctx.globalAlpha = 1;
  const figs = scene(octx, t);
  NB.ctx = ctx;
  const blur = ramp(t, BLUR[0], BLUR[0] + 0.3) * (1 - ramp(t, FOCUS - 0.05, FOCUS + 0.25));
  const cross = ramp(t, CROSS[0], CROSS[0] + 0.4) * (1 - ramp(t, CROSS[1] - 0.3, CROSS[1]));
  if (cross > 0) {
    ctx.drawImage(off, 0, 0);
    ctx.globalAlpha = 0.5; ctx.drawImage(off, 34 * cross + Math.sin(t * 3) * 6 * cross, 0); ctx.globalAlpha = 1;
  } else {
    if (blur > 0) ctx.filter = `blur(${(blur * 14).toFixed(1)}px)`;
    ctx.drawImage(off, 0, 0); ctx.filter = "none";
  }
  // Titel (scharf, über allem)
  ctx.save(); ctx.textAlign = "center";
  ctx.font = "900 54px InterBlk"; ctx.letterSpacing = "0px"; ctx.fillStyle = "#ffffff"; ctx.fillText("GLEICHE LANGWEILIGE STUNDE.", 540, TITLE_Y);
  ctx.font = "600 32px InterSB"; ctx.letterSpacing = "0px"; ctx.fillStyle = "rgba(230,235,245,0.8)"; ctx.fillText("3 verschiedene Gehirne:", 540, TITLE_Y + 50);
  ctx.restore();
  sfxText("*unscharf*", 540, 760, BLUR[0] + 0.1, BLUR[0] + 1.3, t, "#7fc8ff");
  sfxText("*fokus*", 540, 760, FOCUS, FOCUS + 1.0, t, "#7fc8ff");
  sfxText("*schiel*", 540, 770, CROSS[0] + 0.3, CROSS[0] + 1.3, t, "#f4b740");
  label(0, "DIE MEISTEN", "(normal)", "#e8e4f2");
  label(1, "UNSCHARF", "(auf Kommando)", "#7fc8ff");
  label(2, "AUGENZITTERN", "(willkürlicher Nystagmus)", "#f4b740");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 90, f.headX, f.headY - 46, p, 26);
  }
  const bp = ramp(t, BIG, BIG + 0.3);
  if (bp > 0) NB.bubble(["MOMENT… IHR KÖNNT", "DAS NICHT??"], 470, 840, figs[1].headX, figs[1].headY - 60, bp, 42);
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), blur: BLUR, focus: FOCUS, shake: SHAKE, att: ATT, cross: CROSS, big: BIG };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
