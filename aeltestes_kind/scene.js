/* =========================================================
   „Das älteste Kind“ – Szenen (nutzt engine.js)
   Typografie wie im Original: Montserrat, kleine weiße Kopfzeile
   (Buchstabe für Buchstabe), große Zeile zoomt weich ein, rote
   Zeilen mit Glow + rotem Kreis-Burst. Ruhige, fließende Bewegungen.
   ========================================================= */
const HX = 88, HY = 330, BY = 452, BY2 = 560, RIGHT = W - 88;
const POS = [330, 640, 850], SC = [1, 0.74, 0.57]; // ältestes, mittleres, jüngstes Kind

/* ---------- Text-Bausteine ---------- */
// Kopfzeile: Wörter [text, t0, farbe] – jeder Buchstabe blendet weich ein
function header(words, x, y, t, o = {}) {
  let size = o.size || 54;
  ctx.save(); ctx.font = `800 ${size}px M`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let total = words.reduce((s, w, i) => s + ctx.measureText(w[0] + (i < words.length - 1 ? ' ' : '')).width, 0);
  const maxW = W - 2 * HX; if (total > maxW) { size *= maxW / total; ctx.font = `800 ${size}px M`; total = maxW; }
  let cx = o.align === 'center' ? x - total / 2 : x;
  for (const [str, t0, col] of words) {
    const chars = [...str + ' '];
    for (let i = 0; i < chars.length; i++) {
      const p = E.out(clamp((t - t0 - i * 0.022) / 0.16)), cw = ctx.measureText(chars[i]).width;
      if (p > 0 && chars[i] !== ' ') {
        ctx.save(); ctx.globalAlpha *= p; if (p < 1) ctx.filter = `blur(${(1 - p) * 6}px)`;
        const c = col === 'red' ? RED : col === 'grey' ? '#7d7d84' : '#fff';
        ctx.fillStyle = c; ctx.shadowColor = col === 'red' ? RED_GLOW : 'rgba(255,255,255,0.35)'; ctx.shadowBlur = col === 'red' ? 22 : 8;
        ctx.fillText(chars[i], cx + (1 - p) * 10, y); ctx.restore();
      }
      cx += cw;
    }
  }
  ctx.restore();
}
// große Zeile: zoomt aus Unschärfe herein; rot mit Glow + Burst
function bigLine(str, x, y, t, t0, o = {}) {
  if (t < t0) return;
  const lt = t - t0, red = o.color === 'red';
  let size = o.size || 112; ctx.save(); ctx.font = `900 ${size}px M`;
  let tw = ctx.measureText(str).width; const maxW = o.maxW || (W - 150);
  if (tw > maxW) { size *= maxW / tw; tw = maxW; }
  const p = E.out(clamp(lt / 0.32));
  const cx = o.align === 'center' ? x : x + tw / 2;
  ctx.translate(cx, y); const sc = lerp(o.from || 1.85, 1, p); ctx.scale(sc, sc);
  ctx.globalAlpha *= clamp(p * 1.6);
  if (p < 1) ctx.filter = `blur(${(1 - p) * 14}px)`;
  ctx.font = `900 ${size}px M`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = red ? RED : '#fff';
  ctx.shadowColor = red ? 'rgba(255,35,65,0.95)' : 'rgba(255,255,255,0.4)'; ctx.shadowBlur = red ? 34 : 18;
  ctx.fillText(str, 0, 0);
  if (red) { ctx.shadowBlur = 10; ctx.fillText(str, 0, 0); }
  ctx.restore();
  if (red && o.burst !== false) burst(cx + (o.bx || 0), y + (o.by ?? 4), lt - 0.12, o.burstR || 150);
}
function subLine(str, x, y, t, t0, o = {}) {
  if (t < t0) return; const n = str.length, k = clamp((t - t0) / Math.max(0.15, n * 0.025));
  ctx.save(); ctx.font = `700 ${o.size || 44}px M`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = o.color || '#fff';
  ctx.shadowColor = 'rgba(255,255,255,0.3)'; ctx.shadowBlur = 8; ctx.globalAlpha *= clamp((t - t0) / 0.15);
  ctx.fillText(str.slice(0, Math.ceil(k * n)), x, y); ctx.restore();
}
// Text ausblenden (weich, mit Unschärfe) – fn zeichnet den Textblock
function fadeBlock(t, t1, fn, d = 0.25) {
  const k = prog(t, t1, t1 + d, 'io'); if (k >= 1) return;
  ctx.save(); ctx.globalAlpha *= 1 - k; if (k > 0) ctx.filter = `blur(${k * 12}px)`; fn(); ctx.restore();
}
// Sprechblase
function bubble(x, y, str, t, t0, o = {}) {
  if (t < t0) return; const p = clamp((t - t0) / 0.3), s = E.back(p) * (o.s || 1);
  const size = o.size || 30; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= clamp(p * 2) * (o.alpha ?? 1);
  ctx.font = `800 ${size}px M`; const tw = ctx.measureText(str).width, w = tw + size * 1.1, h = size * 1.75;
  ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.6)'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 12); ctx.fill();
  ctx.beginPath(); const tx = (o.tail || 0) * w * 0.3; ctx.moveTo(tx - 10, h / 2 - 1); ctx.lineTo(tx + 10, h / 2 - 1); ctx.lineTo(tx - 4, h / 2 + 16); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 2);
  ctx.restore();
}
function typingDots(x, y, t, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 8;
  for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(t * 9 - i * 0.9)); ctx.globalAlpha = a * (0.45 + 0.55 * b); ctx.beginPath(); ctx.arc(x + (i - 1) * 16, y - b * 5, 5.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
// Glühbirne über dem Kopf
function bulb(x, y, t, t0) {
  if (t < t0) return; const p = E.back(clamp((t - t0) / 0.35)), lt = t - t0;
  ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 120); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-11, 22, 22, 14);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42, r0 = 40, r1 = 54 + 4 * Math.sin(lt * 6 + i); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
  const tw = (lt % 1.2); sparkles(x, y - 10, tw);
}
// Leuchtende Figur mit Bodenhalo
function kid(i, pose, o = {}) {
  return figure(o.x ?? POS[i], o.y ?? GROUND, pose, { s: SC[i], f: o.f || 1, alpha: o.alpha, col: o.col, glow: o.glow, glowCol: o.glowCol });
}
const STAND = POSE.stand;
function breathe(t, ph = 0) { return { ...STAND, lean: Math.sin(t * 1.6 + ph) * 1.2 }; }
function softGlow(x, y, r, a = 0.18, col = '255,255,255') {
  const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function cone(alpha = 1) { spotlight(540, alpha, 440); }

/* ---------- Szene 1: Das älteste Kind ---------- */
function s1(t) {
  darkBg(); stars(t, 0.6); softGlow(540, 1250, 700, 0.12); groundLine();
  header([['DAS', 0.12], ['ÄLTESTE', 0.3, 'red'], ['KIND', 0.64]], HX, HY, t);
  bigLine('AM KLÜGSTEN.', HX, BY, t, 1.24, { color: '#fff', size: 128 });
  burst(540, BY, t - 1.36, 170);
  const g = prog(t, 1.24, 1.7, 'out'); if (g > 0) softGlow(POS[0], GROUND - 250, 330, 0.22 * g);
  const h = kid(0, breathe(t)); kid(1, breathe(t, 1)); kid(2, breathe(t, 2));
  bulb(h.head[0], h.head[1] - 150, t, 1.24);
}
/* ---------- Szene 2: Geschwister tippen ---------- */
function s2(t) {
  darkBg(); stars(t, 0.6); softGlow(540, 1250, 700, 0.1); groundLine();
  header([['DEINE', 2.86], ['JÜNGEREN', 3.06], ['GESCHWISTER', 3.4]], HX, HY, t);
  bigLine('TIPPEN SCHON …', HX, BY, t, 3.84, { color: 'red', size: 118 });
  kid(0, breathe(t));
  const ph = { ...POSE.phone, head: 30 + Math.sin(t * 3) * 2 };
  const a = kid(1, ph), b = kid(2, ph);
  // kleine Handys
  for (const k of [a, b]) { ctx.save(); ctx.fillStyle = '#fff'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.roundRect(k.hand[0] - 4, k.hand[1] - 22, 16, 28, 4); ctx.fill(); ctx.restore(); }
  typingDots(a.head[0] + 10, a.head[1] - 70, t, 1 - prog(t, 4.25, 4.4));
  typingDots(b.head[0] + 10, b.head[1] - 60, t, 1 - prog(t, 4.7, 4.85));
  bubble(a.head[0] - 30, a.head[1] - 110, 'NIE IM LEBEN', t, 4.3, { tail: 0.4 });
  bubble(a.head[0] + 90, a.head[1] - 200, 'CAP', t, 4.55);
  bubble(b.head[0] + 20, b.head[1] - 90, '??', t, 4.75);
}
/* ---------- Szene 3: Spotlight – Fragen ---------- */
function wifiCard(x, y, t0, t) {
  const p = E.back(clamp((t - t0) / 0.4)); if (p <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.08); ctx.scale(p, p);
  ctx.fillStyle = '#ece8e2'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(-150, -85, 300, 170, 16); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-85, -2, 16 + i * 18, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); }
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-85, -2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.font = '900 44px M'; ctx.textBaseline = 'middle'; ctx.fillText('WLAN', -30, -30);
  ctx.fillStyle = RED; for (let i = 0; i < 6; i++) { const a = clamp((t - t0 - 0.3 - i * 0.07) / 0.1); if (a > 0) { ctx.beginPath(); ctx.arc(-20 + i * 28, 35, 8 * a, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}
function worksheet(x, y, t, t0) {
  const p = E.out(clamp((t - t0) / 0.35)); if (p <= 0) return;
  ctx.save(); ctx.translate(x, y + (1 - p) * 60); ctx.globalAlpha *= p;
  ctx.fillStyle = '#f3f1ed'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(-160, -150, 320, 230, 10); ctx.fill();
  ctx.shadowBlur = 0; ctx.strokeStyle = '#b9b9c2'; ctx.lineWidth = 4;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-125, -50 + i * 34); ctx.lineTo(125, -50 + i * 34); ctx.stroke(); }
  // Kritzel-Linie, die geschrieben wird
  const w = clamp((t - t0 - 0.2) / 0.6); ctx.strokeStyle = '#222'; ctx.lineWidth = 5; ctx.beginPath();
  for (let i = 0; i <= 40 * w; i++) { const xx = -125 + i * 4.2, yy = -105 + Math.sin(i * 0.9) * 9; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  // roter Haken
  const c = clamp((t - t0 - 0.85) / 0.25); if (c > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = RED; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(60, 20); const k1 = clamp(c * 2), k2 = clamp(c * 2 - 1); ctx.lineTo(60 + 25 * k1, 20 + 25 * k1); if (k2 > 0) ctx.lineTo(85 + 55 * k2, 45 - 75 * k2); ctx.stroke(); }
  ctx.restore();
}
function s3(t) {
  darkBg(); stars(t, 0.5); cone(); groundLine();
  // a) Aber denk mal darüber nach
  if (t < 6.3) fadeBlock(t, 6.08, () => { bigLine('ABER DENK MAL', 540, BY, t, 5.14, { align: 'center', size: 116 }); bigLine('DARÜBER NACH.', 540, BY + 118, t, 5.56, { color: 'red', align: 'center', size: 116 }); });
  // b) WLAN
  if (t >= 6.2 && t < 7.95) fadeBlock(t, 7.72, () => { header([['WER', 6.26], ['KANNTE', 6.46], ['DAS', 6.8]], HX, HY, t); bigLine('WLAN-PASSWORT?', HX, BY, t, 6.96, { color: 'red' }); });
  // c) Hausaufgaben
  if (t >= 7.85 && t < 10.5) fadeBlock(t, 10.25, () => { header([['WER', 7.88], ['HAT', 8.04], ['DEINE', 8.14]], HX, HY, t); bigLine('HAUSAUFGABEN', HX, BY, t, 8.32, { color: 'red' }); subLine('gemacht, als Mama nicht konnte?', HX, BY + 95, t, 8.86); });
  // d) Warum
  if (t >= 10.4) { header([['WER', 10.44], ['HATTE', 10.62], ['AUF', 10.82], ['JEDES', 11.02]], HX, HY, t); bigLine('WARUM EINE ANTWORT?', HX, BY, t, 11.3, { color: 'red' }); }
  // Figuren + Requisiten
  const raise = kf(t, [[6.7, 0], [7.0, 1, 'out'], [7.6, 1], [7.85, 0, 'io']]);
  const carry = kf(t, [[8.0, 0], [8.3, 1, 'out'], [10.1, 1], [10.35, 0, 'io']]);
  const point = kf(t, [[10.5, 0], [10.8, 1, 'out']]);
  let p0 = breathe(t);
  if (raise > 0) p0 = lerpObj(p0, { ...STAND, aRs: 165, aRe: 10, aLs: -6 }, raise);
  if (carry > 0) p0 = lerpObj(p0, { ...STAND, aRs: 150, aRe: 25, aLs: -150, aLe: -25, head: 4 }, carry);
  if (point > 0) p0 = lerpObj(p0, { ...POSE.point, aRs: 88 }, point);
  const h = kid(0, p0); kid(1, breathe(t, 1)); kid(2, breathe(t, 2));
  if (t >= 6.7 && t < 7.9) { ctx.save(); ctx.globalAlpha *= 1 - prog(t, 7.7, 7.9); wifiCard(h.hand[0] + 70, h.hand[1] - 90, 6.85, t); ctx.restore(); }
  if (t >= 8.1 && t < 10.4) { ctx.save(); ctx.globalAlpha *= 1 - prog(t, 10.15, 10.4); worksheet(h.head[0] + 15, h.head[1] - 190, t, 8.2); ctx.restore(); }
  if (t >= 10.5) {
    bulb(h.head[0] - 20, h.head[1] - 150, t, 10.62);
    const m = { head: [POS[1], GROUND - 270 * SC[1] / 0.74 * 0.74 - 230] }, s = [POS[2], GROUND - 300];
    bubble(POS[1] + 10, GROUND - 400, 'WARUM?', t, 11.3, { tail: -0.3 });
    bubble(POS[2] + 30, GROUND - 320, 'WARUM??', t, 11.62, { size: 26 });
    bubble(POS[1] + 120, GROUND - 500, 'ABER WARUM?', t, 11.95, { size: 28 });
  }
}
/* ---------- Szene 4: Norwegen – 250.000 ---------- */
const GRID = { cols: 20, rows: 11, x0: 105, y0: 840, dx: 46.5, dy: 44 };
function tinyFig(x, y, a, col = '#fff') {
  ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 25, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - 3.5, y - 18, 7, 17, 3); ctx.fill();
}
function s4(t) {
  darkBg(); stars(t, 0.5); cone(0.75);
  header([['NORWEGEN', 12.34, 'red'], ['TESTETE', 12.66]], HX, HY, t);
  subLine('fast', HX, HY + 72, t, 12.82);
  bigLine('JUNGE MÄNNER.', HX, HY + 160, t, 14.24, { size: 66, from: 1.4 });
  const k = E.io(prog(t, 13.0, 14.25)), n = Math.round(250000 * k);
  ctx.save(); ctx.font = '900 112px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 20;
  ctx.globalAlpha = prog(t, 12.4, 12.7); ctx.fillText(n.toLocaleString('de-DE'), 540, 700 + (t > 13 ? 0 : 0)); ctx.restore();
  const total = GRID.cols * GRID.rows, shown = lerp(GRID.cols, total, k);
  ctx.save(); ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 6;
  for (let i = 0; i < total; i++) {
    const a = clamp((shown - i) / 6) * prog(t, 12.3 + (i % GRID.cols) * 0.012, 12.6 + (i % GRID.cols) * 0.012);
    if (a <= 0) continue; const c = i % GRID.cols, r = Math.floor(i / GRID.cols);
    tinyFig(GRID.x0 + c * GRID.dx, GRID.y0 + r * GRID.dy + 30, a);
  }
  ctx.restore();
}
/* ---------- Szene 5: Balkendiagramm ---------- */
const BAR = { base: 1500, xs: [300, 540, 780], w: 190, h: [740, 470, 330], v: [103, 101, 100] };
function bars(t, starts, o = {}) {
  ctx.save();
  // Achse
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(150, BAR.base); ctx.lineTo(930, BAR.base); ctx.stroke();
  const labels = ['ÄLTESTE', '2.', '3.'];
  ctx.font = '800 30px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
  labels.forEach((l, i) => ctx.fillText(l, BAR.xs[i], BAR.base + 40));
  ctx.font = '700 26px M'; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillText('DURCHSCHNITTS-IQ · NORWEGEN', 540, BAR.base + 100);
  ctx.restore();
  starts.forEach((s, i) => {
    const p = E.out(prog(t, s, s + 0.7)); if (p <= 0) return;
    const h = BAR.h[i] * p, x = BAR.xs[i] - BAR.w / 2, red = i === 0;
    ctx.save(); ctx.globalAlpha *= o.dim ? 0.45 : 1;
    ctx.fillStyle = red ? (o.dim ? '#7a1424' : RED) : (o.dim ? '#8b8b90' : '#fff');
    ctx.shadowColor = red ? 'rgba(255,40,70,0.8)' : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = o.dim ? 0 : 26;
    ctx.beginPath(); ctx.roundRect(x, BAR.base - h, BAR.w, h, [8, 8, 0, 0]); ctx.fill();
    ctx.shadowBlur = red ? 16 : 6; ctx.font = '900 40px M'; ctx.textAlign = 'center'; ctx.fillStyle = red ? RED : '#fff';
    ctx.fillText(String(Math.round(lerp(90, BAR.v[i], p))), BAR.xs[i], BAR.base - h - 36);
    ctx.restore();
    if (red && !o.dim) sparkles(BAR.xs[i] - 20, BAR.base - h - 70, (t - s - 0.5) % 1.6);
  });
}
function s5(t) {
  darkBg(); stars(t, 0.45); cone(0.6);
  const dim = prog(t, 20.12, 20.5);
  if (t < 20.2) fadeBlock(t, 19.98, () => { header([['DIE', 15.36], ['ÄLTESTEN', 15.48]], HX, HY, t); bigLine('HÖCHSTE WERTE.', HX, BY, t, 16.36, { color: 'red' }); });
  if (t >= 20.05) { header([['ABER', 20.12], ['JETZT', 20.3], ['KOMMT', 20.58]], HX, HY, t); bigLine('DAS VERRÜCKTE.', HX, BY, t, 20.9, { color: 'red' }); }
  ctx.save(); if (dim > 0) ctx.filter = `brightness(${1 - dim * 0.5}) saturate(${1 - dim * 0.6})`;
  bars(t, [15.55, 17.2, 18.38]);
  ctx.restore();
}
/* ---------- Szene 6: Nicht zuerst geboren – aber als Älteste aufgewachsen ---------- */
const PED = [[250, 1590], [560, 1590]];
function pedestal(x, y, label, red = 0) {
  ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = red > 0 ? `rgba(255,${lerp(255, 45, red)},${lerp(255, 75, red)},1)` : '#fff';
  ctx.shadowColor = red > 0 ? RED : '#fff'; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.ellipse(x, y, 125, 24, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.font = '800 28px M'; ctx.textAlign = 'center'; ctx.fillStyle = ctx.strokeStyle; ctx.shadowBlur = 8; ctx.fillText(label, x, y + 58);
  ctx.restore();
}
function ghostFig(x, y, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.setLineDash([12, 10]);
  ctx.beginPath(); ctx.roundRect(x - 50, y - 330, 100, 330, [50, 50, 8, 8]); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '900 64px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillText('?', x, y - 180); ctx.restore();
}
function s6(t) {
  const red = prog(t, 24.25, 24.75, 'io');
  ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, W, H); if (red > 0) { ctx.save(); ctx.globalAlpha = red; redBgAt(PED[0][0], 1300); ctx.restore(); }
  if (red < 1) { ctx.save(); ctx.globalAlpha = 1 - red; softGlow(540, 1250, 700, 0.1); ctx.restore(); }
  stars(t, 0.5); groundLine(GROUND + 10, 0, W, 0.6);
  // Text
  if (t < 24.4) fadeBlock(t, 24.15, () => {
    header([['SOGAR', 21.52], ['KINDER,', 21.78], ['DIE', 22.24]], HX, HY, t);
    bigLine('NICHT ALS ERSTE GEBOREN,', HX, BY, t, 22.36, { size: 100 });
    subLine('aber aufgewachsen', HX, BY + 92, t, 23.94);
  });
  if (t >= 24.3) { bigLine('ALS ÄLTESTE', HX, HY + 20, t, 24.3, { color: 'red', size: 100 }); bigLine('SCHNITTEN GENAUSO GUT AB.', HX, HY + 130, t, 25.72, { size: 74, from: 1.4 }); }
  // Podeste + Figuren
  pedestal(PED[0][0], PED[0][1], red > 0.5 ? 'DAS ÄLTESTE' : '1.', red);
  pedestal(PED[1][0], PED[1][1], '2.');
  ghostFig(PED[0][0], PED[0][1] - 4, 1 - prog(t, 24.0, 24.4));
  const wk = prog(t, 23.95, 24.6, 'io'), x = lerp(PED[1][0], PED[0][0], wk);
  const ps = wk > 0 && wk < 1 ? walkPose(t * 11) : breathe(t);
  const f = figure(x, PED[0][1] - 4, ps, { s: 0.92, f: wk > 0 && wk < 1 ? -1 : 1 });
  if (t >= 24.3) { burst(x, f.head[1] + 140, t - 24.3, 230); sparkles(x - 10, f.head[1] - 30, (t - 24.3) % 1.4); }
  // Vergleichsbalken rechts
  if (t >= 25.6) {
    const a = prog(t, 25.6, 25.9);
    const p1 = E.out(prog(t, 25.7, 26.3)), p2 = E.out(prog(t, 26.0, 26.9));
    const base = 1480, hh = 520, xs = [735, 905];
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(650, base); ctx.lineTo(990, base); ctx.stroke();
    [[p1, '#fff', 'ERST-', 'GEBOREN'], [p2, RED, 'ALS ÄLTESTE', 'AUFGEWACHSEN']].forEach(([p, c, l1, l2], i) => {
      ctx.save(); ctx.fillStyle = c; ctx.shadowColor = c === RED ? RED_GLOW : 'rgba(255,255,255,0.5)'; ctx.shadowBlur = 22;
      ctx.beginPath(); ctx.roundRect(xs[i] - 62, base - hh * p, 124, hh * p, [6, 6, 0, 0]); ctx.fill();
      ctx.font = '900 36px M'; ctx.textAlign = 'center'; ctx.shadowBlur = 8; ctx.fillText(String(Math.round(lerp(95, 103, p))), xs[i], base - hh * p - 30);
      ctx.font = '800 21px M'; ctx.fillStyle = '#fff'; ctx.shadowBlur = 0; ctx.fillText(l1, xs[i], base + 32); ctx.fillText(l2, xs[i], base + 58); ctx.restore();
    });
    ctx.restore();
  }
}
function redBgAt(x, y) {
  ctx.fillStyle = '#080405'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(x, y, 30, x, y, 1000); g.addColorStop(0, 'rgba(150,14,34,0.7)'); g.addColorStop(0.4, 'rgba(80,8,20,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
/* ---------- Szene 7: Nicht die Geburt – die Aufgabe ---------- */
function s7(t) {
  darkBg(); stars(t, 0.5); groundLine();
  header([['ES', 27.02], ['LIEGT', 27.14], ['NICHT', 27.54], ['AN', 27.78], ['DER', 27.86], ['GEBURT.', 27.98, 'grey']], HX, HY, t, { size: 50 });
  bigLine('AN DER AUFGABE.', HX, BY, t, 28.94, { color: 'red' });
  // Karte „Geburtsreihenfolge“
  const fl = Math.sin(t * 1.4) * 8;
  ctx.save(); ctx.translate(250, 1120 + fl); ctx.rotate(-0.1); const cp = E.back(prog(t, 26.95, 27.4)); ctx.scale(cp, cp);
  ctx.fillStyle = '#ece8e2'; ctx.shadowColor = 'rgba(255,255,255,0.45)'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(-160, -95, 320, 190, 14); ctx.fill();
  ctx.shadowBlur = 0; ctx.fillStyle = '#111'; ctx.font = '900 38px M'; ctx.textAlign = 'center'; ctx.fillText('GEBURTS-', 0, -40); ctx.font = '800 26px M'; ctx.fillText('REIHENFOLGE', 0, 0);
  ctx.fillStyle = '#9a9aa3'; ctx.fillRect(-110, 34, 220, 10); ctx.fillRect(-110, 58, 150, 10);
  const x = prog(t, 28.3, 28.6, 'out');
  if (x > 0) { ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.shadowColor = RED; ctx.shadowBlur = 18; ctx.beginPath(); ctx.moveTo(-130, -80); ctx.lineTo(-130 + 260 * clamp(x * 2), -80 + 160 * clamp(x * 2)); ctx.stroke(); if (x > 0.5) { ctx.beginPath(); ctx.moveTo(130, -80); ctx.lineTo(130 - 260 * clamp(x * 2 - 1), -80 + 160 * clamp(x * 2 - 1)); ctx.stroke(); } }
  ctx.restore();
  const f = figure(780, GROUND, breathe(t), { s: 0.95, f: -1 });
  // Abzeichen „DIE AUFGABE“
  const b = E.back(prog(t, 29.16, 29.45));
  if (b > 0) { ctx.save(); ctx.translate(780, f.head[1] + 150); ctx.scale(b, b); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.beginPath(); ctx.roundRect(-82, -24, 164, 48, 10); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = '900 24px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DIE AUFGABE', 0, 2); ctx.restore(); burst(780, f.head[1] + 150, t - 29.2, 120); }
}
/* ---------- Szene 8: Lehrer der Familie ---------- */
function board(t) {
  const x0 = 110, y0 = 880, w = 470, h = 300;
  ctx.save(); ctx.fillStyle = '#0d1a14'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.shadowColor = 'rgba(255,255,255,0.7)'; ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 8); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  // Kreide: 7 × 8 = 56
  const s1 = '7 × 8', s2 = ' = 56'; ctx.font = '800 56px M'; ctx.fillStyle = '#f4f4f4'; ctx.textBaseline = 'middle';
  const k1 = clamp((t - 32.2) / 0.3), k2 = clamp((t - 32.7) / 0.35);
  const a = s1.slice(0, Math.ceil(k1 * s1.length)), b = s2.slice(0, Math.ceil(k2 * s2.length));
  ctx.fillText(a + b, x0 + 40, y0 + 70);
  // Kurve
  const c = clamp((t - 33.4) / 0.7);
  if (c > 0) { ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 60 * c; i++) { const u = i / 60, xx = x0 + 50 + u * (w - 100), yy = y0 + 230 - Math.sin(u * Math.PI) * 90; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}
function s8(t) {
  darkBg(); stars(t, 0.45); cone(); groundLine();
  if (t < 32.05) fadeBlock(t, 31.8, () => { header([['DAS', 29.8], ['ÄLTESTE', 29.98], ['KIND', 30.36], ['IST', 30.68], ['DER', 30.8]], HX, HY, t); bigLine('LEHRER DER FAMILIE.', HX, BY, t, 30.94, { color: 'red' }); });
  if (t >= 31.9) {
    header([['JEDE', 31.96], ['HAUSAUFGABE.', 32.16]], HX, HY, t);
    header([['JEDES', 32.8], ['„WIE', 33.26], ['GEHT', 33.44], ['DAS?“', 33.66]], HX, HY + 66, t);
    bigLine('ZUERST BEANTWORTET.', HX, BY + 66, t, 34.08, { color: 'red' });
  }
  board(t);
  const pt = { ...POSE.point, aRs: 82 + Math.sin(t * 2.2) * 6 };
  figure(800, GROUND, kf(t, [[29.75, 0], [30.2, 1, 'out']]) > 0 ? lerpObj(breathe(t), pt, kf(t, [[29.75, 0], [30.2, 1, 'out']])) : breathe(t), { s: 1, f: -1 });
  const k1 = figure(260, GROUND, breathe(t, 1), { s: 0.6 }), k2 = figure(450, GROUND, breathe(t, 2), { s: 0.55 });
  bubble(k1.head[0] + 10, k1.head[1] - 90, 'HILFE?', t, 32.0);
  bubble(k2.head[0] + 30, k2.head[1] - 80, 'WIE?', t, 33.3);
}
/* ---------- Szene 9: Gehirn wird stärker ---------- */
const NODES = (() => { const r = rng(9), a = []; for (let gy = -3; gy <= 3; gy++) for (let gx = -3; gx <= 3; gx++) { const x = gx * 68 + (r() - 0.5) * 50, y = gy * 68 + (r() - 0.5) * 50; if (Math.hypot(x, y) < 225 && r() < 0.8) a.push([540 + x, 1150 + y]); } return a; })();
const EDGES = (() => { const e = []; NODES.forEach((p, i) => { const ds = NODES.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]); for (let k = 1; k <= 3; k++) { const j = ds[k][1]; if (i < j) e.push([i, j]); } }); return e; })();
function s9(t) {
  const lit = prog(t, 36.9, 38.9, 'io');
  redBgAt(540, 1150); ctx.save(); ctx.globalAlpha = 1 - 0.5 * (1 - lit); ctx.restore(); stars(t, 0.4);
  header([['JEDES', 35.9], ['MAL,', 36.16], ['WENN', 36.46], ['DU', 36.58], ['ERKLÄRST,', 36.94]], HX, HY, t);
  bigLine('WIRD DEIN EIGENES GEHIRN', HX, BY - 10, t, 37.6, { color: 'red', size: 96 });
  bigLine('STÄRKER.', HX, BY + 90, t, 38.56, { size: 110 });
  // Kreis
  const pulse = 1 + 0.03 * Math.sin(t * 4) * lit;
  ctx.save(); ctx.translate(540, 1150); ctx.scale(pulse, pulse); ctx.translate(-540, -1150);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.shadowColor = '#fff'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(540, 1150, 300, 0, Math.PI * 2); ctx.stroke();
  EDGES.forEach(([i, j], k) => {
    const on = clamp(lit * EDGES.length * 1.15 - k);
    ctx.strokeStyle = on > 0 ? `rgba(255,${lerp(255, 50, on)},${lerp(255, 80, on)},${0.35 + 0.55 * on})` : 'rgba(255,255,255,0.3)';
    ctx.shadowColor = RED; ctx.shadowBlur = 12 * on; ctx.lineWidth = 2 + 2 * on;
    ctx.beginPath(); ctx.moveTo(...NODES[i]); ctx.lineTo(...NODES[j]); ctx.stroke();
  });
  NODES.forEach((p, k) => { const on = clamp(lit * NODES.length * 1.15 - k); ctx.fillStyle = on > 0.5 ? '#fff' : 'rgba(255,255,255,0.6)'; ctx.shadowColor = on > 0.5 ? RED : '#fff'; ctx.shadowBlur = 8 + 18 * on; ctx.beginPath(); ctx.arc(p[0], p[1], 4 + 5 * on, 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
  if (t >= 38.56) burst(540, 1150, t - 38.56, 260);
}
/* ---------- Szene 10: Besserwisser – lass sie ---------- */
function s10(t) {
  darkBg(); stars(t, 0.5); softGlow(540, 1250, 700, 0.08); groundLine();
  if (t < 42.3) fadeBlock(t, 42.05, () => { header([['WENN', 39.6], ['DEINE', 39.76], ['ÄLTEREN', 40.02], ['GESCHWISTER', 40.38]], HX, HY, t); bigLine('BESSERWISSER SPIELEN,', HX, BY, t, 41.22, { color: 'red' }); });
  if (t >= 42.25) { bigLine('LASS SIE.', 540, HY + 30, t, 42.32, { align: 'center', size: 124 }); bigLine('SIE HABEN ES SICH VERDIENT.', 540, HY + 150, t, 42.88, { color: 'red', align: 'center', size: 86 }); }
  const talk = { ...POSE.point, aRs: 75 + Math.sin(t * 5) * 10, aRe: 20 + Math.sin(t * 7) * 10 };
  const h = figure(300, GROUND, t < 42.25 ? lerpObj(breathe(t), talk, prog(t, 39.2, 39.5)) : lerpObj(talk, breathe(t), prog(t, 42.25, 42.6)), { s: 1 });
  const grey = 1 - prog(t, 42.4, 42.8);
  const gcol = `rgb(${lerp(255, 120, grey)},${lerp(255, 120, grey)},${lerp(255, 128, grey)})`;
  const m = figure(650, GROUND, breathe(t, 1), { s: 0.74, col: grey > 0.05 ? gcol : '#fff', glow: lerp(26, 0, grey) });
  figure(860, GROUND, breathe(t, 2), { s: 0.57, col: grey > 0.05 ? gcol : '#fff', glow: lerp(26, 0, grey) });
  if (t < 42.3) { ctx.save(); ctx.globalAlpha *= 1 - prog(t, 42.1, 42.3); bubble(h.head[0] + 90, h.head[1] - 100, 'EIGENTLICH …', t, 41.0, { tail: -0.5 }); ctx.restore(); }
  else bubble(h.head[0] + 90, h.head[1] - 100, 'EIGENTLICH …', t, 0, { tail: -0.5, alpha: 0.85 });
  bubble(m.head[0] + 20, m.head[1] - 90, 'OKAY.', t, 42.6);
  // Medaille
  const b = E.back(prog(t, 43.3, 43.6));
  if (b > 0) { const cx = 300, cy = h.head[1] + 170; ctx.save(); ctx.translate(cx, cy); ctx.scale(b, b); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 26; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); burst(cx, cy, t - 43.3, 160); sparkles(cx, cy - 120, (t - 43.3) % 1.4); }
}
/* ---------- Szene 11: Wer ist das älteste Kind? ---------- */
function s11(t) {
  darkBg(); stars(t, 0.6); softGlow(540, 1250, 700, 0.12); groundLine();
  header([['WER', 44.1], ['IST', 44.26], ['DAS', 44.38], ['ÄLTESTE', 44.56, 'red'], ['KIND?', 44.9]], HX, HY, t, { size: 60 });
  // Pille „@ MARKIER ES“
  const p = E.back(prog(t, 46.06, 46.4));
  if (p > 0) { ctx.save(); ctx.translate(HX + 210, HY + 100); ctx.scale(p, p); ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 24; ctx.beginPath(); ctx.roundRect(-210, -40, 420, 80, 40); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = '900 40px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('@ MARKIER ES', 0, 3); ctx.restore(); }
  const h = kid(0, breathe(t)); kid(1, breathe(t, 1)); kid(2, breathe(t, 2));
  const a = prog(t, 44.6, 44.9); if (a > 0) { const y = h.head[1] - 110 + Math.sin(t * 4) * 10; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(h.head[0] - 26, y - 22); ctx.lineTo(h.head[0] + 26, y - 22); ctx.lineTo(h.head[0], y + 16); ctx.closePath(); ctx.fill(); ctx.restore(); }
}

/* =========================================================
   Zeitleiste + weiche Blur-Übergänge (an Ort und Stelle)
   ========================================================= */
const SCENES = [
  { a: 0, b: 2.75, f: s1 }, { a: 2.75, b: 5.0, f: s2 }, { a: 5.0, b: 12.2, f: s3 }, { a: 12.2, b: 15.25, f: s4 },
  { a: 15.25, b: 21.45, f: s5 }, { a: 21.45, b: 26.9, f: s6 }, { a: 26.9, b: 29.72, f: s7 }, { a: 29.72, b: 35.6, f: s8 },
  { a: 35.6, b: 39.05, f: s9 }, { a: 39.05, b: 43.95, f: s10 }, { a: 43.95, b: OLD_DUR, f: s11 },
];
const TD = 0.42; // Dauer eines Übergangs
const bufA = document.createElement('canvas'), bufB = document.createElement('canvas');
bufA.width = bufB.width = W; bufA.height = bufB.height = H;
function renderOld(t) {
  const main = cv.getContext('2d');
  main.setTransform(1, 0, 0, 1, 0, 0); main.filter = 'none'; main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
  let idx = SCENES.findIndex(s => t >= s.a && t < s.b); if (idx < 0) idx = SCENES.length - 1;
  for (let i = 1; i < SCENES.length; i++) {
    const b = SCENES[i].a;
    if (t >= b - TD / 2 && t < b + TD / 2) {
      const out = SCENES[i - 1], inn = SCENES[i], p = E.io((t - (b - TD / 2)) / TD);
      drawTo(bufA, () => out.f(Math.min(t, out.b - 0.001)));
      drawTo(bufB, () => inn.f(Math.max(t, inn.a)));
      main.fillStyle = '#000'; main.fillRect(0, 0, W, H);
      main.save(); main.globalAlpha = 1 - p; main.filter = `blur(${p * 22}px)`; main.translate(W / 2, H / 2); main.scale(1 + p * 0.04, 1 + p * 0.04); main.drawImage(bufA, -W / 2, -H / 2); main.restore();
      main.save(); main.globalAlpha = p; main.filter = `blur(${(1 - p) * 22}px)`; main.translate(W / 2, H / 2); main.scale(1.04 - p * 0.04, 1.04 - p * 0.04); main.drawImage(bufB, -W / 2, -H / 2); main.restore();
      finish(main, t); return;
    }
  }
  drawTo(null, () => SCENES[idx].f(t));
  finish(main, t);
}
function drawTo(buf, fn) {
  const target = buf ? buf.getContext('2d') : cv.getContext('2d');
  target.setTransform(1, 0, 0, 1, 0, 0); target.globalAlpha = 1; target.filter = 'none'; target.shadowBlur = 0; target.globalCompositeOperation = 'source-over';
  const prev = ctx; ctx = target; try { fn(); vignette(0.5); } finally { ctx = prev; }
}
function finish(main, t) {
  const fo = prog(t, OLD_DUR - 1.1, OLD_DUR - 0.1, 'io');
  if (fo > 0) { main.save(); main.globalAlpha = fo; main.fillStyle = '#000'; main.fillRect(0, 0, W, H); main.restore(); }
}

/* Zeit-Umrechnung: neue Stimme (Jessica) → ursprüngliche Animations-Zeitleiste.
   WARP = [[neu, alt], ...] aus den Wort-Zeitstempeln beider Sprachaufnahmen. */
function warp(t) {
  const P = WARP; if (t <= P[0][0]) return P[0][1] + (t - P[0][0]);
  for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [n0, o0] = P[i - 1], [n1, o1] = P[i]; return o0 + (o1 - o0) * (t - n0) / (n1 - n0); }
  const [n, o] = P[P.length - 1]; return o + (t - n);
}
function render(t) { renderOld(warp(t)); }
