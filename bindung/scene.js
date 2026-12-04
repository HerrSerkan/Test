// "Wenn dein Schwarm den ganzen Tag schreibt / nicht mehr antwortet" – deutsche Version (Idee: @readysleep_), ohne Sprecher, 12 s.
// Sicher / Ängstlich / Vermeidend mit Akku. Pointe: "ÄNGSTLICHE BINDUNG: ALLES ODER NICHTS."
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 440, BAT_Y = 680, FEET = 1300, X = [215, 520, 815], S = 0.82;
const STOP = 3.4, P2 = 5.0, HIDE = [4.4, 8.6], MSG = 8.4, TITLE2 = 8.6, LOOP = 11.2;
const COL = [["#8fd1a8", "#6fb88c", "#7cc49a"], ["#a6a6ea", "#8686d0", "#9494dc"], ["#eeb08a", "#d8926a", "#e2a07a"]];
const NAMES = [["SICHER", "#e8e4f2"], ["ÄNGSTLICH", "#f4b740"], ["VERMEIDEND", "#e8e4f2"]];
const BAT = [
  [[0, 100]],
  [[0, 100], [STOP, 100], [4.2, 15], [P2, 2], [MSG, 2], [MSG + 0.6, 100], [LOOP, 100]],
  [[0, 100], [STOP, 12], [P2, 10], [7.8, 100], [LOOP, 100], [LOOP + 0.4, 100]],
];
const FACE = [
  [[0, "smile"], [P2, "calm"], [LOOP, "smile"]],
  [[0, "love"], [STOP, "worried"], [4.0, "shock"], [MSG, "awe"], [MSG + 0.4, "love"]],
  [[0, "smile"], [1.4, "worried"], [2.6, "shock"], [P2, "calm"], [6.0, "bliss"], [LOOP, "smile"]],
];
let T = 0;
function batAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
const party = t => (t < P2 || t >= LOOP) ? 1 - ramp(t, STOP, P2) + ramp(t, LOOP, LOOP + 0.3) : 0;

function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#141228"); g.addColorStop(0.55, "#1e1a3c"); g.addColorStop(1, "#0e0c1e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Herz-Girlande
  for (let i = 0; i < 18; i++) { const x = 20 + i * 60, y = 560 + Math.sin(i / 17 * Math.PI) * 26; NB.heart(x, y, 0.45, 0.8); }
  const p = clamp(party(t));
  if (p > 0) {
    for (const [x, c] of [[260, "255,80,160"], [820, "80,140,255"]]) {
      ctx.save(); ctx.globalAlpha = p * 0.5; const lg = ctx.createLinearGradient(x, 560, x, 1300); lg.addColorStop(0, `rgba(${c},0.5)`); lg.addColorStop(1, `rgba(${c},0)`);
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 30, 560); ctx.lineTo(x + 30, 560); ctx.lineTo(x + 260 * Math.sin(t * 1.3 + x), 1300); ctx.lineTo(x - 260 + 260 * Math.sin(t * 1.3 + x), 1300); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  } else {
    // Stehlampe, ruhiger Abend
    ctx.fillStyle = "#e9b866"; ctx.beginPath(); ctx.moveTo(40, 1000); ctx.lineTo(110, 1000); ctx.lineTo(98, 960); ctx.lineTo(52, 960); ctx.fill();
    ctx.fillStyle = "#2a2440"; ctx.fillRect(72, 1000, 6, 280);
    const lg = ctx.createRadialGradient(75, 1010, 5, 75, 1050, 320); lg.addColorStop(0, "rgba(255,210,140,0.25)"); lg.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = lg; ctx.fillRect(0, 760, 450, 560);
  }
  // Sofa
  ctx.fillStyle = "#3a2e6a"; rr(40, 1110, 520, 190, 30); ctx.fill();
  ctx.fillStyle = "#0e0c1e"; ctx.fillRect(0, 1290, W, H);
}
function flyingChats(t, p) {
  if (p <= 0) return;
  const R = NB.rng(8);
  for (let i = 0; i < 16; i++) {
    const sp = 0.25 + R() * 0.3, off = R();
    const u = (t * sp + off) % 1;
    const x = 80 + R() * 820, y = 1150 - u * 520;
    ctx.save(); ctx.globalAlpha = p * Math.sin(u * Math.PI) * 0.9;
    if (i % 3 === 0) NB.heart(x, y, 0.8, 1);
    else { ctx.fillStyle = i % 2 ? "#4a7aff" : "#d8dcf0"; rr(x - 40, y - 16, 80, 32, 16); ctx.fill(); ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.8)" : "rgba(40,40,60,0.6)"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x - 16 + k * 16, y, 4, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
}
function battery(x, y, pct, name, ncol) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 22px InterBlk"; ctx.letterSpacing = "1px"; ctx.fillStyle = ncol; ctx.fillText(name, x, y - 46);
  const w = 130, h = 50;
  ctx.strokeStyle = pct < 8 ? "#ff4d5e" : "#f2eee8"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 9); ctx.stroke();
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 3, y - 10, 8, 20, 3); ctx.fill();
  const col = pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  const segs = Math.ceil(pct / 20 - 0.001);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i < segs ? col : "rgba(255,255,255,0.08)"; if (i === segs - 1 && pct < 8) ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 6)); rr(x - w / 2 + 8 + i * 23.4, y - h / 2 + 8, 19, h - 16, 3); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
