// "Gleicher Hund. 3 verschiedene Gehirne" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, rr, keys } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 450, FEET = 1330, LABEL_Y = 1400, DOG_Y = FEET + 36;
const X = [205, 520, 820], S = 0.8;
const WOOF1 = 0.5, ZOOM = [3.0, 5.3], SNIFF = [5.4, 8.4], WOOF2 = 10.3, CLIMB = 10.4;
const SPEECH = [
  [1.0, 2.6, 0, ["oh, ein hund."]],
  [1.5, 3.0, 1, ["WELPE!!! 😍"]],
  [2.4, 3.6, 2, ["NÖ."]],
  [3.6, 4.6, 1, ["bester tag", "ever 😊"]],
  [4.4, 5.4, 2, ["warum RENNT er?!"]],
  [5.9, 7.0, 2, ["er GUCKT", "mich an 😨"]],
  [7.0, 8.4, 0, ["er mag dich."]],
  [8.8, 10.2, 2, ["…irgendwie", "süß?"]],
  [10.6, 11.6, 2, ["NÖ NÖ NÖ"]],
  [11.4, 12.6, 1, ["NOCHMAL! 😍"]],
  [12.6, 14.0, 0, ["…er hat nur", "hallo gesagt."]],
];
const FACE = [
  [[0, "neutral"], [1.0, "curious"], [3.0, "shock"], [5.4, "neutral"], [7.0, "smile"], [10.3, "shock"], [12.6, "tired"]],
  [[0, "smile"], [0.5, "awe"], [1.5, "happy"], [3.0, "love"], [5.4, "happy"], [10.3, "awe"], [11.4, "happy"]],
  [[0, "neutral"], [0.5, "shock"], [2.4, "worried"], [4.4, "shock"], [5.4, "worried"], [8.6, "curious"], [10.3, "shock"]],
];
// Hund: [t, x, Richtung]
const DOG = [[0.4, 540, -1], [1.1, 380, -1], [3.0, 380, -1], [3.5, 150, -1], [3.9, 680, 1], [4.4, 160, -1], [4.9, 700, 1], [5.4, 690, 1]];

