// „Scheitern lernen“ (nach „The student who fails almost every test“) – Edit-Fassung, Hochformat ~40 s.
// Hook (Alle sagen … Aber …) → Inhalt → Rehook „Genau hier wird es spannend“ → CTA.
const KW = [
  [0.181, 'ALLE SAGEN:', WH], [0.672, 'SCHLECHTE NOTEN,', RD, 1], [1.558, 'SCHLECHTES LEBEN.', RD, 1], [2.363, 'ABER', WH, 1], [3.1, 'WER FAST JEDEN TEST', WH], [3.986, 'VERHAUT,', RD], [4.614, 'HAT EINEN VORTEIL.', GOLD, 1],
  [5.889, 'JEDER SCHÜLER', WH], [6.9, 'LERNT, WIE SICH', WH], [7.502, 'SCHEITERN ANFÜHLT.', RD, 1], [8.445, 'MANCHE ÜBEN', WH], [9.288, 'JAHRELANG,', GOLD, 1], [9.928, 'ANDERE', WH], [10.385, 'NIE.', RD, 1],
  [10.844, 'DER EINSER-SCHÜLER', WH, 1], [12.0, 'WIRD ERWACHSEN,', WH], [12.498, 'OHNE JE ZU SCHEITERN.', WH], [13.812, 'SEIN ERSTES', WH], [14.954, 'ECHTES RISIKO', RD], [15.7, 'FÜHLT SICH AN WIE EINE', WH], [16.218, 'KATASTROPHE.', RD, 1],
  [17.31, 'DER ANDERE', WH], [18.405, 'HATTE SEINE KATASTROPHEN', RD], [19.028, 'FRÜH,', GOLD, 1], [19.5, 'BIS SCHEITERN', WH], [20.174, 'NICHTS MEHR SAGTE.', GOLD, 1],
  [21.569, 'UND GENAU HIER', WH, 1], [22.672, 'WIRD ES SPANNEND:', GOLD, 1], [23.4, 'ALLES, WAS RICHTIG', WH], [23.842, 'GELD BRINGT,', GOLD, 1], [24.476, 'KANN SCHIEFGEHEN.', RD, 1],
  [25.124, 'UND WER NICHT', WH], [25.9, 'SCHEITERN KANN,', RD], [26.6, 'IST VON DIESEN CHANCEN', WH], [27.467, 'AUSGESPERRT.', RD, 1],
  [28.248, 'MIT 25', WH, 1], [29.421, 'RISKIERT DER EINSER-SCHÜLER', WH], [30.381, '20 JAHRE', RD, 1], [31.226, 'OHNE EINEN', WH], [31.9, 'EINZIGEN FEHLER.', RD, 1],
  [32.909, 'DER ANDERE', WH], [33.5, 'RISKIERT NICHTS,', GOLD], [34.3, 'WAS ER NICHT SCHON', WH], [34.653, '100-MAL', GOLD, 1], [35.223, 'ÜBERLEBT HAT.', GOLD, 1],
  [36.034, 'WIE OFT', GOLD], [36.4, 'BIST DU SCHON GESCHEITERT?', GOLD, 1], [37.47, 'SCHREIB DIE ZAHL', WH], [38.343, 'IN DIE KOMMENTARE', WH, 1],
];
const KW_END = 39.4;
const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);

