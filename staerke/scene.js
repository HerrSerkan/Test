// „Finde deine Stärke“ – Querformat 1920×1080, Szenen an den Sätzen der Stimme (SENT/WT aus words.js)

/* 0  Der einzige Weg, reich zu werden … — Figur reitet die Kurve, Diamant, Explosion nach oben */
const CH = (() => { const r = rng(11), p = []; let y = 600; for (let x = 120; x <= 1260; x += 9) { y += (r() - 0.5) * 34 - 0.35; y = clamp(y, 540, 640); p.push([x, y]); } return p; })();
function chartPt(u) { // u 0..1 → Punkt entlang Kurve (bis Diamant 0..0.55, danach exponentiell)
  if (u <= 0.55) { const i = (u / 0.55) * (CH.length - 1), k = Math.floor(i), f = i - k; const a = CH[k], b = CH[Math.min(k + 1, CH.length - 1)]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; }
  const v = (u - 0.55) / 0.45, e = CH[CH.length - 1]; return [e[0] + v * 560, e[1] - (Math.pow(v, 2.4)) * 480 + Math.sin(v * 40) * 6 * (1 - v)];
}
function s0(t) {
  const t0 = 0, t1 = SENT[1], tg = WT(0, 9); // „finden“
  const u = kf(t, [[t0, 0.08], [tg - 0.2, 0.55, 'lin'], [t1 - 0.25, 1, 'in']]);
  const z = kf(t, [[0, 1.45], [tg, 1.25], [t1, 0.8, 'io']]);
  const hp = chartPt(u), cx = lerp(Math.min(hp[0] + 220, 1080), 1000, prog(t, tg, t1, 'io')), cy = lerp(hp[1] - 60, 420, prog(t, tg, t1, 'io'));
  bgP(t);
  cam(cx, cy, z, () => {
    // Globus-Andeutung
    ctx.save(); ctx.globalAlpha = 0.12 * prog(t, tg, t1); strokeStyle(1, 2); ctx.shadowBlur = 0; ctx.beginPath(); ctx.arc(1180, 470, 300, 0, 7); for (let k = -2; k <= 2; k++) { ctx.moveTo(1180 + 300, 470 + k * 110); ctx.ellipse(1180, 470 + k * 110, Math.sqrt(300 * 300 - (k * 110) ** 2), 18, 0, 0, 7); } ctx.ellipse(1180, 470, 120, 300, 0, 0, 7); ctx.stroke(); ctx.restore();
    // 1-Million-Linie
    ctx.save(); ctx.globalAlpha = 0.6 * prog(t, 0.6, 1.2); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#bbb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(300, 125); ctx.lineTo(1900, 125); ctx.stroke(); ctx.restore();
    text('1.000.000 €', 1100, 100, { size: 20, w: 800, ls: 3, color: '#bbb', alpha: 0.7 * prog(t, 0.6, 1.2) });
    // Kurve bis zur Figur
    ctx.save(); strokeStyle(0.85, 3); ctx.shadowBlur = 8; ctx.beginPath(); const n = 120; for (let i = 0; i <= n; i++) { const p = chartPt(u * i / n); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke(); ctx.restore();
    // Volumenbalken
    for (let i = 0; i < 46; i++) { const bx = 140 + i * 38; if (bx > hp[0] + 10) break; const big = bx > 1260; const hh = big ? 20 + (bx - 1260) * 0.35 : 12 + (i * 7 % 13) * 2; ctx.fillStyle = big ? 'rgba(245,245,245,0.9)' : 'rgba(255,255,255,0.22)'; ctx.fillRect(bx, 760 - hh, 20, hh); }
    // Diamant
    const dA = 1 - prog(t, tg - 0.25, tg + 0.05); if (dA > 0) { glowDot(1262, 470, 110, dA); ctx.save(); ctx.translate(1262, 470 + Math.sin(t * 3) * 6); strokeStyle(dA, 3); ctx.beginPath(); ctx.moveTo(-26, -10); ctx.lineTo(-12, -26); ctx.lineTo(12, -26); ctx.lineTo(26, -10); ctx.lineTo(0, 26); ctx.closePath(); ctx.moveTo(-26, -10); ctx.lineTo(26, -10); ctx.moveTo(-12, -26); ctx.lineTo(-6, -10); ctx.lineTo(0, 26); ctx.lineTo(6, -10); ctx.lineTo(12, -26); ctx.stroke(); ctx.restore(); }
    // Figur auf der Kurvenspitze
    glowDot(hp[0], hp[1] - 40, 130, 0.6 + 0.4 * prog(t, tg - 0.2, tg + 0.3));
    const cheer = prog(t, t1 - 0.8, t1 - 0.5);
    pawn(hp[0], hp[1] + 2, { s: 0.55, arm: lerp(20, 150, cheer), armL: cheer > 0 ? lerp(20, 150, cheer) : null });
  });
  const money = u <= 0.55 ? lerp(25037, 72271, u / 0.55) : lerp(72271, 1001800, Math.pow((u - 0.55) / 0.45, 2.2));
  counter(150, 150, 'SEIN GELD', money, 1, { size: 70 });
  vigP(); grainP(t);
}

/* 1  Jeder Mensch … ist in irgendetwas gut — Raster aus Talent-Karten */
function s1(t) {
  const t0 = SENT[1]; bgP(t);
  const z = kf(t, [[t0, 1.08], [SEND(1), 1.0, 'out']]);
  cam(W / 2, 560, z, () => {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const k = j * 5 + i; card(660 + i * 150, 330 + j * 190, 120, 160, ICONS[k], 1, { pop: prog(t, t0 + 0.05 + (i + j) * 0.07, t0 + 0.4 + (i + j) * 0.07) }); }
  });
  pill(W / 2, 90, 'JEDER HAT EINS', prog(t, WT(1, 6), WT(1, 6) + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 2  … genau dieses eine Ding zu finden — Schlüssel-Karte, Tresor öffnet sich */
function vault(x, y, r, open, spin, a = 1) {
  ctx.save(); strokeStyle(a, 4); ctx.fillStyle = 'rgba(12,12,13,0.95)';
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, 7); ctx.stroke();
  if (open > 0) { // Inneres: Licht + Goldbarren
    glowDot(x, y, r * 1.4, open); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * 0.85, 0, 7); ctx.clip(); ctx.globalAlpha *= open; const g = ctx.createRadialGradient(x, y - r * 0.2, 5, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0.05)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.fillStyle = WH; ctx.shadowBlur = 16; const bw = r * 0.28, bh = r * 0.12; [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, -1], [0, -1], [1, -1], [-0.5, -2], [0.5, -2]].forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(x + i * bw * 1.05 - bw / 2, y + r * 0.25 + j * bh * 1.1); ctx.lineTo(x + i * bw * 1.05 + bw / 2, y + r * 0.25 + j * bh * 1.1); ctx.lineTo(x + i * bw * 1.05 + bw * 0.38, y + r * 0.25 + j * bh * 1.1 - bh); ctx.lineTo(x + i * bw * 1.05 - bw * 0.38, y + r * 0.25 + j * bh * 1.1 - bh); ctx.closePath(); ctx.fill(); }); ctx.restore();
  }
  // Tür (schwingt nach links auf → horizontal gestaucht)
  const sx = 1 - open; if (sx > 0.02) {
    ctx.save(); ctx.translate(x - r * open, y); ctx.scale(sx, 1); strokeStyle(1, 4); ctx.fillStyle = 'rgba(14,14,15,0.98)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, 7); ctx.fill(); ctx.stroke();
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; ctx.fillStyle = WH; ctx.beginPath(); ctx.arc(Math.cos(an) * r * 0.74, Math.sin(an) * r * 0.74, 4, 0, 7); ctx.fill(); }
    ctx.rotate(spin); ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, 7); ctx.stroke(); for (let k = 0; k < 3; k++) { const an = k * Math.PI * 2 / 3; ctx.moveTo(Math.cos(an) * r * 0.14, Math.sin(an) * r * 0.14); ctx.lineTo(Math.cos(an) * r * 0.62, Math.sin(an) * r * 0.62); } ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
