// Preview „Die 1 %-Challenge“ – Serien-Intro ~11 s
const KW = [[0.24, 'TAG 1', GOLD, 1], [0.97, 'VON 365.', WH], [2.6, 'JEDEN TAG', WH], [3.27, '+1 %', GOLD, 1], [4.4, 'NACH 1 JAHR:', WH], [5.67, '37× STÄRKER.', GOLD, 1], [7.57, 'REGEL NR. 1?', WH, 1], [8.91, 'DU ENTSCHEIDEST.', GOLD, 1]];
const KW_END = 10.4; const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const SERIES = t => seriesTag(t, '1 %-CHALLENGE', 'NEUE SERIE');
function v0(t) {
  bgE(t, 2);
  cam(CX, 1080, lerp(1.25, 1, prog(t, 0, 2.4, 'out')), () => {
    floor(); cone(CX, 1, 230); pawn(CX - 200, VY, { s: 1.15 });
    const p = prog(t, 0.24, 0.55, 'back'); ctx.save(); ctx.translate(CX + 170, 1060); ctx.scale(p, p); lineStyle(GOLD, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(-130, -150, 260, 300, 24); ctx.fill(); ctx.stroke(); ctx.fillStyle = GOLD; ctx.fillRect(-130, -150, 260, 60); ctx.restore();
    text('TAG', CX + 170, 945, { size: 26, w: 900, color: '#111', alpha: p, ls: 6 });
    text('1', CX + 170, 1060, { size: 130, w: 900, color: GOLD, alpha: p });
    text('/ 365', CX + 170, 1160, { size: 30, w: 800, color: '#bbb', alpha: prog(t, 0.97, 1.2) });
  });
}
function v1(t) {
  const t0 = SENT[1]; bgE(t, 2); floor();
  const g = prog(t, 3.27, 4.3, 'out');
  bar(330, VY, 150, 260, '#8d8f94', 1); text('NICHTS TUN', 330, VY + 50, { size: 24, w: 800, color: '#999', ls: 3 }); text('1,00', 330, VY - 300, { size: 40, w: 900, color: '#bbb' });
  bar(650, VY, 150, 260 + 120 * g, GOLD, 1); text('+1 % / TAG', 650, VY + 50, { size: 24, w: 800, color: GOLD, ls: 3 }); text(g > 0 ? '1,01' : '1,00', 650, VY - 300 - 120 * g, { size: 40, w: 900, color: GOLD });
  sym('chart', 650, 820, 30, t, 3.49, GOLD);
}
function v2(t) {
  const t0 = SENT[2]; bgE(t, 2); floor();
  const p = prog(t, t0 + 0.2, 6.9, 'io'), n = Math.pow(1.01, 365 * p);
  ctx.save(); lineStyle(GOLD, 7); ctx.beginPath(); for (let i = 0; i <= 60 * p; i++) { const u = i / 60, x = 160 + u * 700, y = VY - 40 - (Math.pow(1.01, 365 * u) - 1) / 36.8 * 520; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
  ctx.save(); lineStyle('#8d8f94', 4); ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(160, VY - 40); ctx.lineTo(160 + 700 * p, VY - 40); ctx.stroke(); ctx.restore();
  pawn(160 + 700 * p, VY - 40 - (n - 1) / 36.8 * 520 + 0, { s: 0.6 + 0.4 * p, col: GOLD, glowCol: GOLD });
  text(n.toFixed(1).replace('.', ',') + '×', 300, 860, { size: 70, w: 900, color: GOLD });
  text('TAG ' + Math.max(1, Math.round(365 * p)), 300, 930, { size: 26, w: 800, ls: 4, color: '#bbb' });
}
function v3(t) {
  const t0 = SENT[3]; bgE(t, 2);
  const p = prog(t, t0, t0 + 0.3, 'back'); ctx.save(); ctx.translate(300, 1230); ctx.rotate(-0.06); ctx.scale(p, p); lineStyle(GOLD, 5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(-150, -110, 300, 220, 18); ctx.fill(); ctx.stroke(); ctx.restore();
  text('REGEL NR. 1', 300, 1185, { size: 30, w: 900, color: GOLD, alpha: p }); text('???', 300, 1260, { size: 70, w: 900, color: WH, alpha: p });
  ctaScene(t, t0 + 0.6, 8.91, GOLD); floor(0.4);
}
const VS = [v0, v1, v2, v3];
