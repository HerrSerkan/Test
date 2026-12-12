// „Ein kleiner Punkt“ – Lyric-Edit im Stil der Vorlage (dunkel, orange Line-Art, Wort-für-Wort-Text).
// Alle Zeiten = Sekunden ab Videostart; der Song muss so liegen, dass „Wir haben morgen…“ bei 0,07 s beginnt.
const OR = '#e3262e', OR2 = 'rgba(227,38,46,', OL = '#dcc51c', GRN = '#3fb25c', BLU = '#4cb4d4', TX = '#d4d4d4', BGC = '#121214';
// Zeitachse: Szenen sind in „Bauzeit“ (0–47,9) angelegt und werden auf die echte Song-Zeit der Vorlage (0–27,3 s) abgebildet.
const TMAP = [[0.0, 0.0], [0.37, 0.37], [0.73, 0.8], [1.07, 1.13], [1.4, 1.8], [1.73, 1.97], [2.03, 2.17], [3.2, 2.57], [3.6, 2.77], [4.4, 3.33], [5.43, 3.7], [6.37, 4.17], [6.8, 4.37], [7.93, 5.0], [8.4, 5.17], [9.43, 5.7], [10.03, 6.0], [10.83, 6.5], [11.97, 6.97], [12.57, 7.27], [13.13, 7.57], [13.63, 7.8], [14.4, 8.2], [15.43, 8.7], [15.87, 8.93], [16.23, 9.1], [17.3, 9.73], [17.9, 9.93], [18.5, 10.23], [19.07, 10.53], [19.57, 10.77], [19.9, 10.93], [20.67, 11.33], [21.17, 11.57], [21.57, 11.77], [22.47, 12.27], [22.83, 12.4], [23.27, 12.7], [23.87, 12.93], [24.7, 13.33], [25.1, 13.53], [25.9, 13.93], [26.3, 14.13], [26.83, 14.4], [27.73, 15.0], [28.53, 15.23], [28.77, 15.37], [29.33, 15.8], [29.97, 15.97], [30.33, 16.13], [31.17, 16.57], [31.67, 16.8], [31.97, 16.97], [32.37, 17.17], [33.43, 17.7], [34.0, 17.97], [34.83, 18.4], [35.23, 18.6], [35.53, 18.75], [36.33, 19.17], [36.67, 19.5], [37.57, 19.77], [38.0, 20.0], [38.2, 20.1], [38.83, 20.4], [39.6, 20.8], [39.9, 20.93], [40.23, 21.3], [41.23, 21.7], [41.47, 22.0], [41.93, 22.2], [42.53, 22.77], [43.37, 22.93], [43.53, 23.33], [43.93, 23.93], [44.57, 24.17], [44.77, 24.5], [45.17, 24.93], [45.53, 25.43], [46.3, 26.0], [47.9, 27.3]];
function mapT(x, i0, i1) { const m = TMAP; if (x <= m[0][i0]) return m[0][i1]; for (let i = 1; i < m.length; i++) if (x <= m[i][i0]) { const a = m[i - 1], b = m[i]; return lerp(a[i1], b[i1], (x - a[i0]) / (b[i0] - a[i0])); } return m[m.length - 1][i1]; }
const M = x => mapT(x, 0, 1), Minv = x => mapT(x, 1, 0);

/* ---------------- Liedtext (nur Schlüsselwörter, auf die gesungenen Zeiten) ---------------- */
// [wort, zeit, farbe, zeile]
const LINES = [
  { a: 0.07, b: 1.40, w: [['MORGEN', 0.37, OL, 0], ['VERGESSEN', 1.07, OR, 1]] },
  { a: 1.40, b: 4.40, w: [['WER', 1.40, TX, 0], ['WIR', 1.73, TX, 0], ['GESTERN', 2.03, OR, 1]] },
  { a: 4.40, b: 7.93, w: [['ALLE', 5.43, TX, 0], ['VOLL', 6.37, TX, 0], ['GEFRESSEN', 6.80, OR, 1]] },
  { a: 7.93, b: 10.83, w: [['VERGESSEN', 8.40, TX, 0], ['ZU', 9.43, TX, 1], ['ZAHLEN', 10.03, OL, 1]] },
  { a: 10.83, b: 15.43, w: [['ALLES', 11.97, TX, 0], ['STEHEN', 12.57, TX, 0], ['UND', 13.13, TX, 1], ['LIEGEN', 13.63, OR, 1]] },
  { a: 15.43, b: 17.30, w: [['ASCHE', 15.43, TX, 0], ['UND', 15.87, TX, 0], ['STAUB', 16.23, TX, 1]] },
  { a: 17.30, b: 20.67, w: [['WOLLEN', 17.90, TX, 0], ['DASS', 19.07, TX, 1], ['ES', 19.57, TX, 1], ['PASST', 19.90, GRN, 1]] },
  { a: 20.67, b: 23.27, w: [['PASSEN', 21.57, OR, 0], ['NICHT', 22.47, TX, 1]] },
  { a: 23.27, b: 25.90, w: [['STIMME', 23.87, BLU, 0], ['DER', 24.70, TX, 1], ['VERNUNFT', 25.10, BLU, 1]] },
  { a: 25.90, b: 27.73, w: [['LÄNGST', 26.30, TX, 0], ['VERSTUMMT', 26.83, OR, 1]] },
  { a: 27.73, b: 29.97, w: [['NICHT', 28.77, TX, 0], ['MEHR', 29.33, TX, 0]] },
  { a: 29.97, b: 33.43, w: [['MANCHMAL', 30.33, TX, 0], ['DAS', 31.97, TX, 1], ['GEFÜHL', 32.37, OL, 1]] },
  { a: 33.43, b: 36.33, w: [['HIER', 34.83, TX, 0], ['NICHT', 35.23, TX, 0], ['HER', 35.53, OR, 0]] },
  { a: 36.33, b: 39.60, w: [['KEIN', 36.67, TX, 0], ['VOR', 37.57, TX, 0], ['KEIN', 38.20, TX, 1], ['ZURÜCK', 38.83, TX, 1]] },
  { a: 39.60, b: 41.23, w: [['NUR', 39.90, TX, 0], ['UNTEN', 40.23, OR, 1]] },
  { a: 41.23, b: 41.93, w: [['UND', 41.23, TX, 0], ['OBEN', 41.47, OL, 0]] },
  { a: 41.93, b: 43.93, w: [['EINER', 41.93, TX, 0], ['VON', 42.53, TX, 0], ['MILLIONEN', 43.53, OL, 1]] },
  { a: 43.93, b: 45.53, w: [['KLEINER', 44.57, TX, 0], ['PUNKT', 44.77, OR, 0], ['ÜBERM', 45.17, TX, 1], ['BODEN', 45.17, OR, 1]] },
];
const LY = 330, LH = 178, LS = 172;
function lyrics(t) {
  for (const L of LINES) {
    const La = M(L.a), Lb = M(L.b);
    if (t < La || t >= Lb) continue;
    const out = 1 - prog(t, Lb - 0.06, Lb);
    const rows = [[], []];
    for (const w of L.w) if (t >= M(w[1])) rows[w[3]].push(w);
    rows.forEach((r, ri) => {
      if (!r.length) return;
      ctx.font = `400 ${LS}px A`;
      const gap = 34, ws = r.map(w => ctx.measureText(w[0]).width);
      let tot = ws.reduce((s, x) => s + x, 0) + gap * (r.length - 1);
      const sc = Math.min(1, 980 / tot);
      let x = W / 2 - tot * sc / 2;
      r.forEach((w, i) => {
        const p = prog(t, M(w[1]), M(w[1]) + 0.1, 'out');
        const s = sc * (1.22 - 0.22 * p), cx = x + ws[i] * sc / 2, cy = LY + ri * LH;
        ctx.save(); ctx.globalAlpha = out * p; ctx.translate(cx, cy); ctx.scale(s, s);
        ctx.font = `400 ${LS}px A`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (p < 1) ctx.filter = `blur(${(1 - p) * 6}px)`;
        ctx.fillStyle = '#8a1016'; ctx.fillText(w[0], 4, 6);          // versetzter Schatten wie in der Vorlage
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.strokeText(w[0], 0, 0);
        ctx.fillStyle = w[2]; ctx.fillText(w[0], 0, 0);
        ctx.restore();
        x += ws[i] * sc + gap * sc;
      });
    });
  }
}

