// Preview „Der Ausreden-Killer“ – Serien-Intro ~10 s
const KW = [[0.13, 'DEINE AUSREDE.', RD, 1], [1.34, 'MEINE ANTWORT.', GOLD, 1], [2.44, 'KEINE ZEIT?', RD], [3.19, 'ZU ALT?', RD], [3.77, 'KEIN GELD?', RD, 1], [4.65, 'SCHREIB DEINE AUSREDE', WH], [5.9, 'IN DIE KOMMENTARE.', WH, 1], [6.81, 'DIE BESTE', WH], [7.25, 'ZERLEGE ICH.', GOLD, 1]];
const KW_END = 9.2; const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const SERIES = t => seriesTag(t, 'DER AUSREDEN-KILLER', 'NEUE SERIE');
function cmt(x, y, str, col, a, rot = 0) { if (a <= 0) return; const w = Math.max(420, textW(str, 38, 800) + 130); ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(0.6, 1, clamp(a)), lerp(0.6, 1, clamp(a))); lineStyle(col, 5); ctx.fillStyle = 'rgba(14,14,15,0.96)'; ctx.beginPath(); ctx.roundRect(-w / 2, -55, w, 110, 22); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-w / 2 + 45, 0, 22, 0, 7); ctx.fill(); ctx.restore(); text(str, x + 30, y + 2, { size: 38, w: 800, color: WH, alpha: clamp(a) }); }
function v0(t) {
  bgE(t, t > 1.34 ? 2 : 1); floor();
  cmt(CX - 40, 930, '„hab keine zeit…“', RD, prog(t, 0.2, 0.5, 'back'), -0.03);
  cmt(CX + 20, 1130, 'Doch. 20 Min. am Tag.', GOLD, prog(t, 1.4, 1.7, 'back'), 0.02);
  pawn(200, VY, { s: 1.0, col: t > 1.34 ? GOLD : WH, glowCol: t > 1.34 ? GOLD : undefined, arm: t > 1.34 ? 150 : undefined });
}
function v1(t) {
  const t0 = SENT[1]; bgE(t, 1); floor();
  [['KEINE ZEIT?', 2.44, 'target'], ['ZU ALT?', 3.19, 'q'], ['KEIN GELD?', 3.77, 'dollar']].forEach(([s, tt, ic], i) => { cmt(CX - 30 + (i - 1) * 40, 830 + i * 180, s, RD, prog(t, tt, tt + 0.25, 'back'), (i - 1) * 0.04); });
}
function v2(t) { const t0 = SENT[2]; bgE(t, 2); pawn(200, 1350, { s: 0.9, arm: 140 }); ctaScene(t, t0 + 0.1, 5.9, GOLD); floor(0.4); }
function v3(t) {
  const t0 = SENT[3], tz = 7.25; bgE(t, 2); floor();
  if (t < tz) cmt(CX, 1000, '„bin zu alt dafür“', RD, prog(t, t0, t0 + 0.25, 'back'));
  else { const p = prog(t, tz, tz + 0.8, 'out'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; block(CX + Math.cos(a) * 340 * p + (i - 5) * 30, 1000 + Math.sin(a) * 260 * p + 300 * p * p, 60, 34, RD, 1 - p * 0.7, a * p * 2); } }
  pawn(CX, VY, { s: 1.15, col: GOLD, glowCol: GOLD, arm: t > tz ? 170 : 100 });
  if (t > tz) sym('star', 820, 1200, 30, t, tz + 0.1, GOLD);
}
const VS = [v0, v1, v2, v3];
