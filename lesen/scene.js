// "Gleicher Text. 3 verschiedene Gehirne" – deutsche Version (Idee: @nkzwl1), ohne Sprecher, 12 s.
// Laut vorlesen, Level 1–5: die meisten / Schnell-Leser / Legasthenie. Ablauf per Keyframes.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 12.0;
const { ramp, clamp, lerp, back, stateAt, keys, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const TITLE_Y = 420, PILL_Y = 545, CARD_Y = 720, FEET = 1310, LABEL_Y = 1385;
const X = [200, 490, 780], S = 0.8;
// Level-Keyframes: [Start, Text, welche Karten verwirbelt sind]
const LEVELS = [[0, "der Hund", [0, 0, 1]], [2.0, "der Bub badet", [0, 0, 1]], [4.0, "die dicke Puppe", [0, 0, 1]], [6.0, "wahrscheinlich", [0, 0, 1]], [8.0, "Worcestershire", [1, 1, 0]]];
const CHECK = [[0.4, 1], [2.4, 1], [4.3, 1], [6.3, 1], [10.0, 2]];       // grüner Haken: [Zeit, Figur]
const SPEECH = [
  [0.5, 1.6, 1, ["easy 😎"]],
  [1.2, 2.0, 2, ["der… Bund? 🤔"]],
  [2.5, 3.9, 2, ["Bub… dab… bed?? 😩"]],
  [3.4, 3.95, 1, ["fertig ✅"]],
  [4.5, 5.9, 2, ["b oder d?? 😵"]],
  [6.4, 7.9, 0, ["wahr…schein…", "lich? 😅"]],
  [7.0, 7.95, 2, ["*nimmt den Finger*"]],
  [8.6, 9.6, 1, ["WOR-CES-TER-", "SHIRE?? 😵"]],
  [9.5, 10.6, 0, ["ich geb auf 😩"]],
  [10.0, 12, 2, ["Wuss-ter-schir 😏"]],
];
const FACE = [
  [[0, "neutral"], [6.4, "worried"], [8.0, "shock"], [9.5, "tired"], [10.6, "happy"]],
  [[0, "smug"], [0.5, "happy"], [8.0, "shock"], [8.6, "worried"], [10.6, "happy"]],
  [[0, "neutral"], [1.0, "curious"], [2.5, "worried"], [4.5, "shock"], [6.0, "neutral"], [7.0, "squint"], [8.0, "neutral"], [10.0, "smug"], [10.6, "happy"]],
];
const BOOK = ["#3aa86a", "#3a6ad8", "#e8743a"];
let T = 0;
const MIRROR = { b: "d", d: "b", p: "q", q: "p", n: "u", u: "n" };

function library() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a2230"); g.addColorStop(0.55, "#3a2e40"); g.addColorStop(1, "#1a141e");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = NB.rng(9);
  for (let row = 0; row < 6; row++) {
    const y = 600 + row * 110;
    ctx.fillStyle = "#4a3428"; ctx.fillRect(0, y + 92, W, 12);
    let x = 10;
    while (x < W) { const w = 18 + R() * 22, h = 60 + R() * 30; ctx.fillStyle = ["#8a4a4a", "#4a6a8a", "#6a8a4a", "#8a7a4a", "#6a4a8a"][Math.floor(R() * 5)]; ctx.globalAlpha = 0.5; ctx.fillRect(x, y + 92 - h, w, h); ctx.globalAlpha = 1; x += w + 3; }
  }
  const vg = ctx.createRadialGradient(540, 1000, 200, 540, 1000, 900); vg.addColorStop(0, "rgba(255,200,140,0.12)"); vg.addColorStop(1, "rgba(0,0,0,0.45)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#1e1620"; ctx.fillRect(0, FEET - 8, W, H);
}
// Karte über einer Figur; scramble = Buchstaben tanzen/spiegeln sich
function card(x, txt, scramble, pop, t, i) {
  ctx.save(); ctx.translate(x, CARD_Y); const s = back(pop); ctx.scale(s, s);
  ctx.fillStyle = "#fbf8f0"; ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 14; rr(-132, -50, 264, 100, 12); ctx.fill(); ctx.shadowBlur = 0;
  ctx.font = `800 ${txt.length > 12 ? 28 : 34}px InterBlk`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  const chars = [...txt]; const widths = chars.map(c => ctx.measureText(c).width); const tot = widths.reduce((a, b) => a + b, 0);
  let cx = -tot / 2;
  chars.forEach((c, k) => {
    let ch = c, rot = 0, dy = 0, col = "#1a1d2a";
    if (scramble) {
      const ph = Math.floor(t * 3 + k * 1.7 + i);
      if (MIRROR[c.toLowerCase()] && ph % 2 === 0) ch = MIRROR[c.toLowerCase()];
      rot = Math.sin(t * 4 + k * 2.3) * 0.35; dy = Math.sin(t * 5 + k) * 8; col = k % 3 === 0 ? "#e8434a" : "#1a1d2a";
    }
    ctx.save(); ctx.translate(cx + widths[k] / 2, dy); ctx.rotate(rot); ctx.fillStyle = col; ctx.textAlign = "center"; ctx.fillText(ch, 0, 2); ctx.restore();
    cx += widths[k];
  });
  ctx.restore();
}
function check(x, p) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(x + 122, CARD_Y - 46); const s = back(p); ctx.scale(s, s);
  ctx.fillStyle = "#4cd964"; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-9, 1); ctx.lineTo(-2, 8); ctx.lineTo(10, -7); ctx.stroke();
  ctx.restore();
}
function label(i, top, sub, col) {
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 25px InterBlk"; ctx.fillStyle = col; ctx.fillText(top, X[i], LABEL_Y);
  ctx.font = "600 21px InterSB"; ctx.fillStyle = "rgba(235,230,245,0.75)"; ctx.fillText(sub, X[i], LABEL_Y + 34);
  ctx.restore();
}

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  library();
  let li = 0; LEVELS.forEach((l, k) => { if (t >= l[0]) li = k; });
  const [ls, txt, scr] = LEVELS[li];
  // Titel + Level-Pille
  ctx.save(); ctx.textAlign = "center"; ctx.font = "900 66px InterBlk"; ctx.fillStyle = "#ffffff"; ctx.fillText("GLEICHER TEXT.", 540, TITLE_Y);
  ctx.font = "600 32px InterSB"; ctx.fillStyle = "rgba(230,235,245,0.8)"; ctx.fillText("3 verschiedene Gehirne:", 540, TITLE_Y + 50); ctx.restore();
  ctx.save(); const lv = li + 1, pp = back(ramp(t, ls, ls + 0.25)) * (1 - ramp(t, 10.4, 10.5));
  ctx.translate(540, PILL_Y + 40); ctx.scale(pp, pp);
  ctx.font = "900 26px InterBlk"; const ptxt = `📖 LAUT VORLESEN · LEVEL ${lv}${lv === 5 ? " 💀" : ""}`, pw = ctx.measureText(ptxt).width + 44;
  ctx.fillStyle = "rgba(20,14,24,0.9)"; rr(-pw / 2, -24, pw, 48, 24); ctx.fill(); ctx.strokeStyle = lv === 5 ? "#ff4d6d" : "#7fe08a"; ctx.lineWidth = 3; rr(-pw / 2, -24, pw, 48, 24); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ptxt, 0, 1); ctx.restore();
  // "LEVEL 5 😈" Einblendung
  const l5 = ramp(t, 8.0, 8.15) * (1 - ramp(t, 8.9, 9.1));
  if (l5 > 0) { ctx.save(); ctx.translate(540, 650); const k = back(ramp(t, 8.0, 8.3)); ctx.scale(k * 1.0, k); ctx.globalAlpha = l5; ctx.font = "900 70px InterBlk"; ctx.textAlign = "center"; ctx.lineWidth = 10; ctx.strokeStyle = "#ffffff"; ctx.strokeText("LEVEL 5 😈", 0, 0); ctx.fillStyle = "#ff4d6d"; ctx.fillText("LEVEL 5 😈", 0, 0); ctx.restore(); }
  // Figuren (Keyframe-Gesten)
  const figs = X.map((x, i) => {
    const jump = i === 1 ? Math.max(...CHECK.filter(c => c[1] === 1).map(c => Math.sin(clamp((t - c[0]) / 0.35) * Math.PI))) : 0;
    const cheer = t > 10.6;
    const aR = cheer ? 160 : (i === 1 && jump > 0.2) ? 165 : (i === 2 && t > 7.0 && t < 7.95) ? 100 : 45;
    const aL = cheer ? 160 : 45;
    return NB.blob(x, FEET - jump * 40, { s: S, t, face: stateAt(FACE[i], t), aR, aL, armLenR: (i === 2 && t > 7 && t < 7.95) ? 120 : 105, shiver: (i === 2 && t > 2.4 && t < 6) || (i < 2 && t > 8.5 && t < 10.5), sweat: i === 2 && t > 2.4 && t < 6 });
  });
  // Bücher in den Händen
  X.forEach((x, i) => { if (t > 10.6) return; ctx.fillStyle = BOOK[i]; rr(x - 44, FEET - 165, 88, 64, 6); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(x - 2, FEET - 165, 4, 64); });
  // Karten
  X.forEach((x, i) => card(x, txt, scr[i], ramp(t, ls, ls + 0.25), t, i));
  CHECK.forEach(([c, who]) => { if (t >= c && t < (LEVELS.find(l => l[0] > c) || [99])[0]) check(X[who], ramp(t, c, c + 0.2)); });
  // "1 von 10 Menschen hat das"
  const fb = ramp(t, 10.5, 10.8);
  if (fb > 0) {
    ctx.save(); ctx.translate(540, 610); ctx.rotate(-0.03); const k = back(fb); ctx.scale(k, k);
    ctx.font = "900 38px InterBlk"; const tx = "1 von 10 Menschen hat das 🧠", w = ctx.measureText(tx).width + 44;
    ctx.fillStyle = "#1a1420"; rr(-w / 2, -32, w, 64, 14); ctx.fill(); ctx.strokeStyle = "#f4c430"; ctx.lineWidth = 4; rr(-w / 2, -32, w, 64, 14); ctx.stroke();
    ctx.fillStyle = "#f4c430"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tx, 0, 2); ctx.restore();
  }
  label(0, "DIE MEISTEN", "(lesen normal)", "#e8e4f2");
  label(1, "SCHNELL-LESER", "(fertig in 1 Sek.)", "#7fc8ff");
  label(2, "LEGASTHENIE", "(Buchstaben tanzen)", "#f4b740");
  for (const [a, b, who, lines] of SPEECH) {
    const p = ramp(t, a, a + 0.2) * (1 - ramp(t, b - 0.15, b));
    const f = figs[who];
    NB.bubble(lines, X[who], f.headY - 84, f.headX, f.headY - 44, p, 23);
  }
};
window.exportEvents = function () {
  return { duration: window.DURATION, levels: LEVELS.map(l => l[0]), checks: CHECK.map(c => c[0]), speech: SPEECH.map(s => s[0]), fact: 10.5 };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  await document.fonts.load("600 50px InterSB");
  return { duration: window.DURATION };
};
