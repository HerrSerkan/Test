// "Freitagabend." – deutsche Version (Idee: @milo.hoodie), ohne Sprecher, 35,5 s.
// Er fragt in der Gruppe, ob jemand Zeit hat. 6 sehen es, keiner antwortet. "Wenn sich jemand meldet, antworte."
"use strict";
const W = 1080, H = 1920;
window.DURATION = 35.5;
const { ramp, clamp, lerp, back, easeOut, easeIO, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const BX = 540, SEAT = 1230, CAP_Y = 1360;
const CHAT = [[1.5, 10.2], [12.0, 14.6], [15.2, 23.2]];
const TYPE = [3.0, 4.8], SEND = 5.0, SEEN0 = 6.0, ZOOM = [8.3, 9.7], NEWMSG = 16.0, DEL = [20.4, 21.6], GONE = 22.0;
const CLOCK = [[0, "19:42"], [10.5, "19:58"], [12, "20:21"], [15, "20:33"]];
const MY = "hat jemand am Wochenende Zeit? 🙂";
const OLD = [["Leon", "#8a6aff", "wer zockt heute Abend?"], ["Ben", "#ff8a3a", "ich"], ["Tim", "#3ac8ff", "ich"], ["Jonas", "#ff5a8a", "😂😂 same"]];
const NEW = [["Leon", "#8a6aff", "[Pizza]"], ["Ben", "#ff8a3a", "😂😂"], ["Tim", "#3ac8ff", "LMAOO"], ["Jonas", "#ff5a8a", "💀💀"], ["Ben", "#ff8a3a", "bro ich heul"], ["Leon", "#8a6aff", "wer ist heute Abend dabei?"]];
const CAPS = [
  [0.5, 3.0, [["Freitagabend.", 0.5, false]]],
  [10.5, 15.0, [["Er hat immer wieder nachgeschaut.", 10.6, false]]],
  [25.8, 29.4, [["er hat gefragt.", 25.8, false], ["6 Leute haben's gesehen.", 26.6, false], ["keiner hat geantwortet.", 27.4, true]]],
  [29.8, 35.5, [["wenn sich jemand meldet,", 29.9, false], ["antworte.", 30.6, false], ["man weiß nie, wie lange es gedauert hat,", 31.3, true], ["bis er sich getraut hat zu fragen.", 31.6, true]]],
];
let T = 0;
const stateAt = (L, t) => { let v = L[0][1]; for (const [a, s] of L) if (t >= a) v = s; return v; };
const inChat = t => CHAT.some(([a, b]) => t >= a && t < b);

function room(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0a1418"); g.addColorStop(0.55, "#132a30"); g.addColorStop(1, "#081014");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Lichterkette oben
  for (let i = 0; i < 12; i++) { const x = 120 + i * 76, y = 560 + Math.sin(i / 11 * Math.PI) * 24; ctx.fillStyle = `rgba(255,230,170,${0.25 + 0.2 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
  // Fenster rechts, Tür
  ctx.fillStyle = "#0e2026"; rr(800, 640, 140, 260, 8); ctx.fill(); ctx.fillStyle = "#16303a"; rr(812, 652, 116, 236, 4); ctx.fill();
  ctx.fillStyle = "#cfd8dc"; ctx.beginPath(); ctx.arc(880, 700, 12, 0, 7); ctx.fill();
  // Lampe + Uhr links
  ctx.fillStyle = "#3a2a1a"; rr(90, 1110, 90, 120, 8); ctx.fill();
  ctx.fillStyle = "#e9b866"; ctx.beginPath(); ctx.moveTo(100, 1060); ctx.lineTo(170, 1060); ctx.lineTo(158, 1020); ctx.lineTo(112, 1020); ctx.closePath(); ctx.fill();
  const lg = ctx.createRadialGradient(135, 1060, 5, 135, 1080, 220); lg.addColorStop(0, "rgba(255,200,120,0.25)"); lg.addColorStop(1, "rgba(255,200,120,0)"); ctx.fillStyle = lg; ctx.fillRect(0, 860, 400, 420);
  ctx.fillStyle = "#1a0a0a"; rr(70, 1150, 130, 44, 6); ctx.fill();
  ctx.fillStyle = "#ff5a5a"; ctx.font = "700 28px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(stateAt(CLOCK, t), 135, 1173);
  // Sofa-Rückenlehne
  ctx.fillStyle = "#1e4048"; rr(220, 960, 640, 300, 50); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.04)"; rr(220, 960, 640, 30, 15); ctx.fill();
}
function sofaFront() {
  ctx.fillStyle = "#1a3a42"; ctx.beginPath(); ctx.moveTo(80, 1290); ctx.quadraticCurveTo(540, 1230, 1000, 1290); ctx.lineTo(1000, 1500); ctx.lineTo(80, 1500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#081014"; ctx.fillRect(0, 1500, W, H);
}
// Junge mit Kapuze. phoneUp 0..1, mood: sad/neutral/hope
function boy(t, phoneUp, mood) {
  const x = BX, y = SEAT;
  ctx.save();
  // Körper (Hoodie)
  ctx.fillStyle = "#14171f"; ctx.beginPath(); ctx.moveTo(x - 120, y + 10); ctx.quadraticCurveTo(x - 130, y - 150, x, y - 170); ctx.quadraticCurveTo(x + 130, y - 150, x + 120, y + 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e9c46a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, y - 150); ctx.lineTo(x - 18, y - 90); ctx.moveTo(x + 14, y - 150); ctx.lineTo(x + 18, y - 90); ctx.stroke();
  // Kapuze + Gesicht
  const hy = y - 230;
  ctx.fillStyle = "#14171f"; ctx.beginPath(); ctx.arc(x, hy, 92, 0, 7); ctx.fill();
  ctx.fillStyle = "#f2eee6"; ctx.beginPath(); ctx.arc(x, hy + 10, 66, 0, 7); ctx.fill();
  ctx.fillStyle = "#14171f"; ctx.beginPath(); ctx.moveTo(x - 70, hy - 10); ctx.lineTo(x - 50, hy - 50); ctx.lineTo(x - 30, hy - 22); ctx.lineTo(x - 12, hy - 56); ctx.lineTo(x + 8, hy - 24); ctx.lineTo(x + 26, hy - 54); ctx.lineTo(x + 44, hy - 22); ctx.lineTo(x + 62, hy - 46); ctx.lineTo(x + 72, hy - 6); ctx.lineTo(x + 70, hy - 70); ctx.lineTo(x - 70, hy - 70); ctx.closePath(); ctx.fill();
  // Augen, Brauen, Mund
  const lookDown = phoneUp > 0.5 ? 6 : 0;
  ctx.fillStyle = "#14171f"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 24, hy + 12 + lookDown, 7, 9, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "#14171f"; ctx.lineWidth = 4; ctx.lineCap = "round";
  if (mood === "sad") { ctx.beginPath(); ctx.moveTo(x - 36, hy - 8); ctx.lineTo(x - 14, hy - 14); ctx.moveTo(x + 36, hy - 8); ctx.lineTo(x + 14, hy - 14); ctx.stroke(); ctx.beginPath(); ctx.arc(x, hy + 52, 14, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  else if (mood === "hope") { ctx.beginPath(); ctx.arc(x, hy + 34, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x - 12, hy + 46); ctx.lineTo(x + 12, hy + 46); ctx.stroke(); }
  // Hände + Handy
  const py = lerp(y - 40, y - 110, phoneUp);
  if (phoneUp > 0.05) {
    const g = ctx.createRadialGradient(x, py - 60, 10, x, py - 60, 260); g.addColorStop(0, `rgba(140,200,255,${0.28 * phoneUp})`); g.addColorStop(1, "rgba(140,200,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - 260, py - 320, 520, 520);
    ctx.fillStyle = "#0a0c12"; rr(x - 26, py - 40, 52, 80, 8); ctx.fill(); ctx.fillStyle = "#9fd0ff"; rr(x - 21, py - 34, 42, 66, 5); ctx.fill();
    ctx.fillStyle = "#14171f"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 30, py + 18, 18, 14, 0, 0, 7); ctx.fill(); }
  } else {
    ctx.fillStyle = "#14171f"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 50, y - 20, 18, 14, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  // Handy auf dem Sofa, wenn weggelegt
  if (phoneUp <= 0.05 && t > 9.5) { ctx.save(); ctx.translate(x + 170, y + 30); ctx.rotate(-0.2); ctx.fillStyle = "#0a0c12"; rr(-40, -14, 80, 28, 6); ctx.fill(); ctx.restore(); }
}

// ------------------------------------------------------------ Gruppenchat
const CW = 760, CXL = 540 - CW / 2, CY = 520, CH = 420;
function msgRow(y, name, col, txt, mine, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  if (txt === "[Pizza]") {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(CXL + 40, y + 50, 14, 0, 7); ctx.fill();
    ctx.fillStyle = "#e9dcc4"; rr(CXL + 66, y, 220, 120, 10); ctx.fill();
    ctx.fillStyle = "#8a8a9a"; ctx.beginPath(); ctx.arc(CXL + 120, y + 64, 30, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(CXL + 96, y + 44); ctx.lineTo(CXL + 104, y + 20); ctx.lineTo(CXL + 116, y + 38); ctx.moveTo(CXL + 124, y + 38); ctx.lineTo(CXL + 136, y + 20); ctx.lineTo(CXL + 144, y + 44); ctx.fill();
    ctx.fillStyle = "#e86a2a"; rr(CXL + 170, y + 50, 90, 50, 6); ctx.fill();
    ctx.fillStyle = "#cfd6e0"; ctx.font = "600 16px InterSB"; ctx.textAlign = "left"; ctx.fillText("wir warten auf die Pizza 🍕", CXL + 70, y + 140);
    ctx.restore(); return 150;
  }
  ctx.font = "600 22px InterSB"; const w = ctx.measureText(txt).width + 30;
  if (mine) {
    ctx.fillStyle = "#2a8a5a"; rr(CXL + CW - 30 - w, y, w, 44, 16); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(txt, CXL + CW - 45, y + 23);
  } else {
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(CXL + 40, y + 26, 14, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.font = "700 15px InterSB"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(name, CXL + 70, y + 2);
    ctx.font = "600 22px InterSB"; ctx.fillStyle = "#2a3040"; rr(CXL + 66, y + 8, w, 40, 14); ctx.fill();
    ctx.fillStyle = "#e6eaf0"; ctx.textBaseline = "middle"; ctx.fillText(txt, CXL + 81, y + 29);
  }
  ctx.restore();
  return mine ? 58 : 66;
}
function chat(t, alpha) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  // Zoom auf "Gesehen von 6"
  const z = ramp(t, ZOOM[0], ZOOM[0] + 0.4) * (1 - ramp(t, ZOOM[1] - 0.3, ZOOM[1]));
  if (z > 0) { ctx.translate(540, 760); const s = 1 + 0.55 * easeIO(z); ctx.scale(s, s); ctx.translate(-lerp(540, 700, easeIO(z)), -lerp(760, 830, easeIO(z))); }
  ctx.fillStyle = "#121620"; rr(CXL, CY, CW, CH, 26); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.1)"; ctx.lineWidth = 2; rr(CXL, CY, CW, CH, 26); ctx.stroke();
  ctx.save(); rr(CXL, CY, CW, CH, 26); ctx.clip();
  // Nachrichten-Verlauf (scrollt nach oben, wenn neue kommen)
  const newCount = t < NEWMSG ? 0 : Math.min(NEW.length, Math.floor((t - NEWMSG) / 0.55) + 1);
  const deleteDone = t >= GONE;
  let rows = [];
  OLD.forEach(m => rows.push({ kind: "msg", m }));
  rows.push({ kind: "sep" });
  if (t >= SEND) rows.push({ kind: "mine" });
  for (let i = 0; i < newCount; i++) rows.push({ kind: "msg", m: NEW[i], i });
  const heights = rows.map(r => r.kind === "sep" ? 40 : r.kind === "mine" ? 92 : r.m[2] === "[Pizza]" ? 170 : 66);
  const total = heights.reduce((a, b) => a + b, 0), avail = CH - 64 - 80;
  const full = Math.max(0, total - avail);
  const mineIdx = rows.findIndex(r => r.kind === "mine");
  const mineTop = mineIdx < 0 ? 0 : heights.slice(0, mineIdx).reduce((a, b) => a + b, 0);
  const back2 = Math.min(full, Math.max(0, mineTop - 120));
  let y = CY + 84 - lerp(full, back2, NB.easeIO(ramp(t, 19.8, 20.3)));
  rows.forEach((r, k) => {
    if (r.kind === "sep") { ctx.fillStyle = "#6a7286"; ctx.font = "600 16px InterSB"; ctx.textAlign = "center"; ctx.fillText("Heute", 540, y + 18); }
    else if (r.kind === "mine") {
      if (deleteDone) { ctx.fillStyle = "#6a7286"; ctx.font = "italic 600 20px InterSB"; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText("🚫 Du hast diese Nachricht gelöscht", CXL + CW - 40, y + 22); }
      else {
        const p = back(ramp(t, SEND, SEND + 0.25));
        ctx.save(); ctx.translate(CXL + CW - 30, y); ctx.scale(p, p); ctx.translate(-(CXL + CW - 30), -y); msgRow(y, "", "", MY, true); ctx.restore();
        const seen = Math.max(0, Math.min(6, Math.floor((t - SEEN0) / 0.4) + 1));
        if (t > SEEN0) {
          ctx.fillStyle = "#8a92a6"; ctx.font = "600 17px InterSB"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
          const cols = ["#8a6aff", "#ff8a3a", "#3ac8ff", "#ff5a8a", "#ffd23f", "#4cd964"];
          for (let i = 0; i < seen; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(CXL + CW - 44 - i * 18, y + 66, 8, 0, 7); ctx.fill(); }
          ctx.fillStyle = "#8a92a6"; ctx.fillText(`Gesehen von ${seen}`, CXL + CW - 52 - seen * 18, y + 67);
        }
      }
    } else {
      const a = r.i !== undefined ? ramp(t, NEWMSG + r.i * 0.55, NEWMSG + r.i * 0.55 + 0.2) : 1;
      msgRow(y, r.m[0], r.m[1], r.m[2], false, a);
    }
    y += heights[k];
  });
  // Kopfzeile
  ctx.fillStyle = "#181e2a"; ctx.fillRect(CXL, CY, CW, 64);
  ["#8a6aff", "#ff8a3a", "#3ac8ff"].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(CXL + 40 + i * 18, CY + 32, 14, 0, 7); ctx.fill(); });
  ctx.fillStyle = "#ffffff"; ctx.font = "800 24px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("die Jungs", CXL + 104, CY + 26);
  ctx.fillStyle = "#8a92a6"; ctx.font = "600 15px InterSB"; ctx.fillText("Leon, Ben, Tim, Jonas, Max, Ali, Du", CXL + 104, CY + 48);
  // Eingabezeile
  ctx.fillStyle = "#181e2a"; ctx.fillRect(CXL, CY + CH - 70, CW, 70);
  ctx.fillStyle = "#232a38"; rr(CXL + 20, CY + CH - 56, CW - 110, 42, 21); ctx.fill();
  const typed = t > TYPE[0] && t < SEND ? MY.slice(0, Math.floor(MY.length * clamp((t - TYPE[0]) / (TYPE[1] - TYPE[0])))) : "";
  ctx.fillStyle = typed ? "#ffffff" : "#6a7286"; ctx.font = "600 20px InterSB"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(typed ? typed + (Math.sin(t * 10) > 0 ? "|" : "") : "Nachricht", CXL + 40, CY + CH - 34);
  ctx.fillStyle = "#2a8a5a"; ctx.beginPath(); ctx.arc(CXL + CW - 46, CY + CH - 35, 22, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(CXL + CW - 54, CY + CH - 46); ctx.lineTo(CXL + CW - 34, CY + CH - 35); ctx.lineTo(CXL + CW - 54, CY + CH - 24); ctx.fill();
  ctx.restore();
  // Löschen-Dialog
  const dp = ramp(t, DEL[0], DEL[0] + 0.2) * (1 - ramp(t, GONE - 0.15, GONE));
  if (dp > 0) {
    ctx.fillStyle = `rgba(0,0,0,${0.5 * dp})`; rr(CXL, CY, CW, CH, 26); ctx.fill();
    ctx.save(); ctx.globalAlpha = alpha * dp; ctx.translate(540, CY + CH / 2); const s = back(dp); ctx.scale(s, s);
    ctx.fillStyle = "#232a38"; rr(-260, -130, 520, 260, 20); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "800 26px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Nachricht löschen?", -230, -90);
    const pressed = t > DEL[1];
    ctx.fillStyle = pressed ? "rgba(255,80,90,0.25)" : "rgba(0,0,0,0)"; rr(-240, -60, 480, 50, 10); ctx.fill();
    ctx.fillStyle = "#ff5a6a"; ctx.font = "700 22px InterSB"; ctx.fillText("Für alle löschen", -220, -35);
    ctx.fillStyle = "#cfd6e0"; ctx.fillText("Für mich löschen", -220, 20); ctx.fillText("Abbrechen", -220, 75);
    ctx.restore();
  }
  ctx.restore();
}

function captions(t) {
  const c = CAPS.find(x => t >= x[0] && t < x[1]);
  if (!c) return;
  const [a, b, lines] = c;
  const out = 1 - ramp(t, b - 0.3, b);
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  let y = CAP_Y - (lines.length - 1) * 30;
  lines.forEach(([txt, s, hl]) => {
    const p = ramp(t, s, s + 0.3) * out;
    if (p > 0) {
      ctx.globalAlpha = p; ctx.font = `800 ${hl ? 38 : 40}px InterBlk`;
      if (hl) { const w = ctx.measureText(txt).width + 26; ctx.fillStyle = "#c8f03c"; rr(540 - w / 2, y - 26, w * Math.min(1, ramp(t, s, s + 0.4) * 1.2), 52, 6); ctx.fill(); ctx.fillStyle = "#14200a"; }
      else ctx.fillStyle = "#ffffff";
      ctx.fillText(txt, 540, y + 2);
    }
    y += 62;
  });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  room(t);
  const up = CHAT.reduce((m, [a, b]) => Math.max(m, ramp(t, a - 0.5, a) * (1 - ramp(t, b, b + 0.4))), 0);
  const mood = t < 1.5 ? "sad" : t < 6.5 ? "hope" : t < 9 ? "neutral" : "sad";
  boy(t, up, mood);
  sofaFront();
  const ca = CHAT.reduce((m, [a, b]) => Math.max(m, ramp(t, a, a + 0.3) * (1 - ramp(t, b - 0.3, b))), 0);
  chat(t, ca);
  // Abdunkeln am Ende
  const dim = ramp(t, 25.2, 26.2) * 0.55 + ramp(t, 29.4, 30) * 0.2;
  if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim})`; ctx.fillRect(0, 0, W, H); }
  captions(t);
  const fade = Math.max(1 - ramp(t, 0, 0.4), ramp(t, 35.0, 35.5));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  return { duration: window.DURATION, chatOn: CHAT.map(c => c[0]), chatOff: CHAT.map(c => c[1]), type: TYPE, send: SEND, seen: Array.from({ length: 6 }, (_, i) => SEEN0 + i * 0.4),
    newmsg: NEW.map((_, i) => NEWMSG + i * 0.55), del: DEL, gone: GONE, caps: [25.8, 26.6, 27.4, 29.9, 30.6, 31.3] };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
