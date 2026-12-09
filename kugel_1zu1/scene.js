// Kugel im Rohr – 1:1-Nachbau, komplett per Keyframes auf Canvas (1080x1920, 30 fps)
// render(t) zeichnet exakt das Bild zum Zeitpunkt t (Sekunden). Kein Zufall ohne Seed → deterministisch.
const W = 1080, H = 1920, DUR = 34.5;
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
const SHAKES = [9.89, 12.41, 14.04, 15.58, 17.67, 19.06, 20.72, 22.54, 24.43, 25.12, 26.02, 27.83, 28.66, 31.1, 31.24];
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
  return { hand: tr(hR), handL: tr(hL), head: tr(headC) };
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
  ctx.fillStyle = '#020409'; ctx.fillRect(0, 0, W, H);
  const R = ROOM;
  // Wände
  const walls = [
    [[R.x0, 0, R.z1], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x0, R.h, R.z1]],
    [[R.x0, 0, R.z0], [R.x0, 0, R.z1], [R.x0, R.h, R.z1], [R.x0, R.h, R.z0]],
    [[R.x1, 0, R.z0], [R.x1, 0, R.z1], [R.x1, R.h, R.z1], [R.x1, R.h, R.z0]],
  ];
  walls.forEach(w => poly3(w, '#03060d'));
  ctx.lineCap = 'butt';
  const wc = 'rgba(70,130,220,0.85)';
  for (let x = R.x0; x <= R.x1 + 1e-6; x += R.g) line3([x, 0, R.z1], [x, R.h, R.z1], 0.014, wc, 0.7, 4);
  for (let y = 0; y <= R.h + 1e-6; y += R.g) { line3([R.x0, y, R.z1], [R.x1, y, R.z1], 0.014, wc, 0.7, 8); line3([R.x0, y, R.z0], [R.x0, y, R.z1], 0.014, wc, 0.7, 10); line3([R.x1, y, R.z0], [R.x1, y, R.z1], 0.014, wc, 0.7, 10); }
  for (let z = R.z0; z <= R.z1 + 1e-6; z += R.g) { line3([R.x0, 0, z], [R.x0, R.h, z], 0.014, wc, 0.7, 4); line3([R.x1, 0, z], [R.x1, R.h, z], 0.014, wc, 0.7, 4); }
  // Boden mit Lichtfleck
  const lp = proj(light) || [W / 2, H * 0.7];
  const g = ctx.createRadialGradient(lp[0], lp[1], 20, lp[0], lp[1], H * 0.75);
  g.addColorStop(0, `rgb(${170 * bright},${215 * bright},${250})`); g.addColorStop(0.35, '#5596d6'); g.addColorStop(0.75, '#2a62a8'); g.addColorStop(1, '#173f78');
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
  const P = (f, y, s) => V.add(base, V.add(V.mul(fw, f), V.add([0, y, 0], V.mul(sd, s))));
  const arm = pose.arm || 0, ht = pose.headTurn || 0;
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
  // rechter Arm: hängend → ausgestreckt
  const el = [lerp(-0.02, 0.27, arm), lerp(1.12, 1.24, arm), lerp(0.24, 0.2, arm)], ha = [lerp(0.03, 0.55, arm), lerp(0.88, 1.08, arm), lerp(0.23, 0.12, arm)];
  caps.push([P(0, 1.39, 0.21), P(...el), 0.056, SHIRT, SHIRT_L], [P(...el), P(...ha), 0.047, SHIRT, SHIRT_L], [P(...ha), P(ha[0] + 0.07, ha[1] - 0.02 * (1 - arm), ha[2]), 0.045, SKIN, SKIN_L]);
  if (arm > 0.5) caps.push([P(ha[0] + 0.05, ha[1] + 0.03, ha[2]), P(ha[0] + 0.24, ha[1] + 0.05, ha[2]), 0.032, '#1a1a1c', '#555']); // Pistole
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
  items.push({ z: 1e9, draw: () => { const b = proj([base[0], 0.003, base[2]]); if (!b) return; ctx.fillStyle = 'rgba(10,30,60,0.35)'; ctx.beginPath(); ctx.ellipse(b[0], b[1], 0.32 * CAM.F / b[2], 0.12 * CAM.F / b[2], 0, 0, Math.PI * 2); ctx.fill(); } });
}
function drawItems(items) { items.sort((a, b) => b.z - a.z); for (const it of items) it.draw(); }
const MAN = { base: [-1.25, 0, 4.25], yaw: 0 };

