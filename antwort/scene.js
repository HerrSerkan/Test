// "Du antwortest in 3 Sekunden. Schau, wie lange SIE brauchen." – deutsche Version (Idee: @youandthemanimated), ohne Sprecher, 61,5 s.
// Oben SIE (graue Figur), unten DU (blaue Figur), dazwischen der Timer.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 61.5;
const { ramp, clamp, lerp, back, easeOut, stateAt, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const PX = 80, PW = 820, CX = PX + PW / 2;
const TOP = { y: 575, h: 300 }, BOT = { y: 965, h: 420 }, TIMER_Y = 920, HEAD_Y = 420;
const HEADS = [
  [0, 5, ["Du antwortest in 3 Sekunden.", "Schau, wie lange SIE brauchen."], ["#ffffff", "#ffffff"]],
  [5, 9.6, ["Jetzt schau IHNEN zu."], ["#ffffff"]],
  [10, 15.5, ["10 Minuten.", "Sie haben's gesehen."], ["#ffd23f", "#ffffff"]],
  [15.5, 21.5, ["1 Stunde.", "Sie sind online."], ["#ffd23f", "#ffffff"]],
  [21.5, 28.6, ["5 Stunden.", "Sie haben eine Story gepostet."], ["#ffd23f", "#ffffff"]],
  [29, 35, ["1 Tag.", "Du hättest fast „?“ geschickt."], ["#ffd23f", "#ffffff"]],
  [35.5, 42.6, ["2 Tage.", "Sie haben 12 Beiträge geliked."], ["#ffd23f", "#ffffff"]],
  [43, 48.2, ["3 Tage.", "Endlich…"], ["#ffd23f", "#ffffff"]],
  [48.4, 50, ["3 Tage, 4 Stunden."], ["#ff6070"]],
  [55, 58, ["Und du?"], ["#ffffff"]],
  [58, 60, ["3 Sekunden.", "Schon wieder."], ["#4cd964", "#ffffff"]],
];
// Timer: [t, Sekunden]
const TK = [[0, 0.2], [3.0, 3.0], [5.0, 3.0], [5.01, 0], [6.5, 0], [7.0, 2], [7.5, 21], [8.0, 45], [8.5, 59], [9.0, 240], [9.5, 540], [10, 600], [15.0, 3540], [15.5, 3600],
  [21.0, 17400], [21.5, 18000], [28.5, 85800], [29, 86400], [35, 86400 + 23 * 3600], [35.5, 2 * 86400], [42.5, 2 * 86400 + 23 * 3600], [43, 3 * 86400], [48.4, 3 * 86400 + 4 * 3600], [55, 3 * 86400 + 4 * 3600], [55.01, 0.2], [58, 3.0], [62, 3.0]];
let T = 0;

function timerVal(t) { for (let i = 1; i < TK.length; i++) if (t <= TK[i][0]) { const a = TK[i - 1], b = TK[i]; return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])); } return 3; }
function fmt(s) {
  if (s < 60) return s < 10 && s % 1 !== 0 ? `${s.toFixed(1).replace(".", ",")} Sek.` : `${Math.round(s)} Sek.`;
  if (s < 3600) return `${Math.floor(s / 60)} Min.`;
  if (s < 86400) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 600) * 10; return m ? `${h} Std. ${m} Min.` : `${h} Std.`; }
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  return `${d} ${d === 1 ? "Tag" : "Tage"}${h ? ` ${h} Std.` : ""}`;
}
// Nacht-Anteil (0 Tag, 1 Nacht) – Tageszyklus in den langen Abschnitten
function night(t) {
  const s = timerVal(t);
  if (t < 21.5 || (t > 48.4)) return 0;
  const hour = (14 + s / 3600) % 24;          // Nachricht um ca. 14 Uhr geschickt
  return clamp(hour > 20 || hour < 6 ? 1 : hour > 18 ? (hour - 18) / 2 : hour < 8 ? (8 - hour) / 2 : 0);
}

