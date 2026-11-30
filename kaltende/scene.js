// "Beende jede Dusche kalt – 30 Tage" – deutsche Version (Idee: @body.simulated), mit Sprecher.
// render.js: await window.setup(timeline) -> window.renderFrame(t). Pro Satz eine Einstellung, Text Wort für Wort unter der Szene.
"use strict";
const W = 1080, H = 1920;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");
let TL, S, E, T = 0;

const HUD_Y = 410, FEET = 1185, MX = 430, CAP_X = 520, CAP_Y = 1300;
const YEL = "#ffd23f", TEAL = "#3fd6c6", RED = "#ff5468", BLUE = "#5ab0ff";

function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function seg(a, b, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
function pill(txt, x, y, bg, fg = "#0b1220", p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); const s = back(Math.min(1, p * 1.2)); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  ctx.font = "800 26px InterBlk"; ctx.letterSpacing = "2px"; const w = ctx.measureText(txt).width + 36;
  ctx.fillStyle = bg; rr(-w / 2, -24, w, 48, 24); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 1);
  ctx.restore();
}
const P = (t, a, d = 0.25) => ramp(t, a, a + d);

// ------------------------------------------------------------ Dusche + Figur (Seitenansicht, schaut nach rechts)
function stall(o) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0f1a26"); g.addColorStop(0.55, "#1a2a3a"); g.addColorStop(1, "#0c141e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Fliesen + Regal
  ctx.strokeStyle = "rgba(255,255,255,0.04)"; ctx.lineWidth = 2;
  for (let y = 460; y < FEET; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let x = 0; x < W; x += 70) { ctx.beginPath(); ctx.moveTo(x, 460); ctx.lineTo(x, FEET); ctx.stroke(); }
  ctx.fillStyle = "#2a4a5a"; rr(70, 860, 34, 90, 6); ctx.fill(); ctx.fillStyle = "#b8864a"; rr(112, 880, 30, 70, 6); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(60, 950, 110, 6);
  // Boden
  ctx.fillStyle = "#0a1018"; ctx.fillRect(0, FEET, W, H - FEET);
  ctx.fillStyle = "rgba(120,180,220,0.08)"; ctx.fillRect(0, FEET, W, 6);
  // Duschkopf oben links, Strahl schräg nach rechts unten
  ctx.strokeStyle = "#b9c4cf"; ctx.lineWidth = 12; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(110, 480); ctx.lineTo(230, 520); ctx.stroke();
  ctx.save(); ctx.translate(250, 528); ctx.rotate(0.55); ctx.fillStyle = "#d6dee6"; rr(-48, -14, 96, 28, 12); ctx.fill(); ctx.restore();
  if (o.water !== false) {
    const cold = o.cold ?? 1;
    const R = NB.rng(5);
    for (let i = 0; i < 40; i++) {
      const sp = R() * 0.8 - 0.1, off = R(), speed = 1.6 + R();
      for (let k = 0; k < 3; k++) {
        const u = ((T * speed) + off + k / 3) % 1;
        const x = 260 + u * (180 + sp * 360), y = 545 + u * 640;
        ctx.strokeStyle = cold > 0.5 ? `rgba(160,215,255,${0.35 + 0.3 * R()})` : `rgba(255,220,180,${0.3 + 0.3 * R()})`;
        ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + sp * 18, y + 34); ctx.stroke();
      }
    }
    if (cold <= 0.5) for (let i = 0; i < 6; i++) { const u = (T * 0.3 + i / 6) % 1; ctx.fillStyle = `rgba(255,255,255,${0.12 * Math.sin(u * Math.PI)})`; ctx.beginPath(); ctx.arc(380 + i * 40, 900 - u * 300, 40 + u * 30, 0, 7); ctx.fill(); }
  }
}
// mode: "skin" | "thermal" | "xray". pose: "stand" | "sit" | "out"
function man(mode, o = {}) {
  const x = MX + (o.dx || 0), f = FEET;
  const sit = o.sit || 0;
  const shake = (o.shake || 0) * Math.sin(T * 50) * 2.5;
  ctx.save(); ctx.translate(x + shake, f);
  ctx.translate(0, sit * 120);
  const skin = "#e7b48f", skinD = "#c99470";
  const col = part => {
    if (mode === "skin") return part === "shorts" ? "#26324a" : part === "hair" ? "#4a3020" : skin;
    if (mode === "thermal") {
      const warm = o.warmCore ?? 1;
      if (part === "torso" || part === "head") return ctx.createLinearGradient(0, -560, 0, -280);
      if (part === "shorts") return "#2a4a8a";
      return part === "arm" ? "#2ab0d0" : part === "hair" ? "#ffb040" : "#20a0c0";
    }
    return "rgba(20,40,60,0.7)";
  };
  const thermalTorso = () => { const g = ctx.createLinearGradient(0, -620, 0, -260); g.addColorStop(0, "#ffd040"); g.addColorStop(0.5, "#ff8030"); g.addColorStop(1, "#c040a0"); return g; };
  const fillC = part => (mode === "thermal" && (part === "torso" || part === "head")) ? thermalTorso() : col(part);
  // Beine
  const legC = fillC("leg");
  if (sit > 0.5) { seg([-10, -200], [90, -200], 46, legC); seg([90, -200], [90, -110], 40, legC); }
  else { seg([-14, -240], [-20, -20], 46, legC); seg([16, -240], [26, -20], 46, legC); }
  ctx.fillStyle = mode === "skin" ? skinD : legC; if (sit <= 0.5) { rr(-40, -26, 60, 24, 10); ctx.fill(); rr(-4, -26, 66, 24, 10); ctx.fill(); }
  // Rumpf
  ctx.fillStyle = fillC("torso"); rr(-58, -560, 116, 300, 50); ctx.fill();
  ctx.fillStyle = fillC("shorts"); rr(-60, -300, 120, 80, 18); ctx.fill();
  // Kopf
  const hy = -640;
  ctx.fillStyle = fillC("head"); ctx.beginPath(); ctx.arc(10, hy, 62, 0, 7); ctx.fill();
  ctx.fillStyle = col("hair"); ctx.beginPath(); ctx.arc(0, hy - 14, 60, Math.PI * 0.95, Math.PI * 1.9); ctx.fill();
  if (mode !== "xray") {
    ctx.fillStyle = mode === "skin" ? skin : "#ffb040"; ctx.beginPath(); ctx.moveTo(68, hy - 4); ctx.lineTo(84, hy + 14); ctx.lineTo(66, hy + 18); ctx.fill();   // Nase
    circle(44, hy - 12, 6, "#1a1a1a");
    ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 4; ctx.beginPath();
    if (o.gasp) { ctx.fillStyle = "#5a1a1a"; ctx.ellipse(56, hy + 32, 9, 13, 0, 0, 7); ctx.fill(); }
    else if (o.blow) { ctx.arc(62, hy + 30, 7, 0, 7); ctx.stroke(); }
    else { ctx.moveTo(44, hy + 32); ctx.lineTo(66, hy + 30); ctx.stroke(); }
  }
  // Arm (angewinkelt, Fäuste vor der Brust)
  const armC = fillC("arm");
  if (o.armOut) { seg([10, -520], [120, -470], 34, armC); seg([120, -470], [210, -500], 30, armC); circle(214, -500, 20, armC); }
  else { seg([10, -520], [30, -380], 34, armC); seg([30, -380], [110, -440], 30, armC); circle(116, -444, 20, armC); }
  // Röntgen: Umriss, Skelett, Lunge, Herz
  if (mode === "xray") {
    ctx.save(); ctx.shadowColor = TEAL; ctx.shadowBlur = 18; ctx.strokeStyle = TEAL; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(10, hy, 62, 0, 7); ctx.stroke(); rr(-58, -560, 116, 300, 50); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = "rgba(230,240,255,0.85)"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(14, hy, 44, 0, 7); ctx.stroke();
    for (let k = 0; k < 11; k++) circle(-24, -560 + k * 26, 7, "rgba(230,240,255,0.8)");
    ctx.lineWidth = 4; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-24, -530 + k * 26); ctx.quadraticCurveTo(30, -540 + k * 26, 44, -505 + k * 26); ctx.stroke(); }
    seg([-14, -250], [-20, -20], 8, "rgba(230,240,255,0.7)"); seg([16, -250], [26, -20], 8, "rgba(230,240,255,0.7)");
    const br = o.gasp ? 1 + 0.18 * Math.abs(Math.sin(T * 9)) : 1 + 0.05 * Math.sin(T * 2.5);
    ctx.fillStyle = "rgba(120,200,255,0.35)"; ctx.beginPath(); ctx.ellipse(12, -470, 34 * br, 64 * br, 0, 0, 7); ctx.fill();
    const hb = 1 + 0.22 * Math.pow(Math.abs(Math.sin(T * (o.fast ? 10 : 4))), 8);
    ctx.save(); ctx.translate(26, -430); ctx.scale(hb, hb); ctx.shadowColor = RED; ctx.shadowBlur = o.heart ? 40 : 18;
    ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(0, 16); ctx.bezierCurveTo(-26, -2, -15, -26, 0, -12); ctx.bezierCurveTo(15, -26, 26, -2, 0, 16); ctx.fill(); ctx.restore();
  }
  // Kältesensoren auf der Haut
  if (o.sensors) {
    const R = NB.rng(17);
    for (let k = 0; k < 26; k++) {
      const px = -50 + R() * 100, py = -620 + R() * 560, fl = 0.5 + 0.5 * Math.sin(T * 12 + k * 1.9);
      ctx.save(); ctx.shadowColor = "#bfe8ff"; ctx.shadowBlur = 16 * fl * o.sensors; circle(px, py, 4 + 4 * fl * o.sensors, `rgba(220,245,255,${0.4 + 0.6 * fl * o.sensors})`); ctx.restore();
    }
  }
  if (o.blow) for (let k = 0; k < 4; k++) { const u = (T * 0.8 + k / 4) % 1; ctx.fillStyle = `rgba(220,240,255,${0.5 * (1 - u)})`; ctx.beginPath(); ctx.arc(90 + u * 140, hy + 30 - u * 20, 10 + u * 24, 0, 7); ctx.fill(); }
  ctx.restore();
  return { head: [x + 10, f + sit * 120 + hy] };
}

