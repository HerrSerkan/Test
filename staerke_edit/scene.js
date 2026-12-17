// „Finde deine Stärke“ – Edit-Fassung: Inhalt der 30-s-Kurzfassung + Schnitt-Stil eines Musik-Edits
// (harte Schnitte, Zoom-Punches, Blitze, Glitch, große Schlagwörter). Hochformat 1080×1920, TikTok-Sicherheitsbereiche beachtet.
const GOLD = '#f5c451', RD = '#e3262e', GREY = '#8d8f94';
const CX = 540, VY = 1360; // Bodenlinie der Bildwelt (über dem Beschreibungsbereich von TikTok)

/* ---------- Schlagwörter (Zeit, Text, Farbe, stark?) ---------- */
const KW = [
  [0.16, 'DER EINZIGE WEG', WH], [0.854, 'REICH', GOLD, 1], [1.824, 'ETWAS FINDEN', WH], [3.009, 'WORIN DU', WH], [3.457, 'GUT BIST.', GOLD, 1],
  [4.227, 'DIE MEISTEN', WH], [5.249, 'NIE.', RD, 1], [6.14, 'EIN LEBEN LANG', WH], [6.904, 'SCHWÄCHEN', RD, 1],
  [7.992, 'STELL DIR VOR', WH], [8.494, 'ZWEI MENSCHEN', WH], [9.467, '5 JAHRE', GOLD, 1],
  [10.767, 'DER EINE', WH], [11.996, 'SCHWÄCHEN', RD], [12.384, 'DURCHSCHNITT', GREY, 1],
  [13.935, 'DER ANDERE', WH], [14.958, 'STÄRKE', GOLD, 1], [15.662, 'SELTEN.', GOLD, 1],
  [16.472, 'AM ENDE', WH], [17.333, 'DER ERSTE', WH], [18.853, 'BEZAHLT', WH], [19.205, 'WIE ALLE.', GREY, 1],
  [19.997, 'DER ZWEITE', WH], [20.874, 'EINE SACHE', WH], [22.106, 'BEZAHLT', WH], [22.666, 'WIE FAST NIEMAND.', GOLD, 1],
  [24.122, 'SOBALD DU', WH], [24.877, 'AUF DIESER STÄRKE', WH], [25.682, 'AUFBAUST', GOLD, 1], [26.482, 'STATT ZU REPARIEREN', RD],
  [27.874, 'IST REICHTUM', GOLD, 1], [28.396, 'KEINE FRAGE', WH], [28.962, 'VON GLÜCK', WH, 1], [29.82, 'MEHR.', RD, 1],
];
const HITS = KW.map(k => [k[0], k[3] ? 1 : 0.45]);
const CUTS = SENT.slice(1);

function kwNow(t) { let c = -1; for (let i = 0; i < KW.length; i++) if (t >= KW[i][0] - 0.03) c = i; return c; }

