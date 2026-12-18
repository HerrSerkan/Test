// „Nur dieses eine Mal“ – Edit-Fassung (Hochformat, ~41 s): neuer Hook, Rehook „Aber es funktioniert in beide Richtungen“, CTA.
const WOOD = '#b98049';
const KW = [
  [0.106, 'DEIN LEBEN', WH], [0.63, 'BRICHT NICHT', RD, 1], [1.11, 'AN EINEM GROSSEN', WH], [1.664, 'FEHLER', RD, 1], [2.026, 'ZUSAMMEN.', WH],
  [3.238, 'WAS DEIN LEBEN', WH], [4.016, 'WIRKLICH ZERSTÖRT,', RD, 1], [4.896, 'IST JEDES', WH], [5.594, '„NUR DIESES EINE MAL“', RD, 1],
  [6.93, 'NUR EIN MAL', WH], [8.468, 'KEIN TRAINING', RD, 1],
  [9.426, 'NUR EIN MAL', WH], [11.015, 'WACH UND SCROLLEN', RD, 1],
  [12.072, 'NUR EIN MAL', WH], [13.881, 'EINE KLEINE LÜGE', RD, 1],
  [15.192, 'JEDES MAL', WH], [15.896, 'STEHT DER TURM NOCH.', WH, 1],
  [16.982, 'NICHTS PASSIERT.', WH, 1], [18.289, 'ALSO ZIEHST DU', WH], [19.061, 'DEN NÄCHSTEN.', RD, 1],
  [19.557, 'JEDES „NUR EIN MAL“', WH], [21.671, 'IST KEINE PAUSE.', WH], [22.707, 'ES IST ÜBUNG.', RD, 1],
  [23.63, 'WENN DANN ALLES', WH], [24.404, 'ZUSAMMENBRICHT,', RD, 1], [25.804, 'FÜHLT ES SICH NICHT', WH], [26.242, 'WIE EIN FEHLER AN.', WH],
  [27.298, 'ES FÜHLT SICH AN', WH], [28.134, 'WIE AUS DEM NICHTS.', RD, 1],
  [29.147, 'ABER', WH, 1], [29.423, 'ES FUNKTIONIERT', WH], [30.028, 'IN BEIDE RICHTUNGEN.', GOLD, 1],
  [30.976, 'JEDER STEIN,', GOLD], [31.775, 'DEN DU ZURÜCKLEGST,', GOLD, 1], [32.868, 'MACHT DEN TURM', WH], [33.583, 'STÄRKER.', GOLD, 1],
  [34.749, 'HÖR AUF ZU ZIEHEN.', RD, 1], [35.677, 'LEG DEN STEIN ZURÜCK.', GOLD, 1],
  [36.827, 'WELCHEN STEIN', GOLD], [37.861, 'LEGST DU HEUTE ZURÜCK?', GOLD, 1], [38.735, 'SCHREIB ES', WH], [39.175, 'IN DIE KOMMENTARE', WH, 1],
];
const KW_END = 40.0;
const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);