function phone(x, y, badge) {
  ctx.fillStyle = "#1a1d2a"; rr(x - 20, y - 34, 40, 66, 8); ctx.fill(); ctx.fillStyle = "#9fd0ff"; rr(x - 15, y - 28, 30, 54, 5); ctx.fill();
  if (badge) { ctx.fillStyle = "#ff3b4a"; ctx.beginPath(); ctx.arc(x + 20, y - 34, 16, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 16px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(badge), x + 20, y - 33); }
}
function book(x, y) { ctx.fillStyle = "#e9eefc"; rr(x - 44, y - 30, 88, 60, 4); ctx.fill(); ctx.strokeStyle = "#8a94b8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x, y + 30); ctx.stroke(); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 8, y - 14 + k * 12); ctx.lineTo(x + s * 36, y - 14 + k * 12); ctx.stroke(); } }
function title(t) {
  ctx.save(); ctx.textAlign = "center";
  const phase = (t < P2 || t >= LOOP) ? "wenn dein Schwarm den ganzen Tag schreibt:" : "wenn dein Schwarm nicht mehr antwortet:";
  const a = t < TITLE2 - 0.2 || t >= LOOP ? 1 : 1 - ramp(t, TITLE2 - 0.4, TITLE2 - 0.2);
  if (a > 0 && !(t >= TITLE2 && t < LOOP)) { ctx.globalAlpha = a; ctx.font = "800 36px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText(phase, 540, TITLE_Y + 50); }
  if (t >= TITLE2 && t < LOOP) {
    ctx.globalAlpha = 1 - ramp(t, LOOP - 0.25, LOOP);
    const p1 = back(ramp(t, TITLE2, TITLE2 + 0.25)), p2 = back(ramp(t, TITLE2 + 0.6, TITLE2 + 0.85));
    ctx.save(); ctx.translate(540, TITLE_Y); ctx.scale(p1, p1); ctx.font = "900 52px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("ÄNGSTLICHE BINDUNG:", 0, 0); ctx.restore();
    if (p2 > 0) { ctx.save(); ctx.translate(540, TITLE_Y + 76); ctx.scale(p2, p2); ctx.font = "900 66px InterBlk"; ctx.fillStyle = "#ffffff"; const w1 = ctx.measureText("ALLES ODER ").width, w2 = ctx.measureText("NICHTS.").width; ctx.textAlign = "left"; ctx.fillText("ALLES ODER ", -(w1 + w2) / 2, 0); ctx.fillStyle = "#f4c430"; ctx.fillText("NICHTS.", -(w1 + w2) / 2 + w1, 0); ctx.restore(); }
  }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(t); title(t);
  X.forEach((x, i) => battery(x, BAT_Y, batAt(BAT[i], t), NAMES[i][0], NAMES[i][1]));
  const p = clamp(party(t));
  flyingChats(t, p);
  const quiet = t >= P2 && t < LOOP;
  const happyA = t > MSG + 0.3 && t < LOOP;
  const figs = [
    NB.blob(X[0], FEET, { s: S, t, col: COL[0], face: stateAt(FACE[0], t), aR: 50, aL: 50 }),
    NB.blob(X[1], FEET, { s: S, t, col: COL[1], face: stateAt(FACE[1], t), aR: happyA ? 160 : p > 0.5 ? 150 : 50, aL: happyA ? 160 : 50, shiver: t > STOP && t < MSG, side: t > STOP && t < 4.4 ? Math.sin(t * 6) : 0 }),
    NB.blob(X[2], FEET, { s: S, t, col: COL[2], face: stateAt(FACE[2], t), aR: quiet ? 10 : 50, aL: quiet ? 10 : 50, shiver: t > 2.0 && t < P2, sweat: t > 2.0 && t < P2 }),
  ];
  // Requisiten
  if (!quiet) { phone(X[0], FEET - 130, 0); phone(X[1], FEET - 130, 0); phone(X[2], FEET - 130, Math.min(99, Math.floor(t * 9))); }
  else { book(X[0], FEET - 130); for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; NB.note(X[2] + 60 + Math.sin(u * 6 + k) * 20, figs[2].headY - 20 - u * 140, Math.sin(u * Math.PI), "#f6e7b8", 1); } }
  // Ladeblitz beim Vermeidenden in Phase 2
  if (quiet && t < 7.9) { ctx.fillStyle = "#ffd23f"; ctx.font = "900 34px InterBlk"; ctx.textAlign = "center"; ctx.fillText("⚡", X[2] + 90, BAT_Y + 8); }
  // "Gesehen" beim Ängstlichen, dann Decke
  if (t > STOP && t < HIDE[0] + 0.2) { ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.font = "700 20px InterSB"; ctx.textAlign = "center"; ctx.fillText("gesehen ✓", X[1], FEET - 340); }
  const hp = ramp(t, HIDE[0], HIDE[0] + 0.3) * (1 - ramp(t, HIDE[1] - 0.3, HIDE[1]));
  if (hp > 0) {
    const top = lerp(FEET + 20, FEET - 330, NB.easeOut(hp));
    ctx.save(); ctx.beginPath(); ctx.moveTo(X[1] - 125, FEET + 10); ctx.quadraticCurveTo(X[1] - 135, top, X[1], top); ctx.quadraticCurveTo(X[1] + 135, top, X[1] + 125, FEET + 10); ctx.closePath();
    ctx.fillStyle = "#4a5ab8"; ctx.fill(); ctx.clip();
    ctx.strokeStyle = "rgba(20,30,90,0.6)"; ctx.lineWidth = 6;
    for (let k = -6; k < 8; k++) { ctx.beginPath(); ctx.moveTo(X[1] - 140 + k * 36, FEET - 340); ctx.lineTo(X[1] - 140 + k * 36, FEET + 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X[1] - 140, FEET - 140 + k * 36); ctx.lineTo(X[1] + 140, FEET - 140 + k * 36); ctx.stroke(); }
    ctx.restore();
  }
  // Nachricht kommt
  const mp = ramp(t, MSG, MSG + 0.25) * (1 - ramp(t, LOOP - 0.2, LOOP));
  if (mp > 0) {
    ctx.save(); ctx.translate(X[1] + 40, FEET - 380); const s = back(Math.min(1, mp * 1.3)); ctx.scale(s, s); ctx.globalAlpha = clamp(mp * 3);
    ctx.fillStyle = "#ffffff"; rr(-160, -40, 320, 80, 16); ctx.fill(); ctx.fillStyle = "#ff4fa0"; ctx.beginPath(); ctx.arc(-128, 0, 18, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1d2a"; ctx.font = "900 22px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Schatz 💌", -100, -14);
    ctx.font = "600 18px InterSB"; ctx.fillStyle = "#4a4e5a"; ctx.fillText("sorry, war beschäftigt ❤️", -100, 14); ctx.restore();
    if (happyA) for (let k = 0; k < 4; k++) { const u = (t * 0.8 + k / 4) % 1; NB.heart(X[1] - 60 + k * 40, figs[1].headY - 60 - u * 120, 0.8, Math.sin(u * Math.PI)); }
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, stop: STOP, p2: P2, hide: HIDE, msg: MSG, title: TITLE2, loop: LOOP };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
