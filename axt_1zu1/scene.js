// Axt in der Zielscheibe – 1:1-Nachbau, komplett per Keyframes auf Canvas (1080x1920, 30 fps)
// render(t) zeichnet exakt das Bild zum Zeitpunkt t (Sekunden). Kein Zufall ohne Seed → deterministisch.
const W = 1080, H = 1920, DUR = 33.5;
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
const RED = '#ff2d4b', RED_GLOW = 'rgba(255,40,70,0.9)';
const GROUND = 1565;

/* ---------------- Grundwerkzeuge ---------------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const D2R = Math.PI / 180;
const E = {
  lin: t => t,
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  back: t => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  step: t => (t < 1 ? 0 : 1),
};
function lerpObj(a, b, p) { const o = {}; for (const k in a) o[k] = lerp(a[k], b[k] ?? a[k], p); for (const k in b) if (!(k in a)) o[k] = b[k]; return o; }
// Keyframes: [[zeit, wert, easing], ...] – Easing gilt für das Segment, das an diesem Key endet
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      const p = (E[e || 'io'])((t - t0) / (t1 - t0));
      return typeof v0 === 'number' ? lerp(v0, v1, p) : lerpObj(v0, v1, p);
    }
  }
  return keys[keys.length - 1][1];
}
const prog = (t, a, b, e = 'lin') => E[e](clamp((t - a) / (b - a)));
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------- Text ---------------- */
function font(size, w = 800) { return `${w} ${size}px M`; }
function fitSize(str, size, w, maxW) { ctx.font = font(size, w); const m = ctx.measureText(str).width; return m > maxW ? size * maxW / m : size; }
// Text mit optionalem Pop (Skalierung), Unschärfe, Glow
function text(str, x, y, o = {}) {
  const size = o.size || 80, w = o.w || 800;
  ctx.save();
  ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.translate(x, y);
  if (o.scale && o.scale !== 1) ctx.scale(o.scale, o.scale);
  ctx.font = o.fam ? fontSpec(o.fam, size) : font(size, w);
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = 'middle';
  if (o.blur) ctx.filter = `blur(${o.blur}px)`;
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowSize || 30; }
  if (o.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; }
  ctx.fillStyle = o.color || '#fff';
  ctx.fillText(str, 0, 0);
  if (o.glow) { ctx.shadowBlur = (o.glowSize || 30) * 0.4; ctx.fillText(str, 0, 0); }
  if (o.strike) {
    const m = ctx.measureText(str).width; const x0 = o.align === 'left' ? 0 : -m / 2;
    ctx.shadowBlur = 0; ctx.filter = 'none';
    ctx.fillStyle = '#fff'; ctx.fillRect(x0 - 6, -size * 0.06, (m + 12) * o.strike, size * 0.1);
  }
  ctx.restore();
}
function textW(str, size, w = 800, fam, ls) { ctx.save(); ctx.font = fam ? fontSpec(fam, size) : font(size, w); if (ls) ctx.letterSpacing = ls + 'px'; const m = ctx.measureText(str).width; ctx.restore(); return m; }

// Schlagwort-Pop: groß + unscharf → scharf, mit rotem Kreis-Burst
function popText(str, x, y, t, t0, o = {}) {
  if (t < t0) return;
  const p = prog(t, t0, t0 + 0.22, 'out');
  const sc = lerp(o.from || 1.7, 1, p);
  text(str, x, y, { ...o, scale: sc, alpha: (o.alpha ?? 1) * clamp(p * 2.5), blur: (1 - p) * 14 });
  if (o.burst !== false) burst(x + (o.bx || 0), y + (o.by || 0), t - t0, o.burstR || 120);
}
// roter Kreis + kleine Funken
function burst(x, y, lt, R = 120) {
  if (lt < 0 || lt > 0.9) return;
  const p = E.out(clamp(lt / 0.9));
  ctx.save();
  ctx.globalAlpha = 1 - p;
  ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20;
  ctx.lineWidth = 5 * (1 - p) + 1.5;
  ctx.beginPath(); ctx.arc(x, y, R * (0.25 + 0.9 * p), 0, Math.PI * 2); ctx.stroke();
  const r = rng(Math.floor(x * 7 + y * 13));
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, d = R * (0.3 + 0.9 * p) * (0.8 + r() * 0.6), s = 7 + r() * 7;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(px - s, py); ctx.lineTo(px + s, py); ctx.moveTo(px, py - s); ctx.lineTo(px, py + s); ctx.stroke();
  }
  ctx.restore();
}
// Kleine Kopfzeile, Buchstabe für Buchstabe (Wort-Zeitpunkte)
function typeLine(words, x, y, t, o = {}) {
  const size = Math.round((o.size || 52) * 0.82), fam = 'S', ls = 3;
  let cx = x;
  for (const wd of words) {
    const str = wd[0], t0 = wd[1];
    const ww = textW(str + ' ', size, 700, fam, ls);
    if (t >= t0) {
      const n = str.length, p = clamp((t - t0) / Math.max(0.1, n * 0.03));
      const vis = Math.floor(p * n + 0.0001), shown = str.slice(0, vis);
      text(shown, cx, y, { size, fam, ls, align: 'left', color: wd[2] || '#fff', glow: wd[2] ? RED_GLOW : 'rgba(255,255,255,0.35)', glowSize: wd[2] ? 22 : 10, alpha: o.alpha });
      if (vis < n) { // Cursor-Block
        const gx = cx + textW(shown, size, 700, fam, ls);
        ctx.save(); ctx.fillStyle = wd[2] || '#fff'; ctx.globalAlpha = 0.85; ctx.fillRect(gx + 2, y - size * 0.45, size * 0.55, size * 0.9); ctx.restore();
      }
    }
    cx += ww;
  }
}

/* ---------------- Epische Typografie ----------------
   A = Anton (kantig, condensed) für Headlines, P = Playfair Display Black Italic für rote Schlüsselwörter,
   S = Space Mono für kleine Kopfzeilen, M = Montserrat für Fließtext */
function loadFonts() { return Promise.all(['700 50px M', '800 50px M', '900 50px M', '400 50px A', 'italic 900 50px P', '700 50px S'].map(f => document.fonts.load(f, 'ÄÖÜäöüß„“…'))); }
function fontSpec(f, size) { return f === 'A' ? `400 ${size}px A` : f === 'P' ? `italic 900 ${size}px P` : f === 'S' ? `700 ${size}px S` : `900 ${size}px M`; }
const OFF = document.createElement('canvas'); OFF.width = W; OFF.height = 700; const oc = OFF.getContext('2d');
// Harte Aufprall-Momente → kurzer Kamera-Shake
const SHAKES = [2.38, 9.27, 11.70, 14.19, 15.7, 16.52, 16.9, 17.44, 21.05, 25.10, 27.25, 28.73, 30.36];
function shakeAt(t) {
  let x = 0, y = 0;
  for (const s0 of SHAKES) { const d = t - s0; if (d < 0 || d > 0.35) continue; const a = 14 * Math.exp(-d * 14); x += a * Math.sin(d * 95); y += a * Math.cos(d * 77); }
  return [x, y];
}
function epic(str, x, y, t, t0, o = {}) {
  if (t < t0) return;
  const lt = t - t0, f = o.font || 'A', red = o.color === 'red';
  let size = o.size || 150;
  ctx.font = fontSpec(f, size); let tw = ctx.measureText(str).width;
  const maxW = o.maxW || 980; if (tw > maxW) { size *= maxW / tw; tw = maxW; }
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.clearRect(0, 0, W, 700);
  oc.font = fontSpec(f, size); oc.textBaseline = 'middle'; oc.textAlign = 'left';
  const cy = 350, x0 = o.align === 'left' ? x : x - tw / 2, stg = o.stagger ?? 0.035;
  const chars = [...str];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]; if (ch === ' ') continue;
    const pre = oc.measureText(str.slice(0, i)).width, cw = oc.measureText(ch).width;
    const p = E.out(clamp((lt - i * stg) / 0.3)); if (p <= 0) continue;
    const sc = lerp(o.from || 2.4, 1, E.back(p) * 0.15 + p * 0.85);
    oc.save(); oc.globalAlpha = clamp(p * 2.2); oc.translate(x0 + pre + cw / 2, cy + (1 - p) * (o.dy ?? -40)); oc.scale(sc, sc);
    if (f === 'P') oc.rotate((1 - p) * -0.25);
    // 3D-Tiefe (Extrusion)
    const depth = o.depth ?? (f === 'S' ? 0 : 7);
    for (let k = depth; k >= 1; k--) { oc.fillStyle = red ? `rgb(${70 + k * 6},4,16)` : `rgb(${26 + k * 5},${26 + k * 5},${32 + k * 5})`; oc.fillText(ch, -cw / 2 + k * 0.8, k * size * 0.016); }
    oc.lineJoin = 'round'; oc.lineWidth = size * 0.07; oc.strokeStyle = 'rgba(0,0,0,0.6)'; oc.strokeText(ch, -cw / 2, 0);
    const g = oc.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
    if (red) { g.addColorStop(0, '#ff9aa8'); g.addColorStop(0.35, '#ff2d4b'); g.addColorStop(1, '#b3001f'); }
    else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f2f2f2'); g.addColorStop(1, '#a9adb5'); }
    oc.fillStyle = g; oc.fillText(ch, -cw / 2, 0);
    oc.restore();
  }
  // Glanz-Sweep über die Schrift
  const sp = (lt - 0.3 - chars.length * stg) / 0.55;
  if (sp > 0 && sp < 1 && o.shine !== false) {
    oc.save(); oc.globalCompositeOperation = 'source-atop';
    const sx = lerp(x0 - 250, x0 + tw + 250, E.io(sp));
    oc.setTransform(1, 0, -0.45, 1, 160, 0);
    const sg = oc.createLinearGradient(sx - 70, 0, sx + 70, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.85)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    oc.fillStyle = sg; oc.fillRect(-400, 0, W + 800, 700); oc.restore();
  }
  // auf die Szene compositen: Glow + Farbversatz (chromatische Aberration) beim Aufprall
  ctx.save();
  ctx.globalAlpha *= (o.alpha ?? 1) * (o.dim ? 0.5 : 1);
  if (o.dim) ctx.filter = 'grayscale(1) brightness(0.8)';
  const oy = y - cy, ca = (o.ca ?? 18) * (1 - E.out(clamp(lt / 0.4)));
  if (ca > 0.6 && !o.dim) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.55;
    ctx.filter = 'brightness(0.5) sepia(1) saturate(12) hue-rotate(-45deg)'; ctx.drawImage(OFF, -ca, oy);
    ctx.filter = 'brightness(0.5) sepia(1) saturate(12) hue-rotate(150deg)'; ctx.drawImage(OFF, ca, oy);
    ctx.restore();
  }
  ctx.shadowColor = red ? 'rgba(255,30,60,0.85)' : 'rgba(255,255,255,0.45)'; ctx.shadowBlur = red ? 46 : 30;
  ctx.drawImage(OFF, 0, oy);
  ctx.shadowBlur = 0; ctx.filter = 'none';
  if (o.strike) { ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.fillRect(x0 - 10, y - size * 0.03, (tw + 20) * o.strike, size * 0.08); }
  ctx.restore();
  // anamorpher Lichtstreifen
  if (o.flare !== false && lt < 0.7) {
    const fp = clamp(lt / 0.7), fa = (1 - fp) * (lt < 0.06 ? lt / 0.06 : 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fa * 0.9;
    const fw = lerp(300, 1300, E.out(fp));
    const fg = ctx.createLinearGradient(x - fw / 2, 0, x + fw / 2, 0);
    const c = red ? '255,60,90' : '200,225,255';
    fg.addColorStop(0, `rgba(${c},0)`); fg.addColorStop(0.5, `rgba(${c},0.9)`); fg.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = fg; ctx.fillRect(x - fw / 2, y - 3, fw, 6);
    ctx.globalAlpha = fa * 0.35; ctx.fillRect(x - fw / 2, y - 14, fw, 28);
    ctx.restore();
  }
  if (o.burst) burst(x, y, lt, o.burstR || 140);
}