function panelFrame(p, label, col) {
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 20;
  ctx.fillStyle = col; rr(PX, p.y, PW, p.h, 22); ctx.fill(); ctx.restore();
  return () => {
    ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 3; rr(PX, p.y, PW, p.h, 22); ctx.stroke();
    ctx.fillStyle = "rgba(20,24,40,0.85)"; rr(PX + 18, p.y + 16, label.length * 17 + 30, 36, 10); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.font = "900 22px InterBlk"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(label, PX + 33, p.y + 35);
  };
}
function windowBox(x, y, w, h, n) {
  ctx.fillStyle = "#ffffff"; rr(x - 8, y - 8, w + 16, h + 16, 6); ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, `rgb(${lerp(140, 20, n)},${lerp(200, 26, n)},${lerp(240, 60, n)})`); sky.addColorStop(1, `rgb(${lerp(200, 40, n)},${lerp(230, 40, n)},${lerp(250, 80, n)})`);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  if (n < 0.5) { ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(x + w * 0.75, y + h * 0.3, 16, 0, 7); ctx.fill(); }
  else { ctx.fillStyle = "#f2eee0"; ctx.beginPath(); ctx.arc(x + w * 0.7, y + h * 0.3, 13, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x + w / 2 - 3, y, 6, h);
}
function phone(x, y, s, lit) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit) { const g = ctx.createRadialGradient(0, -20, 5, 0, -20, 160); g.addColorStop(0, "rgba(180,220,255,0.35)"); g.addColorStop(1, "rgba(180,220,255,0)"); ctx.fillStyle = g; ctx.fillRect(-160, -180, 320, 320); }
  ctx.fillStyle = "#1a1d2a"; rr(-26, -44, 52, 84, 9); ctx.fill();
  ctx.fillStyle = lit ? "#bfe0ff" : "#2a3048"; rr(-20, -36, 40, 68, 6); ctx.fill();
  ctx.restore();
}
function chatBubble(txt, x, y, mine, p, small) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(Math.min(1, p * 1.3)); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = `800 ${small ? 20 : 26}px InterBlk`; const w = ctx.measureText(txt).width + 30, h = small ? 36 : 46;
  ctx.fillStyle = mine ? "#2f7bff" : "#ffffff"; rr(mine ? -w : 0, -h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = mine ? "#ffffff" : "#1a1d2a"; ctx.textAlign = mine ? "right" : "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, mine ? -15 : 15, 1);
  ctx.restore();
}
function typing(x, y, p, mine) {
  if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = mine ? "#2f7bff" : "#ffffff"; rr(mine ? x - 80 : x, y - 20, 80, 40, 20); ctx.fill();
  for (let k = 0; k < 3; k++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(T * 6 + k)); ctx.fillStyle = mine ? `rgba(255,255,255,${a})` : `rgba(40,40,60,${a})`; ctx.beginPath(); ctx.arc((mine ? x - 80 : x) + 22 + k * 18, y, 5, 0, 7); ctx.fill(); }
  ctx.restore();
}
const win = (t, a, b) => ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.2, b));