// Großes Schlagwort: knallt herein (zu groß + unscharf → scharf), roter Versatz-Schatten, Kontur-Echos, RGB-Versatz beim Aufschlag
function keyword(t) {
  const i = kwNow(t); if (i < 0 || t > 30.05) return;
  const [t0, str, col, strong] = KW[i]; const lt = t - t0;
  const p = prog(lt, 0, 0.16, 'out');
  ctx.font = '400 100px A'; const w100 = ctx.measureText(str).width;
  const size = Math.min(strong ? 230 : 170, 100 * 960 / w100), y = 500;
  const sc = lerp(strong ? 1.6 : 1.3, 1, p) * (1 + 0.02 * Math.sin(lt * 3));
  ctx.save(); ctx.translate(CX, y); ctx.scale(sc, sc);
  ctx.font = `400 ${size}px A`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // Kontur-Echos
  if (strong) for (let k = 1; k <= 3; k++) { const e = prog(lt, 0.05 * k, 0.05 * k + 0.5); if (e <= 0 || e >= 1) continue; ctx.save(); ctx.globalAlpha = 0.5 * (1 - e); ctx.scale(1 + e * 0.35, 1 + e * 0.35); ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.strokeText(str, 0, 0); ctx.restore(); }
  ctx.globalAlpha = clamp(p * 2.5);
  if (p < 1) ctx.filter = `blur(${(1 - p) * 10}px)`;
  // RGB-Versatz in den ersten Frames
  const ca = strong ? 1 - prog(lt, 0.03, 0.22) : 0;
  if (ca > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.7 * ca; ctx.fillStyle = '#ff0033'; ctx.fillText(str, -14 * ca, 0); ctx.fillStyle = '#00e5ff'; ctx.fillText(str, 14 * ca, 0); ctx.restore(); }
  ctx.fillStyle = col === WH ? '#7a0e14' : col === GOLD ? '#6b4a07' : col === RD ? '#3a0508' : '#2b2b2e'; ctx.fillText(str, 6, 8);
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.strokeText(str, 0, 0);
  ctx.shadowColor = col === WH ? 'rgba(255,255,255,0.35)' : col; ctx.shadowBlur = strong ? 40 : 18;
  ctx.fillStyle = col; ctx.fillText(str, 0, 0);
  ctx.restore();
}
// kleine Untertitelzeile (ganzer Satz, Wort für Wort) direkt unter der TikTok-Kopfzeile
function subLine(t) {
  let s = 0; for (let i = 0; i < SENT.length; i++) if (t >= SENT[i] - 0.05) s = i;
  const a = SI[s], b = s + 1 < SI.length ? SI[s + 1] : WORDS.length; const ws = [];
  for (let k = a; k < b; k++) if (t >= WORDS[k][1] - 0.02) ws.push(WORDS[k][0]);
  if (!ws.length || t > 30.05) return;
  const lines = []; let cur = ''; ctx.font = '800 34px M';
  for (const w of ws) { const n = cur ? cur + ' ' + w : w; if (ctx.measureText(n).width > 900 && cur) { lines.push(cur); cur = w; } else cur = n; }
  lines.push(cur);
  lines.slice(-2).forEach((l, j, arr) => text(l, CX, 300 + (j - (arr.length - 1)) * 44, { size: 34, w: 800, color: 'rgba(235,235,238,0.85)', shadow: true }));
}

