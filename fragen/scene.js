// "Wenn jemand schreibt: „Kann ich dich was fragen?“" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 14 s.
// Introvertiert (mit Herzfrequenz) / Omnivertiert / Extrovertiert.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.0;
const { ramp, clamp, lerp, back, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 410, CHAT_Y = 540, FEET = 1290, LABEL_Y = 1360, X = [215, 520, 815], S = 0.78;
const SENT = 2.0, YEAH = 5.0, NEVER = 7.5, WAIT = 9.0, CHARGER = 11.0, AGAIN = 12.6;
// Chat: [Zeit, wer ("b" bestie / "y" du / "dots"), Text, bis]
const MSGS = [[SENT, "b", "kann ich dich was fragen?"], [YEAH, "y", "ja?"], [5.5, "dots", "", NEVER], [NEVER, "b", "egal"], [WAIT, "b", "doch warte"], [10.2, "dots", "", CHARGER], [CHARGER, "b", "hast du ein Ladekabel?"], [AGAIN, "b", "ach und… kann ich dich noch was fragen?"]];
const BPM = [[0, 72], [SENT, 72], [2.6, 95], [4.0, 121], [5.0, 139], [7.0, 152], [NEVER, 152], [8.2, 99], [WAIT, 99], [WAIT + 0.4, 172], [10.8, 183], [CHARGER, 183], [11.6, 70], [AGAIN, 70], [AGAIN + 0.4, 207], [14, 211]];
const SPEECH = [
  [2.4, 4.0, 0, ["hab ich was", "falsch gemacht?"]],
  [2.7, 4.0, 1, ["…hm."]],
  [2.6, 4.0, 2, ["ooh, was denn?"]],
  [4.0, 5.4, 0, ["ist sie sauer", "auf mich?"]],
  [5.4, 7.4, 0, ["oh nein oh", "nein oh nein"]],
  [5.6, 7.4, 2, ["FRAG SCHON!!"]],
  [WAIT + 0.3, 10.9, 0, ["DOCH WARTEN?!"]],
  [WAIT + 0.4, 10.9, 2, ["WAS?!"]],
  [CHARGER + 0.4, AGAIN - 0.1, 0, ["…ein Ladekabel.", "bin 10 Jahre gealtert."]],
  [CHARGER + 0.6, AGAIN - 0.1, 2, ["DAS WAR'S?!"]],
  [AGAIN + 0.4, 14, 0, ["NICHT", "SCHON WIEDER."]],
  [AGAIN + 0.5, 14, 2, ["NEEEIN!!"]],
];
const FACE = [
  [[0, "smile"], [SENT, "shock"], [2.4, "worried"], [5.4, "shock"], [NEVER, "neutral"], [WAIT, "shock"], [CHARGER + 0.4, "tired"], [AGAIN, "shock"]],
  [[0, "smile"], [SENT, "curious"], [2.7, "neutral"], [WAIT, "shock"], [CHARGER, "neutral"], [AGAIN, "shock"]],
  [[0, "happy"], [SENT, "awe"], [5.6, "happy"], [NEVER, "neutral"], [WAIT, "shock"], [CHARGER + 0.6, "annoyed"], [AGAIN, "shock"]],
];
let T = 0;
function bpmAt(t) { for (let i = 1; i < BPM.length; i++) if (t <= BPM[i][0]) return Math.round(lerp(BPM[i - 1][1], BPM[i][1], (t - BPM[i - 1][0]) / (BPM[i][0] - BPM[i - 1][0]))); return 211; }
const panic = t => clamp(ramp(t, WAIT, WAIT + 0.3) * (1 - ramp(t, CHARGER, CHARGER + 0.4)) + ramp(t, AGAIN, AGAIN + 0.3));

function bg(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14122a"); g.addColorStop(0.55, "#201c40"); g.addColorStop(1, "#0e0c1e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const p = panic(t); if (p > 0) { ctx.fillStyle = `rgba(150,30,60,${0.35 * p})`; ctx.fillRect(0, 0, W, H); }
  for (let i = 0; i < 18; i++) { const x = 20 + i * 60, y = 500 + Math.sin(i / 17 * Math.PI) * 18; ctx.fillStyle = `rgba(255,220,170,${0.3 + 0.2 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
  // Lampe + Sofa
  ctx.fillStyle = "#e9b866"; ctx.beginPath(); ctx.moveTo(40, 990); ctx.lineTo(110, 990); ctx.lineTo(98, 950); ctx.lineTo(52, 950); ctx.fill();
  ctx.fillStyle = "#2a2440"; ctx.fillRect(72, 990, 6, 300);
  ctx.fillStyle = "#2c2650"; rr(120, 1080, 840, 200, 30); ctx.fill();
  ctx.fillStyle = "#0e0c1e"; ctx.fillRect(0, 1280, W, H);
}
function chat(t) {
  // Eingabe am Anfang
  if (t < SENT) {
    const txt = "kann ich dich was fragen?", n = Math.floor(txt.length * clamp(t / 1.6));
    ctx.save(); ctx.fillStyle = "#f2f4f8"; rr(110, CHAT_Y + 20, 860, 70, 35); ctx.fill();
    ctx.fillStyle = "#1a1d2a"; ctx.font = "700 32px InterSB"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(txt.slice(0, n) + (Math.sin(t * 10) > 0 ? "|" : ""), 140, CHAT_Y + 56);
    ctx.fillStyle = n === txt.length ? "#2f7bff" : "#c8ccd8"; ctx.beginPath(); ctx.arc(930, CHAT_Y + 55, 24, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(920, CHAT_Y + 44); ctx.lineTo(942, CHAT_Y + 55); ctx.lineTo(920, CHAT_Y + 66); ctx.fill();
    ctx.font = "700 24px InterSB"; ctx.fillStyle = "#f4b740"; ctx.textAlign = "center"; ctx.fillText("Sie ahnen nicht, was kommt…", 540, CHAT_Y + 130);
    ctx.restore(); return;
  }
  ctx.save();
  ctx.fillStyle = "rgba(10,10,24,0.55)"; rr(90, CHAT_Y - 10, 900, 400, 24); ctx.fill();
  ctx.fillStyle = "#ff6aa8"; ctx.beginPath(); ctx.arc(130, CHAT_Y + 24, 16, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "800 24px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Bestie 💕", 158, CHAT_Y + 25);
  const shown = MSGS.filter(m => t >= m[0] && !(m[1] === "dots" && t >= m[3]));
  const rowH = 58, maxRows = 5;
  const list = shown.slice(-maxRows);
  list.forEach((m, k) => {
    const y = CHAT_Y + 80 + k * rowH, p = back(ramp(t, m[0], m[0] + 0.2));
    ctx.save(); ctx.translate(m[1] === "y" ? 960 : 120, y); ctx.scale(p, p);
    if (m[1] === "dots") { ctx.fillStyle = "#e6e8f0"; rr(0, -22, 90, 44, 22); ctx.fill(); for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(40,40,60,${0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))})`; ctx.beginPath(); ctx.arc(24 + i * 21, 0, 6, 0, 7); ctx.fill(); } }
    else {
      ctx.font = "700 28px InterSB"; const w = ctx.measureText(m[2]).width + 36;
      ctx.fillStyle = m[1] === "y" ? "#2f7bff" : "#e6e8f0"; rr(m[1] === "y" ? -w : 0, -24, w, 48, 24); ctx.fill();
      ctx.fillStyle = m[1] === "y" ? "#ffffff" : "#1a1d2a"; ctx.textAlign = m[1] === "y" ? "right" : "left"; ctx.fillText(m[2], m[1] === "y" ? -18 : 18, 1);
    }
    ctx.restore();
  });
  ctx.restore();
}
function heartOnChest(f, bpm) {
  const beat = Math.pow(Math.abs(Math.sin(T * Math.PI * bpm / 60)), 6);
  const s = lerp(0.8, 1.6, clamp((bpm - 70) / 140)) * (1 + 0.25 * beat);
  NB.heart(X[0], FEET - 110, s, 1);
}
function label(i, txt, col) { ctx.save(); ctx.textAlign = "center"; ctx.font = "900 23px InterBlk"; ctx.letterSpacing = "1px"; ctx.fillStyle = col; ctx.fillText(txt, X[i], LABEL_Y); ctx.restore(); }

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(t);
  // Titel
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 48px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("WENN JEMAND SCHREIBT:", 540, TITLE_Y);
  ctx.fillStyle = "#f4b740"; ctx.font = "900 50px InterBlk"; ctx.fillText("„KANN ICH DICH WAS FRAGEN?“", 540, TITLE_Y + 60); ctx.restore();
  chat(t);
  const shake = panic(t);
  const figs = X.map((x, i) => NB.blob(x, FEET, { s: S, t, face: stateAt(FACE[i], t),
    aR: shake > 0.3 ? 165 : i === 2 && t > 2.6 && t < 4 ? 160 : i === 2 && t > 4.6 && t < 7.4 ? 60 : 10,
    aL: shake > 0.3 ? 165 : i === 2 && t > 2.6 && t < 4 ? 160 : 10, armLenR: shake > 0.3 ? 82 : 105, armLenL: shake > 0.3 ? 82 : 105,
    shiver: (i === 0 && t > SENT && t < NEVER) || shake > 0.3, sweat: i === 0 && t > 4.0 }));
  // Handy beim Extrovertierten (tippt "ja?")
  if (t > 4.4 && t < 7.4) { const h = figs[2].handR; if (h) { ctx.fillStyle = "#1a1d2a"; rr(h[0] - 18, h[1] - 50, 36, 60, 7); ctx.fill(); ctx.fillStyle = "#9fd0ff"; rr(h[0] - 14, h[1] - 45, 28, 50, 5); ctx.fill(); } }
  const bpm = bpmAt(t);
  heartOnChest(figs[0], bpm);
  label(0, "INTROVERTIERT", "#9fb7ff"); label(1, "OMNIVERTIERT", "#f4b740"); label(2, "EXTROVERTIERT", "#ff8ab0");
  // Herzfrequenz
  ctx.save(); ctx.font = "900 30px InterBlk"; ctx.textAlign = "center"; ctx.fillStyle = bpm > 140 ? "#ff4d6d" : bpm > 100 ? "#f4b740" : "#7fe08a";
  ctx.fillText(`♥ ${bpm} BPM`, X[0], LABEL_Y + 50); ctx.restore();
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 84, f.headX, f.headY - 44, p, 23);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, msgs: MSGS.map(m => [m[0], m[1]]), speech: SPEECH.map(s => s[0]), panic: [WAIT, AGAIN], charger: CHARGER };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("700 50px InterSB");
  return { duration: window.DURATION };
};