// ------------------------------------------------------------ Einblendungen
function timerRing(x, y, secs, u, label) {
  ctx.save();
  circle(x, y, 92, "rgba(8,14,22,0.85)");
  ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(x, y, 72, 0, 7); ctx.stroke();
  ctx.strokeStyle = TEAL; ctx.beginPath(); ctx.arc(x, y, 72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeOut(u)); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 46px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(secs >= 60 ? "1 MIN" : `${Math.round(secs * easeOut(u))} s`, x, y + 2);
  ctx.restore();
  pill(label, x, y - 130, TEAL, "#06201d", 1);
}
function hud(day) {
  ctx.save(); ctx.font = "900 30px InterBlk"; ctx.letterSpacing = "2px"; ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("TAG", 120, HUD_Y); ctx.fillStyle = YEL; ctx.font = "900 44px InterBlk"; ctx.fillText(String(day), 196, HUD_Y + 2);
  const dw = ctx.measureText(String(day)).width;
  ctx.font = "800 24px InterBlk"; ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fillText("/ 30", 196 + dw + 12, HUD_Y + 4);
  for (let i = 0; i < 30; i++) {
    const c = i < day ? (i < 7 ? TEAL : i < 14 ? "#6fc3ff" : i < 21 ? "#a990ff" : YEL) : "rgba(255,255,255,0.12)";
    ctx.fillStyle = c; rr(380 + i * 17, HUD_Y - 14, 11, 28, 4); ctx.fill();
  }
  ctx.restore();
}
function hand(x, y, open, label) {
  // vergrößerte Hand mit Gefäß-Abkürzung zwischen Arterie (rot) und Vene (blau)
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, 230, "rgba(8,14,22,0.92)");
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 226, 0, 7); ctx.clip();
  ctx.fillStyle = "#e7b48f"; rr(-150, -40, 300, 260, 60); ctx.fill();
  for (let k = 0; k < 4; k++) { rr(-140 + k * 72, -200, 58, 190, 28); ctx.fill(); }
  // Gefäße
  ctx.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const fx = -111 + k * 72;
    seg([fx - 10, 200], [fx - 10, -170], 10, "#d8304a"); seg([fx + 12, -170], [fx + 12, 200], 10, "#3a6ad8");
    // Abkürzung
    const w = 4 + 8 * open;
    seg([fx - 10, 40], [fx + 12, 70], w, open > 0.5 ? "#ff6a7a" : "rgba(255,106,122,0.35)");
    // Blutfluss
    for (let i = 0; i < 4; i++) { const u = (T * (0.6 + open * 0.6) + i / 4 + k * 0.1) % 1; circle(fx - 10, 200 - u * 370 * (open > 0.5 ? 0.45 : 1), 6, "#ff9aa6"); }
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 228, 0, 7); ctx.stroke();
  ctx.restore();
  pill(label, x, y + 270, open > 0.5 ? "#ff8a5a" : BLUE, "#0b1220", 1);
}