// Testblatt mit Note
function paper(x, y, s, grade, col, a = 1, rot = 0) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  lineStyle(WH, 4); ctx.fillStyle = 'rgba(16,16,17,0.97)'; ctx.beginPath(); ctx.rect(-70, -90, 140, 180); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-50, -40 + k * 24); ctx.lineTo(k % 2 ? 20 : 45, -40 + k * 24); ctx.stroke(); }
  if (grade) { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(38, -58, 26, 0, 7); ctx.stroke(); ctx.restore(); text(grade, x + (38 * Math.cos(rot) + 58 * Math.sin(rot)) * s, y + (38 * Math.sin(rot) - 58 * Math.cos(rot)) * s + 2, { size: 40 * s, w: 900, color: col, alpha: a }); return; }
  ctx.restore();
}
function bolt(x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(10, -90); ctx.lineTo(-30, 10); ctx.lineTo(0, 10); ctx.lineTo(-15, 90); ctx.lineTo(35, -15); ctx.lineTo(5, -15); ctx.closePath(); ctx.fill(); ctx.restore(); }
function cloud(x, y, s, col = '#5a5c62', a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; lineStyle(WH, 3); ctx.beginPath(); for (const [dx, dy, r] of [[-60, 10, 45], [0, -20, 62], [62, 10, 45], [0, 25, 45]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, 7); } ctx.fill(); ctx.restore(); }
function lock(x, y, s, col = RD, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); lineStyle(col, 6); ctx.beginPath(); ctx.arc(0, -18, 20, Math.PI, 0); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-28, -18, 56, 44); ctx.restore(); }
function bigNum(str, x, y, size, col, a = 1) { text(str, x, y, { size, w: 900, color: col, alpha: a }); }

