// "Seine Tastatur wusste es schon." – deutsche Version (Idee: @milo.hoodie), ohne Sprecher, 20,5 s.
// 23:52. Leo fragt "wie geht's dir so?" – die Wortvorschläge: okay · müde · sorry. Er schickt "ich bin okay, bro 👍".
"use strict";
const W = 1080, H = 1920;
window.DURATION = 20.5;
const { ramp, clamp, lerp, back, easeOut, easeIO, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const BX = 540, SEAT = 1240, CAP_Y = 1390;
const PHONE = [1.0, 12.6], LEO1 = 1.6, TYPE = [2.6, 3.6], ZOOM = [4.4, 8.4], HOVER = 9.0, PICK = 10.0, SEND = 10.9, LEO2 = 11.8;
const SUGG = ["okay", "müde", "sorry"], SUGG_T = [5.0, 5.6, 6.4];
const CAPS = [
  [4.6, 8.4, [["seine Tastatur wusste es schon.", 4.7, false]]],
  [13.8, 20.5, [["seine Tastatur kennt ihn", 13.9, false], ["besser als seine Freunde.", 14.5, false], ["tipp „ich bin“ in deine Tastatur.", 16.4, true], ["was schlägt sie vor? 👇", 16.9, true]]],
];
let T = 0;

function room(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#060a18"); g.addColorStop(0.55, "#101a34"); g.addColorStop(1, "#05070f");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) { const x = 120 + i * 76, y = 600 + Math.sin(i / 11 * Math.PI) * 22; ctx.fillStyle = `rgba(200,210,255,${0.12 + 0.1 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#0c1428"; rr(800, 680, 140, 250, 8); ctx.fill(); ctx.fillStyle = "#14203e"; rr(812, 692, 116, 226, 4); ctx.fill();
  ctx.fillStyle = "#cfd8f0"; ctx.beginPath(); ctx.arc(880, 735, 11, 0, 7); ctx.fill();
  ctx.fillStyle = "#1a0a0a"; rr(70, 1150, 130, 44, 6); ctx.fill();
  ctx.fillStyle = "#ff5a5a"; ctx.font = "700 28px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("23:52", 135, 1173);
  ctx.fillStyle = "#18244a"; rr(220, 970, 640, 300, 50); ctx.fill();
}
function sofaFront() {
  ctx.fillStyle = "#141e3c"; ctx.beginPath(); ctx.moveTo(80, 1300); ctx.quadraticCurveTo(540, 1240, 1000, 1300); ctx.lineTo(1000, 1510); ctx.lineTo(80, 1510); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#05070f"; ctx.fillRect(0, 1510, W, H);
}
function boy(t, up) {
  const x = BX, y = SEAT, hy = y - 230;
  ctx.fillStyle = "#121520"; ctx.beginPath(); ctx.moveTo(x - 120, y + 10); ctx.quadraticCurveTo(x - 130, y - 150, x, y - 170); ctx.quadraticCurveTo(x + 130, y - 150, x + 120, y + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7fa8ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, y - 150); ctx.lineTo(x - 18, y - 90); ctx.moveTo(x + 14, y - 150); ctx.lineTo(x + 18, y - 90); ctx.stroke();
  ctx.fillStyle = "#121520"; ctx.beginPath(); ctx.arc(x, hy, 92, 0, 7); ctx.fill();
  ctx.fillStyle = "#eceaf2"; ctx.beginPath(); ctx.arc(x, hy + 10, 66, 0, 7); ctx.fill();
  ctx.fillStyle = "#121520"; ctx.beginPath(); ctx.moveTo(x - 70, hy - 10); ctx.lineTo(x - 50, hy - 50); ctx.lineTo(x - 30, hy - 22); ctx.lineTo(x - 12, hy - 56); ctx.lineTo(x + 8, hy - 24); ctx.lineTo(x + 26, hy - 54); ctx.lineTo(x + 44, hy - 22); ctx.lineTo(x + 62, hy - 46); ctx.lineTo(x + 72, hy - 6); ctx.lineTo(x + 70, hy - 70); ctx.lineTo(x - 70, hy - 70); ctx.closePath(); ctx.fill();
  const down = up > 0.5 ? 6 : 0;
  ctx.fillStyle = "#121520"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 24, hy + 12 + down, 7, 9, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "#121520"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 36, hy - 8); ctx.lineTo(x - 14, hy - 14); ctx.moveTo(x + 36, hy - 8); ctx.lineTo(x + 14, hy - 14); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, hy + 52, 14, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
  // Augenringe
  ctx.strokeStyle = "rgba(90,90,140,0.4)"; ctx.lineWidth = 3; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * 24, hy + 22, 10, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  const py = lerp(y - 40, y - 110, up);
  if (up > 0.05) {
    const gl = ctx.createRadialGradient(x, py - 60, 10, x, py - 60, 260); gl.addColorStop(0, `rgba(140,180,255,${0.3 * up})`); gl.addColorStop(1, "rgba(140,180,255,0)"); ctx.fillStyle = gl; ctx.fillRect(x - 260, py - 320, 520, 520);
    ctx.fillStyle = "#0a0c12"; rr(x - 26, py - 40, 52, 80, 8); ctx.fill(); ctx.fillStyle = "#9fc0ff"; rr(x - 21, py - 34, 42, 66, 5); ctx.fill();
    ctx.fillStyle = "#121520"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 30, py + 18, 18, 14, 0, 0, 7); ctx.fill(); }
  } else {
    ctx.fillStyle = "#121520"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 50, y - 20, 18, 14, 0, 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(x + 170, y + 30); ctx.rotate(-0.2); ctx.fillStyle = "#0a0c12"; rr(-40, -14, 80, 28, 6); ctx.fill(); ctx.restore();
  }
}

