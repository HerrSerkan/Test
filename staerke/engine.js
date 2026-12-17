// Axt in der Zielscheibe – 1:1-Nachbau, komplett per Keyframes auf Canvas (1080x1920, 30 fps)
// render(t) zeichnet exakt das Bild zum Zeitpunkt t (Sekunden). Kein Zufall ohne Seed → deterministisch.
const W = 1920, H = 1080, DUR = 64.6;
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');
const RED = '#ff2d4b', RED_GLOW = 'rgba(255,40,70,0.9)';
const GROUND = 1600;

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
// TikTok: im Querformat wird das Bild auf dem Handy stark verkleinert – kleine Schrift wird angehoben
const tsz = s => s < 50 ? s + (50 - s) * 0.5 : s * 1.08;
function text(str, x, y, o = {}) {
  const size = tsz(o.size || 80), w = o.w || 800;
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
function textW(str, size, w = 800, fam, ls) { size = tsz(size); ctx.save(); ctx.font = fam ? fontSpec(fam, size) : font(size, w); if (ls) ctx.letterSpacing = ls + 'px'; const m = ctx.measureText(str).width; ctx.restore(); return m; }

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
const SHAKES = [];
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
  if (o.tie) { const d = [neck[0] - hip[0], neck[1] - hip[1]], q = u => [hip[0] + d[0] * u, hip[1] + d[1] * u], n = Math.hypot(d[0], d[1]), px = -d[1] / n, py = d[0] / n;
    const a1 = q(0.93), a2 = q(0.82), a3 = q(0.38), a4 = q(0.3); ctx.save(); ctx.shadowBlur = 6; ctx.shadowColor = 'rgba(255,0,40,0.6)'; ctx.fillStyle = o.tie;
    ctx.beginPath(); ctx.moveTo(a1[0] - px * 5, a1[1] - py * 5); ctx.lineTo(a1[0] + px * 5, a1[1] + py * 5); ctx.lineTo(a2[0] + px * 4, a2[1] + py * 4); ctx.lineTo(a3[0] + px * 9, a3[1] + py * 9); ctx.lineTo(a4[0], a4[1]); ctx.lineTo(a3[0] - px * 9, a3[1] - py * 9); ctx.lineTo(a2[0] - px * 4, a2[1] - py * 4); ctx.closePath(); ctx.fill(); ctx.restore(); }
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
