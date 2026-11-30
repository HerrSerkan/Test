// "Wenn du unten das Licht ausmachst 😨" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 12 s.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, rr, keys } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 395, METER_Y = 548, DOOR_Y = 705, DOOR_H = 165, FEET = 1330, LABEL_Y = 1400;
const X = [205, 520, 820], S = 0.8;
const OFF = 0.5, SLAM = 1.8, CREAK = 5.5, MEOW = 7.0, PICK = 7.6, OFF2 = 11.0;
const SPEED = [[0, 0], [0.55, 0], [0.7, 30], [1.2, 37], [1.6, 15], [1.9, 2], [3.0, 2], [3.2, 0], [5.4, 0], [5.55, 23], [6.0, 23], [6.2, 0], [9.2, 0], [9.4, 2], [12, 2]];
const SPEECH = [
  [0.6, 1.6, 2, ["NÖ NÖ NÖ"]],
  [2.2, 3.6, 0, ["…ganz normal", "gehen."]],
  [3.7, 5.2, 1, ["so friedlich ✨"]],
  [5.6, 6.8, 2, ["WAS WAR DAS 😨"]],
  [7.6, 8.9, 1, ["das ist Mochi 🥰"]],
  [9.0, 10.6, 2, ["…okay, hi Mochi 👋"]],
  [OFF2 + 0.2, 12.0, 2, ["WER HAT DAS", "AUSGEMACHT?!"]],
];
const FACE = [
  [[0, "smile"], [OFF, "worried"], [2.2, "neutral"], [CREAK, "shock"]],
  [[0, "smile"], [OFF, "calm"], [3.7, "bliss"], [CREAK, "curious"], [PICK, "love"]],
  [[0, "smile"], [OFF, "shock"], [5.6, "shock"], [9.0, "worried"], [OFF2, "shock"]],
];

function speedAt(t) {
  for (let i = 1; i < SPEED.length; i++) if (t <= SPEED[i][0]) { const a = SPEED[i - 1], b = SPEED[i]; return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }
  return 2;
}
// Weg nach oben: 0 = unten, 1 = an der Tür
function climbPos(i, t) {
  if (i === 2) return ramp(t, 0.6, 1.65);
  if (i === 0) return t < 5.5 ? ramp(t, 2.0, 5.4) * 0.45 : 0.45 + ramp(t, 5.5, 6.05) * 0.55;
  return t < 9.3 ? 0 : ramp(t, 9.3, 12.5) * 0.4;
}

function bg(t, dark) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#14112a"); g.addColorStop(0.6, "#1c1836"); g.addColorStop(1, "#0d0b1c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // drei Treppenhäuser (Flure nach oben)
  X.forEach((x, i) => {
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.beginPath(); ctx.moveTo(x - 70, DOOR_Y + DOOR_H); ctx.lineTo(x + 70, DOOR_Y + DOOR_H); ctx.lineTo(x + 160, FEET + 40); ctx.lineTo(x - 160, FEET + 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 3;
    for (let k = 1; k < 8; k++) { const u = k / 8, y = lerp(DOOR_Y + DOOR_H, FEET + 40, u * u); const w = lerp(70, 160, u * u); ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y); ctx.stroke(); }
  });
  // Licht unten (an, bis "klick")
  const on = 1 - dark;
  if (on > 0) X.forEach(x => {
    const lg = ctx.createLinearGradient(0, 700, 0, FEET + 60); lg.addColorStop(0, `rgba(255,236,190,${0.05 * on})`); lg.addColorStop(1, `rgba(255,236,190,${0.4 * on})`);
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 50, 760); ctx.lineTo(x + 50, 760); ctx.lineTo(x + 170, FEET + 60); ctx.lineTo(x - 170, FEET + 60); ctx.closePath(); ctx.fill();
  });
  ctx.fillStyle = "#0a0816"; ctx.fillRect(0, FEET + 60, W, H);
}
function doors(t) {
  X.forEach((x, i) => {
    let lit = 1;
    if (i === 2 && t > OFF2) lit = 0.15;
    ctx.fillStyle = "#2a2440"; rr(x - 62, DOOR_Y - 8, 124, DOOR_H + 8, 6); ctx.fill();
    ctx.fillStyle = `rgba(232,180,100,${0.25 + 0.75 * lit})`; ctx.fillRect(x - 54, DOOR_Y, 108, DOOR_H);
    if (lit > 0.5) { const gl = ctx.createRadialGradient(x, DOOR_Y + DOOR_H / 2, 10, x, DOOR_Y + DOOR_H / 2, 170); gl.addColorStop(0, "rgba(255,200,120,0.25)"); gl.addColorStop(1, "rgba(255,200,120,0)"); ctx.fillStyle = gl; ctx.fillRect(x - 170, DOOR_Y - 90, 340, 350); }
  });
}

