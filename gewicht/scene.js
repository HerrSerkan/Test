// "Leicht vs. schwer – was baut mehr Muskeln auf?" – deutsche Version (Idee: @appforthegym), ohne Sprecher, 16 s.
// Zahlen: Schoenfeld et al., 2015 (8 Wochen, trainierte Männer, jeder Satz bis zum Muskelversagen).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 16.0;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 470, LAB_Y = 640, FOOT = 1060, BAR_Y = 1150, SRC_Y = 1475;
const LX = 300, HX = 780;
const WEEKS = 2.4, WEEK_LEN = 1.0, RESULT = 10.4, STR = 11.4, END = 12.3, SRC = 13.0, LOOP = 15.0;
const BLUE = "#7cc8f8", ORANGE = "#f57a32";
const ROWS = [["Muskeln", 9.5, 9.3, "GLEICHSTAND", "#ffffff", "#1a1d2a"], ["Kraft", 8.8, 19.6, "SCHWER GEWINNT", ORANGE, "#ffffff"], ["Ausdauer", 16.6, -1.2, "LEICHT GEWINNT", BLUE, "#0e2030"]];
const TAG_T = [RESULT + 0.3, STR, END];

function bg() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#14161c"); g.addColorStop(0.5, "#1a1d24"); g.addColorStop(1, "#101216");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (const x of [LX, HX]) {
    const lg = ctx.createLinearGradient(0, LAB_Y + 40, 0, FOOT + 30);
    lg.addColorStop(0, "rgba(255,255,255,0.02)"); lg.addColorStop(1, "rgba(255,255,255,0.09)");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 60, LAB_Y + 70); ctx.lineTo(x + 60, LAB_Y + 70); ctx.lineTo(x + 220, FOOT + 20); ctx.lineTo(x - 220, FOOT + 20); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, FOOT + 20, 220, 30, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.03)"; ctx.beginPath(); ctx.ellipse(x, FOOT + 20, 220, 30, 0, 0, 7); ctx.fill();
  }
}

// glänzende Gliedmaße (Kapsel) von a nach b
function capsule(a, b, w) {
  const g = ctx.createLinearGradient(a[0] - w, a[1] - w, a[0] + w, a[1] + w);
  g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#d9dbe2"); g.addColorStop(1, "#9ea2ae");
  ctx.lineCap = "round";
  ctx.strokeStyle = "#6a6e7a"; ctx.lineWidth = w + 5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = w * 0.22; ctx.beginPath(); ctx.moveTo(a[0] - w * 0.2, a[1] - w * 0.2); ctx.lineTo(b[0] - w * 0.2, b[1] - w * 0.2); ctx.stroke();
}
// Kniebeuge in Seitenansicht. q: 0 stehend … 1 tief
function squatter(fx, q, heavy) {
  ctx.save(); ctx.translate(fx, FOOT); ctx.scale(0.64, 0.64); ctx.translate(-fx, -FOOT);
  const Ls = 150, Lt = 150;
  const foot = [fx + 30, FOOT];
  const hip = [fx - lerp(0, 70, q), FOOT - lerp(292, 175, q)];
  // Knie per Zwei-Glied-Kinematik (Knie nach vorne)
  const dx = hip[0] - foot[0], dy = hip[1] - foot[1], d = Math.min(Math.hypot(dx, dy), Ls + Lt - 1);
  const a = Math.atan2(dy, dx), b = Math.acos((Ls * Ls + d * d - Lt * Lt) / (2 * Ls * d));
  const knee = [foot[0] + Math.cos(a + b) * Ls, foot[1] + Math.sin(a + b) * Ls];
  const lean = lerp(0.12, 0.62, q);
  const sh = [hip[0] + Math.sin(lean) * 190, hip[1] - Math.cos(lean) * 190];
  const head = [sh[0] + Math.sin(lean) * 62, sh[1] - Math.cos(lean) * 62];
  const bar = [sh[0] - Math.cos(lean) * 6, sh[1] - 8];
  // Fuß, Beine
  capsule([foot[0] - 20, FOOT - 8], [foot[0] + 34, FOOT - 8], 26);
  capsule(foot, knee, 48);
  capsule(knee, hip, 56);
  // Rumpf
  capsule(hip, sh, 74);
  // Stange + Scheiben (hinter/auf dem Rücken)
  const plateR = heavy ? 78 : 30;
  ctx.fillStyle = "#1c1e24"; ctx.beginPath(); ctx.arc(bar[0], bar[1], plateR + 6, 0, 7); ctx.fill();
  const pg = ctx.createRadialGradient(bar[0] - plateR * 0.3, bar[1] - plateR * 0.3, 4, bar[0], bar[1], plateR);
  pg.addColorStop(0, "#f6f7fa"); pg.addColorStop(1, "#9ea2ae");
  ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(bar[0], bar[1], plateR, 0, 7); ctx.fill();
  ctx.strokeStyle = "#5a5e6a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bar[0], bar[1], plateR * 0.62, 0, 7); ctx.stroke();
  ctx.fillStyle = "#2a2c34"; ctx.beginPath(); ctx.arc(bar[0], bar[1], 9, 0, 7); ctx.fill();
  // Arm zur Stange
  const elbow = [sh[0] + 40, sh[1] + 50];
  capsule(sh, elbow, 34); capsule(elbow, [bar[0] + 14, bar[1] + 8], 30);
  // Kopf
  const hg = ctx.createRadialGradient(head[0] - 12, head[1] - 14, 4, head[0], head[1], 40);
  hg.addColorStop(0, "#ffffff"); hg.addColorStop(1, "#a6aab6");
  ctx.fillStyle = "#6a6e7a"; ctx.beginPath(); ctx.arc(head[0], head[1], 42, 0, 7); ctx.fill();
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(head[0], head[1], 39, 0, 7); ctx.fill();
  ctx.restore();
}

