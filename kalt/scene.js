// "1 Minute kalt duschen am Tag – 100 Tage lang" – deutsche Version (Idee: @ironpep8), ohne Sprecher, 19,6 s.
// Schnelle Schnitte: Dusche, Röntgenblick, Haut, Gefäße, Gehirn, 100-Tage-Plan. Endet wieder bei Tag 1 (Loop).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 19.6;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const HEAD_Y = 450, FEET = 1440, FX = 520;
const SC = [
  [0.0, 1.0, "shower", ["1 MIN KALT DUSCHEN", "AM TAG"], "#ffffff", { day: 1, t0: 0, t1: 2, pose: "shiver" }],
  [1.0, 2.0, "xray", ["100 TAGE LANG."], "#ffffff", { day: 1, t0: 4, t1: 6 }],
  [2.0, 3.0, "skin", ["KÄLTESCHOCK."], "#ff6464", { fire: 1 }],
  [3.0, 3.5, "shower", ["HERZ RAST."], "#ff6464", { day: 1, t0: 19, t1: 20, pose: "heart" }],
  [3.5, 4.5, "vessel", ["GEFÄSSE ZIEHEN", "SICH ZUSAMMEN."], "#ff6464", { narrow: 1 }],
  [4.5, 5.5, "chart", ["TAG 1"], "#ffffff", { n: 1, calm: 0 }],
  [5.5, 6.0, "shower", ["NÖ."], "#ffffff", { day: 2, t0: 0, t1: 0, pose: "reach", dry: true }],
  [6.0, 7.0, "shower", ["ATMEN."], "#7fd8ff", { day: 2, t0: 0, t1: 0, pose: "breathe", dry: true }],
  [7.0, 8.0, "shower", ["JEDEN TAG."], "#ffffff", { day: 2, t0: 0, t1: 2, pose: "shiver" }],
  [8.0, 8.5, "chart", ["TAG 7"], "#ffffff", { n: 7, calm: 0.35 }],
  [8.5, 9.0, "brain", ["HELLWACH."], "#ffd56a", {}],
  [9.0, 9.5, "brain", ["DEIN KÖRPER"], "#7fd8ff", {}],
  [9.5, 10.0, "xray", ["LERNT."], "#7fd8ff", { day: 10, t0: 22, t1: 23, calm: true }],
  [10.0, 10.5, "chart", ["TAG 30"], "#ffffff", { n: 30, calm: 0.6 }],
  [10.5, 11.5, "xray", ["RUHIGE ATMUNG."], "#ffffff", { day: 30, t0: 33, t1: 35, calm: true }],
  [11.5, 12.5, "vessel", ["WARME WELLE."], "#ffb04a", { narrow: 0 }],
  [12.5, 13.0, "shower", ["KEIN ZÖGERN."], "#ffffff", { day: 45, t0: 0, t1: 1, pose: "walk" }],
  [13.0, 13.5, "chart", ["TAG 60"], "#ffffff", { n: 60, calm: 0.85 }],
  [13.5, 14.5, "shower", ["RUHIG IN DER KÄLTE."], "#7fd8ff", { day: 75, t0: 40, t1: 42, pose: "relax" }],
  [14.5, 15.5, "skin", ["SCHOCK WIRD KLEINER."], "#7fd8ff", { fire: 0.3, bars: true }],
  [15.5, 16.5, "shower", ["TAG 100"], "#ffffff", { day: 100, t0: 57, t1: 60, pose: "hips" }],
  [16.5, 17.5, "shower", ["100 MINUTEN", "KÄLTE."], "#ffffff", { day: 100, t0: 60, t1: 60, pose: "hips", total: true, ghost: "#7fd8ff" }],
  [17.5, 18.5, "shower", ["GLEICHE KÄLTE."], "#f4c430", { day: 100, t0: 60, t1: 60, pose: "hips", ghost: "#f4c430", warm: true }],
  [18.5, 19.0, "shower", ["NEUES ICH."], "#ffffff", { day: 100, t0: 60, t1: 60, pose: "up", zoom: 1.12 }],
  [19.0, 19.6, "shower", ["1 MIN KALT DUSCHEN", "AM TAG"], "#ffffff", { day: 1, t0: 0, t1: 0, pose: "shiver" }],
];
let T = 0;