/* ---------- Jenga-Turm: Lagen aus je 3 Steinen, fehlende Steine als Lücken ---------- */
const TB = { w: 78, h: 40, n: 12 };
function towerJ(x, y, o = {}) {
  const gone = o.gone || [], gold = o.gold || [], n = o.n ?? TB.n, tilt = o.tilt || 0, fall = o.fall || 0, col = o.col || WOOD;
  const r = rng(o.seed || 4);
  for (let l = 0; l < n; l++) for (let i = 0; i < 3; i++) {
    const key = l * 3 + i; if (gone.includes(key)) continue;
    let bx = x + (i - 1) * (TB.w + 4), by = y - TB.h / 2 - l * (TB.h + 3), rot = 0;
    // Neigen um den Fußpunkt
    const dx = bx - x, dy = by - y, c = Math.cos(tilt), s = Math.sin(tilt); bx = x + dx * c - dy * s; by = y + dx * s + dy * c; rot = tilt;
    if (fall > 0) { const d = fall * (0.6 + r() * 0.8); bx += (r() - 0.3) * 520 * d + l * 22 * d; by = Math.min(y - 20 - r() * 60, by + d * d * 1400 * (0.4 + l / n)); rot += d * (r() - 0.5) * 6; }
    block(bx, by, TB.w, TB.h, gold.includes(key) ? GOLD : col, o.a ?? 1, rot);
  }
}
function pullOut(x, y, key, p, col = RD) { // Stein gleitet seitlich heraus
  const l = Math.floor(key / 3), i = key % 3; const bx = x + (i - 1) * (TB.w + 4) - p * 420, by = y - TB.h / 2 - l * (TB.h + 3);
  block(bx, by - Math.sin(p * Math.PI) * 30, TB.w, TB.h, col, 1, -p * 0.4); return [bx, by];
}
const PULLS = [16, 25, 31, 7, 37, 19, 28, 10, 34, 22];
function holeSet(n) { return PULLS.slice(0, n); }
function stickman(x, y, s, o = {}) { pawn(x, y, { s, ...o }); }

