// "Worte sind Nägel." – deutsche Version (Idee: @sovrionvisuals), ohne Sprecher, 15,6 s.
// Böse Worte werden zu Nägeln im Rücken. Man kann den Nagel herausziehen – das Loch bleibt.
"use strict";
const W = 1080, H = 1920;
window.DURATION = 15.6;
const { ramp, clamp, lerp, back, easeIO, easeOut, rr } = NB;
const cv = document.getElementById("c");
const ctx = cv.getContext("2d");

const FLOOR = 1360, TXT_Y = 470;
const WORDS = [[0.3, 0.8, "DUMM."], [1.0, 1.5, "NERVIG."], [1.8, 2.4, "ICH BIN FERTIG MIT DIR."]];
const S2 = 3.0, S3 = 5.0, ENTER = 6.8, S4 = 9.0, S5 = 11.0, S6 = 14.0;
let T = 0;
// Nagel-Positionen am Rücken: [u entlang Rumpf 0..1, Abstand], erscheinen nacheinander
const NAILS = [[0.3, -0.3, 50], [0.6, 0.2, 44], [0.82, -0.15, 52], [0.45, 0.35, 40], [0.15, -0.1, 48], [0.72, -0.4, 46], [0.92, 0.25, 38], [0.38, -0.05, 54], [0.55, -0.35, 42], [0.22, 0.3, 46]];