/* ---------------- Hintergründe ---------------- */
const STARS = (() => { const r = rng(42), a = []; for (let i = 0; i < 140; i++) a.push({ x: r() * W, y: r() * H, s: 1 + r() * 2.2, a: 0.15 + r() * 0.5, v: 4 + r() * 10, ph: r() * 6 }); return a; })();
function stars(t, alpha = 1) {
  ctx.save();
  for (const s of STARS) {
    const y = (s.y - t * s.v + H * 10) % H;
    ctx.globalAlpha = alpha * s.a * (0.6 + 0.4 * Math.sin(t * 2 + s.ph));
    ctx.fillStyle = '#fff'; ctx.fillRect(s.x, y, s.s, s.s);
  }
  ctx.restore();
}
function darkBg() { ctx.fillStyle = '#060606'; ctx.fillRect(0, 0, W, H); const g = ctx.createRadialGradient(W / 2, H * 0.62, 50, W / 2, H * 0.62, H * 0.75); g.addColorStop(0, 'rgba(40,40,40,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function redBg(intensity = 1) {
  ctx.fillStyle = '#070505'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(640, 1075, 30, 640, 1075, 900);
  g.addColorStop(0, `rgba(120,10,28,${0.75 * intensity})`); g.addColorStop(0.35, `rgba(70,6,18,${0.55 * intensity})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function spotlight(cx = 520, alpha = 1, topW = 330) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.filter = 'blur(18px)';
  const g = ctx.createLinearGradient(0, 0, 0, GROUND + 120);
  g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(0.7, 'rgba(255,255,255,0.11)'); g.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(cx - topW / 2, -20); ctx.lineTo(cx + topW / 2, -20); ctx.lineTo(cx + 560, GROUND + 140); ctx.lineTo(cx - 560, GROUND + 140); ctx.closePath(); ctx.fill();
  ctx.filter = 'blur(30px)';
  const fg = ctx.createRadialGradient(cx, GROUND, 10, cx, GROUND, 520);
  fg.addColorStop(0, 'rgba(255,255,255,0.16)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fg; ctx.beginPath(); ctx.ellipse(cx, GROUND + 20, 560, 110, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function groundLine(y = GROUND, x0 = 0, x1 = W, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0.35)');
  ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.restore();
}
function vignette(a = 0.75) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

/* ---------------- Strichmännchen-Rig ---------------- */
const POSE = {
  stand: { lean: 0, head: 0, aLs: -6, aLe: 4, aRs: 6, aRe: 4, lLh: 4, lLk: 0, lRh: -4, lRk: 0 },
  jump: { lean: 0, head: -5, aLs: -150, aLe: 0, aRs: 150, aRe: 0, lLh: 6, lLk: -6, lRh: -6, lRk: 6 },
  land: { lean: 8, head: 5, aLs: -40, aLe: 0, aRs: 40, aRe: 0, lLh: 30, lLk: -50, lRh: 25, lRk: -45 },
  phone: { lean: 22, head: 32, aLs: -14, aLe: 6, aRs: 40, aRe: 105, lLh: 3, lLk: 0, lRh: -3, lRk: 0 },
  sit: { lean: -6, head: 0, aLs: 55, aLe: 35, aRs: 60, aRe: 30, lLh: 88, lLk: -88, lRh: 84, lRk: -86 },
  slump: { lean: 26, head: 38, aLs: -22, aLe: 0, aRs: -18, aRe: 0, lLh: 2, lLk: 0, lRh: -2, lRk: 0 },
  point: { lean: 0, head: 0, aLs: -6, aLe: 4, aRs: 84, aRe: 4, lLh: 4, lLk: 0, lRh: -4, lRk: 0 },
  raise: { lean: -3, head: -4, aLs: -6, aLe: 4, aRs: 72, aRe: 22, lLh: 4, lLk: 0, lRh: -4, lRk: 0 },
  wave: { lean: 0, head: 0, aLs: -6, aLe: 4, aRs: 92, aRe: -10, lLh: 4, lLk: 0, lRh: -4, lRk: 0 },
};
function walkPose(ph) {
  const s = Math.sin(ph), c = Math.cos(ph);
  return { lean: 6, head: 0, aLs: -26 * s, aLe: 18, aRs: 26 * s, aRe: 18, lLh: 28 * s, lLk: -Math.max(0, -c) * 40 - 6, lRh: -28 * s, lRk: -Math.max(0, c) * 40 - 6 };
}
const dir = (a, f) => [Math.sin(a * D2R) * f, Math.cos(a * D2R)];
// p: Pose, x/y = Fußpunkt, s = Skalierung, f = Blickrichtung (1 rechts, -1 links)
function figure(x, y, p, o = {}) {
  const s = o.s || 1, f = o.f || 1, col = o.col || '#fff';
  const TH = 88, SH = 88, UA = 72, FA = 66;
  const legH = (h, k) => TH * Math.cos(h * D2R) + SH * Math.cos((h + k) * D2R);
  const hipY = -Math.max(legH(p.lLh, p.lLk), legH(p.lRh, p.lRk));
  const hip = [0, hipY];
  const L = (a, b, len, ang) => [a[0] + dir(ang, f)[0] * len, a[1] + dir(ang, f)[1] * len];
  const up = (a, len, ang) => [a[0] + Math.sin(ang * D2R) * f * len, a[1] - Math.cos(ang * D2R) * len];
  const neck = up(hip, 118, p.lean);
  const sh = up(hip, 106, p.lean);
  const headC = up(neck, 40, p.lean + p.head);
  const eL = L(sh, 0, UA, p.aLs + p.lean), hL = L(eL, 0, FA, p.aLs + p.aLe + p.lean);
  const eR = L(sh, 0, UA, p.aRs + p.lean), hR = L(eR, 0, FA, p.aRs + p.aRe + p.lean);
  const kL = L(hip, 0, TH, p.lLh), fL = L(kL, 0, SH, p.lLh + p.lLk);
  const kR = L(hip, 0, TH, p.lRh), fR = L(kR, 0, SH, p.lRh + p.lRk);
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s * (o.sy || 1));
  ctx.globalAlpha *= (o.alpha ?? 1);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.shadowColor = o.glowCol || (col === '#fff' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0)'); ctx.shadowBlur = (o.glow ?? 26);
  const seg = (pts, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); };
  seg([hip, kL, fL], 22); seg([hip, kR, fR], 22);
  seg([hip, neck], 34);
  seg([sh, eL, hL], 19); seg([sh, eR, hR], 19);
  ctx.beginPath(); ctx.arc(headC[0], headC[1], 30, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  const tr = q => [x + q[0] * s, y + q[1] * s * (o.sy || 1)];
  return { hand: tr(hR), handL: tr(hL), head: tr(headC), elR: tr(eR) };
}

/* ---------------- Requisiten (weiße Konturen) ---------------- */
function propStyle(a = 1) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 14; ctx.globalAlpha *= a; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function table(x, glowBook = 0, sparkleT = -1, dim = 0) {
  ctx.save(); propStyle();
  const top = GROUND - 200;
  ctx.beginPath(); ctx.moveTo(x - 150, top); ctx.lineTo(x + 150, top); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 128, top); ctx.lineTo(x - 128, GROUND); ctx.moveTo(x + 128, top); ctx.lineTo(x + 128, GROUND); ctx.stroke();
  // Buch (aufgeschlagen)
  const bw = 120, bh = 66, by = top - 8;
  ctx.lineWidth = 4;
  ctx.fillStyle = glowBook > 0 ? `rgb(${lerp(70, 245, glowBook)},${lerp(70, 245, glowBook)},${lerp(78, 245, glowBook)})` : '#4a4a52';
  ctx.globalAlpha *= (1 - dim * 0.4);
  ctx.beginPath(); ctx.moveTo(x - bw, by); ctx.lineTo(x - bw + 6, by - bh); ctx.quadraticCurveTo(x - bw / 2, by - bh - 12, x, by - bh + 4); ctx.lineTo(x, by); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + bw, by); ctx.lineTo(x + bw - 6, by - bh); ctx.quadraticCurveTo(x + bw / 2, by - bh - 12, x, by - bh + 4); ctx.lineTo(x, by); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = glowBook > 0.5 ? 'rgba(60,60,60,0.8)' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) { const yy = by - bh + 10 + i * 13; ctx.beginPath(); ctx.moveTo(x - bw + 22, yy); ctx.lineTo(x - 14, yy); ctx.moveTo(x + 14, yy); ctx.lineTo(x + bw - 22, yy); ctx.stroke(); }
  ctx.restore();
  if (sparkleT >= 0 && sparkleT < 1.2) sparkles(x + 30, by - bh - 30, sparkleT);
}
function sparkles(x, y, lt) {
  ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10;
  const pts = [[-40, -10, 9], [-5, -35, 12], [30, -15, 8], [55, -40, 7]];
  pts.forEach(([dx, dy, s], i) => { const a = Math.sin(clamp((lt - i * 0.08) / 0.5) * Math.PI); if (a <= 0) return; ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(x + dx - s, y + dy); ctx.lineTo(x + dx + s, y + dy); ctx.moveTo(x + dx, y + dy - s); ctx.lineTo(x + dx, y + dy + s); ctx.stroke(); });
  ctx.restore();
}
function couch(x) {
  ctx.save(); propStyle(); ctx.lineWidth = 5;
  const b = GROUND - 8, w = 190;
  const rr = (x0, y0, w0, h0, r) => { ctx.beginPath(); ctx.roundRect(x0, y0, w0, h0, r); ctx.stroke(); };
  rr(x - w, b - 175, w * 2, 95, 18);       // Lehne
  rr(x - w + 34, b - 92, w * 2 - 68, 50, 10); // Sitz
  rr(x - w - 12, b - 120, 46, 112, 16);    // Armlehne links
  rr(x + w - 34, b - 120, 46, 112, 16);    // Armlehne rechts
  ctx.beginPath(); ctx.moveTo(x - w + 34, b - 42); ctx.lineTo(x + w - 34, b - 42); ctx.stroke();
  ctx.restore();
}
function door(x, open, lightA) {
  const top = GROUND - 420, w = 225;
  ctx.save();
  if (lightA > 0) { // Lichtkegel auf dem Boden
    ctx.globalAlpha = lightA * 0.5; ctx.filter = 'blur(10px)';
    const g = ctx.createLinearGradient(x, GROUND, x - 300, GROUND + 160); g.addColorStop(0, 'rgba(255,250,235,0.9)'); g.addColorStop(1, 'rgba(255,250,235,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x + w, GROUND); ctx.lineTo(x - 120, GROUND + 170); ctx.lineTo(x - 520, GROUND + 170); ctx.closePath(); ctx.fill();
    ctx.filter = 'none'; ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(250,246,232,${lightA})`; ctx.shadowColor = 'rgba(255,250,230,0.9)'; ctx.shadowBlur = 40 * lightA;
    ctx.fillRect(x, top, w, 420); ctx.shadowBlur = 0;
  } else { ctx.fillStyle = '#0b0b0d'; ctx.fillRect(x, top, w, 420); }
  propStyle();
  ctx.strokeRect(x, top, w, 420);
  // Türblatt (perspektivisch schmaler beim Öffnen)
  const leafW = w * (1 - 0.82 * open);
  ctx.fillStyle = '#0b0b0d'; ctx.shadowBlur = 0;
  ctx.fillRect(x + w - leafW, top, leafW, 420);
  ctx.shadowBlur = 14; ctx.strokeRect(x + w - leafW, top, leafW, 420);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w - leafW + leafW * 0.14 + 4, top + 230, 5, 0, Math.PI * 2); if (open < 0.6) ctx.fill();
  ctx.restore();
}
function finishLine(x, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  text('START', x + 150, GROUND - 68, { size: 34, w: 800 });
  const n = 14, cw = 300 / n;
  for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { ctx.fillStyle = (i + r) % 2 ? '#fff' : '#111'; ctx.fillRect(x + i * cw, GROUND + 6 + r * 14, cw, 14); }
  ctx.restore();
}
function calendar(x, y, flip, a, sc) {
  // flip 0..1: 0 = HEUTE, 1 = MO
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sc, sc);
  const sq = Math.abs(Math.cos(flip * Math.PI)); const mo = flip > 0.5;
  ctx.shadowColor = mo ? 'rgba(255,40,70,0.7)' : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 30;
  ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.roundRect(-125, -115, 250, 250, 24); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = mo ? RED : '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-125, -115, 250, 62, [24, 24, 0, 0]); ctx.fill();
  ctx.fillStyle = '#222'; [-60, 60].forEach(dx => { ctx.beginPath(); ctx.roundRect(dx - 9, -138, 18, 44, 9); ctx.fill(); });
  ctx.save(); ctx.translate(0, 40); ctx.scale(1, Math.max(0.02, sq));
  if (mo) { ctx.fillStyle = RED; ctx.beginPath(); ctx.roundRect(-108, -62, 216, 124, 14); ctx.fill(); }
  ctx.font = font(mo ? 96 : 66, 900); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = mo ? '#fff' : '#111'; ctx.fillText(mo ? 'MO' : 'HEUTE', 0, 4);
  ctx.restore(); ctx.restore();
}

