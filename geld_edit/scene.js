// „Jag nicht dem Geld hinterher“ – Edit-Fassung (Hochformat, ~37 s): neuer Hook, Rehook in der Mitte, CTA am Ende.
// Szenen = Sätze aus words.js (SI/SENT). Baukasten in edit.js.
const KW = [
  [0.10, 'ALLE SAGEN:', WH], [0.544, 'JAG DEM GELD', GOLD, 1], [1.389, 'HINTERHER.', WH], [2.032, 'GENAU DAS', WH], [2.976, 'IST DER FEHLER.', RD, 1],
  [3.989, 'JE HÄRTER', WH], [4.648, 'DU JAGST', GOLD, 1], [5.915, 'DESTO WENIGER', WH], [6.559, 'VERSTEHST DU,', WH], [7.314, 'WIE ES ENTSTEHT.', RD, 1],
  [8.29, 'DAS PROBLEM:', RD, 1], [9.422, 'GELD ENTSTEHT', WH], [10.399, 'NIE', RD, 1], [10.687, 'VON ALLEIN.', WH],
  [11.599, 'JEDER EURO', GOLD, 1], [13.541, 'KOMMT VON', WH], [13.856, 'JEMAND ANDEREM,', WH], [14.565, 'DER ETWAS', WH], [15.151, 'HABEN WOLLTE.', GOLD, 1],
  [15.857, 'WER DEM GELD', WH], [16.534, 'HINTERHERJAGT,', WH], [17.436, 'WECHSELT', WH], [18.204, 'STÄNDIG', RD, 1], [18.709, 'DIE METHODE,', WH], [20.434, 'NICHT SCHNELL GENUG', RD, 1],
  [21.669, 'MENSCHEN,', WH], [22.782, 'MÜHELOS', GOLD, 1], [23.998, 'HABEN', WH], [24.478, 'JAHRELANG', WH, 1], [25.15, 'AN EINEM PROBLEM', GOLD, 1], [26.257, 'GEARBEITET', WH],
  [27.203, 'BEZAHLT', GOLD, 1], [28.264, 'WIE GUT', WH], [28.707, 'SIE ES VERSTEHEN.', GOLD, 1],
  [29.894, 'WIE GELD ENTSTEHT,', WH], [31.041, 'VERSTEHT NUR,', WH], [31.937, 'WER DIE PERSON', WH], [32.532, 'STUDIERT,', GOLD, 1], [33.137, 'DIE BEZAHLT.', GOLD, 1],
  [34.035, 'WEN STUDIERST DU?', GOLD, 1], [34.941, 'SCHREIB ES', WH], [35.429, 'IN DIE KOMMENTARE', WH, 1],
];
const KW_END = 36.35;
const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);

function net(x, y, ang, col = WH, a = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); lineStyle(col, 4, a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -150); ctx.stroke(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, -180, 26, 32, 0, 0, 7); ctx.stroke(); for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 12, -208); ctx.lineTo(k * 12, -152); ctx.stroke(); } ctx.restore(); }
function speedLines(t, a = 1) { if (a <= 0) return; const r = rng(Math.floor(t * 12) + 2); ctx.save(); ctx.globalAlpha = 0.25 * a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (let i = 0; i < 18; i++) { const y = 700 + r() * 700, x = r() * W, l = 80 + r() * 220; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l, y); ctx.stroke(); } ctx.restore(); }