function meter(t) {
  const v = Math.round(speedAt(t)), fast = v > 10;
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const w = 390;
  ctx.fillStyle = "rgba(20,16,36,0.95)"; rr(540 - w / 2, METER_Y - 30, w, 60, 30); ctx.fill();
  ctx.strokeStyle = fast ? "#ff4d5e" : "rgba(255,255,255,0.7)"; ctx.lineWidth = 3; rr(540 - w / 2, METER_Y - 30, w, 60, 30); ctx.stroke();
  ctx.font = "800 18px InterBlk"; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.textAlign = "left"; ctx.fillText("⚡ SPRINT-TEMPO", 540 - w / 2 + 22, METER_Y + 1);
  ctx.font = "900 32px InterBlk"; ctx.fillStyle = fast ? "#ff4d5e" : "#ffffff"; ctx.textAlign = "right"; ctx.fillText(`${v} km/h`, 540 + w / 2 - 22, METER_Y + 2);
  ctx.restore();
}
function title() {
  ctx.save(); ctx.textAlign = "center";
  ctx.font = "900 48px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("WENN DU UNTEN DAS", 540, TITLE_Y);
  ctx.fillStyle = "#f4b740"; ctx.fillText("LICHT AUSMACHST 😨", 540, TITLE_Y + 58);
  ctx.restore();
}
function label(i, top, sub, col) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 26px InterBlk"; ctx.fillStyle = col; ctx.fillText(top, X[i], LABEL_Y);
  ctx.font = "600 23px InterSB"; ctx.fillStyle = "rgba(235,230,245,0.75)"; ctx.fillText(sub, X[i], LABEL_Y + 36);
  ctx.restore();
}
function sfxText(txt, x, y, a, b, t, col = "#f4b740", size = 44) {
  const p = ramp(t, a, a + 0.12) * (1 - ramp(t, b - 0.2, b));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); const k = back(ramp(t, a, a + 0.25)); ctx.scale(k, k); ctx.globalAlpha = p;
  ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center"; ctx.fillStyle = col; ctx.fillText(txt, 0, 0);
  ctx.restore();
}
function cat(x, y, s, t, held) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#15121e";
  if (held) { ctx.beginPath(); ctx.ellipse(0, 0, 50, 34, 0, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(0, -30, 46, 30, 0, 0, 7); ctx.fill(); }
  const hy = held ? -30 : -70;
  ctx.beginPath(); ctx.arc(26, hy, 28, 0, 7); ctx.fill();
  for (const ex of [10, 42]) { ctx.beginPath(); ctx.moveTo(ex - 12, hy - 18); ctx.lineTo(ex, hy - 42); ctx.lineTo(ex + 10, hy - 16); ctx.fill(); }
  ctx.strokeStyle = "#15121e"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-40, held ? 0 : -30); ctx.quadraticCurveTo(-80, (held ? -10 : -60) + Math.sin(t * 4) * 10, -66, held ? -40 : -96); ctx.stroke();
  ctx.fillStyle = "#ffe066"; for (const ex of [16, 36]) { ctx.beginPath(); ctx.ellipse(ex, hy - 2, 6, held ? 2.5 : 6, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dark = ramp(t, OFF, OFF + 0.06);
  bg(t, dark);
  // Figuren (laufen den Flur hoch, werden kleiner); rechts + links verschwinden durch die Tür
  const figs = X.map((x, i) => {
    const u = climbPos(i, t);
    const gone = (i === 2 && t > 1.7) || (i === 0 && t > 6.1);
    const y = lerp(FEET, DOOR_Y + DOOR_H - 4, u), s = S * lerp(1, 0.42, u);
    if (gone) return { headX: x, headY: DOOR_Y + 40, gone: true };
    const run = (i === 2 && t > 0.6 && t < 1.7) || (i === 0 && t > 5.5);
    const walk = (i === 0 && t > 2 && t < 5.4) || (i === 1 && t > 9.3);
    const holding = i === 1 && t > PICK;
    return NB.blob(x, y, { s, t, face: stateAt(FACE[i], t), walk: run || walk, ph: i,
      aR: run ? 150 + Math.sin(t * 20) * 25 : holding ? 60 : i === 1 && t > 3.7 && t < 5.4 ? 160 : 10,
      aL: run ? 150 - Math.sin(t * 20) * 25 : holding ? 60 : i === 1 && t > 3.7 && t < 5.4 ? 160 : 10,
      shiver: i === 0 && t > OFF && t < 5.5 });
  });
  // Speed-Striche hinter den Sprintern
  for (const [i, a, b] of [[2, 0.6, 1.7], [0, 5.5, 6.1]]) if (t > a && t < b && !figs[i].gone) {
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 4;
    for (let k = 0; k < 3; k++) { const y0 = figs[i].headY + 160 + k * 30; ctx.beginPath(); ctx.moveTo(X[i] - 30 + k * 30, y0); ctx.lineTo(X[i] - 30 + k * 30, y0 + 70); ctx.stroke(); }
  }
  // Katze: leuchtende Augen ab CREAK, dann sichtbar, dann im Arm
  if (t > CREAK && t < PICK) {
    const vis = ramp(t, MEOW - 0.3, MEOW);
    const cx = lerp(640, 570, ramp(t, MEOW, PICK)), cy = FEET + 50;
    if (vis < 1) { ctx.fillStyle = "#ffe066"; for (const ex of [-10, 12]) { ctx.beginPath(); ctx.ellipse(cx + 26 * 0.8 + ex, cy - 58, 6, Math.abs(Math.sin(t * 2)) > 0.97 ? 1 : 6, 0, 0, 7); ctx.fill(); } }
    ctx.save(); ctx.globalAlpha = vis; cat(cx, cy, 0.8, t, false); ctx.restore();
  } else if (t >= PICK) {
    cat(figs[1].headX + 4, figs[1].headY + lerp(150, 150 * climbScale(t), 0), 0.8 * climbScale(t), t, true);
  }
  function climbScale(tt) { return lerp(1, 0.42, climbPos(1, tt)); }
  // Dunkelheit über der Szene (Figuren nur schwach sichtbar)
  if (dark > 0) { ctx.fillStyle = `rgba(6,5,16,${0.4 * dark})`; ctx.fillRect(0, 0, W, H); }
  doors(t);
  // Köpfe, die oben aus der Tür gucken
  for (const [i, a] of [[2, 2.4], [0, 6.6]]) if (t > a) {
    const p = NB.easeOut(ramp(t, a, a + 0.4));
    ctx.save(); ctx.beginPath(); ctx.rect(X[i] - 54, DOOR_Y, 108, DOOR_H); ctx.clip();
    NB.blob(X[i] - 30 + p * 0, DOOR_Y + DOOR_H + 60 - p * 70, { s: 0.42, t, face: stateAt(FACE[i], t), side: 0.6 });
    ctx.restore();
    figs[i].headY = DOOR_Y + DOOR_H + 60 - p * 70 - 0.42 * 284; figs[i].headX = X[i] - 30;
  }
  title(); meter(t);
  sfxText("*klick*", 300, 900, OFF - 0.05, OFF + 0.9, t, "#ffffff", 40);
  sfxText("*RUMMS*", X[2], DOOR_Y - 30, SLAM, SLAM + 0.9, t, "#f4b740", 42);
  sfxText("*knaaarz…*", 560, FEET + 20, CREAK, CREAK + 1.3, t, "#f4b740", 36);
  sfxText("miau ✨", 640, FEET - 110, MEOW, MEOW + 1.0, t, "#f4b740", 38);
  sfxText("*klick*", X[2] - 150, DOOR_Y + 140, OFF2, OFF2 + 0.9, t, "#ffffff", 36);
  label(0, "DIE MEISTEN", "(Sprint im Dunkeln)", "#e8e4f2");
  label(1, "LIEBT DAS DUNKEL", "(Nyktophilie)", "#9fb7ff");
  label(2, "ANGST", "(Nyktophobie)", "#ff6b8a");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], Math.max(640, f.headY - 70), f.headX, f.headY - 30, p, 26);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), off: OFF, slam: SLAM, creak: CREAK, meow: MEOW, pick: PICK, off2: OFF2, run: [[0.6, 1.7], [5.5, 6.1]], walk: [[2.0, 5.4], [9.3, 12.0]] };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
