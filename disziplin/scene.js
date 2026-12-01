// "Der Wecker klingelte für alle drei." – deutsche Version (Idee: @mindsetempire636), ohne Sprecher, 65 s. Ordner: disziplin/
// Talent, Motivation, Disziplin. Nur einer steht jeden Tag auf.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 65.0;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const ROWS = [790, 1015, 1245], BED_L = 150, BED_R = 640, DOOR_X = 870;
const NAMES = [["TALENT", "#d8d8d8"], ["MOTIVATION", "#d8d8d8"], ["DISZIPLIN", "#ff4d4d"]];
// Tage: [Start, Dauer, Tag, Motivation-Aktion, Fenster dunkel (Winter)]
const DAYS = [[0, 12.5, 1, "up"], [12.5, 12.5, 2, "try"], [25, 10.5, 3, "try"], [35.5, 8, 4, "sleep", true]];
const MONTAGE = [9, 21, 40, 95, 150, 215, 280, 345];
const M0 = 43.5, MD = 1.0, LAST = 51.5, LINE2 = 52.0, LINE3 = 60.5;
let T = 0;

function dayInfo(t) {
  for (const d of DAYS) if (t >= d[0] && t < d[0] + d[1]) return { s: d[0], len: d[1], n: d[2], mot: d[3], winter: d[4], kind: "day" };
  if (t >= M0 && t < LAST) { const i = Math.floor((t - M0) / MD); return { s: M0 + i * MD, len: MD, n: MONTAGE[i], mot: "sleep", kind: "fast" }; }
  return { s: LAST, len: 65 - LAST, n: 365, mot: "sleep", kind: "last" };
}