function themPanel(t) {
  const n = night(t);
  const done = panelFrame(TOP, "SIE", "#dfe8e0");
  ctx.save(); rr(PX, TOP.y, PW, TOP.h, 22); ctx.clip();
  const wall = ctx.createLinearGradient(0, TOP.y, 0, TOP.y + TOP.h); wall.addColorStop(0, "#e8f0e6"); wall.addColorStop(1, "#cfdccc");
  ctx.fillStyle = wall; ctx.fillRect(PX, TOP.y, PW, TOP.h);
  windowBox(CX + 150, TOP.y + 40, 200, 150, n);
  // Pflanze, Lampe, Boden
  ctx.fillStyle = "#c8784a"; rr(PX + 70, TOP.y + 220, 60, 50, 8); ctx.fill();
  ctx.fillStyle = "#4caf50"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(PX + 100 + (k - 2) * 16, TOP.y + 200 - Math.abs(k - 2) * -6, 12, 34, (k - 2) * 0.4, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#e9c46a"; rr(PX + PW - 110, TOP.y + 170, 50, 30, 6); ctx.fill(); ctx.fillStyle = "#8a6a4a"; ctx.fillRect(PX + PW - 88, TOP.y + 200, 6, 70);
  ctx.fillStyle = "#b8c4b4"; ctx.fillRect(PX, TOP.y + TOP.h - 30, PW, 30);
  NB.ctx = ctx;
  const liking = t > 36 && t < 42.5, happy = (t > 15.5 && t < 21.5) || liking;
  const face = t < 3 ? "smile" : happy ? "happy" : t > 48.4 && t < 50 ? "neutral" : t > 43 ? "neutral" : "neutral";
  const f = NB.blob(CX, TOP.y + TOP.h - 26, { s: 0.5, t, col: ["#a8acb8", "#8e92a0", "#9a9eac"], face, aR: 40, aL: 40, side: 0.2 });
  phone(CX + 2, TOP.y + TOP.h - 80, 0.7, true);
  // Benachrichtigung (rot) während Sie Ihre Nachricht ignorieren
  if (t > 6.6 && t < 48.4) { ctx.fillStyle = "#ff3b4a"; ctx.beginPath(); ctx.arc(CX + 24, TOP.y + TOP.h - 108, 9, 0, 7); ctx.fill(); }
  if (n > 0) { ctx.fillStyle = `rgba(10,14,40,${0.45 * n})`; ctx.fillRect(PX, TOP.y, PW, TOP.h); phone(CX + 2, TOP.y + TOP.h - 80, 0.7, true); }
  // Sprechblasen / Aktivität
  chatBubble("hey", CX + 50, TOP.y + 70, false, win(t, 0, 5));
  if (t > 15.5 && t < 21.5) {
    ctx.fillStyle = "rgba(20,24,40,0.85)"; rr(PX + PW - 190, TOP.y + 16, 170, 36, 10); ctx.fill();
    ctx.fillStyle = "#4cd964"; ctx.beginPath(); ctx.arc(PX + PW - 170, TOP.y + 34, 7, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 20px InterBlk"; ctx.textAlign = "left"; ctx.fillText("jetzt aktiv", PX + PW - 156, TOP.y + 35);
    ["omg hör auf 😂", "hahaha", "neeein 😂", "lol"].forEach((m, i) => { const a = 16 + i * 1.3; const side = i % 2 ? 1 : -1; chatBubble(m, CX + side * 120, TOP.y + 90 + (i % 2) * 40, side < 0, win(t, a, a + 1.4), true); });
  }
  if (t > 22 && t < 28.6) {
    const p = back(ramp(t, 22, 22.3));
    ctx.save(); ctx.translate(PX + 120, TOP.y + 110); ctx.scale(p, p);
    const rg = ctx.createLinearGradient(-30, -30, 30, 30); rg.addColorStop(0, "#ff4fa0"); rg.addColorStop(1, "#ffb340");
    ctx.strokeStyle = rg; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 32, 0, 7); ctx.stroke(); ctx.fillStyle = "#a8acb8"; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1d2a"; ctx.font = "800 16px InterBlk"; ctx.textAlign = "center"; ctx.fillText("neue Story", 0, 52); ctx.restore();
  }
  if (liking) {
    for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1; NB.heart(CX - 60 + k * 40, TOP.y + 170 - u * 120, 0.8, Math.sin(u * Math.PI)); }
    const likes = Math.min(12, Math.floor((t - 36) / 0.5) + 1);
    ctx.fillStyle = "rgba(20,24,40,0.85)"; rr(PX + PW - 160, TOP.y + 16, 140, 36, 10); ctx.fill();
    ctx.fillStyle = "#ff4d6d"; ctx.font = "800 22px InterBlk"; ctx.textAlign = "left"; ctx.fillText(`♥ ${likes} Likes`, PX + PW - 146, TOP.y + 35);
  }
  typing(CX + 70, TOP.y + 90, win(t, 44, 48.4), false);
  ctx.restore();
  done();
  return f;
}
function youPanel(t) {
  const n = night(t);
  const done = panelFrame(BOT, "DU", "#f2e2d4");
  ctx.save(); rr(PX, BOT.y, PW, BOT.h, 22); ctx.clip();
  const wall = ctx.createLinearGradient(0, BOT.y, 0, BOT.y + BOT.h); wall.addColorStop(0, "#f6e8dc"); wall.addColorStop(1, "#ead4c2");
  ctx.fillStyle = wall; ctx.fillRect(PX, BOT.y, PW, BOT.h);
  windowBox(CX + 120, BOT.y + 60, 240, 190, n);
  ctx.fillStyle = "#d87a7a"; ctx.fillRect(CX + 90, BOT.y + 46, 30, 230); ctx.fillRect(CX + 380, BOT.y + 46, 30, 230);
  // Bett, Teppich, Nachttisch
  ctx.fillStyle = "#c8b0e0"; rr(PX - 40, BOT.y + 250, 250, 120, 16); ctx.fill(); ctx.fillStyle = "#ffffff"; rr(PX + 10, BOT.y + 240, 90, 40, 14); ctx.fill();
  ctx.fillStyle = "#d8a080"; ctx.fillRect(PX, BOT.y + BOT.h - 60, PW, 60);
  ctx.fillStyle = "#e86a6a"; ctx.beginPath(); ctx.ellipse(CX - 40, BOT.y + BOT.h - 30, 250, 34, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#a8724a"; rr(PX + PW - 120, BOT.y + 280, 80, 80, 8); ctx.fill(); ctx.fillStyle = "#ffe0a0"; rr(PX + PW - 104, BOT.y + 230, 48, 40, 8); ctx.fill();
  NB.ctx = ctx;
  const face = t < 5 ? (t > 3 ? "happy" : "smile") : t < 7 ? "smile" : t < 15.5 ? "neutral" : t < 29 ? "worried" : t < 43 ? "tired" : t < 48.4 ? "hope" : t < 55 ? "love" : t < 58 ? "smile" : "happy";
  const f = NB.blob(CX - 60, BOT.y + BOT.h - 40, { s: 0.72, t, col: ["#8fb8f4", "#6e98dc", "#7aa6ea"], face, aR: 40, aL: 40, side: 0.3 });
  phone(CX - 58, BOT.y + BOT.h - 105, 0.95, true);
  if (n > 0) { ctx.fillStyle = `rgba(10,14,40,${0.5 * n})`; ctx.fillRect(PX, BOT.y, PW, BOT.h); phone(CX - 58, BOT.y + BOT.h - 105, 0.95, true); }
  // Chat
  const R = PX + PW - 40;
  chatBubble("hey", PX + 40, BOT.y + 90, false, win(t, 0.2, 5));
  typing(R, BOT.y + 150, win(t, 0.8, 3.0), true);
  chatBubble("heyy!! 😊", R, BOT.y + 150, true, win(t, 3.0, 5));
  chatBubble("was machst du so? 😊", R, BOT.y + 90, true, win(t, 6.5, 55));
  if (t > 6.7 && t < 55) { ctx.fillStyle = "rgba(60,40,30,0.6)"; ctx.font = "700 18px InterSB"; ctx.textAlign = "right"; ctx.fillText(t < 10 ? "zugestellt" : "gesehen", R - 6, BOT.y + 132); }
  if (t > 22.3 && t < 28.6) chatBubble("hat etwas zur Story hinzugefügt", PX + 30, BOT.y + 95, false, win(t, 22.3, 28.6), true);
  if (t > 29.6 && t < 34) { const k = (t - 29.6) / 4.4; chatBubble("?", R, BOT.y + 175, true, k < 0.7 ? 0.45 : 0.45 * (1 - (k - 0.7) / 0.3)); }
  chatBubble("sorry, hab's gerade erst gesehen", PX + 30, BOT.y + 95, false, win(t, 48.4, 61.5), true);
  typing(R, BOT.y + 230, win(t, 55.4, 58), true);
  chatBubble("kein Ding!! 😊", R, BOT.y + 230, true, win(t, 58, 61.5));
  ctx.restore();
  done();
  return f;
}
function timerPill(t) {
  const v = timerVal(t);
  const green = (t > 2.9 && t < 5) || (t > 57.9 && t < 61.5), red = t > 48.3 && t < 55;
  const txt = fmt(v);
  ctx.save(); ctx.font = "900 34px InterBlk"; const w = ctx.measureText(txt).width + 90;
  const s = green || red ? 1 + 0.06 * Math.sin(T * 6) : 1;
  ctx.translate(CX, TIMER_Y); ctx.scale(s, s);
  ctx.fillStyle = "#14182a"; rr(-w / 2, -30, w, 60, 30); ctx.fill();
  ctx.strokeStyle = green ? "#4cd964" : red ? "#ff4d5e" : "#ffffff"; ctx.lineWidth = 4; rr(-w / 2, -30, w, 60, 30); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(-w / 2 + 34, 0, 12, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-w / 2 + 34, 0); ctx.lineTo(-w / 2 + 34, -7); ctx.moveTo(-w / 2 + 34, 0); ctx.lineTo(-w / 2 + 40, 3); ctx.stroke();
  ctx.fillStyle = green ? "#4cd964" : red ? "#ff4d5e" : "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, -w / 2 + 58, 2);
  ctx.restore();
}
function headline(t) {
  const h = HEADS.find(x => t >= x[0] && t < x[1]);
  if (!h) return;
  const [a, b, lines, cols] = h;
  const p = ramp(t, a, a + 0.25) * (1 - ramp(t, b - 0.2, b));
  ctx.save(); ctx.textAlign = "center"; ctx.globalAlpha = p;
  lines.forEach((l, i) => {
    const size = i === 0 && lines.length > 1 ? 44 : 50;
    ctx.font = `900 ${size}px InterBlk`;
    // Großbuchstaben-Wörter (SIE, IHNEN, DICH) farbig hervorheben
    const parts = l.split(/(\bSIE\b|\bIHNEN\b|\bDICH\b|\bDU\b)/);
    const tot = parts.reduce((s, x) => s + ctx.measureText(x).width, 0);
    let x = 540 - tot / 2;
    ctx.textAlign = "left";
    for (const part of parts) { ctx.fillStyle = /^(SIE|IHNEN|DICH|DU)$/.test(part) ? "#ffd23f" : cols[i]; ctx.fillText(part, x, HEAD_Y + i * 62 + (1 - p) * 8); x += ctx.measureText(part).width; }
  });
  ctx.restore();
}
function overlayCards(t) {
  const a = ramp(t, 50, 50.4) * (1 - ramp(t, 54.7, 55));
  if (a > 0) {
    ctx.fillStyle = `rgba(8,10,20,${0.82 * a})`; ctx.fillRect(0, 0, W, H);
    const card = (y, k, small, big, col, txtCol) => {
      const p = back(ramp(t, k, k + 0.3)); if (p <= 0) return;
      ctx.save(); ctx.translate(CX, y); ctx.scale(p, p); ctx.globalAlpha = a;
      ctx.fillStyle = col; rr(-300, -70, 600, 140, 22); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "800 28px InterBlk"; ctx.textAlign = "left"; ctx.fillText(small, -260, -18);
      ctx.fillStyle = txtCol; ctx.font = "900 56px InterBlk"; ctx.fillText(big, -260, 44);
      ctx.restore();
    };
    card(760, 50.3, "DU hast geantwortet in", "3 Sekunden", "#2f7bff", "#ffffff");
    card(940, 51.3, "SIE haben geantwortet in", "3 Tagen", "#5a5e70", "#ff8a96");
    const q = ramp(t, 52.8, 53.2);
    if (q > 0) { ctx.save(); ctx.globalAlpha = q * a; ctx.fillStyle = "#ffffff"; ctx.font = "900 50px InterBlk"; ctx.textAlign = "center"; ctx.fillText("Sie waren nicht beschäftigt.", CX, 1120); ctx.restore(); }
  }
  const e = ramp(t, 60, 60.4);
  if (e > 0) {
    ctx.fillStyle = `rgba(8,10,20,${0.82 * e})`; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = e; ctx.textAlign = "center"; ctx.font = "900 54px InterBlk";
    ctx.fillStyle = "#ffffff"; ctx.fillText("Wie lange lassen SIE", CX, 900);
    ctx.fillText("DICH auf „zugestellt“?", CX, 970);
    ctx.font = "900 54px InterBlk"; ctx.fillStyle = "#ffd23f"; ctx.fillText("👇", CX, 1060);
    ctx.restore();
  }
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#0c0e18"); g.addColorStop(0.5, "#151a2c"); g.addColorStop(1, "#0a0c14");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  headline(t);
  themPanel(t);
  youPanel(t);
  timerPill(t);
  overlayCards(t);
};
window.exportEvents = function () {
  return { duration: window.DURATION, recv: [0.2, 48.4], sent: [3.0, 6.5, 58], typingYou: [[0.8, 3.0], [55.4, 58]], typingThem: [44, 48.4], seen: 10, heads: HEADS.map(h => h[0]),
    online: 15.5, story: 22, almost: 29.6, likes: [36, 42.5], cards: [50.3, 51.3, 52.8], end: 60, red: 48.4 };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
