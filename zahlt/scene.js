// "Er zahlt immer." – deutsche Version (Idee: @milo.hoodie), ohne Sprecher, 59,7 s.
// Freitag im Diner zahlt er für alle, schenkt Kopfhörer, bleibt mit 6,40 € zurück – und fragt trotzdem nur, wie es den anderen geht.
// Alles über Keyframe-Listen [t, wert] gesteuert (valAt = linear mit Easing, stateAt = Stufe).
"use strict";
const W = 1080, H = 1920;
window.DURATION = 59.7;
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

// ------------------------------------------------------------ Keyframes
const SHOT = [[0, "diner"], [10.4, "street"], [28.2, "bed"], [48.9, "end"]];
const FADES = [[0, 0.5, "in"], [9.9, 10.4, "out"], [10.4, 10.9, "in"], [27.6, 28.2, "out"], [28.2, 28.8, "in"], [48.3, 48.9, "out"], [48.9, 49.4, "in"], [59.1, 59.7, "out"]];
const TITLE = [0.4, 3.6];
const BAL = [[0, 86.2], [6.4, 86.2], [7.4, 41.7], [12.2, 41.7], [13.4, 6.4]];
const BAL_SHOW = [[4.5, 10.1], [11.3, 22.6]];
const DELTA = [[6.4, 10.1, "−44,50 €"], [12.2, 19.2, "−35,30 €"]];
const TOPCAP = [[4.7, 10.1, "er zahlt immer.|auch wenn er es sich nicht leisten kann."], [12.0, 19.3, "er weiß, was jeder braucht."],
  [19.6, 22.6, "auch wenn es ihn|seine letzten Euros kostet."], [22.9, 25.1, "alle gehen glücklich nach Hause."], [25.4, 27.9, "außer ihm."]];
// Sprechblasen [von, bis, Person, Text]
const BUB = [[2.0, 4.3, 0, "teilen?"], [4.1, 6.4, 1, "nee, ich mach das 😊"], [8.0, 9.9, 2, "danke bro 🙏"],
  [11.3, 13.8, 0, "hab die gesehen und an dich gedacht."], [14.0, 15.8, 0, "deine sind doch kaputt gegangen."], [16.0, 18.6, 0, "ich hoffe, sie gefallen dir 😊"],
  [19.0, 22.0, 1, "BRO, niemals 😭🙏"], [22.4, 24.9, 0, "kommt gut heim!"]];
const PAY = [6.0, 7.4];
const GIFT = [[11.0, 0], [16.4, 0], [18.4, 1]];      // 0 = beim Jungen, 1 = beim Freund
const PHONES_ON = 21.0;
const WAVE = [22.4, 24.6];
const WALK = [[22.8, 0], [25.2, 760]];
const FACES_A = [[0, ["happy", "smile", "happy", "happy"]], [2.0, ["neutral", "smile", "happy", "happy"]], [4.1, ["happy", "happy", "awe", "happy"]], [8.0, ["happy", "smile", "happy", "happy"]]];
const FACES_B = [[0, ["smile", "happy", "happy", "happy"]], [14.0, ["smile", "awe", "happy", "happy"]], [19.0, ["happy", "cry", "happy", "awe"]], [22.0, ["happy", "happy", "happy", "happy"]], [25.2, ["sad", "happy", "happy", "happy"]]];
// Schlafzimmer
const BANK = [29.3, 33.3];
const LOWCAP = [[30.5, 33.5, "12 Tage mit 6,40 €. er bereut es nicht."], [46.0, 48.3, "er hat es wieder um sie gedreht."]];
const PHONE_DOWN = [[28.2, 1], [33.2, 1], [33.5, 0], [38.1, 0], [38.4, 1]];
const THOUGHT = [34.0, 38.2], TH_LINES = [[34.4, "vielleicht, wenn ich genug gebe…"], [35.6, "…gehen sie nicht weg."]];
const CHAT = [38.4, 48.2];
const CHAT_MSG = [[38.6, "l", "danke nochmal bro 🙏 du bist der beste"], [39.2, "l", "du wirkst heute irgendwie anders. alles ok? willst du reden? 🫂"]];
const MY = "mir geht's gut! 😊 wie geht's DIR? gefallen dir die Kopfhörer?";
const TYPE = [41.8, 44.3], SENT = 44.5;
const FACE_BED = [[28.2, "sad"], [29.3, "tired"], [33.5, "sad"], [37.6, "closed"], [38.4, "sad"], [41.8, "fake"], [44.6, "sad"]];
const ENDTXT = [[49.5, "er schenkt allen die Liebe,", "w", 46, 590], [50.6, "die er sich selbst immer gewünscht hat.", "g", 31, 652], [52.5, "deine Anwesenheit reicht. 🖤", "h", 46, 740],
  [54.5, "markier den Freund, der seine", "s", 30, 830], [54.65, "letzten 6 € für dich ausgeben würde 👇", "s", 30, 872]];