function room(t, di) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#050506"); g.addColorStop(0.5, "#141416"); g.addColorStop(1, "#060607");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Fenster mit Tageslicht
  const u = t - di.s;
  const light = di.kind === "fast" ? 0.5 + 0.5 * Math.sin(u * Math.PI) : di.winter ? 0.08 : ramp(u, 0.4, 1.4) * (di.kind === "last" ? 0.9 : 0.8);
  const wg = ctx.createRadialGradient(540, 640, 20, 540, 640, 520); wg.addColorStop(0, `rgba(255,255,255,${0.16 * light})`); wg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = wg; ctx.fillRect(0, 300, W, 900);
  ctx.fillStyle = "#2a2a2e"; rr(440, 590, 200, 110, 6); ctx.fill();
  const c = Math.round(lerp(18, 225, light));
  ctx.fillStyle = `rgb(${c},${c},${c + 4})`; ctx.fillRect(452, 602, 84, 86); ctx.fillRect(544, 602, 84, 86);
  if (light < 0.4) { const R = NB.rng(3); for (let i = 0; i < 10; i++) { ctx.fillStyle = `rgba(255,255,255,${0.6 - light})`; ctx.fillRect(456 + R() * 168, 606 + R() * 78, 2, 2); } }
  // Tageszähler
  ctx.font = "700 24px InterSB"; ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(`TAG ${di.n}`, 660, 610);
  // kleiner Läufer im Fenster (Disziplin draußen joggen)
  return light;
}
function jogger(t, a, b) {
  if (t < a || t > b) return;
  const u = (t - a) / (b - a), x = lerp(458, 620, u), y = 668;
  ctx.save(); ctx.strokeStyle = "#ff4d4d"; ctx.fillStyle = "#ff4d4d"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.shadowColor = "#ff2a2a"; ctx.shadowBlur = 10;
  const ph = Math.sin(t * 14) * 5;
  ctx.beginPath(); ctx.arc(x, y - 20, 4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 4); ctx.moveTo(x, y - 4); ctx.lineTo(x + ph, y + 6); ctx.moveTo(x, y - 4); ctx.lineTo(x - ph, y + 6); ctx.moveTo(x, y - 12); ctx.lineTo(x + 6, y - 8); ctx.stroke();
  ctx.restore();
}
function bed(row) {
  const y = ROWS[row];
  ctx.fillStyle = "rgba(0,0,0,0.4)"; rr(BED_L + 10, y - 30, BED_R - BED_L, 110, 14); ctx.fill();
  ctx.fillStyle = "#2c2c30"; rr(BED_L, y - 45, BED_R - BED_L, 100, 14); ctx.fill();
  ctx.fillStyle = "#3a3a40"; rr(BED_L + 14, y - 40, 90, 50, 12); ctx.fill();      // Kissen
  ctx.fillStyle = "#1e1e22"; rr(BED_L - 8, y - 70, 18, 130, 6); ctx.fill();       // Kopfteil
}
function blanket(row, lift) {
  const y = ROWS[row];
  ctx.fillStyle = "#38383e"; rr(BED_L + 110 + lift * 40, y - 42 - lift * 4, BED_R - BED_L - 120 - lift * 40, 86, 14); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.05)"; rr(BED_L + 110 + lift * 40, y - 42 - lift * 4, BED_R - BED_L - 120 - lift * 40, 12, 6); ctx.fill();
}
function alarm(row, ring, t) {
  const y = ROWS[row], x = BED_L - 50;
  const sh = ring ? Math.sin(t * 60) * 4 : 0;
  ctx.save(); ctx.translate(x + sh, y - 30);
  ctx.fillStyle = "#cfcfd4"; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill();
  ctx.fillStyle = "#1a1a1e"; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.fill();
  ctx.strokeStyle = "#cfcfd4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -10); ctx.moveTo(0, 0); ctx.lineTo(7, 3); ctx.stroke();
  ctx.fillStyle = "#cfcfd4"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 16, -20, 7, 0, 7); ctx.fill(); }
  if (ring) { ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 3; for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(0, -6, 32 + k * 12, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); } }
  ctx.restore();
}
// Strichfigur: pose "lie" | "turn" | "sit" | "stand"(walk). x = Hüfte
function stick(row, pose, x, t, o = {}) {
  const y = ROWS[row];
  ctx.save(); ctx.strokeStyle = "#f4f4f4"; ctx.fillStyle = "#f4f4f4"; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (o.glow) { ctx.shadowColor = "#ff2a2a"; ctx.shadowBlur = 40 * o.glow; }
  if (pose === "lie" || pose === "turn") {
    const hx = BED_L + 60, hy = y - 22 + (pose === "turn" ? Math.sin(t * 8) * 4 : 0);
    ctx.beginPath(); ctx.arc(hx, hy, 24, 0, 7); ctx.fill();
    if (o.arm) { ctx.beginPath(); ctx.moveTo(hx + 20, hy + 10); ctx.lineTo(lerp(hx + 40, BED_L - 30, o.arm), lerp(hy + 30, y - 20, o.arm)); ctx.stroke(); }
  } else if (pose === "sit") {
    const k = o.k ?? 1;                          // 0 liegend … 1 aufrecht
    const hip = [BED_L + 150, y - 10];
    const ang = lerp(Math.PI / 2 * 0.95, 0, k);
    const sh = [hip[0] - Math.sin(ang) * 90, hip[1] - Math.cos(ang) * 90];
    const head = [hip[0] - Math.sin(ang) * 128, hip[1] - Math.cos(ang) * 128];
    ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(sh[0], sh[1]); ctx.stroke();
    ctx.beginPath(); ctx.arc(head[0], head[1], 24, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sh[0], sh[1] + 10); ctx.lineTo(sh[0] + 30, sh[1] + 50 * k + 10); ctx.stroke();
  } else {
    const ph = o.walk ? Math.sin(t * 9) : 0;
    const base = y + 30, hip = [x, base - 100], sh = [x, base - 180];
    ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(x + ph * 26, base); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(x - ph * 26, base); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hip[0], hip[1]); ctx.lineTo(sh[0], sh[1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sh[0], sh[1] + 10); ctx.lineTo(x - ph * 22, sh[1] + 70); ctx.moveTo(sh[0], sh[1] + 10); ctx.lineTo(x + ph * 22, sh[1] + 70); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, base - 214, 24, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function doorLight(a) {
  if (a <= 0) return;
  const g = ctx.createLinearGradient(DOOR_X - 200, 0, DOOR_X + 60, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${0.35 * a})`);
  ctx.fillStyle = g; ctx.fillRect(DOOR_X - 200, 700, 260, 700);
  ctx.fillStyle = `rgba(240,240,240,${0.9 * a})`; rr(DOOR_X, 720, 60, 640, 4); ctx.fill();
}
// Figur, die aufsteht und durch die Tür geht. Zeiten relativ zu u
function getUp(row, u, t, sitAt, standAt, goAt, outAt, glow) {
  if (u < sitAt) { stick(row, "lie", 0, t); blanket(row, 0); return 0; }
  if (u < standAt) { const k = easeOut(clamp((u - sitAt) / 0.5)); blanket(row, k); stick(row, "sit", 0, t, { k, glow }); return 0; }
  blanket(row, 1);
  if (u < goAt) { stick(row, "stand", BED_R + 40, t, { glow }); return 0.3; }
  const k = clamp((u - goAt) / (outAt - goAt));
  if (k < 1) { stick(row, "stand", lerp(BED_R + 40, DOOR_X + 30, easeIO(k)), t, { walk: true, glow }); return 0.4 + 0.6 * k; }
  return 1 - clamp((u - outAt) / 0.8);
}
function titleLines(t) {
  ctx.save(); ctx.textAlign = "center"; ctx.font = "800 34px InterBlk"; ctx.letterSpacing = "4px";
  const L = [["DER WECKER KLINGELTE FÜR ALLE DREI.", 0, "#e8e8e8"], ["EINER STAND JEDEN TAG AUF.", LINE2, "#ffffff"], ["STEH AUF.", LINE3, "#ff4d4d"]];
  L.forEach(([txt, a, col], i) => { const p = ramp(t, a, a + 0.6); if (p > 0) { ctx.globalAlpha = p * (1 - ramp(t, 64.2, 65)); ctx.fillStyle = col; ctx.font = `800 ${i === 2 ? 46 : 34}px InterBlk`; ctx.fillText(txt, 540, 430 + i * 52 + (i === 2 ? 6 : 0)); } });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const di = dayInfo(t), u = t - di.s;
  room(t, di);
  let door = 0;
  [0, 1, 2].forEach(r => bed(r));
  const ring = di.kind === "fast" ? u > 0.05 && u < 0.4 : u > 0.6 && u < 1.6;
  [0, 1, 2].forEach(r => alarm(r, ring && !(r === 0 && u > 1.1), t));
  // Talent: drückt den Wecker aus und schläft weiter
  stick(0, "turn", 0, t, { arm: di.kind === "fast" ? 0 : ramp(u, 0.8, 1.1) * (1 - ramp(u, 1.3, 1.6)) });
  blanket(0, 0);
  // Motivation
  if (di.mot === "up") door = Math.max(door, getUp(1, u, t, 1.4, 2.0, 2.4, 4.0, 0));
  else if (di.mot === "try") {
    const k = easeOut(ramp(u, 1.5, 2.0)) * (1 - easeIO(ramp(u, 3.6, 4.2)));
    if (k > 0.02) { blanket(1, k); stick(1, "sit", 0, t, { k }); } else { stick(1, "turn", 0, t); blanket(1, 0); }
  } else { stick(1, di.kind === "fast" ? "lie" : "turn", 0, t); blanket(1, 0); }
  // Disziplin
  if (di.kind === "fast") {
    blanket(2, 1); const k = clamp(u / 0.8); if (k < 1) stick(2, "stand", lerp(BED_R + 40, DOOR_X + 30, k), t, { walk: true, glow: 1 });
    door = Math.max(door, 0.8 * (1 - ramp(u, 0.8, 1.0)));
    jogger(t, di.s + 0.2, di.s + 0.9);
  } else if (di.kind === "last") {
    door = Math.max(door, getUp(2, u, t, 1.0, 2.0, 3.0, 8.5, 1));
    if (u > 8.5) { door = Math.max(door, 1); stick(2, "stand", DOOR_X + 30, t, { glow: 1 }); }
  } else {
    door = Math.max(door, getUp(2, u, t, 1.0, 1.6, 2.4, 4.6, 0.8));
    jogger(t, di.s + 6.0, di.s + Math.min(7.5, di.len - 0.5));
  }
  doorLight(door);
  // rote Aura um Disziplin im Bett
  ctx.save(); const rg = ctx.createRadialGradient(BED_L + 120, ROWS[2] - 20, 10, BED_L + 120, ROWS[2] - 20, 200); rg.addColorStop(0, "rgba(255,40,40,0.22)"); rg.addColorStop(1, "rgba(255,40,40,0)"); ctx.fillStyle = rg; ctx.fillRect(BED_L - 100, ROWS[2] - 220, 440, 400); ctx.restore();
  // Namen
  ctx.save(); ctx.font = "800 22px InterBlk"; ctx.letterSpacing = "3px"; ctx.textAlign = "right";
  NAMES.forEach(([n, c], r) => { ctx.fillStyle = c; ctx.fillText(n, BED_R - 10, ROWS[r] + 92); });
  ctx.restore();
  titleLines(t);
  // Schnitt-Blitz zwischen den Tagen
  const cut = [...DAYS.slice(1).map(d => d[0]), ...MONTAGE.map((_, i) => M0 + i * MD), LAST].find(c => t >= c && t < c + 0.25);
  if (cut !== undefined) { ctx.fillStyle = `rgba(0,0,0,${1 - (t - cut) / 0.25})`; ctx.fillRect(0, 0, W, H); }
  const fade = Math.max(1 - ramp(t, 0, 0.4), ramp(t, 64.3, 65));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  const days = DAYS.map(d => ({ s: d[0], mot: d[3] }));
  return { duration: window.DURATION, days, montage: MONTAGE.map((_, i) => M0 + i * MD), last: LAST, line2: LINE2, line3: LINE3 };
};
window.setup = async function () {
  await document.fonts.load("800 50px InterBlk");
  await document.fonts.load("700 50px InterSB");
  return { duration: window.DURATION };
};