const SKIN = "#efe6dc", INK = "#2a2420";
function cap(a, b, w) {
  ctx.lineCap = "round";
  ctx.strokeStyle = INK; ctx.lineWidth = w + 7; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = SKIN; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
}
const pol = (p, ang, len) => [p[0] + Math.sin(ang) * len, p[1] - Math.cos(ang) * len];
// Figur in Seitenansicht. dir: 1 = schaut nach rechts. o: lean, tilt, sh/el (Arm, Grad: 0 = hängt, + = nach vorne), step, nails, bands, angry, sad
function person(x, o) {
  const d = o.dir || 1, lean = (o.lean || 0) * Math.PI / 180;
  const hip = [x, FLOOR - 250];
  const neck = [hip[0] + Math.sin(lean) * 200 * d, hip[1] - Math.cos(lean) * 200];
  const head = [neck[0] + Math.sin(lean + (o.tilt || 0) * Math.PI / 180) * 62 * d, neck[1] - Math.cos(lean + (o.tilt || 0) * Math.PI / 180) * 62];
  const st = o.step || 0;
  // hinteres Bein, hinterer Arm
  const legs = [[st, -1], [-st, 1]];
  const knee = s => [hip[0] + Math.sin(s * 0.5) * 120 * d, hip[1] + Math.cos(s * 0.5) * 120];
  const foot = s => { const k = knee(s); return [k[0] + Math.sin(s * 0.2) * 120 * d, FLOOR - 8]; };
  cap(hip, knee(legs[0][0]), 40); cap(knee(legs[0][0]), foot(legs[0][0]), 36);
  const sh = [neck[0] - 6 * d, neck[1] + 18];
  const arm = (a1, a2) => { const e = [sh[0] + Math.sin(a1 * Math.PI / 180) * 105 * d, sh[1] + Math.cos(a1 * Math.PI / 180) * 105]; const h = [e[0] + Math.sin((a1 + a2) * Math.PI / 180) * 95 * d, e[1] + Math.cos((a1 + a2) * Math.PI / 180) * 95]; return [e, h]; };
  const [e2, h2] = arm(o.sh2 ?? 10, o.el2 ?? 10);
  cap(sh, e2, 30); cap(e2, h2, 27);
  // Rumpf
  cap(hip, neck, 92);
  // Nägel und Pflaster (am Rücken = Gegenrichtung zum Blick)
  const back = [-Math.cos(lean) * d, -Math.sin(lean)];
  const nn = o.nails || 0;
  NAILS.map((n, i) => [n, i]).reverse().forEach(([[u, ang, ln], i]) => {
    const bx = lerp(hip[0], neck[0], u) + back[0] * 44, by = lerp(hip[1], neck[1], u);
    if (o.hole && i === 0) {
      ctx.fillStyle = "#3a1e1a"; ctx.beginPath(); ctx.ellipse(bx - back[0] * 12, by, 11, 14, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(120,60,50,0.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(bx - back[0] * 12, by, 17, 20, 0, 0, 7); ctx.stroke();
    } else if (o.bands && i < o.bands) {
      ctx.save(); ctx.translate(bx - back[0] * 14, by); ctx.rotate(0.7 + ang);
      ctx.fillStyle = "#c8a47a"; rr(-20, -7, 40, 14, 4); ctx.fill(); ctx.rotate(-1.4); rr(-20, -7, 40, 14, 4); ctx.fill();
      ctx.fillStyle = "rgba(90,60,30,0.35)"; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill();
      ctx.restore();
    } else if (i < nn) {
      const out = o.pull && i === 0 ? o.pull : 0;
      const dx = back[0] * Math.cos(ang), dy = Math.sin(ang);
      const sx = bx + dx * out * 80, sy = by + dy * out * 80;
      const ex = sx + dx * ln, ey = sy + dy * ln;
      ctx.strokeStyle = "#3e424c"; ctx.lineWidth = 6; ctx.lineCap = "butt";
      ctx.beginPath(); ctx.moveTo(sx - dx * 6, sy - dy * 6); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(dy, dx)); ctx.fillStyle = "#5a5e68"; rr(-3, -15, 8, 30, 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy - 2); ctx.lineTo(ex - dx * 6, ey - 2); ctx.stroke();
    }
  });
  // Kopf
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(head[0], head[1], 50, 0, 7); ctx.fill();
  ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(head[0], head[1], 46, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(head[0] + 22 * d, head[1] - 6, 4.5, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath();
  if (o.angry) { ctx.moveTo(head[0] + 10 * d, head[1] - 18); ctx.lineTo(head[0] + 32 * d, head[1] - 12); ctx.moveTo(head[0] + 26 * d, head[1] + 18); ctx.lineTo(head[0] + 44 * d, head[1] + 14); }
  else if (o.sad) { ctx.moveTo(head[0] + 10 * d, head[1] - 12); ctx.lineTo(head[0] + 30 * d, head[1] - 18); ctx.arc(head[0] + 30 * d, head[1] + 26, 9, 1.15 * Math.PI, 1.85 * Math.PI); }
  else { ctx.moveTo(head[0] + 26 * d, head[1] + 18); ctx.lineTo(head[0] + 40 * d, head[1] + 18); }
  ctx.stroke();
  // vorderes Bein, vorderer Arm
  cap(hip, knee(legs[1][0]), 40); cap(knee(legs[1][0]), foot(legs[1][0]), 36);
  const [e1, h1] = arm(o.sh ?? 10, o.el ?? 10);
  cap(sh, e1, 30); cap(e1, h1, 27);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(h1[0], h1[1], 17, 0, 7); ctx.fill(); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.arc(h1[0], h1[1], 14, 0, 7); ctx.fill();
  return { head, hand: h1, mouth: [head[0] + 46 * d, head[1] + 14] };
}

function redRoom(flash) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1a0808"); g.addColorStop(0.5, "#3a1210"); g.addColorStop(1, "#120606");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(540, 1050, 40, 540, 1050, 700); rg.addColorStop(0, `rgba(220,60,40,${0.25 + 0.45 * flash})`); rg.addColorStop(1, "rgba(220,60,40,0)");
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(0,0,0,0.25)"; for (let x = 60; x < W; x += 160) ctx.fillRect(x, 560, 40, FLOOR - 560);
  ctx.fillStyle = "#0e0404"; ctx.fillRect(0, FLOOR, W, H);
  ctx.fillStyle = "rgba(255,120,90,0.08)"; ctx.fillRect(0, FLOOR, W, 4);
}
function warmBokeh() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1e100a"); g.addColorStop(0.5, "#4a2a1a"); g.addColorStop(1, "#140a06");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const R = NB.rng(4);
  for (let i = 0; i < 14; i++) { const x = R() * W, y = 500 + R() * 900, r = 30 + R() * 70; const bg = ctx.createRadialGradient(x, y, 0, x, y, r); bg.addColorStop(0, `rgba(255,170,90,${0.15 + 0.15 * R()})`); bg.addColorStop(1, "rgba(255,170,90,0)"); ctx.fillStyle = bg; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
}
function kitchen() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#06080e"); g.addColorStop(0.5, "#121a28"); g.addColorStop(1, "#05070c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Fenster
  ctx.fillStyle = "#1c2a44"; rr(640, 560, 260, 240, 6); ctx.fill(); ctx.fillStyle = "#2c4470"; ctx.fillRect(652, 572, 116, 106); ctx.fillRect(780, 572, 108, 106); ctx.fillRect(652, 690, 116, 98); ctx.fillRect(780, 690, 108, 98);
  // Lampe + Lichtkegel
  ctx.fillStyle = "#cfe0ff"; rr(560, 600, 60, 8, 4); ctx.fill();
  const lg = ctx.createLinearGradient(0, 610, 0, FLOOR); lg.addColorStop(0, "rgba(180,205,255,0.22)"); lg.addColorStop(1, "rgba(180,205,255,0.05)");
  ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(570, 610); ctx.lineTo(610, 610); ctx.lineTo(860, FLOOR); ctx.lineTo(320, FLOOR); ctx.closePath(); ctx.fill();
  // Küchenzeile
  ctx.fillStyle = "#1a2232"; ctx.fillRect(700, 1040, 420, FLOOR - 1040); ctx.fillStyle = "#2a3448"; ctx.fillRect(690, 1020, 430, 26);
  ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 3; ctx.strokeRect(730, 1080, 160, 240); ctx.strokeRect(900, 1080, 160, 240);
  ctx.strokeStyle = "#8a96aa"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(800, 1020); ctx.lineTo(800, 940); ctx.quadraticCurveTo(800, 910, 830, 915); ctx.lineTo(845, 930); ctx.stroke();
  ctx.fillStyle = "#04060a"; ctx.fillRect(0, FLOOR, W, H);
  ctx.fillStyle = "rgba(180,205,255,0.05)"; ctx.fillRect(0, FLOOR, W, 4);
}
function topText(lines, t) {
  ctx.save(); ctx.textAlign = "center";
  lines.forEach(([txt, a, col, size], i) => {
    const p = ramp(t, a, a + 0.3);
    if (p <= 0) return;
    ctx.globalAlpha = p; ctx.font = `900 ${size || 50}px InterBlk`; ctx.letterSpacing = "4px"; ctx.fillStyle = col || "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.6)"; ctx.shadowBlur = 12;
    ctx.fillText(txt, 540, TXT_Y + i * 64 + (1 - easeOut(p)) * 10);
  });
  ctx.restore();
}
function zoomAt(cx, cy, s) { ctx.translate(540, 1000); ctx.scale(s, s); ctx.translate(-cx, -cy); }

window.renderFrame = function (t) {
  NB.ctx = ctx; T = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (t < S2) {
    const hits = WORDS.filter(w => t >= w[1]).length;
    const flash = Math.max(...WORDS.map(w => Math.max(0, 1 - Math.abs(t - w[1]) * 5)));
    redRoom(flash);
    ctx.save(); zoomAt(540, 1000, lerp(1, 1.06, t / S2));
    const shake = flash * 6 * Math.sin(t * 80);
    const turned = t > 1.0;
    const A = person(330, { dir: 1, lean: 14, sh: 80 + Math.sin(t * 9) * 6, el: -10, angry: true, step: 0.5 });
    person(720 + shake, { dir: turned ? 1 : -1, lean: turned ? 22 : -8, tilt: 20, sh: turned ? 40 : 60, el: turned ? 100 : 90, sh2: 50, el2: 100, sad: true, nails: hits, step: 0.3 });
    // fliegende Worte
    for (const [a, b, txt] of WORDS) {
      if (t < a || t > b + 0.05) continue;
      const u = easeIO(clamp((t - a) / (b - a)));
      const x = lerp(A.mouth[0] + 40, 660, u), y = lerp(A.mouth[1], 1010, u);
      ctx.save(); ctx.translate(x, y); const s = lerp(0.8, 1.2, u); ctx.scale(s, s);
      ctx.font = "900 34px InterBlk"; ctx.textAlign = "center"; ctx.fillStyle = "#ff6a4a"; ctx.shadowColor = "#ff2a10"; ctx.shadowBlur = 20; ctx.fillText(txt, 0, 0);
      ctx.restore();
    }
    ctx.restore();
    topText([["WORTE SIND NÄGEL.", 0.0]], t);
  } else if (t < S3) {
    warmBokeh();
    ctx.save(); zoomAt(700, 940, lerp(1.7, 1.85, (t - S2) / (S3 - S2)));
    person(720, { dir: 1, lean: 24, tilt: 26, sh: 40, el: 110, sh2: 55, el2: 100, sad: true, nails: 3 });
    ctx.restore();
  } else if (t < S4) {
    kitchen();
    const k = (t - S3) / (S4 - S3);
    ctx.save(); zoomAt(540, 1000, lerp(1.0, 1.04, k));
    const ax = lerp(-150, 380, easeOut(ramp(t, ENTER, ENTER + 1.6)));
    if (t > ENTER) person(ax, { dir: 1, lean: 6, step: t < ENTER + 1.6 ? Math.sin(t * 7) : 0, sh: t > ENTER + 1.7 ? lerp(10, 70, ramp(t, ENTER + 1.7, S4)) : 10, el: 0 });
    person(640, { dir: 1, lean: 16, tilt: 22, sh: 50, el: 40, sh2: 55, el2: 40, sad: true, nails: 10 });
    ctx.restore();
  } else if (t < S5) {
    kitchen();
    const pull = easeOut(ramp(t, S4 + 0.4, S4 + 1.4));
    ctx.save(); zoomAt(560, 950, 1.9);
    person(420, { dir: 1, lean: 10, sh: 75, el: 10 });
    person(640, { dir: 1, lean: 16, tilt: 22, sh: 50, el: 40, sh2: 55, el2: 40, sad: true, nails: 10, pull });
    ctx.restore();
    topText([["DU KANNST DEN NAGEL HERAUSZIEHEN.", S4 + 0.5, "#ffffff", 34]], t);
  } else if (t < S6) {
    kitchen();
    ctx.save(); zoomAt(540, 1000, 1.02);
    const ax = lerp(380, 120, easeIO(ramp(t, S5 + 1.0, S6)));
    person(ax, { dir: t > S5 + 0.9 ? -1 : 1, lean: 6, step: t > S5 + 1.0 ? Math.sin(t * 6) * 0.8 : 0, sh: 10, el: 0 });
    person(640, { dir: 1, lean: 12, tilt: 14, sh: 50, el: 40, sh2: 55, el2: 40, nails: 0, bands: 10 });
    ctx.restore();
    topText([["DU KANNST DEN NAGEL HERAUSZIEHEN.", S5 - 1, "#ffffff", 34]], t);
  } else {
    kitchen();
    ctx.save(); zoomAt(600, 960, lerp(2.0, 2.15, (t - S6) / 1.6));
    person(640, { dir: 1, lean: 12, tilt: 14, sh: 50, el: 40, sh2: 55, el2: 40, nails: 0, bands: 10, hole: t > S6 + 0.3 });
    ctx.restore();
    topText([["DU KANNST DEN NAGEL HERAUSZIEHEN.", S6 - 2, "#ffffff", 34], ["DAS LOCH BLEIBT.", S6 + 0.3, "#ffffff", 50]], t);
  }
  // sanfte Vignette
  const vg = ctx.createRadialGradient(540, 1000, 300, 540, 1000, 1100); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.5)");
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
};
window.exportEvents = function () {
  return { duration: window.DURATION, hits: WORDS.map(w => w[1]), words: WORDS.map(w => w[0]), cuts: [S2, S3, S4, S5, S6], enter: ENTER, pull: S4 + 0.4, hole: S6 + 0.3 };
};
window.setup = async function () {
  await document.fonts.load("900 50px InterBlk");
  return { duration: window.DURATION };
};
