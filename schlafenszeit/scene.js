// "Gleiche Schlafenszeit. 3 verschiedene Gehirne" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s.
// Schläft normal / Einschlafzuckung (Gefühl zu fallen) / Exploding-Head-Syndrom (hört einen Knall).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 430, FEET = 1320, BLANKET = 1190, LABEL_Y = 1400;
const X = [215, 520, 815], S = 0.8;
const CLICK = 0.5, JERK1 = 3.0, BANG = 5.5, JERK2 = 8.6, MORNING = 10.5;
const CLOCK = [[0, "23:58"], [5.0, "00:41"], [8.0, "03:12"], [MORNING, "07:00"]];
const SPEECH = [
  [0.0, 1.0, 0, ["gute Nacht 😴"]],
  [2.2, 3.0, 1, ["*Stufe verpasst*"]],
  [3.1, 4.6, 1, ["WOAH—"]],
  [6.4, 7.6, 2, ["WAS WAR DAS?!"]],
  [6.9, 7.7, 1, ["…was?"]],
  [8.0, 8.6, 1, ["*fällt von einem Hochhaus*"]],
  [8.9, 9.8, 1, ["NICHT SCHON WIEDER—"]],
  [9.8, 10.5, 2, ["…schlafe nicht."]],
  [MORNING + 0.3, 14, 0, ["super geschlafen! ✨"]],
  [MORNING + 0.8, 14, 1, ["bin von einem", "Hochhaus gefallen."]],
];
const FACE = [
  [[0, "happy"], [1.2, "calm"], [MORNING, "happy"]],
  [[0, "smile"], [1.2, "calm"], [JERK1, "shock"], [4.6, "calm"], [6.9, "curious"], [7.7, "calm"], [JERK2, "shock"], [10.3, "tired"], [MORNING, "tired"]],
  [[0, "smile"], [1.2, "calm"], [BANG, "shock"], [7.6, "worried"], [9.2, "tired"], [MORNING, "worried"], [12.0, "shock"]],
];

