// Konsequenz-Kreislauf – gemeinsame Szenen-Engine
// Deterministisch: render(t) zeichnet exakt den Frame zur Zeit t (Zufall nur mit Seed).
// Erwartet window.THEMA (thema.js) und window.WORDS (words.js: [[wort, start, ende], ...]).
(function () {
'use strict';
const W = 1080, H = 1920;
const TH = window.THEMA, WD = window.WORDS;
const RED = '#ff2d4b';
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ---------------------------------------------------------------- Helfer
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, f) => a + (b - a) * f;
const EASE = {
  lin: x => x,
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x * x,
  io: x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  back: x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
function lerpV(a, b, f) {
  if (typeof a === 'number') return lerp(a, b, f);
  if (Array.isArray(a)) return a.map((v, i) => lerpV(v, b[i], f));
  const o = {}; for (const k in a) o[k] = lerpV(a[k], b[k] !== undefined ? b[k] : a[k], f); return o;
}
// Keyframes: kf(t, [[zeit, wert, easing], ...]) – Easing gilt für das Segment, das an diesem Key endet.
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, e] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      const p = clamp((t - t0) / Math.max(1e-6, t1 - t0));
      return lerpV(v0, v1, EASE[e || 'io'](p));
    }
  }
  return keys[keys.length - 1][1];
}
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
function mixHex(a, b, f) { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',')})`; }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------------------------------------------------------------- Zeiten (alle aus Wort-Zeitstempeln)
const Ws = i => WD[i][1], We = i => WD[i][2];
const T = {};
T.c1 = Ws(6); T.fire = Ws(7); T.c2 = Ws(8); T.c3 = Ws(11); T.c4 = Ws(13); T.c5 = Ws(17);
T.S2 = Ws(18) - 0.08; T.S3 = Ws(35) - 0.12; T.S4 = Ws(58) - 0.14; T.S5 = Ws(67) - 0.14; T.S6 = Ws(82) - 0.14; T.S7 = Ws(105) - 0.14;
T.voiceEnd = We(113); T.end = We(113) + 2.5;
T.land = T.S3 + 0.36;
T.pan1 = Ws(42) - 0.15; T.pan2 = Ws(49) - 0.15; T.panDur = 0.55;
T.A = Ws(39); T.notA = Ws(41); T.B = Ws(46); T.notB = Ws(48); T.anf = Ws(53); T.wart = Ws(55); T.mon = Ws(57);
T.jedes = Ws(59); T.spaet = [Ws(60), Ws(60) + 0.55, Ws(60) + 1.1]; T.ein = Ws(62); T.gesch = Ws(64);
T.psy = Ws(67); T.hgm = Ws(68); T.fdh = Ws(71); T.dhw = Ws(76); T.handeln = Ws(77); T.tat = Ws(79); T.nie = Ws(81);
T.dst = Ws(82); T.heute = Ws(87); T.sk = Ws(88); T.leise = Ws(90); T.jl = Ws(91); T.dka = Ws(93); T.kommen = Ws(94); T.zur = Ws(99);
T.als = Ws(100); T.haette = Ws(101); T.doch = Ws(103);
T.ekz = Ws(105); T.wde = Ws(109); T.verb = Ws(112); T.hit = Ws(113);
const WIPE = 0.3;
const WIPES = [T.S4, T.S5, T.S6, T.S7];

// Kamera-Shake bei roten Aufprall-Wörtern
const SHAKES = [Ws(10), Ws(17), Ws(32), T.notA, T.notB, T.mon, T.gesch, T.hgm, T.nie, T.heute, T.jl, T.zur, T.haette, T.verb, T.hit, T.land];
function shake(t) {
  let dx = 0, dy = 0;
  for (const s of SHAKES) {
    const d = t - s; if (d < 0 || d > 0.45) continue;
    const a = 14 * Math.exp(-d / 0.07);
    dx += a * Math.sin(d * 95 + s * 13.1); dy += a * Math.cos(d * 83 + s * 7.7);
  }
  return [dx, dy];
}

// ---------------------------------------------------------------- Schriften
const FONT = {
  anton: s => `400 ${s}px Anton`,
  play: s => `italic 900 ${s}px Playfair`,
  mono: s => `700 ${s}px SpaceMono`,
  mont: s => `800 ${s}px Montserrat`,
};

// ---------------------------------------------------------------- Epic-Text
const OC = mkCanvas(1400, 760), OX = OC.getContext('2d');
const TC = mkCanvas(1400, 760), TX = TC.getContext('2d');
const OCX = 700, OCY = 380;
const GRAD_W = ['#ffffff', '#a9adb5'];
const GRAD_R = ['#ff9aa8', '#ff2d4b', '#b3001f'];
const GRAD_G = ['#8a8a8a', '#555555'];

function epic(c, t, o) {
  const lt = t - o.t0; if (lt < 0) return 0;
  const kind = o.kind || 'anton';
  const red = !!o.red;
  let size = o.size || 150;
  const maxW = o.maxW || 980;
  const text = kind === 'anton' ? o.text.toUpperCase() : o.text;
  OX.font = FONT[kind](size);
  let w = OX.measureText(text).width;
  if (w > maxW) { size *= maxW / w; OX.font = FONT[kind](size); w = OX.measureText(text).width; }
  const chars = [...text];
  const st = o.stagger !== undefined ? o.stagger : 0.035;
  const pop = o.popDur || 0.28;
  const grey = o.strike !== undefined ? clamp((t - o.strike) / 0.22) : (o.grey || 0);
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  if (alpha <= 0.001) return w;

  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, OC.width, OC.height);
  OX.textBaseline = 'middle'; OX.textAlign = 'left';
  const x0 = OCX - w / 2;
  const ext = 7, ed = size * 0.011;
  const darkC = red ? '#3d0010' : '#15171c';
  const stops = red ? GRAD_R : GRAD_W;
  let pre = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const px = OX.measureText(pre).width; pre += ch;
    const cw = OX.measureText(ch).width;
    const li = lt - i * st; if (li < 0) continue;
    const p = clamp(li / pop);
    const s = lerp(2.4, 1, EASE.back(p));
    const a = clamp(li / 0.09);
    const rot = kind === 'play' ? (1 - EASE.out(p)) * -0.7 : 0;
    OX.save();
    OX.globalAlpha = a;
    OX.translate(x0 + px + cw / 2, OCY);
    OX.rotate(rot); OX.scale(s, s);
    OX.font = FONT[kind](size);
    // 3D-Extrusion
    OX.fillStyle = darkC;
    for (let k = ext; k >= 1; k--) OX.fillText(ch, -cw / 2 + k * ed, k * ed);
    // dunkle Kontur
    OX.lineJoin = 'round'; OX.lineWidth = size * 0.07; OX.strokeStyle = red ? '#2a0008' : '#0b0c10';
    OX.strokeText(ch, -cw / 2, 0);
    // Verlauf
    const g = OX.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
    if (red) {
      g.addColorStop(0, mixHex(stops[0], GRAD_G[0], grey)); g.addColorStop(0.5, mixHex(stops[1], GRAD_G[0], grey)); g.addColorStop(1, mixHex(stops[2], GRAD_G[1], grey));
    } else {
      g.addColorStop(0, mixHex(stops[0], GRAD_G[0], grey)); g.addColorStop(1, mixHex(stops[1], GRAD_G[1], grey));
    }
    OX.fillStyle = g; OX.fillText(ch, -cw / 2, 0);
    OX.restore();
  }
  OX.font = FONT[kind](size);
  // Glanz-Sweep nach dem Aufbau
  const tb = (chars.length - 1) * st + pop;
  const sp = (lt - tb) / 0.55;
  if (sp > 0 && sp < 1) {
    OX.save(); OX.globalCompositeOperation = 'source-atop';
    const gx = lerp(x0 - 250, x0 + w + 250, EASE.io(sp));
    const g = OX.createLinearGradient(gx - 90, OCY - size, gx + 90, OCY + size);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.75)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    OX.fillStyle = g; OX.fillRect(0, 0, OC.width, OC.height); OX.restore();
  }
  // Komposit auf Hauptbild
  const dx = o.x - OCX, dy = o.y - OCY;
  const imp = lt - Math.min(tb * 0.5, 0.15);
  const ca = o.noFx ? 0 : 18 * Math.pow(clamp(1 - Math.max(0, imp) / 0.4), 2) * (imp > -0.15 ? 1 : 0);
  c.save(); c.globalAlpha = alpha;
  if (red) { c.shadowColor = 'rgba(255,45,75,0.85)'; c.shadowBlur = 40; }
  if (ca > 0.6) {
    for (const [col, off] of [['rgba(255,0,40,1)', -ca], ['rgba(0,230,255,1)', ca]]) {
      TX.setTransform(1, 0, 0, 1, 0, 0); TX.globalCompositeOperation = 'source-over';
      TX.clearRect(0, 0, TC.width, TC.height); TX.drawImage(OC, 0, 0);
      TX.globalCompositeOperation = 'source-in'; TX.fillStyle = col; TX.fillRect(0, 0, TC.width, TC.height);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = alpha * 0.55; c.shadowBlur = 0;
      c.drawImage(TC, dx + off, dy); c.restore();
    }
  }
  c.drawImage(OC, dx, dy);
  c.restore();
  // Strike (durchstreichen)
  if (o.strike !== undefined && t > o.strike) {
    const s2 = EASE.out(clamp((t - o.strike) / 0.18));
    c.save(); c.strokeStyle = RED; c.lineWidth = size * 0.09; c.lineCap = 'round';
    c.shadowColor = RED; c.shadowBlur = 25; c.globalAlpha = alpha;
    c.beginPath(); c.moveTo(o.x - w / 2 - 20, o.y + size * 0.04); c.lineTo(o.x - w / 2 - 20 + (w + 40) * s2, o.y - size * 0.06); c.stroke(); c.restore();
  }
  if (!o.noFx) {
    const tl = imp;
    // anamorpher Lichtstreifen
    if (tl > -0.05 && tl < 0.55) {
      const p = clamp(tl / 0.55);
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - p) * 0.9 * alpha;
      const sw = W * (0.6 + p * 0.9), sh = 10 + size * 0.06;
      const g = c.createLinearGradient(o.x - sw / 2, 0, o.x + sw / 2, 0);
      const mid = red ? 'rgba(255,90,110,1)' : 'rgba(170,215,255,1)';
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, mid); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(o.x - sw / 2, o.y - sh / 2, sw, sh);
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(o.x - sw * 0.3, o.y - 1.5, sw * 0.6, 3);
      c.restore();
    }
    if (o.burst) burst(c, o.x, o.y, t, o.t0 + Math.min(tb * 0.5, 0.15), size, o.seed || 7, red);
  }
  return w;
}

// roter Kreis-Burst mit Funkenkreuzen
function burst(c, x, y, t, t0, size, seed, red = true, scale = 1) {
  const lt = t - t0; if (lt < 0 || lt > 0.8) return;
  const p = lt / 0.8;
  const col = red ? '255,45,75' : '255,255,255';
  c.save(); c.globalCompositeOperation = 'lighter';
  const r = (size * 0.4 + 520 * EASE.out(p)) * scale;
  c.strokeStyle = `rgba(${col},${(1 - p) * 0.9})`; c.lineWidth = 16 * (1 - p) * scale + 1;
  c.shadowColor = `rgba(${col},1)`; c.shadowBlur = 30;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 5 * (1 - p) * scale + .5;
  c.beginPath(); c.arc(x, y, r * 0.72, 0, Math.PI * 2); c.stroke();
  const R = rng(seed);
  for (let i = 0; i < 12; i++) {
    const ang = R() * Math.PI * 2, d = (size * 0.3 + (250 + R() * 350) * EASE.out(p)) * scale;
    const sx = x + Math.cos(ang) * d, sy = y + Math.sin(ang) * d;
    const sz = (10 + R() * 22) * (1 - p) * scale;
    spark(c, sx, sy, sz, `rgba(255,${red ? 140 : 255},${red ? 150 : 255},${1 - p})`);
  }
  c.restore();
}
function spark(c, x, y, s, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = Math.max(1, s * 0.16); c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke();
  c.lineWidth = Math.max(1, s * 0.08);
  c.beginPath(); c.moveTo(x - s * .5, y - s * .5); c.lineTo(x + s * .5, y + s * .5); c.moveTo(x + s * .5, y - s * .5); c.lineTo(x - s * .5, y + s * .5); c.stroke();
  c.restore();
}

// Mono-Kopfzeile: Buchstabe für Buchstabe mit Cursor-Block
function mono(c, t, o) {
  const lt = t - o.t0; if (lt < 0) return;
  const size = o.size || 42, cps = o.cps || 0.026;
  const text = o.text;
  c.save();
  c.font = FONT.mono(size); c.letterSpacing = (o.ls === undefined ? 3 : o.ls) + 'px'; c.textBaseline = 'middle';
  let full = c.measureText(text).width;
  let sc = 1; const maxW = o.maxW || 980;
  if (full > maxW) { sc = maxW / full; }
  c.translate(o.x, o.y); c.scale(sc, sc);
  const n = Math.min(text.length, Math.floor(lt / cps) + 1);
  const x0 = -full / 2;
  c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  for (let i = 0; i < n; i++) {
    const px = c.measureText(text.slice(0, i)).width;
    const isRed = (o.red || []).some(([a, b]) => i >= a && i < b);
    c.fillStyle = isRed ? RED : (o.color || '#e9e9e9');
    c.shadowColor = isRed ? RED : 'rgba(255,255,255,0.35)'; c.shadowBlur = isRed ? 18 : 8;
    c.fillText(text[i], x0 + px, 0);
  }
  const done = lt - text.length * cps;
  const blinkOn = done < 0 || (Math.floor(done * 3.5) % 2 === 0 && done < 1.6);
  if (blinkOn) {
    const px = c.measureText(text.slice(0, n)).width;
    c.fillStyle = '#ffffff'; c.shadowBlur = 0; c.fillRect(x0 + px + 4, -size * 0.5, size * 0.55, size);
  }
  c.restore();
}

// ---------------------------------------------------------------- Strichmännchen-Rig
const BASE = { lean: 0, head: 0, aLu: -.18, aLl: -.08, aRu: .18, aRl: .08, lLu: -.1, lLl: -.06, lRu: .1, lRl: .06, rot: 0, dy: 0, sag: 0 };
const P = {
  stand: { ...BASE },
  Y: { ...BASE, aLu: -2.45, aLl: -2.6, aRu: 2.45, aRl: 2.6, lLu: -.3, lLl: -.28, lRu: .3, lRl: .28 },
  crouch: { ...BASE, aLu: -1.0, aLl: -.5, aRu: 1.0, aRl: .5, lLu: -.95, lLl: .4, lRu: .95, lRl: -.4 },
  hold: { ...BASE, aLu: -.3, aLl: 1.05, aRu: .3, aRl: -1.05 },
  holdOne: { ...BASE, aRu: .55, aRl: 1.35 },
  sit: { ...BASE, lean: -.06, lLu: 1.45, lLl: .02, lRu: 1.52, lRl: .08, aLu: .3, aLl: 1.05, aRu: .42, aRl: 1.2 },
  lie: { ...BASE, rot: -1.5708, aLu: -.1, aLl: .2, aRu: .25, aRl: .6, lLu: -.04, lLl: 0, lRu: .04, lRl: 0, dy: 64 },
  slump: { ...BASE, head: .45, sag: 1, aLu: -.04, aLl: 0, aRu: .04, aRl: 0, lLu: -.5, lLl: .25, lRu: .5, lRl: -.25 },
  armOut: { ...BASE, aRu: 2.55, aRl: 2.55 },
  armUp: { ...BASE, aRu: 2.6, aRl: 2.85 },
  armRaise: { ...BASE, aRu: 2.9, aRl: 3.05, aLu: -.25 },
};
function walkPose(ph, amt = 1) {
  const s = Math.sin(ph) * amt;
  return { ...BASE, lLu: s * 0.5, lLl: s * 0.5 - Math.max(0, Math.cos(ph)) * 0.35 * amt, lRu: -s * 0.5, lRl: -s * 0.5 - Math.max(0, -Math.cos(ph)) * 0.35 * amt, aLu: -s * 0.45 - .1, aLl: -s * 0.3 - .1, aRu: s * 0.45 + .1, aRl: s * 0.3 + .1, lean: .06 * amt };
}
function figure(c, x, yF, Ps, o = {}) {
  const sc = o.sc || 1, col = o.col || '#ffffff';
  const th = 88 * sc, sh = 88 * sc, to = (115 - 18 * Ps.sag) * sc, ua = 70 * sc, fa = 65 * sc, hr = 30 * sc;
  const legY = (a1, a2) => Math.cos(a1) * th + Math.cos(a2) * sh;
  const hipH = Math.max(legY(Ps.lLu, Ps.lLl), legY(Ps.lRu, Ps.lRl));
  const Hx = x, Hy = yF - hipH + Ps.dy * sc + (o.yo || 0);
  const cr = Math.cos(Ps.rot), sr = Math.sin(Ps.rot);
  const R = (vx, vy) => [vx * cr - vy * sr, vx * sr + vy * cr];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const Hp = [Hx, Hy];
  const N = add(Hp, R(Math.sin(Ps.lean) * to, -Math.cos(Ps.lean) * to));
  const hd = 16 * sc + hr;
  const Hd = add(add(N, R(Math.sin(Ps.lean + Ps.head) * hd, -Math.cos(Ps.lean + Ps.head) * hd)), R(0, Ps.sag * 10 * sc));
  const Sh = add(N, R(0, 10 * sc));
  const limb = (S, a, L) => add(S, R(Math.sin(a) * L, Math.cos(a) * L));
  const kL = limb(Hp, Ps.lLu, th), fL = limb(kL, Ps.lLl, sh);
  const kR = limb(Hp, Ps.lRu, th), fR = limb(kR, Ps.lRl, sh);
  const eL = limb(Sh, Ps.aLu, ua), hL = limb(eL, Ps.aLl, fa);
  const eR = limb(Sh, Ps.aRu, ua), hR = limb(eR, Ps.aRl, fa);
  c.save();
  c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = o.glowCol || col; c.shadowBlur = (o.glow === undefined ? 24 : o.glow) * sc;
  c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  const seg = (pts, lw) => { c.lineWidth = lw; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); };
  seg([Hp, kL, fL], 21 * sc); seg([Hp, kR, fR], 21 * sc);
  seg([Hp, N], 34 * sc);
  seg([Sh, eL, hL], 19 * sc); seg([Sh, eR, hR], 19 * sc);
  c.beginPath(); c.arc(Hd[0], Hd[1], hr, 0, Math.PI * 2); c.fill();
  c.restore();
  return { hL, hR, head: Hd, hip: Hp, neck: N };
}

// ---------------------------------------------------------------- Requisiten (weiße Leuchtkonturen)
function propStyle(c, a = 1, col = '#ffffff') { c.strokeStyle = col; c.lineWidth = 7; c.lineJoin = 'round'; c.lineCap = 'round'; c.shadowColor = col; c.shadowBlur = 18; c.globalAlpha = a; }
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function glitter(c, cx, cy, wR, hR, t, t0, seed) {
  const lt = t - t0; if (lt < 0 || lt > 1.1) return;
  const R = rng(seed);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const x = cx + (R() - .5) * wR * 2, y = cy + (R() - .5) * hR * 2, d = R() * 0.45;
    const l = lt - d; if (l < 0 || l > 0.6) continue;
    const s = Math.sin(l / 0.6 * Math.PI) * (14 + R() * 20);
    spark(c, x, y, s, 'rgba(255,255,255,0.95)');
  }
  c.restore();
}
function drawBed(c, x, yF, a) {
  c.save(); propStyle(c, a);
  rrect(c, x - 175, yF - 100, 350, 42, 10); c.stroke();
  c.beginPath(); c.moveTo(x - 165, yF - 58); c.lineTo(x - 165, yF); c.moveTo(x + 165, yF - 58); c.lineTo(x + 165, yF); c.stroke();
  c.beginPath(); c.moveTo(x + 175, yF); c.lineTo(x + 175, yF - 210); c.quadraticCurveTo(x + 175, yF - 235, x + 150, yF - 235); c.lineTo(x + 150, yF - 100); c.stroke();
  c.beginPath(); c.ellipse(x + 100, yF - 118, 42, 18, 0, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(x - 175, yF - 100); c.quadraticCurveTo(x - 40, yF - 128, x + 55, yF - 104); c.stroke();
  c.restore();
}
function drawSofa(c, x, yF, a) {
  c.save(); propStyle(c, a);
  rrect(c, x - 180, yF - 95, 360, 45, 12); c.stroke();
  rrect(c, x - 165, yF - 200, 330, 105, 18); c.stroke();
  rrect(c, x - 205, yF - 140, 40, 100, 14); c.stroke();
  rrect(c, x + 165, yF - 140, 40, 100, 14); c.stroke();
  c.beginPath(); c.moveTo(x - 160, yF - 50); c.lineTo(x - 160, yF); c.moveTo(x + 160, yF - 50); c.lineTo(x + 160, yF); c.stroke();
  c.restore();
}
function drawDumbbell(c, x, yF, a, lift = 0) {
  c.save(); propStyle(c, a);
  const y = yF - 38 - lift;
  c.beginPath(); c.moveTo(x - 90, y); c.lineTo(x + 90, y); c.stroke();
  for (const s of [-1, 1]) { rrect(c, x + s * 78 - 14, y - 38, 28, 76, 6); c.stroke(); rrect(c, x + s * 104 - 9, y - 26, 18, 52, 5); c.stroke(); }
  c.restore();
}
function drawPiggy(c, x, yF, a) {
  c.save(); propStyle(c, a);
  c.beginPath(); c.ellipse(x, yF - 95, 100, 70, 0, 0, Math.PI * 2); c.stroke();
  rrect(c, x + 88, yF - 118, 34, 44, 12); c.stroke();
  c.beginPath(); c.arc(x + 101, yF - 96, 3, 0, 7); c.arc(x + 110, yF - 96, 3, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(x + 40, yF - 155); c.lineTo(x + 58, yF - 192); c.lineTo(x + 72, yF - 148); c.stroke();
  for (const lx of [-60, -25, 30, 62]) { c.beginPath(); c.moveTo(x + lx, yF - 35); c.lineTo(x + lx, yF); c.stroke(); }
  c.beginPath(); c.moveTo(x - 22, yF - 162); c.lineTo(x + 22, yF - 162); c.stroke();
  c.beginPath(); c.moveTo(x - 100, yF - 100); c.bezierCurveTo(x - 135, yF - 120, x - 135, yF - 70, x - 112, yF - 82); c.stroke();
  c.restore();
}
function drawPhoneTable(c, x, yF, a, t, ringing) {
  c.save(); propStyle(c, a);
  c.beginPath(); c.moveTo(x - 90, yF - 150); c.lineTo(x + 90, yF - 150); c.moveTo(x - 70, yF - 150); c.lineTo(x - 80, yF); c.moveTo(x + 70, yF - 150); c.lineTo(x + 80, yF); c.stroke();
  const vib = ringing ? Math.sin(t * 90) * 4 : 0;
  c.translate(vib, 0);
  c.beginPath(); c.moveTo(x - 60, yF - 152); c.lineTo(x - 45, yF - 215); c.lineTo(x + 45, yF - 215); c.lineTo(x + 60, yF - 152); c.closePath(); c.stroke();
  c.beginPath(); c.moveTo(x - 70, yF - 225); c.quadraticCurveTo(x, yF - 275, x + 70, yF - 225); c.stroke();
  c.beginPath(); c.arc(x, yF - 185, 16, 0, Math.PI * 2); c.stroke();
  if (ringing) {
    const ph = (t * 2.2) % 1;
    for (let i = 0; i < 2; i++) {
      const pp = (ph + i * 0.5) % 1;
      c.globalAlpha = a * (1 - pp); c.lineWidth = 6;
      for (const s of [-1, 1]) { c.beginPath(); c.arc(x, yF - 230, 70 + pp * 80, s < 0 ? Math.PI * 1.05 : -Math.PI * 0.35, s < 0 ? Math.PI * 1.35 : -Math.PI * 0.05); c.stroke(); }
    }
  }
  c.restore();
}
function drawChair(c, x, yF, a) {
  c.save(); propStyle(c, a);
  c.beginPath(); c.moveTo(x - 60, yF - 88); c.lineTo(x + 70, yF - 88); c.moveTo(x - 50, yF - 88); c.lineTo(x - 55, yF); c.moveTo(x + 60, yF - 88); c.lineTo(x + 65, yF);
  c.moveTo(x - 60, yF - 88); c.lineTo(x - 72, yF - 250); c.stroke();
  c.restore();
}
function drawHeld(c, kind, x, y, glow) {
  c.save();
  c.shadowColor = RED; c.shadowBlur = 40 * glow + 10;
  c.strokeStyle = mixHex('#ffffff', RED, glow); c.lineWidth = 6; c.lineJoin = 'round';
  c.fillStyle = `rgba(255,45,75,${0.55 * glow})`;
  if (kind === 'controller') {
    c.beginPath(); c.moveTo(x - 45, y - 16); c.lineTo(x + 45, y - 16); c.quadraticCurveTo(x + 66, y - 14, x + 62, y + 14); c.quadraticCurveTo(x + 58, y + 34, x + 40, y + 26);
    c.lineTo(x + 22, y + 10); c.lineTo(x - 22, y + 10); c.lineTo(x - 40, y + 26); c.quadraticCurveTo(x - 58, y + 34, x - 62, y + 14); c.quadraticCurveTo(x - 66, y - 14, x - 45, y - 16); c.closePath();
    c.fill(); c.stroke();
    c.beginPath(); c.arc(x + 28, y - 2, 4, 0, 7); c.arc(x + 38, y + 6, 4, 0, 7); c.fillStyle = '#fff'; c.fill();
  } else {
    rrect(c, x - 48, y - 30, 96, 60, 9); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.fillRect(x - 48, y - 14, 96, 9); c.fillRect(x - 36, y + 8, 26, 12);
  }
  c.restore();
}
function drawStart(c, x, yF, a) {
  c.save(); propStyle(c, a);
  c.beginPath(); c.moveTo(x - 160, yF); c.lineTo(x - 160, yF - 400); c.moveTo(x + 160, yF); c.lineTo(x + 160, yF - 400); c.stroke();
  c.shadowBlur = 0;
  const bx = x - 160, by = yF - 400, bw = 320, bh = 90, n = 16, m = 4, cs = bw / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if ((i + j) % 2 === 0) { c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(bx + i * cs, by + j * (bh / m), cs, bh / m); }
  propStyle(c, a); c.strokeRect(bx, by, bw, bh);
  c.fillStyle = '#060606'; c.fillRect(x - 85, by + 18, 170, 54);
  c.font = FONT.anton(50); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.shadowBlur = 12;
  c.fillText('START', x, by + 47);
  // Startlinie am Boden
  c.shadowBlur = 0;
  for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.15)'; c.fillRect(x - 160 + i * 32, yF + 4, 32, 14); }
  c.restore();
}
function drawCalendar(c, x, y, t, tPop, tFlip) {
  const lt = t - tPop; if (lt < 0) return;
  const s = EASE.back(clamp(lt / 0.35));
  const fp = clamp((t - tFlip) / 0.22);
  const flipped = fp >= 0.5;
  const sy = Math.abs(Math.cos(fp * Math.PI)) || 0.02;
  c.save(); c.translate(x, y); c.scale(s, s * (t >= tFlip ? Math.max(0.03, sy) : 1)); c.rotate(-0.06);
  c.shadowColor = flipped ? RED : 'rgba(255,255,255,.6)'; c.shadowBlur = 40;
  rrect(c, -130, -140, 260, 280, 26); c.fillStyle = flipped ? RED : '#ffffff'; c.fill();
  c.shadowBlur = 0;
  c.fillStyle = flipped ? '#9a0019' : '#d0d0d0'; rrect(c, -130, -140, 260, 70, 26); c.fill(); c.fillRect(-130, -100, 260, 30);
  c.fillStyle = '#060606'; for (const rx of [-70, 70]) { c.fillRect(rx - 8, -158, 16, 44); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  if (!flipped) { c.fillStyle = '#060606'; c.font = FONT.anton(84); c.fillText('HEUTE', 0, 38); }
  else { c.fillStyle = '#ffffff'; c.font = FONT.anton(150); c.fillText('MO', 0, 42); }
  c.restore();
  if (t >= tFlip) burst(c, x, y, t, tFlip + 0.11, 160, 31, true, 0.8);
}

// ---------------------------------------------------------------- Hintergründe
const DUST = (() => { const R = rng(99); return Array.from({ length: 70 }, () => ({ x: R() * W, y: R() * H, s: 1 + R() * 2.6, v: 6 + R() * 16, ph: R() * 6.28, a: .12 + R() * .3 })); })();
function spotlightBG(c, t, fx) {
  c.fillStyle = '#060606'; c.fillRect(0, 0, W, H);
  const yF = 1565;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) {
    const e = k * 38;
    c.beginPath(); c.moveTo(fx - 165 - e * .4, -10); c.lineTo(fx + 165 + e * .4, -10); c.lineTo(fx + 360 + e, yF); c.lineTo(fx - 360 - e, yF); c.closePath();
    const g = c.createLinearGradient(0, 0, 0, yF); g.addColorStop(0, 'rgba(255,255,255,0.075)'); g.addColorStop(1, 'rgba(255,255,255,0.025)');
    c.fillStyle = g; c.fill();
  }
  const fg = c.createRadialGradient(fx, yF, 10, fx, yF, 420);
  fg.addColorStop(0, 'rgba(255,255,255,0.22)'); fg.addColorStop(1, 'rgba(255,255,255,0)');
  c.save(); c.translate(fx, yF); c.scale(1, 0.18); c.translate(-fx, -yF); c.fillStyle = fg; c.beginPath(); c.arc(fx, yF, 420, 0, 7); c.fill(); c.restore();
  for (const d of DUST) {
    const x = (d.x + Math.sin(t * 0.4 + d.ph) * 25 + W) % W, y = ((d.y - t * d.v) % H + H) % H;
    c.fillStyle = `rgba(255,255,255,${d.a})`; c.beginPath(); c.arc(x, y, d.s, 0, 7); c.fill();
  }
  c.restore();
  c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.shadowColor = '#fff'; c.shadowBlur = 16;
  c.beginPath(); c.moveTo(0, yF); c.lineTo(W, yF); c.stroke(); c.restore();
}
function vignette(c, k = 1) {
  const g = c.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.75 * k})`);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

