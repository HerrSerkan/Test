// "Vor der Prüfung / nach der Prüfung" – deutsche Version (Idee: @readysleep_), ohne Sprecher, 12 s.
// Büffler / Ängstlich / Entspannt mit Akku. Pointe: der Ängstliche ist "sicher durchgefallen" – und bekommt eine 1.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 440, BAT_Y = 680, FEET = 1310, X = [215, 520, 815], S = 0.82;
const AFTER = 4.8, HIDE = [6.2, 8.0], RESULT = 8.0, TITLE2 = 8.5, LOOP = 11.0;
const COL = [["#8fd1a8", "#6fb88c", "#7cc49a"], ["#a6a6ea", "#8686d0", "#9494dc"], ["#eeb08a", "#d8926a", "#e2a07a"]];
const NAMES = [["BÜFFLER", "#e8e4f2"], ["ÄNGSTLICH", "#f4b740"], ["ENTSPANNT", "#e8e4f2"]];
const BAT = [
  [[0, 70], [AFTER, 40], [RESULT, 40], [LOOP, 40], [LOOP + 0.3, 70]],
  [[0, 90], [2.5, 45], [4.6, 12], [6.2, 2], [RESULT + 0.2, 2], [RESULT + 1.0, 100], [LOOP, 100], [LOOP + 0.3, 90]],
  [[0, 100]],
];
const SPEECH = [
  [1.0, 4.6, 1, ["ich hab alles", "vergessen."], 0],
  [2.5, 4.6, 1, ["was, wenn Kapitel 7", "drankommt???"], 1],
  [5.0, 7.8, 0, ["war ok."], 0],
  [5.2, 6.3, 1, ["ICH BIN SICHER", "DURCHGEFALLEN."], 0],
  [5.7, 7.6, 2, ["Moment, es gab", "ein Kapitel 7?"], 0],
  [8.6, 10.9, 2, ["bestanden! 😎"], 0],
];
const FACE = [
  [[0, "worried"], [AFTER, "neutral"], [RESULT, "smile"], [LOOP, "worried"]],
  [[0, "worried"], [2.5, "shock"], [AFTER, "worried"], [RESULT, "shock"], [RESULT + 0.5, "love"], [LOOP, "worried"]],
  [[0, "calm"], [5.7, "curious"], [RESULT, "happy"], [LOOP, "calm"]],
];
let T = 0;
function batAt(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return lerp(K[i - 1][1], K[i][1], k); }
  return K[K.length - 1][1];
}

