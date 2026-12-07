// "Die neun körperlichen Phobien" – deutsche Version (Idee: @white_tais), ohne Sprecher, 68,3 s.
// Nachts auf einer Brücke: neun Menschen, neun Ängste. Jede Phobie: kurzer Auftritt auf der Brücke, dann ihre Szene.
// Alles über Keyframe-Listen [t, wert] gesteuert (valAt = linear mit Easing, stateAt = Stufe).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 68.3;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const stateAt = (L, t) => { let v = L[0][1]; for (const k of L) if (t >= k[0]) v = k[1]; return v; };
function valAt(L, t, i = 1) {
  if (t <= L[0][0]) return L[0][i];
  for (let k = 1; k < L.length; k++) if (t <= L[k][0]) { const a = L[k - 1], b = L[k]; return lerp(a[i], b[i], easeIO((t - a[0]) / Math.max(1e-6, b[0] - a[0]))); }
  return L[L.length - 1][i];
}
const win = (t, a, b, f = 0.3) => ramp(t, a, a + f) * (1 - ramp(t, b - f, b));

// ------------------------------------------------------------ Figuren & Phobien
// Kleidung: body, pants, hat, hatCol, stripes, prop, tie
const CH = [
  { body: "#2a4a8a", pants: "#2a3a5a", hat: "cap", hatCol: "#2a3a6a", prop: "ring", vest: "#f07a2a" },
  { body: "#2a3a7a", pants: "#2a3a6a", hat: "cap", hatCol: "#2a3a8a", prop: "torch", stripes: "#8aa0e0" },
  { body: "#b02a3a", pants: "#2a2a3a", hat: "bun", hatCol: "#5a2a1a", prop: "spray", check: true },
  { body: "#1e6a5a", pants: "#3a3a4a", hat: "helmet", hatCol: "#f07a2a", prop: "rope" },
  { body: "#f2f2f2", pants: "#2a3a6a", hat: "bob", hatCol: "#7a3a1a", prop: "popcorn", stripes: "#1a1a2a" },
  { body: "#f0c020", pants: "#d0a010", hat: "hood", hatCol: "#f0c020", prop: "umbrella" },
  { body: "#a8c0e0", pants: "#a8c0e0", hat: null, prop: null, dots: true },
  { body: "#3a6a3a", pants: "#2a2a3a", hat: "beanie", hatCol: "#c8303a", prop: "torch2" },
  { body: "#f2f2f2", pants: "#2a2a3a", hat: null, prop: "case", tie: "#d0303a" },
];
const PH_NAME = ["THALASSOPHOBIE", "NYKTOPHOBIE", "ARACHNOPHOBIE", "AKROPHOBIE", "COULROPHOBIE", "ASTRAPHOBIE", "TRYPANOPHOBIE", "MEGALOPHOBIE", "KLAUSTROPHOBIE"];
const PH_TAG = ["TIEFES WASSER", "DUNKELHEIT", "SPINNEN", "HÖHE", "CLOWNS", "GEWITTER", "SPRITZEN", "RIESIGES", "ENGE"];
const PH_COL = ["#7ae0ff", "#ffd27a", "#b8f07a", "#a8d0ff", "#ff9af0", "#ffe87a", "#7affd0", "#ffb89a", "#ff8a9a"];
const PH_DESC = [["Angst vor tiefem, offenem Wasser.", "Denkt ständig daran, was darunter ist."], ["Angst vor der Dunkelheit.", "Schläft immer noch mit Licht im Flur."],
  ["Angst vor Spinnen.", "Checkt jede Ecke, bevor sie sich setzt."], ["Angst vor Höhe.", "Schaut nicht mal übers Balkongeländer."],
  ["Angst vor Clowns.", "Geht, sobald einer auf der Party auftaucht."], ["Angst vor Donner und Blitz.", "Zählt nach jedem Blitz die Sekunden."],
  ["Angst vor Spritzen.", "Muss bei jeder Impfung wegschauen."], ["Angst vor riesigen Dingen.", "Fühlt sich neben Schiffen winzig."], ["Angst vor engen Räumen.", "Nimmt immer die Treppe. Immer."]];
// Zeitplan je Phobie: [Start, Szenenwechsel, Ende]
const SEG = [[7.0, 9.6, 14.0], [14.0, 16.0, 20.0], [20.0, 22.0, 26.0], [26.0, 28.0, 32.0], [32.0, 34.0, 38.0], [38.0, 40.0, 44.0], [44.0, 46.0, 50.0], [50.0, 52.0, 56.0], [56.0, 58.0, 62.0]];
const INTRO_TXT = [0.3, 3.8], TITLE = [4.0, 6.6], END = 62.0, END_TITLE = 62.4, END_Q = 63.4, LIGHTS_OUT = 66.4;
// Ereignisse in den Szenen
const SHARK = [[10.4, 1300], [13.6, -400]];
const EYES = [[16.0, 0], [18.0, 8], [19.4, 14]], TORCH_OFF = [[18.3, 18.9], [19.2, 19.35]];
const SPIDER = [[22.2, -120], [23.6, 140], [24.2, 110], [25.6, 160]];
const CRACK = [[29.8, 0], [31.6, 1]];
const CLOWN = 35.6;
const FLASH = [41.2, 42.5], FLIP = 42.5;
const BPM = [[46.0, 84], [47.0, 96], [48.0, 112], [49.6, 126]], NEEDLE = [[47.2, 1300], [48.8, 760]];
const ZOOMOUT = [[52.0, 2.2], [54.6, 1.0]];
const SQUEEZE = [[58.8, 0], [61.6, 1]], ALARM = 59.8;
let T = 0;