// ================================================================= SZENE 1: 3D-Intro
const v3 = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)],
  len: a => Math.hypot(a[0], a[1], a[2]),
};
const NEAR = 0.06;
function makeCam(pos, target, fov, up = [0, 1, 0]) {
  const f = v3.norm(v3.sub(target, pos)); const r = v3.norm(v3.cross(f, up)); const u = v3.cross(r, f);
  return { pos, f, r, u, F: (H / 2) / Math.tan(fov * Math.PI / 360) };
}
function toCam(cam, p) { const v = v3.sub(p, cam.pos); return [v3.dot(v, cam.r), v3.dot(v, cam.u), v3.dot(v, cam.f)]; }
function prj(cam, q) { return [W / 2 + q[0] / q[2] * cam.F, H / 2 - q[1] / q[2] * cam.F]; }
function clipSeg(a, b) {
  if (a[2] < NEAR && b[2] < NEAR) return null;
  if (a[2] >= NEAR && b[2] >= NEAR) return [a, b];
  const f = (NEAR - a[2]) / (b[2] - a[2]); const m = v3.lerp(a, b, f);
  return a[2] < NEAR ? [m, b] : [a, m];
}
function clipPoly(pts) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ain = a[2] >= NEAR, bin = b[2] >= NEAR;
    if (ain) out.push(a);
    if (ain !== bin) out.push(v3.lerp(a, b, (NEAR - a[2]) / (b[2] - a[2])));
  }
  return out;
}
function polyPath(c, cam, wpts) {
  const q = clipPoly(wpts.map(p => toCam(cam, p))); if (q.length < 3) return false;
  c.beginPath(); q.forEach((p, i) => { const s = prj(cam, p); i ? c.lineTo(s[0], s[1]) : c.moveTo(s[0], s[1]); }); c.closePath(); return true;
}
function line3(c, cam, a, b) {
  const s = clipSeg(toCam(cam, a), toCam(cam, b)); if (!s) return;
  const p = prj(cam, s[0]), q = prj(cam, s[1]); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]);
}
const ROOM = { x0: -9, x1: 13, z0: -9, z1: 9, h: 6.5 };
function drawRoom(c, cam, lightPos) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const { x0, x1, z0, z1, h } = ROOM;
  const walls = [
    [[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]],
    [[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]],
    [[x1, 0, z1], [x0, 0, z1], [x0, h, z1], [x1, h, z1]],
    [[x0, 0, z1], [x0, 0, z0], [x0, h, z0], [x0, h, z1]],
  ];
  c.save();
  c.strokeStyle = 'rgba(70,130,220,.85)'; c.lineWidth = 1.6; c.shadowColor = 'rgba(70,130,220,.9)'; c.shadowBlur = 6;
  c.beginPath();
  const g = 0.62;
  for (const [a, b, , d] of walls) {
    const L = v3.len(v3.sub(b, a)); const dir = v3.norm(v3.sub(b, a));
    for (let s = 0; s <= L; s += g) { const p = v3.add(a, v3.mul(dir, s)); line3(c, cam, p, [p[0], h, p[2]]); }
    for (let y = 0; y <= h; y += g) line3(c, cam, [a[0], y, a[2]], [b[0], y, b[2]]);
  }
  c.stroke(); c.restore();
  // Boden mit Lichtfleck
  if (polyPath(c, cam, [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]])) {
    const lq = toCam(cam, lightPos);
    let gx = W / 2, gy = H * 0.7, gr = 1400;
    if (lq[2] > 0.3) { const s = prj(cam, lq); gx = s[0]; gy = s[1]; gr = clamp(7.5 * cam.F / lq[2], 500, 3200); }
    const gr0 = c.createRadialGradient(gx, gy, 0, gx, gy, gr);
    gr0.addColorStop(0, '#aad7fa'); gr0.addColorStop(0.35, '#5596d6'); gr0.addColorStop(0.7, '#2a62a8'); gr0.addColorStop(1, '#173f78');
    c.fillStyle = gr0; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(255,255,255,0.42)'; c.lineWidth = 1.5; c.beginPath();
    for (let x = x0; x <= x1; x += 1) line3(c, cam, [x, 0.001, z0], [x, 0.001, z1]);
    for (let z = z0; z <= z1; z += 1) line3(c, cam, [x0, 0.001, z], [x1, 0.001, z]);
    c.stroke(); c.restore();
  }
}
function shade(hex, k) { const [r, g, b] = hex2rgb(hex); const f = v => clamp(Math.round(v * k), 0, 255); return `rgb(${f(r)},${f(g)},${f(b)})`; }
// Drawables: {z, draw(c)}
function capsule(list, cam, a, b, r, col) {
  const s = clipSeg(toCam(cam, a), toCam(cam, b)); if (!s) return;
  const z = (s[0][2] + s[1][2]) / 2;
  list.push({ z, draw: c => {
    const p = prj(cam, s[0]), q = prj(cam, s[1]);
    const w = Math.max(1, 2 * r * cam.F / z);
    c.lineCap = 'round';
    c.strokeStyle = shade(col, 0.62); c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    const ox = -w * 0.14, oy = -w * 0.16;
    c.strokeStyle = shade(col, 1.0); c.lineWidth = w * 0.62; c.beginPath(); c.moveTo(p[0] + ox, p[1] + oy); c.lineTo(q[0] + ox, q[1] + oy); c.stroke();
    c.strokeStyle = shade(col, 1.32); c.lineWidth = w * 0.2; c.beginPath(); c.moveTo(p[0] + ox * 2, p[1] + oy * 2); c.lineTo(q[0] + ox * 2, q[1] + oy * 2); c.stroke();
  } });
}
function sphere(list, cam, p, r, col, zb = 0) {
  const q = toCam(cam, p); if (q[2] < NEAR + r * 0.5) return;
  list.push({ z: q[2] + zb, draw: c => {
    const s = prj(cam, q), R = r * cam.F / q[2];
    const g = c.createRadialGradient(s[0] - R * .35, s[1] - R * .4, R * .1, s[0], s[1], R);
    g.addColorStop(0, shade(col, 1.3)); g.addColorStop(0.6, shade(col, 0.95)); g.addColorStop(1, shade(col, 0.55));
    c.fillStyle = g; c.beginPath(); c.arc(s[0], s[1], R, 0, 7); c.fill();
  } });
}
function floorShadow(c, cam, cx, cz, rx, rz, a) {
  const pts = []; for (let i = 0; i < 24; i++) { const an = i / 24 * Math.PI * 2; pts.push([cx + Math.cos(an) * rx, 0.002, cz + Math.sin(an) * rz]); }
  if (polyPath(c, cam, pts)) { c.fillStyle = `rgba(5,15,40,${a})`; c.fill(); }
}