// 0 – Hook: Note 6 → Vorteil
function s0(t) {
  const ta = 2.363, tv = 4.614; bgE(t, t > tv ? 2 : t < ta ? 1 : 0);
  cam(CX, 1080, lerp(1.3, 1, prog(t, 0, 2.2, 'out')), () => {
    floor(); cone(CX, 1, 230);
    const flip = prog(t, tv - 0.15, tv + 0.25, 'io');
    paper(CX, 980, 1.5 * lerp(1, 0.85, flip), '6', t > tv ? GOLD : RD, prog(t, 0.6, 0.9, 'back'), lerp(-0.08, 0.06, flip));
    if (t < tv) { ctx.save(); lineStyle(RD, 7, prog(t, 1.56, 1.9)); ctx.beginPath(); ctx.moveTo(280, 1150); ctx.lineTo(380, 1210); ctx.lineTo(460, 1300); ctx.moveTo(440, 1270); ctx.lineTo(462, 1302); ctx.lineTo(425, 1300); ctx.stroke(); ctx.restore(); }
    pawn(CX + 220, VY, { s: 1.0, arm: t > tv ? 160 : undefined, col: t > tv ? GOLD : WH, glowCol: t > tv ? GOLD : undefined });
  });
  if (t > tv) sym('star', 300, 900, 34, t, tv + 0.05, GOLD);
}
// 1 – manche üben Scheitern jahrelang, andere nie
function s1(t) {
  const t0 = SENT[1], tm = 8.445, tn = 10.385; bgE(t, 0);
  floor();
  const n = Math.floor(lerp(0, 9, prog(t, tm, 9.9)));
  for (let k = 0; k < n; k++) paper(280 + Math.sin(k * 2.3) * 14, VY - 75 - k * 30, 0.8, '6', RD, 1, Math.sin(k * 1.7) * 0.12);
  pawn(280, VY, { s: 0.9, alpha: 0 });
  pawn(160, VY, { s: 0.95 });
  pawn(760, VY, { s: 0.95, col: '#d0d0d4' });
  if (t > 9.928) { paper(760, VY - 300, 0.8, '1', GOLD, prog(t, 9.928, 10.2, 'back')); }
  text('×' + n, 280, VY - 160 - Math.max(n, 1) * 30, { size: 40, w: 900, color: RD, alpha: n > 0 ? 1 : 0 });
  if (t > tn) xBadge(830, VY - 360, prog(t, tn, tn + 0.2), 26);
  sym('warn', CX, 820, 30, t, 7.502, RD);
}
// 2 – Einserschüler: erstes Risiko = Katastrophe
function s2(t) {
  const t0 = SENT[2], tk = 16.218; bgE(t, t > tk ? 1 : 0);
  const age = Math.round(lerp(10, 25, prog(t, 11.3, 13.5, 'io')));
  cam(CX, 1080, lerp(1, 1.08, prog(t, t0, SENT[3])) + (t > tk ? Math.sin(t * 60) * 0.006 * (1 - prog(t, tk, tk + 0.5)) : 0), () => {
    floor(); cone(CX, 1, 230);
    pawn(CX, VY, { s: 1.15, arm: t > 14.954 ? 40 : undefined });
    paper(CX - 230, 1060, 0.7, '1', GOLD, prog(t, t0, t0 + 0.3, 'back') * (1 - prog(t, 13.6, 13.9)));
    if (t > 14.954) { cloud(CX, 820, 1.2, '#3a3c42', prog(t, 14.954, 15.4, 'out')); }
    if (t > tk) { bolt(CX - 20, 960, 1.2, 1 - prog(t, tk + 0.6, tk + 1.0) * 0.4); ctx.save(); ctx.globalAlpha = 0.35 * (1 - prog(t, tk, tk + 0.25)); ctx.fillStyle = WH; ctx.fillRect(0, 0, W, 1920); ctx.restore(); }
  });
  text('ALTER ' + age, CX + 260, 1050, { size: 38, w: 900, color: WH, alpha: prog(t, 11.3, 11.6) * (1 - prog(t, 14.8, 15)) });
  text('0 FEHLER', CX + 260, 1105, { size: 26, w: 800, ls: 3, color: GOLD, alpha: prog(t, 12.5, 12.8) * (1 - prog(t, 14.8, 15)) });
}
// 3 – der andere: frühe kleine Stürme
function s3(t) {
  const t0 = SENT[3], tf = 19.028, tn = 20.174; bgE(t, t > tn ? 2 : 0);
  const k = Math.floor(lerp(0, 60, prog(t, 17.7, tn, 'io')));
  floor();
  for (let i = 0; i < 3; i++) { const tt = 17.7 + i * 0.55; if (t > tt) { cloud(260 + i * 230, 900 - i * 10, 0.55, '#3a3c42', 1 - prog(t, tt + 0.8, tt + 1.2) * 0.6); if (t < tt + 0.4) bolt(260 + i * 230, 990, 0.45, 1 - prog(t, tt + 0.2, tt + 0.4)); } }
  pawn(CX, VY, { s: 1.1, arm: t > tn ? 160 : undefined, col: t > tn ? GOLD : WH, glowCol: t > tn ? GOLD : undefined });
  text('GESCHEITERT', CX, 1110, { size: 24, w: 800, ls: 5, color: '#bbb', alpha: prog(t, 17.7, 18) });
  bigNum(String(k) + '×', CX, 1170, 60, t > tn ? GOLD : RD, prog(t, 17.7, 18));
  if (t > tn) okBadge(CX + 110, VY - 220, prog(t, tn, tn + 0.2), 30);
}
// 4 – Rehook: alles, was Geld bringt, kann schiefgehen
function s4(t) {
  const t0 = SENT[4], tg = 23.842, ts = 24.476; bgE(t, t > ts ? 1 : 2);
  floor();
  const items = [['RAKETE', '1 MIO. €', 200], ['LADEN', '40K €/MONAT', 480], ['APP', '4K €/MONAT', 760]];
  items.forEach(([n, v, x], i) => {
    const p = prog(t, 22.7 + i * 0.25, 23.0 + i * 0.25, 'back'); if (p <= 0) return;
    const fail = t > ts + i * 0.12;
    ctx.save(); ctx.translate(x, 1150); ctx.scale(p, p); lineStyle(fail ? RD : GOLD, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(-120, -120, 240, 240, 24); ctx.fill(); ctx.stroke(); ctx.restore();
    symFn(() => { SCOL = fail ? RD : GOLD; icon(i === 0 ? 'chart' : i === 1 ? 'key' : 'code', 0, 0, 30, 1); SCOL = null; }, x, 1110, 30, t, 22.7 + i * 0.25, fail ? RD : GOLD, { float: 0 });
    text(v, x, 1215, { size: 28, w: 900, color: fail ? RD : GOLD, alpha: p });
    if (fail) xBadge(x + 105, 1045, prog(t, ts + i * 0.12, ts + i * 0.12 + 0.2), 22);
  });
  if (t > tg) euroRise(CX, 1300, t, tg, ts, GOLD, 10, 300);
}
// 5 – wer nicht scheitern kann, ist ausgesperrt
function s5(t) {
  const t0 = SENT[5], tl = 27.467; bgE(t, 1);
  floor();
  for (let i = 0; i < 3; i++) { const x = 300 + i * 220; ctx.save(); lineStyle(WH, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(x - 70, VY - 280, 140, 280); ctx.fill(); ctx.stroke(); ctx.restore(); lock(x, VY - 150, 1.0, RD, prog(t, tl - 0.4 + i * 0.12, tl - 0.15 + i * 0.12, 'back')); }
  pawn(110, VY, { s: 0.95, arm: t > tl ? undefined : 70 });
  if (t > 26.6) sym('q', 110, VY - 280, 26, t, 26.6, WH);
}
// 6 – mit 25: 20 Jahre ohne Fehler aufs Spiel
function s6(t) {
  const t0 = SENT[6], ty = 30.381; bgE(t, t > 31.9 ? 1 : 0);
  const yrs = Math.round(lerp(0, 20, prog(t, ty, 31.8, 'io')));
  floor(); cone(330, 1, 200);
  pawn(330, VY, { s: 1.1, arm: 100 });
  ctx.save(); lineStyle(WH, 5, prog(t, t0, t0 + 0.3)); ctx.strokeRect(520, VY - 260, 300, 160); ctx.restore();
  text('START', 670, VY - 178, { size: 40, w: 900, ls: 6, alpha: prog(t, t0, t0 + 0.3) });
  text('ALTER 25', 330, 900, { size: 40, w: 900, alpha: prog(t, t0, t0 + 0.3) });
  text('JAHRE OHNE FEHLER', 670, 860, { size: 22, w: 800, ls: 3, color: '#bbb', alpha: prog(t, ty - 0.2, ty) });
  bigNum(String(yrs), 670, 950, 110, t > 31.9 ? RD : WH, prog(t, ty - 0.2, ty));
  if (t > 31.9) { const sh = Math.sin(t * 40) * 6 * (1 - prog(t, 31.9, 32.6)); ctx.save(); ctx.translate(sh, 0); lineStyle(RD, 6); ctx.beginPath(); ctx.moveTo(560, 870); ctx.lineTo(780, 1030); ctx.stroke(); ctx.restore(); }
}
// 7 – der andere: hundertmal überlebt
function s7(t) {
  const t0 = SENT[7], th = 34.653, tu = 35.223; bgE(t, 2);
  const n = Math.floor(lerp(0, 100, prog(t, 33.2, tu, 'io')));
  for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, on = i < n; ctx.save(); ctx.globalAlpha = on ? 1 : 0.15; lineStyle(on ? (t > tu ? GOLD : RD) : WH, 3); const x = 300 + c * 52, y = 790 + r * 46; ctx.beginPath(); ctx.moveTo(x - 12, y - 12); ctx.lineTo(x + 12, y + 12); ctx.moveTo(x + 12, y - 12); ctx.lineTo(x - 12, y + 12); ctx.stroke(); ctx.restore(); }
  floor();
  pawn(170, VY, { s: 1.0, col: GOLD, glowCol: GOLD, arm: t > tu ? 160 : 100 });
  bigNum(n + '×', 170, 1060, 56, t > tu ? GOLD : RD, prog(t, 33.2, 33.5));
  if (t > tu) okBadge(800, 1300, prog(t, tu, tu + 0.25), 34);
}
// 8 – CTA
function s8(t) {
  const t0 = SENT[8]; bgE(t, 2);
  paper(240, 1250, 0.8, '?', GOLD, prog(t, t0, t0 + 0.3, 'back'), -0.08);
  ctaScene(t, t0 + 0.1, 37.47, GOLD); floor(0.4);
}
const VS = [s0, s1, s2, s3, s4, s5, s6, s7, s8];