/* ---------- Bildwelt ---------- */
function bgE(t, tint = 0) {
  ctx.fillStyle = '#070708'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(CX, VY - 300, 40, CX, VY - 300, 1100);
  g.addColorStop(0, tint ? `rgba(${tint === 2 ? '120,90,20' : '110,14,22'},0.55)` : 'rgba(60,60,66,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // langsam treibende Staubpartikel
  const r = rng(3); ctx.save(); ctx.fillStyle = '#fff';
  for (let i = 0; i < 70; i++) { const x = r() * W, y0 = r() * H, sp = 20 + r() * 60, s = 1 + r() * 2.5; const y = (y0 - t * sp) % H; ctx.globalAlpha = 0.08 + r() * 0.18; ctx.fillRect(x, y < 0 ? y + H : y, s, s); }
  ctx.restore();
}
function floor(a = 1) { groundP(VY, a, 40, W - 40); }
function cone(x, a = 1, w = 200) { coneP(x, a, w, VY); }
function goldGlow(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(245,196,81,0.55)'); g.addColorStop(1, 'rgba(245,196,81,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore(); }
function diamond(x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.shadowColor = GOLD; ctx.shadowBlur = 25; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-40, -12); ctx.lineTo(-22, -34); ctx.lineTo(22, -34); ctx.lineTo(40, -12); ctx.lineTo(0, 40); ctx.closePath(); ctx.moveTo(-40, -12); ctx.lineTo(40, -12); ctx.moveTo(-22, -34); ctx.lineTo(-8, -12); ctx.lineTo(0, 40); ctx.lineTo(8, -12); ctx.lineTo(22, -34); ctx.stroke(); ctx.restore(); }
function rays(x, y, a, t, col = '255,255,255') { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.15); for (let k = 0; k < 14; k++) { ctx.rotate(Math.PI * 2 / 14); const g = ctx.createLinearGradient(0, 0, 0, -900); g.addColorStop(0, `rgba(${col},${0.16 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.lineTo(14, 0); ctx.fill(); } ctx.restore(); }
function bar(x, y, w, h, col, a = 1) { if (a <= 0 || h <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath(); ctx.rect(x - w / 2, y - h, w, h); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = col; ctx.globalAlpha *= 0.25; ctx.fillRect(x - w / 2 + 8, y - h + 8, w - 16, h - 16); ctx.restore(); }
function block(x, y, w, h, col, a = 1, rot = 0) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a; ctx.fillStyle = col === GOLD ? 'rgba(60,44,10,0.95)' : 'rgba(18,18,20,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.shadowColor = col; ctx.shadowBlur = col === GOLD ? 26 : 10; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 6); ctx.fill(); ctx.stroke(); ctx.restore(); }

// 0 – Der einzige Weg … worin du gut bist
const GRID0 = (() => { const a = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) a.push([CX + (i - 2.5) * 150 + (j % 2) * 30 - 15, 820 + j * 125]); return a; })();
function v0(t) {
  const hi = 15, tf = WT(0, 9), tg = WT(0, 12);
  const z = lerp(1, 1.75, prog(t, tf, SENT[1], 'io')); const [hx, hy] = GRID0[hi];
  bgE(t, t > tg ? 2 : 0);
  cam(lerp(CX, hx, prog(t, tf, SENT[1], 'io')), lerp(1060, hy - 60, prog(t, tf, SENT[1], 'io')), z, () => {
    if (t > tf) { coneP(hx, prog(t, tf, tf + 0.3), 120, hy); }
    GRID0.forEach(([x, y], k) => {
      const pop = prog(t, 0.05 + k * 0.025, 0.25 + k * 0.025, 'back');
      const on = k === hi && t > tf;
      const dim = t > tf && k !== hi ? 0.35 : 1;
      if (pop > 0) pawn(x, y, { s: 0.55 * pop, col: on ? (t > tg ? GOLD : WH) : GREY, glow: on ? 30 : 0, glowCol: t > tg ? GOLD : undefined, alpha: dim, arm: on && t > tg ? 160 : undefined, armL: on && t > tg ? 160 : undefined });
    });
    const SK = [[2, 'code'], [7, 'cam'], [10, 'mic'], [19, 'pen'], [22, 'music'], [27, 'chart'], [4, 'tool'], [25, 'heart']];
    SK.forEach(([k, kind], j) => { const [x, y] = GRID0[k]; sym(kind, x, y - 95, 24, t, WT(0, 7) + j * 0.07, WH, { a: t > tf ? 0.35 : 1, ping: false }); });
    if (t > tg) { goldGlow(hx, hy - 140, 140, prog(t, tg, tg + 0.2)); diamond(hx, hy - 150 - 10 * Math.sin(t * 5), 0.7 * prog(t, tg, tg + 0.25, 'back')); }
  });
}
// 1 – Die meisten finden es nie … an ihren Schwächen arbeiten
function v1(t) {
  v1a(t);
  const ts = WT(1, 12), tn = WT(1, 4);
  sym('q', 150, 760, 34, t, tn, RD); sym('q', 930 - 40, 1010, 28, t, tn + 0.12, RD);
  sym('warn', 760, 1000, 34, t, ts, RD); sym('warn', 900, 1180, 28, t, ts + 0.1, RD); sym('warn', 560, 940, 26, t, ts + 0.18, RD);
}
function v1a(t) {
  const t0 = SENT[1], tn = WT(1, 4), ts = WT(1, 12); bgE(t, t > ts ? 1 : 0);
  const z = lerp(1.15, 1, prog(t, t0, t0 + 3.5, 'out'));
  cam(CX, 1100, z, () => {
    cone(400, 0.8); floor();
    const hit = (t * 4) % 1, arm = 150 - 110 * E.in(clamp(hit * 1.6));
    pawn(400, VY, { s: 1.3, arm, f: 1, col: t > ts ? '#bdbdc2' : WH });
    // Block mit Rissen
    const bx = 640, by = VY - 70, cr = prog(t, ts, ts + 0.4);
    for (let k = 0; k < 3; k++) block(bx + (k - 1) * 4 + (cr ? (k - 1) * 60 * cr : 0), by - k * 0 + cr * (k === 1 ? -30 : 20), 150 + (k === 1 ? 0 : -150), 140, t > ts ? RD : WH, k === 1 ? 1 : 0, cr * (k - 1) * 0.4);
    if (t > ts) { xBadge(bx, by - 140, prog(t, ts, ts + 0.2), 30); }
    // Jahre rasen hoch
    const yr = Math.floor(lerp(20, 64, prog(t, WT(1, 8), ts + 0.6)));
    if (t > WT(1, 8) - 0.1) { text('ALTER', 820, 820, { size: 30, w: 800, ls: 5, color: '#bbb' }); text(String(yr), 820, 880, { size: 84, w: 900, color: t > ts ? RD : WH, glow: 'rgba(255,255,255,0.3)' }); }
    // Uhr dreht durch
    ctx.save(); strokeStyle(1, 5); ctx.beginPath(); ctx.arc(250, 860, 60, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(250, 860); ctx.lineTo(250 + 44 * Math.sin(t * 9), 860 - 44 * Math.cos(t * 9)); ctx.moveTo(250, 860); ctx.lineTo(250 + 30 * Math.sin(t * 0.8), 860 - 30 * Math.cos(t * 0.8)); ctx.stroke(); ctx.restore();
  });
}
// 2 – Zwei Menschen, fünf Jahre
function v2(t) {
  const t0 = SENT[2], tz = WT(2, 2), tj = WT(2, 6); bgE(t);
  const z = lerp(1.2, 1, prog(t, t0, t0 + 2.5, 'out'));
  cam(CX, 1100, z, () => {
    floor();
    const a = prog(t, tz - 0.1, tz + 0.2, 'back');
    cone(300, a); cone(780, a);
    pawn(300, VY, { s: 1.25 * a, alpha: a }); pawn(780, VY, { s: 1.25 * a, alpha: a, f: -1 });
    sym('target', 300, VY - 270, 30, t, tz + 0.15, WH); sym('target', 780, VY - 270, 30, t, tz + 0.25, WH);
    // Trennlinie
    ctx.save(); ctx.globalAlpha = 0.35 * a; ctx.strokeStyle = '#fff'; ctx.setLineDash([10, 12]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(CX, 760); ctx.lineTo(CX, VY + 20); ctx.stroke(); ctx.restore();
    // Jahreszähler
    if (t > tj - 0.05) { const p = prog(t, tj, SENT[3] - 0.15); const y = 1 + Math.floor(p * 4.999); text('JAHR', CX, 800, { size: 30, w: 800, ls: 6, color: '#bbb' }); text(String(y), CX, 880, { size: 110, w: 900, color: GOLD, glow: GOLD, glowSize: 30, scale: 1 + 0.15 * (1 - ((p * 5) % 1)) }); }
  });
}
// 3 – Der eine: Schwächen → Durchschnitt ; 4 – Der andere: Stärke → selten
function skillBars(t, x, t0, tGrow, mode) {
  const n = mode === 'avg' ? 5 : 1, bw = mode === 'avg' ? 70 : 150;
  for (let k = 0; k < n; k++) {
    const bx = x + (k - (n - 1) / 2) * (bw + 18);
    const start = mode === 'avg' ? lerp(30, 160, [0.2, 0.9, 0.1, 0.6, 0.35][k]) : 160;
    const end = mode === 'avg' ? 230 : 640;
    const h = lerp(start, end, prog(t, tGrow, tGrow + (mode === 'avg' ? 1.0 : 0.9), mode === 'avg' ? 'io' : 'out'));
    bar(bx, VY - 4, bw, h * prog(t, t0, t0 + 0.3, 'out'), mode === 'avg' ? GREY : GOLD);
  }
}
function v3(t) {
  const t0 = SENT[3], tw = WT(3, 5), td = WT(3, 6); bgE(t);
  cam(lerp(560, 520, prog(t, t0, SENT[4])), 1060, lerp(1.1, 1.0, prog(t, t0, SENT[4], 'out')), () => {
    floor(); cone(260, 0.8);
    pawn(260, VY, { s: 1.2, arm: 120 + 20 * Math.sin(t * 6) });
    skillBars(t, 660, t0 + 0.1, tw, 'avg');
    ['tool', 'cam', 'pen', 'code', 'mic'].forEach((k, i) => { const bx = 660 + (i - 2) * 88, h = lerp(lerp(30, 160, [0.2, 0.9, 0.1, 0.6, 0.35][i]), 230, prog(t, tw, tw + 1.0, 'io')); sym(k, bx, VY - h - 44, 26, t, t0 + 0.25 + i * 0.08, GREY, { float: 3, ping: false }); });
    if (t > td) { const p = prog(t, td, td + 0.3, 'out'); ctx.save(); ctx.globalAlpha = p; ctx.strokeStyle = GREY; ctx.setLineDash([12, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(420, VY - 238); ctx.lineTo(900, VY - 238); ctx.stroke(); ctx.restore(); pill(660, VY - 390, 'DURCHSCHNITT', p, { size: 26 }); }
  });
}
function v4(t) {
  const t0 = SENT[4], ts = WT(4, 5), tse = WT(4, 7); bgE(t, t > ts ? 2 : 0);
  if (t > ts) rays(700, VY - 300, prog(t, ts, ts + 0.4), t, '245,196,81');
  cam(CX, lerp(1060, 940, prog(t, ts, ts + 1.2, 'io')), lerp(1.05, 0.95, prog(t, t0, SENT[5])), () => {
    floor(); cone(330, 0.8);
    pawn(330, VY, { s: 1.2, arm: t > ts ? 150 : 100, armL: t > tse ? 150 : undefined });
    skillBars(t, 700, t0 + 0.1, ts, 'rare');
    sym('star', 520, VY - 560, 30, t, ts + 0.35, GOLD); sym('chart', 880, VY - 470, 30, t, ts + 0.5, GOLD); sym('key', 540, VY - 330, 28, t, ts + 0.65, GOLD); sym('bulb', 870, VY - 250, 26, t, ts + 0.8, GOLD);
    if (t > ts) { goldGlow(700, VY - 640, 160, prog(t, ts + 0.6, ts + 0.9)); diamond(700, VY - 720 - 8 * Math.sin(t * 4), 0.8 * prog(t, ts + 0.6, ts + 0.9, 'back')); }
  });
}
// 5 – Bezahlt wie alle anderen: Menge identischer Figuren, Kamera fährt heraus
const CROWD = (() => { const a = [], r = rng(17); for (let j = 0; j < 9; j++) for (let i = -6; i <= 6; i++) a.push([CX + i * 120 + (j % 2) * 60 + (r() - 0.5) * 16, VY - j * 70, r()]); return a.sort((p, q) => p[1] - q[1]); })();
function v5(t) {
  const t0 = SENT[5], tb = WT(5, 10), ta = WT(5, 12); bgE(t);
  const z = lerp(2.2, 0.85, prog(t, t0 + 0.2, SENT[6] - 0.3, 'io'));
  cam(CX, lerp(VY - 120, VY - 330, prog(t, t0, SENT[6])), z, () => {
    floor(0.6);
    for (const [x, y, r] of CROWD) {
      const me = Math.abs(x - CX) < 5 && y === VY;
      pawn(x, y, { s: 0.75, col: me ? WH : '#a4a5aa', glow: me ? 20 : 0, alpha: 0.55 + 0.45 * (1 - (VY - y) / 600) });
      if (t > tb) { const p = prog(t, tb + r * 0.4, tb + r * 0.4 + 0.25, 'back'); if (p > 0) { ctx.save(); ctx.globalAlpha = 0.9; text('45.000 €', x, y - 140, { size: 20 * p, w: 900, color: '#ddd' }); ctx.restore(); } }
    }
    if (t > ta) { ctx.save(); ctx.globalAlpha = 0.25 * prog(t, ta, ta + 0.3); ctx.fillStyle = '#000'; ctx.fillRect(-2000, -2000, 5000, 5000); ctx.restore(); }
  });
}
// 6 – Der Zweite: eine Sache richtig, bezahlt wie fast niemand
function v5sym(t) { const tb = WT(5, 10); [[150, 760], [330, 700], [750, 700], [900, 770]].forEach(([x, y], i) => sym('dollar', x, y, 30, t, tb + 0.1 + i * 0.1, GREY)); }
function v6(t) {
  const t0 = SENT[6], tr = WT(6, 5), tb = WT(6, 8), tn = WT(6, 12); bgE(t, 2);
  const hgt = lerp(80, 640, prog(t, tr - 0.3, tn + 0.3, 'io'));
  rays(CX, VY - hgt, prog(t, tn - 0.2, tn + 0.3), t, '245,196,81');
  cam(CX, lerp(1080, 900, prog(t, t0, SENT[7])), lerp(1.15, 0.9, prog(t, t0, SENT[7], 'io')), () => {
    const r = rng(8); for (let i = 0; i < 9; i++) { const bx = 80 + i * 115 + (i > 3 ? 90 : 0); if (Math.abs(bx - CX) < 100) continue; building(bx, 90, 120 + r() * 160, 0.55, { y: VY, seed: i + 3, lit: 0.3 }); }
    building(CX, 150, hgt, 1, { y: VY, seed: 2, lit: 0.85, lw: 4 });
    pawn(CX, VY - hgt, { s: 0.9, arm: 160, armL: 160, col: GOLD, glowCol: GOLD });
    euroRise(CX, VY - hgt - 80, t, tb, tn + 0.8, GOLD, 22, 260);
    floor();
  });
  const val = lerp(45000, 1000000, E.in(prog(t, tb, tn + 0.35)));
  sym('chart', 860, 820, 32, t, tb, GOLD); sym('star', 880, 1000, 28, t, tn, GOLD); sym('key', 190, 1000, 28, t, WT(6, 5), GOLD);
  counter(80, 790, 'GEHALT', Math.round(val / 100) * 100, prog(t, t0 + 0.2, t0 + 0.5), { size: 64, color: t > tn ? GOLD : WH });
}
// 7 – Auf deiner Stärke aufbauen statt den Rest zu reparieren
function v7(t) {
  const t0 = SENT[7], tst = WT(7, 6), tau = WT(7, 7), tr = WT(7, 8); bgE(t, 2);
  cam(CX, lerp(1120, 1000, prog(t, t0, SENT[8])), lerp(1.2, 1, prog(t, t0, SENT[8], 'out')), () => {
    floor(); cone(260, 0.7); pawn(260, VY, { s: 1.1, arm: 130 });
    // goldener Grundstein + Turm aus Blöcken, die von oben einrasten
    const bx = 640; block(bx, VY - 45, 220, 90, GOLD, prog(t, tst - 0.2, tst + 0.1, 'back'));
    if (t > tst) { SCOL = GOLD; icon('key', bx, VY - 45, 30, prog(t, tst, tst + 0.2)); SCOL = null; }
    sym('star', bx, VY - 650, 34, t, tau + 1.1, GOLD);
    for (let k = 0; k < 5; k++) { const tk = tau + k * 0.22; const p = prog(t, tk, tk + 0.25, 'in'); if (p <= 0) continue; block(bx, lerp(VY - 900, VY - 135 - k * 90, p), 200 - k * 8, 86, GOLD, 1); }
    // der „Rest“: graue Bruchstücke fliegen weg
    if (t < tr + 1.3) for (let k = 0; k < 5; k++) { const p = prog(t, tr + k * 0.08, tr + k * 0.08 + 0.8, 'in'); const x0 = 420 + k * 22, y0 = VY - 30 - (k % 2) * 40; block(x0 - p * (200 + k * 60), y0 + p * 400 - Math.sin(p * 3) * 120, 70, 44, GREY, 1 - p, p * (k + 1)); if (p > 0 && p < 0.5) xBadge(x0 - p * (200 + k * 60), y0 - 50, 1 - p * 2, 16); if (p < 1) { SCOL = GREY; icon('tool', x0 - p * (200 + k * 60), y0 + p * 400 - Math.sin(p * 3) * 120, 14, 1 - p); SCOL = null; } }
  });
}
// 8 – Reichtum keine Frage von Glück mehr → Schlussbild
function die(x, y, s, rot, a, n) { if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); strokeStyle(a, 4); ctx.fillStyle = 'rgba(16,16,17,0.95)'; ctx.beginPath(); ctx.roundRect(-40, -40, 80, 80, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = WH; const P = { 1: [[0, 0]], 3: [[-20, -20], [0, 0], [20, 20]], 5: [[-20, -20], [20, -20], [0, 0], [-20, 20], [20, 20]] }[n]; for (const [px, py] of P) { ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.fill(); } ctx.restore(); }
function v8(t) {
  const t0 = SENT[8], tg = WT(8, 5), tm = 29.82, tEnd = 30.05; bgE(t, 2);
  const fin = prog(t, tEnd, tEnd + 0.4, 'out');
  rays(CX, VY - 600, 0.5 + 0.5 * fin, t, '245,196,81');
  cam(CX, lerp(1000, 1040, prog(t, t0, DUR)), lerp(1.0, 0.92, prog(t, t0, DUR)), () => {
    ['star', 'key', 'chart', 'heart', 'target', 'dollar'].forEach((k, i) => { const an = i / 6 * Math.PI * 2 + t * 0.6, R = 400; sym(k, CX + Math.cos(an) * R, VY - 330 + Math.sin(an) * R * 0.55, 28, t, tm + 0.05 + i * 0.05, GOLD, { float: 0 }); });
    floor();
    for (let k = 0; k < 6; k++) block(CX, VY - 45 - k * 90, 220 - k * 8, 86, GOLD, 1);
    pawn(CX, VY - 540, { s: 1.0, arm: 160, armL: 160, col: GOLD, glowCol: GOLD });
    // Würfel: fliegen herein, zerplatzen bei „Glück“
    [[-330, 880, 5], [330, 820, 3], [-260, 1180, 1]].forEach(([dx, y, n], k) => {
      const inP = prog(t, t0 + 0.1 + k * 0.12, t0 + 0.5 + k * 0.12, 'out'), br = prog(t, tg, tg + 0.5, 'out');
      if (br < 1) die(CX + dx * lerp(1.6, 1, inP), y + br * 120, 1 + br * 0.6, t * (k % 2 ? 2 : -2) + br * 3, inP * (1 - br), n);
      if (br > 0 && br < 1) for (let q = 0; q < 8; q++) { const ang = q * 0.785 + k; ctx.save(); ctx.globalAlpha = 1 - br; ctx.fillStyle = WH; ctx.fillRect(CX + dx + Math.cos(ang) * br * 160, y + Math.sin(ang) * br * 160, 10, 10); ctx.restore(); }
    });
  });
  if (t > tm) { const p = prog(t, tEnd, tEnd + 0.35, 'out'); if (p > 0) { text('BAU AUF DEINER', CX, 440, { size: 76, w: 900, alpha: p, ls: 3, glow: 'rgba(255,255,255,0.6)', glowSize: 24 }); text('STÄRKE AUF.', CX, 565, { size: 124, w: 900, alpha: p, color: GOLD, glow: GOLD, glowSize: 36, scale: lerp(1.25, 1, p) }); } }
}

/* ---------- Symbole: springen herein (zu groß → Einrasten), schweben leicht, farbiger Ring ---------- */
function sym(kind, x, y, r, t, t0, col = WH, o = {}) {
  if (t < t0) return; r *= 1.35; const p = prog(t, t0, t0 + 0.28, 'back'), out = o.t1 ? 1 - prog(t, o.t1, o.t1 + 0.25) : 1; const a = clamp(p * 2) * out * (o.a ?? 1); if (a <= 0) return;
  const fy = y + Math.sin((t - t0) * 2.2 + x * 0.01) * (o.float ?? 8);
  ctx.save(); ctx.translate(x, fy); const sc = lerp(0.3, 1, p); ctx.scale(sc, sc);
  if (o.ring !== false) { ctx.globalAlpha = a; ctx.fillStyle = 'rgba(10,10,11,0.88)'; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; }
  SCOL = col === WH ? null : col; icon(kind, 0, 0, r * 0.62, a); SCOL = null; ctx.restore();
  // kleiner Ring-Impuls beim Erscheinen
  const lt = t - t0; if (lt < 0.4 && o.ping !== false) { ctx.save(); ctx.globalAlpha = (1 - lt / 0.4) * 0.6 * out; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, fy, r * (1 + lt * 2.5), 0, 7); ctx.stroke(); ctx.restore(); }
}
// aufsteigende €-Zeichen (Geldregen nach oben)
function euroRise(x, y, t, t0, t1, col = GOLD, n = 14, spread = 160) { if (t < t0) return; const r = rng(31); for (let i = 0; i < n; i++) { const st = t0 + r() * (t1 - t0), d = t - st, dx = (r() - 0.5) * spread, sp = 260 + r() * 260, sz = 26 + r() * 26; if (d < 0 || d > 1.2) continue; text('€', x + dx + Math.sin(d * 5 + i) * 20, y - d * sp, { size: sz, w: 900, color: col, alpha: 1 - d / 1.2, glow: col, glowSize: 14 }); } }

const VS = [v0, v1, v2, v3, v4, t => { v5(t); v5sym(t); }, v6, v7, v8];

/* ---------- Glitch: horizontale Streifen des fertigen Bildes versetzen ---------- */
function glitch(t, amt) {
  if (amt <= 0) return; const r = rng(Math.floor(t * 30) * 13 + 1);
  for (let k = 0; k < 7; k++) { const y = Math.floor(r() * H), h = 20 + Math.floor(r() * 90), dx = (r() - 0.5) * 120 * amt; ctx.drawImage(cv, 0, y, W, h, dx, y, W, h); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 * amt; ctx.fillStyle = r() < 0.5 ? '#ff0033' : '#00e5ff'; ctx.fillRect(0, Math.floor(r() * H), W, 6 + r() * 30); ctx.restore();
}

function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
  let s = 0; for (let i = 0; i < SENT.length; i++) if (t >= (i ? SENT[i] - 0.05 : 0)) s = i;
  const lt = t - (s ? SENT[s] - 0.05 : 0);
  // Zoom-Punch beim Schnitt + auf jedem Schlagwort, kurzer Shake bei starken Treffern
  let z = 1 + 0.1 * (s ? 1 - E.out(clamp(lt / 0.35)) : 0), sx = 0, sy = 0;
  for (const [h, g] of HITS) { const d = t - h; if (d < 0 || d > 0.3) continue; z += 0.035 * g * Math.exp(-d * 14); if (g > 0.9) { const a = 12 * Math.exp(-d * 16); sx += a * Math.sin(d * 90); sy += a * Math.cos(d * 70); } }
  ctx.save(); ctx.translate(CX + sx, 1060 + sy); ctx.scale(z, z); ctx.translate(-CX, -1060);
  VS[s](t);
  ctx.restore();
  vigP(0.85);
  // Blitz beim Schnitt
  if (s && lt < 0.14) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - lt / 0.14)})`; ctx.fillRect(0, 0, W, H); }
  // Glitch kurz nach starken Treffern und an den Schnitten
  let gA = s && lt < 0.1 ? 1 - lt / 0.1 : 0; for (const [h, g] of HITS) { const d = t - h; if (g > 0.9 && d >= 0 && d < 0.12) gA = Math.max(gA, 1 - d / 0.12); }
  glitch(t, gA);
  keyword(t); // nur das große Schlagwort – keine zweite Untertitelzeile
  grainP(t, 0.045);
  // Schwarzblende am Ende
  const fo = prog(t, DUR - 0.6, DUR); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}