// ------------------------------------------------------------ Einstellungen (je Satz)
function dayAt(si, t) {
  if (si === 0) return Math.max(1, Math.round(30 * easeIO(clamp((t - S[0]) / (E[0] - S[0] + 0.3)))));
  if (si < 12) return 1; if (si < 16) return 8 + Math.min(6, Math.floor((t - S[12]) / 1.5));
  if (si < 19) return 15 + Math.min(6, Math.floor((t - S[16]) / 1.5)); if (si < 21) return 22 + Math.min(6, Math.floor((t - S[19]) / 1.5));
  return 30;
}
function shot(si, t) {
  const s0 = S[si], u = clamp((t - s0) / Math.max(0.5, (S[si + 1] || TL.duration) - s0));
  const w = word => TOKT(si, word);
  switch (si) {
    case 0: stall({}); man("thermal", { gasp: true, shake: 1 }); pill("KALTES WASSER", 300, 600, BLUE, "#06121f", P(t, s0 + 0.2)); pill("JAPS!", 640, 610, RED, "#fff", P(t, s0 + 0.8)); pill("KERN BLEIBT WARM", 650, 860, YEL, "#2a1a00", P(t, s0 + 1.3)); break;
    case 1: stall({}); man("xray", { gasp: true }); pill("JAPS-REFLEX", 650, 620, RED, "#fff", P(t, w("Japsen"))); pill("NICHT STOPPBAR?", 650, 690, YEL, "#2a1a00", P(t, w("stoppen"))); break;
    case 2: { const k = ramp(t, w("dann"), w("dann") + 0.5); stall({ cold: k > 0.5 ? 1 : 0 }); man("skin", {}); pill("NORMALE DUSCHE", 640, 620, "#ffb36a", "#2a1400", P(t, s0 + 0.1) * (1 - k)); pill("AUF KALT DREHEN", 640, 620, BLUE, "#06121f", k); break; }
    case 3: stall({}); man("skin", { blow: true }); pill("LANGSAM AUSATMEN", 650, 620, TEAL, "#06201d", P(t, s0 + 0.1)); break;
    case 4: stall({ water: false }); man("xray", { heart: true }); pill("HERZ ODER BLUTDRUCK?", 620, 620, RED, "#fff", P(t, s0 + 0.1)); pill("SCHWANGER?", 620, 690, RED, "#fff", P(t, w("schwanger"))); break;
    case 5: { stall({ water: false }); man("xray", { heart: true }); pill("DANN LASS ES AUS", 620, 620, RED, "#fff", P(t, s0 + 0.05)); const p = back(P(t, w("lass"), 0.3)); ctx.save(); ctx.translate(250, 800); ctx.scale(p, p); ctx.strokeStyle = RED; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.lineTo(60, 60); ctx.moveTo(60, -60); ctx.lineTo(-60, 60); ctx.stroke(); ctx.restore(); break; }
    case 6: case 12: case 16: case 19: {
      stall({}); man("skin", { shake: si === 6 ? 0.6 : 0.2 });
      const secs = { 6: 10, 12: 20, 16: 30, 19: 60 }[si], lab = { 6: "WOCHE 1 · 10 S", 12: "WOCHE 2 · 20 S", 16: "WOCHE 3 · 30 S", 19: "WOCHE 4 · 1 MIN" }[si];
      timerRing(760, 880, secs, ramp(t, s0 + 0.2, s0 + 1.6), lab); break;
    }
    case 7: stall({}); man("skin", { sensors: ramp(t, w("feuern") - 0.3, w("feuern")), gasp: t > w("japst") }); pill("KÄLTESENSOREN", 650, 620, BLUE, "#06121f", P(t, s0 + 0.1)); pill("JAPS!", 650, 690, RED, "#fff", P(t, w("japst"))); break;
    case 8: stall({}); man("xray", { gasp: true }); pill("DAS IST EIN REFLEX", 650, 620, YEL, "#2a1a00", P(t, w("Reflex") - 0.1)); break;
    case 9: {
      stall({}); man("xray", { fast: true, gasp: true });
      // EKG
      ctx.save(); ctx.fillStyle = "rgba(8,14,22,0.85)"; rr(560, 760, 380, 170, 16); ctx.fill(); ctx.beginPath(); ctx.rect(570, 770, 360, 150); ctx.clip();
      ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.beginPath();
      for (let x = 0; x <= 360; x += 3) { const ph = (x / 40 - T * 6) % 1, v = ph < 0 ? ph + 1 : ph; const y = 845 - (v > 0.45 && v < 0.5 ? 60 : v > 0.5 && v < 0.55 ? -30 : 0); x === 0 ? ctx.moveTo(570 + x, y) : ctx.lineTo(570 + x, y); }
      ctx.stroke(); ctx.restore();
      pill("PULS ↑  ATMUNG ↑", 750, 720, RED, "#fff", P(t, w("springen") - 0.2)); break;
    }
    case 10: { const k = easeOut(ramp(t, w("setz") - 0.2, w("setz") + 0.4)); stall({ water: false }); man("skin", { sit: k }); pill("SCHWINDELIG?", 660, 620, YEL, "#2a1a00", P(t, s0)); pill("HINSETZEN", 660, 690, TEAL, "#06201d", P(t, w("setz"))); break; }
    case 11: {
      stall({ water: false }); man("xray", { heart: true, fast: true }); pill("BRUSTSCHMERZEN?", 660, 620, RED, "#fff", P(t, s0));
      const p = back(P(t, w("Hilfe") - 0.2, 0.3)); ctx.save(); ctx.translate(760, 860); ctx.scale(p, p);
      ctx.fillStyle = "#1e2a38"; rr(-60, -110, 120, 220, 18); ctx.fill(); ctx.fillStyle = RED; rr(-48, -94, 96, 160, 10); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "900 44px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("112", 0, -14); ctx.restore(); break;
    }
    case 13: stall({}); man("skin", {}); hand(700, 800, 1, "ABKÜRZUNGEN OFFEN"); break;
    case 14: { const k = ramp(t, w("Herzschlägen") - 0.4, w("Herzschlägen") + 0.2); stall({}); man("skin", {}); hand(700, 800, 1 - k, k > 0.5 ? "ZU – IN WENIGEN HERZSCHLÄGEN" : "ABKÜRZUNGEN OFFEN"); break; }
    case 15: stall({}); man("thermal", {}); pill("HAUT KALT", 300, 640, BLUE, "#06121f", P(t, w("kalt") - 0.1)); pill("HERZ + GEHIRN WARM", 650, 700, YEL, "#2a1a00", P(t, w("warm") - 0.3)); break;
    case 17: {
      stall({}); man("skin", {});
      const lv = lerp(5, 1, ramp(t, s0 + 0.2, E[17]));
      ctx.save(); ctx.fillStyle = "rgba(8,14,22,0.85)"; rr(600, 720, 300, 220, 18); ctx.fill();
      ctx.font = "900 24px InterBlk"; ctx.letterSpacing = "2px"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText("ALARM", 750, 760);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i < lv ? (i > 2 ? RED : YEL) : "rgba(255,255,255,0.1)"; rr(640 + i * 46, 900 - i * 24 - 40, 34, 40 + i * 24, 6); ctx.fill(); }
      ctx.restore(); pill("WIRD LEISER", 750, 980, TEAL, "#06201d", P(t, w("leiser") - 0.2)); break;
    }
    case 18: {
      stall({}); man("skin", {});
      ctx.save(); ctx.fillStyle = "rgba(8,14,22,0.9)"; rr(540, 650, 420, 340, 18); ctx.fill();
      ctx.font = "800 22px InterBlk"; ctx.letterSpacing = "2px"; ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.textAlign = "left"; ctx.fillText("JAPSEN (EINE STUDIE)", 570, 690);
      const k = easeOut(ramp(t, w("Fünftel") - 0.6, w("Fünftel") + 0.2));
      ctx.fillStyle = "#fff"; ctx.font = "800 24px InterBlk"; ctx.fillText("DUSCHE 1", 570, 750); ctx.fillText("DUSCHE 6", 570, 860);
      ctx.fillStyle = RED; rr(570, 770, 360, 40, 10); ctx.fill();
      ctx.fillStyle = TEAL; rr(570, 880, lerp(360, 288, k), 40, 10); ctx.fill();
      if (k > 0.3) { ctx.globalAlpha = k; ctx.fillStyle = TEAL; ctx.font = "900 34px InterBlk"; ctx.fillText("≈ −20 %", 760, 965); }
      ctx.restore(); break;
    }
    case 20: { const k = ramp(t, w("langsamer"), E[20]); stall({ water: false }); man("skin", { dx: 120 }); hand(720, 820, lerp(0, 1, k * 0.8), k > 0.5 ? "ÖFFNEN SICH – LANGSAMER" : "DRAUSSEN: WIEDER WARM"); break; }
    case 21: {
      stall({ water: false }); man("skin", { dx: 120 });
      ctx.save(); ctx.fillStyle = "rgba(8,14,22,0.9)"; rr(130, 620, 820, 380, 20); ctx.fill();
      const k = ramp(t, s0 + 0.1, E[21]);
      for (let i = 0; i < 30; i++) { const cx = 170 + (i % 10) * 76, cy = 660 + Math.floor(i / 10) * 76; const on = i < 30 * k; ctx.fillStyle = on ? (i < 7 ? TEAL : i < 14 ? "#6fc3ff" : i < 21 ? "#a990ff" : YEL) : "rgba(255,255,255,0.08)"; rr(cx, cy, 64, 64, 10); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.font = "900 52px InterBlk"; ctx.textAlign = "center"; ctx.fillText(`≈ ${Math.round(16 * k)} MIN KÄLTE`, 540, 965);
      ctx.restore(); break;
    }
    case 22: stall({}); man("xray", { gasp: true }); pill("DAS JAPSEN VON TAG 1?", 640, 620, YEL, "#2a1a00", P(t, s0)); break;
    default: {   // 23: Vergleich Tag 1 / Tag 30, dann zurück zum Anfang
      stall({}); man("thermal", {});
      ctx.save(); ctx.fillStyle = "rgba(8,14,22,0.88)"; rr(560, 660, 400, 300, 18); ctx.fill();
      ctx.font = "800 24px InterBlk"; ctx.letterSpacing = "2px"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText("TAG 1", 660, 700); ctx.fillText("TAG 30", 860, 700);
      const k = easeOut(ramp(t, w("kleiner") - 0.3, w("kleiner") + 0.3));
      for (const [x, s, c] of [[660, 1, RED], [860, lerp(1, 0.55, k), TEAL]]) { ctx.fillStyle = c; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(x, 830, 50 * s, 100 * s, 0, 0, 7); ctx.fill(); }
      ctx.restore(); pill("WAHRSCHEINLICH KLEINER", 760, 1010, TEAL, "#06201d", P(t, w("kleiner")));
    }
  }
  hud(dayAt(si, t));
}
function TOKT(si, word) {
  const k = TOK.find(k => k.si === si && k.text.replace(/[^\wäöüÄÖÜß]/g, "").toLowerCase() === word.toLowerCase());
  return k ? k.s : S[si] + 0.3;
}
let TOK = [];