function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function line(pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.stroke(); }
function smallLabel(txt, x, y) { ctx.save(); ctx.font = "600 22px InterSB"; ctx.letterSpacing = "3px"; ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.textAlign = "left"; ctx.fillText(txt, x, y); ctx.restore(); }

// ------------------------------------------------------------ Badezimmer
function bathroom(o) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1c1e23"); g.addColorStop(0.5, "#2c2f36"); g.addColorStop(1, "#16171b");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (o.warm) { ctx.fillStyle = "rgba(120,80,30,0.25)"; ctx.fillRect(0, 0, W, H); }
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 3;
  for (let y = 300; y < FEET; y += 56) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let y = 300, r = 0; y < FEET; y += 56, r++) for (let x = (r % 2) * 60; x < W; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 56); ctx.stroke(); }
  // Kalender an der Wand
  ctx.fillStyle = "#e9e2d0"; rr(110, 640, 170, 210, 6); ctx.fill();
  ctx.fillStyle = "#3a3430"; ctx.font = "700 18px OswaldB"; ctx.textAlign = "center"; ctx.fillText("1 MIN KALT", 195, 670);
  for (let i = 0; i < 49; i++) { const cx = 128 + (i % 7) * 20, cy = 690 + Math.floor(i / 7) * 20; ctx.strokeStyle = "rgba(60,50,40,0.35)"; ctx.lineWidth = 1.5; ctx.strokeRect(cx, cy, 16, 16); if (i < Math.min(49, Math.round((o.day || 1) / 100 * 49))) { ctx.strokeStyle = "#c83a32"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx + 3, cy + 3); ctx.lineTo(cx + 13, cy + 13); ctx.moveTo(cx + 13, cy + 3); ctx.lineTo(cx + 3, cy + 13); ctx.stroke(); } }
  // Uhr
  circle(380, 610, 34, "#d8d4c8"); ctx.strokeStyle = "#2a2a2a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(380, 610); ctx.lineTo(380 + Math.cos(T * 2) * 24, 610 + Math.sin(T * 2) * 24); ctx.moveTo(380, 610); ctx.lineTo(392, 600); ctx.stroke();
  // Boden
  ctx.fillStyle = "#121316"; ctx.fillRect(0, FEET, W, H - FEET);
  ctx.fillStyle = "#4a4d55"; ctx.beginPath(); ctx.ellipse(640, FEET + 30, 40, 9, 0, 0, 7); ctx.fill();
  // Duschstange + Kopf
  ctx.strokeStyle = "#a9adb6"; ctx.lineWidth = 16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(840, 1180); ctx.lineTo(840, 600); ctx.lineTo(690, 600); ctx.stroke();
  ctx.fillStyle = "#c9cdd6"; ctx.beginPath(); ctx.ellipse(640, 640, 110, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#8a8e98"; ctx.beginPath(); ctx.ellipse(640, 648, 100, 12, 0, 0, Math.PI); ctx.fill();
  // Regler
  circle(840, 1110, 40, "#b9bdc6"); circle(840, 1110, 26, "#8a8e98");
  ctx.strokeStyle = "#e0e3ea"; ctx.lineWidth = 10; const lv = o.dry ? -0.6 : 0.9;
  ctx.beginPath(); ctx.moveTo(840, 1110); ctx.lineTo(840 + Math.cos(lv) * 44, 1110 + Math.sin(lv) * 44); ctx.stroke();
  // Wasser
  if (!o.dry) {
    const R = NB.rng(3);
    for (let i = 0; i < 46; i++) {
      const x0 = 545 + R() * 190, sp = 1400 + R() * 600, off = R();
      const spread = (x0 - 640) * 0.35;
      ctx.strokeStyle = `rgba(200,230,255,${0.25 + 0.35 * R()})`; ctx.lineWidth = 2 + R() * 2;
      for (let k = 0; k < 3; k++) {
        const u = ((T * sp / 900) + off + k / 3) % 1, y = 660 + u * (FEET - 660);
        ctx.beginPath(); ctx.moveTo(x0 + spread * u, y); ctx.lineTo(x0 + spread * (u + 0.05), y + 46); ctx.stroke();
      }
    }
    for (let i = 0; i < 8; i++) { const u = (T * 1.7 + i / 8) % 1; ctx.strokeStyle = `rgba(200,230,255,${0.5 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(560 + i * 22, FEET + 4, 10 + u * 30, 3 + u * 6, 0, Math.PI, 0); ctx.stroke(); }
  }
}
function timerBox(o, u) {
  const sec = Math.round(lerp(o.t0, o.t1, u));
  ctx.save(); ctx.fillStyle = "rgba(10,12,16,0.75)"; rr(70, 1250, 270, 140, 14); ctx.fill();
  ctx.fillStyle = "#4cd964"; circle(100, 1282, 7, "#4cd964");
  ctx.font = "600 22px InterSB"; ctx.letterSpacing = "2px"; ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.textAlign = "left"; ctx.fillText(`TAG ${o.day} / 100`, 116, 1290);
  ctx.font = "700 64px OswaldB"; ctx.letterSpacing = "0px"; ctx.fillStyle = o.t1 >= 60 && u > 0.9 ? "#f4c430" : "#ffffff";
  const mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, "0");
  ctx.fillText(`${mm}:${ss}`, 92, 1370); const tw = ctx.measureText(`${mm}:${ss}`).width;
  ctx.font = "600 24px InterSB"; ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillText("/1:00", 92 + tw + 10, 1368);
  if (o.total) { ctx.font = "600 20px InterSB"; ctx.fillStyle = "#f4c430"; ctx.letterSpacing = "2px"; ctx.fillText("GESAMT 100:00", 92, 1240); }
  ctx.restore();
}
// Strichfigur (weiß, dicke Glieder). pose bestimmt die Hände
function figure(x, pose, o = {}) {
  const f = FEET, sh = (o.shake || 0) * Math.sin(T * 60) * 3;
  x += sh;
  const head = [x, f - 540], neck = [x, f - 486], hip = [x, f - 270];
  const shL = [x - 30, f - 460], shR = [x + 30, f - 460];
  let hL, hR, eL, eR;
  switch (pose) {
    case "shiver": eL = [x - 80, f - 380]; hL = [x + 30, f - 405]; eR = [x + 80, f - 380]; hR = [x - 30, f - 410]; break;
    case "heart": eR = [x + 70, f - 370]; hR = [x - 20, f - 410]; eL = [x - 52, f - 360]; hL = [x - 58, f - 260]; break;
    case "reach": eR = [x + 140, f - 400]; hR = [800, 1110]; eL = [x - 52, f - 360]; hL = [x - 58, f - 260]; break;
    case "relax": eL = [x - 100, f - 560]; hL = [x - 22, f - 600]; eR = [x + 100, f - 560]; hR = [x + 22, f - 600]; break;
    case "hips": eL = [x - 90, f - 350]; hL = [x - 36, f - 290]; eR = [x + 90, f - 350]; hR = [x + 36, f - 290]; break;
    case "up": eL = [x - 110, f - 600]; hL = [x - 150, f - 720]; eR = [x + 110, f - 600]; hR = [x + 150, f - 720]; break;
    case "walk": { const s = Math.sin(T * 9) * 40; eL = [x - 50 - s * 0.3, f - 360]; hL = [x - 56 - s, f - 270]; eR = [x + 50 + s * 0.3, f - 360]; hR = [x + 56 + s, f - 270]; break; }
    default: eL = [x - 52, f - 360]; hL = [x - 58, f - 260]; eR = [x + 52, f - 360]; hR = [x + 58, f - 260];
  }
  const step = pose === "walk" ? Math.sin(T * 9) * 30 : 0;
  const legs = [[hip, [x - 34 + step * 0.3, f - 140], [x - 46 + step, f]], [hip, [x + 34 - step * 0.3, f - 140], [x + 46 - step, f]]];
  const ink = o.outline || "#15161a", body = o.xray ? "#0f1b26" : (o.ghost ? "#26282e" : "#f6f6f6");
  const parts = [...legs, [neck, hip], [shL, eL, hL], [shR, eR, hR]];
  for (const p of parts) line(p, (p.length === 2 ? 66 : 32) + 9, ink);
  for (const p of parts) line(p, p.length === 2 ? 66 : 32, body);
  // Brustkorb atmet
  const br = pose === "breathe" ? 1 + 0.08 * Math.sin(T * 3.5) : 1;
  ctx.save(); ctx.translate(x, f - 420); ctx.scale(br, 1);
  ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, 0, 56, 76, 0, 0, 7); ctx.fill();
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 51, 71, 0, 0, 7); ctx.fill();
  ctx.restore();
  circle(head[0], head[1], 56, ink);
  circle(head[0], head[1], 51, body);
  if (o.xray) {
    // Lunge, Herz, Wirbelsäule
    ctx.save(); ctx.shadowColor = "#5fd0ff"; ctx.shadowBlur = 20;
    ctx.strokeStyle = "#5fd0ff"; ctx.lineWidth = 3;
    for (const p of parts) line(p, (p.length === 2 ? 66 : 32) + 4, "rgba(95,208,255,0.35)");
    ctx.restore();
    const lb = o.calm ? 1 + 0.06 * Math.sin(T * 2.5) : 1 + 0.08 * Math.sin(T * 9);
    ctx.fillStyle = "rgba(140,200,255,0.35)"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * 24, f - 430, 22 * lb, 48 * lb, s * 0.1, 0, 7); ctx.fill(); }
    const hb = 1 + 0.2 * Math.pow(Math.abs(Math.sin(T * (o.calm ? 4 : 10))), 8);
    ctx.save(); ctx.translate(x - 8, f - 410); ctx.scale(hb, hb); ctx.shadowColor = "#ff3b5c"; ctx.shadowBlur = 30;
    ctx.fillStyle = "#ff4d6d"; ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-30, -2, -18, -30, 0, -14); ctx.bezierCurveTo(18, -30, 30, -2, 0, 18); ctx.fill(); ctx.restore();
    for (let k = 0; k < 9; k++) circle(x, f - 470 + k * 24, 5, "rgba(230,240,255,0.7)");
    ctx.save(); ctx.font = "600 18px InterSB"; ctx.letterSpacing = "2px";
    ctx.fillStyle = "rgba(10,14,20,0.8)"; rr(x - 190, f - 470, 92, 30, 6); ctx.fill(); rr(x + 90, f - 430, 92, 30, 6); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.fillText("LUNGE", x - 144, f - 449); ctx.fillText("HERZ", x + 136, f - 409);
    ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 98, f - 455); ctx.lineTo(x - 30, f - 440); ctx.moveTo(x + 90, f - 415); ctx.lineTo(x + 6, f - 410); ctx.stroke();
    ctx.restore();
  }
  if (o.ghost) return;
  // Gesicht
  const calm = pose === "relax" || pose === "hips" || pose === "breathe" || pose === "up" || o.calm;
  ctx.fillStyle = "#15161a"; circle(head[0] - 18, head[1] - 6, 5, o.xray ? "#cfe8ff" : "#15161a"); circle(head[0] + 18, head[1] - 6, 5, o.xray ? "#cfe8ff" : "#15161a");
  ctx.strokeStyle = o.xray ? "#cfe8ff" : "#15161a"; ctx.lineWidth = 4; ctx.beginPath();
  if (pose === "up") { ctx.fillStyle = "#15161a"; ctx.arc(head[0], head[1] + 14, 16, 0, Math.PI); ctx.fill(); }
  else if (calm) ctx.arc(head[0], head[1] + 8, 13, 0.2 * Math.PI, 0.8 * Math.PI);
  else if (pose === "reach") { ctx.moveTo(head[0] - 12, head[1] + 22); ctx.lineTo(head[0] + 12, head[1] + 22); }
  else { ctx.moveTo(head[0] - 14, head[1] + 22); for (let k = 1; k <= 4; k++) ctx.lineTo(head[0] - 14 + k * 7, head[1] + 22 + (k % 2 ? -4 : 4)); }
  ctx.stroke();
  if (pose === "reach") { ctx.fillStyle = "#f4c430"; ctx.font = "900 50px InterBlk"; ctx.textAlign = "center"; ctx.fillText("!", head[0] + 70, head[1] - 50); }
}

// ------------------------------------------------------------ Haut-Querschnitt
function skin(o, u) {
  ctx.fillStyle = "#5a1622"; ctx.fillRect(0, 0, W, H);
  const top = 760;
  ctx.fillStyle = "#1a2a4a"; ctx.fillRect(0, 0, W, top - 40);
  // kaltes Wasser
  const wg = ctx.createLinearGradient(0, top - 60, 0, top); wg.addColorStop(0, "rgba(90,180,255,0)"); wg.addColorStop(1, "rgba(120,200,255,0.9)");
  ctx.fillStyle = wg; ctx.fillRect(0, top - 60, W, 60);
  for (let i = 0; i < 18; i++) { const x = (i * 67 + T * 120) % W, y = top - 150 + ((T * 300 + i * 40) % 90); ctx.strokeStyle = "rgba(180,220,255,0.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke(); }
  ctx.fillStyle = "#e8a0a0"; ctx.fillRect(0, top, W, 60);
  ctx.fillStyle = "#c95a68"; ctx.fillRect(0, top + 60, W, 40);
  const dg = ctx.createLinearGradient(0, top + 100, 0, 1480); dg.addColorStop(0, "#a83246"); dg.addColorStop(1, "#5a1622");
  ctx.fillStyle = dg; ctx.fillRect(0, top + 100, W, 1480 - top - 100);
  // Nervenfasern mit Rezeptoren
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 110;
    ctx.strokeStyle = "rgba(255,240,240,0.85)"; ctx.lineWidth = 4; ctx.beginPath();
    for (let y = 1480; y > top + 20; y -= 20) ctx.lineTo(x + Math.sin(y * 0.03 + i) * 14, y);
    ctx.stroke();
    const fire = o.fire * (0.5 + 0.5 * Math.sin(T * 14 + i * 1.7));
    ctx.save(); ctx.shadowColor = "#bfe6ff"; ctx.shadowBlur = 20 * fire;
    circle(x + Math.sin((top + 20) * 0.03 + i) * 14, top + 20, 9 + 5 * fire, `rgba(220,240,255,${0.5 + 0.5 * fire})`);
    ctx.restore();
    // Signal läuft nach unten (zum Gehirn)
    for (let k = 0; k < 2; k++) { const v = (T * (0.6 + o.fire) + i * 0.13 + k * 0.5) % 1, y = top + 20 + v * (1480 - top - 20); circle(x + Math.sin(y * 0.03 + i) * 14, y, 6, `rgba(255,255,255,${o.fire * (1 - v)})`); }
  }
  // Blutgefäß unten
  ctx.fillStyle = "rgba(60,120,255,0.8)"; ctx.fillRect(0, 1440, W, 22);
  smallLabel("HAUT · KÄLTEREZEPTOREN", 70, 1420);
  if (o.bars) {
    const p = easeOut(ramp(u, 0.1, 0.6));
    ctx.save(); ctx.fillStyle = "rgba(12,14,22,0.85)"; rr(70, 610, 760, 130, 14); ctx.fill();
    ctx.font = "600 22px InterSB"; ctx.letterSpacing = "2px"; ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.textAlign = "left"; ctx.fillText("KÄLTESCHOCK-REAKTION", 96, 646);
    ctx.fillStyle = "#ffffff"; ctx.fillText("TAG 1", 96, 684); ctx.fillText("TAG 90", 96, 718);
    ctx.fillStyle = "#ff4d5e"; rr(230, 668, 560, 18, 9); ctx.fill();
    ctx.fillStyle = "#f4c430"; rr(230, 702, lerp(560, 200, p), 18, 9); ctx.fill();
    ctx.restore();
  }
}
// ------------------------------------------------------------ Blutgefäß
function vessel(o, u) {
  const warm = o.narrow === 0;
  ctx.fillStyle = warm ? "#4a1218" : "#2a0e1a"; ctx.fillRect(0, 0, W, H);
  if (warm) { const g = ctx.createRadialGradient(540, 1000, 50, 540, 1000, 700); g.addColorStop(0, `rgba(255,140,60,${0.35 * ramp(u, 0, 0.5)})`); g.addColorStop(1, "rgba(255,140,60,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  const k = warm ? easeOut(ramp(u, 0, 0.6)) : 1 - easeOut(ramp(u, 0, 0.6));
  const wd = lerp(56, 150, k);
  ctx.save(); ctx.translate(540, 1030); ctx.rotate(-0.42);
  // Wand
  ctx.fillStyle = warm ? "#c84050" : "#8a2a48"; rr(-900, -wd / 2 - 26, 1800, wd + 52, (wd + 52) / 2); ctx.fill();
  ctx.fillStyle = warm ? "#ff7a6a" : "#c8405e"; rr(-900, -wd / 2 - 26, 1800, 12, 6); ctx.fill();
  ctx.fillStyle = warm ? "#7a1a22" : "#3a0c1a"; rr(-900, -wd / 2, 1800, wd, wd / 2); ctx.fill();
  // Blutkörperchen
  const R = NB.rng(7), speed = warm ? 500 : 180;
  for (let i = 0; i < 40; i++) {
    const x = ((R() * 1800 + T * speed) % 1800) - 900, y = (R() - 0.5) * (wd - 26);
    ctx.fillStyle = warm ? "#ff5a5a" : "#d8304a"; ctx.beginPath(); ctx.ellipse(x, y, 13, 8, R() * 3, 0, 7); ctx.fill();
  }
  ctx.restore();
  // Querverbindung (Abkürzung) angedeutet
  smallLabel(warm ? "HAUT · GEFÄSSE ÖFFNEN SICH WIEDER" : "HAUT · BLUTGEFÄSSE", 70, 1420);
}
// ------------------------------------------------------------ Gehirn
function brain(u, idx) {
  ctx.fillStyle = "#0e1a3a"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(540, 980, 40, 540, 980, 600); g.addColorStop(0, "rgba(60,120,255,0.3)"); g.addColorStop(1, "rgba(60,120,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 960); const s = 1 + 0.03 * Math.sin(T * 2); ctx.scale(s, s);
  ctx.strokeStyle = "rgba(120,190,255,0.9)"; ctx.lineWidth = 6; ctx.fillStyle = "rgba(60,130,220,0.25)";
  ctx.beginPath();
  ctx.moveTo(-300, 40); ctx.bezierCurveTo(-340, -180, -160, -300, 0, -270); ctx.bezierCurveTo(200, -310, 350, -170, 310, 20);
  ctx.bezierCurveTo(320, 140, 220, 200, 100, 180); ctx.bezierCurveTo(60, 230, -20, 240, -60, 200); ctx.bezierCurveTo(-200, 220, -310, 160, -300, 40);
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 190); ctx.quadraticCurveTo(60, 280, 30, 340); ctx.stroke();      // Stamm
  ctx.lineWidth = 3; ctx.strokeStyle = "rgba(120,190,255,0.5)";
  for (const [a, b, c, d] of [[-220, -120, -60, -60], [-200, 40, -40, 0], [60, -200, 200, -80], [80, 20, 240, 60], [-80, -220, 20, -120]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, b - 40, c, d); ctx.stroke(); }
  // Netzwerk-Funken
  const R = NB.rng(12), pts = [];
  for (let i = 0; i < 26; i++) pts.push([(R() - 0.5) * 520, (R() - 0.6) * 380]);
  ctx.strokeStyle = "rgba(255,220,120,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < pts.length; i++) { const j = (i * 7 + 3) % pts.length; ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); }
  pts.forEach((p, i) => { const f = 0.5 + 0.5 * Math.sin(T * 8 + i * 2.3); ctx.save(); ctx.shadowColor = "#ffd56a"; ctx.shadowBlur = 16 * f; circle(p[0], p[1], 4 + 4 * f, `rgba(255,220,120,${0.4 + 0.6 * f})`); ctx.restore(); });
  ctx.restore();
  smallLabel("GEHIRN · NORADRENALIN", 70, 1420);
}
// ------------------------------------------------------------ 100-Tage-Plan
function chart(o, u) {
  bathroom({ dry: true, day: o.n });
  ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 1010); ctx.rotate(-0.015); const s = 1 + 0.03 * u; ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,0.4)"; rr(-318, -372, 650, 760, 8); ctx.fill();
  ctx.fillStyle = "#efe7d4"; rr(-330, -385, 650, 760, 8); ctx.fill();
  ctx.fillStyle = "#3a3430"; ctx.textAlign = "center"; ctx.font = "700 46px OswaldB"; ctx.fillText("1 MIN KALT DUSCHEN", -5, -310);
  ctx.font = "600 20px InterSB"; ctx.letterSpacing = "6px"; ctx.fillText("AM TAG · 100 TAGE", -5, -275); ctx.letterSpacing = "0px";
  const cs = 44, gx = -225, gy = -245;
  for (let i = 0; i < 100; i++) {
    const cx = gx + (i % 10) * cs, cy = gy + Math.floor(i / 10) * cs;
    ctx.strokeStyle = "rgba(80,60,40,0.3)"; ctx.lineWidth = 1.5; ctx.strokeRect(cx, cy, cs, cs);
    if (i < o.n) {
      const newest = i === o.n - 1, k = newest ? easeOut(ramp(u, 0.15, 0.5)) : 1;
      ctx.strokeStyle = "#c8322a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx + 8, cy + 8); ctx.lineTo(cx + 8 + 28 * Math.min(1, k * 2), cy + 8 + 28 * Math.min(1, k * 2)); ctx.stroke();
      if (k > 0.5) { const k2 = (k - 0.5) * 2; ctx.beginPath(); ctx.moveTo(cx + 36, cy + 8); ctx.lineTo(cx + 36 - 28 * k2, cy + 8 + 28 * k2); ctx.stroke(); }
    }
    if (i === o.n) { ctx.strokeStyle = "#e0a020"; ctx.lineWidth = 3; ctx.strokeRect(cx + 2, cy + 2, cs - 4, cs - 4); }
  }
  // Atem-Kurve
  ctx.font = "600 16px InterSB"; ctx.letterSpacing = "3px"; ctx.fillStyle = "rgba(60,50,40,0.7)"; ctx.textAlign = "left"; ctx.fillText("ATMUNG IN DER KÄLTE", -290, 250);
  ctx.strokeStyle = "#c8322a"; ctx.lineWidth = 4; ctx.beginPath();
  const prog = easeOut(ramp(u, 0, 0.8));
  for (let x = 0; x <= 560 * prog; x += 4) {
    const fx = x / 560, jag = 1 - o.calm;
    const y = 300 + Math.sin(fx * (10 + 20 * jag)) * (12 + 26 * jag) * (0.6 + 0.4 * Math.sin(fx * 7 + 1)) + (jag > 0.3 ? Math.sin(fx * 63) * 8 * jag : 0);
    x === 0 ? ctx.moveTo(-290 + x, y) : ctx.lineTo(-290 + x, y);
  }
  ctx.stroke();
  // Stift
  const px = -290 + 560 * prog;
  ctx.save(); ctx.translate(px, 290); ctx.rotate(-0.7); ctx.fillStyle = "#2a2a30"; rr(-8, -90, 16, 90, 4); ctx.fill(); ctx.fillStyle = "#c8322a"; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(0, 16); ctx.fill(); ctx.restore();
  ctx.font = "700 34px OswaldB"; ctx.fillStyle = "#c8322a"; ctx.fillText("1:00 ✓", -290, 360);
  ctx.restore();
}

function headline(lines, col, u) {
  ctx.save(); ctx.textAlign = "center";
  const p = back(ramp(u, 0, 0.22));
  ctx.translate(540, HEAD_Y); ctx.scale(lerp(1.15, 1, ramp(u, 0, 0.22)), lerp(1.15, 1, ramp(u, 0, 0.22)));
  ctx.globalAlpha = clamp(p * 2);
  const size = lines.length > 1 || lines[0].length > 14 ? 84 : 110;
  ctx.font = `700 ${size}px OswaldB`; ctx.lineJoin = "round";
  lines.forEach((l, i) => {
    const y = i * size * 1.1;
    ctx.lineWidth = 12; ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.strokeText(l, 0, y);
    ctx.fillStyle = col; ctx.fillText(l, 0, y);
  });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  let i = SC.findIndex(s => t >= s[0] && t < s[1]); if (i < 0) i = SC.length - 1;
  const [a, b, kind, lines, col, o] = SC[i];
  const u = clamp((t - a) / (b - a));
  // leichter Zoom in jeder Einstellung
  const z = (o.zoom || 1.04);
  ctx.save(); ctx.translate(540, 1000); const zz = lerp(1, z, u); ctx.scale(zz, zz); ctx.translate(-540, -1000);
  if (kind === "shower") {
    bathroom(o);
    if (o.ghost) {
      ctx.save(); ctx.shadowColor = o.ghost; ctx.shadowBlur = 24;
      figure(FX - 190, "shiver", { ghost: true, outline: o.ghost, shake: 1 }); ctx.restore();
      ctx.save(); ctx.font = "600 20px InterSB"; ctx.letterSpacing = "3px"; ctx.fillStyle = o.ghost; ctx.textAlign = "center"; ctx.fillText("TAG 1", FX - 190, FEET - 640); ctx.fillText("TAG 100", FX + 40, FEET - 640); ctx.restore();
    }
    const walkIn = o.pose === "walk" ? lerp(-150, 0, easeOut(ramp(u, 0, 0.8))) : 0;
    figure(FX + walkIn + (o.ghost ? 40 : 0), o.pose, { shake: o.pose === "shiver" ? 1 : o.pose === "heart" ? 0.6 : 0 });
    if (o.pose === "heart") { const hb = Math.pow(Math.abs(Math.sin(T * 11)), 8); NB.heart(FX - 10, FEET - 420, 1.2 + hb * 0.5, 0.95); }
  } else if (kind === "xray") {
    bathroom({ day: o.day });
    ctx.fillStyle = "rgba(0,10,20,0.45)"; ctx.fillRect(0, 0, W, H);
    figure(FX, o.calm ? "hips" : "shiver", { xray: true, calm: o.calm, outline: "#5fd0ff", shake: o.calm ? 0 : 1 });
  } else if (kind === "skin") skin(o, u);
  else if (kind === "vessel") vessel(o, u);
  else if (kind === "brain") brain(u, i);
  else if (kind === "chart") chart(o, u);
  ctx.restore();
  if ((kind === "shower" && !o.ghost) || kind === "xray") timerBox(o.day ? o : { day: 1, t0: 0, t1: 0 }, u);
  headline(lines, col, u);
};
window.exportEvents = function () {
  return { duration: window.DURATION, cuts: SC.map(s => s[0]), kinds: SC.map(s => s[2]), water: SC.filter(s => s[2] === "shower" && !s[5].dry).map(s => [s[0], s[1]]), heart: [3.0, 3.5], up: 18.5 };
};
window.setup = async function () {
  await document.fonts.load("700 50px OswaldB");
  await document.fonts.load("600 50px InterSB");
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