/* ---------------- Ring („Rohr“ in 2D) ---------------- */
const RING = { x: 640, y: 1075, r: 315, g0: 125, g1: 175 }; // Lücke in Grad (Canvas, im Uhrzeigersinn)
function ringPos(deg, r = RING.r) { return [RING.x + Math.cos(deg * D2R) * r, RING.y + Math.sin(deg * D2R) * r]; }
function ring(o = {}) {
  const a = o.alpha ?? 1, grey = o.grey || 0;
  ctx.save(); ctx.globalAlpha = a;
  const s0 = RING.g1 * D2R, s1 = (RING.g0 + 360) * D2R;
  // Stützen
  propStyle(1); ctx.lineWidth = 4; ctx.shadowBlur = 8; ctx.globalAlpha = a * 0.75;
  [[772, 1360], [950, 1131]].forEach(([px, py]) => { ctx.beginPath(); ctx.moveTo(px, py + 18); ctx.lineTo(px, GROUND); ctx.stroke(); });
  ctx.globalAlpha = a;
  const c = grey ? `rgb(${lerp(255, 110, grey)},${lerp(255, 110, grey)},${lerp(255, 110, grey)})` : '#fff';
  ctx.lineCap = 'round';
  ctx.strokeStyle = c; ctx.shadowColor = grey ? 'rgba(0,0,0,0)' : 'rgba(255,255,255,0.85)'; ctx.shadowBlur = 26; ctx.lineWidth = 46;
  ctx.beginPath(); ctx.arc(RING.x, RING.y, RING.r, s0, s1); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = grey ? `rgb(${lerp(10, 60, grey)},${lerp(8, 60, grey)},${lerp(8, 60, grey)})` : '#0a0606'; ctx.lineWidth = 30;
  ctx.beginPath(); ctx.arc(RING.x, RING.y, RING.r, s0, s1); ctx.stroke();
  ctx.restore();
}
// rote Kugel-Segmente im Rohr
function segments(list, t) {
  ctx.save(); ctx.lineCap = 'round';
  for (const sg of list) {
    const head = sg.deg, len = sg.len || 16, a = sg.a ?? 1;
    // in der Lücke unsichtbar
    const hn = ((head % 360) + 360) % 360;
    if (hn > RING.g0 + 2 && hn < RING.g1 - 2) continue;
    ctx.globalAlpha = a;
    ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 22; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(RING.x, RING.y, RING.r, (head - len) * D2R, head * D2R); ctx.stroke();
    const [hx, hy] = ringPos(head);
    ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function laterBullet(t, t0, hand) { // rotes „SPÄTER“ fliegt von der Hand ins Rohrende
  const lt = t - t0; if (lt < 0 || lt > 0.55) return;
  const [ex, ey] = ringPos(RING.g1 + 3);
  const p = E.in(clamp(lt / 0.45));
  const x = lerp(hand[0] + 30, ex, p), y = lerp(hand[1] - 24, ey, p);
  text('SPÄTER', x + 10, y - 30, { size: 30, w: 800, color: RED, glow: RED_GLOW, glowSize: 16, alpha: 1 - clamp((lt - 0.4) / 0.15) });
  ctx.save(); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  if (lt < 0.12) { ctx.save(); ctx.globalAlpha = 1 - lt / 0.12; ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(hand[0] + 16, hand[1], 20, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
}

/* =========================================================
   SZENE 1 – 3D-Intro (eigene Mini-3D-Projektion)
   ========================================================= */
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; },
};
let CAM = null;
function setCam(pos, target, fov = 55, up = [0, 1, 0], roll = 0) {
  const f = V.norm(V.sub(target, pos)); let r = V.norm(V.cross(up, f)); let u = V.cross(f, r);
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const r2 = V.add(V.mul(r, c), V.mul(u, s)); u = V.add(V.mul(u, c), V.mul(r, -s)); r = r2; }
  CAM = { pos, f, r, u, F: (H / 2) / Math.tan(fov * D2R / 2), near: 0.08 };
}
const toCam = p => { const d = V.sub(p, CAM.pos); return [V.dot(d, CAM.r), V.dot(d, CAM.u), V.dot(d, CAM.f)]; };
const projC = c => [W / 2 + c[0] * CAM.F / c[2], H / 2 - c[1] * CAM.F / c[2], c[2]];
const proj = p => { const c = toCam(p); return c[2] < CAM.near ? null : projC(c); };
function clipSeg(a, b) { // Kamera-Koordinaten, an Near-Plane clippen
  const n = CAM.near; if (a[2] < n && b[2] < n) return null;
  if (a[2] < n) { const t = (n - a[2]) / (b[2] - a[2]); a = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), n]; }
  if (b[2] < n) { const t = (n - b[2]) / (a[2] - b[2]); b = [lerp(b[0], a[0], t), lerp(b[1], a[1], t), n]; }
  return [a, b];
}
function clipPoly(pts) { // Sutherland-Hodgman gegen Near-Plane
  const n = CAM.near, out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]; const ai = a[2] >= n, bi = b[2] >= n;
    if (ai) out.push(a);
    if (ai !== bi) { const t = (n - a[2]) / (b[2] - a[2]); out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), n]); }
  }
  return out;
}
function poly3(pts, fill) { const c = clipPoly(pts.map(toCam)); if (c.length < 3) return; ctx.fillStyle = fill; ctx.beginPath(); c.forEach((q, i) => { const p = projC(q); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fill(); }
function line3(a, b, wWorld, col, minW = 0.8, subdiv = 1) {
  ctx.strokeStyle = col;
  for (let i = 0; i < subdiv; i++) {
    const p0 = V.add(a, V.mul(V.sub(b, a), i / subdiv)), p1 = V.add(a, V.mul(V.sub(b, a), (i + 1) / subdiv));
    const s = clipSeg(toCam(p0), toCam(p1)); if (!s) continue;
    const q0 = projC(s[0]), q1 = projC(s[1]); const z = (s[0][2] + s[1][2]) / 2;
    ctx.lineWidth = Math.max(minW, wWorld * CAM.F / z);
    ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
  }
}
const ROOM = { x0: -8, x1: 8, z0: -7, z1: 13, h: 11, g: 0.62 };
function room3(light = [0.6, 0, 4.4], bright = 1) {
  ctx.fillStyle = '#1d4f9e'; ctx.fillRect(0, 0, W, H);
  const R = ROOM;
  // Wände
  const walls = [
    [[R.x0, 0, R.z1], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]],
    [[R.x0, 0, R.z0], [R.x0, 0, R.z1], [R.x0, R.h, R.z1], [R.x0, R.h, R.z0]],
    [[R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x1, R.h, R.z0]],
  ];
  walls.forEach((w, i) => poly3(w, i ? '#2558b0' : '#2b63c0'));
  ctx.lineCap = 'butt';
  const wc = 'rgba(232,242,255,0.85)';
  for (let x = R.x0; x <= R.x1 + 1e-6; x += R.g) line3([x, 0, R.z1], [x, R.h, R.z1], 0.014, wc, 0.7, 4);
  for (let y = 0; y <= R.h + 1e-6; y += R.g) { line3([R.x0, y, R.z1], [R.x1, y, R.z1], 0.014, wc, 0.7, 8); line3([R.x0, y, R.z0], [R.x0, y, R.z1], 0.014, wc, 0.7, 10); line3([R.x1, y, R.z0], [R.x1, y, R.z1], 0.014, wc, 0.7, 10); }
  for (let z = R.z0; z <= R.z1 + 1e-6; z += R.g) { line3([R.x0, 0, z], [R.x0, R.h, z], 0.014, wc, 0.7, 4); line3([R.x1, 0, z], [R.x1, R.h, z], 0.014, wc, 0.7, 4); }
  // Boden mit Lichtfleck
  const lp = proj(light) || [W / 2, H * 0.7];
  const g = ctx.createRadialGradient(lp[0], lp[1], 20, lp[0], lp[1], H * 0.75);
  g.addColorStop(0, '#c5e2fb'); g.addColorStop(0.3, '#6aa8e6'); g.addColorStop(0.7, '#2f6cc0'); g.addColorStop(1, '#1d4f9e');
  poly3([[R.x0, 0, R.z0], [R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x0, 0, R.z1]], g);
  const fc = 'rgba(235,245,255,0.75)';
  for (let x = R.x0; x <= R.x1 + 1e-6; x += R.g) line3([x, 0.001, R.z0], [x, 0.001, R.z1], 0.022, fc, 0.8, 24);
  for (let z = R.z0; z <= R.z1 + 1e-6; z += R.g) line3([R.x0, 0.001, z], [R.x1, 0.001, z], 0.022, fc, 0.8, 24);
}
// Rohr-Ring in 3D
const TUBE = { c: [1.5, 1.0, 4.5], R: 2.2, r: 0.065, gap: 0.13 };
const tubeP = th => [TUBE.c[0] + TUBE.R * Math.cos(th), TUBE.c[1], TUBE.c[2] + TUBE.R * Math.sin(th)];
function tubeItems(items) {
  const N = 180, CH = 20, a0 = Math.PI + TUBE.gap, a1 = 3 * Math.PI - TUBE.gap;
  for (let c = 0; c < N; c += CH) {
    const pts = [];
    for (let i = c; i <= Math.min(N, c + CH); i++) pts.push(toCam(tubeP(lerp(a0, a1, i / N))));
    // an Near-Plane kürzen
    const segs = []; for (let i = 0; i < pts.length - 1; i++) { const s = clipSeg(pts[i], pts[i + 1]); if (s) segs.push(s); }
    if (!segs.length) continue;
    const z = segs.reduce((m, s) => m + s[0][2] + s[1][2], 0) / (segs.length * 2);
    const zmin = Math.min(...segs.map(s => Math.min(s[0][2], s[1][2])));
    items.push({ z, draw: () => {
      const pass = (col, wk, dy, cap) => {
        ctx.strokeStyle = col; ctx.lineCap = cap; ctx.lineJoin = 'round';
        // Polylinie in kleinen Gruppen (Breite nach Tiefe), damit keine sichtbaren Stöße entstehen
        for (let g = 0; g < segs.length; g += 4) {
          const grp = segs.slice(g, g + 4); const zz = grp.reduce((m, s) => m + s[0][2] + s[1][2], 0) / (grp.length * 2);
          const w = 2 * TUBE.r * CAM.F / zz; ctx.lineWidth = w * wk; ctx.beginPath();
          grp.forEach((s, i) => { const q0 = projC(s[0]), q1 = projC(s[1]); if (!i) ctx.moveTo(q0[0], q0[1] - w * dy); ctx.lineTo(q1[0], q1[1] - w * dy); });
          if (g + 4 < segs.length) { const q = projC(segs[g + 4][1]); ctx.lineTo(q[0], q[1] - w * dy); }
          ctx.stroke();
        }
      };
      pass('#3a4047', 1, 0, 'round'); pass('#8e979f', 0.62, 0.1, 'round'); pass('#dfe5ea', 0.2, 0.24, 'round');
    } });
  }
  // Pfosten
  [0.35, 1.2, 2.0, 2.75, 3.6, 4.6, 5.4].forEach(k => {
    const th = Math.PI + 0.5 + k * 0.92; const p = tubeP(th);
    const top = toCam(p), bot = toCam([p[0], 0, p[2]]); const s = clipSeg(top, bot); if (!s) return;
    items.push({ z: (s[0][2] + s[1][2]) / 2 + 0.05, draw: () => {
      const q0 = projC(s[0]), q1 = projC(s[1]); ctx.strokeStyle = '#15181c'; ctx.lineCap = 'butt'; ctx.lineWidth = Math.max(1.5, 0.022 * CAM.F / s[1][2]);
      ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
      const b = proj([p[0], 0.002, p[2]]); if (b) { ctx.fillStyle = 'rgba(8,10,14,0.85)'; ctx.beginPath(); ctx.ellipse(b[0], b[1], 0.09 * CAM.F / b[2], 0.04 * CAM.F / b[2] * Math.abs(CAM.f[1] * 2 + 0.3), 0, 0, Math.PI * 2); ctx.fill(); }
    } });
  });
}
// leuchtende Kugel-Spur entlang des Rohrs
// leuchtende Kugel: heller Kern + Halo + Funken (2D, in Pixeln)
function orb2D(x, y, r, inten = 1, seed = 1, t = 0) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const R = r * 5.5;
  const g = ctx.createRadialGradient(x, y, 0, x, y, R);
  g.addColorStop(0, `rgba(255,255,255,${inten})`); g.addColorStop(0.12, `rgba(255,240,200,${inten})`);
  g.addColorStop(0.3, `rgba(255,160,70,${0.65 * inten})`); g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = g; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
  // Lichtkreuz
  ctx.globalAlpha = 0.55 * inten; ctx.fillStyle = 'rgba(255,220,170,1)';
  ctx.fillRect(x - R * 1.4, y - r * 0.18, R * 2.8, r * 0.36); ctx.fillRect(x - r * 0.12, y - R * 0.7, r * 0.24, R * 1.4);
  // Funken
  const rr = rng(seed); ctx.strokeStyle = 'rgba(255,210,150,1)'; ctx.lineWidth = Math.max(2, r * 0.18); ctx.globalAlpha = inten;
  for (let i = 0; i < 10; i++) { const an = rr() * 6.28, d = r * (1.5 + ((t * 9 + rr()) % 1) * 3.5); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * d, y + Math.sin(an) * d); ctx.lineTo(x + Math.cos(an) * (d + r * 0.9), y + Math.sin(an) * (d + r * 0.9)); ctx.stroke(); }
  ctx.restore();
}
// leuchtende Kugel-Spur entlang des Rohrs + Kugel an der Spitze
function glow3(items, thHead, len = 0.9, inten = 1, t = 0) {
  const N = 60;
  for (let i = 0; i < N; i++) {
    const th0 = thHead - len * (i + 1) / N, th1 = thHead - len * i / N;
    const s = clipSeg(toCam(tubeP(th0)), toCam(tubeP(th1))); if (!s) continue; const z = (s[0][2] + s[1][2]) / 2;
    const k = Math.pow(1 - i / N, 1.4);
    items.push({ z: z - 0.01, draw: () => {
      const q0 = projC(s[0]), q1 = projC(s[1]); const w = 2 * TUBE.r * CAM.F / z;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const wc = Math.min(w, 70);
      ctx.strokeStyle = `rgba(255,70,30,${0.35 * k * inten})`; ctx.lineWidth = wc * 2.6; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
      ctx.strokeStyle = `rgba(255,170,80,${0.6 * k * inten})`; ctx.lineWidth = wc * 1.3; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
      ctx.strokeStyle = `rgba(255,245,225,${k * inten})`; ctx.lineWidth = wc * 0.55; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
      ctx.restore();
    } });
  }
  const c = toCam(tubeP(thHead));
  if (c[2] > CAM.near) items.push({ z: c[2] - 0.06, draw: () => { const q = projC(c); orb2D(q[0], q[1], clamp(TUBE.r * CAM.F / c[2] * 0.9, 9, 40), inten, 5, t); } });
}
// kurzer Lichtblitz an einem 3D-Punkt
function flash3(items, p, lt, size = 1) {
  if (lt < 0 || lt > 0.35) return; const c = toCam(p); if (c[2] < CAM.near) return;
  items.push({ z: c[2] - 0.1, draw: () => { const q = projC(c), k = 1 - lt / 0.35; orb2D(q[0], q[1], clamp(0.12 * CAM.F / c[2], 14, 60) * size * (0.6 + 0.8 * k), k, 9, lt); } });
}
// Mann (stilisiert, aus Kapseln)
function manItems(items, base, yaw, pose = {}) {
  const fw = [Math.cos(yaw), 0, Math.sin(yaw)], sd = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const sg = pose.mirror || 1;
  const P = (f, y, s) => V.add(base, V.add(V.mul(fw, f), V.add([0, y, 0], V.mul(sd, s * sg))));
  const ht = pose.headTurn || 0;
  const SHIRT = '#56688e', SHIRT_L = '#7d90b6', JEANS = '#3e5f8f', JEANS_L = '#6283b3', SKIN = '#c99479', SKIN_L = '#e2b39a', SHOE = '#74401f', HAIR = '#2a1c13';
  const caps = [
    [P(0.02, 0.07, -0.11), P(0.17, 0.04, -0.11), 0.05, SHOE, '#9a5a30'], [P(0.02, 0.07, 0.11), P(0.17, 0.04, 0.11), 0.05, SHOE, '#9a5a30'],
    [P(0, 0.1, -0.11), P(0.03, 0.52, -0.1), 0.065, JEANS, JEANS_L], [P(0, 0.1, 0.11), P(0.03, 0.52, 0.1), 0.065, JEANS, JEANS_L],
    [P(0.03, 0.52, -0.1), P(0, 0.95, -0.1), 0.082, JEANS, JEANS_L], [P(0.03, 0.52, 0.1), P(0, 0.95, 0.1), 0.082, JEANS, JEANS_L],
    [P(0, 0.98, 0), P(0, 1.36, 0), 0.165, SHIRT, SHIRT_L], [P(0, 1.4, -0.16), P(0, 1.4, 0.16), 0.08, SHIRT, SHIRT_L],
    [P(0, 1.45, 0), P(0.01, 1.56, 0), 0.05, SKIN, SKIN_L],
    // linker Arm hängt
    [P(0, 1.39, -0.21), P(-0.02, 1.12, -0.24), 0.056, SHIRT, SHIRT_L], [P(-0.02, 1.12, -0.24), P(0.03, 0.88, -0.23), 0.047, SHIRT, SHIRT_L], [P(0.03, 0.88, -0.23), P(0.05, 0.8, -0.22), 0.045, SKIN, SKIN_L],
  ];
  // rechter Arm: hängend → über Kopf (raise) → nach vorn (fwd)
  const rs = pose.raise || 0, fv = pose.fwd || 0;
  const R0 = { el: [-0.02, 1.12, 0.24], ha: [0.03, 0.88, 0.23] }, R1 = { el: [-0.06, 1.78, 0.2], ha: [-0.2, 2.02, 0.13] }, R2 = { el: [0.3, 1.55, 0.18], ha: [0.58, 1.46, 0.1] };
  const mix = k => [0, 1, 2].map(i => lerp(lerp(R0[k][i], R1[k][i], rs), R2[k][i], fv));
  const el = mix('el'), ha = mix('ha');
  caps.push([P(0, 1.39, 0.21), P(...el), 0.056, SHIRT, SHIRT_L], [P(...el), P(...ha), 0.047, SHIRT, SHIRT_L], [P(...ha), P(ha[0] + 0.03, ha[1] + 0.04 * (rs - 0.5), ha[2]), 0.05, SKIN, SKIN_L]);
  for (const [a, b, r, c, cl] of caps) {
    const s = clipSeg(toCam(a), toCam(b)); if (!s) continue; const z = (s[0][2] + s[1][2]) / 2;
    items.push({ z, draw: () => {
      const q0 = projC(s[0]), q1 = projC(s[1]); const w = 2 * r * CAM.F / z; ctx.lineCap = 'round';
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
      ctx.strokeStyle = cl; ctx.globalAlpha = 0.55; ctx.lineWidth = w * 0.4; ctx.beginPath(); ctx.moveTo(q0[0] - w * 0.16, q0[1] - w * 0.08); ctx.lineTo(q1[0] - w * 0.16, q1[1] - w * 0.08); ctx.stroke(); ctx.globalAlpha = 1;
    } });
  }
  // Kopf mit Haaren
  const hc = P(0.015 + ht * 0.02, 1.665, ht * 0.03), hh = P(-0.015, 1.7, 0);
  const c = toCam(hc);
  if (c[2] > CAM.near) items.push({ z: c[2] - 0.02, draw: () => {
    const p = projC(c), r = 0.108 * CAM.F / c[2]; const q = proj(hh);
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 0.9, r * 1.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKIN_L; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(p[0] - r * 0.25, p[1] - r * 0.1, r * 0.45, r * 0.7, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    const away = V.dot(fw, CAM.f) > 0.35;
    if (q && away) { ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(p[0], p[1] - r * 0.1, r * 0.92, r * 1.0, 0, 0, Math.PI * 2); ctx.fill(); }
    else if (q) { ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(q[0], q[1] - r * 0.12, r * 0.88, r * 0.62, 0, Math.PI, Math.PI * 2.0); ctx.fill(); ctx.beginPath(); ctx.ellipse(q[0], q[1], r * 0.86, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); }
  } });
  // Schatten
  const RET = { hand: P(...ha), el: P(...el) };
  items.push({ z: 1e9, draw: () => { const b = proj([base[0], 0.003, base[2]]); if (!b) return; ctx.fillStyle = 'rgba(10,30,60,0.35)'; ctx.beginPath(); ctx.ellipse(b[0], b[1], 0.32 * CAM.F / b[2], 0.12 * CAM.F / b[2], 0, 0, Math.PI * 2); ctx.fill(); } });
  return RET;
}
function drawItems(items) { items.sort((a, b) => b.z - a.z); for (const it of items) it.draw(); }

/* =========================================================
   AXT-VIDEO – Szenen
   ========================================================= */
const rotAxis = (v, k, a) => { // Rodrigues
  const c = Math.cos(a), s = Math.sin(a), d = V.dot(k, v), x = V.cross(k, v);
  return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)];
};