function head(t) {
  ctx.save(); ctx.textAlign = "center";
  const titleA = (1 - ramp(t, WEEKS - 0.25, WEEKS)) + ramp(t, LOOP + 0.2, LOOP + 0.5);
  if (titleA > 0) {
    ctx.globalAlpha = clamp(titleA);
    ctx.font = "600 96px InterSB"; ctx.letterSpacing = "-3px";
    const p1 = "Leicht", p2 = " vs. ", p3 = "schwer";
    const w1 = ctx.measureText(p1).width, w2 = ctx.measureText(p2).width, w3 = ctx.measureText(p3 + ".").width, x0 = 540 - (w1 + w2 + w3) / 2;
    ctx.textAlign = "left";
    ctx.fillStyle = BLUE; ctx.fillText(p1, x0, TITLE_Y);
    ctx.fillStyle = "#ffffff"; ctx.fillText(p2, x0 + w1, TITLE_Y);
    ctx.fillStyle = ORANGE; ctx.fillText(p3, x0 + w1 + w2, TITLE_Y);
    ctx.fillStyle = "#ffffff"; ctx.fillText(".", x0 + w1 + w2 + ctx.measureText(p3).width, TITLE_Y);
    ctx.textAlign = "center"; ctx.letterSpacing = "-1px";
    const sa = ramp(t, 0.6, 1.0) * (t > LOOP ? 0 : 1);
    ctx.globalAlpha = clamp(titleA) * sa; ctx.font = "600 44px InterSB"; ctx.fillStyle = "#a8acb8"; ctx.fillText("Was baut mehr Muskeln auf?", 540, TITLE_Y + 66);
  }
  // Wochen-Zähler
  if (t >= WEEKS && t < RESULT) {
    const w = Math.min(8, 1 + Math.floor((t - WEEKS) / WEEK_LEN));
    ctx.globalAlpha = ramp(t, WEEKS, WEEKS + 0.2);
    ctx.font = "600 64px InterSB"; ctx.letterSpacing = "-2px"; ctx.fillStyle = "#ffffff"; ctx.fillText(`Woche ${w} von 8`, 540, TITLE_Y);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i < w ? "#ffffff" : "rgba(255,255,255,0.18)"; rr(380 + i * 41, TITLE_Y + 24, 32, 6, 3); ctx.fill(); }
  }
  // Ergebnis
  if (t >= RESULT && t < LOOP + 0.2) {
    const a = ramp(t, RESULT, RESULT + 0.25) * (1 - ramp(t, LOOP - 0.3, LOOP));
    ctx.globalAlpha = a; ctx.font = "600 80px InterSB"; ctx.letterSpacing = "-2px"; ctx.fillStyle = "#ffffff"; ctx.fillText("Gleicher Muskel.", 540, TITLE_Y);
    ctx.font = "600 38px InterSB"; ctx.letterSpacing = "-1px";
    ctx.globalAlpha = a * ramp(t, STR, STR + 0.25); ctx.fillStyle = ORANGE; ctx.fillText("Schwer: mehr Kraft.", 540, TITLE_Y + 58);
    ctx.globalAlpha = a * ramp(t, END, END + 0.25); ctx.fillStyle = BLUE; ctx.fillText("Leicht: mehr Ausdauer.", 540, TITLE_Y + 104);
  }
  ctx.restore();
}

