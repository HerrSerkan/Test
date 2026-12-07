// "Schreib nicht deinem Ex – Nacht 23" – deutsche Version (Idee: @youandthemanimated), ohne Sprecher, 14,5 s.
// Der Chat tippt NEIN, um die Nachricht zu stoppen. Fortschritt der Nachricht über Keyframes.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 14.5;
const { ramp, clamp, lerp, back, easeIO, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const MSG = "ich liebe dich noch";
// Anteil getippt [t, 0..1]
const PROG = [[0, 0.26], [1.0, 0.37], [2.0, 0.52], [2.4, 0.78], [3.0, 0.66], [4.0, 0.44], [4.8, 0.37], [5.6, 0.44], [6.4, 0.60], [7.2, 0.78], [7.8, 0.87], [8.0, 0.95], [9.4, 0.95], [10.2, 0.13], [10.8, 0]];
const CAPS = [[0, 2.0, ["Eine Person hat 330-mal", "NEIN getippt."]], [2.0, 4.8, ["Um diese Nachricht", "zu stoppen."]], [4.8, 9.4, ["Sie kam trotzdem bis", "zum letzten Buchstaben."]], [9.4, 12.0, ["Dann hat der ganze Chat", "NEIN getippt."]]];
const NAMES = ["@mia.xo", "@jonas_k", "@lea.22", "@finn", "@sophie.m", "@ali", "@nele", "@ben.r", "@zoe", "@tim_", "@lara", "@max.o"];
const SAVED = 10.8, END = 12.0;
let T = 0;
function prog(t) { for (let i = 1; i < PROG.length; i++) if (t <= PROG[i][0]) return lerp(PROG[i - 1][1], PROG[i][1], (t - PROG[i - 1][0]) / (PROG[i][0] - PROG[i - 1][0])); return 0; }

function scene(t) {
  const p = prog(t), morning = ramp(t, SAVED, SAVED + 0.8);
  const near = p > 0.7 && t < SAVED, last = p > 0.9 && t < SAVED;
  // Top-Banner
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 22px InterBlk"; const top = "NICHT DEM EX SCHREIBEN 🙅 · NACHT 23 · REKORD 22", tw = ctx.measureText(top).width + 40;
  ctx.fillStyle = "#f4c430"; rr(540 - tw / 2, 400, tw, 40, 10); ctx.fill(); ctx.fillStyle = "#2a1a00"; ctx.fillText(top, 540, 421);
  const bTxt = t >= SAVED ? "🌙 NACHT 23 ÜBERLEBT · NEUER REKORD" : last ? "NOCH 1 BUCHSTABE! TIPP NEIN!" : near ? "FAST GESENDET! TIPP NEIN" : "TIPP ❤️ UND SCHREIB NEIN, UM DIE NACHRICHT ZU STOPPEN";
  const bCol = t >= SAVED ? "#2a8a4a" : last ? "#e8434a" : near ? "#b83a4a" : "rgba(20,24,40,0.95)";
  ctx.font = "900 24px InterBlk"; const bw = Math.max(620, ctx.measureText(bTxt).width + 50);
  ctx.fillStyle = bCol; rr(540 - bw / 2, 456, bw, 50, 14); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 2; rr(540 - bw / 2, 456, bw, 50, 14); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.fillText(bTxt, 540, 482); ctx.restore();
  // Karte
  const cx = 100, cy = 530, cw = 800, ch = 520;
  ctx.save(); rr(cx, cy, cw, ch, 26); ctx.clip();
  const g = ctx.createLinearGradient(0, cy, 0, cy + ch);
  g.addColorStop(0, `rgb(${lerp(20, 240, morning)},${lerp(28, 170, morning)},${lerp(70, 110, morning)})`); g.addColorStop(1, `rgb(${lerp(14, 200, morning)},${lerp(18, 120, morning)},${lerp(50, 80, morning)})`);
  ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, ch);
  // Mond / Sonne + Uhr
  ctx.fillStyle = morning > 0.5 ? "#ffe066" : "#f2eee0"; ctx.beginPath(); ctx.arc(cx + 60, cy + 60, 22, 0, 7); ctx.fill();
  const mins = Math.min(46 + 0, 14 + Math.floor(t * 2.3)); ctx.fillStyle = "#ffffff"; ctx.font = "800 26px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(`2:${String(mins).padStart(2, "0")} Uhr`, cx + 96, cy + 62);
  // Figur im Bett
  NB.ctx = ctx;
  NB.blob(cx + 170, cy + ch - 30, { s: 0.85, t, sit: true, col: ["#9ab8f0", "#7a98d8", "#88a8e4"], face: t >= SAVED ? "happy" : last ? "worried" : "tired", aR: 50, aL: 50, sweat: last });
  ctx.fillStyle = "#3a4a8a"; rr(cx, cy + ch - 90, 360, 90, 20); ctx.fill();
  // NEIN-Kommentare
  const flood = t > 9.4 && t < 11.6;
  const nCom = flood ? 12 : (t > 2.4 && t < 4.8) ? 6 : (t > 0.3 ? 2 : 0);
  for (let i = 0; i < nCom; i++) {
    const y = cy + 140 + i * 30 - (flood ? ((t - 9.4) * 60) % 30 : 0);
    if (y > cy + ch - 120) break;
    ctx.globalAlpha = 0.95; ctx.fillStyle = "#ffffff"; ctx.font = "800 16px InterBlk"; const tx = `${NAMES[(i + Math.floor(t * 3)) % NAMES.length]} NEIN`, w = ctx.measureText(tx).width + 20;
    rr(cx + 20, y - 12, w, 24, 12); ctx.fill(); ctx.fillStyle = "#1a1d2a"; ctx.fillText(tx, cx + 30, y + 1); ctx.globalAlpha = 1;
  }
  ctx.restore();
  // Handy-Chat rechts
  const px = cx + 365, py = cy + 30, pw = 410, ph = 460;
  ctx.fillStyle = "#151a2e"; rr(px, py, pw, ph, 22); ctx.fill();
  if (near || last) { ctx.strokeStyle = last ? "#ff4d5e" : "#c8506a"; ctx.lineWidth = 4 + Math.abs(Math.sin(t * 8)) * 3; rr(px, py, pw, ph, 22); ctx.stroke(); }
  if (t >= SAVED) { ctx.strokeStyle = "#4cd964"; ctx.lineWidth = 4; rr(px, py, pw, ph, 22); ctx.stroke(); }
  ctx.fillStyle = "#8a8ea0"; ctx.beginPath(); ctx.arc(px + 40, py + 40, 18, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "800 24px InterBlk"; ctx.textAlign = "left"; ctx.fillText("Der Ex ❤️", px + 70, py + 34);
  ctx.fillStyle = "#8a8ea0"; ctx.font = "600 16px InterSB"; ctx.fillText("zuletzt online: kürzlich", px + 70, py + 56);
  ctx.fillStyle = "#6a7086"; ctx.font = "600 17px InterSB"; ctx.fillText("Kann nicht schlafen. Scrolle alte Fotos…", px + 24, py + 104);
  // Entwurf
  const n = Math.round(MSG.length * p);
  ctx.fillStyle = t >= SAVED ? "#3a4a6a" : last ? "#a83a4a" : "#2f5ad8"; rr(px + 24, py + 150, pw - 48, 76, 18); ctx.fill();
  ctx.font = "900 32px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const typed = MSG.slice(0, n), rest = MSG.slice(n), w1 = ctx.measureText(typed).width;
  ctx.fillStyle = "#ffffff"; ctx.fillText(typed, px + 44, py + 189); ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillText(rest, px + 44 + w1, py + 189);
  if (t < SAVED && Math.sin(t * 10) > 0) { ctx.fillStyle = "#ffffff"; ctx.fillRect(px + 44 + w1 + 2, py + 170, 3, 38); }
  // Fortschritt
  const col = p > 0.7 ? "#ff4d5e" : p > 0.45 ? "#f4c430" : "#4cd964";
  ctx.fillStyle = "rgba(255,255,255,0.1)"; rr(px + 24, py + 260, pw - 120, 24, 12); ctx.fill();
  ctx.fillStyle = col; rr(px + 24, py + 260, Math.max(12, (pw - 120) * p), 24, 12); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "800 18px InterBlk"; ctx.fillText(t >= SAVED ? "Text gelöscht ✓" : last ? "1 Buchstabe übrig…" : `${Math.round(p * 100)} % getippt`, px + 34, py + 273);
  ctx.fillStyle = last ? "#ff4d5e" : "#2f7bff"; ctx.beginPath(); ctx.arc(px + pw - 54, py + 272, 24, 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(px + pw - 62, py + 261); ctx.lineTo(px + pw - 42, py + 272); ctx.lineTo(px + pw - 62, py + 283); ctx.fill();
  if (t > 4.6 && t < SAVED) { ctx.fillStyle = "#f4c430"; ctx.font = "800 18px InterBlk"; ctx.fillText("⚡ tippt schneller!", px + 24, py + 330); }
  // Untertitel unter der Szene
  const c = CAPS.find(x => t >= x[0] && t < x[1]);
  if (c) {
    const a = ramp(t, c[0], c[0] + 0.25) * (1 - ramp(t, c[1] - 0.2, c[1]));
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.font = "900 46px InterBlk";
    c[2].forEach((line, i) => { const parts = line.split(/(NEIN|letzten Buchstaben)/); let tot = parts.reduce((s, x) => s + ctx.measureText(x).width, 0), x = 540 - tot / 2; ctx.textAlign = "left"; for (const part of parts) { ctx.fillStyle = part === "NEIN" ? "#f4c430" : part === "letzten Buchstaben" ? "#ff6a7a" : "#ffffff"; ctx.fillText(part, x, 1150 + i * 58); x += ctx.measureText(part).width; } });
    ctx.restore();
  }
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0a0c16"); g.addColorStop(0.5, "#141828"); g.addColorStop(1, "#08090f");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, 110); scene(t); ctx.restore();
  const e = ramp(t, END, END + 0.4);
  if (e > 0) {
    ctx.fillStyle = `rgba(6,8,14,${0.85 * e})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = e; ctx.textAlign = "center"; ctx.font = "900 56px InterBlk";
    ctx.fillStyle = "#ffffff"; ctx.fillText("Hättest DU", 540, 860); ctx.fillStyle = "#f4c430"; ctx.fillText("NEIN getippt?", 540, 930);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 44px InterBlk"; ctx.fillText("Wir spielen es LIVE 🔴", 540, 1010); ctx.restore();
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, near: 2.0, last: 8.0, flood: 9.4, saved: SAVED, end: END, caps: CAPS.map(c => c[0]) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
