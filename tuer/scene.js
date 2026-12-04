// "Wenn dir jemand zu früh die Tür aufhält" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 12 s.
// Introvertiert / Omnivertiert / Extrovertiert laufen auf eine Tür zu, die jemand schon aus 15 m aufhält.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, easeIO, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 410, PILL_Y = 535, DOOR_Y = 960, BAT_Y = 1455, FEET = 1330, LABEL_Y = 1400;
const X = [215, 520, 815], S = 0.78;
const START = 2.6, ARRIVE = 9.0, SECOND = 9.4;
const NAMES = [["INTROVERTIERT", "#9fb7ff"], ["OMNIVERTIERT", "#f4b740"], ["EXTROVERTIERT", "#ff8ab0"]];
const BAT = [[[0, 55], [3, 50], [5.5, 20], [8.5, 8], [10, 1]], [[0, 60], [5.5, 30], [8.5, 25]], [[0, 75], [3, 100]]];
const SPEECH = [
  [0.3, 2.6, 3, ["lass dir Zeit! 😊"]],
  [3.0, 5.3, 0, ["bitte geh", "einfach…"]],
  [3.1, 5.3, 1, ["renn ich??"]],
  [3.2, 5.3, 2, ["WIE NETT!!"]],
  [5.6, 8.8, 0, ["*Fake-Jogging*"]],
  [5.7, 8.8, 1, ["danke! danke!"]],
  [5.8, 8.8, 2, ["DANKE, LEGENDE!!"]],
  [SECOND + 0.3, 12, 3, ["lass dir Zeit! 😊"]],
  [SECOND + 0.6, 12, 0, ["…eine zweite Tür."]],
  [SECOND + 0.8, 12, 1, ["nochmal danke…"]],
  [SECOND + 1.0, 12, 2, ["WIE GEHT'S DIR?!"]],
];
const FACE = [
  [[0, "neutral"], [3.0, "worried"], [5.6, "annoyed"], [ARRIVE, "shock"], [SECOND + 0.6, "tired"]],
  [[0, "neutral"], [3.1, "shock"], [5.7, "smile"], [SECOND + 0.8, "tired"]],
  [[0, "smile"], [3.2, "happy"], [5.8, "awe"], [SECOND + 1.0, "happy"]],
];
let T = 0;
function batAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) return lerp(K[i - 1][1], K[i][1], NB.easeIO((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function distM(t) { if (t < START) return 15; if (t >= ARRIVE) return 0; return Math.round(lerp(15, 0, easeIO((t - START) / (ARRIVE - START)))); }

function corridor(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1632"); g.addColorStop(0.55, "#262046"); g.addColorStop(1, "#120f24");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Flur in Perspektive
  ctx.fillStyle = "#2e2852"; ctx.beginPath(); ctx.moveTo(0, 620); ctx.lineTo(380, 700); ctx.lineTo(380, DOOR_Y + 10); ctx.lineTo(0, 1150); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 620); ctx.lineTo(700, 700); ctx.lineTo(700, DOOR_Y + 10); ctx.lineTo(W, 1150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1e1a3a"; ctx.beginPath(); ctx.moveTo(0, 1150); ctx.lineTo(380, DOOR_Y + 10); ctx.lineTo(700, DOOR_Y + 10); ctx.lineTo(W, 1150); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  // Bilderrahmen an den Wänden (laufen vorbei)
  const walk = t < START ? 0 : t < ARRIVE ? (t - START) * 0.9 : (ARRIVE - START) * 0.9;
  for (let k = 0; k < 6; k++) {
    const u = ((k / 6 + walk * 0.25) % 1), s = lerp(0.3, 1.6, u * u);
    const yy = lerp(760, 820, u), xl = lerp(370, -40, u * u), xr = lerp(710, 1120, u * u);
    ctx.fillStyle = `rgba(150,120,90,${0.25 + 0.4 * u})`;
    ctx.fillRect(xl - 30 * s, yy - 40 * s, 60 * s, 70 * s); ctx.fillRect(xr - 30 * s, yy - 40 * s, 60 * s, 70 * s);
  }
}
function door(t, s, second) {
  ctx.save(); ctx.translate(540, DOOR_Y); ctx.scale(s, s);
  const glow = ctx.createRadialGradient(0, -110, 10, 0, -110, 240); glow.addColorStop(0, "rgba(255,230,160,0.35)"); glow.addColorStop(1, "rgba(255,230,160,0)");
  ctx.fillStyle = glow; ctx.fillRect(-260, -360, 520, 400);
  ctx.fillStyle = "#4a3a2a"; rr(-80, -230, 160, 236, 6); ctx.fill();
  ctx.fillStyle = "#ffe7a6"; ctx.fillRect(-70, -220, 140, 220);
  if (second) { ctx.fillStyle = "#4a3a2a"; rr(-32, -150, 64, 110, 4); ctx.fill(); ctx.fillStyle = "#ffe7a6"; ctx.fillRect(-27, -144, 54, 104); }
  // offenes Türblatt
  ctx.fillStyle = "#7a8aa8"; ctx.beginPath(); ctx.moveTo(70, -220); ctx.lineTo(120, -240); ctx.lineTo(120, 20); ctx.lineTo(70, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function holder(t, s, small) {
  NB.ctx = ctx;
  const x = 540 + (small ? 4 : 62) * s, y = DOOR_Y - (small ? 40 : 4) * s;
  return NB.blob(x, y, { s: (small ? 0.18 : 0.42) * s, t, col: ["#b2a0ea", "#9682d8", "#a490e0"], face: "happy", aR: 120, aL: 10 });
}
function pill(t) {
  const d = distM(t);
  const txt = `📍 ${d} m`;
  ctx.save(); ctx.font = "900 30px InterBlk"; const w = ctx.measureText(txt).width + 40;
  ctx.fillStyle = "rgba(16,12,32,0.9)"; rr(540 - w / 2, PILL_Y - 26, w, 52, 26); ctx.fill();
  ctx.strokeStyle = d === 0 ? "#4cd964" : "#f4b740"; ctx.lineWidth = 3; rr(540 - w / 2, PILL_Y - 26, w, 52, 26); ctx.stroke();
  ctx.fillStyle = d === 0 ? "#4cd964" : "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 540, PILL_Y + 2);
  ctx.restore();
}
function battery(x, y, pct, name, ncol) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  x -= 34; const w = 80, h = 32, col = pct > 60 ? "#4cd964" : pct > 25 ? "#f4b740" : "#ff4d5e";
  ctx.strokeStyle = "#f2eee8"; ctx.lineWidth = 4; rr(x - w / 2, y - h / 2, w, h, 8); ctx.stroke();
  ctx.fillStyle = "#f2eee8"; rr(x + w / 2 + 2, y - 8, 6, 16, 3); ctx.fill();
  ctx.fillStyle = col; if (pct < 8) ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(T * 6));
  rr(x - w / 2 + 6, y - h / 2 + 6, Math.max(6, (w - 12) * pct / 100), h - 12, 4); ctx.fill(); ctx.globalAlpha = 1;
  ctx.font = "900 22px InterBlk"; ctx.fillStyle = col; ctx.textAlign = "left"; ctx.fillText(`${Math.round(pct)} %`, x + w / 2 + 16, y + 1);
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  corridor(t);
  // Tür wird beim Näherkommen größer
  const k = t < START ? 0 : t < ARRIVE ? easeIO((t - START) / (ARRIVE - START)) : 1;
  const second = t >= SECOND;
  const ds = second ? lerp(1.4, 1.0, easeIO(ramp(t, SECOND, SECOND + 0.5))) : lerp(1.0, 1.4, k);
  door(t, ds, second);
  const hf = holder(t, ds, false);
  X.forEach((x, i) => battery(x, BAT_Y, batAt(BAT[i], t), NAMES[i][0], NAMES[i][1]));
  const walking = t > START && t < ARRIVE;
  const figs = X.map((x, i) => {
    const jog = i === 0 && t > 5.6 && t < ARRIVE;
    const run = i === 1 && t > 3.1 && t < 5.3;
    return NB.blob(x, FEET, { s: S, t, face: stateAt(FACE[i], t), walk: walking, ph: i * 1.3,
      aR: jog ? 120 + Math.sin(t * 16) * 20 : i === 2 && t > 3.2 ? 160 : run ? 60 : 10,
      aL: jog ? 120 - Math.sin(t * 16) * 20 : i === 2 && t > 3.2 ? 160 : 10,
      armLenR: jog ? 70 : 105, armLenL: jog ? 70 : 105, shiver: i === 0 && t > 3 && t < 5.6, sweat: i === 0 && t > 5.6, side: i === 1 && t > 3.1 && t < 5.3 ? Math.sin(t * 5) : 0 });
  });
  pill(t);
  // Titel
  ctx.save(); ctx.textAlign = "center";
  ctx.font = "900 50px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("WENN DIR JEMAND ZU FRÜH", 540, TITLE_Y);
  ctx.fillText("DIE TÜR AUFHÄLT", 540, TITLE_Y + 58); ctx.restore();
  // Namen unter den Figuren
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 23px InterBlk"; ctx.letterSpacing = "1px";
  NAMES.forEach(([n, c], i) => { ctx.fillStyle = c; ctx.fillText(n, X[i], LABEL_Y); }); ctx.restore();
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    if (who === 3) { NB.bubble(lines, 540 + 140 * ds, DOOR_Y - 260 * ds - 10, hf.headX, hf.headY - 20, p, 24); continue; }
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 84, f.headX, f.headY - 44, p, 23);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, speech: SPEECH.map(s => s[0]), start: START, arrive: ARRIVE, second: SECOND, jog: [5.6, ARRIVE] };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
