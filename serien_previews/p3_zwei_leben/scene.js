// Preview „Zwei Leben“ – Serien-Intro ~8 s
const KW = [[0.07, 'ZWEI LEBEN.', WH, 1], [0.72, 'GLEICHER START.', WH], [1.72, 'EINER HANDELT.', GOLD, 1], [2.62, 'EINER WARTET.', '#9a9ba0', 1], [3.52, 'JEDES VIDEO', WH], [4.29, '+1 JAHR.', GOLD, 1], [5.66, 'JAHR 1', GOLD, 1], [6.21, 'BEGINNT JETZT.', WH, 1]];
const KW_END = 7.7; const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const SERIES = t => seriesTag(t, 'ZWEI LEBEN', 'NEUE SERIE');
function v0(t) {
  bgE(t, 0); cam(CX, 1080, lerp(1.2, 1, prog(t, 0, 1.6, 'out')), () => {
    floor(); cone(330, 1, 190); cone(750, 1, 190); pawn(330, VY, { s: 1.15 }); pawn(750, VY, { s: 1.15 });
    ctx.save(); lineStyle(WH, 5, prog(t, 0.72, 1.0)); ctx.beginPath(); ctx.moveTo(180, VY + 30); ctx.lineTo(900, VY + 30); ctx.stroke(); ctx.restore();
    text('START', CX, VY + 80, { size: 30, w: 900, ls: 8, alpha: prog(t, 0.72, 1.0) });
  });
}
function v1(t) {
  const t0 = SENT[1]; bgE(t, 0); floor(); cone(330, 1, 190); cone(750, 0.5, 190);
  pawn(330, VY, { s: 1.1, col: GOLD, glowCol: GOLD, arm: 80 + Math.sin(t * 10) * 25 });
  const n = Math.floor(lerp(0, 6, prog(t, 2.13, 3.4))); for (let b = 0; b < n; b++) block(450, VY - 18 - b * 36, 70, 32, GOLD, 1);
  ctx.save(); ctx.globalAlpha = prog(t, 2.62, 2.9); ctx.fillStyle = '#2a2b2e'; ctx.strokeStyle = '#6b6d72'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(640, VY - 90, 220, 90, 20); ctx.fill(); ctx.stroke(); ctx.restore();
  pawn(750, VY - 60, { s: 1.0, col: '#8d8f94', glow: 0, sit: true });
  if (t > 2.93) sym('q', 750, 860, 24, t, 2.93, '#8d8f94');
}
function v2(t) {
  const t0 = SENT[2]; bgE(t, 2); floor();
  const y = Math.min(5, Math.floor(prog(t, 4.29, 5.5) * 5));
  pawn(330, VY, { s: 1.0 + y * 0.05, col: GOLD, glowCol: GOLD, arm: 150 }); pawn(750, VY, { s: 1.0, col: '#8d8f94', glow: 0 });
  text('JAHR ' + y, CX, 820, { size: 60, w: 900, color: GOLD, alpha: prog(t, t0, t0 + 0.3) });
  text(fmt(y * 15000), 330, 1000, { size: 38, w: 900, color: GOLD, alpha: prog(t, 4.29, 4.5) });
  text('0 €', 750, 1000, { size: 38, w: 900, color: '#8d8f94', alpha: prog(t, 4.29, 4.5) });
}
function v3(t) {
  const t0 = SENT[3]; bgE(t, 2);
  cam(CX, 1080, lerp(1, 1.12, prog(t, t0, DUR)), () => {
    floor(); cone(CX, 1, 230);
    pawn(lerp(330, CX, prog(t, 6.21, 6.9, 'io')), VY, { s: 1.15, col: GOLD, glowCol: GOLD, arm: t > 6.21 ? 160 : 90 }); pawn(780, VY, { s: 1.0, col: '#8d8f94', glow: 0, alpha: 0.6 });
    goldGlow(CX, 1000, 240, prog(t, 5.66, 6.0) * 0.6);
    text('1', CX, 980, { size: 180, w: 900, color: GOLD, alpha: prog(t, 5.66, 5.9, 'back') });
  });
}
const VS = [v0, v1, v2, v3];