// --- Mann
const MAN = { x: 0.2, z: 0 };
const COL = { shirt: '#56688e', jeans: '#3e5f8f', skin: '#c99479', hair: '#2a1c13', shoe: '#74401f', gun: '#2b2f38' };
function manParts(list, cam, aim, headTurn) {
  const X = MAN.x, Z = MAN.z;
  const P3 = (x, y, z) => [X + x, y, Z + z];
  for (const s of [1, -1]) {
    const hip = P3(0, 0.95, s * 0.11), knee = P3(0.02, 0.5, s * 0.12), ft = P3(0, 0.08, s * 0.13);
    capsule(list, cam, hip, knee, 0.085, COL.jeans); capsule(list, cam, knee, ft, 0.075, COL.jeans);
    capsule(list, cam, P3(-0.04, 0.05, s * 0.13), P3(0.15, 0.05, s * 0.13), 0.06, COL.shoe);
  }
  capsule(list, cam, P3(0, 0.98, 0), P3(0, 1.42, 0), 0.19, COL.shirt);
  capsule(list, cam, P3(0, 1.41, 0.19), P3(0, 1.41, -0.19), 0.1, COL.shirt);
  // linker Arm hängt
  const shL = P3(0, 1.41, 0.22), elL = P3(0.02, 1.12, 0.25), haL = P3(0.05, 0.86, 0.25);
  capsule(list, cam, shL, elL, 0.055, COL.shirt); capsule(list, cam, elL, haL, 0.05, COL.shirt); sphere(list, cam, haL, 0.05, COL.skin);
  // rechter Arm zielt (aim 1) oder hängt (aim 0)
  const shR = P3(0, 1.41, -0.22);
  const elR = v3.lerp(P3(0.02, 1.12, -0.25), P3(0.26, 1.33, -0.22), aim);
  const haR = v3.lerp(P3(0.05, 0.86, -0.25), P3(0.52, 1.34, -0.18), aim);
  capsule(list, cam, shR, elR, 0.055, COL.shirt); capsule(list, cam, elR, haR, 0.05, COL.shirt); sphere(list, cam, haR, 0.05, COL.skin);
  const gunDir = v3.norm(v3.lerp([0, -1, 0], [1, 0, 0.05], aim));
  const muzzle = v3.add(haR, v3.mul(gunDir, 0.24));
  capsule(list, cam, v3.add(haR, v3.mul(gunDir, -0.04)), muzzle, 0.038, COL.gun);
  capsule(list, cam, P3(0, 1.48, 0), P3(0, 1.58, 0), 0.06, COL.skin);
  // Kopf + Haare (von hinten ganz behaart)
  const head = P3(0, 1.72, 0);
  const yaw = headTurn;
  const fd = [Math.cos(yaw), 0, Math.sin(yaw)];
  const toCamV = v3.sub(cam.pos, head);
  const fromBehind = v3.dot(fd, toCamV) < 0;
  const hairC = v3.add(head, v3.add(v3.mul(fd, -0.025), [0, 0.03, 0]));
  if (fromBehind) { sphere(list, cam, head, 0.125, COL.skin, 0.002); sphere(list, cam, hairC, 0.138, COL.hair, 0); }
  else { sphere(list, cam, hairC, 0.135, COL.hair, 0.002); sphere(list, cam, v3.add(head, v3.mul(fd, 0.012)), 0.125, COL.skin, 0); }
  return { muzzle, hand: haR, chest: P3(0.05, 1.32, 0) };
}

