// Stadt der Gewinner – Folge 1 „Die Gründung“ (~30 s)
// Ablauf jeder Folge: Hook/Rückblick → Bewohner → neues Gebäude → Normalien-Moment → Cliffhanger → Abstimmung (CTA)
const KW = [
  [0.19, 'TAG 1', GOLD, 1], [0.79, 'STADT DER GEWINNER.', GOLD, 1], [1.95, 'HIER WOHNT NUR,', WH], [2.86, 'WER HANDELT,', GOLD, 1], [3.64, 'STATT ZU WARTEN.', WH],
  [4.79, '1 FOLLOWER', WH, 1], [5.8, '= 1 BEWOHNER.', GOLD, 1], [6.68, 'GERADE SIND WIR', WH], [8.1, 'GENAU EINER.', WH, 1], [8.64, 'DU KÖNNTEST', WH], [9.3, 'NUMMER 2 SEIN.', GOLD, 1],
  [10.11, 'UNSER ERSTES GEBÄUDE:', WH], [11.43, 'DAS HAUS DER FEHLER.', GOLD, 1], [13.34, 'JEDER FEHLSCHLAG', RD], [14.14, 'WIRD GEFEIERT,', GOLD, 1], [14.72, 'NICHT VERSTECKT.', WH],
  [15.51, 'DIREKT NEBENAN:', WH], [16.91, 'NORMALIEN.', RD, 1], [17.95, 'DIE STADT DER AUSREDEN.', RD], [19.3, 'DORT BAUT NIEMAND', WH], [20.62, 'WEIL ES JA', WH], [21.03, 'MORGEN AUCH NOCH GEHT.', RD, 1],
  [22.13, 'ABER', WH, 1], [22.61, 'EINER AUS NORMALIEN', WH], [23.51, 'SCHAUT SCHON RÜBER.', GOLD, 1],
  [24.73, 'WELCHES GEBÄUDE', WH], [25.85, 'ALS NÄCHSTES?', GOLD, 1], [26.5, 'SCHREIB ES', WH], [27.08, 'IN DIE KOMMENTARE.', WH, 1], [28.02, 'TOP-KOMMENTAR', GOLD], [29.07, 'WIRD GEBAUT.', GOLD, 1],
];
const KW_END = 29.9; const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const SERIES = t => seriesTag(t, 'STADT DER GEWINNER', 'FOLGE 1');

