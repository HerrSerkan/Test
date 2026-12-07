// "Sie kannte die Schritte." – deutsche Version (Idee: @sovrionvisuals), ohne Sprecher, 15,5 s. Einstellungen über Keyframes.
// Früher: Schritte vor der Tür, Geschrei – sie macht das Licht aus und versteckt sich. Heute klopft jemand mit Kakao. Sie versteckt sich trotzdem.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 15.5;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const SHOTS = [[0, "past"], [3.7, "faceA"], [5.9, "now"], [10.3, "knock"], [12.7, "hide"]];
const SHOUT = [[0.1, 1.8, "WER HAT DAS HIER", "LIEGEN LASSEN?!"], [2.8, 3.6, "RÄUM DAS", "AUF!"]];
const LAMP_OFF = 2.7, LIE = 2.9, FEET_ON = [6.6, 8.6], LAMP2 = 7.2, LIE2 = 7.6, OPEN = 8.8;
const TXT = [["SIE KANNTE DIE SCHRITTE.", 0.2, 3.7, 0], ["JEMAND KLOPFT JETZT.", 11.4, 15.5, 0], ["SIE VERSTECKT SICH TROTZDEM.", 13.4, 15.5, 1]];
const SKIN = "#f2e2cc", INK = "#2a2018";
let T = 0;