// --- Objekt + Bahn des Geschosses
const OBJ = (() => {
  if (TH.objekt === 'spiegelring') {
    const C = [3.0, 1.25, 0], R = 1.7, gap = 0.32;
    const th0 = Math.PI + gap, th1 = 3 * Math.PI - gap;
    const pt = th => [C[0] + R * Math.cos(th), C[1], C[2] + R * Math.sin(th)];
    const nCh = 11; const ring = [];
    for (let i = 0; i <= nCh; i++) ring.push(pt(lerp(th0, th1, i / nCh)));
    return { C, R, th0, th1, pt, ring, bounces: ring.slice(1, -1), light: [C[0] - 0.6, 0, 0] };
  }
  const C = [3.2, 2.6, 0], R = 2.2;
  const deg = Math.PI / 180;
  const th0 = 200 * deg, th1 = (250 - 360) * deg; // im Uhrzeigersinn (abnehmend)
  const pt = th => [C[0] + R * Math.cos(th), C[1] + R * Math.sin(th), 0];
  const ring = []; const n = 64;
  for (let i = 0; i <= n; i++) ring.push(pt(lerp(th0, th1, i / n)));
  return { C, R, th0, th1, pt, ring, bounces: [], light: [C[0] - 0.8, 0, 0] };
})();
// Pfad: Hand -> Eintritt -> Ring -> Austritt -> Brust
const PATH = (() => {
  const hand = [MAN.x + 0.76, 1.345, -0.17];
  const chest = [MAN.x + 0.12, 1.36, 0];
  const pts = [hand, ...OBJ.ring, chest];
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + v3.len(v3.sub(pts[i], pts[i - 1])));
  const L = cum[cum.length - 1];
  const uE = cum[1] / L, uX = cum[pts.length - 2] / L;
  function at(u) {
    const d = clamp(u, 0, 1) * L;
    let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const f = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    return v3.lerp(pts[i - 1], pts[i], clamp(f));
  }
  return { pts, cum, L, uE, uX, at };
})();

function drawObject(list, cam) {
  if (TH.objekt === 'spiegelring') {
    const { C, R, th0, th1 } = OBJ; const N = 18;
    for (let i = 0; i < N; i++) {
      const a = lerp(th0, th1, i / N), b = lerp(th0, th1, (i + 1) / N);
      const pa = [C[0] + R * Math.cos(a), 0, C[2] + R * Math.sin(a)], pb = [C[0] + R * Math.cos(b), 0, C[2] + R * Math.sin(b)];
      const quad = [[pa[0], 0.95, pa[2]], [pb[0], 0.95, pb[2]], [pb[0], 1.55, pb[2]], [pa[0], 1.55, pa[2]]];
      const cq = toCam(cam, [(pa[0] + pb[0]) / 2, 1.25, (pa[2] + pb[2]) / 2]);
      if (cq[2] > NEAR) list.push({ z: cq[2] + 0.05, draw: c => {
        if (!polyPath(c, cam, quad)) return;
        const s1 = prj(cam, toCam(cam, quad[3])), s2 = prj(cam, toCam(cam, quad[0]));
        const g = c.createLinearGradient(s1[0], s1[1], s2[0], s2[1]);
        g.addColorStop(0, 'rgba(235,245,255,0.62)'); g.addColorStop(0.45, 'rgba(120,150,195,0.5)'); g.addColorStop(0.55, 'rgba(200,220,245,0.55)'); g.addColorStop(1, 'rgba(90,115,160,0.6)');
        c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2; c.stroke();
      } });
      capsule(list, cam, [pa[0], 1.56, pa[2]], [pb[0], 1.56, pb[2]], 0.035, '#c8d4e6');
      capsule(list, cam, [pa[0], 0.94, pa[2]], [pb[0], 0.94, pb[2]], 0.03, '#9aa8c0');
      if (i % 3 === 0) capsule(list, cam, [pa[0], 0, pa[2]], [pa[0], 0.94, pa[2]], 0.03, '#7d8aa3');
    }
    const pe = OBJ.pt(th1); capsule(list, cam, [pe[0], 0, pe[2]], [pe[0], 0.94, pe[2]], 0.03, '#7d8aa3');
  } else {
    const { C, R, th0, th1 } = OBJ; const n = 48;
    for (let i = 0; i < n; i++) {
      const a = lerp(th0, th1, i / n), b = lerp(th0, th1, (i + 1) / n);
      for (const zz of [-0.32, 0.32]) {
        capsule(list, cam, [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a), zz], [C[0] + R * Math.cos(b), C[1] + R * Math.sin(b), zz], 0.055, '#c3cfe2');
      }
      const Ri = R + 0.2;
      capsule(list, cam, [C[0] + Ri * Math.cos(a), C[1] + Ri * Math.sin(a), 0], [C[0] + Ri * Math.cos(b), C[1] + Ri * Math.sin(b), 0], 0.09, '#d05a48');
      if (i % 2 === 0) capsule(list, cam, [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a), -0.32], [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a), 0.32], 0.03, '#4a5675');
    }
    const deg = Math.PI / 180;
    for (const ang of [-20, -70, 20]) {
      const p = [C[0] + (R + 0.2) * Math.cos(ang * deg), C[1] + (R + 0.2) * Math.sin(ang * deg), 0];
      if (p[1] < 0.4) continue;
      capsule(list, cam, [p[0], 0, -0.25], p, 0.07, '#8796ae'); capsule(list, cam, [p[0], 0, 0.25], p, 0.07, '#8796ae');
    }
  }
}