// 0 – Hook: Tor öffnet sich, der Gründer geht hinein
function f0(t) {
  bgE(t, 2);
  cam(CX, 1080, lerp(1.3, 1, prog(t, 0, 2.6, 'out')), () => {
    floor(); cone(CX, 1, 260); tor(CX, t, prog(t, 0.6, 1.1, 'out'));
    const w = prog(t, 2.86, 4.6, 'io');
    pawn(lerp(120, CX, w), VY, { s: 1.1, col: t > 2.86 ? GOLD : WH, glowCol: t > 2.86 ? GOLD : undefined });
    if (t > 3.64) { pawn(900, VY, { s: 0.9, col: '#8d8f94', glow: 0, sit: true, alpha: prog(t, 3.64, 3.9) }); }
  });
}
// 1 – Bewohner: 1 Follower = 1 Bewohner, Platz für Nummer 2
function f1(t) {
  const t0 = SENT[1]; bgE(t, 2); floor(); cone(330, 1, 200);
  pawn(330, VY, { s: 1.15, col: GOLD, glowCol: GOLD, arm: t > 8.1 ? 150 : undefined });
  text('#1', 330, VY - 300, { size: 44, w: 900, color: GOLD, alpha: prog(t, 5.8, 6.1) });
  bewohner(CX, 860, 1, prog(t, 5.8, 6.1, 'out'));
  const p = prog(t, 8.64, 9.0, 'back');
  if (p > 0) { ctx.save(); ctx.globalAlpha = p; ctx.setLineDash([12, 10]); ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(720, VY - 230, 46, 0, 7); ctx.moveTo(650, VY); ctx.quadraticCurveTo(650, VY - 170, 720, VY - 175); ctx.quadraticCurveTo(790, VY - 170, 790, VY); ctx.stroke(); ctx.restore();
    text('#2', 720, VY - 330, { size: 44, w: 900, color: GOLD, alpha: p }); text('DU?', 720, VY - 90, { size: 36, w: 900, color: GOLD, alpha: prog(t, 9.3, 9.5) }); }
}
// 2 – Erstes Gebäude: Haus der Fehler, rote X werden zu goldenen Sternen
function f2(t) {
  const t0 = SENT[2], tb = 11.43; bgE(t, 2);
  cam(CX, 1100, lerp(1.25, 1.12, prog(t, t0, SENT[3])), () => {
    floor();
    const g = prog(t, tb, tb + 1.3, 'out');
    gebaeude('haus', CX, VY, 1.5, GOLD, { grow: g, icon: 'star' });
    schild(CX, VY + 50, 'HAUS DER FEHLER', GOLD, prog(t, tb + 1.0, tb + 1.3), 26);
    pawn(200, VY, { s: 1.0, col: GOLD, glowCol: GOLD, arm: g < 1 ? 70 + Math.sin(t * 12) * 30 : 150 });
    if (g < 1 && t > tb) for (let k = 0; k < 6; k++) { const ph = (t * 2.5 + k / 6) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; ctx.fillStyle = GOLD; ctx.fillRect(CX - 140 + k * 55, VY - 10 - ph * 120, 6, 6); ctx.restore(); }
  });
  // Fehler fliegen rein (rot) und werden gefeiert (gold)
  for (let k = 0; k < 5; k++) {
    const t1 = 13.34 + k * 0.1, p = prog(t, t1, t1 + 0.5, 'out'); if (p <= 0) continue;
    const x = lerp([150, 300, 780, 860, 450][k], CX + (k - 2) * 60, p), y = lerp([700, 1500, 720, 1450, 650][k], 900, p);
    if (t < 14.14) { ctx.save(); lineStyle(RD, 6); ctx.beginPath(); ctx.moveTo(x - 18, y - 18); ctx.lineTo(x + 18, y + 18); ctx.moveTo(x + 18, y - 18); ctx.lineTo(x - 18, y + 18); ctx.stroke(); ctx.restore(); }
    else sym('star', CX + (k - 2) * 120, 880 - Math.abs(k - 2) * -20, 22, t, 14.14 + k * 0.05, GOLD);
  }
  if (t > 14.14) euroRise(CX, VY - 200, t, 14.14, 15.4, GOLD, 12, 300);
}
// 3 – Normalien: Kamerafahrt zur grauen Nachbarstadt, überall Ausreden
function f3(t) {
  const t0 = SENT[3], pan = prog(t, t0, 17.2, 'io'); bgE(t, t > 16.91 ? 1 : 2);
  ctx.save(); ctx.translate(-pan * 700, 0);
  floor(); stadt(t, { schilder: 0 }); goldGlow(400, VY - 200, 300, 0.4);
  ctx.save(); lineStyle(WH, 3, 0.5); ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(1000, 800); ctx.lineTo(1000, VY); ctx.stroke(); ctx.restore();
  ctx.translate(700, 0); normalien(t, { alpha: prog(t, 15.9, 16.5) });
  ctx.restore();
  // Bewohner von Normalien sitzen herum
  for (let k = 0; k < 3; k++) pawn(240 + k * 140, VY + 40, { s: 0.75, col: '#8d8f94', glow: 0, sit: true, alpha: pan });
  const chips = [['MORGEN.', 19.3, 260, 850, RD], ['KEINE ZEIT.', 19.7, 660, 860, RD], ['ZU RISKANT.', 20.1, 340, 960, RD], ['MORGEN.', 21.03, 720, 960, RD], ['MORGEN!', 21.2, 230, 1060, RD], ['MORGEN…', 21.4, 450, 1060, RD]];
  for (const [s, tt, x, y, c] of chips) ausrede(x, y, s, prog(t, tt, tt + 0.25, 'back'), c);
}
// 4 – Cliffhanger: einer aus Normalien schaut rüber
function f4(t) {
  const t0 = SENT[4], tl = 23.51; bgE(t, t > tl ? 2 : 0);
  cam(CX, 1150, lerp(1.0, 1.35, prog(t, t0, SENT[5], 'io')), () => {
    floor();
    // links goldener Schein der Stadt, rechts Normalien
    goldGlow(120, VY - 260, 320, 0.25 + 0.35 * prog(t, tl, tl + 0.4));
    ctx.save(); ctx.globalAlpha = 0.35; ctx.translate(-560, 0); stadt(t, { schilder: 0 }); ctx.restore();
    ctx.save(); lineStyle(WH, 3, 0.5); ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(420, 800); ctx.lineTo(420, VY); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(250, 0); normalien(t, { alpha: 0.6, schild: 0 }); ctx.restore();
    const turn = t > 22.61;
    pawn(560, VY, { s: 1.2, col: turn ? '#b9b2a0' : '#8d8f94', glow: turn ? 12 : 0, glowCol: GOLD, f: turn ? -1 : 1 });
    if (t > tl) { ctx.save(); ctx.globalAlpha = prog(t, tl, tl + 0.3) * (0.6 + 0.4 * Math.sin(t * 8)); ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.shadowColor = GOLD; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(560, VY - 230, 60, 0, 7); ctx.stroke(); ctx.restore(); }
  });
  if (t > 22.61) sym('q', 760, 900, 26, t, 22.61, '#9a9ba0');
}
// 5 – Abstimmung: welches Gebäude als Nächstes?
function f5(t) {
  const t0 = SENT[5]; bgE(t, 2);
  ctx.save(); ctx.globalAlpha = 0.55; floor(); stadt(t, { schilder: 0 }); ctx.restore();
  baustelle(400, t, prog(t, t0, t0 + 0.4), GOLD);
  ctaScene(t, 26.5, 27.08, GOLD);
  const p = prog(t, 28.02, 28.3, 'back'); if (p > 0) schild(CX, 1300, 'TOP-KOMMENTAR = NÄCHSTES GEBÄUDE', GOLD, p, 28);
}
const VS = [f0, f1, f2, f3, f4, f5];