// 0 – Hook: nicht der große Fehler
function j0(t) {
  const tf = 1.664, tz = 2.026; bgE(t, t > tf ? 1 : 0);
  cam(CX, 1060, lerp(1.1, 1, prog(t, 0, SENT[1], 'out')), () => {
    floor(); towerJ(600, VY, { n: 12, tilt: Math.sin(t * 2) * 0.01 }); stickman(300, VY, 1.1);
    // riesiger roter „Fehler“-Block schwingt heran und wird durchgestrichen
    const p = prog(t, 0.05, tf, 'out'), bx = lerp(-100, 760, p), by = lerp(700, 760, p);
    if (t < tz + 0.4) { block(bx, by, 260, 150, RD, 1 - prog(t, tz, tz + 0.4), Math.sin(t * 3) * 0.1); symFn(() => { SCOL = RD; icon('warn', 0, 0, 34, 1); SCOL = null; }, bx, by, 34, t, 0.3, RD, { float: 0, t1: tz }); }
    if (t > tf) xBadge(bx, by, prog(t, tf, tf + 0.2), 70);
  });
}
// 1 – was wirklich zerstört: jedes „nur dieses eine Mal“
function j1(t) {
  const t0 = SENT[1], tn = 5.594; bgE(t, t > tn ? 1 : 0);
  cam(lerp(560, 520, prog(t, t0, SENT[2])), 1040, lerp(1.15, 1.0, prog(t, t0, SENT[2], 'io')), () => {
    floor(); towerJ(620, VY, { gone: t > tn ? [16] : [] });
    const p = prog(t, tn - 0.8, tn + 0.2, 'io'); stickman(300, VY, 1.1, { arm: 95 });
    if (t <= tn + 0.2) pullOut(620, VY, 16, p * 0.5, t > tn - 0.3 ? RD : WOOD);
  });
}
// 2–4 – drei „Nur dieses eine Mal“-Steine mit Symbol
function pullScene(t, idx, kind) {
  const t0 = SENT[idx], tk = KW.find(k => k[0] > t0 + 0.5)[0]; bgE(t, 1);
  const before = idx - 1, key = PULLS[before];
  cam(CX, 1060, lerp(1.12, 1, prog(t, t0, SEND(idx), 'out')), () => {
    floor(); towerJ(620, VY, { gone: holeSet(before + 1) });
    stickman(300, VY, 1.1, { arm: 95 + Math.sin(t * 10) * 5 });
    const p = prog(t, t0 + 0.15, tk, 'io'); const [bx, by] = pullOut(620, VY, key, p, RD);
    const f = { 2: (s) => dumbbell(0, 0, s * 1.6, RD), 3: (s) => phoneI(0, 0, s * 1.5, RD), 4: (s) => bubbleI(0, 0, s * 0.6, RD, 1, t) }[idx];
    symFn(f, 430, 800, 40, t, tk - 0.1, RD, { float: 4 });
  });
  // Zähler gezogener Steine
  text('GEZOGEN', 860, 720, { size: 26, w: 800, ls: 5, color: '#bbb' }); text(String(idx - 1 + (t > tk ? 1 : 0)), 860, 785, { size: 80, w: 900, color: RD, glow: RD, glowSize: 18 });
}
const j2 = t => pullScene(t, 2), j3 = t => pullScene(t, 3), j4 = t => pullScene(t, 4);
// 5 – der Turm steht noch
function j5(t) {
  const t0 = SENT[5], ts = 15.896; bgE(t);
  cam(CX, 1060, 1.0, () => { floor(); towerJ(620, VY, { gone: holeSet(3), tilt: Math.sin(t * 7) * 0.025 * (1 - prog(t, ts, ts + 0.6)) }); stickman(300, VY, 1.1); });
  if (t > ts) okBadge(620, 700, prog(t, ts, ts + 0.25), 46);
}
// 6 – nichts passiert, also der nächste
function j6(t) {
  const t0 = SENT[6], tn = 18.618; bgE(t, t > tn ? 1 : 0);
  const k = 3 + Math.floor(clamp((t - tn) / 0.22, 0, 5));
  cam(CX, 1060, lerp(1, 1.1, prog(t, tn, SEND(6))), () => { floor(); towerJ(620, VY, { gone: holeSet(k), tilt: (k - 3) * 0.006 }); stickman(300, VY, 1.1, { arm: t > tn ? 95 : undefined }); if (t > tn) pullOut(620, VY, PULLS[k], ((t - tn) / 0.22) % 1, RD); });
  sym('q', 880, 820, 28, t, t0 + 0.2, WH);
}
// 7 – keine Pause, Übung: Raster füllt sich mit roten Strichen
function j7(t) {
  const t0 = SENT[7], tu = 22.707; bgE(t, t > tu ? 1 : 0);
  const n = Math.floor(lerp(0, 66, prog(t, t0 + 0.2, tu + 0.3)));
  for (let i = 0; i < 66; i++) { const c = i % 6, r = Math.floor(i / 6), x = 230 + c * 105, y = 760 + r * 56; ctx.save(); lineStyle(i < n ? RD : 'rgba(255,255,255,0.25)', 3); if (i >= n) ctx.shadowBlur = 0; ctx.strokeRect(x - 40, y - 20, 80, 40); if (i < n) { ctx.fillStyle = 'rgba(227,38,46,0.35)'; ctx.fillRect(x - 40, y - 20, 80, 40); } ctx.restore(); }
  text('WIEDERHOLUNG ' + n, CX, 715, { size: 34, w: 900, ls: 4, color: t > tu ? RD : '#ddd' });
  sym('target', 880, 1420 - 40, 30, t, tu, RD);
}
// 8–9 – alles bricht zusammen, „aus dem Nichts“
function j8(t) {
  const t0 = SENT[8], tz = 24.404; bgE(t, 1);
  cam(CX, 1060, lerp(1.05, 0.95, prog(t, t0, SEND(9))), () => {
    floor(); stickman(280, VY, 1.1, { arm: t > tz ? 160 : undefined, armL: t > tz ? 160 : undefined });
    towerJ(620, VY, { gone: holeSet(9), tilt: prog(t, t0, tz, 'in') * 0.08, fall: prog(t, tz, tz + 1.2, 'in') });
  });
}
function j9(t) {
  const t0 = SENT[9]; bgE(t, 1);
  cam(CX, 1060, 0.95, () => { floor(); stickman(280, VY, 1.1, { arm: 160, armL: 160 }); towerJ(620, VY, { gone: holeSet(9), fall: 1 }); });
  sym('q', 200, 900, 32, t, t0 + 0.1, RD); sym('q', 520, 820, 26, t, t0 + 0.25, RD); sym('q', 860, 930, 30, t, t0 + 0.4, RD);
}
// 10 – Rehook: beide Richtungen
function j10(t) {
  const t0 = SENT[10], tb = 30.028; bgE(t, t > tb ? 2 : 1);
  cam(CX, 1060, 0.95, () => { floor(); stickman(280, VY, 1.1); towerJ(620, VY, { gone: holeSet(9), fall: 1 - prog(t, tb, tb + 0.8, 'io') * 0.35 }); });
  // Pfeile hoch und runter
  const a = prog(t, t0 + 0.1, t0 + 0.4, 'back');
  ctx.save(); lineStyle(RD, 10, a); ctx.beginPath(); ctx.moveTo(250, 760); ctx.lineTo(250, 980); ctx.moveTo(210, 940); ctx.lineTo(250, 985); ctx.lineTo(290, 940); ctx.stroke(); ctx.restore();
  ctx.save(); lineStyle(GOLD, 10, prog(t, tb, tb + 0.3, 'back')); ctx.beginPath(); ctx.moveTo(830, 980); ctx.lineTo(830, 760); ctx.moveTo(790, 800); ctx.lineTo(830, 755); ctx.lineTo(870, 800); ctx.stroke(); ctx.restore();
}
// 11 – jeder zurückgelegte Stein macht stärker
const BACKS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
function j11(t) {
  const t0 = SENT[11], tz = 31.775, ts = 33.583; bgE(t, 2);
  const n = Math.floor(lerp(0, 12, prog(t, tz, ts + 0.3)));
  cam(CX, lerp(1080, 1000, prog(t, t0, SEND(11))), 1, () => {
    floor(); stickman(280, VY, 1.1, { arm: 110 });
    towerJ(620, VY, { n: 3 + Math.floor(n / 3) + (n % 3 ? 1 : 0), gone: [...Array(60).keys()].filter(k => k >= 9 + n), gold: BACKS });
  });
  sym('star', 880, 820, 30, t, ts, GOLD); sym('heart', 180, 840, 26, t, ts + 0.1, GOLD);
  dumbbell(180, 1000, 1.2, GOLD, prog(t, tz + 0.2, tz + 0.5)); phoneI(880, 1010, 1.1, GOLD, prog(t, tz + 0.4, tz + 0.7));
}
// 12 – hör auf zu ziehen, leg ihn zurück
function j12(t) {
  const t0 = SENT[12], tl = 35.677; bgE(t, t > tl ? 2 : 1);
  cam(CX, 1000, 1, () => {
    floor(); towerJ(620, VY, { n: 7, gone: t > tl ? [] : [19], gold: [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] });
    if (t < tl + 0.4) { const p = prog(t, tl - 0.6, tl, 'io'); block(lerp(300, 620 + (19 % 3 - 1) * 82, p), VY - TB.h / 2 - 6 * 43 - (1 - p) * 120, TB.w, TB.h, GOLD, 1); }
    stickman(280, VY, 1.1, { arm: t < tl ? 120 : 160 });
    if (t > tl) goldGlow(620, VY - 300, 260, prog(t, tl, tl + 0.3) * 0.7);
  });
  if (t > 34.749 && t < tl) xBadge(860, 860, prog(t, 34.749, 34.95), 40);
}
// 13 – CTA
function j13(t) {
  const t0 = SENT[13]; bgE(t, 2);
  block(250, 820, 150, 80, GOLD, prog(t, t0, t0 + 0.3, 'back'), Math.sin(t * 2) * 0.05); text('?', 250, 822, { size: 60, w: 900, color: GOLD, alpha: prog(t, t0, t0 + 0.3) });
  ctaScene(t, t0 + 0.1, 38.735, GOLD); floor(0.4);
}
const VS = [j0, j1, j2, j3, j4, j5, j6, j7, j8, j9, j10, j11, j12, j13];