function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, FEET);
  g.addColorStop(0, "#152a3c"); g.addColorStop(0.5, "#1f3d52"); g.addColorStop(1, "#28485e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, FEET);
  ctx.fillStyle = "rgba(255,255,255,0.03)"; for (let x = 0; x < W; x += 60) ctx.fillRect(x, 520, 3, FEET - 520);
  // Fenster
  ctx.fillStyle = "#c8a46a"; rr(90, 620, 150, 180, 8); ctx.fill();
  ctx.fillStyle = "#1a1d48"; rr(102, 632, 126, 156, 4); ctx.fill();
  ctx.fillStyle = "#c8a46a"; ctx.fillRect(162, 632, 6, 156); ctx.fillRect(102, 706, 126, 6);
  ctx.fillStyle = "#f2eee0"; ctx.beginPath(); ctx.arc(205, 655, 9, 0, 7); ctx.fill();
  // Tür mit Licht
  const op = ramp(t, 0.05, 0.4);
  ctx.fillStyle = "#c8a46a"; rr(440, 640, 200, FEET - 640, 6); ctx.fill();
  ctx.fillStyle = "#ffe7a6"; ctx.fillRect(452, 652, 176, FEET - 652);
  if (op > 0) {
    const lg = ctx.createLinearGradient(452, 0, 452 + 520, 0); lg.addColorStop(0, `rgba(255,231,166,${0.35 * op})`); lg.addColorStop(1, "rgba(255,231,166,0)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(628, 652); ctx.lineTo(1000, FEET + 120); ctx.lineTo(452, FEET + 120); ctx.lineTo(452, FEET); ctx.closePath(); ctx.fill();
  }
  // Türblatt (dreht auf)
  ctx.fillStyle = "#8a5a36"; ctx.fillRect(452, 652, 176 * (1 - op * 0.85), FEET - 652);
  // Kommode rechts
  ctx.fillStyle = "#6a3e26"; rr(X[2] - 110, FEET - 190, 220, 190, 8); ctx.fill();
  ctx.fillStyle = "#7d4a2e"; for (let i = 0; i < 3; i++) { rr(X[2] - 98, FEET - 178 + i * 60, 196, 50, 5); ctx.fill(); }
  ctx.fillStyle = "#e9c46a"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(X[2], FEET - 153 + i * 60, 6, 0, 7); ctx.fill(); }
  // Boden (Teppich)
  ctx.fillStyle = "#3a1e2c"; ctx.fillRect(0, FEET - 20, W, H - FEET + 20);
  ctx.fillStyle = "#5a2a3c"; ctx.beginPath(); ctx.ellipse(540, FEET + 60, 520, 90, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#24121c"; ctx.fillRect(0, FEET + 170, W, H);
}

function dog(x, y, dir, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, Math.abs(dir));
  const run = o.run ? 1 : 0, ph = t * 18;
  const hop = run ? Math.abs(Math.sin(ph)) * 10 : o.jump || 0;
  ctx.translate(0, -hop);
  // Schatten
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(0, hop + 4, 95, 12, 0, 0, 7); ctx.fill();
  const body = "#e9a93b", dark = "#c8862a";
  // Schwanz
  const wag = Math.sin(t * (o.sit ? 16 : 22)) * 0.5;
  ctx.strokeStyle = body; ctx.lineWidth = 16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-70, -70); ctx.quadraticCurveTo(-110, -100 + wag * 30, -100 + wag * 20, -130 + wag * 10); ctx.stroke();
  // Beine
  ctx.strokeStyle = dark; ctx.lineWidth = 18;
  const legs = o.sit ? [[-50, 0], [-30, 0], [40, 0], [58, 0]] : [[-55, Math.sin(ph) * 20 * run], [-35, -Math.sin(ph) * 20 * run], [40, -Math.sin(ph) * 20 * run], [60, Math.sin(ph) * 20 * run]];
  for (const [lx, sw] of legs) { ctx.beginPath(); ctx.moveTo(lx, -40); ctx.lineTo(lx + sw, -4); ctx.stroke(); }
  // Körper
  ctx.fillStyle = body;
  if (o.sit) { ctx.beginPath(); ctx.ellipse(-10, -60, 68, 52, -0.35, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(0, -62, 85, 40, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#f6d28a"; ctx.beginPath(); ctx.ellipse(o.sit ? 20 : 30, -48, 36, 20, 0, 0, 7); ctx.fill();
  // Kopf
  const hx = o.sit ? 50 : 82, hy = (o.sit ? -120 : -100) + (o.sniff ? 26 + Math.sin(t * 20) * 3 : 0) + (o.look ? -10 : 0);
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(hx, hy, 40, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(hx + 34, hy + 12, 28, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a2214"; ctx.beginPath(); ctx.ellipse(hx + 60, hy + 6, 9, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#2a1a14"; ctx.beginPath(); ctx.arc(hx + 14, hy - 8, 6, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(hx + 16, hy - 10, 2, 0, 7); ctx.fill();
  // Zunge
  if (!o.sniff) { ctx.fillStyle = "#ff6f86"; rr(hx + 30, hy + 24, 14, 22 + Math.sin(t * 10) * 3, 6); ctx.fill(); }
  // Ohr
  ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(hx - 14, hy + 4 + Math.sin(t * 9) * 3 * run, 16, 34, 0.35, 0, 7); ctx.fill();
  ctx.restore();
}

function title() {
  ctx.save(); ctx.textAlign = "center";
  ctx.font = "900 70px InterBlk"; ctx.letterSpacing = "2px"; ctx.fillStyle = "#ffffff"; ctx.fillText("GLEICHER HUND.", 540, TITLE_Y);
  ctx.font = "600 32px InterSB"; ctx.letterSpacing = "0px"; ctx.fillStyle = "rgba(230,235,245,0.8)"; ctx.fillText("3 verschiedene Gehirne:", 540, TITLE_Y + 50);
  ctx.restore();
}
function label(i, top, sub, col) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 26px InterBlk"; ctx.fillStyle = col; ctx.fillText(top, X[i], LABEL_Y);
  ctx.font = "600 23px InterSB"; ctx.fillStyle = "rgba(235,230,245,0.75)"; ctx.fillText(sub, X[i], LABEL_Y + 36);
  ctx.restore();
}
function sfxText(txt, x, y, a, b, t, col = "#f4b740", size = 54) {
  const p = ramp(t, a, a + 0.15) * (1 - ramp(t, b - 0.2, b));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.06); const k = back(ramp(t, a, a + 0.25)); ctx.scale(k, k); ctx.globalAlpha = p;
  ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center"; ctx.lineWidth = 10; ctx.lineJoin = "round";
  ctx.strokeStyle = "#ffffff"; ctx.strokeText(txt, 0, 0); ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(t); title();
  const climb = NB.easeOut(ramp(t, CLIMB, CLIMB + 0.35));
  const rY = FEET - 190 * climb - Math.sin(climb * Math.PI) * 60;
  const zoomies = t > ZOOM[0] && t < ZOOM[1];
  const figs = [
    NB.blob(X[0], FEET, { s: S, t, face: stateAt(FACE[0], t), aR: t > 7 && t < 8.4 ? 60 : 10, aL: 10, side: zoomies ? Math.sin(t * 6) : 0 }),
    NB.blob(X[1], FEET, { s: S, t, face: stateAt(FACE[1], t), aR: (t > 0.5 && t < 3) || t > 10.3 ? 165 : zoomies ? 140 : 10, aL: (t > 0.5 && t < 3) || t > 10.3 ? 165 : zoomies ? 140 : 10, side: zoomies ? Math.sin(t * 6) : 0 }),
    NB.blob(X[2], rY, { s: S, t, face: stateAt(FACE[2], t), aR: t > 10.3 ? 166 : (t > 0.5 && t < 2.4) || (t > 4.4 && t < 7) ? 166 : 10, aL: t > 10.3 || (t > 0.5 && t < 2.4) || (t > 4.4 && t < 7) ? 166 : 10, armLenL: 82, armLenR: 82, shiver: (t > 5.4 && t < 8.6) || t > 10.3, sweat: t > 4.4 }),
  ];
  // Hund
  let dx, dir, o = {};
  if (t < 0.4) { dx = -400; dir = -1; }
  else if (t < SNIFF[0]) {
    const k = keys(DOG.map(d => [d[0], d[1]]), t); dx = k[0];
    dir = stateAt(DOG.map(d => [d[0], d[2]]), t);
    o.run = (t < 1.1) || zoomies; o.sit = !o.run;
  } else if (t < SNIFF[1]) { dx = 690 + Math.sin(t * 3) * 10; dir = 1; o.sniff = true; }
  else { dx = 690; dir = 1; o.sit = true; o.look = t > CLIMB; o.jump = Math.max(0, Math.sin(ramp(t, WOOF2, WOOF2 + 0.3) * Math.PI)) * 30; }
  // Erscheint aus der Tür: vor 1,1 s noch klein (weiter hinten)
  const sc = t < 1.1 ? lerp(0.55, 0.9, ramp(t, 0.4, 1.1)) : 0.9;
  if (t >= 0.4) dog(dx, lerp(FEET - 10, DOG_Y, ramp(t, 0.4, 1.1)), dir * sc, t, o);
  if (zoomies) for (let k = 0; k < 3; k++) { ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 4; const sx = dx - dir * (110 + k * 30); ctx.beginPath(); ctx.moveTo(sx, DOG_Y - 40 - k * 16); ctx.lineTo(sx - dir * 50, DOG_Y - 40 - k * 16); ctx.stroke(); }
  // Lautmalerei
  sfxText("*WUFF!*", 380, 780, WOOF1, WOOF1 + 1.0, t);
  sfxText("*ZOOMIES*", 470, 800, ZOOM[0], ZOOM[0] + 1.2, t, "#6fb8ff");
  sfxText("*SCHNÜFFEL SCHNÜFFEL*", 520, 820, SNIFF[0] + 0.1, SNIFF[0] + 1.4, t, "#f4b740", 46);
  sfxText("*WUFF!*", 560, 800, WOOF2, WOOF2 + 1.0, t);
  label(0, "DIE MEISTEN", "(normal)", "#e8e4f2");
  label(1, "LIEBT HUNDE", "(Hundemensch)", "#f4b740");
  label(2, "ANGST", "(Kynophobie)", "#ff6b8a");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 92, f.headX, f.headY - 48, p, 26);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), woof: [WOOF1, WOOF2], zoom: ZOOM, sniff: SNIFF, climb: CLIMB };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
