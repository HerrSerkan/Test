// „Dein Umfeld“ (nach „Surround yourself with two millionaires“) – Edit-Fassung, Hochformat ~43 s.
// Hook (Nicht A, nicht B, sondern C) → Inhalt → Rehook „Aber … andere Richtung“ → CTA.
const KW = [
  [0.281, 'NICHT DEIN PLAN.', WH, 1], [1.457, 'NICHT DEIN TALENT.', WH, 1], [2.774, 'SONDERN', WH], [3.297, 'DIE LEUTE UM DICH.', GOLD, 1],
  [4.81, 'UMGIB DICH', WH], [5.367, 'MIT MENSCHEN,', WH], [5.717, 'DIE SCHON DA SIND,', GOLD, 1], [7.256, 'UND DEIN GEHIRN', WH], [7.819, 'VERSCHIEBT', WH], [8.577, 'WAS NORMAL IST.', GOLD, 1],
  [9.587, 'ZWEI MILLIONÄRE', GOLD, 1], [10.645, 'ETWAS ANFANGEN', WH], [11.599, 'IST KEIN TRAUM,', WH], [12.707, 'SONDERN ETWAS,', WH], [13.384, 'DAS MAN EINFACH MACHT.', GOLD, 1],
  [14.94, 'EIN GESCHEITERTER VERSUCH', RD, 1], [16.239, 'IST INFORMATION,', GOLD, 1], [17.252, 'KEIN BEWEIS,', WH], [17.99, 'DASS ES DUMM WAR.', RD],
  [18.878, 'STELL DIR VOR:', WH], [19.632, 'EIN JAHR', GOLD, 1], [20.17, 'IN EINER GRUPPE,', WH], [20.909, 'IN DER JEDER', WH], [21.35, 'ETWAS AUFBAUT.', GOLD, 1],
  [22.429, 'DIE FRAGE IST NIE,', WH], [23.153, 'OB ES REALISTISCH IST,', RD, 1], [24.562, 'SONDERN NUR,', WH], [25.07, 'WAS DU DIESE WOCHE', GOLD], [25.793, 'DAFÜR GETAN HAST.', GOLD, 1],
  [26.747, 'ABER', WH, 1], [27.278, 'DAS FUNKTIONIERT', WH], [28.065, 'IN DIE ANDERE RICHTUNG.', RD, 1],
  [29.152, 'EIN KREIS,', WH], [29.887, 'IN DEM EHRGEIZ', WH], [30.481, 'AUSGELACHT WIRD,', RD, 1], [31.384, 'MACHT LEISE KLEINER,', RD], [32.42, 'WAS DU GLAUBST', WH], [32.902, 'ZU VERDIENEN.', RD, 1],
  [33.618, 'NIEMAND', WH], [34.069, 'WEHRT SICH LANGE', WH], [34.803, 'GEGEN SEIN UMFELD.', WH, 1], [35.736, 'ENTWEDER DU GEHST', GOLD], [37.33, 'WEIL ES ZU KLEIN IST,', GOLD, 1], [38.323, 'ODER DU WIRST', WH], [38.939, 'LANGSAM DAZU.', RD, 1],
  [39.92, 'WER ZIEHT DICH', GOLD], [40.829, 'NACH OBEN?', GOLD, 1], [41.421, 'SCHREIB ES', WH], [41.751, 'IN DIE KOMMENTARE', WH, 1],
];
const KW_END = 42.6;
const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);

function crown(x, y, s = 1, col = GOLD, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); lineStyle(col, 4, a); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(-22, -12); ctx.lineTo(-10, -2); ctx.lineTo(0, -16); ctx.lineTo(10, -2); ctx.lineTo(22, -12); ctx.lineTo(20, 8); ctx.closePath(); ctx.fill(); ctx.restore(); }
function rich(x, y, s = 1, o = {}) { const r = pawn(x, y, { s, col: o.col || WH, ...o }); crown(r.head[0], r.head[1] - 34 * s, s, GOLD, o.alpha ?? 1); return r; }
function meter(x, y, h, v, label, col = GOLD, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; lineStyle(WH, 3); ctx.strokeRect(x - 20, y - h, 40, h); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.fillRect(x - 14, y - 6 - (h - 12) * v, 28, (h - 12) * v); ctx.restore(); text(label, x, y + 34, { size: 24, w: 800, ls: 4, color: '#bbb', alpha: a }); }
function sayBox(x, y, str, col, a) { if (a <= 0) return; const w = textW(str, 34, 900) + 70; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.scale(lerp(0.5, 1, clamp(a)), lerp(0.5, 1, clamp(a))); lineStyle(col, 5); ctx.fillStyle = 'rgba(12,12,13,0.95)'; ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 100, 26); ctx.moveTo(-40, 50); ctx.lineTo(-70, 95); ctx.lineTo(-5, 50); ctx.fill(); ctx.stroke(); ctx.restore(); text(str, x, y + 2, { size: 34, w: 900, color: col, alpha: clamp(a) }); }
function laughWaves(x, y, t, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const r = 18 + ((t * 2 + k / 3) % 1) * 40; ctx.globalAlpha = a * (1 - ((t * 2 + k / 3) % 1)); ctx.beginPath(); ctx.arc(x, y, r, -0.7, 0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke(); } ctx.restore(); }