function figure(x, y, s, c, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const wk = o.walk ? Math.sin(t * 7 + (o.ph || 0)) : 0, bob = o.walk ? Math.abs(wk) * 4 : 0;
  ctx.translate(0, -bob);
  // Beine
  ctx.strokeStyle = c.pants; ctx.lineWidth = 16; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-9, -110); ctx.lineTo(-9 + wk * 26, 0); ctx.moveTo(9, -110); ctx.lineTo(9 - wk * 26, 0); ctx.stroke();
  ctx.fillStyle = "#1a1a24"; ctx.beginPath(); ctx.ellipse(-9 + wk * 26 + 6, 2, 13, 6, 0, 0, 7); ctx.ellipse(9 - wk * 26 + 6, 2, 13, 6, 0, 0, 7); ctx.fill();
  // Körper
  ctx.fillStyle = c.body; rr(-26, -200, 52, 100, 14); ctx.fill();
  if (c.stripes) { ctx.fillStyle = c.stripes; for (let i = 0; i < 5; i++) ctx.fillRect(-26, -192 + i * 20, 52, 7); }
  if (c.check) { ctx.fillStyle = "rgba(0,0,0,0.3)"; for (let i = 0; i < 4; i++) { ctx.fillRect(-26, -196 + i * 24, 52, 8); ctx.fillRect(-22 + i * 14, -200, 6, 100); } }
  if (c.dots) { ctx.fillStyle = "#e8f0ff"; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(-16 + (i % 3) * 16, -186 + Math.floor(i / 3) * 28, 4, 0, 7); ctx.fill(); } }
  if (c.vest) { ctx.fillStyle = c.vest; rr(-24, -196, 48, 70, 10); ctx.fill(); ctx.fillStyle = "#f2f2f2"; ctx.fillRect(-24, -170, 48, 6); ctx.fillRect(-24, -150, 48, 6); }
  if (c.tie) { ctx.fillStyle = c.tie; ctx.beginPath(); ctx.moveTo(-5, -198); ctx.lineTo(5, -198); ctx.lineTo(7, -140); ctx.lineTo(0, -130); ctx.lineTo(-7, -140); ctx.closePath(); ctx.fill(); }
  // Arme
  const aa = o.arms || "walk";
  ctx.strokeStyle = c.body === "#f2f2f2" && !c.stripes ? "#e8e8ee" : c.body; ctx.lineWidth = 13;
  const handR = [0, 0], handL = [0, 0];
  const armTo = (sx, ex, ey, h) => { ctx.beginPath(); ctx.moveTo(sx, -190); ctx.lineTo(ex, ey); ctx.stroke(); h[0] = ex; h[1] = ey; };
  if (aa === "out") { armTo(-22, -84, -170, handL); armTo(22, 84, -170, handR); }
  else if (aa === "head") { armTo(-22, -30, -268, handL); armTo(22, 30, -268, handR); }
  else if (aa === "eyes") { armTo(-22, -12, -238, handL); armTo(22, 12, -238, handR); }
  else if (aa === "hold") { armTo(-22, -34, -120, handL); armTo(22, 46, -150, handR); }
  else if (aa === "up") { armTo(-22, -40, -120, handL); armTo(22, 30, -270, handR); }
  else { armTo(-22, -26 - wk * 18, -110, handL); armTo(22, 26 + wk * 18, -110, handR); }
  ctx.fillStyle = "#f2f2f2"; for (const h of [handL, handR]) { ctx.beginPath(); ctx.arc(h[0], h[1], 7, 0, 7); ctx.fill(); }
  // Kopf
  ctx.fillStyle = "#f6f6f8"; ctx.beginPath(); ctx.arc(0, -238, 34, 0, 7); ctx.fill();
  if (o.eyes !== false && aa !== "eyes") { ctx.fillStyle = "#1a1a24"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(8 + k * 9, -240, 2.6, o.scared ? 4.5 : 3, 0, 0, 7); ctx.fill(); } }
  ctx.fillStyle = c.hatCol;
  switch (c.hat) {
    case "cap": ctx.beginPath(); ctx.arc(0, -246, 36, Math.PI, 0); ctx.fill(); rr(0, -252, 46, 10, 4); ctx.fill(); ctx.fillStyle = "#f2f2f2"; ctx.fillRect(-30, -258, 60, 4); break;
    case "helmet": ctx.beginPath(); ctx.arc(0, -246, 38, Math.PI, 0); ctx.fill(); rr(-40, -250, 80, 8, 4); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(-3, -282, 6, 34); break;
    case "beanie": ctx.beginPath(); ctx.arc(0, -246, 36, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#f2e8e0"; rr(-37, -252, 74, 12, 5); ctx.fill(); ctx.beginPath(); ctx.arc(0, -284, 9, 0, 7); ctx.fill(); break;
    case "bun": ctx.beginPath(); ctx.arc(0, -246, 35, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.beginPath(); ctx.arc(-10, -282, 14, 0, 7); ctx.fill(); ctx.fillStyle = "#ff6aa0"; ctx.fillRect(-18, -276, 16, 6); break;
    case "bob": ctx.beginPath(); ctx.arc(0, -244, 37, Math.PI, 0); ctx.lineTo(37, -214); ctx.lineTo(24, -214); ctx.lineTo(24, -240); ctx.lineTo(-24, -240); ctx.lineTo(-24, -214); ctx.lineTo(-37, -214); ctx.closePath(); ctx.fill(); break;
    case "hood": ctx.beginPath(); ctx.arc(0, -238, 42, 0, 7); ctx.arc(0, -236, 30, 0, 7, true); ctx.fill("evenodd"); break;
  }
  // Requisiten (an der rechten Hand)
  const [hx, hy] = handR;
  switch (c.prop) {
    case "ring": ctx.strokeStyle = "#f2f2f2"; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(hx + 4, hy + 30, 26, 0, 7); ctx.stroke(); ctx.strokeStyle = "#e8402a"; ctx.setLineDash([12, 14]); ctx.stroke(); ctx.setLineDash([]); break;
    case "torch": case "torch2": ctx.fillStyle = "#3a3a44"; rr(hx - 4, hy - 6, 24, 12, 3); ctx.fill(); if (o.light !== false) { const g = ctx.createRadialGradient(hx + 22, hy, 2, hx + 22, hy, 40); g.addColorStop(0, "rgba(255,240,180,0.9)"); g.addColorStop(1, "rgba(255,240,180,0)"); ctx.fillStyle = g; ctx.fillRect(hx - 20, hy - 40, 84, 80); } break;
    case "spray": ctx.fillStyle = "#ff7aa0"; rr(hx - 7, hy - 40, 14, 44, 4); ctx.fill(); ctx.fillStyle = "#f2f2f2"; ctx.fillRect(hx - 5, hy - 46, 10, 7); break;
    case "rope": ctx.strokeStyle = "#e0b040"; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(hx, hy + 26, 16, 22, 0, 0, 7); ctx.stroke(); } break;
    case "popcorn": ctx.fillStyle = "#f2f2f2"; ctx.beginPath(); ctx.moveTo(hx - 14, hy - 30); ctx.lineTo(hx + 14, hy - 30); ctx.lineTo(hx + 10, hy + 4); ctx.lineTo(hx - 10, hy + 4); ctx.fill(); ctx.fillStyle = "#e8302a"; ctx.fillRect(hx - 6, hy - 30, 5, 34); ctx.fillRect(hx + 3, hy - 30, 5, 34); ctx.fillStyle = "#fff4c0"; ctx.beginPath(); ctx.arc(hx - 6, hy - 32, 7, 0, 7); ctx.arc(hx + 6, hy - 34, 7, 0, 7); ctx.fill(); break;
    case "umbrella": if (!o.flipUmb) { ctx.strokeStyle = "#1a1a24"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 20, -330); ctx.stroke(); ctx.fillStyle = "#1c2440"; ctx.beginPath(); ctx.ellipse(hx - 20, -330, 110, 46, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#ffe87a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(hx - 20, -330, 110, 46, 0, Math.PI, 0); ctx.stroke(); }
      else { ctx.strokeStyle = "#1a1a24"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx - 10, -330); ctx.stroke(); ctx.fillStyle = "#1c2440"; ctx.beginPath(); ctx.ellipse(hx - 10, -330, 90, 60, 0, 0, Math.PI); ctx.fill(); } break;
    case "case": ctx.fillStyle = "#8a5a2a"; rr(hx - 26, hy, 52, 38, 5); ctx.fill(); ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 3; ctx.strokeRect(hx - 10, hy - 6, 20, 8); break;
  }
  ctx.restore();
}