// ------------------------------------------------------------ Chat + Tastatur
const CW = 780, CXL = 540 - CW / 2, CY = 515;
function chat(t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "#11162a"; rr(CXL, CY, CW, 420, 24); ctx.fill();
  ctx.fillStyle = "#3a6ad8"; ctx.beginPath(); ctx.arc(CXL + 40, CY + 34, 16, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 15px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("L", CXL + 40, CY + 35);
  ctx.font = "800 24px InterBlk"; ctx.textAlign = "left"; ctx.fillText("Leo", CXL + 68, CY + 35);
  ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(CXL, CY + 66, CW, 2);
  const bub = (txt, y, mine, p) => {
    if (p <= 0) return; ctx.save(); ctx.globalAlpha = a * clamp(p * 3);
    ctx.font = "600 24px InterSB"; const w = ctx.measureText(txt).width + 32;
    ctx.fillStyle = mine ? "#2a8a5a" : "#262e44"; rr(mine ? CXL + CW - 24 - w : CXL + 24, y - 22, w, 44, 18); ctx.fill();
    ctx.fillStyle = "#eef1f8"; ctx.textAlign = mine ? "right" : "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, mine ? CXL + CW - 40 : CXL + 40, y + 1);
    ctx.restore();
  };
  bub("yo, wie geht's dir so in letzter Zeit?", CY + 110, false, ramp(t, LEO1, LEO1 + 0.2));
  bub("ich bin okay, bro 👍", CY + 170, true, ramp(t, SEND, SEND + 0.2));
  bub("nice nice 🙌", CY + 230, false, ramp(t, LEO2, LEO2 + 0.2));
  // Eingabe
  const typed = t < TYPE[0] ? "" : t < SEND ? (t < PICK ? "ich bin".slice(0, Math.ceil(7 * clamp((t - TYPE[0]) / (TYPE[1] - TYPE[0])))) : "ich bin okay, bro 👍".slice(0, 8 + Math.ceil(11 * clamp((t - PICK) / 0.7)))) : "";
  ctx.fillStyle = "#1c2238"; rr(CXL + 20, CY + 270, CW - 40, 48, 24); ctx.fill();
  ctx.fillStyle = typed ? "#ffffff" : "#5a6280"; ctx.font = "600 22px InterSB"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(typed ? typed + (Math.sin(t * 10) > 0 ? "|" : "") : "Nachricht", CXL + 44, CY + 295);
  // Vorschlagsleiste
  if (t > TYPE[1] && t < SEND) suggestBar(CXL + 20, CY + 340, CW - 40, 52, t, 1);
  ctx.restore();
}
function suggestBar(x, y, w, h, t, big) {
  ctx.save();
  ctx.fillStyle = "#1a2036"; rr(x, y, w, h, 12); ctx.fill();
  const cw = w / 3;
  SUGG.forEach((s, i) => {
    const vis = big > 1 ? ramp(t, SUGG_T[i], SUGG_T[i] + 0.25) : 1;
    if (vis <= 0) return;
    const hov = (i === 1 && t > HOVER && t < PICK) || (i === 0 && t > PICK && t < PICK + 0.3);
    if (hov) { ctx.fillStyle = "rgba(255,255,255,0.12)"; rr(x + i * cw + 6, y + 6, cw - 12, h - 12, 10); ctx.fill(); }
    ctx.globalAlpha = vis; ctx.fillStyle = "#e8ecf6"; ctx.font = `800 ${Math.round(h * 0.46)}px InterBlk`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(s, x + i * cw + cw / 2, y + h / 2 + 2); ctx.globalAlpha = 1;
    if (i < 2) { ctx.fillStyle = "rgba(255,255,255,0.1)"; ctx.fillRect(x + (i + 1) * cw, y + 10, 2, h - 20); }
  });
  // Daumen
  if (big === 1 && t > HOVER - 0.3) {
    const tx = t < PICK ? x + cw * 1.5 : x + cw * 0.5, ty = y + h * 0.75 + (t > PICK - 0.15 && t < PICK + 0.1 ? -6 : 0);
    ctx.fillStyle = "rgba(236,234,242,0.85)"; ctx.beginPath(); ctx.ellipse(lerp(x + cw * 1.5, tx, ramp(t, PICK - 0.4, PICK - 0.1)) + 40, ty, 16, 22, -0.3, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function captions(t) {
  const c = CAPS.find(x => t >= x[0] && t < x[1]);
  if (!c) return;
  const [a, b, lines] = c, out = 1 - ramp(t, b - 0.3, b);
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  let y = CAP_Y - (lines.length - 1) * 30;
  lines.forEach(([txt, s, hl]) => {
    const p = ramp(t, s, s + 0.3) * out;
    if (p > 0) { ctx.globalAlpha = p; ctx.font = `800 ${hl ? 36 : 44}px InterBlk`; ctx.fillStyle = hl ? "#ffd23f" : "#ffffff"; ctx.fillText(txt, 540, y + (1 - p) * 8); }
    y += hl ? 56 : 64;
  });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  room(t);
  const up = ramp(t, PHONE[0] - 0.5, PHONE[0]) * (1 - ramp(t, PHONE[1], PHONE[1] + 0.4));
  boy(t, up);
  sofaFront();
  const ca = ramp(t, PHONE[0], PHONE[0] + 0.3) * (1 - ramp(t, PHONE[1] - 0.3, PHONE[1]));
  chat(t, ca);
  // Nahaufnahme der Vorschläge
  const z = ramp(t, ZOOM[0], ZOOM[0] + 0.3) * (1 - ramp(t, ZOOM[1] - 0.3, ZOOM[1]));
  if (z > 0) {
    ctx.fillStyle = `rgba(2,4,10,${0.8 * z})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = z; suggestBar(110, 900, 860, 120, t, 2); ctx.restore();
  }
  // Uhrzeit groß am Anfang
  const cp = ramp(t, 0.3, 0.7) * (1 - ramp(t, 1.4, 1.8));
  if (cp > 0) { ctx.save(); ctx.globalAlpha = cp; ctx.font = "900 70px InterBlk"; ctx.fillStyle = "#dfe6ff"; ctx.textAlign = "center"; ctx.fillText("23:52.", 540, 500); ctx.restore(); }
  const dim = ramp(t, 13.2, 14.0) * 0.55;
  if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, H); }
  captions(t);
  const fade = Math.max(1 - ramp(t, 0, 0.3), ramp(t, 20.0, 20.5));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  return { duration: window.DURATION, phone: PHONE, leo: [LEO1, LEO2], type: TYPE, sugg: SUGG_T, zoom: ZOOM, pick: PICK, send: SEND, caps: [13.9, 14.5, 16.4] };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