function labels() {
  ctx.save(); ctx.textAlign = "center"; ctx.letterSpacing = "-1px";
  ctx.font = "600 54px InterSB"; ctx.fillStyle = BLUE; ctx.fillText("Leicht", LX, LAB_Y);
  ctx.fillStyle = ORANGE; ctx.fillText("Schwer", HX, LAB_Y);
  ctx.font = "500 28px InterMed"; ctx.fillStyle = "#a8acb8"; ctx.fillText("25–35 Wdh.", LX, LAB_Y + 40); ctx.fillText("8–12 Wdh.", HX, LAB_Y + 40);
  ctx.restore();
}

function bars(t) {
  const prog = t < WEEKS ? 0 : t < RESULT ? clamp((t - WEEKS) / (8 * WEEK_LEN)) : 1;
  const fade = 1 - ramp(t, LOOP - 0.3, LOOP);
  if (prog <= 0 && t < WEEKS) return;
  ctx.save(); ctx.globalAlpha = ramp(t, WEEKS - 0.1, WEEKS + 0.2) * fade;
  const x0 = 330, full = 420, sc = full / 20;
  ROWS.forEach(([name, l, h, tag, tagBg, tagFg], r) => {
    const y = BAR_Y + r * 112;
    ctx.font = "600 42px InterSB"; ctx.letterSpacing = "-1px"; ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(name, 90, y + 4);
    const tp = back(ramp(t, TAG_T[r], TAG_T[r] + 0.3));
    if (tp > 0) {
      ctx.save(); ctx.translate(90, y + 52); ctx.scale(tp, tp);
      ctx.font = "600 22px InterSB"; ctx.letterSpacing = "0px"; const tw = ctx.measureText(tag).width + 28;
      ctx.fillStyle = tagBg; rr(0, -17, tw, 34, 17); ctx.fill(); ctx.fillStyle = tagFg; ctx.fillText(tag, 14, 1);
      ctx.restore();
    }
    [[l, BLUE, 0], [h, ORANGE, 1]].forEach(([v, col, k]) => {
      const yy = y - 12 + k * 34;
      ctx.fillStyle = "rgba(255,255,255,0.06)"; rr(x0, yy - 11, full, 22, 11); ctx.fill();
      const cur = v * easeOut(prog), w = Math.max(10, Math.abs(cur) * sc);
      ctx.fillStyle = col; rr(x0, yy - 11, cur < 0 ? 10 : w, 22, 11); ctx.fill();
      if (t > RESULT) {
        ctx.globalAlpha = ramp(t, RESULT, RESULT + 0.3) * fade; ctx.font = "600 30px InterSB"; ctx.fillStyle = col; ctx.textAlign = "left";
        ctx.fillText((v > 0 ? "+" : "−") + Math.abs(v).toFixed(1).replace(".", ",") + " %", x0 + (cur < 0 ? 10 : w) + 14, yy + 2);
        ctx.globalAlpha = ramp(t, WEEKS - 0.1, WEEKS + 0.2) * fade;
      }
    });
  });
  if (t > SRC) { ctx.globalAlpha = ramp(t, SRC, SRC + 0.4) * fade; ctx.font = "500 24px InterMed"; ctx.fillStyle = "#7a7e8a"; ctx.textAlign = "center"; ctx.fillText("Schoenfeld et al., 2015 · 8 Wochen · trainierte Männer · jeder Satz bis zum Versagen", 540, SRC_Y); }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bg(); head(t); labels();
  // Leicht: schnelle Wiederholungen, schwer: langsame
  const qL = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 0.95);
  const qH = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / 1.9);
  squatter(LX - 20, qL, false);
  squatter(HX - 20, qH, true);
  bars(t);
};
window.exportEvents = function () {
  return { duration: window.DURATION, weeks: Array.from({ length: 8 }, (_, i) => WEEKS + i * WEEK_LEN), result: RESULT, tags: TAG_T, src: SRC, loop: LOOP, repL: 0.95, repH: 1.9 };
};
window.setup = async function () {
  await document.fonts.load("600 50px InterSB");
  await document.fonts.load("500 50px InterMed");
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
