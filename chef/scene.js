// "Gleiches Team. Anderer Chef." – deutsche Version (Idee: @rovo.animation), ohne Sprecher, 15 s.
// Oben: schlechter Chef (frisst den Gewinn), unten: guter Chef (teilt). Monate vergehen.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 15.0;
const { ramp, clamp, lerp, back, easeIO, keys, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 430, R1 = 540, R2 = 1020, RH = 470, FL = 400;   // Raum-Oberkante, Höhe, Boden (lokal)
const ZOOM1 = [2.0, 3.4], ZOOM2 = [3.4, 4.4], FASTER = 2.9;
const QUIT = [6.0, 7.4, 8.8], HELP = 9.8, HIRE = 7.0, UPGRADE = 9.0, CHEER = 11.5;
const MONTHS = [[4.4, 1], [6.6, 3], [9.0, 6]];
const BIKES = [90, 195, 300, 405];
const BAD = [[0, 7968], [2, 135000], [4.4, 486365], [6.0, 614702], [7.5, 575699], [9, 430618], [10.5, 317586], [12.5, 180000], [15, 180000]];
const GOOD = [[0, 9333], [2, 69333], [4.4, 190133], [6.0, 276219], [7.5, 435447], [9, 689042], [10.5, 1012376], [12.5, 1436770], [15, 1686783]];
let T = 0;

function valAt(K, t) {
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i]; return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }
  return K[K.length - 1][1];
}
const fmt = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " €";

function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function coin(x, y, r = 14) {
  circle(x, y, r, "#f4b740"); ctx.strokeStyle = "#c8861a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r - 1, 0, 7); ctx.stroke();
  ctx.fillStyle = "#a86a10"; ctx.font = `900 ${r * 1.2}px InterBlk`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("€", x, y + 1);
}