/* ---------- 3D: Zielscheibe auf Staffelei ---------- */
const TGT = { c: [0.25, 1.3, 6.0], r: 0.48, th: 0.13 };
function circlePts(c, r, n = 48, zoff = 0) { const a = []; for (let i = 0; i < n; i++) { const an = i / n * Math.PI * 2; a.push([c[0] + Math.cos(an) * r, c[1] + Math.sin(an) * r, c[2] + zoff]); } return a; }
function path3(pts) { const cp = clipPoly(pts.map(toCam)); if (cp.length < 3) return false; ctx.beginPath(); cp.forEach((q, i) => { const p = projC(q); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); return true; }
function target3(items, wob = 0) {
  const c = [TGT.c[0], TGT.c[1] + wob * 0.01, TGT.c[2]];
  const legs = [[[c[0] - 0.3, c[1] - 0.25, c[2] + 0.14], [c[0] - 0.55, 0, c[2] + 0.05]], [[c[0] + 0.3, c[1] - 0.25, c[2] + 0.14], [c[0] + 0.55, 0, c[2] + 0.05]], [[c[0], c[1] + 0.2, c[2] + 0.15], [c[0], 0, c[2] + 0.8]], [[c[0] - 0.42, 0.75, c[2] + 0.1], [c[0] + 0.42, 0.75, c[2] + 0.1]]];
  legs.forEach(([a, b]) => { const s = clipSeg(toCam(a), toCam(b)); if (!s) return; const z = (s[0][2] + s[1][2]) / 2;
    items.push({ z: z + 0.2, draw: () => { const q0 = projC(s[0]), q1 = projC(s[1]); ctx.lineCap = 'round'; ctx.strokeStyle = '#3e2716'; ctx.lineWidth = 0.055 * CAM.F / z; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); ctx.strokeStyle = '#7a5234'; ctx.lineWidth *= 0.35; ctx.stroke(); } }); });
  const cc = toCam(c); if (cc[2] < CAM.near) return;
  items.push({ z: cc[2] + 0.05, draw: () => {
    if (path3(circlePts(c, TGT.r, 48, TGT.th))) { ctx.fillStyle = '#7a4c28'; ctx.fill(); }
    const n = 48;
    for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283; const P = (an, z) => [c[0] + Math.cos(an) * TGT.r, c[1] + Math.sin(an) * TGT.r, c[2] + z];
      if (path3([P(a0, 0), P(a1, 0), P(a1, TGT.th), P(a0, TGT.th)])) { const k = 0.5 + 0.5 * Math.cos(a0 - 0.8); ctx.fillStyle = `rgb(${120 + 70 * k},${78 + 45 * k},${40 + 25 * k})`; ctx.fill(); } }
    const rings = [[1, '#caa06a'], [0.92, '#e9e3d8'], [0.78, '#c3232b'], [0.64, '#e9e3d8'], [0.5, '#c3232b'], [0.36, '#e9e3d8'], [0.22, '#c3232b'], [0.11, '#f0c21a']];
    for (const [k, col] of rings) if (path3(circlePts(c, TGT.r * k, 64, 0))) { ctx.fillStyle = col; ctx.fill(); }
    // Jahresringe im Holzrand + Kratzer
    ctx.strokeStyle = 'rgba(90,50,20,0.45)'; ctx.lineWidth = 1.2;
    for (const k of [0.94, 0.97]) if (path3(circlePts(c, TGT.r * k, 64, -0.001))) ctx.stroke();
    const rr = rng(11); ctx.strokeStyle = 'rgba(40,20,10,0.4)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) { const an = rr() * 6.28, r0 = TGT.r * (0.1 + rr() * 0.8), r1 = r0 + TGT.r * (0.05 + rr() * 0.12);
      const a = proj([c[0] + Math.cos(an) * r0, c[1] + Math.sin(an) * r0, c[2] - 0.002]), b = proj([c[0] + Math.cos(an) * r1, c[1] + Math.sin(an) * r1, c[2] - 0.002]); if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } }
  } });
}
/* ---------- 3D: Axt ---------- */
// head = Kopfmitte, u = Richtung zum Stielende, v = Richtung der Schneide
function axe3(items, head, u, v, o = {}) {
  const L = 0.66, embed = o.embed || 0;
  const butt = V.add(head, V.mul(u, L));
  const P = (a, b) => V.add(head, V.add(V.mul(u, a), V.mul(v, b)));
  const e = 0.19 * (1 - embed * 0.8);
  const blade = [P(-0.045, -0.03), P(-0.045, 0.05), P(-0.1, e), P(0.075, e), P(0.04, 0.05), P(0.04, -0.03)];
  const poll = [P(-0.04, -0.03), P(0.035, -0.03), P(0.035, -0.085), P(-0.04, -0.085)];
  const sH = clipSeg(toCam(V.add(head, V.mul(u, -0.03))), toCam(butt));
  if (sH) { const z = (sH[0][2] + sH[1][2]) / 2;
    items.push({ z: z - 0.03, draw: () => { const q0 = projC(sH[0]), q1 = projC(sH[1]); ctx.lineCap = 'round';
      ctx.strokeStyle = '#5e3a1c'; ctx.lineWidth = Math.max(3, 0.04 * CAM.F / z); ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke();
      ctx.strokeStyle = '#c99257'; ctx.lineWidth *= 0.6; ctx.stroke(); ctx.strokeStyle = '#ecc28e'; ctx.lineWidth *= 0.35; ctx.stroke(); } }); }
  const hc = toCam(head); if (hc[2] < CAM.near) return;
  items.push({ z: hc[2] - 0.04, draw: () => {
    const fillP = (pts, fill) => { if (!path3(pts)) return; ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(15,15,18,0.9)'; ctx.lineWidth = 2; ctx.stroke(); };
    const a = proj(P(-0.1, e)), b = proj(P(0.04, 0.0));
    let g = '#6b7078'; if (a && b) { g = ctx.createLinearGradient(b[0], b[1], a[0], a[1]); g.addColorStop(0, '#30343a'); g.addColorStop(0.55, '#727a83'); g.addColorStop(0.85, '#c5ccd3'); g.addColorStop(1, '#f2f5f8'); }
    fillP(poll, '#25282d'); fillP(blade, g);
    if (o.glint) { const q = proj(P(-0.02, e * 0.9)); if (q) orb2D(q[0], q[1], 10, o.glint, 2, 0); }
  } });
}
// Wurfbahn der Axt (3D): Endlage steckt in der Scheibenmitte
const STUCK_U = V.norm([-0.12, -0.62, -0.78]);
const STUCK_V = (() => { const z = [0, 0, 1]; return V.norm(V.sub(z, V.mul(STUCK_U, V.dot(STUCK_U, z)))); })();
const SPIN_AX = V.norm(V.cross(STUCK_U, STUCK_V));
const HIT = [TGT.c[0] - 0.03, TGT.c[1] + 0.03, TGT.c[2] - 0.02];
function axeFlight(p, start) { // p 0..1
  const pos = V.add(V.add(V.mul(start, 1 - p), V.mul(HIT, p)), [0, 0.55 * 4 * p * (1 - p), 0]);
  const ang = -(1 - p) * 3 * Math.PI * 2;
  return { head: pos, u: rotAxis(STUCK_U, SPIN_AX, ang), v: rotAxis(STUCK_V, SPIN_AX, ang) };
}
// Mann mit Axt (rechter Arm): raise 0..1 = über Kopf, fwd 0..1 = nach vorn geschleudert
function manAxe(items, base, pose) {
  const h = manItems(items, base, Math.PI / 2, { ...pose, mirror: -1 });
  return h;
}

const MANB = [0, 0, 0.6];
const INTRO_WORDS = [['Wenn', 0], ['du', .21], ['eine', .30], ['Axt', .45, 1], ['auf', .76], ['eine', .91], ['Zielscheibe', 1.07], ['aus', 1.51], ['Holz', 1.65], ['wirfst', 1.90], ['bleibt', 2.43], ['sie', 2.66], ['vielleicht', 2.76], ['stecken', 3.06, 1]];
function introCaption(t) {
  let cur = null;
  for (let i = 0; i < INTRO_WORDS.length; i++) { const w = INTRO_WORDS[i], nx = INTRO_WORDS[i + 1]; if (t >= w[1] && t < (nx ? nx[1] : 3.95)) cur = w; }
  if (!cur) return;
  if (cur[2]) epic(cur[0] + (cur[0] === 'stecken' ? '.' : ''), W / 2, 1240, t, cur[1], { font: 'P', size: 170, color: 'red', from: 1.8, stagger: 0.02, ca: 22 });
  else epic(cur[0].toUpperCase(), W / 2, 1240, t, cur[1], { size: 135, from: 1.35, stagger: 0.008, shine: false, flare: false, ca: 8, depth: 5 });
}
const REL = 1.6, HITT = 2.38; // Abwurf, Einschlag
function sceneIntro(t) {
  const items = [];
  const raise = kf(t, [[0, 0.35], [1.2, 1.0, 'io'], [REL - 0.05, 1.0], [REL + 0.05, 0.4, 'out']]);
  const fwd = kf(t, [[REL - 0.08, 0], [REL + 0.04, 1, 'out'], [REL + 0.6, 0.6]]);
  if (t < 1.5) { // A: hinter dem Mann, holt aus
    setCam([0.45, 1.8, kf(t, [[0, -3.9], [1.5, -3.3, 'lin']])], [0.1, 1.2, 5.6], 56);
    room3([0.2, 0, 3.0]);
    target3(items);
    const h = manAxe(items, MANB, { raise, fwd: 0 });
    axeInHand3(items, h);
    drawItems(items);
  } else if (t < 2.4) { // B: Kamera folgt der fliegenden Axt
    const lt = t - 1.5, p = prog(t, REL, HITT, 'lin');
    const start = [-0.1, 2.15, 0.75];
    const fl = axeFlight(p, start);
    const cp = prog(t, 1.5, 2.4, 'io');
    setCam(V.add(V.mul([1.05, 1.75, -0.9], 1 - cp), V.mul([0.95, 1.45, 3.9], cp)), V.add(V.mul(fl.head, 0.55), V.mul(TGT.c, 0.45)), 56);
    room3([0.4, 0, 4.0]);
    target3(items, t > HITT ? Math.sin((t - HITT) * 60) * Math.exp(-(t - HITT) * 10) : 0);
    const h = manAxe(items, MANB, { raise, fwd });
    if (t < REL) axeInHand3(items, h);
    else { axe3(items, fl.head, fl.u, fl.v, { embed: t >= HITT ? 1 : 0, glint: 1 }); trail3(items, p, start); }
    drawItems(items);
    if (t >= HITT) hitFlash(t - HITT);
  } else if (t < 3.0) { // C: Axt steckt – Stiel federt nach
    const lt = t - 2.4;
    setCam([kf(lt, [[0, 1.55], [0.6, 1.35, 'lin']]), 1.5, kf(lt, [[0, 4.25], [0.6, 4.45, 'lin']])], [0.2, 1.22, 5.95], 52);
    room3([0.4, 0, 5.2]);
    target3(items);
    const wob = Math.sin((t - HITT) * 38) * Math.exp(-(t - HITT) * 4) * 0.12;
    axe3(items, HIT, rotAxis(STUCK_U, SPIN_AX, wob), rotAxis(STUCK_V, SPIN_AX, wob), { embed: 1 });
    drawItems(items);
  } else { // D: Makro auf die Klinge
    const lt = t - 3.0;
    setCam([kf(lt, [[0, 1.05], [0.95, 0.85, 'lin']]), kf(lt, [[0, 1.5], [0.95, 1.42, 'lin']]), kf(lt, [[0, 5.3], [0.95, 5.52, 'lin']])], [0.16, 1.26, 5.96], 50);
    room3([0.4, 0, 5.4]);
    target3(items);
    const wob = Math.sin((t - HITT) * 38) * Math.exp(-(t - HITT) * 4) * 0.12;
    axe3(items, HIT, rotAxis(STUCK_U, SPIN_AX, wob), rotAxis(STUCK_V, SPIN_AX, wob), { embed: 1 });
    drawItems(items);
  }
  vignette(0.4);
  introCaption(t);
}
function axeInHand3(items, h) {
  const d = V.norm(V.sub(h.hand, h.el));
  const head = V.add(h.hand, V.mul(d, 0.52));
  const u = V.mul(d, -1);
  let v = V.norm(V.cross(d, [1, 0, 0])); if (v[2] < 0) v = V.mul(v, -1);
  axe3(items, head, u, v);
}
function trail3(items, p, start) { // Leuchtspur hinter der Axt
  const N = 16;
  for (let i = 0; i < N; i++) {
    const p1 = Math.max(0, p - i * 0.025), p0 = Math.max(0, p - (i + 1) * 0.025); if (p1 <= 0) break;
    const a = axeFlight(p0, start).head, b = axeFlight(p1, start).head;
    const s = clipSeg(toCam(a), toCam(b)); if (!s) continue; const z = (s[0][2] + s[1][2]) / 2, k = 1 - i / N;
    items.push({ z: z + 0.01, draw: () => { const q0 = projC(s[0]), q1 = projC(s[1]); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(255,255,255,${0.35 * k})`; ctx.lineWidth = Math.min(40, 0.09 * CAM.F / z) * k; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); ctx.restore(); } });
  }
}
function hitFlash(lt) { // Einschlag: Splitter + Ringwelle (Bildschirmmitte, wo die Scheibe ist)
  const q = proj(HIT); if (!q || lt > 0.6) return;
  const p = E.out(clamp(lt / 0.6));
  ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6 * (1 - p) + 1; ctx.shadowColor = '#fff'; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.arc(q[0], q[1], 40 + 260 * p, 0, Math.PI * 2); ctx.stroke();
  const r = rng(5); ctx.fillStyle = '#d8a46c';
  for (let i = 0; i < 14; i++) { const an = r() * 6.28, d = 30 + 320 * p * (0.5 + r()); ctx.save(); ctx.translate(q[0] + Math.cos(an) * d, q[1] + Math.sin(an) * d + 200 * p * p); ctx.rotate(an + lt * 10); ctx.fillRect(-9, -3, 18, 6); ctx.restore(); }
  ctx.restore();
}

/* ---------- Szene 2: schwarzer Text ---------- */
const S2_WORDS = [['Aber', 3.98], ['wo', 4.19], ['du', 4.34], ['nicht', 4.42], ['stecken', 4.59, 1], ['bleiben', 4.91], ['willst,', 5.19], ['ist', 5.56], ['genau', 5.69], ['dort,', 5.97], ['wo', 6.33], ['du', 6.47], ['letztes', 6.56, 1], ['Jahr', 6.93, 1], ['warst.', 7.09]];
function sceneBlack(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const size = 98, lh = 126, x0 = 110, maxW = 880;
  const shift = kf(t, [[7.35, 0], [7.65, -70, 'out']]);
  let x = x0, y = 560 + shift;
  for (const [w, t0, red] of S2_WORDS) {
    ctx.font = red ? fontSpec('P', size * 1.18) : font(size, 800);
    const ww = ctx.measureText(w).width; ctx.font = font(size, 800); const sp = ctx.measureText(' ').width;
    if (x + ww > x0 + maxW) { x = x0; y += lh; }
    if (t >= t0 && red) epic(w, x, y, t, t0, { font: 'P', size: size * 1.18, color: 'red', align: 'left', from: 2.2, stagger: 0.025, flare: false });
    else if (t >= t0) { const a = prog(t, t0, t0 + 0.14); text(w, x, y, { size, w: 800, align: 'left', color: `rgb(${lerp(110, 255, a)},${lerp(110, 255, a)},${lerp(110, 255, a)})` }); }
    x += ww + sp;
  }
}

/* ---------- 2D: Zielscheibe, Axt, Holzklotz, Kalender ---------- */
function target2D(x, y, r, o = {}) {
  ctx.save(); ctx.globalAlpha *= (o.alpha ?? 1);
  const jx = o.jx || 0; x += jx;
  if (o.legs !== false) { propStyle(); ctx.lineWidth = 6; ctx.beginPath();
    ctx.moveTo(x - r * 0.45, y + r * 0.8); ctx.lineTo(x - r * 0.72, GROUND); ctx.moveTo(x + r * 0.45, y + r * 0.8); ctx.lineTo(x + r * 0.72, GROUND); ctx.moveTo(x + r * 0.15, y + r * 0.95); ctx.lineTo(x + r * 0.32, GROUND); ctx.stroke(); }
  ctx.shadowColor = 'rgba(255,255,255,0.8)'; ctx.shadowBlur = 30;
  [[1, '#ffffff'], [0.86, RED], [0.66, '#f3f3f3'], [0.48, RED], [0.3, '#f6c01c']].forEach(([k, c], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * k, 0, Math.PI * 2); ctx.fill(); if (i === 0) ctx.shadowBlur = 0; });
  // Risse
  const n = o.cracks || 0; if (n > 0) { const rr = rng(77); ctx.strokeStyle = 'rgba(20,10,10,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const an = rr() * 6.28, len = r * (0.5 + rr() * 0.45) * (o.crackGrow ?? 1); ctx.beginPath(); ctx.moveTo(x, y); let px = x, py = y; for (let s = 1; s <= 4; s++) { const d = len * s / 4, a2 = an + (rr() - 0.5) * 0.5; px = x + Math.cos(a2) * d; py = y + Math.sin(a2) * d; ctx.lineTo(px, py); } ctx.stroke(); } }
  ctx.restore();
}
// (x,y) = Axtkopf, ang = Richtung zum Stielende
function axe2D(x, y, ang, sc = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc); ctx.globalAlpha *= (o.alpha ?? 1);
  if (o.clipY !== undefined) { ctx.restore(); ctx.save(); ctx.beginPath(); ctx.rect(-5000, -5000, 10000, o.clipY + 5000); ctx.clip(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc); ctx.globalAlpha *= (o.alpha ?? 1); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 17; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(200, 0); ctx.stroke();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#c2884c'; ctx.lineWidth = 10; ctx.stroke();
  ctx.strokeStyle = '#e8b47a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(195, -2); ctx.stroke();
  const g = ctx.createLinearGradient(0, 8, 0, -62); g.addColorStop(0, '#3a3e45'); g.addColorStop(0.6, '#7d848d'); g.addColorStop(1, '#eef2f5');
  ctx.fillStyle = g; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(-20, 12); ctx.lineTo(22, 12); ctx.lineTo(20, -14); ctx.lineTo(36, -60); ctx.quadraticCurveTo(0, -70, -32, -60); ctx.lineTo(-18, -14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function stump(x, topY, w, cracks = 0, crackGrow = 1) {
  const ry = 52, x0 = x - w / 2;
  ctx.save();
  const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#5a3418'); g.addColorStop(0.45, '#8a5428'); g.addColorStop(1, '#4d2c14');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, topY); ctx.lineTo(x0, GROUND); ctx.lineTo(x0 + w, GROUND); ctx.lineTo(x0 + w, topY); ctx.ellipse(x, topY, w / 2, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,8,0.5)'; ctx.lineWidth = 3; const r = rng(31);
  for (let i = 0; i < 9; i++) { const gx = x0 + 30 + r() * (w - 60); ctx.beginPath(); ctx.moveTo(gx, topY + ry + 20 + r() * 40); ctx.lineTo(gx + (r() - 0.5) * 10, GROUND - 20 - r() * 60); ctx.stroke(); }
  // Risse in der Front
  if (cracks > 0) { const rr = rng(53); ctx.strokeStyle = '#120804'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < cracks; i++) { const sx = x + (rr() - 0.5) * 70; let px = sx, py = topY + ry - 4; ctx.beginPath(); ctx.moveTo(px, py); const len = (120 + rr() * 160) * crackGrow;
      for (let s = 1; s <= 5; s++) { px += (rr() - 0.5) * 24; py += len / 5; ctx.lineTo(px, py); } ctx.stroke(); } }
  // Oberseite
  ctx.fillStyle = '#c08a52'; ctx.beginPath(); ctx.ellipse(x, topY, w / 2, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(110,62,28,0.8)'; ctx.lineWidth = 3; [0.8, 0.6, 0.4, 0.2].forEach(k => { ctx.beginPath(); ctx.ellipse(x, topY, w / 2 * k, ry * k, 0, 0, Math.PI * 2); ctx.stroke(); });
  propStyle(); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.ellipse(x, topY, w / 2, ry, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0, topY); ctx.lineTo(x0, GROUND); ctx.moveTo(x0 + w, topY); ctx.lineTo(x0 + w, GROUND); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, GROUND, w / 2, 14, 0, 0, Math.PI); ctx.stroke();
  ctx.restore();
}
const MONTHS = ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'];
function monthCal(x, y, idx, flipP, sc, year = '2026') {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const dec = idx === 11, sq = flipP < 1 ? Math.max(0.05, Math.abs(Math.cos(flipP * Math.PI))) : 1;
  ctx.shadowColor = dec ? 'rgba(255,40,70,0.8)' : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 30;
  ctx.fillStyle = '#f2f2f2'; ctx.beginPath(); ctx.roundRect(-110, -110, 220, 220, 20); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = dec ? RED : '#1b1b1b'; ctx.beginPath(); ctx.roundRect(-110, -110, 220, 58, [20, 20, 0, 0]); ctx.fill();
  ctx.font = fontSpec('S', 30); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(year, 0, -80);
  ctx.fillStyle = '#222'; [-55, 55].forEach(dx => { ctx.beginPath(); ctx.roundRect(dx - 8, -132, 16, 40, 8); ctx.fill(); });
  ctx.save(); ctx.translate(0, 30); ctx.scale(1, sq);
  ctx.font = fontSpec('A', 96); ctx.fillStyle = dec ? RED : '#111'; ctx.fillText(MONTHS[idx], 0, 4);
  ctx.restore(); ctx.restore();
}

/* ---------- Szene 3: drei Würfe auf dieselbe Stelle ---------- */
const TX = 820, TY = 1170, TR = 215, FX = 260;
const THROWS = [9.27, 11.70, 14.19];
const STUCK_ANG = [2.35, 2.12, 2.6, 2.25, 2.48, 2.02];
const HOLD = { lean: 0, head: 0, aLs: -6, aLe: 4, aRs: 8, aRe: -4, lLh: 4, lLk: 0, lRh: -4, lRk: 0 };
const WIND = { lean: -10, head: -6, aLs: -30, aLe: 10, aRs: 168, aRe: 38, lLh: 16, lLk: 0, lRh: -14, lRk: 0 };
const RELP = { lean: 14, head: 6, aLs: -40, aLe: 0, aRs: 96, aRe: 0, lLh: 22, lLk: -10, lRh: -18, lRk: 0 };
function throwPose(t, h) {
  return kf(t, [[h - 0.9, HOLD], [h - 0.55, WIND, 'io'], [h - 0.47, WIND], [h - 0.36, RELP, 'out'], [h + 0.15, RELP], [h + 0.6, HOLD, 'io']]);
}
function axeOnFigure(fig, alpha = 1) {
  const dx = fig.hand[0] - fig.elR[0], dy = fig.hand[1] - fig.elR[1], l = Math.hypot(dx, dy) || 1;
  const hx = fig.hand[0] + dx / l * 150, hy = fig.hand[1] + dy / l * 150;
  axe2D(hx, hy, Math.atan2(-dy, -dx), 0.8, { alpha });
}
function flyingAxe(t, h, sc = 0.8) { // vom Abwurfpunkt in die Scheibenmitte
  const t0 = h - 0.36; if (t < t0 || t >= h) return;
  const p = (t - t0) / 0.36;
  const sx = FX + 120, sy = GROUND - 420, ex = TX - 20, ey = TY - 6;
  const x = lerp(sx, ex, p), y = lerp(sy, ey, p) - 220 * 4 * p * (1 - p);
  const ang = STUCK_ANG[0] - (1 - p) * 3 * Math.PI * 2;
  // Bewegungsspur
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 6; i++) { const q = Math.max(0, p - i * 0.05); const qx = lerp(sx, ex, q), qy = lerp(sy, ey, q) - 220 * 4 * q * (1 - q); ctx.globalAlpha = 0.18 * (1 - i / 7); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(qx, qy, 26 - i * 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  axe2D(x, y, ang, sc);
}
function sceneThrows(t) {
  darkBg(); stars(t, 0.7); groundLine();
  // Scheibe zittert beim Einschlag
  let jx = 0; THROWS.forEach(h => { const d = t - h; if (d >= 0 && d < 0.4) jx += Math.sin(d * 70) * 10 * Math.exp(-d * 9); });
  target2D(TX, TY, TR, { jx });
  THROWS.forEach((h, i) => { if (t >= h) axe2D(TX - 20 + jx + i * 6, TY - 6 + i * 4, STUCK_ANG[i], 0.8); });
  // Figur
  let pose = HOLD, holding = 1;
  for (const h of THROWS) { if (t >= h - 0.9 && t < h + 0.7) { pose = throwPose(t, h); holding = t < h - 0.36 ? 1 : 0; } if (t >= h + 0.7 && t < h + 1.1) holding = 0; if (t >= h + 1.1 && t < h + 1.4) holding = prog(t, h + 1.1, h + 1.4); }
  const fig = figure(FX, GROUND, pose);
  if (holding > 0) axeOnFigure(fig, holding);
  THROWS.forEach(h => flyingAxe(t, h));
  THROWS.forEach(h => { if (t >= h) burst(TX - 20, TY, t - h, 180); });
  // Texte
  const blocks = [
    { a: 7.6, b: 10.38, head: [['du', 7.67], ['sagtest,', 7.81], ['du...', 8.17]], w: 'IN FORM.', tw: 8.66, r: 'Gleicher Körper.', tr: 9.27 },
    { a: 10.38, b: 12.7, head: [['du', 10.44], ['sagtest,', 10.59], ['du...', 10.93]], w: 'GEHEN.', tw: 11.08, r: 'Gleicher Ort.', tr: 11.70 },
    { a: 12.7, b: 99, head: [['du', 12.76], ['sagtest,', 12.93], ['du...', 13.29]], w: 'ANFANGEN.', tw: 13.65, r: 'Gleicher Montag.', tr: 14.19 },
  ];
  for (const bl of blocks) if (t >= bl.a && t < bl.b) {
    ctx.save(); ctx.globalAlpha = 1 - prog(t, bl.b - 0.12, bl.b);
    typeLine(bl.head, 80, 300, t, { size: 52 });
    epic(bl.w, W / 2, 430, t, bl.tw, { size: 170 });
    epic(bl.r, W / 2, 590, t, bl.tr, { font: 'P', size: 130, color: 'red', burst: true, burstR: 160 });
    ctx.restore();
  }
  vignette(0.55);
}

/* ---------- Szene 4: Holzklotz – „nächstes Jahr“ treibt die Klinge tiefer ---------- */
const SX = 540, STOP = 1160, SW = 460, HITS = [15.7, 16.52, 16.9, 17.44], DEPTH = [22, 40, 58, 84];
function sceneStump(t) {
  darkBg(); stars(t, 0.7); groundLine();
  let depth = 0, n = 0;
  HITS.forEach((h, i) => { if (t >= h) { depth = lerp(i ? DEPTH[i - 1] : 0, DEPTH[i], prog(t, h, h + 0.08, 'out')); n = i + 1; } });
  stump(SX, STOP, SW, n > 1 ? n * 2 - 2 : 0, n > 1 ? prog(t, HITS[n - 1], HITS[n - 1] + 0.2, 'out') * 0.3 + 0.7 : 1);
  const ax = SX + 70, ay = STOP - 92 + depth * 0.95;
  if (t < HITS[0]) { // Axt fällt von oben
    const p = prog(t, 15.32, HITS[0], 'in');
    axe2D(lerp(SX - 60, ax, p), lerp(260, ay, p), Math.PI - 0.1 - (1 - p) * 2 * Math.PI * 2, 1.6);
  } else axe2D(ax, ay, Math.PI - 0.1, 1.6, { clipY: STOP + 6 });
  HITS.forEach((h, i) => {
    const d = t - h; if (d < 0 || d > 0.7) return; const p = E.out(d / 0.7);
    ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.shadowColor = '#fff'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(ax, STOP - 10, 70 + 150 * p, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    sparkles(ax - 40, STOP - 60, d * 1.4); sparkles(ax + 60, STOP + 40, d * 1.4 - 0.1);
    if (i === HITS.length - 1) burst(ax, STOP - 10, d, 200);
  });
  if (t < 16.48) {
    ctx.save(); ctx.globalAlpha = 1 - prog(t, 16.36, 16.48);
    typeLine([['und', 15.32], ['jedes', 15.52]], 80, 300, t, { size: 52 });
    epic('„NÄCHSTE JAHR“', W / 2, 430, t, 15.81, { size: 165 });
    ctx.restore();
  } else {
    typeLine([['treibt', 16.52], ['die', 16.79], ['Klinge...', 16.9]], 80, 300, t, { size: 52 });
    epic('tiefer.', W / 2, 500, t, 17.44, { font: 'P', size: 220, color: 'red', burst: true, burstR: 200 });
  }
  vignette(0.55);
}

/* ---------- Szene 5: Raster – Neujahrsvorsätze, nur 19 % ---------- */
const CROWD = (() => { const a = [], r = rng(19); for (let j = 0; j < 11; j++) for (let i = 0; i < 10; i++) a.push({ x: 100 + i * 98, y: 690 + j * 105, i, j, ph: r() * 6, keep: false }); const idx = [...a.keys()].sort(() => r() - 0.5).slice(0, 21); idx.forEach(k => a[k].keep = true); return a; })();
function sceneCrowd(t) {
  darkBg(); stars(t, 0.5);
  for (const c of CROWD) {
    const ap = prog(t, 18.08 + c.i * 0.035 + c.j * 0.008, 18.3 + c.i * 0.035 + c.j * 0.008, 'out'); if (ap <= 0) continue;
    let pose = POSE.stand, col = '#fff', glow = 14, bob = 0;
    if (t >= 18.71) { const cel = prog(t, 18.71 + c.j * 0.01, 18.9 + c.j * 0.01, 'out'); pose = lerpObj(POSE.stand, POSE.jump, cel); bob = -Math.abs(Math.sin((t - 18.71) * 9 + c.ph)) * 14 * cel; }
    if (!c.keep && t >= 21.05) { const d = prog(t, 21.05 + c.i * 0.02, 21.35 + c.i * 0.02, 'out'); pose = lerpObj(pose, POSE.slump, d); bob *= 1 - d; const g = Math.round(lerp(255, 105, d)); col = `rgb(${g},${g},${g})`; glow = 14 * (1 - d); }
    figure(c.x, c.y + bob, pose, { s: 0.21, sy: ap, col, glow, glowCol: 'rgba(255,255,255,0.8)' });
  }
  if (t < 20.05) {
    ctx.save(); ctx.globalAlpha = 1 - prog(t, 19.92, 20.05);
    epic('NEUJAHRS-', W / 2, 330, t, 18.71, { size: 180 });
    epic('vorsätze', W / 2, 500, t, 19.0, { font: 'P', size: 160, color: 'red', burst: true });
    ctx.restore();
  } else {
    typeLine([['nach', 20.10], ['2', 20.29], ['Jahren...', 20.55]], 80, 300, t, { size: 52 });
    epic('nur 19 %', W / 2, 470, t, 21.05, { font: 'P', size: 210, color: 'red', burst: true, burstR: 200 });
    text('NORCROSS & VANGARELLI, 1988 · 19 % HIELTEN IHREN VORSATZ 2 JAHRE', W / 2, 1855, { size: 21, w: 800, color: 'rgba(255,255,255,0.4)', alpha: prog(t, 20.1, 20.3) });
  }
  vignette(0.5);
}

/* ---------- Szene 6: Laufband – Monate fliegen vorbei ---------- */
function sceneTreadmill(t) {
  darkBg(); stars(t, 0.6); groundLine();
  // Bodenstriche laufen nach links (Figur läuft auf der Stelle)
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
  for (let k = 0; k < 14; k++) { const x = ((k * 110 - t * 420) % (W + 110) + W + 110) % (W + 110) - 60; ctx.beginPath(); ctx.moveTo(x, GROUND + 22); ctx.lineTo(x + 50, GROUND + 22); ctx.stroke(); }
  [1160, 1250, 1330, 1420, 1500].forEach((y, i) => { const x = 230 - ((t * 500 + i * 70) % 220); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y); ctx.stroke(); });
  ctx.restore();
  target2D(820, 1210, 185);
  for (let i = 0; i < 3; i++) axe2D(800 + i * 5, 1205 + i * 3, STUCK_ANG[i], 0.68);
  figure(380, GROUND, walkPose((t - 22.55) * 11));
  const mt = (t - 22.6) / 0.228, idx = clamp(Math.floor(mt), 0, 11), fp = idx >= 11 && mt > 12 ? 1 : (mt - Math.floor(mt)) < 0.35 && t > 22.6 ? (mt - Math.floor(mt)) / 0.35 : 1;
  monthCal(820, 760, idx, fp, 0.55);
  if (t >= 25.1) burst(820, 760, t - 25.1, 120);
  if (t < 24.2) {
    ctx.save(); ctx.globalAlpha = 1 - prog(t, 24.08, 24.2);
    typeLine([['es', 22.63], ['fühlt', 22.79], ['sich', 22.98], ['nie', 23.16]], 80, 300, t, { size: 52 });
    epic('FESTGEFAHREN AN.', W / 2, 430, t, 23.31, { size: 160 });
    ctx.restore();
  } else {
    typeLine([['nur', 24.24], ['wie', 24.43], ['ein', 24.58], ['weiteres', 24.71]], 80, 300, t, { size: 52 });
    epic('normales Jahr.', W / 2, 440, t, 25.10, { font: 'P', size: 150, color: 'red', burst: true });
  }
  vignette(0.55);
}

/* ---------- Szene 7: Rückblick – jedes Jahr gleich ---------- */
function yearTarget(year, x, y, t0, t) {
  if (t < t0) return; const a = prog(t, t0, t0 + 0.3, 'out'), sc = lerp(0.2, 1, E.back(a));
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = clamp(a * 2);
  target2D(0, 0, 135, { legs: false }); axe2D(-12, -4, STUCK_ANG[0], 0.5);
  text(year, 0, 190, { size: 58, fam: 'A', ls: 3, glow: 'rgba(255,255,255,0.5)', glowSize: 18 });
  ctx.restore();
}
function sceneLookBack(t) {
  darkBg(); stars(t, 0.6); groundLine();
  figure(930, GROUND, kf(t, [[25.72, walkPose(1)], [25.95, POSE.stand], [26.0, { ...POSE.stand, head: -6 }]]), { f: -1 });
  const p26 = prog(t, 26.6, 26.85, 'io');
  yearTarget('2026', lerp(560, 640, p26), lerp(1150, 1200, p26), 26.25, t);
  yearTarget('2025', 250, 1200, 26.6, t);
  yearTarget('2024', 640, 790, 26.85, t);
  yearTarget('2023', 250, 790, 27.05, t);
  if (t < 26.58) {
    ctx.save(); ctx.globalAlpha = 1 - prog(t, 26.46, 26.58);
    typeLine([['bis', 25.75], ['du', 25.89]], 80, 300, t, { size: 52 });
    epic('ZURÜCKBLICKST...', W / 2, 430, t, 26.0, { size: 160 });
    ctx.restore();
  } else {
    typeLine([['und', 26.61], ['jedes', 26.76], ['Jahr', 26.98], ['sieht...', 27.1]], 80, 300, t, { size: 52 });
    epic('gleich aus.', W / 2, 450, t, 27.25, { font: 'P', size: 170, color: 'red', burst: true, burstR: 180 });
  }
  vignette(0.55);
}

/* ---------- Szene 8: Finale ---------- */
function sceneFinal(t) {
  darkBg(); stars(t, 0.7); groundLine();
  target2D(TX, TY, TR, { cracks: 7 });
  for (let i = 0; i < 6; i++) axe2D(TX - 30 + i * 8, TY - 10 + (i % 3) * 6, STUCK_ANG[i], 0.8);
  const breath = Math.sin(t * 3) * 3;
  const pose = kf(t, [[29.27, HOLD], [29.75, { ...WIND, lean: WIND.lean + breath * 0.3 }, 'io']]);
  const fig = figure(FX, GROUND, pose);
  axeOnFigure(fig, 1);
  if (t < 29.22) {
    ctx.save(); ctx.globalAlpha = 1 - prog(t, 29.1, 29.22);
    typeLine([['sie', 28.30], ['bleibt', 28.42], ['nur...', 28.62]], 80, 300, t, { size: 52 });
    epic('STECKEN,', W / 2, 440, t, 28.73, { size: 200 });
    ctx.restore();
  } else {
    typeLine([['weil', 29.27], ['du', 29.43], ['sie', 29.52], ['immer', 29.63], ['wieder...', 29.81]], 80, 300, t, { size: 52 });
    epic('AN DIESELBE', W / 2, 440, t, 29.99, { size: 160 });
    epic('Stelle wirfst.', W / 2, 600, t, 30.36, { font: 'P', size: 150, color: 'red', burst: true, burstR: 190 });
  }
  vignette(0.55);
}

/* =========================================================
   Zeitleiste + Übergänge
   ========================================================= */
const SCENES = [
  { a: 0, b: 3.95, f: sceneIntro },
  { a: 3.95, b: 7.6, f: sceneBlack },
  { a: 7.6, b: 15.25, f: sceneThrows },
  { a: 15.25, b: 18.05, f: sceneStump },
  { a: 18.05, b: 22.55, f: sceneCrowd },
  { a: 22.55, b: 25.72, f: sceneTreadmill },
  { a: 25.72, b: 28.25, f: sceneLookBack },
  { a: 28.25, b: DUR, f: sceneFinal },
];
// weiche „Blur-Wisch“-Übergänge (Szenenwechsel bei b); sonst harter Schnitt
const TRANS = { 15.25: 0.3, 18.05: 0.3, 22.55: 0.3, 25.72: 0.3, 28.25: 0.3 };
const bufA = document.createElement('canvas'), bufB = document.createElement('canvas');
bufA.width = bufB.width = W; bufA.height = bufB.height = H;
let SHAKE_NOW = null;
function render(t) {
  const sk = shakeAt(t); SHAKE_NOW = (Math.abs(sk[0]) + Math.abs(sk[1]) > 0.3) ? sk : null;
  // aktiven Kontext auf Hauptcanvas setzen
  const main = cv.getContext('2d');
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = 'none'; main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
  let idx = SCENES.findIndex(s => t >= s.a && t < s.b); if (idx < 0) idx = SCENES.length - 1;
  const sc = SCENES[idx];
  // Übergang?
  for (const k in TRANS) {
    const b = +k, d = TRANS[k];
    if (t >= b - d / 2 && t < b + d / 2) {
      const i1 = SCENES.findIndex(s => Math.abs(s.a - b) < 1e-6), out = SCENES[i1 - 1], inn = SCENES[i1];
      const p = E.io((t - (b - d / 2)) / d);
      drawTo(bufA, () => out.f(Math.min(t, out.b - 0.001)));
      drawTo(bufB, () => inn.f(Math.max(t, inn.a)));
      main.fillStyle = '#000'; main.fillRect(0, 0, W, H);
      main.save(); main.globalAlpha = 1 - p; main.filter = `blur(${p * 28}px)`; main.drawImage(bufA, 0, -p * 520); main.restore();
      main.save(); main.globalAlpha = p; main.filter = `blur(${(1 - p) * 28}px)`; main.drawImage(bufB, 0, (1 - p) * 520); main.restore();
      finish(main, t); return;
    }
  }
  drawTo(null, () => sc.f(t));
  finish(main, t);
}
function drawTo(buf, fn) {
  const target = buf ? buf.getContext('2d') : cv.getContext('2d');
  target.setTransform(1, 0, 0, 1, 0, 0);
  if (!buf && SHAKE_NOW) { const [sx, sy] = SHAKE_NOW; target.setTransform(1.025, 0, 0, 1.025, sx - W * 0.0125, sy - H * 0.0125); } target.globalAlpha = 1; target.filter = 'none'; target.shadowBlur = 0; target.globalCompositeOperation = 'source-over';
  const prev = ctx; ctx = target; try { fn(); } finally { ctx = prev; }
}
function finish(main, t) {
  // Abblende am Ende
  const fo = prog(t, 32.2, 33.4, 'io');
  if (fo > 0) { main.save(); main.globalAlpha = fo; main.fillStyle = '#000'; main.fillRect(0, 0, W, H); main.restore(); }
}
