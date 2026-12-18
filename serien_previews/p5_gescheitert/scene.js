// Preview „100× gescheitert“ – Serien-Intro ~11 s
const KW = [[0.13, 'GESCHEITERT:', RD], [0.72, '0 / 100', WH, 1], [1.99, 'JEDER FEHLSCHLAG', RD], [3.05, '= EIN VIDEO.', WH, 1], [4.04, 'UND JEDER BRINGT', WH], [5.19, 'EINE LEKTION.', GOLD, 1], [6.25, 'ZÄHL MIT.', GOLD, 1], [7.21, 'FEHLSCHLAG NR. 1', RD], [8.62, 'KOMMT MORGEN.', GOLD, 1]];
const KW_END = 10.0; const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const SERIES = t => seriesTag(t, '100× GESCHEITERT', 'NEUE SERIE', RD);
function grid(t, n, col1, tFirst, gold) {
  for (let i = 0; i < 100; i++) { const r = Math.floor(i / 10), c = i % 10, on = i < n, x = 290 + c * 56, y = 760 + r * 52; const g = gold && i === 0;
    ctx.save(); ctx.globalAlpha = on ? 1 : 0.15; lineStyle(g ? GOLD : on ? col1 : WH, 3); ctx.beginPath(); if (g) { ctx.arc(x, y, 14, 0, 7); } else { ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13); ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13); } ctx.stroke(); ctx.restore(); }
}
function v0(t) { bgE(t, 1); cam(CX, 1000, lerp(1.25, 1, prog(t, 0, 1.8, 'out')), () => { grid(t, 0, RD); }); floor(); pawn(160, VY, { s: 0.95 }); }
function v1(t) { const t0 = SENT[1]; bgE(t, 1); grid(t, t > 2.49 ? 1 : 0, RD); floor(); pawn(160, VY, { s: 0.95 }); if (t > 2.49) { const p = prog(t, 2.49, 2.8, 'back'); ctx.save(); ctx.globalAlpha = p; lineStyle(RD, 5); ctx.beginPath(); ctx.moveTo(290, 760); ctx.lineTo(520, 1320); ctx.stroke(); ctx.restore(); } sym('cam', 560, 1330, 34, t, 3.44, RD); }
function v2(t) { const t0 = SENT[2]; bgE(t, 2); grid(t, 1, RD, 0, t > 5.19); floor(); pawn(160, VY, { s: 0.95, col: t > 5.19 ? GOLD : WH, glowCol: t > 5.19 ? GOLD : undefined }); symFn(() => { SCOL = GOLD; icon('bulb', 0, 0, 30, 1); SCOL = null; }, 560, 1330, 34, t, 5.19, GOLD); }
function v3(t) {
  const t0 = SENT[3]; bgE(t, 2); floor();
  const p = prog(t, 7.21, 7.5, 'back'); goldGlow(CX, 1050, 260, p * 0.5);
  text('FEHLSCHLAG', CX, 900, { size: 32, w: 800, ls: 8, color: '#bbb', alpha: p });
  text('#1', CX, 1060, { size: 200, w: 900, color: RD, alpha: p });
  const q = prog(t, 8.62, 8.9, 'back'); ctx.save(); ctx.translate(CX, 1290); ctx.scale(q, q); lineStyle(GOLD, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(-150, -45, 300, 90, 45); ctx.fill(); ctx.stroke(); ctx.restore();
  text('MORGEN', CX, 1292, { size: 40, w: 900, ls: 6, color: GOLD, alpha: q });
  pawn(160, VY, { s: 0.95, arm: t > 6.25 ? 150 : undefined });
}
const VS = [v0, v1, v2, v3];