function s2(t) {
  const t0 = SENT[2], tp = WT(2, 6), to = WT(2, 11); bgP(t); coneP(380, 1, 200); groundP(GY, 1, 150, 1700);
  pawn(380, GY, { s: 0.95, arm: 160 });
  ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(380, GY + 6, 95, 16, 0, 0, 7); ctx.stroke(); ctx.restore();
  const ky = prog(t, to - 0.6, to - 0.1, 'io');
  card(380, 520, 120, 150, ky < 0.05 ? 'key' : null, 1);
  if (ky > 0 && ky < 1) icon('key', lerp(380, 1000, ky), lerp(560, 540, ky) - Math.sin(ky * Math.PI) * 120, 26);
  vault(1000, 540, 260, prog(t, to - 0.05, to + 0.6, 'out'), (t - t0) * 0.7 + prog(t, to - 0.4, to, 'io') * 3);
  pill(1000, 210, 'GENAU DIESES EINE DING', prog(t, tp, tp + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 3  Die meisten finden es nie … an ihren Schwächen arbeiten — Schreibtisch, Uhr rast, Alter steigt */
function clock(x, y, r, ang, a = 1) { ctx.save(); strokeStyle(a, 3); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * 0.82, y + Math.sin(an) * r * 0.82); ctx.lineTo(x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.92); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang) * r * 0.75, y - Math.cos(ang) * r * 0.75); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); ctx.stroke(); ctx.restore(); }
function s3(t) {
  const t0 = SENT[3], t1 = SEND(3), tw = WT(3, 12); const age = Math.round(lerp(25, 59, prog(t, t0 + 0.3, t1 - 0.3, 'in')));
  bgP(t); coneP(800, 1, 210); groundP(GY, 1, 200, 1720);
  // Frage-Karte an der Wand
  ctx.save(); ctx.translate(560, 420); ctx.rotate(-0.04); strokeStyle(0.7, 3); ctx.fillStyle = 'rgba(30,30,32,0.9)'; ctx.beginPath(); ctx.rect(-80, -100, 160, 200); ctx.fill(); ctx.stroke(); ctx.restore(); text('?', 560, 420, { size: 56, w: 900, alpha: 0.8 });
  clock(1250, 330, 56, (t - t0) * 9);
  text('ALTER', 1250, 450, { size: 22, w: 800, ls: 4, color: '#bbb', alpha: prog(t, t0 + 0.2, t0 + 0.5) });
  text(String(age), 1250, 505, { size: 64, w: 900, alpha: prog(t, t0 + 0.2, t0 + 0.5), glow: 'rgba(255,255,255,0.4)' });
  // Papiere fliegen vom Tisch hoch
  for (let k = 0; k < 6; k++) { const ts = t0 + 0.35 + k * 0.5, p = prog(t, ts, ts + 1.1, 'out'); if (p <= 0 || p >= 1) continue; const px = 900 + k % 2 * 40 + p * (k % 2 ? 160 : 60), py = GY - 120 - p * 380; ctx.save(); ctx.translate(px, py); ctx.rotate(p * (k % 2 ? 2 : -2)); strokeStyle(1 - p * 0.6, 2.5); ctx.fillStyle = '#ddd'; ctx.fillRect(-24, -30, 48, 60); ctx.strokeRect(-24, -30, 48, 60); ctx.restore(); xBadge(px + 26, py - 30, p > 0.4 ? 1 : 0, 12); }
  const grey = prog(t, t0 + 0.3, t1, 'lin');
  pawn(800, GY, { s: 0.95, sit: 1, arm: 85 + Math.sin(t * 14) * 8, col: grey > 0.5 ? '#c9c9c9' : WH, glow: lerp(26, 10, grey) });
  desk(880);
  ctx.save(); strokeStyle(1, 3); ctx.fillStyle = '#ddd'; ctx.fillRect(900, GY - 122, 70, 28); ctx.restore(); xBadge(985, GY - 125, prog(t, t0 + 0.5, t0 + 0.8), 13);
  pill(560, 160, 'ARBEITET AN SCHWÄCHEN', prog(t, tw, tw + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 4  Geld funktioniert genau andersherum — Scheine fliegen zur Stärke-Karte */
function s4(t) {
  const t0 = SENT[4], t1 = SEND(4); bgP(t); groundP(GY, 1, 150, 1750);
  const P0 = [700, 760], P1 = [1050, 260], P2 = [1500, 560]; const pts = bezPts(P0, P1, P2);
  arrowPath(pts, 1, prog(t, t0, t0 + 0.6));
  ctx.save(); strokeStyle(1, 3); ctx.fillStyle = '#ddd'; for (let k = 0; k < 3; k++) { ctx.fillRect(470, GY - 16 - k * 12, 64, 11); ctx.strokeRect(470, GY - 16 - k * 12, 64, 11); } ctx.restore(); xBadge(545, GY - 60, prog(t, t0 + 0.2, t0 + 0.5), 14);
  pawn(660, GY, { s: 0.95, arm: kf(t, [[t0, 60], [t0 + 0.3, 120], [t0 + 0.6, 70], [t0 + 0.9, 120], [t0 + 1.2, 70]]) });
  for (let k = 0; k < 6; k++) { const ts = t0 + 0.15 + k * 0.32, p = prog(t, ts, ts + 0.9, 'io'); if (p <= 0 || p >= 1) continue; const q = qbez(P0, P1, P2, p); bill(q[0], q[1], p * 3 + k, 1, 0.9); }
  card(1500, 560, 130, 170, 'code', 1); glowDot(1500, 560, 200, 0.5 + 0.3 * Math.sin(t * 5));
  pill(1300, 120, 'GENAU ANDERSHERUM', prog(t, WT(4, 2), WT(4, 2) + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 5  … niemand sucht jemanden, der in allem okay ist — Lupe über Lebensläufen */
function resume(x, y, a, hi = 0) { ctx.save(); strokeStyle(a, 3); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(x - 75, y - 100, 150, 200, 10); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = WH; ctx.beginPath(); ctx.arc(x - 40, y - 62, 15, 0, 7); ctx.fill(); ctx.fillRect(x - 15, y - 70, 70, 6); ctx.fillRect(x - 15, y - 56, 50, 6); for (let k = 0; k < 3; k++) ctx.fillRect(x - 55, y - 20 + k * 16, 110, 4); for (let k = 0; k < 5; k++) ctx.fillRect(x - 50 + k * 22, y + 80 - 30, 14, 30); ctx.restore(); }
function s5(t) {
  const t0 = SENT[5], t1 = SEND(5), tp = WT(5, 6); bgP(t);
  for (let i = 0; i < 5; i++) resume(560 + i * 200, 560, prog(t, t0 + i * 0.06, t0 + 0.3 + i * 0.06));
  const mx = kf(t, [[t0 + 0.3, 430], [t0 + 1.0, 760, 'io'], [t0 + 1.6, 1160, 'io'], [t1, 1360, 'io']]);
  ctx.save(); strokeStyle(prog(t, t0 + 0.2, t0 + 0.4), 6); ctx.beginPath(); ctx.arc(mx, 600, 78, 0, 7); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(mx + 56, 656); ctx.lineTo(mx + 120, 720); ctx.stroke(); ctx.restore();
  for (let i = 0; i < 5; i++) { const cx = 560 + i * 200; if (mx > cx + 30) okBadge(cx + 60, 470, prog(t, t0 + 0.4 + i * 0.25, t0 + 0.6 + i * 0.25), 14); }
  pill(W / 2, 260, 'IN ALLEM OKAY', prog(t, tp, tp + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 6  In zehn Dingen durchschnittlich … weniger als in einem gut — zehn Icons vs. ein großes */
function s6(t) {
  const t0 = SENT[6], t1 = SEND(6), tz = WT(6, 2), tb = WT(6, 7), te = WT(6, 11); bgP(t); coneP(640, 0.8, 190); coneP(1280, 0.8, 190); groundP(GY, 1, 200, 1720);
  const kinds = ['tool', 'code', 'music', 'cam', 'mic', 'pen', 'tool', 'chart', 'tool', 'code'];
  for (let k = 0; k < 10; k++) { const an = Math.PI * (1.05 + k * 0.1); circIcon(kinds[k], 640 + Math.cos(an) * 210, 640 + Math.sin(an) * 210, 22, prog(t, tz + k * 0.05, tz + 0.2 + k * 0.05)); }
  pawn(640, GY, { s: 0.95 }); pawn(1280, GY, { s: 0.95, arm: prog(t, te, te + 0.3) * 40 + 15 });
  const lc = Math.floor(lerp(0, 5, prog(t, tb, t1))); coins(760, GY - 6, lc);
  for (let k = 0; k < 7; k++) { const ts = te + k * 0.18, p = prog(t, ts, ts + 0.5, 'in'); if (p > 0 && p < 1) { ctx.save(); strokeStyle(1, 2); ctx.fillStyle = WH; ctx.beginPath(); ctx.arc(1290 + (k % 3 - 1) * 60, lerp(400, GY - 40, p), 8, 0, 7); ctx.fill(); ctx.restore(); } }
  circIcon('chart', 1280, 380, 46, prog(t, te - 0.1, te + 0.2)); glowDot(1280, 380, 150, prog(t, te, te + 0.3) * 0.5);
  counter(640, 220, 'VERDIENT', lerp(37906, 45000, prog(t, tb, t1)), prog(t, tb - 0.3, tb), { size: 46, align: 'center' });
  counter(1280, 220, 'VERDIENT', lerp(45000, 116450, prog(t, te, t1, 'in')), prog(t, te - 0.3, te), { size: 46, align: 'center' });
  pill(W / 2, 100, 'BRINGT WENIGER', prog(t, tb, tb + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 7–9  Zwei Menschen, fünf Jahre: Durchschnitt vs. etwas Seltenes */
function s7(t) {
  const t0 = SENT[7], t8 = SENT[8], t9 = SENT[9], t10 = SEND(9);
  bgP(t); coneP(420, 0.8, 200); coneP(1180, 0.8, 200); groundP(GY, 1, 100, 1820);
  const yrs = t < t8 ? 0 : t < t9 ? Math.round(lerp(0, 2, prog(t, t8, t9))) : Math.round(lerp(2, 5, prog(t, t9, t10 - 0.3)));
  const yp = t < t8 ? 0 : t < t9 ? lerp(0, 0.4, prog(t, t8, t9)) : lerp(0.4, 1, prog(t, t9, t10 - 0.3));
  ctx.save(); ctx.setLineDash([4, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(800, 230); ctx.lineTo(800, GY); ctx.stroke(); ctx.restore();
  text('JAHRE', 800, 120, { size: 22, w: 800, ls: 5, color: '#bbb' }); text(String(yrs), 800, 170, { size: 60, w: 900, glow: 'rgba(255,255,255,0.4)' });
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(740, 212, 120, 6); ctx.fillStyle = WH; ctx.fillRect(740, 212, 120 * yp, 6);
  // links: kleine Häuser
  const nh = t < t8 ? 0 : Math.min(5, Math.floor(lerp(0, 5.99, prog(t, t8 + 0.1, t9 + 0.8))));
  for (let k = 0; k < nh; k++) house(260 + 90 + k * 82, 72, prog(t, t8 + 0.1 + k * (t9 + 0.8 - t8) / 6, t8 + 0.3 + k * (t9 + 0.8 - t8) / 6));
  const work = t >= t8 ? Math.sin(t * 16) * 20 : 0;
  pawn(250, GY, { s: 0.9, arm: t >= t8 ? 90 + work : null, col: t >= t9 ? '#bdbdbd' : WH, glow: t >= t9 ? 8 : 26 });
  // rechts: ein Turm wächst
  const bh = t < t9 ? (t >= t8 ? lerp(0, 100, prog(t, t8 + 0.5, t9)) : 0) : lerp(100, 520, prog(t, t9, t10 - 0.2, 'io'));
  building(1400, 130, bh, 1, { seed: 9, cols: 5, lit: 0.7 });
  pawn(1180, GY, { s: 0.9, arm: t >= t8 ? 120 + (t >= t9 ? 0 : work) : null });
  pill(530, 330, 'ÜBERALL DURCHSCHNITT', t >= t8 ? prog(t, WT(8, 6), WT(8, 6) + 0.3) : 0);
  pill(1180, 300, 'ETWAS SELTENES', t >= t9 ? prog(t, WT(9, 6), WT(9, 6) + 0.3) : 0);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 10  Der Erste kann alles ein bisschen … bezahlt wie alle anderen */
function s10(t) {
  const t0 = SENT[10], t1 = SEND(10), tb = WT(10, 10); bgP(t);
  const z = kf(t, [[t0, 1.7], [tb - 0.5, 1.7], [tb + 0.4, 1.0, 'io']]);
  cam(W / 2, lerp(660, 600, prog(t, tb - 0.5, tb + 0.4)), z, () => {
    coneP(W / 2, 0.8, 170); groundP(GY, 1, 300, 1620);
    for (let i = -2; i <= 2; i++) { const x = W / 2 + i * 210, a = i === 0 ? 1 : prog(t, tb - 0.4, tb + 0.2); pawn(x, GY, { s: 0.85, alpha: a, col: i === 0 ? WH : '#bbb', glow: i === 0 ? 24 : 6 });
      const nk = i === 0 ? Math.floor(lerp(1, 7, prog(t, t0 + 0.2, tb - 0.6))) : 6; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = WH; ctx.shadowColor = '#fff'; ctx.shadowBlur = 8; for (let k = 0; k < nk; k++) { ctx.beginPath(); ctx.ellipse(x - 50 + k * 17, GY - 158, 7, 9, 0, 0, 7); ctx.fill(); } ctx.fillRect(x - 56, GY - 145, 112, 3); ctx.restore(); }
  });
  const ca = prog(t, tb + 0.1, tb + 0.4); if (ca > 0) { ctx.save(); ctx.translate(W / 2, 470 + Math.sin(t * 2) * 4); ctx.rotate(0.05); strokeStyle(ca * 0.8, 2.5); ctx.fillStyle = 'rgba(30,30,31,0.95)'; ctx.beginPath(); ctx.roundRect(-70, -26, 140, 52, 6); ctx.fill(); ctx.stroke(); ctx.restore(); text('45.000 €', W / 2, 471, { size: 24, w: 900, alpha: ca * 0.85 }); }
  pill(W / 2, 330, 'BEZAHLT WIE ALLE ANDEREN', prog(t, tb, tb + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 11  … der Zweite kann eine Sache richtig … bezahlt wie fast niemand sonst */
function s11(t) {
  const t0 = SENT[11], t1 = SEND(11), tr = WT(11, 5), tb = WT(11, 8);
  const g = prog(t, tr - 0.2, t1 - 0.3, 'io'); const bh = lerp(150, 620, g);
  const z = kf(t, [[t0, 1.25], [tr, 1.2], [t1, 0.95, 'io']]);
  bgP(t);
  cam(W / 2, lerp(760, 560, g), z, () => {
    for (let k = 0; k < 3; k++) { ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = '#fff'; ctx.filter = 'blur(6px)'; const cx = 640 + k * 380 + Math.sin(t * 0.3 + k) * 30; ctx.beginPath(); ctx.ellipse(cx, 300 + k * 30, 90, 30, 0, 0, 7); ctx.ellipse(cx + 50, 285 + k * 30, 60, 30, 0, 0, 7); ctx.fill(); ctx.restore(); }
    groundP(GY, 1, 300, 1620);
    [[560, 130, 170], [660, 180, 140], [760, 110, 150], [860, 170, 145], [1060, 140, 150], [1160, 180, 120], [1260, 120, 150], [1360, 160, 135]].forEach(([x, h, w], k) => building(x, 84, h, 0.55, { seed: k + 2, cols: 3, lit: 0.25 }));
    building(W / 2, 120, bh, 1, { seed: 21, cols: 4, lit: 0.7 }); glowDot(W / 2, GY - bh, 160, 0.5);
    const cheer = prog(t, tb + 0.3, tb + 0.6);
    pawn(W / 2, GY - bh, { s: 0.45, arm: lerp(10, 150, cheer), armL: cheer > 0 ? lerp(10, 150, cheer) : null });
  });
  counter(380, 360, 'SEIN GEHALT', lerp(45000, 1157147, Math.pow(g, 2.2)), 1, { size: 58 });
  pill(1440, 560, 'BEZAHLT WIE FAST NIEMAND', prog(t, tb, tb + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 12  Der Drang, Schwächen zu reparieren, sitzt tief — Eisberg */
function s12(t) {
  const t0 = SENT[12], t1 = SEND(12), ts = WT(12, 5);
  const d = prog(t, ts - 0.6, t1, 'io'); bgP(t, { grid: false });
  cam(W / 2, lerp(470, 640, d), lerp(1.25, 0.82, d), () => {
    const WL = 560; // Wasserlinie
    ctx.save(); const wg = ctx.createLinearGradient(0, WL, 0, 1400); wg.addColorStop(0, 'rgba(60,60,64,0.55)'); wg.addColorStop(1, 'rgba(10,10,12,0.9)'); ctx.fillStyle = wg; ctx.fillRect(-400, WL, W + 800, 1100); ctx.restore();
    ctx.save(); strokeStyle(1, 3); ctx.beginPath(); for (let x = -400; x <= W + 400; x += 20) ctx.lineTo(x, WL + Math.sin(x * 0.02 + t * 2) * 4); ctx.stroke(); ctx.restore();
    ctx.save(); strokeStyle(0.5 + 0.5 * d, 2.5); ctx.beginPath(); ctx.moveTo(800, WL + 6); ctx.lineTo(560, WL + 180); ctx.lineTo(700, WL + 560); ctx.lineTo(1100, WL + 700); ctx.lineTo(1420, WL + 380); ctx.lineTo(1120, WL + 6); ctx.stroke(); ctx.restore();
    ctx.save(); strokeStyle(1, 3); ctx.fillStyle = 'rgba(70,70,72,0.95)'; ctx.beginPath(); ctx.moveTo(800, WL); ctx.lineTo(900, WL - 150); ctx.lineTo(940, WL - 120); ctx.lineTo(990, WL - 190); ctx.lineTo(1120, WL); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    pawn(990, WL - 190, { s: 0.42, arm: 100 }); ctx.save(); strokeStyle(1, 5); ctx.beginPath(); ctx.moveTo(1008, WL - 236); ctx.lineTo(1040, WL - 246); ctx.stroke(); ctx.restore();
  });
  pill(330, 900, 'SITZT TIEF', prog(t, ts, ts + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 13  … eine schlechte Note fühlte sich früher wie Gefahr an */
function s13(t) {
  const t0 = SENT[13], t1 = SEND(13), tn = WT(13, 3), tf = WT(13, 4);
  bgP(t); coneP(860, 0.9, 200); groundP(GY, 1, 200, 1720);
  const fl = prog(t, tn - 0.3, tn); // Blatt dreht sich: Note erscheint
  text('6', 1340, 420, { size: 420, w: 900, alpha: 0.12 * prog(t, tf, tf + 0.5), blur: 2 });
  pawn(860, GY, { s: 0.95, arm: 150 });
  ctx.save(); ctx.translate(950, 640 + Math.sin(t * 3) * 3); ctx.rotate(0.06); ctx.scale(Math.abs(1 - 2 * fl) || 0.02, 1); strokeStyle(1, 3); ctx.fillStyle = '#efefef'; ctx.fillRect(-60, -80, 120, 160); ctx.strokeRect(-60, -80, 120, 160);
  ctx.shadowBlur = 0; if (fl < 0.5) { ctx.fillStyle = '#555'; for (let k = 0; k < 7; k++) ctx.fillRect(-40, -55 + k * 18, 80, 4); } else { ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.stroke(); ctx.fillStyle = '#111'; ctx.font = '900 52px M'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('6', 0, 3); }
  ctx.restore();
  icon('warn', 560, 380, 46, prog(t, tf, tf + 0.3) * (0.7 + 0.3 * Math.sin(t * 10)));
  pill(640, 200, 'FÜHLTE SICH WIE GEFAHR AN', prog(t, tf, tf + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 14  Dein Gehirn behandelt das als dringendsten Teil deines Lebens */
function gauge(x, y, r, v, a = 1, hot = 0) { ctx.save(); strokeStyle(a, 3); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.closePath(); ctx.stroke(); for (let k = 0; k <= 6; k++) { const an = Math.PI + k * Math.PI / 6; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * 0.78, y + Math.sin(an) * r * 0.78); ctx.lineTo(x + Math.cos(an) * r * 0.9, y + Math.sin(an) * r * 0.9); ctx.stroke(); } const an = Math.PI + v * Math.PI; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * r * 0.8, y + Math.sin(an) * r * 0.8); ctx.stroke(); ctx.fillStyle = WH; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.restore(); }
function brain(x, y, s, a = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); strokeStyle(a, 5); ctx.fillStyle = 'rgba(16,16,17,0.95)'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const an = k / 10 * Math.PI * 2; ctx.arc(Math.cos(an) * 62, Math.sin(an) * 40, 26, an - 1.2, an + 1.2); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -55); ctx.bezierCurveTo(-14, -20, 14, 10, 0, 55); ctx.moveTo(-50, -20); ctx.quadraticCurveTo(-25, -5, -40, 20); ctx.moveTo(50, -20); ctx.quadraticCurveTo(25, -5, 40, 20); ctx.stroke(); ctx.restore(); }
function s14(t) {
  const t0 = SENT[14], t1 = SEND(14), tg = WT(14, 3), tsch = WT(14, 7), td = WT(14, 13);
  bgP(t);
  const target = 0; const gx = k => 560 + k * 270;
  const beam = prog(t, tsch - 0.2, tsch + 0.3);
  if (beam > 0) { ctx.save(); ctx.globalAlpha = beam * 0.6; ctx.filter = 'blur(10px)'; const g = ctx.createLinearGradient(960, 260, gx(target), 820); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0.12)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(930, 300); ctx.lineTo(990, 300); ctx.lineTo(gx(target) + 140, 840); ctx.lineTo(gx(target) - 140, 840); ctx.closePath(); ctx.fill(); ctx.restore(); }
  for (let k = 1; k < 4; k++) { ctx.save(); ctx.globalAlpha = 0.3 * prog(t, tg, tg + 0.4); ctx.setLineDash([5, 8]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(960, 300); ctx.lineTo(gx(k), 740); ctx.stroke(); ctx.restore(); }
  glowDot(960, 230, 220, 0.6); brain(960, 230, 1.1, prog(t, t0, t0 + 0.3));
  for (let k = 0; k < 4; k++) gauge(gx(k), 830, 95, k === 0 ? lerp(0.5, 0.06, prog(t, tsch, tsch + 0.5, 'out')) + Math.sin(t * 30) * 0.015 * beam : [0.5, 0.55, 0.9, 0.98][k], prog(t, t0 + 0.1 + k * 0.08, t0 + 0.4 + k * 0.08));
  icon('warn', gx(0), 650, 34, prog(t, tsch + 0.3, tsch + 0.5) * (0.7 + 0.3 * Math.sin(t * 10)));
  pill(560, 200, 'AM DRINGENDSTEN', prog(t, td, td + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 15  Du findest es nicht durch Nachdenken — Glühbirne, Papierkugeln, Mülleimer */
function bin(x, a = 1) { ctx.save(); strokeStyle(a, 4); ctx.beginPath(); ctx.moveTo(x - 40, GY - 110); ctx.lineTo(x - 32, GY); ctx.lineTo(x + 32, GY); ctx.lineTo(x + 40, GY - 110); ctx.moveTo(x - 50, GY - 112); ctx.lineTo(x + 50, GY - 112); ctx.moveTo(x - 14, GY - 124); ctx.lineTo(x + 14, GY - 124); for (let k = -1; k <= 1; k++) { ctx.moveTo(x + k * 16, GY - 92); ctx.lineTo(x + k * 14, GY - 16); } ctx.stroke(); ctx.restore(); }
function s15(t) {
  const t0 = SENT[15], t1 = SEND(15), tn = WT(15, 7);
  bgP(t); coneP(820, 0.9, 200); groundP(GY, 1, 200, 1720);
  pawn(820, GY, { s: 0.95, sit: 1, arm: 150 + Math.sin(t * 6) * 10 }); desk(890);
  icon('bulb', 820, 650, 46, 0.6 + 0.4 * Math.sin(t * 4)); xBadge(860, 610, prog(t, tn, tn + 0.25), 15);
  bin(1300);
  for (let k = 0; k < 3; k++) { const ts = t0 + 0.2 + k * 0.7, p = prog(t, ts, ts + 0.6, 'lin'); if (p <= 0 || p >= 1) continue; const q = qbez([880, 700], [1100, 480], [1300, GY - 100], p); ctx.save(); ctx.fillStyle = '#eee'; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(q[0], q[1], 12, 0, 7); ctx.fill(); ctx.restore(); }
  pill(W / 2, 180, 'NICHT DURCH NACHDENKEN', prog(t, tn, tn + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 16  … was dir leichtfällt und allen anderen schwer — Tresor öffnet sich leicht, andere mühen sich */
function safe(x, a, open, dial, s = 1) { ctx.save(); ctx.translate(x, GY); ctx.scale(s, s); strokeStyle(a, 3.5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(-62, -124, 124, 124); ctx.fill(); ctx.stroke(); ctx.strokeRect(-52, -114, 104, 104);
  if (open > 0) { ctx.fillStyle = `rgba(255,255,255,${0.6 * open})`; ctx.fillRect(-50, -112, 100 * open, 100); }
  ctx.beginPath(); ctx.arc(0, -62, 26, 0, 7); ctx.stroke(); for (let k = 0; k < 8; k++) { const an = dial + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 20, -62 + Math.sin(an) * 20); ctx.lineTo(Math.cos(an) * 26, -62 + Math.sin(an) * 26); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(Math.cos(dial) * 18, -62 + Math.sin(dial) * 18); ctx.stroke(); ctx.restore(); }
function s16(t) {
  const t0 = SENT[16], t1 = SEND(16), tl = WT(16, 8), ta = WT(16, 10);
  const pan = prog(t, tl + 0.35, ta + 0.1, 'io'); bgP(t);
  cam(lerp(700, 1080, pan), 640, lerp(1.25, 0.92, pan), () => {
    coneP(300, 0.9, 190); groundP(GY, 1, 0, 2000);
    const op = prog(t, t0 + 0.6, t0 + 1.0, 'out');
    if (op < 1) safe(430, 1 - op, op, (t - t0) * 6); else { ctx.save(); ctx.fillStyle = WH; ctx.shadowColor = '#fff'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.moveTo(400, GY - 6); ctx.lineTo(470, GY - 6); ctx.lineTo(460, GY - 34); ctx.lineTo(410, GY - 34); ctx.closePath(); ctx.fill(); ctx.restore(); glowDot(435, GY - 30, 150, 0.6); }
    const cheer = prog(t, t0 + 1.0, t0 + 1.3);
    pawn(300, GY, { s: 0.9, arm: lerp(90, 150, cheer), armL: cheer > 0 ? lerp(10, 150, cheer) : null });
    okBadge(470, 690, prog(t, tl - 0.1, tl + 0.15), 18);
    for (let k = 0; k < 3; k++) { const x = 900 + k * 330; pawn(x, GY, { s: 0.8, col: '#bdbdbd', glow: 8, arm: 85 + Math.sin(t * 20 + k) * 10 }); safe(x + 120, 1, 0, Math.sin(t * 7 + k) * 0.6, 0.95);
      for (let d = 0; d < 2; d++) { const ph = ((t * 1.6 + k * 0.4 + d * 0.5) % 1); ctx.save(); ctx.globalAlpha = (1 - ph) * prog(t, ta - 0.3, ta); ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.ellipse(x - 26 + d * 50, GY - 190 + ph * 30, 3, 5, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  });
  pill(lerp(500, 330, pan), 300, 'DIR FÄLLT ES LEICHT', prog(t, tl, tl + 0.3) * (1 - 0.4 * pan));
  pill(1300, 340, 'ALLEN ANDEREN SCHWER', prog(t, ta, ta + 0.3));
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 17–18  Auf der einen Stärke aufbauen → Reichtum ist keine Frage von Glück */
function dice(x, y, s, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); strokeStyle(a, 3); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(-28, -28, 56, 56, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = WH; [[-14, -14], [14, -14], [0, 0], [-14, 14], [14, 14]].forEach(([a1, b]) => { ctx.beginPath(); ctx.arc(a1, b, 4.5, 0, 7); ctx.fill(); }); ctx.restore(); }
function s17(t) {
  const t0 = SENT[17], t18 = SENT[18], tr = WT(17, 12), tg = WT(18, 5); const tEnd = DUR - 1.2;
  const g = prog(t, t0 + 0.2, tEnd - 0.3, 'io'); const bh = lerp(120, 560, g);
  bgP(t);
  const z = kf(t, [[t0, 1.15], [t18, 1.05], [tEnd, 0.95, 'io']]);
  cam(W / 2 + 40, 560, z, () => {
    coneP(820, 0.9, 200); groundP(GY, 1, 200, 1720);
    house(520, 80, 0.8); house(620, 80, 0.8); xBadge(520, GY - 90, prog(t, tr, tr + 0.25), 14); xBadge(620, GY - 90, prog(t, tr + 0.1, tr + 0.35), 14);
    building(1080, 170, bh, 1, { seed: 31, cols: 6, lit: 0.72 });
    crane(1260, GY, lerp(200, 640, g), 1, Math.sin(t * 1.5) * 0.5 + 0.5);
    const cheer = prog(t, tg + 0.2, tg + 0.5);
    pawn(820, GY, { s: 0.95, arm: t < tg ? 115 + Math.sin(t * 5) * 15 : lerp(115, 150, cheer), armL: cheer > 0 ? lerp(10, 150, cheer) : null });
    const da = prog(t, tg - 0.2, tg + 0.1); dice(640, 640, 1, da, 0.2 + Math.sin(t * 2) * 0.05); xBadge(672, 606, prog(t, tg + 0.15, tg + 0.4), 13);
    if (cheer > 0) for (let k = 0; k < 8; k++) { const ph = (t * 0.6 + k * 0.13) % 1; ctx.save(); ctx.globalAlpha = (1 - ph) * cheer * 0.7; ctx.fillStyle = WH; ctx.beginPath(); ctx.arc(700 + k * 40, 560 - ph * 200 + (k % 3) * 30, 3, 0, 7); ctx.fill(); ctx.restore(); }
  });
  const m = lerp(10955, 1012400, Math.pow(g, 2.3)); counter(240, 260, 'SEIN GELD', g >= 0.999 ? '1.012.400 € +' : fmt(m), 1, { size: 66 });
  title('BAU AUF DEINER STÄRKE AUF.', W / 2, 110, t, tg + 0.35, { size: 58 });
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
  const fo = prog(t, DUR - 0.7, DUR); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

const SCENES = [[0, s0], [1, s1], [2, s2], [3, s3], [4, s4], [5, s5], [6, s6], [7, s7], [10, s10], [11, s11], [12, s12], [13, s13], [14, s14], [15, s15], [16, s16], [17, s17]];
function render(t) {
  ctx.save(); let f = SCENES[0][1];
  for (const [i, fn] of SCENES) if (t >= (i === 0 ? 0 : SENT[i] - 0.08)) f = fn;
  f(t); ctx.restore();
}