const INTRO_WORDS = [['Wenn', 0], ['du', .19], ['eine', .34], ['Kugel', .58], ['in', .94], ['ein', 1.04], ['rundes', 1.16], ['Rohr', 1.46], ['feuerst', 1.67], ['kommt', 1.96], ['sie', 2.12], ['zurück', 2.24, 1], ['Aber', 2.98], ['nicht', 3.2], ['die', 3.37], ['Kugel', 3.47], ['tut', 3.74], ['dir', 3.89], ['weh', 4.0, 1]];
function introCaption(t) {
  let cur = null;
  for (let i = 0; i < INTRO_WORDS.length; i++) { const w = INTRO_WORDS[i], nx = INTRO_WORDS[i + 1]; if (t >= w[1] && t < (nx ? nx[1] : 4.45)) cur = w; }
  if (!cur) return;
  const cyy = (t >= 2.24 && t < 3.35) ? 1560 : 1240; // Draufsicht: unter den Ring
  if (cur[2]) epic(cur[0] + '.', W / 2, cyy, t, cur[1], { font: 'P', size: 170, color: 'red', from: 1.8, stagger: 0.02, ca: 22 });
  else epic(cur[0].toUpperCase(), W / 2, cyy, t, cur[1], { size: 135, from: 1.35, stagger: 0.008, shine: false, flare: false, ca: 8, depth: 5 });
}
function sceneIntro(t) {
  const items = [];
  if (t < 0.55) { // A: Totale – Mann am Rohr-Ring
    const z = kf(t, [[0, -2.4], [0.55, -1.9, 'lin']]);
    setCam([-1.0, 2.3, z - 0.3], [0.85, 0.6, 4.6], 60);
    room3([0.4, 0, 3.4]);
    tubeItems(items); manItems(items, MAN.base, 0.12, { arm: 1 });
    drawItems(items);
  } else if (t < 1.4) { // B: Makro – Lauf im Rohrende
    macroShot(t - 0.55);
  } else if (t < 1.95) { // C: Nah – Glühen rast am Mann vorbei durchs Rohr
    const lt = t - 1.4;
    setCam([kf(lt, [[0, 0.35], [0.55, 0.5, 'lin']]), 1.45, 1.85], [-1.15, 1.05, 4.3], 52);
    room3([-0.6, 0, 4.0]);
    tubeItems(items); manItems(items, MAN.base, -0.1, { arm: 1 });
    glow3(items, Math.PI + 0.2 + lt * 2.4, Math.min(1.2, 0.2 + lt * 2.4), 1, t);
    drawItems(items);
  } else if (t < 2.24) { // D: Blick ins Rohr
    tunnelShot(t - 1.95);
  } else if (t < 3.35) { // E: Draufsicht – Kugel läuft im Kreis
    const lt = t - 2.24;
    setCam([1.0, kf(lt, [[0, 10.4], [1.1, 9.8, 'lin']]), 4.45], [1.0, 0, 4.45], 60, [0, 0, 1]);
    room3([1.4, 0, 4.5], 1.0);
    tubeItems(items); manItems(items, MAN.base, 0.0, { arm: 1 });
    // Kugel fährt eine komplette Runde: vom Eintrittsende (an der Pistole) bis zum Austrittsende
    const a0 = Math.PI + TUBE.gap, a1 = 3 * Math.PI - TUBE.gap, run = prog(lt, 0.0, 0.95, 'lin');
    const th = lerp(a0, a1, run);
    if (lt < 0.97) glow3(items, th, Math.min(2.4, th - a0 + 0.001), 1, t);
    else glow3(items, a1, 2.4 * (1 - prog(lt, 0.97, 1.11)), 1 - prog(lt, 0.97, 1.11), t);
    flash3(items, tubeP(a0), lt, 1.2);
    flash3(items, tubeP(a1), lt - 0.95, 1.5);
    drawItems(items);
  } else { // F: hinter dem Mann – Kugel kommt zurück
    const lt = t - 3.35;
    setCam([kf(lt, [[0, -4.6], [1.1, -4.3, 'lin']]), 1.65, kf(lt, [[0, 3.3], [1.1, 3.45, 'lin']])], [0.2, 0.95, 5.0], 52);
    room3([-0.8, 0, 5.2]);
    tubeItems(items); manItems(items, MAN.base, 0.15, { arm: kf(lt, [[0, 1], [0.45, 1], [0.8, 0.15]]), headTurn: kf(lt, [[0.3, 0], [0.7, -1]]) });
    const th = 3 * Math.PI - TUBE.gap;
    if (lt < 0.3) glow3(items, th - 0.5 + lt * 1.67, 0.9, 1, t);
    flash3(items, tubeP(th), lt - 0.28, 0.55);
    // austretende Kugel
    const bp = prog(lt, 0.3, 0.75, 'in');
    if (lt > 0.3 && lt < 0.95) {
      const p0 = tubeP(th), p1 = [p0[0] - 0.15, 1.02, p0[2] - 2.4];
      const head = V.add(p0, V.mul(V.sub(p1, p0), bp)), tail = V.add(p0, V.mul(V.sub(p1, p0), Math.max(0, bp - 0.35)));
      items.push({ z: 0, draw: () => {
        const a = proj(head), b = proj(tail); if (!a || !b) return; const fade = 1 - prog(lt, 0.78, 0.95);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(255,150,70,${0.5 * fade})`; ctx.lineWidth = 0.09 * CAM.F / a[2] * 3; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.stroke();
        ctx.strokeStyle = `rgba(255,235,210,${fade})`; ctx.lineWidth = 0.03 * CAM.F / a[2] * 3; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.stroke(); ctx.restore();
        orb2D(a[0], a[1], clamp(0.07 * CAM.F / a[2], 10, 40), fade, 3, lt);
      } });
    }
    drawItems(items);
  }
  vignette(0.45);
  introCaption(t);
}
function macroShot(lt) {
  ctx.save();
  const sc = kf(lt, [[0, 1], [0.85, 1.1, 'lin']]);
  ctx.translate(W / 2, H / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2);
  // unscharfer Raum
  ctx.fillStyle = '#03060d'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.filter = 'blur(6px)'; ctx.strokeStyle = 'rgba(70,130,220,0.9)'; ctx.lineWidth = 6;
  for (let x = -40; x < W + 80; x += 118) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 760); ctx.stroke(); }
  for (let y = 40; y < 760; y += 118) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  const fg = ctx.createLinearGradient(0, 760, 0, H); fg.addColorStop(0, '#2c64a8'); fg.addColorStop(0.5, '#5d9be0'); fg.addColorStop(1, '#3a76c0');
  ctx.fillStyle = fg; ctx.fillRect(0, 760, W, H - 760);
  ctx.strokeStyle = 'rgba(240,248,255,0.8)'; ctx.lineWidth = 7;
  for (let i = -8; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, 760); ctx.lineTo(W / 2 + i * 260, H); ctx.stroke(); }
  for (let k = 0; k < 9; k++) { const y = 760 + Math.pow(k / 8, 1.8) * (H - 760); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // ferner Rohrabschnitt
  ctx.strokeStyle = '#8b939b'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, 360); ctx.quadraticCurveTo(W / 2, 330, W, 365); ctx.stroke();
  ctx.restore();
  // Stütze
  ctx.fillStyle = '#121418'; ctx.fillRect(705, 1000, 16, 520); ctx.fillStyle = 'rgba(5,8,12,0.9)'; ctx.beginPath(); ctx.ellipse(713, 1520, 42, 14, 0, 0, Math.PI * 2); ctx.fill();
  // großes Rohr
  const ty = 900, th = 230;
  const g = ctx.createLinearGradient(0, ty - th / 2, 0, ty + th / 2);
  g.addColorStop(0, '#2b3036'); g.addColorStop(0.18, '#9aa2a9'); g.addColorStop(0.32, '#eef2f4'); g.addColorStop(0.5, '#8a9299'); g.addColorStop(0.8, '#3c4249'); g.addColorStop(1, '#1d2125');
  ctx.fillStyle = g; ctx.fillRect(470, ty - th / 2, W - 470 + 60, th);
  // Rohröffnung
  ctx.fillStyle = '#0d0e10'; ctx.beginPath(); ctx.ellipse(470, ty, 62, th / 2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9cfd4'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(470, ty, 62, th / 2 - 4, 0, 0, Math.PI * 2); ctx.stroke();
  // Pistolenlauf steckt drin
  const bg = ctx.createLinearGradient(0, ty - 55, 0, ty + 55); bg.addColorStop(0, '#5a4a3c'); bg.addColorStop(0.35, '#a08a72'); bg.addColorStop(1, '#2a221c');
  ctx.fillStyle = bg; ctx.fillRect(-20, ty - 50, 520, 100);
  ctx.fillStyle = '#1a1612'; ctx.fillRect(-20, ty + 50, 340, 160);
  // Mündungsfeuer + Glühen im Rohr
  const fl = Math.max(0, 1 - Math.abs(lt - 0.42) / 0.12), heat = prog(lt, 0.38, 0.6) * (1 - prog(lt, 0.7, 0.85));
  if (heat > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hx = lerp(470, W + 200, prog(lt, 0.42, 0.8, 'in'));
    const hg = ctx.createLinearGradient(470, 0, hx + 60, 0); hg.addColorStop(0, `rgba(255,120,60,${0.25 * heat})`); hg.addColorStop(Math.max(0.01, (hx - 470) / (hx + 60 - 470) - 0.02), `rgba(255,220,170,${heat})`); hg.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = hg; ctx.fillRect(470, ty - th / 2, hx + 60 - 470, th); ctx.restore();
    if (lt > 0.42 && lt < 0.82) orb2D(hx, ty, 26, heat, 4, lt);
  }
  if (fl > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(500, ty, 5, 500, ty, 260); rg.addColorStop(0, `rgba(255,240,200,${fl})`); rg.addColorStop(0.4, `rgba(255,160,70,${0.7 * fl})`); rg.addColorStop(1, 'rgba(255,100,30,0)'); ctx.fillStyle = rg; ctx.fillRect(200, ty - 300, 600, 600); ctx.restore(); }
  ctx.restore();
}
function tunnelShot(lt) {
  const sc = kf(lt, [[0, 1], [0.3, 1.25, 'lin']]), rot = lt * 1.6;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const cx = 470, cy = 880;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(rot);
  const g = ctx.createRadialGradient(0, 0, 60, 0, 0, 1300);
  g.addColorStop(0, '#000'); g.addColorStop(0.09, '#050505'); g.addColorStop(0.12, '#d8dde0'); g.addColorStop(0.18, '#3a3d40');
  g.addColorStop(0.3, '#c2c6c9'); g.addColorStop(0.42, '#55524d'); g.addColorStop(0.6, '#a08a6a'); g.addColorStop(0.8, '#3b3326'); g.addColorStop(1, '#0d0b08');
  ctx.fillStyle = g; ctx.fillRect(-1400, -1400, 2800, 2800);
  // Wirbel-Streifen
  ctx.globalAlpha = 0.18; ctx.strokeStyle = '#fff';
  for (let i = 0; i < 18; i++) { ctx.lineWidth = 10 + (i % 3) * 8; ctx.beginPath(); ctx.arc(0, 0, 150 + i * 60, i * 0.7, i * 0.7 + 1.2); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.filter = 'blur(10px)'; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(cx, cy, 120 * sc, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  // Kugel mit Funken
  const bx = 760 - lt * 120, by = 880;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bgw = ctx.createRadialGradient(bx, by, 4, bx, by, 160); bgw.addColorStop(0, 'rgba(255,240,210,1)'); bgw.addColorStop(0.25, 'rgba(255,170,90,0.7)'); bgw.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = bgw; ctx.fillRect(bx - 200, by - 200, 400, 400);
  const r = rng(7); ctx.strokeStyle = 'rgba(255,200,140,0.9)'; ctx.lineWidth = 3;
  for (let i = 0; i < 16; i++) { const a = r() * 6.28, d = 30 + ((lt * 400 + r() * 200) % 160); ctx.beginPath(); ctx.moveTo(bx + Math.cos(a) * d, by + Math.sin(a) * d); ctx.lineTo(bx + Math.cos(a) * (d + 14), by + Math.sin(a) * (d + 14)); ctx.stroke(); }
  ctx.restore();
  vignette(0.6);
}

/* =========================================================
   SZENE 2 – Schwarzer Schreibmaschinen-Text
   ========================================================= */
const S2_WORDS = [['Was', 4.53], ['wirklich', 4.77], ['wehtut,', 5.06], ['ist', 5.43], ['genau', 5.55], ['zu', 5.8], ['wissen,', 5.9], ['was', 6.14], ['zu', 6.29], ['tun', 6.41], ['ist,', 6.61], ['und', 6.92], ['trotzdem', 7.06], ['das', 7.36], ['Gegenteil', 7.48, 1], ['zu', 7.84], ['tun.', 7.94]];
function sceneBlack(t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const size = 98, lh = 126, x0 = 110, maxW = 880;
  const shift = kf(t, [[8.2, 0], [8.5, -60, 'out']]);
  ctx.font = font(size, 800);
  let x = x0, y = 540 + shift;
  for (const [w, t0, red] of S2_WORDS) {
    ctx.font = red ? fontSpec('P', size * 1.18) : font(size, 800);
    const ww = ctx.measureText(w).width; ctx.font = font(size, 800); const sp = ctx.measureText(' ').width;
    if (x + ww > x0 + maxW) { x = x0; y += lh; }
    if (t >= t0 && red) epic(w, x, y, t, t0, { font: 'P', size: size * 1.18, color: 'red', align: 'left', from: 2.2, stagger: 0.025, flare: false });
    else if (t >= t0) text(w, x, y, { size, w: 800, align: 'left' });
    x += ww + sp;
  }
}

/* =========================================================
   SZENE 3–5 – Spotlight-Welt (Lernen/Scrollen, Gehen/Bleiben, Anfangen/Montag)
   ========================================================= */
function sceneWorld(t) {
  darkBg(); stars(t, 0.8);
  const camX = kf(t, [[10.6, 0], [11.15, 1080, 'io'], [12.95, 1080], [13.5, 2160, 'io']]);
  spotlight(520, 1);
  groundLine();
  ctx.save(); ctx.translate(-camX, 0);
  // Requisiten
  const scroll = t >= 9.89;
  table(720, scroll ? 0 : prog(t, 9.47, 9.6), t >= 9.47 && !scroll ? t - 9.47 : -1, scroll ? 1 : 0);
  couch(1080 + 330);
  const open = kf(t, [[11.05, 0], [11.35, 1, 'out'], [12.5, 1], [12.75, 0, 'in']]);
  door(1080 + 700, open, open);
  finishLine(2160 + 600, prog(t, 13.3, 13.6));
  ctx.restore();
  // Figur (Welt-X)
  let fx, pose, sy = 1;
  if (t < 8.78) { // fällt herein
    const p = prog(t, 8.5, 8.78, 'in');
    fx = 375; pose = POSE.jump;
    figure(fx - camX, lerp(-150, GROUND, p), pose);
  } else {
    if (t < 9.05) pose = kf(t, [[8.78, POSE.land], [9.05, POSE.stand, 'out']]);
    else if (t < 10.6) pose = kf(t, [[9.89, POSE.stand], [10.05, POSE.phone, 'out']]);
    if (t < 10.6) fx = 375;
    else if (t < 11.25) { fx = kf(t, [[10.6, 375], [11.25, 1080 + 330, 'io']]); pose = walkPose((t - 10.6) * 13); }
    else if (t < 12.95) { fx = 1080 + 330; pose = kf(t, [[11.25, walkPose(0)], [11.4, POSE.stand], [12.41, POSE.stand], [12.7, POSE.sit, 'out']]); }
    else if (t < 13.65) { fx = kf(t, [[12.95, 1080 + 330], [13.65, 2160 + 375, 'io']]); pose = t < 13.1 ? kf(t, [[12.95, POSE.sit], [13.1, walkPose(0)]]) : walkPose((t - 12.95) * 13); }
    else { fx = 2160 + 375; pose = kf(t, [[13.65, walkPose(0)], [13.85, POSE.stand], [15.48, POSE.stand], [15.75, POSE.slump, 'out']]); }
    const h = figure(fx - camX, GROUND, pose);
    if (t >= 9.89 && t < 10.62) { // rotes Handy
      const a = prog(t, 9.89, 10.0);
      ctx.save(); ctx.globalAlpha = a;
      const rg = ctx.createRadialGradient(h.hand[0], h.hand[1], 5, h.hand[0], h.hand[1], 170); rg.addColorStop(0, 'rgba(255,40,70,0.55)'); rg.addColorStop(1, 'rgba(255,40,70,0)');
      ctx.fillStyle = rg; ctx.fillRect(h.hand[0] - 200, h.hand[1] - 200, 400, 400);
      ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 30; ctx.beginPath(); ctx.roundRect(h.hand[0] - 6, h.hand[1] - 46, 30, 52, 6); ctx.fill();
      ctx.restore();
    }
  }
  if (t >= 8.78 && t < 9.5) { // Landung: Kreis + Funken
    const lt = t - 8.78, p = E.out(clamp(lt / 0.6));
    ctx.save(); ctx.globalAlpha = 1 - p; ctx.strokeStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 16; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(375, GROUND - 10, 40 + 130 * p, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    sparkles(375 - 60, GROUND + 60, lt * 1.3); sparkles(375 + 40, GROUND - 120, lt * 1.3 - 0.1);
  }
  // Schlagworte
  const fadeA = 1 - prog(t, 10.6, 10.75), fadeB = 1 - prog(t, 12.95, 13.1);
  if (t < 10.75) {
    ctx.save(); ctx.globalAlpha = fadeA;
    epic('LERNEN.', W / 2, 330, t, 9.47, { size: 190, strike: prog(t, 9.89, 9.98), dim: t >= 9.98 });
    epic('Scrollen.', W / 2, 520, t, 9.89, { font: 'P', size: 190, color: 'red', burst: true, burstR: 170 });
    ctx.restore();
  }
  if (t >= 11.5 && t < 13.1) {
    ctx.save(); ctx.globalAlpha = fadeB;
    epic('GEHEN.', W / 2, 330, t, 11.78, { size: 190, strike: prog(t, 12.41, 12.5), dim: t >= 12.5 });
    epic('Bleiben.', W / 2, 520, t, 12.41, { font: 'P', size: 190, color: 'red', burst: true, burstR: 170 });
    ctx.restore();
  }
  if (t >= 13.9) {
    const sz = fitSize('ANFANGEN.', 108, 900, 960);
    epic('ANFANGEN.', W / 2, 340, t, 14.04, { size: 200 });
    typeLine([['du', 14.87], ['wartest...', 15.01]], 300, 470, t, { size: 46, w: 800 });
    if (t >= 14.87) {
      const a = prog(t, 14.87, 15.05, 'out');
      calendar(800, 1080, prog(t, 15.48, 15.68, 'io'), a, lerp(0.6, 1, E.back(a)));
      if (t >= 15.58) burst(800, 1080, t - 15.58, 160);
    }
  }
  vignette(0.6);
}

/* =========================================================
   SZENE 6 – Ring: jedes „Später“ ist ein weiterer Schuss
   ========================================================= */
function sceneLater(t) {
  redBg(1); stars(t, 0.5);
  groundLine(GROUND, 0, W, 0.8);
  ring();
  // Kugeln im Rohr (Start am linken Rohrende, im Uhrzeigersinn)
  const shots = [16.9, 17.75, 18.35];
  const segs = [];
  shots.forEach(s0 => { if (t > s0 + 0.45) segs.push({ deg: RING.g1 + (t - s0 - 0.45) * 230, len: 14 }); });
  segments(segs, t);
  const pose = kf(t, [[16.1, POSE.stand], [16.4, POSE.point, 'out']]);
  const h = figure(205, GROUND, pose, { s: 1 });
  shots.forEach(s0 => laterBullet(t, s0, h.hand));
  // Text
  typeLine([['JEDES', 16.46], ['„SPÄTER“', 16.9, RED], ['IST', 17.5]], 80, 325, t, { size: 52, w: 900 });
  epic('EIN WEITERER', W / 2, 450, t, 17.67, { size: 150 });
  epic('Schuss.', W / 2, 610, t, 17.95, { font: 'P', size: 150, color: 'red', burst: true });
  vignette(0.55);
}

/* =========================================================
   SZENE 7–8 – Raster aus Menschen
   ========================================================= */
const GRID = (() => { const a = []; const cols = [165, 352, 540, 728, 915], rows = [840, 1080, 1320, 1565]; rows.forEach((y, r) => cols.forEach((x, c) => a.push({ x, y, i: r * 5 + c }))); return a; })();
const NEVER = new Set([1, 3, 4, 7, 10, 12, 13, 15, 16, 18]); // knapp die Hälfte
const WAVERS = new Set([0, 3, 6, 8, 13, 15, 18]);
function sceneGrid(t) {
  darkBg(); stars(t, 0.6);
  for (const g of GRID) {
    const ap = prog(t, 18.98 + g.i * 0.03, 19.2 + g.i * 0.03, 'out');
    if (ap <= 0) continue;
    // kurzer Boden pro Figur
    ctx.save(); ctx.globalAlpha = 0.6 * ap; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g.x - 55, g.y); ctx.lineTo(g.x + 55, g.y); ctx.stroke(); ctx.restore();
    let pose = POSE.stand, col = '#fff', glow = 18;
    if (WAVERS.has(g.i)) pose = kf(t, [[21.85, POSE.stand], [22.0, POSE.wave, 'out'], [22.35, POSE.wave], [22.5, POSE.stand]]);
    if (NEVER.has(g.i) && t >= 22.54) {
      const d = prog(t, 22.54 + (g.i % 5) * 0.03, 22.85 + (g.i % 5) * 0.03, 'out');
      pose = lerpObj(POSE.stand, POSE.slump, d);
      const c = Math.round(lerp(255, 120, d)); col = `rgb(${c},${c},${c})`; glow = 18 * (1 - d);
    }
    figure(g.x, g.y, pose, { s: 0.5, sy: ap, col, glow, glowCol: 'rgba(255,255,255,0.8)' });
  }
  if (t < 20.68) {
    const sz = fitSize('PSYCHOLOGEN', 104, 900, 980);
    epic('PSYCHOLOGEN', W / 2, 320, t, 19.06, { size: 190, stagger: 0.025 });
    epic('haben das gemessen.', W / 2, 500, t, 19.63, { font: 'P', size: 96, color: 'red', stagger: 0.015, burst: true });
  } else {
    const sz = fitSize('FAST DIE HÄLFTE', 104, 900, 1000);
    epic('FAST DIE HÄLFTE', W / 2, 320, t, 20.72, { size: 180, color: 'red', stagger: 0.025, burst: true });
    typeLine([['die', 21.82], ['handeln', 21.92], ['wollten...', 22.18]], 300, 455, t, { size: 46, w: 800 });
    epic('tat es nie.', W / 2, 570, t, 22.54, { font: 'P', size: 120, stagger: 0.02 });
    text('SHEERAN, 2002 · 47 % DER PERSONEN MIT ABSICHT HANDELTEN NICHT', W / 2, 1815, { size: 22, w: 800, color: 'rgba(255,255,255,0.4)', alpha: prog(t, 20.68, 20.9) });
  }
  vignette(0.55);
}

/* =========================================================
   SZENE 9–12 – Jahre kreisen, dann kommen alle zurück
   ========================================================= */
function sceneYears(t) {
  const greyK = prog(t, 27.45, 27.75);
  const ringA = 1 - prog(t, 28.0, 28.25);
  redBg(1 - prog(t, 27.3, 28.0) * 0.85); stars(t, 0.5);
  groundLine(GROUND, 0, W, 0.8);
  if (ringA > 0) ring({ alpha: ringA, grey: greyK });
  // Segmente: Anzahl wächst mit den Jahren
  const nSeg = t < 25.9 ? 3 : Math.min(12, 3 + Math.floor((t - 25.9) * 13));
  const segs = [];
  const gather = prog(t, 27.0, 27.45, 'io');
  for (let i = 0; i < nSeg; i++) {
    let deg = i * 137.5 + 40 + t * 210;
    const target = RING.g1 + 8 + i * 4; // sammeln am linken Rohrende
    const dn = ((deg - target) % 360 + 360) % 360;
    deg = lerp(deg, deg - dn + (gather > 0 ? 360 : 0), gather) ;
    if (gather >= 1) deg = target + 360;
    segs.push({ deg, len: 13, a: (t < 25.9 || i < 3) ? 1 : prog(t, 25.9 + (i - 3) / 13, 25.9 + (i - 3) / 13 + 0.15) });
  }
  if (t < 27.55) segments(segs, t);
  // Jahr in der Mitte
  if (t < 26.75) {
    const yr = t < 25.95 ? 2026 : Math.min(2030, 2026 + Math.floor((t - 25.95) / 0.16));
    const bump = t >= 25.95 ? 1 + 0.08 * Math.max(0, 1 - ((t - 25.95) % 0.16) / 0.1) : 1;
    text(String(yr), RING.x, RING.y + 4, { size: 170, fam: 'A', ls: 4, glow: 'rgba(255,255,255,0.5)', glowSize: 30, scale: bump, alpha: 1 - prog(t, 26.6, 26.75) });
  }
  // zurückfliegende Kugeln: Streifen steigen nach oben, Burst bei „Hätte“
  if (t >= 27.5 && t < 28.85) {
    const r = rng(99);
    for (let i = 0; i < 7; i++) {
      const lt = t - 27.5 - i * 0.04; if (lt < 0) continue;
      const p = E.out(clamp(lt / 1.1));
      const sx = 330 + r() * 30, sy = 1050 + r() * 60;
      const ex = 330 + (r() - 0.3) * 260, ey = 620 - r() * 220;
      const conv = prog(t, 28.5, 28.75, 'in');
      const hx = lerp(lerp(sx, ex, p), 540, conv), hy = lerp(lerp(sy, ey, p), 760, conv);
      const tx = lerp(hx, sx, 0.18), ty = lerp(hy, sy, 0.18);
      ctx.save(); ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.lineCap = 'round'; ctx.lineWidth = 8; ctx.globalAlpha = 1 - prog(t, 28.66, 28.8);
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  // Figur
  const pose = kf(t, [[27.5, POSE.stand], [27.8, { ...POSE.stand, head: -14, lean: -3 }, 'out'], [29.3, { ...POSE.stand, head: -14, lean: -3 }], [29.6, POSE.stand]]);
  figure(205, GROUND, pose);
  // Texte
  if (t < 25.08) {
    typeLine([['DIE', 23.45], ['SCHÜSSE', 23.6], ['TREFFEN', 23.84], ['DICH', 24.08], ['NICHT', 24.24]], 70, 325, t, { size: 46, w: 900 });
    epic('Heute.', W / 2, 500, t, 24.43, { font: 'P', size: 190, color: 'red', burst: true, burstR: 170 });
  } else if (t < 26.68) {
    epic('SIE KREISEN.', W / 2, 320, t, 25.12, { size: 170 });
    typeLine([['leise...', 25.69]], 90, 440, t, { size: 44, w: 800 });
    epic('jahrelang.', W / 2, 580, t, 26.02, { font: 'P', size: 150, color: 'red', burst: true });
  } else if (t < 28.1) {
    typeLine([['DANN', 26.82], ['KOMMEN', 26.98], ['SIE', 27.17], ['ALLE', 27.28, RED]], 80, 325, t, { size: 52, w: 900 });
    epic('ZURÜCK.', W / 2, 500, t, 27.83, { size: 210, from: 1.7, dy: 30 });
  } else {
    typeLine([['als...', 28.12]], 80, 440, t, { size: 46, w: 800 });
    if (t >= 28.66) {
      epic('„Hätte ich', W / 2, 700, t, 28.66, { font: 'P', size: 170, color: 'red', from: 3 });
      epic('doch nur.“', W / 2, 880, t, 28.76, { font: 'P', size: 170, color: 'red', from: 3 });
      burst(540, 790, t - 28.66, 260); burst(380, 700, t - 28.72, 140); burst(720, 860, t - 28.8, 150);
    }
  }
  vignette(0.55);
}

/* =========================================================
   SZENE 13 – Es kommt nur zurück, weil du es abgefeuert hast
   ========================================================= */
function sceneFinal(t) {
  darkBg(); stars(t, 0.8); spotlight(470, 1); groundLine();
  const pose = kf(t, [[30.2, POSE.stand], [30.55, POSE.raise, 'out']]);
  const h = figure(400, GROUND, pose);
  const hand = h.hand;
  // Handglühen
  const hg = prog(t, 30.74, 30.95) * (1 + 0.25 * Math.max(0, 1 - Math.abs(t - 31.25) / 0.2));
  if (hg > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(hand[0] + 14, hand[1], 4, hand[0] + 14, hand[1], 90 * hg + 10);
    rg.addColorStop(0, 'rgba(255,90,110,1)'); rg.addColorStop(0.35, 'rgba(255,40,70,0.7)'); rg.addColorStop(1, 'rgba(255,40,70,0)');
    ctx.fillStyle = rg; ctx.fillRect(hand[0] - 150, hand[1] - 150, 330, 300); ctx.restore();
  }
  // Kugel kommt zurück in die Hand
  if (t >= 31.08 && t < 31.6) {
    const p = prog(t, 31.08, 31.24, 'in');
    const sx = -60, sy = hand[1] - 20;
    const hx = lerp(sx, hand[0] + 10, p), hy = lerp(sy, hand[1], p);
    ctx.save(); ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 24; ctx.lineCap = 'round'; ctx.lineWidth = 7; ctx.globalAlpha = 1 - prog(t, 31.3, 31.5);
    ctx.beginPath(); ctx.moveTo(lerp(sx, hx, 0.4), lerp(sy, hy, 0.4)); ctx.lineTo(hx, hy); ctx.stroke(); ctx.restore();
    if (t > 31.24) {
      const q = prog(t, 31.24, 31.5, 'out');
      ctx.save(); ctx.strokeStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.lineWidth = 5; ctx.globalAlpha = 1 - q;
      ctx.beginPath(); ctx.moveTo(hand[0] + 40 + q * 300, hand[1] - 10 - q * 60); ctx.lineTo(hand[0] + 140 + q * 600, hand[1] - 30 - q * 120); ctx.stroke(); ctx.restore();
    }
  }
  if (t >= 31.24) burst(hand[0] + 14, hand[1], t - 31.24, 150);
  if (t >= 31.4) burst(hand[0] + 14, hand[1], t - 31.4, 110);
  typeLine([['ES', 30.02], ['KOMMT', 30.18], ['NUR', 30.33], ['ZURÜCK...', 30.45]], 80, 325, t, { size: 50, w: 900 });
  epic('WEIL DU ES', W / 2, 460, t, 30.74, { size: 170 });
  epic('abgefeuert hast.', W / 2, 640, t, 31.1, { font: 'P', size: 150, color: 'red', stagger: 0.02, burst: true, burstR: 180 });
  vignette(0.6);
}

/* =========================================================
   Zeitleiste + Übergänge
   ========================================================= */
const SCENES = [
  { a: 0, b: 4.45, f: sceneIntro },
  { a: 4.45, b: 8.5, f: sceneBlack },
  { a: 8.5, b: 16.05, f: sceneWorld },
  { a: 16.05, b: 18.95, f: sceneLater },
  { a: 18.95, b: 23.35, f: sceneGrid },
  { a: 23.35, b: 29.85, f: sceneYears },
  { a: 29.85, b: DUR, f: sceneFinal },
];
// weiche „Blur-Wisch“-Übergänge (Szenenwechsel bei b); sonst harter Schnitt
const TRANS = { 16.05: 0.32, 18.95: 0.26, 23.35: 0.32, 29.85: 0.3 };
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
  const fo = prog(t, 33.2, 34.4, 'io');
  if (fo > 0) { main.save(); main.globalAlpha = fo; main.fillStyle = '#000'; main.fillRect(0, 0, W, H); main.restore(); }
}