let T = 0;

// ------------------------------------------------------------ Figuren
const INK = "#14171f", SKIN = "#f2eee6";
function face(x, hy, kind, t, s = 1) {
  ctx.save(); ctx.translate(x, hy); ctx.scale(s, s);
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const ey = 14, ex = 25, my = 50;
  const dot = (dy = 0) => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * ex, ey + dy, 7, 9, 0, 0, 7); ctx.fill(); } };
  const line = (p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
  const brows = (inner, outer) => { line([-40, ey - 22 + outer, -14, ey - 22 + inner]); line([40, ey - 22 + outer, 14, ey - 22 + inner]); };
  const arcEyes = () => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * ex, ey + 4, 9, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); } };
  switch (kind) {
    case "happy": arcEyes(); ctx.beginPath(); ctx.moveTo(-15, my - 12); ctx.quadraticCurveTo(0, my + 10, 15, my - 12); ctx.closePath(); ctx.fill(); break;
    case "smile": dot(); ctx.beginPath(); ctx.arc(0, my - 10, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); break;
    case "fake": dot(); brows(-5, 4); ctx.beginPath(); ctx.arc(0, my - 10, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); break;
    case "awe": dot(); ctx.beginPath(); ctx.ellipse(0, my - 2, 8, 10, 0, 0, 7); ctx.fill(); break;
    case "cry": arcEyes(); ctx.beginPath(); ctx.ellipse(0, my - 2, 14, 12, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#8fd6ff"; for (const k of [-1, 1]) { const d = (t * 1.6 + (k > 0 ? 0.5 : 0)) % 1; ctx.beginPath(); ctx.ellipse(k * (ex + 4), ey + 14 + d * 34, 5, 8, 0, 0, 7); ctx.fill(); } break;
    case "sad": dot(5); brows(-4, 6); ctx.beginPath(); ctx.arc(0, my + 10, 11, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); break;
    case "tired": for (const k of [-1, 1]) { line([k * ex - 10, ey, k * ex + 10, ey]); ctx.beginPath(); ctx.arc(k * ex, ey + 3, 6, 0, Math.PI); ctx.fill(); } brows(-4, 5); ctx.beginPath(); ctx.arc(0, my + 10, 10, 1.2 * Math.PI, 1.8 * Math.PI); ctx.stroke(); break;
    case "closed": for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(k * ex, ey - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } brows(-4, 5); line([-8, my, 8, my]); break;
    default: dot(); line([-8, my, 8, my]);
  }
  ctx.restore();
}
// Person mit Kapuze, Kopfmitte (x, hy), Maßstab s. o: {col, hair, boy, legs, faceKind, phones, wave, armsGift}
function person(x, hy, s, o, t) {
  ctx.save(); ctx.translate(x, hy); ctx.scale(s, s);
  const col = o.col || INK, dark = o.dark || "#0d1016";
  if (o.legs) {
    const st = o.walk ? Math.sin(t * 10) * 14 : 0;
    ctx.fillStyle = "#4a5070"; rr(-58, 230, 46, 140 + st, 18); ctx.fill(); rr(12, 230, 46, 140 - st, 18); ctx.fill();
    ctx.fillStyle = "#f2f2f2"; ctx.beginPath(); ctx.ellipse(-36, 374 + st, 34, 16, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(36, 374 - st, 34, 16, 0, 0, 7); ctx.fill();
  }
  // Körper
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-130, 260); ctx.quadraticCurveTo(-140, 80, 0, 58); ctx.quadraticCurveTo(140, 80, 130, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)"; rr(-70, 160, 140, 60, 20); ctx.fill();
  ctx.strokeStyle = o.boy ? "#e9c46a" : "#f4f4f4"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-14, 80); ctx.lineTo(-18, 130); ctx.moveTo(14, 80); ctx.lineTo(18, 130); ctx.stroke();
  // Kapuze + Gesicht
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 94, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.beginPath(); ctx.arc(0, 8, 78, 0, 7); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(0, 12, 68, 0, 7); ctx.fill();
  if (o.boy) {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-72, 4); ctx.lineTo(-52, -30); ctx.lineTo(-34, 2); ctx.lineTo(-14, -34); ctx.lineTo(6, -4); ctx.lineTo(26, -36); ctx.lineTo(46, -2); ctx.lineTo(62, -30); ctx.lineTo(74, 6); ctx.lineTo(72, -72); ctx.lineTo(-72, -72); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = o.hair || "#3a2a20"; ctx.beginPath(); ctx.moveTo(-66, -6); ctx.quadraticCurveTo(-40, -30, -10, -22); ctx.quadraticCurveTo(20, -36, 66, -6); ctx.lineTo(66, -60); ctx.lineTo(-66, -60); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  face(x, hy, o.faceKind, t, s);
  ctx.save(); ctx.translate(x, hy); ctx.scale(s, s);
  if (o.blush) { ctx.fillStyle = "rgba(255,120,140,0.45)"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 40, 42, 16, 10, 0, 0, 7); ctx.fill(); } }
  if (o.phones) { // Kopfhörer
    ctx.strokeStyle = "#3ad08a"; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, -6, 100, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.fillStyle = "#3ad08a"; for (const k of [-1, 1]) { rr(k * 100 - 18, -20, 36, 64, 14); ctx.fill(); }
  }
  // Hände
  if (o.wave) {
    const a = Math.sin(t * 9) * 0.35;
    ctx.strokeStyle = col; ctx.lineWidth = 44; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(100, 120); ctx.lineTo(150 + Math.sin(a) * 30, -20); ctx.stroke();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(152 + Math.sin(a) * 40, -40, 20, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(-60, 200, 17, 14, 0, 0, 7); ctx.fill();
  } else if (o.hands !== false) {
    ctx.fillStyle = SKIN; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 48, 200, 17, 14, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function gift(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#6a4adf"; rr(-46, -40, 92, 80, 6); ctx.fill(); ctx.fillStyle = "#8a6aff"; rr(-52, -50, 104, 22, 5); ctx.fill();
  ctx.fillStyle = "#f2c94c"; ctx.fillRect(-8, -50, 16, 90); ctx.beginPath(); ctx.ellipse(-16, -58, 16, 10, -0.5, 0, 7); ctx.ellipse(16, -58, 16, 10, 0.5, 0, 7); ctx.fill();
  ctx.restore();
}
function bubble(txt, cx, by, p, maxW = 520) {
  if (p <= 0) return;
  ctx.save(); ctx.font = "700 27px InterSB";
  const words = txt.split(" "), lines = []; let cur = "";
  for (const w of words) { const n = cur ? cur + " " + w : w; if (ctx.measureText(n).width > maxW && cur) { lines.push(cur); cur = w; } else cur = n; }
  lines.push(cur);
  let w = 0; for (const l of lines) w = Math.max(w, ctx.measureText(l).width); w += 40;
  const h = 22 + lines.length * 36;
  let x = clamp(cx - w / 2, 110, 900 - w);
  const sc = 0.7 + 0.3 * back(Math.min(1, p));
  ctx.globalAlpha = Math.min(1, p * 1.5); ctx.translate(cx, by); ctx.scale(sc, sc); ctx.translate(-cx, -by);
  ctx.fillStyle = "#ffffff"; rr(x, by - h - 14, w, h, 20); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 12, by - 16); ctx.lineTo(cx, by); ctx.lineTo(cx + 10, by - 16); ctx.fill();
  ctx.fillStyle = "#1a1f2a"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  lines.forEach((l, i) => ctx.fillText(l, x + 20, by - h - 14 + 29 + i * 36));
  ctx.restore();
}
function money(t, y) {
  const sh = BAL_SHOW.find(([a, b]) => t >= a - 0.3 && t < b + 0.3); if (!sh) return;
  const a = win(t, sh[0], sh[1]); if (a <= 0) return;
  const v = valAt(BAL, t), counting = (t > 6.4 && t < 7.6) || (t > 12.2 && t < 13.6), low = v < 10;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(10,14,22,0.92)"; rr(400, y - 34, 280, 68, 18); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 2; rr(400, y - 34, 280, 68, 18); ctx.stroke();
  ctx.fillStyle = "#2a9a4a"; rr(418, y - 18, 36, 36, 8); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "900 24px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("€", 436, y + 1);
  ctx.fillStyle = counting || low ? "#ff5a5a" : "#ffffff"; ctx.font = "900 38px InterBlk"; ctx.textAlign = "left";
  ctx.fillText(v.toFixed(2).replace(".", ",") + " €", 470, y + 2);
  const d = DELTA.find(([p, q]) => t >= p && t < q);
  if (d) { ctx.globalAlpha = a * win(t, d[0], d[1], 0.2); ctx.fillStyle = "rgba(6,8,16,0.72)"; rr(475, y + 42, 130, 34, 10); ctx.fill(); ctx.fillStyle = "#ff6a6a"; ctx.font = "800 24px InterSB"; ctx.textAlign = "center"; ctx.fillText(d[2], 540, y + 60); }
  ctx.restore();
}
function smallCap(list, t, y, size = 30) {
  const c = list.find(([a, b]) => t >= a && t < b); if (!c) return;
  const a = win(t, c[0], c[1]);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${size}px InterSB`;
  ctx.shadowColor = "rgba(0,0,0,0.8)"; ctx.shadowBlur = 8;
  const lines = c[2].split("|");
  let mw = 0; for (const l of lines) mw = Math.max(mw, ctx.measureText(l).width);
  const bh = lines.length * (size + 10) + 18; ctx.shadowBlur = 0; ctx.fillStyle = "rgba(6,8,16,0.72)"; rr(540 - mw / 2 - 22, y - bh / 2, mw + 44, bh, 16); ctx.fill();
  ctx.fillStyle = "#e8ecf4"; lines.forEach((l, i) => ctx.fillText(l, 540, y + 2 + (i - (lines.length - 1) / 2) * (size + 10)));
  ctx.restore();
}

// ------------------------------------------------------------ Szene 1: Diner
const SKY = (() => { const r = NB.rng ? NB.rng(42) : Math.random; const b = []; let x = 0; while (x < W) { const w = 50 + (r() * 90 | 0), h = 80 + (r() * 220 | 0); b.push([x, w, h]); x += w + 6; } return b; })();
function diner(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a1012"); g.addColorStop(0.3, "#2a1a18"); g.addColorStop(1, "#0a0608");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Fenster mit Skyline
  const s = ctx.createLinearGradient(0, 560, 0, 880); s.addColorStop(0, "#1a1f4a"); s.addColorStop(1, "#2a2f6a");
  ctx.fillStyle = s; ctx.fillRect(0, 560, W, 320);
  ctx.fillStyle = "#141838"; for (const [x, w, h] of SKY) ctx.fillRect(x, 880 - h, w, h);
  ctx.fillStyle = "rgba(255,220,140,0.5)"; for (const [x, w, h] of SKY) for (let yy = 880 - h + 16; yy < 870; yy += 34) for (let xx = x + 10; xx < x + w - 10; xx += 22) if (((xx * 7 + yy * 3) % 5) === 0) ctx.fillRect(xx, yy, 8, 12);
  ctx.fillStyle = "#3a2420"; ctx.fillRect(0, 552, W, 12); ctx.fillRect(0, 876, W, 10);
  // Lampen
  for (const x of [200, 420, 640, 860]) {
    ctx.strokeStyle = "#0a0606"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 430); ctx.stroke();
    ctx.fillStyle = "#c9862a"; ctx.beginPath(); ctx.moveTo(x - 46, 470); ctx.lineTo(x + 46, 470); ctx.lineTo(x + 18, 430); ctx.lineTo(x - 18, 430); ctx.closePath(); ctx.fill();
    const lg = ctx.createRadialGradient(x, 480, 4, x, 520, 260); lg.addColorStop(0, "rgba(255,200,120,0.35)"); lg.addColorStop(1, "rgba(255,200,120,0)"); ctx.fillStyle = lg; ctx.fillRect(x - 260, 460, 520, 320);
    ctx.fillStyle = "#ffe8b0"; ctx.beginPath(); ctx.ellipse(x, 472, 30, 6, 0, 0, 7); ctx.fill();
  }
  // Sitzbank
  ctx.fillStyle = "#8a1e28"; ctx.fillRect(0, 890, W, 190); ctx.fillStyle = "#a02a34"; for (let x = 30; x < W; x += 120) { rr(x, 905, 100, 160, 30); ctx.fill(); }
  ctx.fillStyle = "#5a1218"; ctx.fillRect(0, 886, W, 14);
}
function dinerFront(t) {
  // Tisch
  ctx.fillStyle = "#e8e2d6"; ctx.fillRect(0, 1106, W, 22);
  const tg = ctx.createLinearGradient(0, 1128, 0, 1520); tg.addColorStop(0, "#c03a40"); tg.addColorStop(1, "#7a1a22");
  ctx.fillStyle = tg; ctx.fillRect(0, 1128, W, 392);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(0, 1128, W, 30);
  ctx.fillStyle = "#06040a"; ctx.fillRect(0, 1520, W, H - 1520);
  // Kartenterminal
  const p = win(t, PAY[0] - 0.4, PAY[1] + 1.4, 0.3);
  if (p > 0) {
    ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = "#2a2f3a"; rr(470, 1050, 80, 60, 10); ctx.fill();
    ctx.fillStyle = t > PAY[1] ? "#3ad08a" : "#8fd0ff"; rr(482, 1060, 56, 24, 4); ctx.fill(); ctx.restore();
  }
}
const SEATX = [250, 430, 610, 790], COLS = ["#d6363e", INK, "#2f7bdc", "#e0a82a"], HAIRS = ["#2a1a14", INK, "#1a1410", "#5a3a20"];
function sceneDiner(t) {
  diner(t);
  const faces = stateAt(FACES_A, t);
  SEATX.forEach((x, i) => person(x, 990 + (i === 1 ? 0 : Math.sin(t * 2 + i) * 3), 0.74, { col: COLS[i], hair: HAIRS[i], boy: i === 1, faceKind: faces[i], hands: false }, t));
  dinerFront(t);
  // Titel
  const ta = win(t, TITLE[0], TITLE[1], 0.4);
  if (ta > 0) { ctx.save(); ctx.globalAlpha = ta; ctx.fillStyle = "#e8ecf4"; ctx.font = "900 56px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 12; ctx.fillText("Freitag, 21 Uhr.", 540, 640); ctx.restore(); }
  money(t, 600);
  smallCap(TOPCAP, t, 750, 30);
  for (const [a, b, who, txt] of BUB) if (t >= a && t < b && a < 10.4) bubble(txt, SEATX[who], 885, ramp(t, a, a + 0.3) * (1 - ramp(t, b - 0.2, b)));
}

// ------------------------------------------------------------ Szene 2: vor dem Diner
const STX = [240, 420, 600, 780], STCOL = [INK, "#2f7bdc", "#d6363e", "#e0a82a"], STHAIR = [INK, "#1a1410", "#2a1a14", "#5a3a20"];
function street(t) {
  const g = ctx.createLinearGradient(0, 0, 0, 960); g.addColorStop(0, "#0a0c22"); g.addColorStop(1, "#1a1e44");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 960);
  ctx.fillStyle = "#11142e"; for (const [x, w, h] of SKY) ctx.fillRect(x, 940 - h * 2.2, w, h * 2.2);
  ctx.fillStyle = "rgba(255,210,130,0.55)"; for (const [x, w, h] of SKY) for (let yy = 940 - h * 2.2 + 20; yy < 900; yy += 46) for (let xx = x + 10; xx < x + w - 14; xx += 26) if (((xx * 5 + yy * 7) % 4) === 0) ctx.fillRect(xx, yy, 12, 16);
  // Leuchtschrift
  ctx.save(); ctx.font = "900 50px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.shadowColor = "#ff4a7a"; ctx.shadowBlur = 24 + Math.sin(t * 7) * 4; ctx.fillStyle = "#ff7aa0"; ctx.fillText("DINER BEI TONI", 540, 906); ctx.restore();
  // Wand + Gehweg
  const wg = ctx.createLinearGradient(0, 950, 0, 1230); wg.addColorStop(0, "#8a5a2a"); wg.addColorStop(1, "#6a4220");
  ctx.fillStyle = wg; ctx.fillRect(0, 950, W, 280);
  ctx.fillStyle = "#1c1a30"; ctx.fillRect(0, 1230, W, 290);
  ctx.fillStyle = "rgba(255,255,255,0.05)"; ctx.fillRect(0, 1230, W, 10);
  ctx.fillStyle = "#06050c"; ctx.fillRect(0, 1520, W, H - 1520);
}
function sceneStreet(t) {
  street(t);
  const faces = stateAt(FACES_B, t), walk = valAt(WALK, t), walking = t > WALK[0][0] && t < WALK[1][0];
  const gp = valAt(GIFT, t), gx = lerp(STX[0] + 6, STX[1] + 4, gp), gy = 1290 - Math.sin(gp * Math.PI) * 40;
  for (let i = 3; i >= 0; i--) {
    const x = STX[i] + (i > 0 ? walk : 0);
    if (x > W + 200) continue;
    person(x, 1150, 0.62, { col: STCOL[i], hair: STHAIR[i], boy: i === 0, legs: true, walk: i > 0 && walking, faceKind: faces[i], phones: i === 1 && t >= PHONES_ON, wave: i === 0 && t >= WAVE[0] && t < WAVE[1], hands: !(i === 0 && t < 18.4 && t >= 11) && !(i === 1 && t >= 16.4 && t < PHONES_ON) }, t);
  }
  if (t >= 11 && t < PHONES_ON) gift(gx, gy, 0.75);
  money(t, 600);
  smallCap(TOPCAP, t, 720);
  for (const [a, b, who, txt] of BUB) if (t >= a && t < b && a > 10.4) bubble(txt, STX[who], 1060, ramp(t, a, a + 0.3) * (1 - ramp(t, b - 0.2, b)));
}

// ------------------------------------------------------------ Szene 3: Bett
const BX = 540, HY = 1110;
function bedroom(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#070818"); g.addColorStop(0.5, "#141a3a"); g.addColorStop(1, "#05060e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const x = 110 + i * 62, y = 400 + Math.sin(i / 13 * Math.PI) * 26; ctx.fillStyle = `rgba(255,230,170,${0.22 + 0.15 * Math.sin(t * 1.5 + i)})`; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#0b0e22"; rr(712, 560, 176, 330, 10); ctx.fill(); ctx.fillStyle = "#28306a"; rr(724, 572, 152, 306, 6); ctx.fill();
  ctx.fillStyle = "#d8dcf0"; ctx.beginPath(); ctx.arc(842, 616, 18, 0, 7); ctx.fill(); ctx.fillStyle = "#0b0e22"; ctx.fillRect(796, 572, 8, 306);
  ctx.fillStyle = "#1c2350"; rr(170, 1000, 740, 300, 44); ctx.fill();
  ctx.fillStyle = "#252d62"; ctx.beginPath(); ctx.ellipse(540, 1190, 170, 60, 0, 0, 7); ctx.fill();
  // Uhr
  ctx.fillStyle = "#1a0a0a"; rr(92, 1166, 120, 44, 8); ctx.fill(); ctx.fillStyle = "#ff5a5a"; ctx.font = "700 26px InterSB"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("23:48", 152, 1189);
  // Nachttisch mit Instant-Nudeln
  ctx.fillStyle = "#1a1f40"; rr(760, 1250, 150, 90, 8); ctx.fill();
  ctx.fillStyle = "#f2efe8"; ctx.beginPath(); ctx.moveTo(800, 1250); ctx.lineTo(870, 1250); ctx.lineTo(862, 1180); ctx.lineTo(808, 1180); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d6363e"; ctx.fillRect(806, 1200, 58, 18);
  ctx.strokeStyle = "#c9a26a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(830, 1182); ctx.lineTo(850, 1120); ctx.moveTo(842, 1182); ctx.lineTo(866, 1124); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(820 + k * 14, 1170 - ph * 60); ctx.quadraticCurveTo(830 + k * 14, 1150 - ph * 60, 820 + k * 14, 1130 - ph * 60); ctx.stroke(); } ctx.globalAlpha = 1;
}
function bedBoy(t) {
  const up = valAt(PHONE_DOWN, t);
  person(BX, HY, 1, { boy: true, faceKind: stateAt(FACE_BED, t), hands: false, blush: false }, t);
  if (up > 0.02) {
    const py = HY + 170;
    const gl = ctx.createRadialGradient(BX, py - 60, 10, BX, py - 60, 260); gl.addColorStop(0, `rgba(140,170,255,${0.25 * up})`); gl.addColorStop(1, "rgba(140,170,255,0)"); ctx.fillStyle = gl; ctx.fillRect(BX - 260, py - 320, 520, 520);
    ctx.save(); ctx.globalAlpha = up; ctx.fillStyle = "#0a0c12"; rr(BX - 28, py - 44, 56, 84, 9); ctx.fill(); ctx.fillStyle = "#8fa8ff"; rr(BX - 22, py - 38, 44, 70, 5); ctx.fill();
    ctx.fillStyle = SKIN; for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(BX + k * 32, py + 22, 15, 13, 0, 0, 7); ctx.fill(); } ctx.restore();
  }
}
function bedFront(t) {
  ctx.fillStyle = "#1e2858"; ctx.beginPath(); ctx.moveTo(40, 1330); ctx.quadraticCurveTo(540, 1250, 1040, 1330); ctx.lineTo(1040, 1540); ctx.quadraticCurveTo(540, 1570, 40, 1540); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 4; for (const k of [0.35, 0.7]) { ctx.beginPath(); ctx.moveTo(60, 1330 + k * 210); ctx.quadraticCurveTo(540, 1265 + k * 230, 1020, 1330 + k * 210); ctx.stroke(); }
  if (valAt(PHONE_DOWN, t) < 0.5) { ctx.save(); ctx.translate(690, 1330); ctx.rotate(-0.25); ctx.fillStyle = "#0a0c12"; rr(-44, -20, 88, 40, 8); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = "#04050c"; ctx.fillRect(0, 1545, W, H - 1545);
}
const PX = 200, PY = 400, PW = 680, PH = 480;
function bankUI(t) {
  const a = win(t, BANK[0], BANK[1]); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; const s = 0.9 + 0.1 * back(ramp(t, BANK[0], BANK[0] + 0.35));
  ctx.translate(540, PY + PH / 2); ctx.scale(s, s); ctx.translate(-540, -(PY + PH / 2));
  ctx.fillStyle = "#0e1018"; rr(PX, PY, PW, PH, 28); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2; rr(PX, PY, PW, PH, 28); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#c8cfdb"; ctx.font = "800 22px InterBlk"; ctx.fillText("Mein Konto", PX + 30, PY + 40);
  ctx.textAlign = "center"; ctx.fillStyle = "#8a93a6"; ctx.font = "600 18px InterSB"; ctx.fillText("verfügbar", 540, PY + 90);
  ctx.fillStyle = "#ff5a5a"; ctx.font = "900 78px InterBlk"; ctx.fillText("6,40 €", 540, PY + 150);
  ctx.fillStyle = "#8a93a6"; ctx.font = "600 17px InterSB"; ctx.fillText("nächstes Gehalt in 12 Tagen", 540, PY + 202);
  const rows = [["Geschenk – Kopfhörer", "heute 22:10", "−35,30 €"], ["Diner bei Toni", "heute 21:47", "−44,50 €"], ["Pizza für die Jungs", "Dienstag", "−28,00 €"]];
  rows.forEach(([n, d, v], i) => {
    const y = PY + 260 + i * 66, ra = ramp(t, BANK[0] + 0.5 + i * 0.35, BANK[0] + 0.8 + i * 0.35);
    ctx.globalAlpha = a * ra; ctx.textAlign = "left"; ctx.fillStyle = "#e8ecf4"; ctx.font = "700 22px InterSB"; ctx.fillText(n, PX + 30, y);
    ctx.fillStyle = "#7a8296"; ctx.font = "600 16px InterSB"; ctx.fillText(d, PX + 30, y + 26);
    ctx.textAlign = "right"; ctx.fillStyle = "#ff6a6a"; ctx.font = "800 22px InterSB"; ctx.fillText(v, PX + PW - 30, y + 8);
  });
  ctx.restore();
}
function thought(t) {
  const a = win(t, THOUGHT[0], THOUGHT[1]); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  // Gedankenkreise vom Kopf nach oben
  [[560, 980, 10], [575, 930, 15], [590, 870, 21]].forEach(([x, y, r], i) => { if (ramp(t, THOUGHT[0] + i * 0.12, THOUGHT[0] + i * 0.12 + 0.2) > 0) { ctx.fillStyle = "#e8eaf2"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } });
  const s = back(ramp(t, THOUGHT[0] + 0.3, THOUGHT[0] + 0.7)); if (s > 0.01) {
    ctx.translate(540, 640); ctx.scale(s, s);
    ctx.fillStyle = "#e8eaf2"; ctx.beginPath();
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; ctx.moveTo(Math.cos(an) * 290 + 70, Math.sin(an) * 140); ctx.arc(Math.cos(an) * 290, Math.sin(an) * 140, 70, 0, 7); }
    ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 0, 300, 150, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#2a2f40"; ctx.font = "800 32px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    TH_LINES.forEach(([s0, txt], i) => { const p = ramp(t, s0, s0 + 0.4); if (p > 0) { ctx.globalAlpha = a * p; ctx.fillText(txt, 0, -24 + i * 52); } });
  }
  ctx.restore();
}
function chatUI(t) {
  const a = win(t, CHAT[0], CHAT[1]); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "#0e1018"; rr(PX, PY, PW, PH, 28); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 2; rr(PX, PY, PW, PH, 28); ctx.stroke();
  ctx.fillStyle = "#2f7bdc"; ctx.beginPath(); ctx.arc(PX + 44, PY + 42, 20, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "900 20px InterBlk"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("L", PX + 44, PY + 43);
  ctx.textAlign = "left"; ctx.font = "800 24px InterBlk"; ctx.fillText("Leo", PX + 76, PY + 42);
  ctx.fillStyle = "rgba(255,255,255,0.08)"; ctx.fillRect(PX, PY + 78, PW, 2);
  let y = PY + 100; ctx.font = "600 22px InterSB";
  const wrapL = (txt, mw) => { const ws = txt.split(" "), out = []; let c = ""; for (const w of ws) { const n = c ? c + " " + w : w; if (ctx.measureText(n).width > mw && c) { out.push(c); c = w; } else c = n; } out.push(c); return out; };
  for (const [s0, side, txt] of CHAT_MSG) {
    const p = ramp(t, s0, s0 + 0.25); if (p <= 0) break;
    const ls = wrapL(txt, 440); let w = 0; for (const l of ls) w = Math.max(w, ctx.measureText(l).width);
    const bh = 18 + ls.length * 32; ctx.globalAlpha = a * p;
    ctx.fillStyle = "#232a3a"; rr(PX + 24, y, w + 32, bh, 16); ctx.fill();
    ctx.fillStyle = "#e8ecf4"; ls.forEach((l, i) => ctx.fillText(l, PX + 40, y + 25 + i * 32));
    y += bh + 12;
  }
  if (t >= SENT) {
    const p = ramp(t, SENT, SENT + 0.25), ls = wrapL(MY, 440); let w = 0; for (const l of ls) w = Math.max(w, ctx.measureText(l).width);
    const bh = 18 + ls.length * 32; ctx.globalAlpha = a * p;
    ctx.fillStyle = "#2a7a5a"; rr(PX + PW - 24 - w - 32, y, w + 32, bh, 16); ctx.fill();
    ctx.fillStyle = "#ffffff"; ls.forEach((l, i) => ctx.fillText(l, PX + PW - 24 - w - 16, y + 25 + i * 32));
  }
  ctx.globalAlpha = a;
  ctx.fillStyle = "#181c28"; rr(PX + 20, PY + PH - 66, PW - 40, 46, 23); ctx.fill();
  const typed = t > TYPE[0] && t < SENT ? MY.slice(0, Math.floor(MY.length * clamp((t - TYPE[0]) / (TYPE[1] - TYPE[0])))) : "";
  ctx.font = "600 19px InterSB"; ctx.fillStyle = typed ? "#ffffff" : "#5a6276";
  let shown = typed ? typed + (Math.sin(t * 10) > 0 ? "|" : "") : "Nachricht";
  while (ctx.measureText(shown).width > PW - 90) shown = "…" + shown.slice(2);
  ctx.fillText(shown, PX + 42, PY + PH - 42);
  ctx.restore();
}
function sceneBed(t) {
  bedroom(t); bedBoy(t); bedFront(t);
  bankUI(t); thought(t); chatUI(t);
  smallCap(LOWCAP, t, 1440, 32);
}
function sceneEnd(t) {
  bedroom(t); person(BX, HY, 1, { boy: true, faceKind: "sad", hands: false }, t); bedFront(t);
  ctx.fillStyle = "rgba(0,0,0,0.72)"; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const [s0, txt, kind, size, y] of ENDTXT) {
    const p = ramp(t, s0, s0 + 0.4); if (p <= 0) continue;
    ctx.globalAlpha = p; ctx.font = `${kind === "g" ? 700 : 900} ${size}px ${kind === "g" ? "InterSB" : "InterBlk"}`;
    const yy = y + (1 - easeOut(p)) * 16;
    ctx.fillStyle = kind === "w" ? "#ffffff" : kind === "g" ? "#b8bfcc" : "#c8f03c";
    ctx.fillText(txt, 540, yy);
  }
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const shot = stateAt(SHOT, t);
  if (shot === "diner") sceneDiner(t); else if (shot === "street") sceneStreet(t); else if (shot === "bed") sceneBed(t); else sceneEnd(t);
  let f = 0;
  for (const [a, b, k] of FADES) if (t >= a && t < b) f = k === "in" ? 1 - ramp(t, a, b) : ramp(t, a, b);
  if (t >= 59.6) f = 1;
  if (f > 0) { ctx.fillStyle = `rgba(0,0,0,${f})`; ctx.fillRect(0, 0, W, H); }
};
window.exportEvents = function () {
  const ticks = []; for (let x = TYPE[0]; x < TYPE[1]; x += 0.085) ticks.push(+x.toFixed(3));
  return { duration: window.DURATION, bubbles: BUB.map(b => b[0]), pay: PAY, count: [6.4, 12.2], gift: [16.4, 18.4], phones: PHONES_ON, walk: [WALK[0][0], WALK[1][0]],
    shots: [10.4, 28.2, 48.9], bank: BANK[0], thought: THOUGHT[0], chat: CHAT_MSG.map(m => m[0]), type: ticks, sent: SENT, phoneDown: 33.4, phoneUp: 38.3,
    end: ENDTXT.map(e => e[0]), title: TITLE[0], caps: TOPCAP.map(c => c[0]).concat(LOWCAP.map(c => c[0])) };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
