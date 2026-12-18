// Preview „Stadt der Gewinner“ – Serien-Intro ~10 s
const KW = [[0.19, 'WILLKOMMEN IN DER', WH], [0.71, 'STADT DER GEWINNER.', GOLD, 1], [2.01, '1 FOLLOWER', WH, 1], [3.19, '= 1 BEWOHNER.', GOLD, 1], [4.07, 'NEBENAN:', WH], [4.7, 'NORMALIEN.', RD, 1], [5.6, 'STADT DER AUSREDEN.', RD], [7.04, 'WELCHES GEBÄUDE', WH], [8.09, 'ZUERST?', GOLD, 1]];
const KW_END = 9.2; const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const SERIES = t => seriesTag(t, 'STADT DER GEWINNER', 'NEUE SERIE');
const TOWERS = [[150, 90, 300], [260, 110, 430], [380, 80, 250], [490, 120, 520], [620, 90, 340], [730, 110, 460], [850, 80, 280]];
function towers(t, t0, col, a = 1, k = 1) { TOWERS.forEach(([x, w, h], i) => { const p = prog(t, t0 + i * 0.08, t0 + 0.4 + i * 0.08, 'out'); if (p <= 0) return; ctx.save(); ctx.globalAlpha = a; lineStyle(col, 4); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(x - w / 2, VY - h * k * p, w, h * k * p); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = col; for (let r = 1; r < h * k * p / 40 - 1; r++) for (let c = 0; c < 2; c++) if ((r * 3 + c + i) % 4) ctx.fillRect(x - w / 4 + c * w / 2 - 8, VY - h * k * p + r * 40, 16, 18); ctx.restore(); }); }
function v0(t) { bgE(t, 2); cam(CX, 1080, lerp(1.2, 1, prog(t, 0, 2, 'out')), () => { floor(); towers(t, 0.3, GOLD); goldGlow(CX, VY - 250, 380, 0.4); }); }
function v1(t) {
  const t0 = SENT[1]; bgE(t, 2); floor(); towers(t, -5, GOLD, 0.35);
  const n = Math.floor(lerp(1, 12, prog(t, t0 + 0.4, 3.9)));
  for (let i = 0; i < n; i++) { const x = 140 + (i % 6) * 140, row = Math.floor(i / 6); const d = prog(t, t0 + 0.4 + i * 0.16, t0 + 0.7 + i * 0.16, 'back'); pawn(x, VY - row * 0 + (1 - d) * -300, { s: 0.7 - row * 0.12, col: GOLD, glowCol: GOLD, alpha: clamp(d * 2) }); }
  text('BEWOHNER: ' + n, CX, 800, { size: 44, w: 900, color: GOLD });
  sym('heart', 820, 900, 26, t, 2.51, GOLD);
}
function v2(t) {
  const t0 = SENT[2]; bgE(t, t > 4.7 ? 1 : 0); floor();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, CX, 1920); ctx.clip(); towers(t, -5, GOLD, 0.9, 0.8); ctx.restore();
  ctx.save(); lineStyle(WH, 3, 0.5); ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(CX, 760); ctx.lineTo(CX, VY); ctx.stroke(); ctx.restore();
  const p = prog(t, 4.6, 5.1, 'out');
  for (let i = 0; i < 4; i++) { const x = 600 + i * 95; ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = '#2a2b2e'; ctx.strokeStyle = '#6b6d72'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(x - 36, VY - 140 - (i % 2) * 40, 72, 140 + (i % 2) * 40); ctx.fill(); ctx.stroke(); ctx.restore(); }
  text('NORMALIEN', 740, 820, { size: 36, w: 900, color: RD, alpha: p });
  if (t > 5.6) for (let i = 0; i < 3; i++) sym(['q', 'warn', 'q'][i], 640 + i * 110, 930, 22, t, 5.6 + i * 0.12, RD);
}
function v3(t) {
  const t0 = SENT[3]; bgE(t, 2); towers(t, -5, GOLD, 0.25);
  const p = prog(t, t0, t0 + 0.3, 'back');
  ctx.save(); lineStyle(GOLD, 5, p); ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 40; ctx.strokeRect(160, VY - 380, 240, 380); ctx.restore();
  text('?', 280, VY - 190, { size: 130, w: 900, color: GOLD, alpha: p });
  ctaScene(t, t0 + 0.3, 8.09, GOLD); floor(0.4);
}
const VS = [v0, v1, v2, v3];
