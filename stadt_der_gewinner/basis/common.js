// Serien-Kennung oben (unter der TikTok-Leiste): kleines „SERIE“-Label + Titel, erscheint in den ersten 0,3 s.
function seriesTag(t, title, sub, col = GOLD) {
  const a = prog(t, 0.05, 0.35, 'out'); if (a <= 0) return;
  const w = textW(title, 42, 900) + 80;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(CX, 298); ctx.scale(lerp(0.8, 1, a), lerp(0.8, 1, a));
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.fillStyle = 'rgba(10,10,11,0.85)';
  ctx.beginPath(); ctx.roundRect(-w / 2, -35, w, 70, 35); ctx.fill(); ctx.stroke(); ctx.restore();
  text(title, CX, 300, { size: 42, w: 900, color: col, alpha: a });
  text(sub, CX, 245, { size: 22, w: 800, ls: 8, color: '#bbb', alpha: a });
}