// ------------------------------------------------------------ Hintergründe
function nightSky(t, top = "#06121e", bot = "#103040") {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(0.5, bot); g.addColorStop(1, "#04080e"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.25 * Math.sin(t * 1.5 + i)})`; ctx.fillRect((i * 173) % W, 200 + (i * 97) % 700, 2.5, 2.5); }
}
function bridge(t, zoom, focus) {
  nightSky(t);
  ctx.save(); ctx.translate(540, 1000); ctx.scale(zoom, zoom); ctx.translate(-540, -1000);
  // Mond
  const mg = ctx.createRadialGradient(700, 820, 40, 700, 820, 260); mg.addColorStop(0, "rgba(230,240,255,0.35)"); mg.addColorStop(1, "rgba(230,240,255,0)"); ctx.fillStyle = mg; ctx.fillRect(400, 520, 600, 600);
  ctx.fillStyle = "#e8eef6"; ctx.beginPath(); ctx.arc(700, 820, 110, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(180,195,215,0.5)"; ctx.beginPath(); ctx.arc(670, 790, 22, 0, 7); ctx.arc(730, 850, 14, 0, 7); ctx.arc(740, 790, 10, 0, 7); ctx.fill();
  // Büsche
  ctx.fillStyle = "#0c2228"; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(i * 140 - 20, 1010, 90, Math.PI, 0); ctx.fill(); }
  // Laternen
  for (const lx of [180, 900]) { ctx.fillStyle = "#0a1418"; ctx.fillRect(lx - 4, 700, 8, 330); ctx.fillStyle = "#ffe8b0"; ctx.beginPath(); ctx.arc(lx, 700, 10, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,232,176,0.08)"; ctx.beginPath(); ctx.moveTo(lx - 8, 706); ctx.lineTo(lx + 8, 706); ctx.lineTo(lx + 120, 1060); ctx.lineTo(lx - 120, 1060); ctx.fill(); }
  // Geländer + Brücke
  ctx.fillStyle = "#1a2e36"; ctx.fillRect(0, 1000, W, 8); for (let x = 0; x < W; x += 26) ctx.fillRect(x, 1008, 5, 52);
  ctx.fillStyle = "#14242a"; ctx.fillRect(0, 1060, W, 40); ctx.fillStyle = "#0a161a"; ctx.fillRect(0, 1100, W, 30);
  // Wasser mit Spiegelung
  const wg = ctx.createLinearGradient(0, 1130, 0, 1500); wg.addColorStop(0, "#081a22"); wg.addColorStop(1, "#04080c"); ctx.fillStyle = wg; ctx.fillRect(0, 1130, W, 400);
  ctx.fillStyle = "rgba(230,240,255,0.15)"; for (let i = 0; i < 8; i++) ctx.fillRect(640 + Math.sin(t * 2 + i) * 20, 1150 + i * 22, 120 - i * 10, 4);
  ctx.restore();
}
function phobiaTitle(i, t) {
  const [a, , b] = SEG[i], p = win(t, a + 0.9, b, 0.35); if (p <= 0) return;
  ctx.save(); ctx.globalAlpha = p; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const g = ctx.createLinearGradient(0, 1220, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.3, "rgba(0,0,0,0.65)"); ctx.fillStyle = g; ctx.fillRect(0, 1220, W, H - 1220);
  ctx.fillStyle = "rgba(255,255,255,0.75)"; ctx.font = "700 22px InterSB"; ctx.fillText(`—  P H O B I E   0${i + 1}  /  0 9  —`, 540, 1290);
  const sc = 0.9 + 0.1 * back(ramp(t, a + 0.9, a + 1.3));
  ctx.save(); ctx.translate(540, 1356); ctx.scale(sc, sc); ctx.font = "700 100px OswaldB"; ctx.shadowColor = PH_COL[i]; ctx.shadowBlur = 30; ctx.fillStyle = PH_COL[i]; ctx.fillText(PH_NAME[i], 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = "#ffffff"; ctx.globalAlpha = p * 0.55; ctx.fillText(PH_NAME[i], 0, 0); ctx.restore();
  ctx.globalAlpha = p; ctx.fillStyle = "#e8eef6"; ctx.font = "600 30px InterSB"; ctx.fillText(PH_DESC[i][0], 540, 1438);
  ctx.globalAlpha = p * ramp(t, a + 1.6, a + 2.0); ctx.fillStyle = "#b8c4d4"; ctx.fillText(PH_DESC[i][1], 540, 1480);
  ctx.restore();
}
function tag(x, y, txt, col, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = "800 15px InterBlk"; const w = ctx.measureText(txt).width + 18;
  ctx.fillStyle = "rgba(10,14,20,0.85)"; rr(x - w / 2, y - 13, w, 26, 8); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; rr(x - w / 2, y - 13, w, 26, 8); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x, y + 1); ctx.restore();
}

// ------------------------------------------------------------ Szenen
function crowd(t) {
  bridge(t, 1, -1);
  for (let k = 0; k < 18; k++) {
    const c = CH[k % 9], x = ((k * 71 + 40 - t * 34) % 1240 + 1240) % 1240 - 80, s = 0.42;
    figure(x, 1064, s, c, t, { walk: true, ph: k, flip: true });
    if (t > 1.0 && k < 9) tag(x, 1064 - 300 * s - 20 - (k % 2) * 28, PH_TAG[k % 9], PH_COL[k % 9], ramp(t, 1.0 + k * 0.25, 1.4 + k * 0.25));
  }
}
function bridgeShot(i, t) {
  const [a] = SEG[i];
  bridge(t, 1.45, i);
  const x = lerp(380, 520, ramp(t, a, a + 2.6));
  if (i > 0) figure(x - 430, 1150, 1.5, CH[i - 1], t, { walk: true, ph: 1 });
  if (i < 8) figure(x + 470, 1150, 1.5, CH[i + 1], t, { walk: true, ph: 2 });
  figure(x, 1150, 1.9, CH[i], t, { walk: true, arms: CH[i].prop === "umbrella" ? "hold" : "walk" });
}
function sea(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, "#04101a"); g.addColorStop(1, "#0a2a3a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 700);
  ctx.fillStyle = "#e8eef6"; ctx.beginPath(); ctx.arc(180, 380, 30, 0, 7); ctx.fill();
  ctx.fillStyle = "#081820"; ctx.fillRect(0, 640, W, 20);
  const wg = ctx.createLinearGradient(0, 660, 0, H); wg.addColorStop(0, "#14708a"); wg.addColorStop(0.5, "#0a3a50"); wg.addColorStop(1, "#020a10"); ctx.fillStyle = wg; ctx.fillRect(0, 660, W, H - 660);
  ctx.fillStyle = "rgba(160,230,255,0.06)"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(200 + i * 180, 660); ctx.lineTo(260 + i * 180, 660); ctx.lineTo(160 + i * 180 + Math.sin(t + i) * 30, 1300); ctx.lineTo(80 + i * 180, 1300); ctx.fill(); }
  // Hai
  const sx = valAt(SHARK, t);
  ctx.save(); ctx.translate(sx, 1120); ctx.fillStyle = "rgba(4,20,30,0.75)"; ctx.beginPath(); ctx.moveTo(-260, 0); ctx.quadraticCurveTo(-60, -90, 220, -10); ctx.lineTo(320, -70); ctx.lineTo(300, 0); ctx.lineTo(320, 60); ctx.lineTo(220, 10); ctx.quadraticCurveTo(-60, 70, -260, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(40, -140); ctx.lineTo(80, -50); ctx.fill(); ctx.restore();
  // Person im Rettungsring
  const bob = Math.sin(t * 2) * 8;
  ctx.save(); ctx.translate(540, 650 + bob);
  ctx.globalAlpha = 0.55; figure(0, 260, 1.5, CH[0], t, { arms: "out" }); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.fillStyle = "rgba(20,110,140,0.55)"; ctx.fillRect(0, 660, W, 8);
  ctx.save(); ctx.translate(540, 650 + bob); ctx.beginPath(); ctx.rect(-300, -400, 600, 412); ctx.clip(); figure(0, 260, 1.5, CH[0], t, { arms: "out", scared: true }); ctx.restore();
  ctx.save(); ctx.translate(540, 662 + bob); ctx.strokeStyle = "#f2f2f2"; ctx.lineWidth = 26; ctx.beginPath(); ctx.ellipse(0, 0, 90, 24, 0, 0, 7); ctx.stroke(); ctx.strokeStyle = "#e8402a"; ctx.setLineDash([30, 34]); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}
function darkRoom(t) {
  ctx.fillStyle = "#05070c"; ctx.fillRect(0, 0, W, H);
  const off = TORCH_OFF.some(([a, b]) => t >= a && t < b);
  if (!off) { ctx.fillStyle = "rgba(255,230,170,0.16)"; ctx.beginPath(); ctx.moveTo(610, 880); ctx.lineTo(1080, 760); ctx.lineTo(1080, 1250); ctx.closePath(); ctx.fill(); }
  const n = Math.floor(valAt(EYES, t));
  for (let i = 0; i < n; i++) { const x = 90 + (i * 263) % 900, y = 400 + (i * 157) % 820; if (!off && x > 620 && y > 760 && y < 1250) continue; const bl = Math.sin(t * 2 + i * 3) > 0.95 ? 0.2 : 1; ctx.fillStyle = `rgba(255,220,90,${0.85 * bl})`; ctx.beginPath(); ctx.ellipse(x, y, 7, 4, 0, 0, 7); ctx.ellipse(x + 24, y, 7, 4, 0, 0, 7); ctx.fill(); }
  ctx.globalAlpha = off ? 0.25 : 1; figure(470, 1220, 1.9, CH[1], t, { arms: "hold", scared: true, light: !off }); ctx.globalAlpha = 1;
}
function attic(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a1c10"); g.addColorStop(1, "#120a06"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#3a2818"; ctx.lineWidth = 30; for (const x of [140, 940]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(540, -200); ctx.stroke(); }
  ctx.fillStyle = "#3a5a6a"; ctx.beginPath(); ctx.arc(640, 560, 80, 0, 7); ctx.fill(); ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 10; ctx.stroke(); ctx.beginPath(); ctx.moveTo(560, 560); ctx.lineTo(720, 560); ctx.moveTo(640, 480); ctx.lineTo(640, 640); ctx.stroke();
  ctx.fillStyle = "#ffd28a"; ctx.beginPath(); ctx.arc(380, 500, 14, 0, 7); ctx.fill(); ctx.strokeStyle = "#1a1008"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(380, 300); ctx.lineTo(380, 486); ctx.stroke();
  ctx.fillStyle = "rgba(255,210,140,0.1)"; ctx.beginPath(); ctx.moveTo(370, 510); ctx.lineTo(390, 510); ctx.lineTo(620, 1250); ctx.lineTo(140, 1250); ctx.fill();
  ctx.fillStyle = "#4a3420"; for (const [x, y, w, h] of [[80, 1080, 180, 150], [780, 1110, 200, 120], [880, 1000, 120, 110]]) { ctx.fillRect(x, y, w, h); ctx.strokeStyle = "#2a1c10"; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); }
  ctx.strokeStyle = "rgba(220,220,220,0.25)"; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(1080, 320); ctx.lineTo(1080 - 140 * Math.cos(i * 0.3), 320 + 140 * Math.sin(i * 0.3)); ctx.stroke(); }
  ctx.fillStyle = "#3a2818"; ctx.fillRect(0, 1230, W, 40);
  const look = t > 23.2;
  figure(450, 1240, 1.9, CH[2], t, { arms: look ? "hold" : "walk", scared: look });
  const sy = valAt(SPIDER, t) + Math.sin(t * 3) * 6;
  ctx.strokeStyle = "rgba(230,230,230,0.6)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(660, 0); ctx.lineTo(660, 700 + sy); ctx.stroke();
  ctx.save(); ctx.translate(660, 720 + sy); ctx.fillStyle = "#0a0a0c"; ctx.beginPath(); ctx.ellipse(0, 0, 26, 32, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -34, 14, 0, 7); ctx.fill();
  ctx.strokeStyle = "#0a0a0c"; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const w = Math.sin(t * 8 + k) * 6; ctx.beginPath(); ctx.moveTo(s * 18, -14 + k * 9); ctx.lineTo(s * 50, -34 + k * 14 + w); ctx.lineTo(s * 62, -4 + k * 16); ctx.stroke(); }
  ctx.fillStyle = "#e8242e"; ctx.beginPath(); ctx.moveTo(-6, 4); ctx.lineTo(6, 4); ctx.lineTo(0, 14); ctx.fill(); ctx.restore();
}
function rooftop(t) {
  nightSky(t, "#060c1e", "#14204a");
  ctx.fillStyle = "#e8eef6"; ctx.beginPath(); ctx.arc(820, 420, 30, 0, 7); ctx.fill();
  for (let i = 0; i < 12; i++) { const x = i * 95, h = 160 + ((i * 67) % 200); ctx.fillStyle = "#0a1230"; ctx.fillRect(x, 1080 - h, 88, h); ctx.fillStyle = "rgba(255,220,140,0.5)"; for (let y = 1090 - h; y < 1060; y += 30) for (let xx = x + 10; xx < x + 80; xx += 20) if ((xx + y * 3) % 7 === 0) ctx.fillRect(xx, y, 8, 12); }
  // Glasboden mit Tiefe
  ctx.fillStyle = "rgba(150,200,240,0.12)"; ctx.beginPath(); ctx.moveTo(60, 1240); ctx.lineTo(1020, 1240); ctx.lineTo(900, 1080); ctx.lineTo(180, 1080); ctx.fill();
  ctx.strokeStyle = "rgba(200,230,255,0.35)"; ctx.lineWidth = 3; ctx.stroke(); for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(180 + i * 120, 1080); ctx.lineTo(60 + i * 160, 1240); ctx.stroke(); }
  ctx.strokeStyle = "#8a9ab8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(180, 1080); ctx.lineTo(180, 960); ctx.lineTo(900, 960); ctx.lineTo(900, 1080); ctx.stroke(); for (let x = 200; x < 900; x += 40) { ctx.beginPath(); ctx.moveTo(x, 960); ctx.lineTo(x, 1080); ctx.lineWidth = 1.5; ctx.stroke(); }
  const c = valAt(CRACK, t);
  if (c > 0) { ctx.strokeStyle = "rgba(240,250,255,0.9)"; ctx.lineWidth = 2.5; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; ctx.beginPath(); let x = 540, y = 1180; ctx.moveTo(x, y); for (let j = 0; j < 6 * c; j++) { x += Math.cos(a + Math.sin(j * 3 + k) * 0.6) * 40; y += Math.sin(a + Math.sin(j * 3 + k) * 0.6) * 12; ctx.lineTo(x, y); } ctx.stroke(); } }
  const sh = c > 0 ? Math.sin(t * 40) * 2 : 0;
  figure(540 + sh, 1180, 1.9, CH[3], t, { arms: "out", scared: true });
}
function circus(t) {
  ctx.fillStyle = "#3a0a18"; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (i - 8) * 0.14; ctx.fillStyle = i % 2 ? "#7a1a2a" : "#4a0e1a"; ctx.beginPath(); ctx.moveTo(540, 200); ctx.lineTo(540 + Math.cos(a - 0.07) * 2000, 200 - Math.sin(a - 0.07) * -2000); ctx.lineTo(540 + Math.cos(a + 0.07) * 2000, 200 - Math.sin(a + 0.07) * -2000); ctx.fill(); }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const x = 60 + i * 64, y = 420 + r * 120 + Math.sin(i / 15 * Math.PI) * 50; ctx.fillStyle = `rgba(255,230,140,${0.6 + 0.4 * Math.sin(t * 5 + i + r)})`; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
  for (let i = 0; i < 6; i++) { const x = 120 + i * 160, y = 360 + Math.sin(t + i) * 20; ctx.fillStyle = ["#e8302a", "#3a8ae8", "#f0c020", "#3ac87a"][i % 4]; ctx.beginPath(); ctx.ellipse(x, y, 20, 26, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x, y + 90); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,240,200,0.14)"; ctx.beginPath(); ctx.moveTo(500, 200); ctx.lineTo(580, 200); ctx.lineTo(720, 1240); ctx.lineTo(300, 1240); ctx.fill();
  ctx.fillStyle = "#2a0810"; ctx.fillRect(0, 1220, W, 60); ctx.strokeStyle = "#e8402a"; ctx.lineWidth = 6; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.moveTo(0, 1222); ctx.lineTo(W, 1222); ctx.stroke(); ctx.setLineDash([]);
  // Springteufel-Kiste
  ctx.fillStyle = "#c8302a"; ctx.fillRect(80, 1150, 70, 70); ctx.fillStyle = "#f0c020"; ctx.font = "900 40px InterBlk"; ctx.textAlign = "center"; ctx.fillText("?", 115, 1200);
  const cp = ramp(t, CLOWN, CLOWN + 0.35);
  figure(cp > 0 ? 420 : 520, 1220, 1.9, CH[4], t, { arms: cp > 0 ? "eyes" : "hold", scared: cp > 0 });
  if (cp > 0) {
    ctx.save(); ctx.translate(lerp(1200, 730, back(cp)), 1220);
    ctx.fillStyle = "#6a3ac8"; rr(-60, -330, 120, 220, 30); ctx.fill(); ctx.fillStyle = "#f0c020"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-30 + (i % 2) * 50, -300 + i * 32, 10, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#6a3ac8"; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-30, -110); ctx.lineTo(-40, 0); ctx.moveTo(30, -110); ctx.lineTo(40, 0); ctx.stroke();
    ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-50, -300); ctx.lineTo(-130, -400 + Math.sin(t * 10) * 14); ctx.moveTo(50, -300); ctx.lineTo(130, -400 - Math.sin(t * 10) * 14); ctx.stroke();
    ctx.fillStyle = "#f6f6f8"; ctx.beginPath(); ctx.arc(0, -400, 66, 0, 7); ctx.fill();
    ctx.fillStyle = "#f07a2a"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 66, -420, 34, 0, 7); ctx.arc(s * 80, -386, 28, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#e8242e"; ctx.beginPath(); ctx.arc(0, -396, 16, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -362, 26, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineTo(-24, -360); ctx.fill();
    ctx.fillStyle = "#1a1a24"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 24, -420, 7, 0, 7); ctx.fill(); }
    ctx.restore();
    for (let i = 0; i < 20; i++) { const p = ramp(t, CLOWN, CLOWN + 1.5); ctx.fillStyle = ["#e8302a", "#3a8ae8", "#f0c020", "#3ac87a"][i % 4]; ctx.fillRect(730 + Math.cos(i * 1.7) * 300 * p, 820 + Math.sin(i * 1.7) * 200 * p + p * p * 200, 10, 10); }
  }
}
function storm(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a2028"); g.addColorStop(1, "#0a0c10"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#0a0c10"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(820, 1230); ctx.lineTo(830, 820); ctx.moveTo(828, 980); ctx.lineTo(740, 860); ctx.moveTo(830, 900); ctx.lineTo(900, 800); ctx.moveTo(830, 820); ctx.lineTo(780, 720); ctx.stroke();
  ctx.fillStyle = "#14181e"; ctx.beginPath(); ctx.moveTo(0, 1240); ctx.quadraticCurveTo(540, 1140, W, 1240); ctx.lineTo(W, 1300); ctx.lineTo(0, 1300); ctx.fill();
  ctx.strokeStyle = "rgba(180,200,230,0.35)"; ctx.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 300) % 1100, y = (i * 211 + t * 1400) % 1300; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 34); ctx.stroke(); }
  if (t > FLIP) { const fl = 0.6 + 0.4 * Math.sin(t * 20); ctx.fillStyle = `rgba(255,140,40,${fl})`; ctx.beginPath(); ctx.moveTo(800, 820); ctx.quadraticCurveTo(830, 760, 840, 700); ctx.quadraticCurveTo(860, 780, 880, 820); ctx.fill(); }
  figure(470, 1220, 1.9, CH[5], t, { arms: t > FLASH[0] ? "head" : "hold", scared: true, flipUmb: t > FLIP });
  const fls = FLASH.map(f => Math.max(0, 1 - Math.abs(t - f) * 6)); const fmax = Math.max(...fls);
  if (fmax > 0) {
    ctx.fillStyle = `rgba(220,225,255,${0.55 * fmax})`; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = `rgba(255,255,255,${fmax})`; ctx.lineWidth = 6; ctx.shadowColor = "#a8c0ff"; ctx.shadowBlur = 30;
    ctx.beginPath(); let x = t > 42 ? 360 : 760, y = 200; ctx.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (i % 2 ? 40 : -30) + Math.sin(i * 7) * 20; y += 90; ctx.lineTo(x, y); } ctx.stroke(); ctx.shadowBlur = 0;
  }
}
function hospital(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#14403e"); g.addColorStop(1, "#0a2220"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e5a56"; for (let i = 0; i < 8; i++) ctx.fillRect(40 + i * 24, 360, 14, 860);
  ctx.fillStyle = "#e8eef0"; ctx.beginPath(); ctx.arc(560, 440, 34, 0, 7); ctx.fill(); ctx.strokeStyle = "#1a1a24"; ctx.lineWidth = 3; ctx.stroke(); ctx.beginPath(); ctx.moveTo(560, 440); ctx.lineTo(560, 416); ctx.moveTo(560, 440); ctx.lineTo(578, 448); ctx.stroke();
  // Monitor
  const bpm = Math.round(valAt(BPM, t));
  ctx.fillStyle = "#0a1414"; rr(660, 480, 230, 150, 10); ctx.fill(); ctx.strokeStyle = bpm > 115 ? "#ff5a5a" : "#3ad08a"; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x < 150; x += 3) { const ph = ((x + t * bpm * 1.6) % 50) / 50; const y = ph > 0.4 && ph < 0.5 ? -30 * Math.sin((ph - 0.4) * 31) : 0; x ? ctx.lineTo(680 + x, 570 + y) : ctx.moveTo(680 + x, 570 + y); } ctx.stroke();
  ctx.fillStyle = bpm > 115 ? "#ff5a5a" : "#3ad08a"; ctx.font = "700 34px InterSB"; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(bpm, 878, 520);
  ctx.fillStyle = "rgba(200,255,240,0.08)"; ctx.beginPath(); ctx.moveTo(500, 300); ctx.lineTo(580, 300); ctx.lineTo(760, 1240); ctx.lineTo(320, 1240); ctx.fill();
  ctx.fillStyle = "#2a5a5a"; rr(240, 1060, 600, 40, 10); ctx.fill(); ctx.fillStyle = "#e8f2f0"; rr(260, 1040, 560, 30, 8); ctx.fill(); ctx.fillStyle = "#1a3a3a"; ctx.fillRect(280, 1100, 20, 140); ctx.fillRect(780, 1100, 20, 140);
  figure(540, 1080, 1.8, CH[6], t, { arms: "eyes", scared: true });
  const nx = valAt(NEEDLE, t);
  if (t > NEEDLE[0][0]) { ctx.save(); ctx.translate(nx, 690); ctx.fillStyle = "#e8f8f4"; rr(0, -16, 150, 32, 6); ctx.fill(); ctx.fillStyle = "#3ad0a0"; ctx.fillRect(10, -10, 80, 20); ctx.fillStyle = "#c0c8d0"; ctx.fillRect(150, -10, 20, 20); ctx.fillRect(170, -4, 60, 8); ctx.strokeStyle = "#e8eef0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(0, 0); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(nx - 100, 690); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke(); ctx.restore(); }
}
function ship(t) {
  const z = valAt(ZOOMOUT, t);
  ctx.fillStyle = "#0a0e14"; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 1180); ctx.scale(z, z); ctx.translate(-540, -1180);
  const g = ctx.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, "#1a2028"); g.addColorStop(1, "#2a2a30"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-200, 100); ctx.lineTo(1300, 100); ctx.lineTo(1300, 1120); ctx.lineTo(-200, 1120); ctx.fill();
  ctx.fillStyle = "#3a3e48"; for (let x = -200; x < 1300; x += 160) ctx.fillRect(x, 100, 6, 1020); ctx.fillRect(-200, 600, 1500, 6);
  ctx.fillStyle = "#ffd28a"; for (let r = 0; r < 3; r++) for (let x = -160; x < 1300; x += 90) if ((x + r * 3) % 4 !== 0) { ctx.beginPath(); ctx.arc(x, 260 + r * 120, 7, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#8a1a1a"; ctx.fillRect(-200, 1000, 1500, 120);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.beginPath(); ctx.moveTo(100, 100); ctx.lineTo(260, 100); ctx.lineTo(520, 1120); ctx.lineTo(300, 1120); ctx.fill();
  ctx.fillStyle = "#14161c"; ctx.fillRect(-200, 1120, 1500, 200);
  ctx.fillStyle = "#1a1a20"; ctx.fillRect(700, 1060, 5, 120); ctx.fillStyle = "#ffd28a"; ctx.beginPath(); ctx.arc(702, 1058, 6, 0, 7); ctx.fill();
  const lg = ctx.createRadialGradient(702, 1100, 4, 702, 1100, 90); lg.addColorStop(0, "rgba(255,210,140,0.3)"); lg.addColorStop(1, "rgba(255,210,140,0)"); ctx.fillStyle = lg; ctx.fillRect(600, 1010, 200, 180);
  figure(640, 1180, 0.32, CH[7], t, { arms: "hold", scared: true });
  ctx.restore();
}
function elevator(t) {
  const sq = valAt(SQUEEZE, t), alarm = t > ALARM;
  ctx.fillStyle = "#1a1c22"; ctx.fillRect(0, 0, W, H);
  const ox = 120 + sq * 130, ix = 300 + sq * 90, top = 340 + sq * 40, bot = 1260 - sq * 20, itop = 480 + sq * 40, ibot = 1110;
  ctx.fillStyle = "#6a6e78"; ctx.beginPath(); ctx.moveTo(ox, top); ctx.lineTo(ix, itop); ctx.lineTo(ix, ibot); ctx.lineTo(ox, bot); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W - ox, top); ctx.lineTo(W - ix, itop); ctx.lineTo(W - ix, ibot); ctx.lineTo(W - ox, bot); ctx.fill();
  ctx.fillStyle = "#8a8e98"; ctx.fillRect(ix, itop, W - 2 * ix, ibot - itop);
  ctx.fillStyle = "#4a4e58"; ctx.beginPath(); ctx.moveTo(ox, bot); ctx.lineTo(ix, ibot); ctx.lineTo(W - ix, ibot); ctx.lineTo(W - ox, bot); ctx.fill();
  ctx.fillStyle = "#b8bcc8"; ctx.beginPath(); ctx.moveTo(ox, top); ctx.lineTo(ix, itop); ctx.lineTo(W - ix, itop); ctx.lineTo(W - ox, top); ctx.fill();
  ctx.fillStyle = "#f2f4f8"; rr(ix + 40, itop - 110, W - 2 * ix - 80, 70, 8); ctx.fill();
  ctx.fillStyle = "#1a0a0a"; rr(500, itop + 20, 80, 36, 6); ctx.fill(); ctx.fillStyle = "#ff4a4a"; ctx.font = "700 24px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("▲13", 540, itop + 39);
  ctx.fillStyle = "#5a5e68"; rr(W - ix - 70, itop + 160, 40, 220, 8); ctx.fill(); for (let i = 0; i < 7; i++) { ctx.fillStyle = i === 2 && alarm && Math.sin(t * 10) > 0 ? "#ff4a4a" : "#f0c020"; ctx.beginPath(); ctx.arc(W - ix - 50, itop + 185 + i * 28, 7, 0, 7); ctx.fill(); }
  figure(540, 1180, 1.8, CH[8], t, { arms: "out", scared: true });
  if (alarm) { const a = 0.25 + 0.2 * Math.sin(t * 8); ctx.fillStyle = `rgba(255,30,40,${a})`; ctx.fillRect(0, 0, W, H); }
}
function endScene(t) {
  ctx.fillStyle = "#05080c"; ctx.fillRect(0, 0, W, H);
  const out = t > LIGHTS_OUT ? ramp(t, LIGHTS_OUT, LIGHTS_OUT + 0.4) : 0;
  ctx.fillStyle = `rgba(255,232,176,${0.12 * (1 - out)})`; ctx.beginPath(); ctx.moveTo(530, 640); ctx.lineTo(550, 640); ctx.lineTo(980, 1220); ctx.lineTo(100, 1220); ctx.fill();
  ctx.fillStyle = `rgba(255,232,176,${1 - out})`; ctx.beginPath(); ctx.arc(540, 636, 10, 0, 7); ctx.fill();
  const order = [5, 0, 6, 1, 8, 2, 7, 3, 4];
  order.forEach((ci, k) => { const x = 140 + k * 100, y = 1200 - (k % 2) * 40; ctx.globalAlpha = (1 - out * 0.85) * ramp(t, END + k * 0.08, END + 0.3 + k * 0.08);
    figure(x, y, 0.62, CH[ci], t, { arms: CH[ci].prop === "umbrella" ? "hold" : "walk" });
    ctx.globalAlpha = 1; tag(x, y - 230 - (k % 2) * 30, PH_TAG[ci], PH_COL[ci], (1 - out) * ramp(t, END + 0.4 + k * 0.1, END + 0.7 + k * 0.1)); });
  if (out > 0) { for (let i = 0; i < 9; i++) { const x = 140 + i * 100, y = 1200 - (i % 2) * 40 - 0.62 * 240; ctx.fillStyle = `rgba(255,220,90,${out})`; ctx.beginPath(); ctx.ellipse(x - 5, y, 5, 3, 0, 0, 7); ctx.ellipse(x + 9, y, 5, 3, 0, 0, 7); ctx.fill(); } }
}
function bigTitle(t, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(220,240,255,0.8)"; ctx.font = "700 26px OswaldB"; ctx.fillText("D I E   N E U N", 540, y - 120);
  ctx.font = "700 80px OswaldB"; ctx.fillStyle = "#e8f4ff"; ctx.fillText("KÖRPERLICHEN", 540, y - 52);
  ctx.font = "700 150px OswaldB"; ctx.shadowColor = "#6ad8ff"; ctx.shadowBlur = 40; ctx.fillStyle = "#7ae0ff"; ctx.fillText("PHOBIEN", 540, y + 56); ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff"; for (let i = 0; i < 8; i++) { const ph = (t * 0.7 + i / 8) % 1; ctx.globalAlpha = a * Math.sin(ph * Math.PI); ctx.fillRect(200 + (i * 97) % 680, y - 160 + (i * 61) % 300, 3, 3); }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < SEG[0][0]) {
    crowd(t);
    const ia = win(t, INTRO_TXT[0], INTRO_TXT[1], 0.5);
    if (ia > 0) { ctx.save(); ctx.globalAlpha = ia; ctx.fillStyle = "#dce6f0"; ctx.font = "italic 48px Georgia, serif"; ctx.textAlign = "center"; ctx.fillText("Jeder hat vor etwas Angst.", 540, 520); ctx.restore(); }
    const ta = win(t, TITLE[0], TITLE[1], 0.4);
    if (ta > 0) { ctx.fillStyle = `rgba(0,0,0,${0.35 * ta})`; ctx.fillRect(0, 0, W, H); bigTitle(t, 560, ta); }
  } else if (t < END) {
    const i = SEG.findIndex(([a, , b]) => t >= a && t < b), [a, m] = SEG[i];
    if (t < m) bridgeShot(i, t);
    else [sea, darkRoom, attic, rooftop, circus, storm, hospital, ship, elevator][i](t);
    phobiaTitle(i, t);
    const cutF = t < m ? 1 - ramp(t, a, a + 0.25) : 1 - ramp(t, m, m + 0.25);
    if (cutF > 0) { ctx.fillStyle = `rgba(0,0,0,${cutF})`; ctx.fillRect(0, 0, W, H); }
  } else {
    endScene(t);
    bigTitle(t, 500, ramp(t, END_TITLE, END_TITLE + 0.5));
    const q = ramp(t, END_Q, END_Q + 0.4);
    if (q > 0) { ctx.save(); ctx.globalAlpha = q; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "700 84px OswaldB"; ctx.shadowColor = "#6ad8ff"; ctx.shadowBlur = 24; ctx.fillStyle = "#e8f4ff"; ctx.fillText("WELCHE HAST DU?", 540, 1370); ctx.shadowBlur = 0;
      ctx.fillStyle = "#b8c4d4"; ctx.font = "600 32px InterSB"; ctx.fillText("Schreib deine Angst in die Kommentare 👇", 540, 1450); ctx.restore(); }
    if (t < END + 0.3) { ctx.fillStyle = `rgba(0,0,0,${1 - ramp(t, END, END + 0.3)})`; ctx.fillRect(0, 0, W, H); }
  }
  const f = Math.max(1 - ramp(t, 0, 0.4), ramp(t, 67.8, 68.3));
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  return { duration: window.DURATION, title: TITLE[0], seg: SEG, shark: SHARK[0][0], torchOff: TORCH_OFF.map(x => x[0]), torchOn: TORCH_OFF.map(x => x[1]), spider: SPIDER[0][0], crack: CRACK[0][0],
    clown: CLOWN, flash: FLASH, needle: NEEDLE[0][0], bpm: BPM, ship: SEG[7][1], alarm: ALARM, squeeze: SQUEEZE[0][0], end: END, endQ: END_Q, lightsOut: LIGHTS_OUT };
};
window.setup = async function () {
  await document.fonts.load("700 50px OswaldB");
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