/* ---------------- Grundformen ---------------- */
function bgBase(glowY = 1050) {
  ctx.fillStyle = BGC; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, glowY, 40, W / 2, glowY, 900);
  g.addColorStop(0, 'rgba(46,30,32,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function vig() { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function arcs(cx, cy, a, t, n = 7, step = 120) {
  ctx.save(); ctx.strokeStyle = OR2 + (0.16 * a) + ')'; ctx.lineWidth = 3;
  for (let i = 1; i <= n; i++) { ctx.beginPath(); ctx.arc(cx, cy, i * step + (t * 20) % step, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
  ctx.restore();
}
function grid(vy, a, t = 0) {
  ctx.save(); ctx.strokeStyle = OR2 + (0.28 * a) + ')'; ctx.lineWidth = 2;
  for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 18, vy); ctx.lineTo(W / 2 + i * 260, H); ctx.stroke(); }
  for (let k = 0; k < 14; k++) { const f = ((k + (t * 0.6) % 1) / 14); const y = vy + (H - vy) * f * f; ctx.globalAlpha = f; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function card(x, y, w, h, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30;
  rr(x, y, w, h, 26); ctx.fillStyle = '#26262b'; ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#3d3d44'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
}
function label(str, x, y, size, col = TX, align = 'left', w = 700) { ctx.font = `${w} ${size}px M`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); }
function pillT(str, x, y, col, a = 1, size = 26) {
  ctx.save(); ctx.globalAlpha *= a; ctx.font = `800 ${size}px M`; const w = ctx.measureText(str).width + 44;
  rr(x - w / 2, y - size, w, size * 2, size); ctx.fillStyle = col + '33'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y + 1); ctx.restore();
}
// Figur in Umrissoptik: erst alles dick in Linienfarbe, dann dünner in Füllfarbe → saubere Außenkontur
function person(x, y, s, o = {}) {
  const col = o.col || OR, fill = o.fill || BGC, lw = (o.lw || 4) / s, ph = o.walk ?? null;
  const arm = o.arm || [[-78, -150], [78, -150]];
  let lg = [[-30, 0], [30, 0]];
  if (ph !== null) { const k = Math.sin(ph) * 38; lg = [[-26 + k, 0], [26 - k, 0]]; }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= (o.a ?? 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const parts = [['c', 0, -362, 40], ['l', -50, -296, 50, -296, 52], ['l', 0, -290, 0, -180, 118],
    ['l', -70, -292, arm[0][0], arm[0][1], 32], ['l', 70, -292, arm[1][0], arm[1][1], 32],
    ['l', -26, -190, lg[0][0], lg[0][1], 40], ['l', 26, -190, lg[1][0], lg[1][1], 40]];
  for (const pass of [0, 1]) {
    ctx.strokeStyle = ctx.fillStyle = pass ? fill : col;
    if (pass === 0) { ctx.shadowColor = o.glow ? col : 'transparent'; ctx.shadowBlur = o.glow ? 24 : 0; } else ctx.shadowBlur = 0;
    for (const p of parts) {
      ctx.beginPath();
      if (p[0] === 'c') { ctx.arc(p[1], p[2], p[3] + (pass ? 0 : lw), 0, Math.PI * 2); ctx.fill(); }
      else { ctx.lineWidth = p[5] + (pass ? 0 : 2 * lw); ctx.moveTo(p[1], p[2]); ctx.lineTo(p[3], p[4]); ctx.stroke(); }
    }
  }
  if (o.heart) { ctx.save(); ctx.translate(0, -255); const hs = o.heart; ctx.scale(hs, hs); heartPath(0, 0, 30); ctx.fillStyle = OR; ctx.shadowColor = OR; ctx.shadowBlur = 30; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
function bust(x, y, s, o = {}) {
  const col = o.col || OR, fill = o.fill || BGC, lw = (o.lw || 4) / s;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= (o.a ?? 1);
  for (const pass of [0, 1]) {
    ctx.fillStyle = pass ? fill : col; const e = pass ? 0 : lw;
    ctx.beginPath(); ctx.ellipse(0, 0, 150 + e, 120 + e, 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
    ctx.fillRect(-150 - e, -2, 300 + 2 * e, 40);
    ctx.beginPath(); ctx.arc(0, -165, 68 + e, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function heartPath(x, y, r) {
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.5);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ctx.closePath();
}
function icon(kind, x, y, s, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.strokeStyle = OR; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.fillStyle = '#2a1416';
  if (kind === 'heart') { heartPath(0, 8, 46); ctx.fillStyle = OR; ctx.fill(); }
  if (kind === 'house') { ctx.beginPath(); ctx.moveTo(-50, -5); ctx.lineTo(0, -50); ctx.lineTo(50, -5); ctx.lineTo(50, 48); ctx.lineTo(-50, 48); ctx.closePath(); ctx.fill(); ctx.stroke(); rr(-14, 14, 28, 34, 4); ctx.stroke(); }
  if (kind === 'photo') { rr(-52, -42, 104, 84, 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-20, -12, 10, 0, 7); ctx.moveTo(-40, 30); ctx.lineTo(-8, 0); ctx.lineTo(12, 18); ctx.lineTo(26, 6); ctx.lineTo(42, 30); ctx.stroke(); }
  if (kind === 'phone') { rr(-30, -54, 60, 108, 12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8, 42); ctx.lineTo(8, 42); ctx.stroke(); }
  ctx.restore();
}

/* ---------------- Szenen ---------------- */
// S1: Kalender – Morgen schon vergessen, wer wir gestern waren
function s1(t) {
  bgBase(); arcs(540, 1250, 1, t);
  const cards = [['DO 4', 0.07, -1, 760], ['DI 9', 1.40, 1, 700], ['MI 10', 1.73, -1, 1380], ['MO 8', 2.40, 1, 1430], ['DO 11', 3.20, -1, 680], ['FR 12', 3.60, 1, 1360]];
  cards.forEach(([l, t0, side, y], i) => {
    if (t < t0) return; const p = prog(t, t0, t0 + 0.35, 'out');
    const x = side < 0 ? lerp(-380, 40, p) : lerp(W + 40, W - 340, p);
    ctx.save(); ctx.globalAlpha = 0.75 * p; ctx.strokeStyle = OR; ctx.lineWidth = 5; ctx.strokeRect(x, y, 300, 220);
    ctx.font = '400 54px A'; ctx.fillStyle = '#7d7d7d'; ctx.textAlign = 'left'; ctx.fillText(l, x + 24, y + 60); ctx.restore();
  });
  // Figuren links/rechts
  person(170, 1640, 0.95, { col: OR, a: 0.9 }); person(915, 1640, 0.95, { col: BLU, a: 0.85, arm: [[-60, -140], [60, -140]] });
  // zentrales Kalender-Widget
  const cx = 300, cy = 820, cw = 480, ch = 600, pin = prog(t, 0, 0.4, 'out');
  ctx.save(); ctx.translate(0, (1 - pin) * 80); ctx.globalAlpha = pin;
  card(cx, cy, cw, ch);
  ctx.fillStyle = OR; rr(cx + 30, cy + 30, 30, 30, 7); ctx.fill(); label('KALENDER', cx + 74, cy + 46, 22, '#cfcfcf', 'left', 800); label('Dez. 2026', cx + cw - 30, cy + 46, 22, '#9a9a9a', 'right');
  const days = ['MO', 'DI', 'MI', 'DO', 'FR', 'SA', 'SO'];
  const num = t < 2.03 ? 13 : Math.round(lerp(13, 17, prog(t, 2.03, 2.6, 'out')));
  days.forEach((d, i) => { const x = cx + 52 + i * 63; label(d, x, cy + 100, 18, '#7a7a7a', 'center'); const n = 7 + i + (t >= 2.03 ? Math.min(4, num - 13) : 0);
    if (n === num) { ctx.fillStyle = OR; ctx.beginPath(); ctx.arc(x, cy + 142, 22, 0, 7); ctx.fill(); }
    label(String(n), x, cy + 143, 24, n === num ? '#fff' : '#bdbdbd', 'center'); });
  const blank = prog(t, 3.2, 3.5);
  rr(cx + 120, cy + 200, cw - 240, 54, 27); ctx.fillStyle = OR; ctx.fill(); label(t < 3.2 ? 'MORGEN' : 'GESTERN', cx + cw / 2, cy + 228, 28, '#fff', 'center', 900);
  ctx.save(); ctx.globalAlpha *= 1 - blank; label(String(num), cx + cw / 2, cy + 335, 120, '#f0f0f0', 'center', 900); ctx.restore();
  if (blank > 0) { ctx.save(); ctx.globalAlpha *= blank; rr(cx + 110, cy + 270, cw - 220, 140, 20); ctx.fillStyle = '#0b0b0d'; ctx.fill(); ctx.strokeStyle = '#444'; ctx.lineWidth = 3; ctx.stroke(); label('Gestern → Morgen', cx + cw / 2, cy + 560, 24, OR, 'center', 800); ctx.restore(); }
  // Erinnerungen werden gelöscht
  const del = prog(t, 1.07, 1.5, 'io');
  ['Erinnerung · Wer wir waren', 'Erinnerung · Gestern'].forEach((s, i) => {
    const y = cy + 440 + i * 62, wipe = clamp(del * 1.6 - i * 0.4);
    ctx.save(); ctx.globalAlpha *= 1 - wipe; ctx.translate(-wipe * 120, 0); rr(cx + 30, y, cw - 60, 48, 10); ctx.fillStyle = '#323238'; ctx.fill();
    ctx.fillStyle = OR; ctx.fillRect(cx + 30, y, 6, 48); label(s, cx + 52, y + 25, 21, '#c9c9c9'); ctx.restore();
  });
  if (t >= 1.3 && t < 3.2) pillT('Erinnerungen gelöscht', cx + cw / 2, cy + 490, '#ff5a3c', prog(t, 1.3, 1.5));
  ctx.restore();
}
// S2/S3: lange Tafel mit Silhouetten
function table(t, dim = 1, fillP = 0) {
  const vx = 540, vy = 860;
  ctx.save(); ctx.globalAlpha *= dim;
  arcs(vx, vy + 100, 1, t, 8, 110);
  ctx.beginPath(); ctx.moveTo(vx - 80, vy + 40); ctx.lineTo(vx + 80, vy + 40); ctx.lineTo(vx + 360, 1720); ctx.lineTo(vx - 360, 1720); ctx.closePath();
  ctx.fillStyle = '#1c1c20'; ctx.fill(); ctx.strokeStyle = OR; ctx.lineWidth = 4; ctx.stroke();
  for (let k = 6; k >= 0; k--) {
    const f = (k + 0.5) / 7, d = f * f, y = vy + 40 + (1720 - vy - 40) * d, half = 80 + 280 * d, sc = 0.25 + 0.9 * d;
    const appear = prog(t, 5.43 + (6 - k) * 0.07, 5.43 + (6 - k) * 0.07 + 0.25, 'out');
    for (const side of [-1, 1]) {
      bust(vx + side * (half + 95 * sc), y + 10 * sc, sc * 0.95, { a: appear, lw: 3.5 });
      ctx.save(); ctx.strokeStyle = OR2 + '0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(vx + side * half * 0.55, y, 46 * sc, 16 * sc, 0, 0, 7); ctx.stroke();
      const fp = prog(fillP, (6 - k) / 9, (6 - k) / 9 + 0.25, 'back');
      if (fp > 0) { ctx.fillStyle = OR; ctx.beginPath(); ctx.ellipse(vx + side * half * 0.55, y - 8 * sc * fp, 30 * sc * fp, 16 * sc * fp, 0, Math.PI, 0); ctx.fill(); }
      ctx.restore();
    }
  }
  ctx.restore();
}
function s2(t) { bgBase(900); table(t, 1, prog(t, 6.8, 7.6)); }
function s3(t) {
  bgBase(1000); table(t, 0.35, 1);
  const cx = 250, cy = 760, cw = 580, ch = 700, pin = prog(t, 7.93, 8.3, 'out');
  ctx.save(); ctx.translate(0, (1 - pin) * 120); ctx.globalAlpha = pin;
  card(cx, cy, cw, ch);
  ctx.fillStyle = BLU; rr(cx + 30, cy + 30, 30, 30, 7); ctx.fill(); label('WALLET', cx + 74, cy + 46, 22, '#cfcfcf', 'left', 800); label('heute, 23:58', cx + cw - 30, cy + 46, 22, '#9a9a9a', 'right');
  label('Beleg · Tisch 12', cx + 34, cy + 125, 40, '#f0f0f0', 'left', 800);
  [['12 Plätze', 8.40], ['Menü komplett', 8.75], ['Nachschlag', 9.10], ['Dessert', 9.43]].forEach(([s, t0], i) => {
    const p = prog(t, t0, t0 + 0.2, 'out'); const y = cy + 205 + i * 66;
    ctx.save(); ctx.globalAlpha *= p; ctx.translate((1 - p) * 30, 0); label(s, cx + 34, y, 28, '#c4c4c4'); label('✓', cx + cw - 40, y, 30, GRN, 'right', 800); ctx.restore();
  });
  ctx.fillStyle = '#3d3d44'; ctx.fillRect(cx + 34, cy + 480, cw - 68, 2);
  label('Gesamt', cx + 34, cy + 520, 30, '#9a9a9a'); label('486,00 €', cx + cw - 34, cy + 520, 32, '#f0f0f0', 'right', 800);
  const z = prog(t, 10.03, 10.25, 'out');
  rr(cx + 34, cy + 590, cw - 68, 70, 35); ctx.fillStyle = z > 0 ? '#3a3a40' : '#3b6fd8'; ctx.fill(); label('Zahlen', cx + cw / 2, cy + 626, 30, z > 0 ? '#777' : '#fff', 'center', 800);
  if (z > 0) {
    pillT('Zahlung vergessen', cx + cw / 2, cy + 440, '#ff5a3c', z, 26);
    ctx.save(); ctx.globalAlpha = z; ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; const s = 1.6 - 0.6 * z;
    ctx.translate(cx + cw / 2, cy + 330); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-120, -120); ctx.lineTo(120, 120); ctx.moveTo(120, -120); ctx.lineTo(-120, 120); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}
// S4: Alles stehen und liegen lassen
function s4(t) {
  bgBase(1100); arcs(540, 1500, 0.8, t);
  ctx.save(); ctx.strokeStyle = OR2 + '0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 1640); ctx.lineTo(W, 1640); ctx.stroke(); ctx.restore();
  const items = [['heart', 150, 1040], ['house', 330, 990], ['photo', 520, 1030], ['phone', 700, 1000], ['heart', 610, 1180]];
  const leave = prog(t, 14.4, 15.4, 'in');
  [[200, 0], [420, 1], [640, 2]].forEach(([x, i]) => {
    const hold = t < 12.57 ? [[-60, -330], [60, -330]] : [[-70, -150], [70, -150]];
    person(x + leave * 700, 1640, 1.0, { a: 1 - leave * 0.7, arm: hold, walk: leave > 0 ? t * 9 : null });
  });
  items.forEach(([k, x, y], i) => {
    const t0 = 12.57 + i * 0.13, fall = clamp((t - t0) / 0.55), yy = y + (1585 - y) * fall * fall;
    const bob = t < t0 ? Math.sin(t * 3 + i) * 10 : 0;
    icon(k, x, yy + bob, 0.95, 1, fall * (i % 2 ? 0.6 : -0.5));
    if (fall >= 1 && t < t0 + 0.75) { ctx.save(); ctx.globalAlpha = 1 - (t - t0 - 0.55) / 0.2; ctx.strokeStyle = OR; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, 1630, 80, 14, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  });
  const cx = 700, cy = 640, cw = 330, ch = 300; card(cx, cy, cw, ch, prog(t, 10.83, 11.2));
  ctx.save(); ctx.globalAlpha = prog(t, 10.83, 11.2);
  ctx.fillStyle = OL; rr(cx + 24, cy + 24, 26, 26, 6); ctx.fill(); label('NOTIZEN', cx + 62, cy + 38, 20, '#cfcfcf', 'left', 800); label('Wichtig', cx + 24, cy + 96, 34, '#f0f0f0', 'left', 800);
  ['Familie', 'Zuhause', 'Freunde'].forEach((s, i) => {
    const y = cy + 160 + i * 46, st = prog(t, 13.63 + i * 0.25, 13.63 + i * 0.25 + 0.25, 'out');
    ctx.strokeStyle = OL; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx + 38, y, 12, 0, 7); ctx.stroke(); label(s, cx + 62, y, 26, st > 0 ? '#6b6b6b' : '#c4c4c4');
    if (st > 0) { ctx.fillStyle = '#ff5a3c'; ctx.fillRect(cx + 60, y - 2, 130 * st, 4); }
  });
  ctx.restore();
}
// S5: Asche und Staub – Teilchenwirbel
const DUST = (() => { const r = rng(7), a = []; for (let i = 0; i < 900; i++) a.push({ r: 60 + Math.pow(r(), 0.7) * 470, a: r() * 6.283, s: 0.5 + r() * 2.4, v: 0.25 + r() * 0.6, o: 0.25 + r() * 0.6 }); return a; })();
function s5(t) {
  bgBase(1050); const cx = 540, cy = 1100, lt = t - 15.43;
  ctx.save(); ctx.strokeStyle = 'rgba(200,200,200,0.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 500, 0, 7); ctx.stroke(); ctx.restore();
  const pull = prog(t, 16.23, 17.3, 'in');
  for (const d of DUST) {
    const r = d.r * (1 - 0.75 * pull * (d.r / 530)), a = d.a + lt * d.v * (300 / d.r);
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.92;
    ctx.fillStyle = `rgba(190,190,190,${d.o})`; ctx.fillRect(x, y, d.s, d.s);
  }
  ['heart', 'photo', 'house'].forEach((k, i) => {
    const r = 420 - prog(t, 15.43, 17.3, 'in') * 380, a = i * 2.1 + lt * 1.4;
    icon(k, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.45 * (r / 420 + 0.2), 0.9, lt * 3);
  });
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70); g.addColorStop(0, '#000'); g.addColorStop(0.8, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 70, 0, 7); ctx.fill();
  ctx.save(); ctx.strokeStyle = OR; ctx.lineWidth = 6; ctx.shadowColor = OR; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(cx, cy, 44 + Math.sin(t * 6) * 3, 0, 7); ctx.stroke(); ctx.restore();
}
// S6: Puzzle – wir wollen, dass es passt
function piece(x, y, s, rot, letter, col, knobL) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.rect(-130, -130, 260, 260); ctx.moveTo(130, -38); ctx.arc(130 + 30, 0, 52, Math.PI * 1.2, Math.PI * 0.8, false);
  if (knobL) { ctx.moveTo(-130, -38); ctx.arc(-130 - 30, 0, 52, Math.PI * 1.8, Math.PI * 0.2, true); }
  ctx.fillStyle = '#2b2b30'; ctx.fill('nonzero'); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.stroke();
  ctx.font = '400 110px A'; ctx.fillStyle = '#55555c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, 0, 4); ctx.restore();
}
function s6(t) {
  bgBase(1100); grid(1080, 1, t);
  const meet = prog(t, 17.3, 19.9, 'io'), bad = prog(t, 21.57, 21.9, 'back'), apart = prog(t, 22.47, 23.0, 'out');
  const ax = lerp(150, 330, meet) - apart * 140, bx = lerp(930, 720, meet) + apart * 160 + bad * 30;
  piece(ax, 1180 + apart * 60, 0.9, -apart * 0.4, 'A', '#5c5c64', false);
  piece(bx, 1180 - bad * 50 + apart * 90, 0.9, bad * 0.45 + apart * 0.5, 'B', bad > 0 ? OR : '#5c5c64', true);
  // Schiebende Figuren
  person(ax - 250, 1600, 0.65, { arm: [[-20, -250], [110, -250]], walk: meet < 1 ? t * 8 : null, a: 1 - apart });
  person(bx + 250, 1600, 0.65, { arm: [[-110, -250], [20, -250]], walk: meet < 1 ? t * 8 : null, a: 1 - apart, col: BLU });
  const ok = prog(t, 19.9, 20.2, 'back') * (1 - prog(t, 20.67, 21.0));
  if (ok > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, ok); ctx.strokeStyle = GRN; ctx.lineWidth = 7; ctx.shadowColor = GRN; ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(525, 1180, 330 * ok, 0, 7); ctx.stroke(); ctx.restore();
    pillT('Passt ✓', 525, 860, GRN, Math.min(1, ok), 30);
  }
  const wa = prog(t, 22.83, 23.0, 'back');
  if (wa > 0) { ctx.save(); ctx.translate(530, 1160); ctx.scale(wa, wa); ctx.lineJoin = 'round'; ctx.strokeStyle = OL; ctx.lineWidth = 22; ctx.shadowColor = OL; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(160, 120); ctx.lineTo(-160, 120); ctx.closePath(); ctx.stroke(); ctx.shadowBlur = 0; ctx.fillStyle = OL; ctx.fillRect(-11, -50, 22, 100); ctx.beginPath(); ctx.arc(0, 85, 13, 0, 7); ctx.fill(); ctx.restore(); }
  if (apart > 0 && wa <= 0) {
    ctx.save(); ctx.globalAlpha = apart; ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.shadowColor = '#ff5a3c'; ctx.shadowBlur = 20;
    const s = 1.5 - 0.5 * apart; ctx.translate(530, 1170); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(90, 90); ctx.moveTo(90, -90); ctx.lineTo(-90, 90); ctx.stroke(); ctx.restore();
  }
}
// S7: Stimme der Vernunft verstummt
function profile(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const path = () => { ctx.beginPath(); ctx.moveTo(-230, 0); ctx.bezierCurveTo(-220, -110, -120, -140, -60, -150); ctx.lineTo(-50, -200);
    ctx.bezierCurveTo(-120, -240, -130, -380, -40, -430); ctx.bezierCurveTo(40, -470, 120, -420, 120, -340); ctx.lineTo(150, -290); ctx.lineTo(118, -280);
    ctx.lineTo(122, -240); ctx.bezierCurveTo(118, -215, 80, -215, 60, -212); ctx.lineTo(55, -160); ctx.bezierCurveTo(150, -140, 220, -110, 230, 0); ctx.closePath(); };
  path(); ctx.lineWidth = 9; ctx.strokeStyle = OR; ctx.stroke(); ctx.fillStyle = BGC; ctx.fill(); ctx.restore();
}
function s7(t) {
  bgBase(1150); arcs(540, 1250, 0.7, t);
  const down = prog(t, 26.30, 26.83, 'io'), vol = 1 - down;
  profile(500, 1560, 1.25);
  // Wellen in Richtung Ohr
  if (t > 24.7 && vol > 0.05) for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.globalAlpha = vol; ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 4; ctx.beginPath();
    for (let k = 0; k <= 40; k++) { const x = 700 + k * 6, y = 1160 + i * 34 + Math.sin(k * 0.6 - t * 14 + i) * 16 * vol; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  // vertikaler Regler links
  rr(80, 820, 120, 440, 40); ctx.fillStyle = '#2a2a2f'; ctx.fill(); ctx.strokeStyle = '#444'; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); rr(80, 820, 120, 440, 40); ctx.clip(); ctx.fillStyle = '#d9d9d9'; ctx.fillRect(80, 820 + 440 * (1 - vol), 120, 440 * vol); ctx.restore();
  label(Math.round(vol * 100) + ' %', 140, 790, 28, '#cfcfcf', 'center', 800);
  label(vol > 0.05 ? '🔊' : '🔇', 140, 1215, 40, '#333', 'center');
  // Panel rechts
  const cx = 640, cy = 700, cw = 400, ch = 300; card(cx, cy, cw, ch);
  ctx.fillStyle = OR; rr(cx + 24, cy + 24, 26, 26, 6); ctx.fill(); label('LAUTSTÄRKE', cx + 62, cy + 38, 20, '#cfcfcf', 'left', 800);
  label('Stimme der Vernunft', cx + 24, cy + 100, 30, '#f0f0f0', 'left', 800);
  ctx.fillStyle = '#44444b'; ctx.fillRect(cx + 24, cy + 165, cw - 48, 8); ctx.fillStyle = OR; ctx.fillRect(cx + 24, cy + 165, (cw - 48) * vol, 8);
  ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(cx + 24 + (cw - 48) * vol, cy + 169, 16, 0, 7); ctx.fill();
  label(Math.round(vol * 100) + ' %', cx + cw - 24, cy + 215, 26, vol > 0.05 ? '#cfcfcf' : '#ff5a3c', 'right', 800);
  if (t > 26.83) pillT('Stummgeschaltet', cx + 130, cy + 258, '#ff5a3c', prog(t, 26.83, 27.0), 20);
  if (t > 28.77) { ctx.save(); ctx.globalAlpha = prog(t, 28.77, 29.0); label('Zuletzt gehört: vor Jahren', cx + 24, cy + ch + 40, 24, '#9a9a9a'); ctx.restore(); }
  // Wellenform unten
  const lit = prog(t, 23.87, 24.3);
  for (let i = 0; i < 90; i++) {
    const x = 20 + i * 11.6, amp = (8 + 70 * Math.abs(Math.sin(i * 1.7 + t * 9) * Math.sin(i * 0.33 + t * 3))) * Math.max(vol, 0.04);
    ctx.fillStyle = `rgba(227,38,46,${0.35 + 0.6 * lit})`; ctx.fillRect(x, 1760 - amp, 6, amp * 2);
  }
}
// S8: Wir gehören hier nicht her – Stadt, Menge, einer mit Herz
const CROWD = (() => { const r = rng(11), a = []; for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) { const x = i * 72 + r() * 30 - 20 + (row % 2) * 36; if (Math.abs(x - 540) < 150) continue; a.push({ x, row, s: 0.28 + row * 0.07, ph: r() * 6 }); } return a; })();
const WINDOWS = (() => { const r = rng(5), a = []; for (let i = 0; i < 260; i++) a.push([r() * W, 1050 + r() * 260, r()]); return a; })();
function s8(t) {
  ctx.fillStyle = '#17171b'; ctx.fillRect(0, 0, W, H);
  // Wolken
  ctx.save(); ctx.fillStyle = '#212127'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse((i * 170 + t * 12) % 1400 - 160, 760 + (i % 3) * 70, 200, 70, 0, 0, 7); ctx.fill(); } ctx.restore();
  // Skyline
  const r = rng(3); ctx.fillStyle = '#0e0e11'; let x = 0; while (x < W) { const w = 50 + r() * 90, h = 120 + r() * 300; ctx.fillRect(x, 1320 - h, w, h + 400); x += w + 6; }
  for (const [wx, wy, k] of WINDOWS) if (wy > 1080 + (wx * 7 % 140)) { ctx.fillStyle = `rgba(230,60,60,${0.25 + 0.5 * Math.abs(Math.sin(k * 40 + t * 0.7))})`; ctx.fillRect(wx, wy, 6, 8); }
  ctx.fillStyle = '#121215'; ctx.fillRect(0, 1320, W, 600);
  const away = prog(t, 34.83, 35.6, 'io');
  for (const c of CROWD.slice().sort((a, b) => a.row - b.row)) {
    const y = 1420 + c.row * 75, dx = (c.x < 540 ? -1 : 1) * away * 160 * (1 + c.row * 0.3);
    person(c.x + dx, y, c.s, { col: '#5d5d66', a: 0.85 - away * 0.4, lw: 3 });
  }
  const hp = 1 + 0.12 * Math.max(0, Math.sin((t - 32.37) * 9)) * (t > 32.37 ? 1 : 0);
  person(540, 1680, 0.95, { col: OR, glow: t > 32.37, heart: hp });
  if (t > 32.37) { const p = prog(t, 32.37, 32.8, 'out'); ctx.save(); ctx.globalAlpha = 0.8 * p; ctx.strokeStyle = OR; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(540, 1520, 260 * p, 260 * p, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  if (t > 34.83) {
    const p = prog(t, 34.83, 35.1, 'out'), cx = 700, cy = 760; card(cx, cy, 320, 230, p);
    ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = GRN; rr(cx + 22, cy + 22, 24, 24, 6); ctx.fill(); label('KARTE', cx + 58, cy + 35, 20, '#cfcfcf', 'left', 800);
    ctx.strokeStyle = '#4a4a52'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx + 22, cy + 70 + i * 22); ctx.lineTo(cx + 298, cy + 60 + i * 26); ctx.stroke(); }
    ctx.fillStyle = BLU; ctx.beginPath(); ctx.arc(cx + 160, cy + 120, 10, 0, 7); ctx.fill(); label('Standort unbekannt', cx + 22, cy + 200, 22, '#ff8a5c', 'left', 800); ctx.restore();
  }
}
// S9: Kein Vor und kein Zurück – auf einem Berg aus Menschen
const HILL = (() => { const r = rng(9), a = []; for (let i = 0; i < 1400; i++) { const y = r(), w = 40 + y * 520; a.push([540 + (r() * 2 - 1) * w, 1300 + y * 520, 0.4 + r() * 0.6]); } return a; })();
function s9(t) {
  bgBase(1200); stars(t, 0.6);
  const unten = prog(t, 40.23, 40.7, 'io'), oben = prog(t, 41.47, 41.93, 'io');
  ctx.save(); ctx.translate(0, unten * 180 - oben * 260);
  for (const [x, y, k] of HILL) { ctx.fillStyle = `rgba(200,40,46,${k})`; ctx.fillRect(x - 3, y - 9, 6, 9); ctx.beginPath(); ctx.arc(x, y - 12, 3, 0, 7); ctx.fill(); }
  person(540, 1300, 0.75, { col: OR, glow: true });
  ctx.restore();
  if (t > 40.23 && t < 41.47) { ctx.save(); ctx.globalAlpha = unten; ctx.strokeStyle = OR; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 2; i++) { const y = 1520 + i * 50 + (t * 120) % 50; ctx.beginPath(); ctx.moveTo(505, y); ctx.lineTo(540, y + 30); ctx.lineTo(575, y); ctx.stroke(); } ctx.restore(); }
  if (t > 41.47) { ctx.save(); ctx.globalAlpha = oben; ctx.strokeStyle = OL; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = ((i * 211 - t * 1600) % 1900 + 1900) % 1900; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 70); ctx.stroke(); }
    ctx.fillStyle = OL; for (const x of [300, 540, 780]) { ctx.beginPath(); ctx.moveTo(x, 900 - oben * 60); ctx.lineTo(x + 30, 950 - oben * 60); ctx.lineTo(x - 30, 950 - oben * 60); ctx.fill(); } ctx.restore(); }
  // Kompass-Widget
  const cx = 700, cy = 760, cw = 330, ch = 360, p = prog(t, 36.33, 36.7, 'out'); card(cx, cy, cw, ch, p);
  ctx.save(); ctx.globalAlpha = p; ctx.fillStyle = OR; rr(cx + 22, cy + 22, 24, 24, 6); ctx.fill(); label('KOMPASS · HÖHE', cx + 58, cy + 35, 18, '#cfcfcf', 'left', 800);
  const ccx = cx + cw / 2, ccy = cy + 170; ctx.strokeStyle = '#55555c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ccx, ccy, 80, 0, 7); ctx.stroke();
  const nr = t < 40.23 ? Math.sin(t * 7) * 1.4 + t * 3 : (t < 41.47 ? Math.PI : 0);
  ctx.save(); ctx.translate(ccx, ccy); ctx.rotate(nr); ctx.fillStyle = OR; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.fill(); ctx.fillStyle = '#888'; ctx.beginPath(); ctx.moveTo(0, 70); ctx.lineTo(12, 0); ctx.lineTo(-12, 0); ctx.fill(); ctx.restore();
  const cross = prog(t, 38.83, 39.1);
  label('ZURÜCK', cx + 20, ccy, 17, '#9a9a9a', 'left', 800); label('VOR', cx + cw - 20, ccy, 17, '#9a9a9a', 'right', 800);
  if (cross > 0) { ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + 18, ccy); ctx.lineTo(cx + 18 + 80 * cross, ccy); ctx.moveTo(cx + cw - 18, ccy); ctx.lineTo(cx + cw - 18 - 44 * cross, ccy); ctx.stroke(); }
  const h = t < 40.23 ? lerp(2700, 4800, prog(t, 36.33, 39.6)) : t < 41.47 ? lerp(4800, 1100, prog(t, 40.23, 40.7, 'out')) : lerp(1100, 8200, prog(t, 41.47, 41.93, 'out'));
  label('Höhe', cx + 22, cy + ch - 50, 22, '#9a9a9a'); label(Math.round(h).toLocaleString('de-DE') + ' m', cx + cw - 22, cy + ch - 50, 30, t > 41.47 ? OL : '#f0f0f0', 'right', 900);
  ctx.restore();
}
// S10: Einer von hundert Millionen – ein kleiner Punkt
const DOTS = (() => { const r = rng(21), a = []; for (let i = 0; i < 2200; i++) { const ang = Math.PI * (1.18 + r() * 0.64), rad = 1500 + r() * 30; a.push([ang, r()]); } return a; })();
function s10(t) {
  ctx.fillStyle = '#0d0d10'; ctx.fillRect(0, 0, W, H); stars(t, 0.8);
  const zo = prog(t, 43.93, 45.3, 'io'), sc = lerp(1, 0.18, zo);
  const fx = 540, fy = 1100, sc1 = 1;
  ctx.save();
  // Planet
  const pcx = 540, pcy = 1330 + 1560, R = 1560;
  const g = ctx.createRadialGradient(pcx, pcy, R - 60, pcx, pcy, R + 160); g.addColorStop(0, 'rgba(227,38,46,0)'); g.addColorStop(0.3, 'rgba(227,38,46,0.35)'); g.addColorStop(1, 'rgba(227,38,46,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(pcx, pcy, R + 160, 0, 7); ctx.fill();
  ctx.fillStyle = '#141418'; ctx.beginPath(); ctx.arc(pcx, pcy, R, 0, 7); ctx.fill(); ctx.strokeStyle = OR; ctx.lineWidth = 5; ctx.stroke();
  const many = prog(t, 43.53, 44.3);
  for (const [a, k] of DOTS) { if (k > many) continue; const x = pcx + Math.cos(a) * (R - 8 - k * 40), y = pcy + Math.sin(a) * (R - 8 - k * 40); ctx.fillStyle = `rgba(200,200,200,${0.5})`; ctx.fillRect(x, y, 3, 3); }
  ctx.translate(fx, fy + 9); ctx.scale(sc * (1 - zo * 0.95), sc * (1 - zo * 0.95)); ctx.translate(-fx, -fy - 9);
  ctx.globalAlpha = 1 - prog(zo, 0.75, 1);
  person(540, 1100 + 200, 0.75, { col: OR, glow: true, lw: 4 });
  ctx.strokeStyle = OR; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(540, 1150, 240, 0, 7); ctx.stroke();
  ctx.restore();
  // Punkt-Ring beim Herauszoomen
  if (zo > 0.6) { const p = prog(t, 44.77, 45.1, 'out'); ctx.save(); ctx.fillStyle = OR; ctx.shadowColor = OR; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(fx, fy + 9, 9 * p, 0, 7); ctx.fill(); ctx.restore(); }
  // Zähler-Karte
  const kp = prog(t, 42.0, 42.35, 'out') * (1 - prog(t, 44.2, 44.5));
  if (kp > 0) {
    const cx = 700, cy = 700; card(cx, cy, 320, 220, kp);
    ctx.save(); ctx.globalAlpha = kp; ctx.fillStyle = BLU; rr(cx + 22, cy + 22, 24, 24, 6); ctx.fill(); label('IN DER MASSE', cx + 58, cy + 35, 18, '#cfcfcf', 'left', 800);
    label('Personen', cx + 22, cy + 90, 22, '#9a9a9a');
    const n = t < 42.53 ? 0 : Math.round(Math.pow(10, lerp(0, 8, prog(t, 42.53, 43.53, 'in'))));
    label('1', cx + 22, cy + 150, 54, OR, 'left', 900); label('/ ' + (n ? n.toLocaleString('de-DE') : '—'), cx + 60, cy + 155, 30, t >= 43.53 ? OL : '#f0f0f0', 'left', 900);
    ctx.restore();
  }
}
// S11: Ende – gestrichelte Ringe um den Punkt, Abblende
function PLANET11() {
  // Horizont des Planeten (kleiner Bogen)
  ctx.save(); ctx.fillStyle = '#141418'; ctx.beginPath(); ctx.arc(540, 1330 + 1560, 1560, 0, 7); ctx.fill(); ctx.strokeStyle = OR; ctx.lineWidth = 5; ctx.stroke();
  for (const [a, k] of DOTS) { const x = 540 + Math.cos(a) * (1552 - k * 40), y = 2890 + Math.sin(a) * (1552 - k * 40); ctx.fillStyle = 'rgba(200,200,200,0.5)'; ctx.fillRect(x, y, 3, 3); } ctx.restore();
}
function s11(t) {
  ctx.fillStyle = '#0d0d10'; ctx.fillRect(0, 0, W, H); stars(t, 0.6);
  const cx = 540, cy = 1109, lt = t - 45.53;
  PLANET11();
  ctx.save(); ctx.strokeStyle = OR; ctx.setLineDash([26, 18]);
  for (let i = 0; i < 4; i++) { const r = ((lt * 120 + i * 140) % 560) + 30; ctx.globalAlpha = (1 - r / 590) * 0.9; ctx.lineWidth = 5; ctx.lineDashOffset = -lt * 40 * (i % 2 ? 1 : -1); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.fillStyle = OR; ctx.shadowColor = OR; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill(); ctx.restore();

}

const SCENES = [
  { a: 0, b: 4.40, f: s1 }, { a: 4.40, b: 7.93, f: s2 }, { a: 7.93, b: 10.83, f: s3 }, { a: 10.83, b: 15.43, f: s4 },
  { a: 15.43, b: 17.30, f: s5 }, { a: 17.30, b: 23.27, f: s6 }, { a: 23.27, b: 29.97, f: s7 }, { a: 29.97, b: 36.33, f: s8 },
  { a: 36.33, b: 41.93, f: s9 }, { a: 41.93, b: 45.53, f: s10 }, { a: 45.53, b: DUR, f: s11 },
];
// Takt-Impulse für den Edit-Look: kleiner Zoom-Punch auf jedem Schlüsselwort
const HITS = LINES.flatMap(L => L.w.map(w => w[1]));

function render(tn) {
  const t = Minv(tn);
  ctx.save(); ctx.clearRect(0, 0, W, H);
  const S = SCENES.find(s => t >= s.a && t < s.b) || SCENES[SCENES.length - 1];
  const lt = t - S.a, ltn = tn - M(S.a);
  let z = 1 + 0.07 * (1 - E.out(clamp(ltn / 0.3))) + 0.035 * clamp(lt / (S.b - S.a));
  for (const h0 of HITS) { const h = M(h0); if (tn >= h && tn < h + 0.18 && S !== SCENES[0]) z += 0.018 * (1 - (tn - h) / 0.18); }
  ctx.save(); ctx.translate(W / 2, 1100); ctx.scale(z, z); ctx.translate(-W / 2, -1100);
  S.f(t); ctx.restore();
  vig();
  // kurzer Lichtblitz beim Schnitt
  if (S.a > 0 && ltn < 0.12) { ctx.fillStyle = `rgba(255,225,225,${0.22 * (1 - ltn / 0.12)})`; ctx.fillRect(0, 0, W, H); }
  // Rot pulsierender Rand bei „zu zahlen“
  const zp = prog(t, 10.03, 10.2) * (1 - prog(t, 10.5, 10.83));
  if (zp > 0) { const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(227,38,46,0)'); g.addColorStop(1, `rgba(227,38,46,${0.55 * zp})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  lyrics(tn);
  ctx.fillStyle = `rgba(0,0,0,${prog(tn, 25.9, 27.15, 'io')})`; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