// --- Geschoss mit Schweif
function drawProjectile(c, cam, u, tailU, t, o = {}) {
  const n = 26; const pts = [];
  for (let i = 0; i <= n; i++) {
    const uu = u - tailU * (i / n);
    if (uu < (o.uMin || 0)) break;
    const q = toCam(cam, PATH.at(uu)); if (q[2] < NEAR) break;
    pts.push({ s: prj(cam, q), z: q[2], f: i / n });
  }
  if (!pts.length) return null;
  const head = pts[0];
  const base = clamp(0.09 * cam.F / head.z, 4, 160) * (o.scale || 1);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = pts.length - 1; i >= 1; i--) {
    const a = pts[i], b = pts[i - 1], f = a.f;
    const col = f < 0.25 ? `rgba(255,${Math.round(lerp(250, 170, f / .25))},${Math.round(lerp(230, 60, f / .25))},${1 - f * 0.4})` : `rgba(255,${Math.round(lerp(170, 30, (f - .25) / .75))},${Math.round(lerp(60, 30, (f - .25) / .75))},${(1 - f) * 0.9})`;
    const w = clamp(0.07 * cam.F / a.z, 2, 120) * (1 - f * 0.85) * (o.scale || 1);
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a.s[0], a.s[1]); c.lineTo(b.s[0], b.s[1]); c.stroke();
    c.strokeStyle = `rgba(255,120,40,${(1 - f) * 0.25})`; c.lineWidth = w * 2.6; c.beginPath(); c.moveTo(a.s[0], a.s[1]); c.lineTo(b.s[0], b.s[1]); c.stroke();
  }
  const [hx, hy] = head.s;
  const g = c.createRadialGradient(hx, hy, 0, hx, hy, base * 3.2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,230,180,0.95)'); g.addColorStop(0.45, 'rgba(255,140,40,0.45)'); g.addColorStop(1, 'rgba(255,60,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(hx, hy, base * 3.2, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(hx, hy, base * 0.5, 0, 7); c.fill();
  // Lichtkreuz
  c.strokeStyle = 'rgba(255,240,220,0.85)'; c.lineWidth = Math.max(1.5, base * 0.12);
  const L = base * 5.5;
  c.beginPath(); c.moveTo(hx - L, hy); c.lineTo(hx + L, hy); c.moveTo(hx, hy - L * 0.6); c.lineTo(hx, hy + L * 0.6); c.stroke();
  // Funken
  const R = rng(Math.floor(t * 30) + 3);
  for (let i = 0; i < 9; i++) {
    const k = Math.floor(R() * Math.max(1, pts.length - 1));
    const p = pts[Math.min(k, pts.length - 1)].s;
    const sx = p[0] + (R() - .5) * base * 3, sy = p[1] + (R() - .5) * base * 3;
    c.fillStyle = `rgba(255,${Math.round(150 + R() * 100)},80,${0.9 * R()})`; c.beginPath(); c.arc(sx, sy, 1 + R() * base * 0.18, 0, 7); c.fill();
  }
  c.restore();
  return head;
}
function flash(c, x, y, t, t0, size) {
  const lt = t - t0; if (lt < 0 || lt > 0.28) return;
  const p = lt / 0.28;
  c.save(); c.globalCompositeOperation = 'lighter';
  const r = size * (0.6 + p * 1.2);
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,255,${1 - p})`); g.addColorStop(0.3, `rgba(255,200,120,${(1 - p) * 0.8})`); g.addColorStop(1, 'rgba(255,90,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.fillStyle = `rgba(255,240,210,${1 - p})`;
  c.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, rr = i % 2 ? r * 0.22 : r * (0.9 + 0.3 * Math.sin(i * 7)); c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); c.fill();
  c.restore();
}

function introShot(t) {
  if (t < T.c1) return 1; if (t < T.c2) return 2; if (t < T.c3) return 3; if (t < T.c4) return 4; if (t < T.c5) return 5; return 6;
}
function scene1(c, t) {
  const shot = introShot(t);
  const loop = TH.objekt === 'looping';
  if (shot === 4) { tunnel(c, t); subtitles(c, t, 1240); return; }
  let cam, u = -1, tail = 0.1, aim = 1, headTurn = 0;
  const hand = PATH.pts[0];
  const entry = PATH.at(PATH.uE), exit = PATH.at(PATH.uX);
  if (shot === 1) {
    const p = (t - 0) / T.c1;
    cam = loop ? makeCam(v3.lerp([-1.6, 2.3, 9.2], [-1.1, 2.15, 8.3], p), [2.2, 2.0, 0], 60) : makeCam(v3.lerp([-0.4, 2.3, 7.4], [-0.05, 2.1, 6.6], p), [1.6, 1.05, 0], 60);
  } else if (shot === 2) {
    const p = (t - T.c1) / (T.c2 - T.c1);
    const dir = v3.norm(v3.sub(entry, hand));
    const side = v3.norm(v3.cross(dir, [0, 1, 0]));
    const base = loop ? v3.add(v3.add(hand, v3.mul(dir, -1.1)), v3.add(v3.mul(side, -0.8), [0, 0.1, 0])) : v3.add(v3.add(hand, v3.mul(dir, -0.85)), v3.add(v3.mul(side, 0.42), [0, 0.12, 0]));
    cam = makeCam(v3.add(base, v3.mul(dir, 0.18 * p)), v3.lerp(hand, entry, 0.55), 46);
    const ft = (t - T.fire) / 0.32;
    if (ft >= 0) u = lerp(0, PATH.uE, clamp(ft));
    tail = 0.06;
  } else if (shot === 3) {
    const p = (t - T.c2) / (T.c3 - T.c2);
    cam = loop ? makeCam(v3.lerp([-0.3, 1.45, 3.2], [0.0, 1.5, 3.0], p), [2.9, 2.7, 0], 74) : makeCam(v3.lerp([0.15, 1.55, 1.75], [0.35, 1.5, 1.6], p), [2.4, 1.2, -0.3], 66);
    u = lerp(PATH.uE, PATH.uX, EASE.lin(clamp(p * 1.05)));
    tail = 0.16;
  } else if (shot === 5) {
    const p = (t - T.c4) / (T.c5 - T.c4);
    if (loop) cam = makeCam([2.6, 2.45, 10.8 - p * 0.4], [2.6, 2.45, 0], 52);
    else cam = makeCam([2.5, 10.6 - p * 0.4, 0.0], [2.5, 0, 0.0], 60, [0, 0, -1]);
    u = lerp(PATH.uE - 0.005, PATH.uX + 0.002, EASE.io(clamp(p * 1.06)));
    tail = 0.14;
  } else {
    const p = (t - T.c5) / (T.S2 - T.c5);
    const mp = [MAN.x, 1.0, 0];
    const dir = v3.norm(v3.sub(exit, mp));
    cam = loop ? makeCam(v3.add([MAN.x - 2.0, 2.05, 1.1], v3.mul(dir, 0.15 * p)), v3.lerp(exit, [MAN.x, 1.3, 0], 0.25), 58) : makeCam(v3.add([MAN.x - 1.35, 1.82, 0.55], v3.mul(dir, 0.15 * p)), v3.lerp(exit, [MAN.x, 1.4, 0], 0.15), 58);
    u = lerp(PATH.uX, PATH.uX + (1 - PATH.uX) * 0.72, EASE.in(clamp(p)));
    tail = 0.1;
    aim = 1 - EASE.io(clamp(p * 1.8));
    headTurn = lerp(0, loop ? -0.55 : 0.75, EASE.io(clamp(p * 1.6)));
  }
  drawRoom(c, cam, OBJ.light);
  // Schatten
  floorShadow(c, cam, MAN.x + 0.03, 0, 0.42, 0.3, 0.38);
  if (loop) { floorShadow(c, cam, OBJ.C[0], 0, OBJ.R + 0.3, 0.5, 0.22); }
  else { floorShadow(c, cam, OBJ.C[0], 0, OBJ.R + 0.18, OBJ.R + 0.18, 0.18); }
  const list = [];
  const mp = manParts(list, cam, aim, headTurn);
  drawObject(list, cam);
  list.sort((a, b) => b.z - a.z);
  for (const d of list) d.draw(c);
  // Leuchtender Mündungspunkt vor dem Schuss
  const mq = toCam(cam, mp.muzzle);
  if (shot <= 2 && t < T.fire && mq[2] > NEAR) {
    const s = prj(cam, mq), r = clamp(0.05 * cam.F / mq[2], 3, 60) * (1 + 0.15 * Math.sin(t * 20));
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], r * 3); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,170,80,.7)'); g.addColorStop(1, 'rgba(255,80,0,0)');
    c.fillStyle = g; c.beginPath(); c.arc(s[0], s[1], r * 3, 0, 7); c.fill(); c.restore();
  }
  if (shot === 2 && mq[2] > NEAR) { const s = prj(cam, mq); flash(c, s[0], s[1], t, T.fire, clamp(0.5 * cam.F / mq[2], 60, 420)); }
  // Geschoss
  if (u >= 0) {
    const uMin = shot === 2 ? 0 : (shot === 6 ? PATH.uX - 0.02 : PATH.uE - 0.01);
    const visEnd = shot === 2 ? PATH.uE : 1;
    if (!(shot === 2 && u >= PATH.uE && t > T.fire + 0.32)) drawProjectile(c, cam, Math.min(u, visEnd), tail, t, { uMin });
    // Eintritts-/Austrittsblitz
    const fl = (pt, t0, sz) => { const q = toCam(cam, pt); if (q[2] > NEAR) { const s = prj(cam, q); flash(c, s[0], s[1], t, t0, clamp(sz * cam.F / q[2], 40, 380)); } };
    if (shot === 2) { fl(entry, T.fire + 0.32, 0.5); const lt = t - T.fire - 0.32; if (lt > 0) { const q = toCam(cam, entry); if (q[2] > NEAR) { const s = prj(cam, q); c.save(); c.globalCompositeOperation = 'lighter'; const r = clamp(0.25 * cam.F / q[2], 10, 200) * Math.max(0, 1 - lt / 0.5); const g = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], r); g.addColorStop(0, 'rgba(255,220,160,.9)'); g.addColorStop(1, 'rgba(255,90,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(s[0], s[1], r, 0, 7); c.fill(); c.restore(); } } }
    if (shot === 5) {
      const p0 = T.c4, dur = T.c5 - T.c4;
      fl(entry, p0, 0.7);
      const tX = p0 + dur / 1.06 * 0.98; fl(exit, tX - 0.05, 0.7);
      for (let i = 0; i < OBJ.bounces.length; i++) {
        const ub = PATH.cum[i + 2] / PATH.L;
        const pr = (ub - (PATH.uE - 0.005)) / ((PATH.uX + 0.002) - (PATH.uE - 0.005));
        // Zeit, zu der u diesen Punkt passiert (io-Kurve invertieren, grob)
        let lo = 0, hi = 1; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (EASE.io(m) < pr) lo = m; else hi = m; }
        fl(OBJ.bounces[i], p0 + lo / 1.06 * dur - 0.02, 0.18);
      }
    }
    if (shot === 6) fl(exit, T.c5, 0.6);
  }
  // Kamera-Atmen
  subtitles(c, t, shot === 5 ? 1560 : 1240);
}
// POV-Tunnel ins Objekt
function tunnel(c, t) {
  const lt = t - T.c3, dur = T.c4 - T.c3;
  c.fillStyle = '#02040a'; c.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.45;
  const loop = TH.objekt === 'looping';
  c.save();
  const N = 22;
  for (let i = N; i >= 0; i--) {
    const z = ((i - lt * 14) % N + N) % N + 0.35;
    const r = 900 / z;
    if (r > 2600) continue;
    const a = clamp(1 - z / N) * 0.9;
    const rot = lt * 3.2 + z * 0.35;
    c.save(); c.translate(cx + Math.sin(z * 0.4 + lt * 3) * 30 / z * 4, cy); c.rotate(rot);
    if (!loop) {
      const sides = 8; c.beginPath();
      for (let k = 0; k <= sides; k++) { const an = k / sides * Math.PI * 2; c.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
      c.strokeStyle = `rgba(160,200,255,${a})`; c.lineWidth = Math.max(1, 14 / z); c.stroke();
      c.fillStyle = `rgba(190,215,255,${a * 0.06})`; c.fill();
      for (let k = 0; k < sides; k += 2) { const an = k / sides * Math.PI * 2; c.strokeStyle = `rgba(255,255,255,${a * 0.5})`; c.lineWidth = Math.max(1, 6 / z); c.beginPath(); c.moveTo(Math.cos(an) * r * 0.92, Math.sin(an) * r * 0.92); c.lineTo(Math.cos(an + 0.5) * r * 0.92, Math.sin(an + 0.5) * r * 0.92); c.stroke(); }
    } else {
      c.strokeStyle = `rgba(200,215,235,${a})`; c.lineWidth = Math.max(1, 16 / z);
      c.beginPath(); c.arc(0, 0, r, 0.25, Math.PI - 0.25); c.stroke();
      c.strokeStyle = `rgba(210,90,72,${a})`; c.lineWidth = Math.max(1, 26 / z);
      c.beginPath(); c.arc(0, 0, r * 1.12, 0.9, Math.PI - 0.9); c.stroke();
      c.strokeStyle = `rgba(90,110,150,${a})`; c.lineWidth = Math.max(1, 8 / z);
      c.beginPath(); c.moveTo(Math.cos(0.25) * r, Math.sin(0.25) * r); c.lineTo(Math.cos(Math.PI - 0.25) * r, Math.sin(Math.PI - 0.25) * r); c.stroke();
    }
    c.restore();
  }
  // Wirbel
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    c.beginPath();
    for (let s = 0; s < 120; s++) { const f = s / 120; const an = f * 9 + lt * 9 + k * 2.09; const rr = 30 + f * 900; c.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr); }
    c.strokeStyle = `rgba(255,130,40,${0.22})`; c.lineWidth = 10; c.stroke();
  }
  // Funken-Streaks
  const R = rng(5);
  for (let i = 0; i < 70; i++) {
    const an = R() * Math.PI * 2, sp = 0.6 + R() * 1.4, ph = R();
    const z = ((ph - lt * sp) % 1 + 1) % 1;
    const r1 = 60 / Math.max(0.04, z), r2 = 60 / Math.max(0.04, z + 0.05);
    c.strokeStyle = `rgba(255,${Math.round(160 + R() * 95)},${Math.round(80 + R() * 120)},${0.8 * (1 - z)})`; c.lineWidth = 2 + (1 - z) * 4;
    c.beginPath(); c.moveTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1); c.lineTo(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2); c.stroke();
  }
  // Geschoss vorne
  const pr = 40 + 10 * Math.sin(lt * 40);
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, pr * 4); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.2, 'rgba(255,220,170,.9)'); g.addColorStop(0.5, 'rgba(255,130,40,.4)'); g.addColorStop(1, 'rgba(255,60,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(cx, cy, pr * 4, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,240,220,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx - pr * 6, cy); c.lineTo(cx + pr * 6, cy); c.moveTo(cx, cy - pr * 3); c.lineTo(cx, cy + pr * 3); c.stroke();
  c.restore();
  vignette(c, 1);
}
// Untertitel Wort für Wort
function subtitles(c, t, y) {
  let i = -1;
  for (let k = 0; k <= 17; k++) if (t >= Ws(k)) i = k;
  if (i < 0) return;
  const raw = WD[i][0].replace(/[,:]/g, '');
  const red = i === 10 || i === 17;
  if (red) epic(c, t, { text: raw.toLowerCase(), x: W / 2, y, kind: 'play', size: 190, red: true, t0: Ws(i), stagger: 0.03, burst: true, seed: i });
  else epic(c, t, { text: raw.replace(/\./g, ''), x: W / 2, y, kind: 'anton', size: 165, t0: Ws(i), stagger: 0.012, popDur: 0.16 });
}

// ================================================================= SZENE 2: Schwarzer Text
const S2L = (() => {
  // Layout: Wörter 18..34, Montserrat 98px, Zeilen 126, x=110, y=540, Umbruch 880
  const m = mkCanvas(10, 10).getContext('2d');
  const items = []; let x = 110, y = 540;
  for (let i = 18; i <= 34; i++) {
    const isG = i === 32;
    const size = isG ? 98 * 1.18 : 98;
    m.font = isG ? FONT.play(size) : FONT.mont(size);
    const txt = WD[i][0];
    const w = m.measureText(txt).width; const sp = 98 * 0.28;
    if (x + w > 110 + 880 && x > 110) { x = 110; y += 126; }
    items.push({ i, txt, x, y, w, isG, size });
    x += w + sp;
  }
  return { items, ready: false };
})();
function relayoutS2() {
  const m = ctx; m.save(); let x = 110, y = 540;
  for (const it of S2L.items) {
    m.font = it.isG ? FONT.play(it.size) : FONT.mont(it.size);
    it.w = m.measureText(it.txt).width;
    if (x + it.w > 110 + 880 && x > 110) { x = 110; y += 126; }
    it.x = x; it.y = y; x += it.w + 98 * 0.28;
  }
  m.restore();
}
function scene2(c, t) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  const up = 60 * EASE.io(clamp((t - (T.S3 - 0.32)) / 0.3));
  c.save(); c.translate(0, -up);
  c.textBaseline = 'alphabetic';
  for (const it of S2L.items) {
    const t0 = Ws(it.i); if (t < t0) continue;
    const lt = t - t0;
    if (it.isG) {
      const s = lerp(1.9, 1, EASE.back(clamp(lt / 0.3)));
      c.save(); c.translate(it.x + it.w / 2, it.y - 35); c.scale(s, s);
      c.font = FONT.play(it.size); c.fillStyle = RED; c.shadowColor = RED; c.shadowBlur = 40; c.textAlign = 'center';
      c.fillText(it.txt, 0, 35); c.restore();
      burst(c, it.x + it.w / 2, it.y - 35, t, t0 + 0.08, 180, 3, true, 0.7);
    } else {
      const a = clamp(lt / 0.08), s = lerp(1.25, 1, EASE.out(clamp(lt / 0.16)));
      c.save(); c.globalAlpha = a; c.translate(it.x, it.y); c.scale(s, s);
      c.font = FONT.mont(it.size); c.fillStyle = '#ffffff'; c.fillText(it.txt, 0, 0); c.restore();
    }
  }
  c.restore();
}

// ================================================================= SZENE 3: Spotlight-Welt
function scene3State(t) {
  const camX = kf(t, [[T.pan1, 0], [T.pan1 + T.panDur, 1080, 'io'], [T.pan2, 1080], [T.pan2 + T.panDur, 2160, 'io']]);
  return { camX };
}
function scene3(c, t) {
  const { camX } = scene3State(t);
  const yF = 1565;
  // Figur-Weltposition
  let fx = kf(t, [[T.pan1, 380], [T.pan1 + T.panDur, 1460, 'io'], [T.pan2, 1460], [T.pan2 + T.panDur, 2540, 'io']]);
  let pose, yo = 0, figO = {};
  const fallP = clamp((t - T.S3) / (T.land - T.S3));
  if (t < T.land) { pose = P.Y; yo = lerp(-1500, 0, EASE.in(fallP)); }
  else if (t < T.land + 0.4) { pose = kf(t, [[T.land, P.crouch], [T.land + 0.12, P.crouch], [T.land + 0.4, P.stand, 'out']]); }
  else pose = P.stand;
  // Beat 4: Gegenteil A
  if (t >= T.notA - 0.1 && t < T.pan1) pose = kf(t, [[T.notA - 0.1, P.stand], [T.notA + 0.12, TH.heldA === 'karte' ? P.holdOne : P.hold, 'back']]);
  const walking1 = t >= T.pan1 && t < T.pan1 + T.panDur, walking2 = t >= T.pan2 && t < T.pan2 + T.panDur;
  if (walking1 || walking2) {
    const t0 = walking1 ? T.pan1 : T.pan2; const amt = Math.sin(clamp((t - t0) / T.panDur) * Math.PI);
    pose = walkPose((t - t0) * 17, amt);
  }
  // Beat 5: Gegenteil B
  const bX = 1080;
  let sofaX = bX + 600, chairX = bX + 540;
  if (t >= T.pan1 + T.panDur && t < T.pan2) {
    pose = P.stand;
    if (t >= T.notB - 0.12) {
      const p = EASE.io(clamp((t - (T.notB - 0.12)) / 0.35));
      if (TH.poseB === 'lie') { fx = lerp(1460, sofaX - 10, p); pose = kf(t, [[T.notB - 0.12, P.stand], [T.notB + 0.23, P.lie, 'io']]); }
      else { fx = lerp(1460, chairX + 5, p); pose = kf(t, [[T.notB - 0.12, P.stand], [T.notB + 0.23, P.sit, 'io']]); }
    }
  }
  if (t >= T.pan2 && t < T.pan2 + 0.25 && TH.poseB === 'lie') { /* aufstehen beim Losgehen */ }
  // Beat 6
  if (t >= T.pan2 + T.panDur) {
    pose = t >= T.mon ? kf(t, [[T.mon, P.stand], [T.mon + 0.35, P.slump, 'out']]) : P.stand;
  }
  // Übergang von liegen/sitzen zum Gehen (Beat 5 -> 6)
  if (t >= T.pan2 && t < T.pan2 + 0.2) {
    const fromP = TH.poseB === 'lie' ? P.lie : P.sit;
    pose = kf(t, [[T.pan2, fromP], [T.pan2 + 0.2, walkPose((t - T.pan2) * 17, 0.6), 'out']]);
    if (TH.poseB === 'lie' || true) fx = lerp(TH.poseB === 'lie' ? sofaX - 10 : chairX + 5, kf(t, [[T.pan2, 1460], [T.pan2 + T.panDur, 2540, 'io']]), EASE.out(clamp((t - T.pan2) / 0.2)));
  }
  if (t >= T.pan2 + 0.2 && t < T.pan2 + T.panDur) {
    const fromX = TH.poseB === 'lie' ? sofaX - 10 : chairX + 5;
    fx = kf(t, [[T.pan2, fromX], [T.pan2 + T.panDur, 2540, 'io']]);
  }
  const sx = fx - camX;
  spotlightBG(c, t, sx);
  c.save(); c.translate(-camX, 0);
  // Requisiten Beat 4
  const aA = 1;
  if (TH.propA === 'bett') drawBed(c, 760, yF, aA); else drawPiggy(c, 760, yF, aA);
  glitter(c, 760, yF - 120, 200, 110, t, T.A, 11);
  // Beat 5
  if (TH.propB === 'hantel') {
    drawDumbbell(c, bX + 900, yF, 1);
    drawSofa(c, sofaX, yF, 1);
    glitter(c, bX + 900, yF - 40, 140, 70, t, T.B, 12);
  } else {
    const ringing = t >= T.B - 0.3 && t < T.notB;
    drawPhoneTable(c, bX + 870, yF, t >= T.notB ? 0.45 : 1, t, ringing);
    drawChair(c, chairX, yF, 1);
    glitter(c, bX + 870, yF - 200, 120, 90, t, T.B, 12);
  }
  // Beat 6
  drawStart(c, 2160 + 760, yF, 1);
  // Figur
  const fig = figure(c, fx, yF, pose, { yo });
  // Landung: Ringwelle + Funken
  if (t >= T.land && t < T.land + 0.7) {
    const p = (t - T.land) / 0.7;
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(255,255,255,${1 - p})`; c.lineWidth = 10 * (1 - p) + 1; c.shadowColor = '#fff'; c.shadowBlur = 20;
    c.beginPath(); c.ellipse(fx, yF, 40 + 420 * EASE.out(p), (40 + 420 * EASE.out(p)) * 0.16, 0, 0, Math.PI * 2); c.stroke();
    const R = rng(77);
    for (let i = 0; i < 18; i++) { const a = -Math.PI * R(), d = 60 + 300 * EASE.out(p) * (0.5 + R()); spark(c, fx + Math.cos(a) * d, yF + Math.sin(a) * d * 0.55 + 300 * p * p, (8 + R() * 14) * (1 - p), `rgba(255,255,255,${1 - p})`); }
    c.restore();
  }
  // gehaltenes Objekt (Beat 4)
  if (t >= T.notA && t < T.pan1 + T.panDur) {
    const g = clamp((t - T.notA) / 0.25);
    const hx = TH.heldA === 'karte' ? fig.hR[0] + 10 : (fig.hL[0] + fig.hR[0]) / 2, hy = TH.heldA === 'karte' ? fig.hR[1] - 6 : (fig.hL[1] + fig.hR[1]) / 2;
    drawHeld(c, TH.heldA, hx, hy, g * (0.85 + 0.15 * Math.sin(t * 12)));
  }
  // Beat 6: Kalender
  drawCalendar(c, 2160 + 730, 905, t, T.wart, T.mon);
  // Texte (weltverankert)
  const A_X = 540, B_X = 1080 + 540, C_X = 2160 + 540;
  epic(c, t, { text: TH.A, x: A_X, y: 330, size: 170, t0: T.A, strike: T.notA });
  epic(c, t, { text: TH.notA, x: A_X, y: 520, kind: 'play', size: 200, red: true, t0: T.notA, burst: true, seed: 21 });
  epic(c, t, { text: TH.B, x: B_X, y: 330, size: 170, t0: T.B, strike: T.notB });
  epic(c, t, { text: TH.notB, x: B_X, y: 520, kind: 'play', size: 200, red: true, t0: T.notB, burst: true, seed: 22 });
  epic(c, t, { text: 'ANFANGEN.', x: C_X, y: 330, size: 190, t0: T.anf });
  mono(c, t, { text: 'DU WARTEST...', x: C_X, y: 500, t0: T.wart, size: 46 });
  c.restore();
  vignette(c, 0.9);
}