// 0 – Hook: alle jagen dem Geld hinterher → „Fehler“
function g0(t) {
  const tf = 2.976; bgE(t, t > tf ? 1 : 0);
  const run = t < tf ? 1 : 0, freeze = prog(t, tf, tf + 0.15);
  const ph = Math.min(t, tf);
  speedLines(ph, run);
  floor();
  for (let k = 0; k < 4; k++) {
    const x = 170 + k * 150 + Math.sin(ph * 9 + k) * 6, y = VY - Math.abs(Math.sin(ph * 10 + k * 1.3)) * 18;
    pawn(x, y, { s: 0.9, arm: 150, col: t > tf ? '#9c9ca2' : WH, glow: t > tf ? 0 : 20 });
    net(x + 30, y - 110, 0.5 + Math.sin(ph * 6 + k) * 0.25, t > tf ? '#9c9ca2' : WH);
  }
  // fliehende Geldscheine
  for (let k = 0; k < 6; k++) { const bx = 780 + ((ph * 120 + k * 70) % 260), by = 860 + k * 50 + Math.sin(ph * 4 + k) * 30; bill(bx, by, Math.sin(ph * 3 + k) * 0.6, 1, 1.6); }
  sym('dollar', 860, 760, 34, t, 0.544, GOLD);
  if (t > tf) { ctx.save(); ctx.globalAlpha = 0.25 * freeze; ctx.fillStyle = RD; ctx.fillRect(0, 0, W, H); ctx.restore(); xBadge(CX, 1060, prog(t, tf, tf + 0.25), 130); }
}
// 1 – Je härter du jagst, desto weniger verstehst du
function g1(t) {
  const t0 = SENT[1], tw = 5.915, te = 7.314; bgE(t);
  speedLines(t, 1 - prog(t, tw, tw + 0.6));
  cam(CX, 1100, lerp(1.15, 1, prog(t, t0, SENT[2], 'out')), () => {
    floor();
    const x = 300, y = VY - Math.abs(Math.sin(t * 11)) * 20;
    pawn(x, y, { s: 1.2, arm: 155 }); net(x + 40, y - 140, 0.4 + Math.sin(t * 7) * 0.3);
    const gap = lerp(160, 520, prog(t, t0, SENT[2]));
    for (let k = 0; k < 4; k++) bill(x + gap + k * 40, 900 + k * 40 + Math.sin(t * 5 + k) * 25, Math.sin(t * 4 + k) * 0.5, 1, 1.7);
    // Verständnis-Leiste schrumpft
    const u = lerp(1, 0.08, prog(t, tw, te + 0.3, 'io'));
    ctx.save(); lineStyle(WH, 3); ctx.strokeRect(160, 740, 600, 34); ctx.shadowBlur = 0; ctx.fillStyle = u < 0.3 ? RD : WH; ctx.fillRect(166, 746, 588 * u, 22); ctx.restore();
    text('VERSTÄNDNIS', 160, 715, { size: 26, w: 800, ls: 5, color: '#bbb', align: 'left' });
  });
  sym('q', 820, 1040, 34, t, te, RD); sym('q', 180, 1000, 26, t, te + 0.12, RD);
}
// 2 – Geld entsteht nie von allein
function g2(t) {
  const t0 = SENT[2], tn = 10.399; bgE(t, t > tn ? 1 : 0);
  cam(CX, 1060, lerp(1.2, 1, prog(t, t0, SENT[3], 'out')), () => {
    // leere Box, aus der nichts kommt
    ctx.save(); lineStyle(WH, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(CX - 150, 1060, 300, 220); ctx.fill(); ctx.stroke();
    const lid = prog(t, t0 + 0.3, t0 + 0.8, 'back'); ctx.translate(CX - 150, 1060); ctx.rotate(-lid * 0.9); ctx.beginPath(); ctx.rect(0, -24, 300, 24); ctx.fill(); ctx.stroke(); ctx.restore();
    const c = prog(t, 9.422, 9.9, 'out'); if (c > 0) { const y = lerp(1100, 880, c) + (t > tn ? prog(t, tn, tn + 0.5, 'in') * 260 : 0); sym('dollar', CX, y, 48, t, 9.422, GOLD, { t1: tn + 0.3, float: 0 }); }
    if (t > tn) xBadge(CX, 900, prog(t, tn, tn + 0.2), 70);
    floor();
  });
}
// 3 – Jeder Euro kommt von jemand anderem, der etwas wollte
function g3(t) {
  const t0 = SENT[3], tj = 13.856, tw = 15.151; bgE(t, 2);
  cam(CX, 1080, lerp(1.1, 1, prog(t, t0, SENT[4], 'out')), () => {
    floor(); cone(250, 0.8); cone(830, 0.8);
    pawn(250, VY, { s: 1.15, arm: 100 }); pawn(830, VY, { s: 1.15, f: -1, arm: t > tw ? 150 : 60 });
    // Münze fliegt vom Käufer zum Verkäufer
    const p = prog(t, tj, tj + 1.0, 'io'); const [mx, my] = qbez([300, VY - 140], [CX, 760], [790, VY - 140], p);
    if (t > t0 + 0.2) sym('dollar', mx, my, 36, t, t0 + 0.2, GOLD, { float: 0, ping: false });
    arrowPath(bezPts([300, VY - 140], [CX, 760], [790, VY - 140]), 0.4, p);
  });
  ['heart', 'star', 'bulb'].forEach((k, i) => sym(k, 120 + i * 120, 780 - (i % 2) * 50, 30, t, tw - 0.3 + i * 0.12, GOLD));
  text('KÄUFER', 250, 1420, { size: 28, w: 800, ls: 5, color: '#bbb', alpha: prog(t, t0, t0 + 0.3) }); text('DU', 830, 1420, { size: 28, w: 800, ls: 5, color: '#bbb', alpha: prog(t, t0, t0 + 0.3) });
}
// 4 – ständig neue Methode
const METH = ['code', 'cam', 'chart', 'tool', 'mic'];
function g4(t) {
  const t0 = SENT[4], ts = 17.436; bgE(t);
  const hop = Math.floor(clamp((t - ts) / 0.75, 0, 4.99)), hp = ((t - ts) / 0.75) % 1;
  cam(CX, 1080, 1, () => {
    floor();
    METH.forEach((k, i) => { const x = 150 + i * 185; sym(k, x, 1120, 34, t, t0 + 0.1 + i * 0.08, i < hop ? GREY : WH, { float: 3, ping: false }); if (t > ts && i < hop) xBadge(x + 32, 1088, 1, 16); ctx.save(); lineStyle(WH, 3, 0.6); ctx.beginPath(); ctx.moveTo(x, 1170); ctx.lineTo(x, VY); ctx.stroke(); ctx.restore(); });
    const xi = 150 + hop * 185, xn = 150 + Math.min(4, hop + 1) * 185;
    const px = t < ts ? 150 : lerp(xi, xn, E.io(clamp((hp - 0.55) / 0.45))), py = VY - (t < ts ? 0 : Math.sin(clamp((hp - 0.55) / 0.45) * Math.PI) * 160);
    pawn(px, py, { s: 1.0, arm: 140 });
    // Geduldsuhr läuft ab
    const tl = (t - ts) % 0.75; ctx.save(); lineStyle(RD, 5, t > ts ? 1 : 0); ctx.beginPath(); ctx.arc(px, py - 260, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (tl / 0.75)); ctx.stroke(); ctx.restore();
  });
}
// 5 – jahrelang an einem einzigen Problem
function g5(t) {
  const t0 = SENT[5], ty = 24.478, tp = 25.15; bgE(t, t > tp ? 2 : 0);
  cam(lerp(560, 540, prog(t, t0, SENT[6])), 1080, lerp(1.15, 1, prog(t, t0, SENT[6], 'out')), () => {
    floor(); cone(380, 0.9); desk(420, 1, VY); pawn(360, VY, { s: 1.15, sit: true, arm: 80 + Math.sin(t * 8) * 10 });
    // ein Ziel, über Jahre immer genauer getroffen
    const tgt = prog(t, tp, tp + 0.3, 'back'); ctx.save(); lineStyle(t > tp ? GOLD : WH, 5); for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(790, 980, r * 38 * (0.6 + 0.4 * prog(t, t0, t0 + 0.4, 'back')), 0, 7); ctx.stroke(); } ctx.restore();
    const n = Math.floor(lerp(0, 9, prog(t, ty, SENT[6]))), r = rng(5); for (let k = 0; k < n; k++) { const d = 100 * Math.pow(0.7, k); ctx.save(); ctx.fillStyle = k > 5 ? GOLD : WH; ctx.beginPath(); ctx.arc(790 + (r() - 0.5) * d, 980 + (r() - 0.5) * d, 7, 0, 7); ctx.fill(); ctx.restore(); }
    if (t > tp) goldGlow(790, 980, 150, tgt * 0.8);
  });
  const yr = 1 + Math.floor(lerp(0, 7, prog(t, ty, SENT[6] - 0.2)));
  if (t > ty) { text('JAHR', 170, 760, { size: 28, w: 800, ls: 5, color: '#bbb' }); text(String(yr), 170, 830, { size: 84, w: 900, color: GOLD, glow: GOLD, glowSize: 20 }); }
}
// 6 – bezahlt dafür, wie gut sie es verstanden haben
function g6(t) {
  const t0 = SENT[6], tg = 28.264; bgE(t, 2);
  const u = prog(t, t0 + 0.2, SENT[7] - 0.2, 'io');
  ctx.save(); lineStyle(GOLD, 3); ctx.strokeRect(160, 760, 640, 34); ctx.shadowBlur = 0; ctx.fillStyle = GOLD; ctx.fillRect(166, 766, 628 * u, 22); ctx.restore();
  text('VERSTÄNDNIS', 160, 735, { size: 26, w: 800, ls: 5, color: '#ddd', align: 'left' });
  coins(CX, VY - 10, Math.floor(u * 18), 1); floor();
  euroRise(CX, VY - 200, t, t0 + 0.3, SENT[7], GOLD, 16, 300);
  pawn(260, VY, { s: 1.1, arm: t > tg ? 160 : 100, armL: t > tg ? 160 : undefined, col: GOLD, glowCol: GOLD });
  sym('key', 860, 1000, 30, t, tg, GOLD); sym('chart', 860, 1160, 30, t, tg + 0.15, GOLD);
}
// 7 – die Person studieren, die bezahlt
function g7(t) {
  const t0 = SENT[7], ts = 32.532; bgE(t, 2);
  cam(CX, 1080, lerp(1.1, 1, prog(t, t0, SENT[8], 'out')), () => {
    floor(); cone(CX, 1, 240); pawn(CX, VY, { s: 1.4, arm: 60 });
    const m = prog(t, 31.937, 32.4, 'out'); magnifier(lerp(1100, 640, m), lerp(1300, 1080, m), 1.3, GOLD, m);
    ['heart', 'clock', 'star', 'bulb', 'target'].forEach((k, i) => { const an = i / 5 * Math.PI * 2 + t * 0.7; sym(k === 'clock' ? 'q' : k, CX + Math.cos(an) * 300, 1060 + Math.sin(an) * 170, 28, t, ts + i * 0.08, GOLD, { float: 0 }); });
  });
}
// 8 – CTA
function g8(t) {
  const t0 = SENT[8]; bgE(t, 2);
  magnifier(260, 820, 0.9, GOLD, prog(t, t0, t0 + 0.3, 'back'));
  ctaScene(t, t0 + 0.1, 34.941, GOLD);
  floor(0.4);
}
const VS = [g0, g1, g2, g3, g4, g5, g6, g7, g8];