// ------------------------------------------------------------ Untertitel (Wort für Wort, unter der Szene)
function caption(t) {
  const card = TL.cards.find(c => t >= c.start - 0.05 && t < c.end);
  if (!card) return;
  ctx.save(); ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
  const size = 60, lh = 76;
  const lines = card.lines;
  const y0 = CAP_Y + (3 - lines.length) * lh * 0.5;
  lines.forEach((line, li) => {
    ctx.font = `900 ${size}px InterBlk`;
    const words = line.map(k => k.text.toUpperCase());
    const ws = words.map(w => ctx.measureText(w).width), gap = size * 0.28;
    const tot = ws.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    const scale = Math.min(1, 820 / tot);
    let x = CAP_X - tot * scale / 2;
    const y = y0 + li * lh;
    line.forEach((k, i) => {
      const p = ramp(t, k.s - 0.04, k.s + 0.16);
      if (p > 0) {
        ctx.save(); ctx.translate(x + ws[i] * scale / 2, y + (1 - easeOut(p)) * 12); ctx.scale(scale * (0.9 + 0.1 * back(p)), scale * (0.9 + 0.1 * back(p)));
        ctx.globalAlpha = easeOut(p);
        ctx.font = `900 ${size}px InterBlk`; ctx.textAlign = "center";
        const hot = k.style === "heavy";
        if (hot) { const tw = ws[i] + 24; ctx.fillStyle = YEL; rr(-tw / 2, -size * 0.82, tw, size * 1.04, 12); ctx.fill(); ctx.fillStyle = "#14100a"; }
        else { ctx.lineWidth = 10; ctx.strokeStyle = "rgba(0,0,0,0.75)"; ctx.strokeText(words[i], 0, 0); ctx.fillStyle = "#f2f4f8"; }
        ctx.fillText(words[i], 0, 0);
        ctx.restore();
      }
      x += (ws[i] + gap) * scale;
    });
  });
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  let si = 0; for (let i = 0; i < S.length; i++) if (t >= S[i] - 0.1) si = i;
  shot(si, t);
  const fi = ramp(t, S[si] - 0.1, S[si] + 0.12);
  if (si > 0 && fi < 1) { ctx.save(); ctx.globalAlpha = 1 - fi; shot(si - 1, t); ctx.restore(); }
  caption(t);
  const fade = Math.max(1 - ramp(t, 0, 0.15), ramp(t, TL.duration - 0.4, TL.duration));
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  return { duration: TL.duration, cuts: S.slice(1), water: [[0, S[4]], [S[6], S[10]], [S[12], S[20]], [S[22], TL.duration]],
    gasp: [S[0] + 0.8, TOKT(1, "Japsen"), TOKT(7, "japst")], knob: TOKT(2, "dann"), cross: TOKT(5, "lass"), timers: [S[6], S[12], S[16], S[19]],
    sit: TOKT(10, "setz"), phone: TOKT(11, "Hilfe"), snap: TOKT(14, "Herzschlägen"), chart: TOKT(18, "Fünftel"), cal: S[21], end: TOKT(23, "kleiner") };
};
window.setup = async function (timeline) {
  TL = timeline;
  S = TL.sentences.map(s => s.start);
  E = TL.sentences.map(s => s.end);
  TOK = [];
  for (const c of TL.cards) for (const l of c.lines) for (const k of l) TOK.push({ ...k, si: c.sentence });
  TL.duration = Math.round((E[E.length - 1] + 1.3) * 100) / 100;
  window.DURATION = TL.duration;
  await document.fonts.load("900 50px InterBlk");
  return true;
};