// ================================================================= SZENE 4/6: Roter Ring
const RING = { cx: 640, cy: 1075, R: 315, g0: 125, g1: 175 };
const D2R = Math.PI / 180;
function ringBG(c) {
  c.fillStyle = '#070505'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(RING.cx, RING.cy, 50, RING.cx, RING.cy, 820);
  g.addColorStop(0, 'rgba(255,45,75,0.26)'); g.addColorStop(0.5, 'rgba(255,45,75,0.08)'); g.addColorStop(1, 'rgba(255,45,75,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function drawRingTube(c, alpha = 1, grey = 0) {
  const { cx, cy, R, g0, g1 } = RING;
  const a0 = g1 * D2R, a1 = (g0 + 360) * D2R;
  c.save(); c.globalAlpha = alpha; c.lineCap = 'butt';
  const wc = mixHex('#ffffff', '#555555', grey);
  // Stützen
  c.strokeStyle = wc; c.lineWidth = 14; c.shadowColor = wc; c.shadowBlur = 14;
  for (const ang of [62, 104]) { const x = cx + Math.cos(ang * D2R) * (R + 20), y = cy + Math.sin(ang * D2R) * (R + 20); c.beginPath(); c.moveTo(x, y); c.lineTo(x, 1565); c.stroke(); }
  c.beginPath(); c.moveTo(cx - 420, 1565); c.lineTo(cx + 420, 1565); c.lineWidth = 4; c.stroke();
  c.shadowBlur = 36; c.strokeStyle = wc; c.lineWidth = 46;
  c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
  c.shadowBlur = 0; c.strokeStyle = '#000'; c.lineWidth = 30;
  c.beginPath(); c.arc(cx, cy, R, a0 - 0.012, a1 + 0.012); c.stroke();
  c.restore();
}
function ringEnd(which) { const a = (which === 'in' ? RING.g1 : RING.g0) * D2R; return [RING.cx + Math.cos(a) * RING.R, RING.cy + Math.sin(a) * RING.R]; }
// Segment: Kopf bei Winkel h (Grad, im Uhrzeigersinn ab Eintritt g1), Länge L Grad
function drawSegment(c, h, L, alpha = 1) {
  const { cx, cy, R, g0, g1 } = RING;
  const span = 360 - (g1 - g0); // sichtbarer Bogen
  const rel = ((h - g1) % 360 + 360) % 360;
  if (rel > span + 2) return;
  const head = g1 + Math.min(rel, span), tailA = g1 + Math.max(0, rel - L);
  if (head - tailA < 0.5) return;
  c.save(); c.globalAlpha = alpha; c.lineCap = 'round';
  c.strokeStyle = RED; c.lineWidth = 20; c.shadowColor = RED; c.shadowBlur = 30;
  c.beginPath(); c.arc(cx, cy, R, tailA * D2R, head * D2R); c.stroke();
  const hx = cx + Math.cos(head * D2R) * R, hy = cy + Math.sin(head * D2R) * R;
  c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 25; c.beginPath(); c.arc(hx, hy, 13, 0, 7); c.fill();
  c.restore();
}
const OMEGA = 210; // Grad pro Sekunde
function scene4(c, t) {
  ringBG(c);
  drawRingTube(c);
  const yF = 1565;
  // Figur links mit ausgestrecktem Arm zum Ringende
  const fig = figure(c, 205, yF, P.armOut, {});
  const hand = fig.hR;
  const glow = clamp((t - T.spaet[0] + 0.3) / 0.3);
  if (glow > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(hand[0], hand[1], 0, hand[0], hand[1], 60); g.addColorStop(0, `rgba(255,80,100,${0.9 * glow})`); g.addColorStop(1, 'rgba(255,45,75,0)'); c.fillStyle = g; c.beginPath(); c.arc(hand[0], hand[1], 60, 0, 7); c.fill(); c.restore(); }
  const end = ringEnd('in');
  for (let k = 0; k < 3; k++) {
    const s = T.spaet[k], lt = t - s; if (lt < 0) continue;
    const fly = 0.24;
    if (lt < fly + 0.15) {
      const p = EASE.out(clamp(lt / fly));
      const x = lerp(hand[0], end[0], p), y = lerp(hand[1], end[1], p);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = RED; c.lineWidth = 12; c.shadowColor = RED; c.shadowBlur = 30; c.lineCap = 'round';
      c.beginPath(); c.moveTo(lerp(hand[0], end[0], Math.max(0, p - 0.35)), lerp(hand[1], end[1], Math.max(0, p - 0.35))); c.lineTo(x, y); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill();
      c.restore();
      // SPÄTER-Label
      const la = lt < fly ? 1 : 1 - (lt - fly) / 0.15;
      c.save(); c.globalAlpha = la; c.font = FONT.anton(52); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = RED; c.shadowColor = RED; c.shadowBlur = 20; c.fillText('SPÄTER', x - 10, y - 52); c.restore();
      if (lt < 0.12) flash(c, hand[0], hand[1], t, s, 120);
    }
    if (lt >= fly) {
      const ll = lt - fly;
      drawSegment(c, RING.g1 + ll * OMEGA, Math.min(46, ll * 260));
    }
  }
  mono(c, t, { text: 'JEDES „SPÄTER“ IST', x: W / 2, y: 250, t0: T.jedes, size: 46, red: [[7, 15]] });
  epic(c, t, { text: 'EIN WEITERER', x: W / 2, y: 400, size: 150, t0: T.ein });
  epic(c, t, { text: TH.geschoss, x: W / 2, y: 575, kind: 'play', size: 200, red: true, t0: T.gesch, burst: true, seed: 41 });
  vignette(c, 0.8);
}

// ================================================================= SZENE 5: Menschen-Raster
const GRID = (() => {
  const cols = [165, 352, 540, 728, 915], floors = [840, 1080, 1320, 1565];
  const out = []; const R = rng(2002);
  for (let r = 3; r >= 0; r--) for (let k = 0; k < 5; k++) out.push({ x: cols[k], y: floors[r], ord: out.length });
  // 10 von 20 werden grau
  const idx = out.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  const grey = new Set(idx.slice(0, 10));
  const raise = new Set(idx.slice(4, 13));
  out.forEach((f, i) => { f.grey = grey.has(i); f.raise = raise.has(i); f.d = R() * 0.12; });
  return out;
})();
function scene5(c, t) {
  c.fillStyle = '#060606'; c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(W / 2, 1150, 100, W / 2, 1150, 900); g.addColorStop(0, 'rgba(255,255,255,0.07)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3;
  for (const y of [840, 1080, 1320, 1565]) { c.beginPath(); c.moveTo(70, y); c.lineTo(W - 70, y); c.stroke(); }
  c.restore();
  for (const f of GRID) {
    const t0 = T.S5 + 0.05 + f.ord * 0.045;
    const p = clamp((t - t0) / 0.32); if (p <= 0) continue;
    const s = EASE.back(p);
    let pose = P.stand;
    if (f.raise) pose = kf(t, [[T.handeln - 0.05, P.stand], [T.handeln + 0.15, P.armRaise, 'back'], [T.handeln + 0.6, P.armRaise], [T.handeln + 0.85, P.stand, 'io']]);
    const gp = f.grey ? clamp((t - (T.nie + f.d * 0.5)) / 0.3) : 0;
    if (gp > 0) pose = lerpV(P.stand, P.slump, EASE.out(gp));
    c.save(); c.translate(f.x, f.y); c.scale(1, s); c.translate(-f.x, -f.y);
    c.beginPath(); c.rect(f.x - 120, f.y - 260, 240, 262); c.clip();
    figure(c, f.x, f.y, pose, { sc: 0.5, col: gp > 0 ? mixHex('#ffffff', '#4a4a4a', gp) : '#ffffff', glow: lerp(24, 4, gp) });
    c.restore();
  }
  const phase2 = t >= T.fdh - 0.05;
  const a1 = 1 - clamp((t - (T.fdh - 0.12)) / 0.1);
  if (a1 > 0) {
    epic(c, t, { text: 'PSYCHOLOGEN', x: W / 2, y: 255, size: 165, t0: T.psy, alpha: a1 });
    epic(c, t, { text: 'haben das gemessen.', x: W / 2, y: 445, kind: 'play', size: 120, red: true, t0: T.hgm, burst: true, seed: 51, alpha: a1 });
  }
  if (phase2) {
    epic(c, t, { text: 'FAST DIE HÄLFTE', x: W / 2, y: 240, size: 160, red: true, t0: T.fdh });
    mono(c, t, { text: 'DIE HANDELN WOLLTEN...', x: W / 2, y: 395, t0: T.dhw, size: 44 });
    epic(c, t, { text: 'tat es nie.', x: W / 2, y: 545, kind: 'play', size: 140, t0: T.tat, burst: false });
  }
  if (t >= T.nie) burst(c, W / 2, 1200, t, T.nie, 300, 61, true, 1.2);
  mono(c, t, { text: 'SHEERAN, 2002 · 47 % DER PERSONEN MIT ABSICHT HANDELTEN NICHT', x: W / 2, y: 1815, t0: T.S5 + 0.4, size: 24, ls: 1, cps: 0.008, color: '#8a8a8a', maxW: 960 });
  vignette(c, 0.7);
}

// ================================================================= SZENE 6: Jahre
function scene6(c, t) {
  ringBG(c);
  const ringA = 1 - clamp((t - (T.zur - 0.35)) / 0.3);
  const grey = clamp((t - (T.kommen + 0.25)) / 0.5);
  if (ringA > 0) drawRingTube(c, ringA, grey);
  // Segmente
  const nSeg = Math.round(kf(t, [[T.jl - 0.05, 3], [T.dka - 0.1, 12, 'out']]));
  const gather = EASE.in(clamp((t - T.kommen) / (T.zur - 0.3 - T.kommen)));
  const span = 360 - (RING.g1 - RING.g0);
  if (ringA > 0) for (let k = 0; k < 12; k++) {
    if (k >= nSeg) continue;
    const born = k < 3 ? T.S6 - 2 : T.jl + (k - 3) * 0.06;
    const lt = t - born;
    const ph = (k * 137.5) % 360;
    let h = RING.g1 + ((ph + (t - T.S6) * OMEGA * (1 + k * 0.03)) % 360);
    const rel = ((h - RING.g1) % 360 + 360) % 360;
    const relG = lerp(Math.min(rel, span), span, gather);
    h = RING.g1 + relG;
    drawSegment(c, h, Math.min(46, lt * 260) * (1 - gather * 0.6), ringA);
  }
  // Jahreszahl
  if (ringA > 0) {
    const yr = Math.round(kf(t, [[T.jl, 2026], [T.jl + 0.75, 2030, 'out']]));
    const pulse = t >= T.jl && t < T.jl + 0.8 ? 1 + 0.06 * Math.sin((t - T.jl) * 40) : 1;
    c.save(); c.globalAlpha = ringA; c.translate(RING.cx, RING.cy); c.scale(pulse, pulse);
    c.font = FONT.anton(170); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = mixHex('#ffffff', '#666666', grey); c.shadowColor = 'rgba(255,255,255,.4)'; c.shadowBlur = 25; c.fillText(String(yr), 0, 6); c.restore();
  }
  // Text Phase 1
  const a1 = 1 - clamp((t - (T.sk - 0.1)) / 0.1);
  if (a1 > 0) {
    mono(c, t, { text: `DIE ${TH.geschossePl} TREFFEN DICH NICHT`, x: W / 2, y: 260, t0: T.dst, size: 42, alpha: a1, cps: 0.022 });
    epic(c, t, { text: 'heute.', x: W / 2, y: 430, kind: 'play', size: 210, red: true, t0: T.heute, burst: true, seed: 62, alpha: a1 });
  }
  const a2 = clamp((t - (T.sk - 0.1)) / 0.05) * (1 - clamp((t - (T.dka - 0.1)) / 0.1));
  if (a2 > 0) {
    epic(c, t, { text: 'SIE KREISEN.', x: W / 2, y: 260, size: 165, t0: T.sk, alpha: a2 });
    mono(c, t, { text: 'LEISE...', x: W / 2, y: 410, t0: T.leise, size: 46, alpha: a2 });
    epic(c, t, { text: 'jahrelang.', x: W / 2, y: 560, kind: 'play', size: 175, red: true, t0: T.jl, burst: true, seed: 63, alpha: a2 });
  }
  const a3 = clamp((t - (T.dka - 0.1)) / 0.05) * (1 - clamp((t - (T.als - 0.1)) / 0.12));
  if (a3 > 0) mono(c, t, { text: 'DANN KOMMEN SIE ALLE', x: W / 2, y: 300, t0: T.dka, size: 48, red: [[16, 20]], alpha: a3, cps: 0.022 });
  // ZURÜCK + Leuchtstreifen
  if (t >= T.zur - 0.05) {
    const za = 1 - clamp((t - (T.als + 0.15)) / 0.15);
    // Streifen nach oben
    const R = rng(66);
    c.save(); c.globalCompositeOperation = 'lighter';
    const conv = EASE.in(clamp((t - T.als) / (T.haette - T.als)));
    for (let i = 0; i < 14; i++) {
      const x0 = 120 + R() * 840, sp = 1800 + R() * 1400, d = R() * 0.25;
      const lt = t - T.zur - d; if (lt < 0) continue;
      const yTop = 1900 - lt * sp;
      const x = lerp(x0, W / 2, conv), yt = lerp(yTop, 1000, conv);
      const len = 380 + R() * 300;
      const a = (1 - clamp((t - T.haette) / 0.1)) * 0.9;
      if (a <= 0) continue;
      const g = c.createLinearGradient(0, yt, 0, yt + len);
      g.addColorStop(0, `rgba(255,120,140,${a})`); g.addColorStop(1, 'rgba(255,45,75,0)');
      c.strokeStyle = g; c.lineWidth = 6 + R() * 8; c.shadowColor = RED; c.shadowBlur = 20;
      c.beginPath(); c.moveTo(x, yt); c.lineTo(lerp(x0, W / 2, conv * 0.7), yt + len); c.stroke();
    }
    c.restore();
    if (za > 0) epic(c, t, { text: 'ZURÜCK.', x: W / 2, y: 1000, size: 260, t0: T.zur, burst: true, seed: 64, alpha: za, red: false });
    mono(c, t, { text: 'ALS...', x: W / 2, y: 640, t0: T.als, size: 50, alpha: 1 - clamp((t - (T.haette + 0.05)) / 0.1) });
  }
  if (t >= T.haette - 0.02) {
    for (let k = 0; k < 3; k++) burst(c, W / 2, 1000, t, T.haette + k * 0.12, 260 + k * 60, 70 + k, true, 1.4 - k * 0.2);
    epic(c, t, { text: '„hätte ich', x: W / 2, y: 900, kind: 'play', size: 200, red: true, t0: T.haette, seed: 71 });
    epic(c, t, { text: 'doch nur.“', x: W / 2, y: 1120, kind: 'play', size: 200, red: true, t0: T.doch, seed: 72 });
  }
  vignette(c, 0.8);
}

// ================================================================= SZENE 7: Finale
function scene7(c, t) {
  const yF = 1565, fx = 400;
  spotlightBG(c, t, fx);
  const pose = kf(t, [[T.S7, P.stand], [T.ekz + 0.25, P.stand], [T.ekz + 0.6, P.armUp, 'back']]);
  const fig = figure(c, fx, yF, pose, {});
  const hand = fig.hR;
  const glow = clamp((t - (T.ekz + 0.4)) / 0.5) * (0.85 + 0.15 * Math.sin(t * 14)) + (t > T.hit ? 0.6 * Math.exp(-(t - T.hit) / 0.5) : 0);
  if (glow > 0) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(hand[0], hand[1], 0, hand[0], hand[1], 110); g.addColorStop(0, `rgba(255,120,140,${Math.min(1, glow)})`); g.addColorStop(0.35, `rgba(255,45,75,${0.6 * glow})`); g.addColorStop(1, 'rgba(255,45,75,0)');
    c.fillStyle = g; c.beginPath(); c.arc(hand[0], hand[1], 110, 0, 7); c.fill(); c.restore();
  }
  // Geschoss als roter Streifen von links in die Hand
  const fly0 = T.hit - 0.32;
  if (t >= fly0 && t < T.hit + 0.08) {
    const p = EASE.in(clamp((t - fly0) / 0.32));
    const sx0 = -200, sy0 = hand[1] + 260;
    const x = lerp(sx0, hand[0], p), y = lerp(sy0, hand[1], p);
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const g = c.createLinearGradient(lerp(sx0, x, 0.2), lerp(sy0, y, 0.2), x, y);
    g.addColorStop(0, 'rgba(255,45,75,0)'); g.addColorStop(1, 'rgba(255,120,140,1)');
    c.strokeStyle = g; c.lineWidth = 16; c.shadowColor = RED; c.shadowBlur = 30;
    c.beginPath(); c.moveTo(lerp(sx0, x, 0.2), lerp(sy0, y, 0.2)); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.restore();
  }
  burst(c, hand[0], hand[1], t, T.hit, 200, 81, true, 1.0);
  burst(c, hand[0], hand[1], t, T.hit + 0.16, 260, 82, true, 1.3);
  flash(c, hand[0], hand[1], t, T.hit, 260);
  mono(c, t, { text: 'ES KOMMT NUR ZURÜCK...', x: W / 2, y: 290, t0: T.ekz, size: 46 });
  epic(c, t, { text: 'WEIL DU ES', x: W / 2, y: 450, size: 165, t0: T.wde });
  epic(c, t, { text: TH.verb, x: W / 2, y: 640, kind: 'play', size: 150, red: true, t0: T.verb, burst: true, seed: 91 });
  vignette(c, 0.9);
}

// ================================================================= Haupt-Render
const SCENES = [
  { t0: 0, f: scene1 }, { t0: T.S2, f: scene2 }, { t0: T.S3, f: scene3 }, { t0: T.S4, f: scene4 },
  { t0: T.S5, f: scene5 }, { t0: T.S6, f: scene6 }, { t0: T.S7, f: scene7 },
];
function sceneIndex(t) { let i = 0; for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].t0) i = k; return i; }
const BA = mkCanvas(W, H), BX = BA.getContext('2d');
const BB = mkCanvas(W, H), BBX = BB.getContext('2d');
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const [sx, sy] = shake(t);
  // Blur-Wisch?
  let wipe = null;
  for (const wt of WIPES) if (t >= wt - WIPE / 2 && t < wt + WIPE / 2) wipe = wt;
  ctx.save(); ctx.translate(sx, sy);
  if (wipe !== null) {
    const p = (t - (wipe - WIPE / 2)) / WIPE;
    const iNew = sceneIndex(wipe + 0.001), iOld = iNew - 1;
    for (const [cnv, cx, idx, tt] of [[BA, BX, iOld, Math.min(t, wipe - 0.001)], [BB, BBX, iNew, Math.max(t, wipe)]]) {
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.filter = 'none';
      cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
      SCENES[idx].f(cx, tt);
    }
    const e = EASE.io(p);
    ctx.save(); ctx.filter = `blur(${Math.round(e * 34)}px)`; ctx.globalAlpha = 1 - e * 0.6; ctx.drawImage(BA, 0, -e * H * 0.55); ctx.restore();
    ctx.save(); ctx.filter = `blur(${Math.round((1 - e) * 34)}px)`; ctx.globalAlpha = Math.min(1, 0.3 + e); ctx.drawImage(BB, 0, (1 - e) * H * 0.55); ctx.restore();
  } else {
    SCENES[sceneIndex(t)].f(ctx, t);
  }
  ctx.restore();
  // Abblende
  const fade = clamp((t - (T.end - 1.2)) / 1.2);
  if (fade > 0) { ctx.fillStyle = `rgba(0,0,0,${fade})`; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- Ton-Ereignisse (für audio.py)
function getEvents() {
  const ev = [];
  const E = (t, s, g = 1) => ev.push({ t: +t.toFixed(3), s, g });
  E(T.fire - 0.02, 'shot', 1.0); E(T.fire + 0.05, 'travel', 0.7);
  for (const c of [T.c1, T.c2, T.c3, T.c4, T.c5]) E(c - 0.12, 'whoosh', 0.55);
  E(T.S2 - 0.1, 'whoosh', 0.35);
  for (let i = 18; i <= 34; i++) E(Ws(i), 'click', i === 32 ? 0.9 : 0.55);
  E(Ws(32), 'pop', 0.8);
  E(T.land, 'impact', 1.0);
  E(T.pan1 - 0.05, 'whoosh', 0.5); E(T.pan2 - 0.05, 'whoosh', 0.5);
  for (const w of WIPES) E(w - 0.18, 'whoosh', 0.6);
  for (const tt of [Ws(10), Ws(17), T.A, T.notA, T.B, T.notB, T.anf, T.ein, T.gesch, T.psy, T.hgm, T.fdh, T.tat, T.heute, T.sk, T.jl, T.wde, T.verb]) E(tt, 'pop', 0.6);
  E(T.wart, 'pop', 0.4); E(T.mon, 'click', 1.0); E(T.mon + 0.1, 'pop', 0.7);
  for (const s of T.spaet) E(s, 'zap', 0.75);
  E(T.nie, 'impact', 0.9);
  E(T.zur, 'riser_end', 0.9); E(T.zur, 'pop', 0.7);
  E(T.haette, 'impact', 1.0);
  E(T.hit, 'impact', 1.0); E(T.hit, 'zap', 0.5);
  return ev.sort((a, b) => a.t - b.t);
}

// ---------------------------------------------------------------- Bereit
window.kf = kf;
window.render = render;
window.getEvents = getEvents;
window.DURATION = T.end;
window.TIMES = T;
window.ready = (async () => {
  const sample = 'AÄÖÜßäöü„“…·%0123 abc';
  await Promise.all([FONT.anton(80), FONT.play(80), FONT.mono(40), FONT.mont(80)].map(f => document.fonts.load(f, sample)));
  await document.fonts.ready;
  relayoutS2();
  return true;
})();
})();