function bg() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#15172a"); g.addColorStop(0.55, "#1e2140"); g.addColorStop(1, "#0f1020");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Spinde
  for (let i = 0; i < 9; i++) {
    const x = -20 + i * 124;
    ctx.fillStyle = "#3a4270"; rr(x, 840, 118, 430, 6); ctx.fill();
    ctx.fillStyle = "#30385e"; rr(x + 8, 850, 102, 410, 4); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.25)"; for (let k = 0; k < 4; k++) rr(x + 30, 880 + k * 14, 58, 6, 3), ctx.fill();
    ctx.fillStyle = "#9aa4d0"; rr(x + 92, 1040, 8, 34, 4); ctx.fill();
  }
  ctx.fillStyle = "#12142a"; ctx.fillRect(0, 1270, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(0, 1270, W, 5);
}
function battery(x, y, pct, name, ncol) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 22px InterBlk"; ctx.letterSpacing = "1px"; ctx.fillStyle = ncol; ctx.fillText(name, x, y - 46);
  const w = 130, h = 50;
  ctx.strokeStyle = pct < 8 ? "#ff4d5e" : "#f2eee8"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 9); ctx.stroke();
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 3, y - 10, 8, 20, 3); ctx.fill();
  const col = pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  const segs = Math.ceil(pct / 20 - 0.001);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < segs ? col : "rgba(255,255,255,0.08)";
    if (i === segs - 1 && pct < 8) ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 6));
    rr(x - w / 2 + 8 + i * 23.4, y - h / 2 + 8, 19, h - 16, 3); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function paper(x, y, s, grade, glow) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.05);
  if (glow) { ctx.shadowColor = "#ffe066"; ctx.shadowBlur = 30; }
  ctx.fillStyle = "#f6f2e8"; rr(-44, -58, 88, 116, 6); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(60,60,80,0.3)"; ctx.lineWidth = 3; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-30, 10 + k * 12); ctx.lineTo(30, 10 + k * 12); ctx.stroke(); }
  if (grade) {
    ctx.strokeStyle = glow ? "#2a9a4a" : "#d8323e"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, -24, 24, 0, 7); ctx.stroke();
    ctx.fillStyle = glow ? "#2a9a4a" : "#d8323e"; ctx.font = "900 34px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(grade, 0, -22);
  }
  ctx.restore();
}
function snack(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.2);
  ctx.fillStyle = "#ff9a3a"; rr(-30, -40, 60, 80, 10); ctx.fill(); ctx.fillStyle = "#ffd23f"; rr(-22, -20, 44, 24, 6); ctx.fill();
  ctx.restore();
}
function title(t) {
  ctx.save(); ctx.textAlign = "center";
  const phase = t < AFTER || t >= LOOP ? "vor der Prüfung:" : "nach der Prüfung:";
  const ph = (t < TITLE2 - 0.2 || t >= LOOP) ? 1 - ramp(t, TITLE2 - 0.4, TITLE2 - 0.2) * (t < LOOP ? 1 : 0) : 0;
  if (ph > 0) { ctx.globalAlpha = ph; ctx.font = "800 44px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText(phase, 540, TITLE_Y + 60); }
  if (t >= TITLE2 && t < LOOP) {
    ctx.globalAlpha = 1 - ramp(t, LOOP - 0.25, LOOP);
    const lines = [["ÄNGSTLICHER SCHÜLER:", 50, "#ffffff", TITLE2, 395], ["„ICH BIN SICHER DURCHGEFALLEN.“", 40, "#ffffff", TITLE2 + 0.4, 455], ["BEKOMMT EINE 1.", 64, "#f4c430", TITLE2 + 1.0, 538]];
    for (const [txt, size, col, a, y] of lines) {
      const p = back(ramp(t, a, a + 0.25));
      if (p > 0) { ctx.save(); ctx.translate(540, y); ctx.scale(p, p); ctx.font = `900 ${size}px InterBlk`; ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore(); }
    }
  }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(); title(t);
  X.forEach((x, i) => battery(x, BAT_Y, batAt(BAT[i], t), NAMES[i][0], NAMES[i][1]));
  const res = t >= RESULT && t < LOOP;
  const figs = X.map((x, i) => {
    const happy = res && (i === 1 || i === 2);
    return NB.blob(x, FEET, { s: S, t, col: COL[i], face: stateAt(FACE[i], t),
      aR: res ? 160 : i === 2 && t >= AFTER ? 120 : 50, aL: res ? (happy ? 160 : 40) : 50,
      shiver: i === 1 && (t < AFTER || (t > AFTER && t < HIDE[0])), sweat: i === 1 && !res, side: i === 2 && t > 5.7 && t < 7.6 ? -0.6 : 0 });
  });
  // Requisiten vor der Prüfung / danach
  if (!res) {
    paper(X[0] + 4, FEET - 150, 0.9, null, false);
    paper(X[1] + 4, FEET - 150, 0.9, null, false);
    snack(X[2] + 50, FEET - 160);
  } else {
    const p = back(ramp(t, RESULT, RESULT + 0.35));
    paper(figs[0].headX, figs[0].headY - 150, p * 1.1, "2", false);
    paper(figs[1].headX, figs[1].headY - 150, p * 1.2, "1", true);
    paper(figs[2].headX, figs[2].headY - 150, p * 1.1, "4", false);
    for (let k = 0; k < 4; k++) { const u = (t * 0.7 + k / 4) % 1; NB.heart(X[1] - 60 + k * 40, figs[1].headY - 220 - u * 100, 0.7, Math.sin(u * Math.PI)); }
  }
  // Decke über dem Ängstlichen
  const hp = ramp(t, HIDE[0], HIDE[0] + 0.25) * (1 - ramp(t, HIDE[1] - 0.2, HIDE[1]));
  if (hp > 0) {
    const top = lerp(FEET + 20, FEET - 320, NB.easeOut(hp));
    ctx.save(); ctx.beginPath(); ctx.moveTo(X[1] - 120, FEET + 10); ctx.quadraticCurveTo(X[1] - 130, top, X[1], top); ctx.quadraticCurveTo(X[1] + 130, top, X[1] + 120, FEET + 10); ctx.closePath();
    ctx.fillStyle = "#4a5ab8"; ctx.fill(); ctx.clip();
    ctx.strokeStyle = "rgba(20,30,90,0.6)"; ctx.lineWidth = 6;
    for (let k = -6; k < 8; k++) { ctx.beginPath(); ctx.moveTo(X[1] - 140 + k * 36, FEET - 340); ctx.lineTo(X[1] - 140 + k * 36, FEET + 20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X[1] - 140, FEET - 340 + k * 36 + 200); ctx.lineTo(X[1] + 140, FEET - 340 + k * 36 + 200); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.translate(Math.sin(t * 40) * 2, 0); ctx.restore();
  }
  for (const [a, b, who, lines, lvl] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 92 - lvl * 108, f.headX, f.headY - 48, p, 24);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), after: AFTER, hide: HIDE, result: RESULT, title: TITLE2, loop: LOOP };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