// 0 – Hook
function u0(t) {
  const tl = 3.297; bgE(t, t > tl ? 2 : 0);
  cam(CX, 1080, lerp(1.25, 1, prog(t, 0, SENT[1], 'out')), () => {
    floor(); cone(CX, 1, 220); pawn(CX, VY, { s: 1.3 });
    symFn(() => { ctx.save(); lineStyle(WH, 4); ctx.strokeRect(-18, -24, 36, 48); ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(9, -10); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(-9, 10); ctx.lineTo(4, 10); ctx.stroke(); ctx.restore(); }, 270, 900, 40, t, 0.28, WH);
    if (t > 0.9) xBadge(305, 865, prog(t, 0.9, 1.1), 22);
    sym('star', 810, 900, 40, t, 1.457, WH); if (t > 2.1) xBadge(845, 865, prog(t, 2.1, 2.3), 22);
    // Kreis aus Menschen erscheint
    for (let k = 0; k < 6; k++) { const an = Math.PI + k / 5 * Math.PI, p = prog(t, tl + k * 0.07, tl + 0.3 + k * 0.07, 'back'); if (p > 0) rich(CX + Math.cos(an) * 360, VY + Math.sin(an) * 40 - 10, 0.85 * p, { alpha: p, col: GOLD, glowCol: GOLD }); }
    if (t > tl) goldGlow(CX, VY - 140, 260, prog(t, tl, tl + 0.4) * 0.6);
  });
}
// 1 – Menschen, die schon da sind → Gehirn verschiebt „normal“
function u1(t) {
  const t0 = SENT[1], td = 5.717, tn = 7.819; bgE(t, 2);
  cam(CX, 1080, lerp(1.1, 1, prog(t, t0, SENT[2], 'out')), () => {
    floor();
    // Treppe zum Podest
    ctx.save(); lineStyle(WH, 4); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.moveTo(380, VY); for (let k = 0; k < 5; k++) { ctx.lineTo(380 + k * 50, VY - k * 50 - 50); ctx.lineTo(430 + k * 50, VY - k * 50 - 50); } ctx.lineTo(880, VY - 300); ctx.lineTo(880, VY); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    const p = prog(t, td, td + 0.3, 'back'); if (p > 0) { rich(700, VY - 300, 0.9 * p, { alpha: p }); rich(810, VY - 300, 0.9 * p, { alpha: p }); }
    pawn(220, VY, { s: 1.0, arm: t > td ? 150 : undefined });
    // „Normal“-Messer im Kopf
    const v = lerp(0.2, 0.9, prog(t, tn, tn + 0.9, 'io'));
    meter(170, 1060, 200, v, 'NORMAL', v > 0.6 ? GOLD : WH, prog(t, 7.256, 7.5));
  });
  symFn(() => { SCOL = GOLD; icon('bulb', 0, 0, 30, 1); SCOL = null; }, 330, 820, 32, t, 7.471, GOLD);
}
// 2 – zwei Millionäre: anfangen ist kein Traum
function u2(t) {
  const t0 = SENT[2], tt = 12.107, te = 13.691; bgE(t, 2);
  cam(CX, 1080, lerp(1.1, 1, prog(t, t0, SENT[3], 'out')), () => {
    floor(); cone(230, 0.8); cone(770, 0.8);
    desk(260, 1, VY); desk(800, 1, VY); rich(200, VY, 0.95, { sit: true, arm: 80 + Math.sin(t * 9) * 12 }); rich(740, VY, 0.95, { sit: true, arm: 80 + Math.sin(t * 9 + 1) * 12 });
    pawn(CX, VY, { s: 1.1, arm: t > te ? 150 : undefined });
    // Traum-Wolke platzt → Werkzeug
    const wa = prog(t, 11.1, 11.5, 'back') * (1 - prog(t, te - 0.1, te + 0.1));
    if (wa > 0) { ctx.save(); lineStyle(WH, 4, wa); ctx.fillStyle = 'rgba(14,14,15,0.9)'; ctx.beginPath(); for (const [dx, dy, r] of [[-75, 0, 60], [0, -36, 78], [78, 0, 60], [0, 30, 60]]) ctx.arc(CX + dx, 960 + dy, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); text('TRAUM', CX, 968, { size: 40, w: 900, alpha: wa, ls: 3 }); }
    if (t > te) { sym('tool', CX - 80, 960, 34, t, te, GOLD); sym('chart', CX + 80, 960, 34, t, te + 0.1, GOLD); }
  });
}
// 3 – Scheitern = Information
function u3(t) {
  const t0 = SENT[3], ti = 16.239; bgE(t, t > ti ? 2 : 1);
  cam(CX, 1080, 1, () => {
    floor(); desk(330, 1, VY); pawn(270, VY, { s: 1.0, sit: true, arm: 80 });
    // Chart: fällt, dann Glühbirne, dann steigt
    const p = prog(t, t0 + 0.2, ti, 'io'), q = prog(t, ti, ti + 1.2, 'io');
    ctx.save(); lineStyle(WH, 4); ctx.strokeRect(560, 820, 380, 260); ctx.restore();
    ctx.save(); lineStyle(t > ti ? GOLD : RD, 6); ctx.beginPath(); ctx.moveTo(590, 880);
    const pts = [[650, 900], [710, 950], [770, 1040]]; pts.forEach(([x, y], k) => { if (p > k / 3) ctx.lineTo(lerp(k ? pts[k - 1][0] : 590, x, clamp(p * 3 - k)), lerp(k ? pts[k - 1][1] : 880, y, clamp(p * 3 - k))); });
    if (q > 0) { ctx.lineTo(lerp(770, 910, q), lerp(1040, 850, q)); } ctx.stroke(); ctx.restore();
    if (t > ti) symFn(() => { SCOL = GOLD; icon('bulb', 0, 0, 30, 1); SCOL = null; }, 770, 1040, 34, t, ti, GOLD, { float: 0 });
  });
  if (t > 17.99) sym('q', 220, 830, 28, t, 17.99, RD);
}
// 4 – ein Jahr in einer Gruppe, in der jeder etwas aufbaut
function u4(t) {
  const t0 = SENT[4], tj = 19.632; bgE(t, 2);
  const m = Math.floor(lerp(1, 12, prog(t, tj, SENT[5] - 0.1)));
  cam(CX, 1080, lerp(1.05, 0.95, prog(t, t0, SENT[5])), () => {
    floor();
    for (let k = 0; k < 5; k++) { const x = 120 + k * 180, me = k === 2; pawn(x, VY, { s: 0.8, arm: 80 + Math.sin(t * 8 + k) * 15, col: me ? WH : '#d8d8dc' }); const n = Math.floor(lerp(1, 7, prog(t, tj + k * 0.1, SENT[5]))); for (let b = 0; b < n; b++) block(x + 60, VY - 18 - b * 34, 50, 30, GOLD, 1); }
    for (let k = 0; k < 12; k++) { ctx.save(); ctx.fillStyle = k < m ? GOLD : 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(CX - 275 + k * 50, 820, 9, 0, 7); ctx.fill(); ctx.restore(); }
  });
  text('MONAT ' + m, CX, 770, { size: 30, w: 900, ls: 5, color: GOLD, alpha: prog(t, tj, tj + 0.3) });
}
// 5 – die Frage: realistisch? → was hast du diese Woche getan?
function u5(t) {
  const t0 = SENT[5], tr = 23.153, tw = 25.07; bgE(t, t > tw ? 2 : 0);
  cam(CX, 1080, 1, () => {
    floor(); pawn(300, VY, { s: 1.15 }); rich(760, VY, 1.0, { arm: 120 });
    const a1 = prog(t, tr - 0.1, tr + 0.2, 'back') * (1 - prog(t, 24.5, 24.7));
    if (a1 > 0) { sayBox(620, 950, 'REALISTISCH?', RD, a1); if (t > 23.8) xBadge(760, 905, prog(t, 23.8, 24.0), 24); }
    const a2 = prog(t, tw - 0.1, tw + 0.2, 'back');
    if (a2 > 0) { sayBox(620, 950, 'DIESE WOCHE?', GOLD, a2); }
    if (t > 25.993) okBadge(300, VY - 300, prog(t, 25.993, 26.2), 30);
  });
}
// 6 – Rehook: andere Richtung
function u6(t) {
  const t0 = SENT[6], ta = 28.065; bgE(t, t > ta ? 1 : 2);
  floor();
  for (let k = 0; k < 3; k++) rich(150 + k * 120, VY, 0.85, { col: GOLD, glowCol: GOLD });
  for (let k = 0; k < 3; k++) pawn(640 + k * 110, VY, { s: 0.85, col: '#8d8f94', glow: 0 });
  ctx.save(); lineStyle(GOLD, 12, prog(t, t0, t0 + 0.3, 'back')); ctx.beginPath(); ctx.moveTo(270, 1150); ctx.lineTo(270, 900); ctx.moveTo(225, 945); ctx.lineTo(270, 895); ctx.lineTo(315, 945); ctx.stroke(); ctx.restore();
  ctx.save(); lineStyle(RD, 12, prog(t, ta, ta + 0.3, 'back')); ctx.beginPath(); ctx.moveTo(810, 900); ctx.lineTo(810, 1150); ctx.moveTo(765, 1105); ctx.lineTo(810, 1155); ctx.lineTo(855, 1105); ctx.stroke(); ctx.restore();
}
// 7 – Kreis, der Ehrgeiz auslacht, macht dein Ziel kleiner
function u7(t) {
  const t0 = SENT[7], tl = 30.481, tk = 31.384; bgE(t, 1);
  const val = lerp(50000, 4000, E.io(prog(t, tk, 33.3)));
  cam(CX, 1080, lerp(1, 1.08, prog(t, t0, SENT[8])), () => {
    floor();
    for (let k = 0; k < 6; k++) { const x = [110, 230, 350, 700, 800, 900][k]; pawn(x, VY, { s: 0.8, col: '#9a9ba0', glow: 0, f: x < CX ? 1 : -1 }); if (t > tl) laughWaves(x, VY - 120, t + k * 0.2, prog(t, tl, tl + 0.2)); }
    pawn(CX, VY, { s: 1.1, arm: t < tk ? 150 : 60 });
    const sz = lerp(1, 0.45, prog(t, tk, 33.3, 'io'));
    symFn(() => text('€', 0, 3, { size: 46, w: 900, color: t > tk ? RD : GOLD }), CX, VY - 330, 46 * sz, t, t0 + 0.2, t > tk ? RD : GOLD, { float: 3 });
  });
  text('DEIN ZIEL', CX, 760, { size: 26, w: 800, ls: 5, color: '#bbb', alpha: prog(t, t0, t0 + 0.3) });
  text(fmt(Math.round(val / 100) * 100) + '/MONAT', CX, 820, { size: 52, w: 900, color: t > tk ? RD : GOLD, alpha: prog(t, t0, t0 + 0.3) });
}
// 8 – Raum „Normal“: rausgehen oder dazu werden
function u8(t) {
  const t0 = SENT[8], tv = 36.213, tl = 38.939; bgE(t, t > tl ? 1 : t > tv ? 2 : 0);
  cam(CX, 1080, 1, () => {
    floor();
    // kleiner Raum
    ctx.save(); lineStyle(WH, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(230, VY - 300, 340, 300); ctx.fill(); ctx.stroke(); ctx.restore();
    text('NORMAL', 400, VY - 330, { size: 28, w: 900, ls: 6, color: '#bbb' });
    const door = prog(t, tv - 0.3, tv + 0.2, 'out'); ctx.save(); lineStyle(WH, 5); ctx.beginPath(); ctx.moveTo(570, VY - 240); ctx.lineTo(570 + door * 120, VY - 240 - door * 30); ctx.lineTo(570 + door * 120, VY + door * 10); ctx.lineTo(570, VY); ctx.stroke(); ctx.restore();
    if (door > 0) { ctx.save(); ctx.globalAlpha = 0.25 * door; const g = ctx.createLinearGradient(570, 0, 1000, 0); g.addColorStop(0, GOLD); g.addColorStop(1, 'rgba(245,196,81,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(570, VY - 240); ctx.lineTo(1000, VY - 360); ctx.lineTo(1000, VY + 20); ctx.lineTo(570, VY); ctx.fill(); ctx.restore(); }
    // Weg 1: geht hinaus ins Licht; Weg 2 (Geist): verblasst im Raum
    const go = prog(t, tv, 37.9, 'io'); pawn(lerp(400, 820, go), VY, { s: 1.0, col: go > 0.5 ? GOLD : WH, glowCol: go > 0.5 ? GOLD : undefined });
    if (t > 38.323) pawn(400, VY, { s: 1.0, col: '#8d8f94', glow: 0, alpha: 0.5 + 0.3 * Math.sin(t * 3), arm: undefined });
  });
}
// 9 – CTA
function u9(t) {
  const t0 = SENT[9]; bgE(t, 2);
  const up = prog(t, t0, t0 + 1.0, 'out');
  rich(220, lerp(1300, 1000, up), 0.8, { col: GOLD, glowCol: GOLD, arm: 160, armL: 160 });
  ctaScene(t, t0 + 0.1, 41.421, GOLD); floor(0.4);
}
const VS = [u0, u1, u2, u3, u4, u5, u6, u7, u8, u9];