function bg(t, dark) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1e1a3a"); g.addColorStop(0.55, "#2c2650"); g.addColorStop(1, "#141026");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const morning = ramp(t, MORNING, MORNING + 0.4);
  // Fenster
  ctx.fillStyle = "#3a3366"; rr(445, 560, 190, 190, 8); ctx.fill();
  ctx.fillStyle = morning > 0.5 ? "#7cc4f4" : "#12122e"; rr(455, 570, 170, 170, 4); ctx.fill();
  ctx.fillStyle = "#3a3366"; ctx.fillRect(536, 570, 8, 170);
  if (morning > 0.5) circle(590, 610, 22, "#ffe066"); else { circle(500, 610, 16, "#f2eee0"); circle(507, 604, 14, "#12122e"); const R = NB.rng(2); for (let i = 0; i < 8; i++) circle(460 + R() * 160, 580 + R() * 150, 1.5, "#ffffff"); }
  // Digitaluhr
  ctx.fillStyle = "#1a1530"; rr(470, 780, 140, 54, 8); ctx.fill(); ctx.strokeStyle = "#ff5f7a"; ctx.lineWidth = 2; rr(470, 780, 140, 54, 8); ctx.stroke();
  ctx.font = "700 32px InterSB"; ctx.fillStyle = "#ff8a9a"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(stateAt(CLOCK, t), 540, 808);
  // Deckenlampe
  ctx.strokeStyle = "#0e0c1e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, 520); ctx.lineTo(150, 580); ctx.stroke();
  ctx.fillStyle = "#0e0c1e"; ctx.beginPath(); ctx.moveTo(120, 600); ctx.lineTo(180, 600); ctx.lineTo(165, 578); ctx.lineTo(135, 578); ctx.fill();
  if (dark < 1 && t < MORNING) { circle(150, 604, 8, `rgba(255,230,160,${1 - dark})`); const lg = ctx.createRadialGradient(150, 640, 10, 150, 700, 500); lg.addColorStop(0, `rgba(255,220,150,${0.3 * (1 - dark)})`); lg.addColorStop(1, "rgba(255,220,150,0)"); ctx.fillStyle = lg; ctx.fillRect(0, 560, 700, 900); }
  // Kopfteile
  const cols = ["#5a4a9a", "#3a6aa8", "#b8642a"];
  X.forEach((x, i) => { ctx.fillStyle = "#4a3a7a"; rr(x - 140, 980, 280, 260, 30); ctx.fill(); });
}
function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function blankets() {
  const cols = ["#7a62c8", "#3a86c8", "#d0783a"];
  X.forEach((x, i) => {
    ctx.fillStyle = cols[i]; rr(x - 160, BLANKET, 320, FEET + 60 - BLANKET, 26); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.15)"; rr(x - 160, BLANKET, 320, 22, 11); ctx.fill();
  });
  ctx.fillStyle = "#0f0c1e"; ctx.fillRect(0, FEET + 60, W, H);
}
function zzz(x, y, t, seed) {
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.5 + k / 3 + seed) % 1;
    ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; ctx.fillStyle = "#c8c0f0"; ctx.font = `900 ${22 + k * 6}px InterBlk`; ctx.textAlign = "center";
    ctx.fillText("Z", x + 30 + u * 40 + k * 10, y - u * 90); ctx.restore();
  }
}
function sfxText(txt, x, y, a, b, t, col, size = 60) {
  const p = ramp(t, a, a + 0.12) * (1 - ramp(t, b - 0.2, b));
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); const k = back(ramp(t, a, a + 0.25)); ctx.scale(k, k); ctx.globalAlpha = p;
  ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center"; ctx.lineWidth = 10; ctx.lineJoin = "round"; ctx.strokeStyle = "#2a1a10"; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
}
function label(i, top, sub, col) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 25px InterBlk"; ctx.fillStyle = col; ctx.fillText(top, X[i], LABEL_Y);
  ctx.font = "600 22px InterSB"; ctx.fillStyle = "rgba(235,230,245,0.75)"; ctx.fillText(sub, X[i], LABEL_Y + 34);
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dark = ramp(t, CLICK, CLICK + 0.08) * (1 - ramp(t, MORNING, MORNING + 0.4));
  // Bildschirm wackelt beim Knall
  const shake = (t > BANG && t < BANG + 0.4) ? (1 - (t - BANG) / 0.4) * 10 : 0;
  ctx.translate(Math.sin(t * 90) * shake, Math.cos(t * 80) * shake);
  bg(t, dark);
  const jerk = i => i === 1 ? Math.max(Math.sin(clamp((t - JERK1) / 0.35) * Math.PI), Math.sin(clamp((t - JERK2) / 0.35) * Math.PI)) : i === 2 ? Math.sin(clamp((t - BANG) / 0.45) * Math.PI) : 0;
  const figs = X.map((x, i) => {
    const j = jerk(i);
    const up = (i === 1 && ((t > JERK1 && t < 4.6) || (t > JERK2 && t < 10.3))) || (i === 2 && t > BANG && t < 7.6);
    const morningUp = t > MORNING && (i === 0);
    const lean = t > 1.2 && t < MORNING && !up ? (i - 1) * 4 + Math.sin(t * 0.8 + i) * 2 : 0;
    return NB.blob(x, FEET - j * 110, { s: S, t, face: stateAt(FACE[i], t), lean,
      aR: up || morningUp ? 165 : 10, aL: up || morningUp ? 165 : 10, armLenR: up ? 82 : 105, armLenL: up ? 82 : 105,
      shiver: (i === 2 && t > BANG && t < 9) || (i === 1 && t > JERK2 && t < 10.3), sweat: (i === 2 && t > BANG) || (i === 1 && t > JERK2) });
  });
  blankets();
  if (dark > 0) { ctx.fillStyle = `rgba(6,4,18,${0.35 * dark})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
  // Zzz
  X.forEach((x, i) => { const sleeping = t > 1.5 && t < MORNING && !(i === 1 && ((t > JERK1 && t < 4.8) || (t > 7.9 && t < 10.3))) && !(i === 2 && t > BANG && t < MORNING); if (sleeping) zzz(x, figs[i].headY - 30, t, i * 0.3); });
  // Knall-Ring
  if (t > BANG && t < BANG + 1.2) { const u = (t - BANG) / 1.2; ctx.strokeStyle = `rgba(255,200,80,${1 - u})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(X[2], figs[2].headY, 60 + u * 260, 0, 7); ctx.stroke(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Titel
  ctx.save(); ctx.textAlign = "center";
  ctx.font = "900 62px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("GLEICHE SCHLAFENSZEIT.", 540, TITLE_Y);
  ctx.font = "600 32px InterSB"; ctx.fillStyle = "rgba(230,235,245,0.8)"; ctx.fillText("3 verschiedene Gehirne:", 540, TITLE_Y + 50);
  ctx.restore();
  sfxText("*KLICK*", 300, 700, CLICK - 0.05, CLICK + 1.0, t, "#f4b740", 50);
  sfxText("KNALL!", 760, 900, BANG, BANG + 1.2, t, "#f4b740", 84);
  label(0, "SCHLÄFT NORMAL", "(alles gut)", "#e8e4f2");
  label(1, "FÄLLT IM SCHLAF", "(Einschlafzuckung)", "#7fc8ff");
  label(2, "HÖRT KNALL", "(Exploding Head)", "#ff8a5a");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 90, f.headX, f.headY - 46, p, 24);
  }
  const bp = ramp(t, 12.0, 12.3);
  if (bp > 0) NB.bubble(["…keiner hat den", "KNALL gehört??"], 760, 900, figs[2].headX, figs[2].headY - 50, bp, 34);
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), click: CLICK, jerk: [JERK1, JERK2], bang: BANG, morning: MORNING, big: 12.0 };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