// ------------------------------------------------ Raumteile (lokale Koordinaten)
function room(kind) {
  const red = kind === "bad";
  ctx.fillStyle = red ? "#6e2a3a" : "#24427a"; ctx.fillRect(-200, -40, W + 400, RH + 80);
  ctx.fillStyle = red ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.05)";
  for (let x = 0; x < W; x += 70) ctx.fillRect(x, 0, 4, FL);
  ctx.fillStyle = red ? "#4a1c28" : "#1a3060"; ctx.fillRect(-200, FL, W + 400, RH - FL + 40);
  ctx.fillStyle = red ? "#ff5d73" : "#6fa8ff"; ctx.fillRect(-200, FL, W + 400, 5);
  if (!red) {   // Lampe
    ctx.strokeStyle = "#0e1a36"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(650, 0); ctx.lineTo(650, 60); ctx.stroke();
    ctx.fillStyle = "#0e1a36"; ctx.beginPath(); ctx.moveTo(625, 80); ctx.lineTo(675, 80); ctx.lineTo(660, 58); ctx.lineTo(640, 58); ctx.fill();
    circle(650, 84, 8, "#ffe7a6");
  }
}
function bike(x, gold) {
  ctx.strokeStyle = "#2a2a34"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 20, FL); ctx.lineTo(x - 5, FL - 80); ctx.moveTo(x + 40, FL - 10); ctx.lineTo(x + 30, FL - 100); ctx.stroke();
  ctx.fillStyle = "#2a2a34"; rr(x - 28, FL - 92, 34, 9, 4); ctx.fill(); rr(x + 18, FL - 108, 30, 8, 4); ctx.fill();
  ctx.strokeStyle = "#3a3a46"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x + 42, FL - 34, 30, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#5a5a68"; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const a = T * 6 + k * 2.1; ctx.beginPath(); ctx.moveTo(x + 42, FL - 34); ctx.lineTo(x + 42 + Math.cos(a) * 26, FL - 34 + Math.sin(a) * 26); ctx.stroke(); }
  ctx.fillStyle = "#2a2a34"; ctx.fillRect(x - 40, FL - 6, 110, 8);
}
function rider(x, speed, mood) {
  const a = T * speed;
  const cx = x + 6, cy = FL - 44;
  const p1 = [cx + Math.cos(a) * 18, cy + Math.sin(a) * 18], p2 = [cx + Math.cos(a + Math.PI) * 18, cy + Math.sin(a + Math.PI) * 18];
  const hip = [x - 12, FL - 96], sh = [x + 12, FL - 150];
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const [p, c] of [[p2, "#3a3d4a"], [p1, "#4a4d5c"]]) {
    const knee = [(hip[0] + p[0]) / 2 + 16, (hip[1] + p[1]) / 2 - 10];
    ctx.strokeStyle = c; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(knee[0], knee[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
  }
  ctx.strokeStyle = "#5c6070"; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(sh[0], sh[1]); ctx.stroke();
  ctx.strokeStyle = "#4a4d5c"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sh[0], sh[1] + 4); ctx.lineTo(x + 34, FL - 112); ctx.stroke();
  circle(x + 18, FL - 180, 20, "#d8dbe2");
  ctx.fillStyle = "#2a2d3a"; circle(x + 25, FL - 184, 2.8, "#2a2d3a");
  ctx.strokeStyle = "#2a2d3a"; ctx.lineWidth = 2.5; ctx.beginPath();
  if (mood === "happy") ctx.arc(x + 24, FL - 176, 6, 0.1 * Math.PI, 0.9 * Math.PI); else { ctx.moveTo(x + 18, FL - 170); ctx.lineTo(x + 30, FL - 172); }
  ctx.stroke();
  if (mood === "tired") { ctx.fillStyle = "#8fc8ff"; ctx.beginPath(); ctx.moveTo(x + 4, FL - 196); ctx.quadraticCurveTo(x + 12, FL - 184, x + 4, FL - 180); ctx.quadraticCurveTo(x - 4, FL - 184, x + 4, FL - 196); ctx.fill(); }
}
function walker(x, mood) {          // geht weg (nach links)
  const ph = T * 9;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#3a3d4a"; ctx.lineWidth = 11;
  for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(x, FL - 70); ctx.lineTo(x + Math.sin(ph) * 18 * s, FL - 4); ctx.stroke(); }
  ctx.strokeStyle = "#5c6070"; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x, FL - 74); ctx.lineTo(x, FL - 130); ctx.stroke();
  circle(x, FL - 160, 20, "#d8dbe2"); circle(x - 7, FL - 164, 2.8, "#2a2d3a");
}
function machine(x, gold) {
  ctx.fillStyle = gold ? "#e8b830" : "#3a3d4a"; rr(x - 48, FL - 170, 96, 170, 8); ctx.fill();
  ctx.fillStyle = gold ? "#ffe066" : "#55596a"; rr(x - 38, FL - 160, 76, 22, 4); ctx.fill();
  ctx.fillStyle = gold ? "#8a6a10" : "#ffffff"; ctx.font = "900 15px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("GEWINN", x, FL - 148);
  ctx.save(); ctx.translate(x, FL - 80); ctx.rotate(T * 3);
  ctx.strokeStyle = gold ? "#8a6a10" : "#9aa0b4"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.stroke();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28); ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); ctx.stroke(); }
  ctx.restore();
  if (gold) for (let k = 0; k < 6; k++) { const a = T * 2 + k; const r = 60 + Math.sin(T * 4 + k) * 10; ctx.fillStyle = `rgba(255,240,150,${0.5 + 0.5 * Math.sin(T * 5 + k)})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, FL - 90 + Math.sin(a) * r, 4, 0, 7); ctx.fill(); }
}
function pipes(kind, n) {
  ctx.strokeStyle = kind === "bad" ? "#7a7e90" : "#9aa0b4"; ctx.lineWidth = 10; ctx.lineCap = "round";
  const last = BIKES[n - 1] + 40;
  ctx.beginPath(); ctx.moveTo(BIKES[0] + 40, 150); ctx.lineTo(Math.max(last, 560), 150); ctx.lineTo(560, 150); ctx.lineTo(560, FL - 170); ctx.stroke();
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(BIKES[i] + 40, 150); ctx.lineTo(BIKES[i] + 40, 190); ctx.stroke(); }
}
function badBoss(t, angry, eating) {
  // Sofa
  ctx.fillStyle = "#a8303e"; rr(640, FL - 140, 240, 110, 20); ctx.fill(); rr(630, FL - 70, 260, 70, 18); ctx.fill();
  const x = 750, y = FL - 30, chew = eating ? Math.abs(Math.sin(t * 12)) : 0.3;
  ctx.fillStyle = "#2c3e7a"; ctx.beginPath(); ctx.ellipse(x, y - 80, 95, 95, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - 20, y - 175); ctx.lineTo(x + 20, y - 175); ctx.lineTo(x, y - 110); ctx.fill();
  ctx.fillStyle = "#f4b740"; ctx.beginPath(); ctx.moveTo(x - 8, y - 172); ctx.lineTo(x + 8, y - 172); ctx.lineTo(x + 6, y - 90); ctx.lineTo(x, y - 82); ctx.lineTo(x - 6, y - 90); ctx.fill();
  ctx.strokeStyle = "#2c3e7a"; ctx.lineWidth = 26; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 80, y - 120); ctx.lineTo(x - 130, y - 60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 80, y - 120); ctx.lineTo(x + 120, y - 70); ctx.stroke();
  circle(x - 132, y - 56, 13, "#ffffff"); circle(x + 122, y - 66, 13, "#ffffff");
  // Kopf
  const hx = x + 10, hy = y - 215;
  circle(hx, hy, 58, "#fdf6ee"); ctx.strokeStyle = "#1a1d2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hy, 58, 0, 7); ctx.stroke();
  if (angry) {
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx - 34, hy - 30); ctx.lineTo(hx - 8, hy - 18); ctx.moveTo(hx + 34, hy - 30); ctx.lineTo(hx + 8, hy - 18); ctx.stroke();
    circle(hx - 18, hy - 6, 6, "#1a1d2a"); circle(hx + 18, hy - 6, 6, "#1a1d2a");
  } else { ctx.lineWidth = 4.5; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + s * 20, hy - 6, 10, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); } }
  ctx.fillStyle = "#8a1a2a"; ctx.beginPath(); ctx.ellipse(hx + 4, hy + 26, 24, 10 + chew * 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#ff8a9a"; ctx.beginPath(); ctx.ellipse(hx + 4, hy + 32 + chew * 6, 14, 6, 0, 0, 7); ctx.fill();
  if (eating) coin(hx + 4, hy + 22, 9);
  return [hx + 4, hy + 24];
}
function goodBoss(t, pose) {
  const x = 780, y = FL;
  ctx.strokeStyle = "#1a2a5a"; ctx.lineWidth = 14; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 10, y - 110); ctx.lineTo(x - 14, y - 4); ctx.moveTo(x + 10, y - 110); ctx.lineTo(x + 14, y - 4); ctx.stroke();
  ctx.fillStyle = "#3a62b8"; rr(x - 34, y - 230, 68, 130, 18); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x - 12, y - 230); ctx.lineTo(x + 12, y - 230); ctx.lineTo(x, y - 190); ctx.fill();
  ctx.fillStyle = "#2f6bff"; ctx.beginPath(); ctx.moveTo(x - 5, y - 226); ctx.lineTo(x + 5, y - 226); ctx.lineTo(x + 4, y - 170); ctx.lineTo(x, y - 164); ctx.lineTo(x - 4, y - 170); ctx.fill();
  ctx.strokeStyle = "#3a62b8"; ctx.lineWidth = 14;
  const up = pose === "cheer", give = pose === "give";
  ctx.beginPath(); ctx.moveTo(x - 30, y - 220); ctx.lineTo(up ? x - 60 : give ? x - 90 : x - 44, up ? y - 310 : give ? y - 230 : y - 140); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 30, y - 220); ctx.lineTo(up ? x + 60 : x + 44, up ? y - 310 : y - 140); ctx.stroke();
  if (give) { ctx.fillStyle = "#3fae5a"; ctx.beginPath(); ctx.ellipse(x - 100, y - 228, 20, 24, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#ffffff"; ctx.font = "900 20px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("€", x - 100, y - 224); }
  const hx = x, hy = y - 270;
  circle(hx, hy, 38, "#fdf6ee"); ctx.strokeStyle = "#1a1d2a"; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(hx, hy, 38, 0, 7); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + s * 13, hy - 4, 7, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(hx, hy + 8, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(240,120,140,0.4)"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + s * 24, hy + 8, 7, 4, 0, 0, 7); ctx.fill(); }
}
function smallBubble(txt, x, y, p, col = "#1a1d2a") {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(Math.min(1, p * 1.3)); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = "900 26px InterBlk"; const w = ctx.measureText(txt).width + 30;
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#1a1d2a"; ctx.lineWidth = 3.5; rr(-w / 2, -24, w, 48, 14); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, 22); ctx.lineTo(-2, 40); ctx.lineTo(8, 22); ctx.fill();
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 1);
  ctx.restore();
}
function tag(txt, x, y, col, size = 24) {
  ctx.save(); ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore();
}

// ------------------------------------------------ die beiden Räume
function badRoom(t) {
  room("bad");
  const working = [0, 1, 2].map(i => t < QUIT[i]);
  BIKES.slice(0, 3).forEach(x => bike(x));
  const fast = t > FASTER && t < ZOOM1[1] + 0.3 ? 16 : 9;
  for (let i = 0; i < 3; i++) {
    if (working[i]) rider(BIKES[i], fast, t > 4.4 ? "tired" : "neutral");
    else { const k = ramp(t, QUIT[i] + 0.6, QUIT[i] + 2.2); if (k < 1 && t > QUIT[i] + 0.6) walker(lerp(BIKES[i], -120, k)); else if (t <= QUIT[i] + 0.6) rider(BIKES[i], 0, "neutral"); }
  }
  pipes("bad", 3);
  machine(560, false);
  const nW = working.filter(Boolean).length;
  const angry = nW < 3 && t > QUIT[0] + 0.5 || (t > FASTER && t < ZOOM1[1]);
  const mouth = badBoss(t, angry, nW > 0);
  // Münzen fliegen vom Automaten in den Mund
  if (nW > 0) for (let k = 0; k < 3; k++) {
    const u = (t * (0.6 + nW * 0.25) + k / 3) % 1;
    coin(lerp(560, mouth[0], u), lerp(FL - 190, mouth[1], u) - Math.sin(u * Math.PI) * 70, 12);
  }
  // Schild "Aushilfe gesucht"
  const hp = back(ramp(t, HELP, HELP + 0.3));
  if (hp > 0) {
    ctx.save(); ctx.translate(250, 120); ctx.rotate(-0.06); ctx.scale(hp, hp);
    ctx.fillStyle = "#e9dcc4"; rr(-90, -40, 180, 80, 6); ctx.fill(); ctx.strokeStyle = "#8a7a60"; ctx.lineWidth = 3; rr(-90, -40, 180, 80, 6); ctx.stroke();
    ctx.fillStyle = "#c8323e"; ctx.font = "900 24px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("AUSHILFE", 0, -12); ctx.fillText("GESUCHT", 0, 16);
    ctx.restore();
  }
  // "Ich kündige"
  QUIT.forEach((q, i) => smallBubble("ICH KÜNDIGE", BIKES[i] + 30, FL - 250, ramp(q, q, q) * ramp(t, q, q + 0.2) * (1 - ramp(t, q + 1.0, q + 1.2))));
}
function goodRoom(t) {
  room("good");
  const four = t > HIRE + 1.0;
  BIKES.slice(0, 3).forEach(x => bike(x));
  if (t > HIRE) { const k = back(ramp(t, HIRE, HIRE + 0.4)); ctx.save(); ctx.translate(BIKES[3], FL); ctx.scale(k, k); ctx.translate(-BIKES[3], -FL); bike(BIKES[3]); ctx.restore(); }
  for (let i = 0; i < 3; i++) rider(BIKES[i], t > UPGRADE ? 12 : 9, "happy");
  if (t > HIRE && !four) walker(lerp(-80, BIKES[3], ramp(t, HIRE, HIRE + 1.0)));
  if (four) rider(BIKES[3], t > UPGRADE ? 12 : 9, "happy");
  pipes("good", four ? 4 : 3);
  machine(560, t > UPGRADE);
  goodBoss(t, t > CHEER ? "cheer" : t > ZOOM2[0] && t < ZOOM2[1] + 0.3 ? "give" : "stand");
  // Rückfluss: Münzen tropfen aus dem Rohr zu den Arbeitern
  const n = four ? 4 : 3, rate = t > UPGRADE ? 1.6 : 1;
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    const u = (t * 0.9 * rate + k / 2 + i * 0.27) % 1;
    coin(BIKES[i] + 40, lerp(195, FL - 200, u), 10);
  }
  if (t > 4.4 && t < 6.6) BIKES.slice(0, 3).forEach((x, i) => tag("BONUS", x + 20, FL - 230 - Math.sin(t * 4 + i) * 4, "#7fe08a", 22));
  if (t > HIRE && t < HIRE + 2) tag("NEU IM TEAM", BIKES[3] + 10, FL - 240, "#7fe08a", 22);
  if (t > UPGRADE && t < UPGRADE + 1.6) tag("UPGRADE", 560, FL - 200, "#ffe066", 26);
  // Münzregen am Ende
  if (t > CHEER - 0.5) { const R = NB.rng(9); for (let k = 0; k < 22; k++) { const sp = 0.6 + R(); const u = ((t - CHEER + 0.5) * sp * 0.5 + R()) % 1; coin(40 + R() * 860, -20 + u * (FL + 20), 9); } }
}
function roomLabel(y, word, col) {
  ctx.save(); ctx.font = "900 34px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.lineWidth = 6; ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.strokeText(word, 40, y); ctx.fillStyle = col; ctx.fillText(word, 40, y);
  const w = ctx.measureText(word + " ").width;
  ctx.strokeText("CHEF", 40 + w, y); ctx.fillStyle = "#ffffff"; ctx.fillText("CHEF", 40 + w, y);
  ctx.restore();
}
function counter(y, v, col) {
  ctx.save(); ctx.font = "900 38px InterBlk"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
  ctx.lineWidth = 7; ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.strokeText(fmt(v), 880, y); ctx.fillStyle = col; ctx.fillText(fmt(v), 880, y);
  ctx.font = "900 17px InterBlk"; ctx.fillStyle = "#f4b740"; ctx.fillText("GEWINN", 880, y + 34);
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#14121e"; ctx.fillRect(0, 0, W, H);
  const z1 = ramp(t, ZOOM1[0], ZOOM1[0] + 0.35) * (1 - ramp(t, ZOOM1[1] - 0.05, ZOOM1[1]));
  const z2 = ramp(t, ZOOM2[0], ZOOM2[0] + 0.05) * (1 - ramp(t, ZOOM2[1] - 0.3, ZOOM2[1]));
  if (t >= ZOOM1[0] && t < ZOOM1[1]) {
    // Nahaufnahme schlechter Chef
    const k = easeIO(z1), s = lerp(1, 2.1, k);
    ctx.fillStyle = "#6e2a3a"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-lerp(540, 700, k), -lerp(900 - R1, 230, k)); badRoom(t); ctx.restore();
    ctx.fillStyle = "#1a0e14"; ctx.fillRect(0, 1350, W, H);
    tag("ER NIMMT ALLES.", 540, 1430, "#ff5d73", 64);
    if (t > FASTER) { const p = back(ramp(t, FASTER, FASTER + 0.2)); ctx.save(); ctx.translate(540, 520); ctx.scale(p, p); tag("SCHNELLER!", 0, 0, "#ff4d4d", 80); ctx.restore(); }
    return;
  }
  if (t >= ZOOM2[0] && t < ZOOM2[1]) {
    const s = 2.1;
    ctx.fillStyle = "#24427a"; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(540, 900); ctx.scale(s, s); ctx.translate(-680, -230); goodRoom(t); ctx.restore();
    ctx.fillStyle = "#0e1a36"; ctx.fillRect(0, 1350, W, H);
    tag("ER TEILT.", 540, 1430, "#6fa8ff", 64);
    return;
  }
  // geteilte Ansicht (Hintergrund randlos: oben Wand rot, unten Boden blau)
  const tg = ctx.createLinearGradient(0, 0, 0, R1); tg.addColorStop(0, "#3a1520"); tg.addColorStop(1, "#6e2a3a");
  ctx.fillStyle = tg; ctx.fillRect(0, 0, W, R1);
  ctx.fillStyle = "#1a3060"; ctx.fillRect(0, R2 + RH, W, H);
  ctx.save(); ctx.beginPath(); ctx.rect(0, R1 - 160, W, RH + 160); ctx.clip(); ctx.translate(0, R1); badRoom(t); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, R2, W, RH + 900); ctx.clip(); ctx.translate(0, R2); goodRoom(t); ctx.restore();
  ctx.fillStyle = "#ff5d73"; ctx.fillRect(0, R2 - 10, W, 6); ctx.fillStyle = "#6fa8ff"; ctx.fillRect(0, R2 - 4, W, 4);
  // Titel
  ctx.save(); ctx.textAlign = "center"; ctx.lineJoin = "round";
  ctx.font = "900 64px InterBlk"; ctx.lineWidth = 9; ctx.strokeStyle = "rgba(20,8,14,0.6)";
  ctx.strokeText("GLEICHES TEAM.", 540, TITLE_Y - 24); ctx.fillStyle = "#ffffff"; ctx.fillText("GLEICHES TEAM.", 540, TITLE_Y - 24);
  ctx.strokeText("ANDERER CHEF.", 540, TITLE_Y + 46); ctx.fillStyle = "#f4c430"; ctx.fillText("ANDERER CHEF.", 540, TITLE_Y + 46);
  ctx.restore();
  roomLabel(R1 + 40, "SCHLECHTER", "#ff5d73");
  roomLabel(R2 + 40, "GUTER", "#6fa8ff");
  counter(R1 + 50, valAt(BAD, t), t > 7.5 ? "#ff6b7a" : "#ffe28a");
  counter(R2 + 50, valAt(GOOD, t), "#7fe08a");
  // Monat
  let m = null; for (const [a, v] of MONTHS) if (t >= a) m = v;
  if (m) {
    const p = back(ramp(t, MONTHS.find(x => x[1] === m)[0], MONTHS.find(x => x[1] === m)[0] + 0.3));
    ctx.save(); ctx.translate(540, R2 - 7); ctx.scale(p, p);
    ctx.font = "900 26px InterBlk"; const txt = `MONAT ${m}`, w = ctx.measureText(txt).width + 40;
    ctx.fillStyle = "#f4c430"; rr(-w / 2, -22, w, 44, 22); ctx.fill();
    ctx.fillStyle = "#1a1d2a"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 1);
    ctx.restore();
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, zoom1: ZOOM1, zoom2: ZOOM2, faster: FASTER, quit: QUIT, help: HELP, hire: HIRE, upgrade: UPGRADE, cheer: CHEER, months: MONTHS.map(m => m[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