function head(x, y, r, o = {}) {
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.fill();
  ctx.fillStyle = o.blue ? "#cfd8f0" : SKIN; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  const lx = o.look || 0, s = r / 50;
  ctx.fillStyle = INK;
  if (o.closed) { ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; for (const d of [-16, 16]) { ctx.beginPath(); ctx.arc(x + d * s + lx, y, 7 * s, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke(); } }
  else for (const d of [-16, 16]) { ctx.beginPath(); ctx.ellipse(x + d * s + lx, y - 2 * s, (o.wide ? 7 : 5) * s, (o.wide ? 9 : 6) * s, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * s; ctx.lineCap = "round";
  if (o.worried) { ctx.beginPath(); ctx.moveTo(x - 26 * s + lx, y - 18 * s); ctx.lineTo(x - 8 * s + lx, y - 24 * s); ctx.moveTo(x + 26 * s + lx, y - 18 * s); ctx.lineTo(x + 8 * s + lx, y - 24 * s); ctx.stroke(); }
  ctx.beginPath(); if (o.smile) ctx.arc(x + lx, y + 12 * s, 9 * s, 0.15 * Math.PI, 0.85 * Math.PI); else if (o.sad) ctx.arc(x + lx, y + 24 * s, 8 * s, 1.15 * Math.PI, 1.85 * Math.PI); else { ctx.moveTo(x - 6 * s + lx, y + 18 * s); ctx.lineTo(x + 6 * s + lx, y + 18 * s); } ctx.stroke();
}
function limb(a, b, w, col) { ctx.lineCap = "round"; ctx.strokeStyle = INK; ctx.lineWidth = w + 7; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }

// Zimmer: warm (früher) oder blau (heute)
function room(blue, lamp, doorGlow, open) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (blue) { g.addColorStop(0, "#0e1428"); g.addColorStop(0.55, "#1c2a4a"); g.addColorStop(1, "#0a0e1c"); } else { g.addColorStop(0, "#1e100a"); g.addColorStop(0.55, "#4a2a1a"); g.addColorStop(1, "#140a06"); }
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
  // Fenster / Regal / Bilder
  if (!blue) { ctx.fillStyle = "#3a2014"; rr(90, 640, 140, 120, 6); ctx.fill(); const sg = ctx.createLinearGradient(0, 650, 0, 750); sg.addColorStop(0, "#ff8a5a"); sg.addColorStop(1, "#4a2a5a"); ctx.fillStyle = sg; ctx.fillRect(100, 650, 120, 100); ctx.fillStyle = "#3a2014"; ctx.fillRect(157, 650, 6, 100);
    for (const [x, y] of [[280, 680], [350, 720], [300, 780]]) { ctx.fillStyle = "#e8dcc4"; rr(x, y, 56, 48, 3); ctx.fill(); ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 28, y + 18, 6, 0, 7); ctx.moveTo(x + 28, y + 24); ctx.lineTo(x + 28, y + 38); ctx.stroke(); } }
  else { ctx.fillStyle = "#24345a"; for (let k = 0; k < 3; k++) { rr(380, 640 + k * 70, 180, 10, 3); ctx.fill(); for (let b = 0; b < 6; b++) { ctx.fillStyle = ["#3a5080", "#4a6090", "#2a4070"][b % 3]; ctx.fillRect(390 + b * 26, 590 + k * 70, 20, 50); } ctx.fillStyle = "#24345a"; }
    ctx.fillStyle = "#d8c8a0"; rr(150, 700, 110, 80, 4); ctx.fill(); }
  // Tür rechts
  const dx = 700, dy = 640, dw = 220, dh = 620;
  ctx.fillStyle = blue ? "#1a2440" : "#3a2014"; rr(dx, dy, dw, dh, 6); ctx.fill();
  if (open > 0) { ctx.fillStyle = "#ffcf7a"; ctx.fillRect(dx + 12, dy + 12, (dw - 24) * open, dh - 12); }
  else { ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 4; ctx.strokeRect(dx + 30, dy + 40, dw - 60, 220); ctx.strokeRect(dx + 30, dy + 300, dw - 60, 260); }
  if (doorGlow > 0) {
    const col = blue ? "255,200,120" : "255,60,40";
    const gg = ctx.createLinearGradient(0, dy + dh - 10, 0, dy + dh + 140); gg.addColorStop(0, `rgba(${col},${0.7 * doorGlow})`); gg.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw + 80, dy + dh + 160); ctx.lineTo(dx - 80, dy + dh + 160); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(${col},${doorGlow})`; ctx.fillRect(dx, dy + dh - 6, dw, 6);
    ctx.fillStyle = `rgba(10,5,5,${doorGlow})`; for (const fx of [dx + 70, dx + 130]) ctx.fillRect(fx, dy + dh - 6, 30, 6);
    for (const fx of [dx + 70, dx + 130]) { ctx.beginPath(); ctx.moveTo(fx, dy + dh); ctx.lineTo(fx + 30, dy + dh); ctx.lineTo(fx + 50, dy + dh + 120); ctx.lineTo(fx - 20, dy + dh + 120); ctx.closePath(); ctx.fillStyle = `rgba(10,5,5,${0.5 * doorGlow})`; ctx.fill(); }
  }
  // Boden
  ctx.fillStyle = blue ? "#0e1424" : "#24140c"; ctx.fillRect(-300, 1260, W + 600, H);
  // Nachttisch + Lampe
  ctx.fillStyle = blue ? "#2a3454" : "#5a3a24"; rr(560, 1110, 110, 150, 8); ctx.fill();
  ctx.fillStyle = lamp ? "#ffd27a" : "#5a5a6a"; ctx.beginPath(); ctx.moveTo(585, 1060); ctx.lineTo(645, 1060); ctx.lineTo(632, 1020); ctx.lineTo(598, 1020); ctx.fill(); ctx.fillStyle = "#3a3a44"; ctx.fillRect(611, 1060, 8, 50);
  if (lamp) { const lg = ctx.createRadialGradient(615, 1060, 10, 615, 1080, 420); lg.addColorStop(0, "rgba(255,210,130,0.45)"); lg.addColorStop(1, "rgba(255,210,130,0)"); ctx.fillStyle = lg; ctx.fillRect(160, 680, 900, 800); }
}
function bed(blue, sitK, t, prop) {
  // Bettgestell + Kissen
  ctx.fillStyle = blue ? "#2a3a64" : "#6a3a24"; rr(100, 1180, 480, 90, 10); ctx.fill(); rr(90, 1040, 26, 230, 8); ctx.fill();
  ctx.fillStyle = blue ? "#cfd8f0" : "#f2e8d8"; rr(120, 1110, 120, 60, 22); ctx.fill();
  // Figur: sitzend (sitK=1) oder liegend (0)
  const hx = lerp(185, 220, sitK), hy = lerp(1110, 1000, sitK);
  if (sitK > 0.5) limb([hx + 10, hy + 50], [hx + 30, hy + 150], 60, blue ? "#cfd8f0" : SKIN);
  head(hx, hy, 48, prop.face);
  if (sitK > 0.5 && prop.arm) limb([hx + 30, hy + 80], prop.arm, 22, blue ? "#cfd8f0" : SKIN);
  // Decke
  ctx.fillStyle = blue ? "#3a5aa8" : "#a84a3a"; ctx.beginPath(); ctx.moveTo(lerp(200, 230, sitK), lerp(1100, 1150, sitK)); ctx.quadraticCurveTo(400, lerp(1080, 1110, sitK), 580, 1140); ctx.lineTo(580, 1200); ctx.lineTo(lerp(170, 220, sitK), 1200); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = blue ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.2)"; ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(260 + k * 50, 1120); ctx.lineTo(260 + k * 50, 1195); ctx.stroke(); }
  return [hx, hy];
}
function friend(x, y, s, knock, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  limb([0, -120], [0, 0], 70, SKIN);
  limb([-20, 0], [-28, 150], 24, SKIN); limb([20, 0], [28, 150], 24, SKIN);
  head(0, -200, 50, { smile: true, look: -6 });
  const kn = knock ? Math.max(0, Math.sin(t * 9)) * 16 : 0;
  limb([-30, -100], [-70, -40 - kn], 20, SKIN); limb([30, -100], [64, -40], 20, SKIN);
  for (const mx of [-74, 68]) { ctx.fillStyle = "#e8b84a"; rr(mx - 16, -60, 32, 38, 6); ctx.fill(); for (let k = 0; k < 2; k++) { const u = (t * 0.6 + k / 2) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - u)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 4 + k * 8, -66); ctx.quadraticCurveTo(mx + 6 + k * 8, -80 - u * 20, mx - 2 + k * 8, -96 - u * 30); ctx.stroke(); } }
  ctx.restore();
}
function shout(t) {
  for (const [a, b, l1, l2] of SHOUT) {
    const p = ramp(t, a, a + 0.15) * (1 - ramp(t, b - 0.2, b));
    if (p <= 0) continue;
    ctx.save(); ctx.translate(810 + Math.sin(t * 40) * 3, 760); ctx.rotate(-0.05); ctx.globalAlpha = p; const k = back(ramp(t, a, a + 0.2)); ctx.scale(k, k);
    ctx.font = "900 34px InterBlk"; ctx.textAlign = "center"; ctx.fillStyle = "#ff4a3a"; ctx.shadowColor = "#ff2a10"; ctx.shadowBlur = 16;
    ctx.fillText(l1, 0, 0); ctx.fillText(l2, 0, 42); ctx.restore();
  }
}
function texts(t) {
  ctx.save(); ctx.textAlign = "center";
  for (const [txt, a, b, row] of TXT) {
    const p = ramp(t, a, a + 0.4) * (1 - ramp(t, b - 0.3, b));
    if (p <= 0) continue;
    ctx.globalAlpha = p; ctx.font = `900 ${row ? 40 : 44}px InterBlk`; ctx.letterSpacing = "3px"; ctx.fillStyle = "#ffffff"; ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 12;
    ctx.fillText(txt, 540, 450 + row * 60);
  }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  let si = 0; SHOTS.forEach((s, k) => { if (t >= s[0]) si = k; });
  const shot = SHOTS[si][1], u = t - SHOTS[si][0];
  const zoom = (cx, cy, s) => { ctx.translate(540, 1000); ctx.scale(s, s); ctx.translate(-cx, -cy); };
  ctx.save();
  if (shot === "past") {
    zoom(500, 1010, lerp(1.25, 1.31, u / 3.7));
    room(false, t < LAMP_OFF, 1, 0);
    const sit = 1 - easeIO(ramp(t, LIE, LIE + 0.6));
    const drawing = t < 1.4, reach = t > 2.2 && t < LAMP_OFF + 0.1;
    const arm = reach ? [lerp(330, 590, ramp(t, 2.2, 2.6)), lerp(1070, 1050, ramp(t, 2.2, 2.6))] : [300 + (drawing ? Math.sin(t * 12) * 8 : 0), 1110];
    bed(false, sit, t, { face: { worried: t > 1.4, wide: t > 1.4 && t < 2.6, look: t > 1.4 ? 8 : 0, closed: t > LIE + 0.5 }, arm });
    if (sit > 0.5) { ctx.fillStyle = "#f6f0e2"; ctx.save(); ctx.translate(310, 1120); ctx.rotate(-0.1); rr(-36, -24, 72, 48, 3); ctx.fill(); ctx.strokeStyle = "#5a4a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-6, -6, 6, 0, 7); ctx.moveTo(-6, 0); ctx.lineTo(-6, 14); ctx.stroke(); ctx.restore(); }
    if (t < LAMP_OFF) { ctx.fillStyle = "rgba(0,0,0,0)"; } else { ctx.fillStyle = "rgba(10,4,2,0.35)"; ctx.fillRect(-200, -200, W + 400, H + 400); }
    ctx.restore(); shout(t);
  } else if (shot === "faceA") {
    room(false, false, 0.6, 0); ctx.fillStyle = "rgba(10,4,2,0.4)"; ctx.fillRect(0, 0, W, H);
    zoom(230, 1110, lerp(3.0, 3.2, u / 2.2));
    ctx.fillStyle = "#f2e8d8"; rr(80, 1080, 260, 110, 40); ctx.fill();
    ctx.save(); ctx.translate(200, 1110); ctx.rotate(-0.35); head(0, 0, 48, { wide: true, worried: true, look: 6 }); ctx.restore();
    if (u > 0.9) { const k = clamp((u - 0.9) / 1.2); ctx.fillStyle = "#8fc8ff"; ctx.beginPath(); ctx.ellipse(232 - k * 30, 1108 + k * 40, 3, 5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#a84a3a"; ctx.beginPath(); ctx.moveTo(220, 1080); ctx.quadraticCurveTo(320, 1060, 420, 1090); ctx.lineTo(420, 1200); ctx.lineTo(240, 1200); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (shot === "now") {
    zoom(500, 1010, lerp(1.25, 1.3, u / 4.4));
    const glow = ramp(t, FEET_ON[0], FEET_ON[0] + 0.3) * (1 - ramp(t, OPEN - 0.1, OPEN));
    const op = easeOut(ramp(t, OPEN, OPEN + 0.6));
    room(true, t < LAMP2, glow, op);
    const sit = 1 - easeIO(ramp(t, LIE2, LIE2 + 0.6));
    const reach = t > LAMP2 - 0.4 && t < LAMP2 + 0.1;
    bed(true, sit, t, { face: { blue: true, worried: t > FEET_ON[0], wide: t > FEET_ON[0], look: t > FEET_ON[0] ? 8 : 0 }, arm: reach ? [590, 1050] : [310, 1100] });
    if (sit > 0.5 && !reach) { ctx.fillStyle = "#c84a4a"; rr(270, 1060, 80, 60, 4); ctx.fill(); ctx.fillStyle = "#f2e8d8"; rr(276, 1066, 68, 48, 3); ctx.fill(); }
    if (t > LAMP2) { ctx.fillStyle = "rgba(4,6,14,0.35)"; ctx.fillRect(-200, -200, W + 400, H + 400); }
    if (op > 0.3) friend(810, 1120, 0.9, false, t);
    ctx.restore();
  } else if (shot === "knock") {
    room(true, false, 0, 1); ctx.fillStyle = "rgba(4,6,14,0.25)"; ctx.fillRect(0, 0, W, H);
    zoom(800, 1000, lerp(1.9, 2.0, u / 2.4));
    friend(780, 1120, 1.0, u > 0.6, t);
    ctx.restore();
    if (u > 0.6) for (let k = 0; k < 2; k++) { const v = ((u - 0.6) * 1.4 + k / 2) % 1; ctx.strokeStyle = `rgba(255,220,160,${0.7 * (1 - v)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(330, 1080, 30 + v * 60, -0.7, 0.7); ctx.stroke(); }
  } else {
    room(true, false, 0, 1); ctx.fillStyle = "rgba(4,6,14,0.3)"; ctx.fillRect(0, 0, W, H);
    zoom(330, 1110, lerp(2.4, 2.55, u / 2.8));
    friend(810, 1120, 0.9, false, t);
    ctx.fillStyle = "rgba(4,6,14,0.35)"; ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = "#cfd8f0"; rr(80, 1080, 260, 110, 40); ctx.fill();
    head(230, 1095, 48, { blue: true, wide: true, look: 10, worried: true });
    ctx.fillStyle = "#3a5aa8"; ctx.beginPath(); ctx.moveTo(150, 1125); ctx.quadraticCurveTo(250, 1100 + Math.sin(t * 2) * 3, 520, 1120); ctx.lineTo(520, 1220); ctx.lineTo(150, 1220); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  texts(t);
  const vg = ctx.createRadialGradient(540, 1000, 300, 540, 1000, 1100); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const cut = SHOTS.slice(1).find(s => t >= s[0] && t < s[0] + 0.2);
  if (cut) { ctx.fillStyle = `rgba(0,0,0,${1 - (t - cut[0]) / 0.2})`; ctx.fillRect(0, 0, W, H); }
  const fade = Math.max(1 - ramp(t, 0, 0.3), ramp(t, 15.1, 15.5));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  return { duration: window.DURATION, shots: SHOTS.map(s => s[0]), shouts: SHOUT.map(s => s[0]), lampOff: [LAMP_OFF, LAMP2], steps: FEET_ON, open: OPEN, knock: 10.9, texts: TXT.map(x => x[1]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
