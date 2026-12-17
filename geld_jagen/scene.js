// „Jag nicht dem Geld hinterher“ – Querformat 1920×1080, Szenen an den Sätzen der Stimme (SENT/WT aus words.js)

// Beschriftungs-Pille oben in der Mitte, wechselt an Wortzeiten
function topPill(t, list) {
  let cur = -1; for (let i = 0; i < list.length; i++) if (t >= list[i][0]) cur = i; if (cur < 0) return;
  const [t0, str] = list[cur]; const nx = cur + 1 < list.length ? list[cur + 1][0] : 1e9;
  const a = prog(t, t0, t0 + 0.3) * (1 - prog(t, nx - 0.12, nx));
  glowDot(W / 2, 70, 260, 0.35 * a); pill(W / 2, 70, str, a, { size: 20 });
}
const lbl = (str, x, y, a = 1) => text(str, x, y, { size: 15, w: 800, ls: 4, color: '#bdbdc0', alpha: a });
function sign(x, y, kind, a = 1) { if (a <= 0) return; ctx.save(); strokeStyle(a, 3); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 70); ctx.stroke(); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(x - 26, y - 122, 52, 52, 6); ctx.fill(); ctx.stroke(); ctx.restore(); icon(kind, x, y - 96, 16, a); }
function shop(x, a = 1) { ctx.save(); strokeStyle(a, 3.5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(x - 140, GY - 300, 280, 300); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 160, GY - 300); for (let k = 0; k <= 8; k++) { ctx.lineTo(x - 160 + k * 40, GY - 300); } ctx.stroke(); for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(x - 160 + k * 40, GY - 300); ctx.lineTo(x - 160 + k * 40, GY - 340); ctx.lineTo(x - 120 + k * 40, GY - 340); ctx.lineTo(x - 120 + k * 40, GY - 300); ctx.arc(x - 140 + k * 40, GY - 300, 20, 0, Math.PI); ctx.stroke(); } ctx.strokeRect(x - 110, GY - 230, 130, 150); ctx.strokeRect(x + 40, GY - 230, 70, 230); ctx.fillStyle = WH; ctx.fillRect(x - 112, GY - 206, 130, 42); ctx.restore(); text('OFFEN', x - 47, GY - 184, { size: 16, w: 900, color: '#111', alpha: a }); }
function net(x, y, ang, a = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); strokeStyle(a, 4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -170); ctx.stroke(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, -200, 24, 32, 0, 0, 7); ctx.stroke(); for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 12, -228); ctx.lineTo(k * 12, -172); ctx.stroke(); } ctx.restore(); }
function bulbThought(x, y, kind, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x, y + 52, 4, 0, 7); ctx.arc(x, y + 38, 6, 0, 7); ctx.fill(); ctx.restore(); circIcon(kind, x, y, 26, a); }
const WANTS = ['clock', 'heart', 'star', 'bag'];
function want(kind, x, y, r, a) { if (kind === 'clock') { circIcon('target', x, y, r, 0); ctx.save(); strokeStyle(a, 3); ctx.fillStyle = 'rgba(10,10,10,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, 7); ctx.moveTo(x, y); ctx.lineTo(x, y - r * 0.32); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.22, y); ctx.stroke(); ctx.restore(); } else if (kind === 'bag') { ctx.save(); strokeStyle(a, 3); ctx.fillStyle = 'rgba(10,10,10,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.strokeRect(x - r * 0.45, y - r * 0.25, r * 0.9, r * 0.6); ctx.strokeRect(x - r * 0.18, y - r * 0.4, r * 0.36, r * 0.15); ctx.restore(); } else circIcon(kind, x, y, r, a); }
function wantThought(x, y, k, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(x, y + 44, 4, 0, 7); ctx.arc(x, y + 32, 5.5, 0, 7); ctx.fill(); ctx.restore(); want(WANTS[k], x, y, 24, a); }

/* 0  Je härter du dem Geld hinterherjagst … wie es entsteht */
function s0(t) {
  const t0 = 0, t1 = SENT[1], td = WT(0, 6); bgP(t); groundP();
  const z = kf(t, [[0, 1.15], [t1, 1.0, 'io']]);
  cam(W / 2, 560, z, () => {
    shop(380); pawn(560, GY, { s: 0.85, arm: 70, col: '#cfcfcf', glow: 10 });
    for (let k = 0; k < 3; k++) { const ph = ((t * 0.8 + k * 0.33) % 1); bill(600 + ph * 40, GY - 140 - ph * 10, 0.2, 1 - ph, 0.7); }
    text('?', 380, 470, { size: 70, w: 900, alpha: prog(t, td, td + 0.4), glow: 'rgba(255,255,255,0.5)' });
    lbl('WIE ES ENTSTEHT', 380, GY + 30, prog(t, WT(0, 10), WT(0, 10) + 0.3));
    const hx = 920 + Math.sin(t * 3) * 30;
    pawn(hx, GY, { s: 1, arm: 150 + Math.sin(t * 6) * 15 });
    net(hx + 30, GY - 160, 0.35 + Math.sin(t * 6) * 0.25);
    const r = rng(4); for (let k = 0; k < 14; k++) { const ph = (t * (0.18 + r() * 0.1) + r()) % 1; const bx = lerp(620, 1700, ph), by = 420 - Math.sin(ph * Math.PI) * 160 + Math.sin(t * 2 + k) * 20 + r() * 60; bill(bx, by, Math.sin(t * 3 + k), 0.85, 0.6 + r() * 0.3); }
  });
  counter(1300, 230, 'JAGT', lerp(12500, 999679, Math.pow(prog(t, 0, t1 - 0.3), 1.6)), 1, { size: 58, align: 'center' });
  topPill(t, [[td, 'DESTO WENIGER VERSTEHST DU, WIE ES ENTSTEHT']]);
  vigP(); grainP(t);
}

/* 1  Die meisten … haben nur das Geld selbst im Blick */
function s1(t) {
  const t0 = SENT[1], tb = WT(1, 7); bgP(t); groundP();
  pawn(420, GY, { s: 0.95 }); lbl('DIE MEISTEN', 420, GY + 30);
  const look = prog(t, tb, tb + 0.4, 'out');
  [720, 860, 1200, 1340].forEach((x, k) => { pawn(x, GY, { s: 0.8, col: look > 0 ? '#8a8a8a' : WH, glow: look > 0 ? 0 : 14, alpha: 1 - 0.4 * look }); wantThought(x, 620, k, prog(t, t0 + 0.2 + k * 0.1, t0 + 0.5 + k * 0.1) * (1 - 0.6 * look)); });
  glowDot(1030, 430, 200, 0.5 + 0.3 * look); circIcon('dollar', 1030, 430, 62, prog(t, t0 + 0.4, t0 + 0.8));
  if (look > 0) { ctx.save(); ctx.globalAlpha *= look; ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(445, GY - 120); ctx.lineTo(980, 380); ctx.moveTo(445, GY - 120); ctx.lineTo(1000, 480); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(445, GY - 120); ctx.lineTo(980, 380); ctx.lineTo(1000, 480); ctx.closePath(); ctx.fill(); ctx.restore(); }
  topPill(t, [[t0 + 0.1, 'DIE MEISTEN, DIE REICH WERDEN WOLLEN'], [tb, 'HABEN NUR DAS GELD IM BLICK']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 2  Sie bewerten jede Idee danach, wie schnell sie Geld bringt — Fließband */
function s2(t) {
  const t0 = SENT[2], t1 = SEND(2), tw = WT(2, 7); bgP(t); groundP();
  const by = 780;
  ctx.save(); strokeStyle(1, 3); ctx.beginPath(); ctx.roundRect(400, by - 18, 1120, 36, 18); ctx.stroke(); for (let k = 0; k < 26; k++) { const x = 420 + ((k * 43 + (t - t0) * 120) % 1080); ctx.beginPath(); ctx.arc(x, by, 11, 0, 7); ctx.stroke(); } [450, 960, 1470].forEach(x => { ctx.beginPath(); ctx.moveTo(x, by + 18); ctx.lineTo(x, GY); ctx.stroke(); }); ctx.restore();
  // Prüfkasten
  ctx.save(); strokeStyle(1, 3.5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(890, by - 190, 140, 172); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(890, by - 70); ctx.lineTo(1030, by - 70); ctx.stroke(); ctx.restore();
  ctx.save(); strokeStyle(1, 3); ctx.fillStyle = WH; ctx.beginPath(); ctx.moveTo(800, by - 228); ctx.lineTo(825, by - 252); ctx.lineTo(1160, by - 252); ctx.lineTo(1160, by - 204); ctx.lineTo(825, by - 204); ctx.closePath(); ctx.fill(); ctx.restore(); text('SCHNELLES GELD?', 992, by - 228, { size: 15, w: 900, color: '#111' });
  ctx.save(); strokeStyle(1, 3); ctx.strokeRect(1450, by - 80, 70, 56); ctx.restore(); text('€', 1485, by - 52, { size: 30, w: 900 });
  for (let k = 0; k < 5; k++) { const ts = t0 + k * 0.6; const x = lerp(480, 940, prog(t, ts, ts + 1.3)); if (t < ts) continue; const rej = k < 4 ? prog(t, ts + 1.3, ts + 1.8, 'in') : 0; ctx.save(); ctx.globalAlpha *= 1 - rej; icon('bulb', x, by - 50 + rej * 140, 24, 1); ctx.restore();
    if (t > ts + 1.3 && t < ts + 2.2 && k < 4) { const lab = ['6 MONATE', '2 JAHRE', '1 JAHR', '5 JAHRE'][k]; ctx.save(); ctx.globalAlpha *= 1 - prog(t, ts + 1.9, ts + 2.2); strokeStyle(1, 2); ctx.setLineDash([4, 4]); ctx.strokeRect(1046, by - 153 + k % 2 * 40, 180, 38); ctx.restore(); text(lab, 1136, by - 134 + k % 2 * 40, { size: 15, w: 900, alpha: 1 - prog(t, ts + 1.9, ts + 2.2) }); xBadge(1245, by - 150 + k % 2 * 40, 1 - prog(t, ts + 1.9, ts + 2.2), 11); } }
  topPill(t, [[t0 + 0.1, 'SIE BEWERTEN JEDE IDEE'], [tw, 'DANACH, WIE SCHNELL SIE GELD BRINGT']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 3  Das Problem ist: Geld entsteht nie von allein — Zauberhut */
function s3(t) {
  const t0 = SENT[3], tg = WT(3, 3), tn = WT(3, 5); bgP(t); groundP(); coneP(960, 0.7, 220);
  const tap = prog(t, tg - 0.3, tg, 'out') - prog(t, tg, tg + 0.3);
  pawn(820, GY, { s: 1, arm: 95 - tap * 15 });
  ctx.save(); strokeStyle(1, 6); ctx.beginPath(); ctx.moveTo(870, GY - 130); ctx.lineTo(1010 - tap * 10, GY - 160 + tap * 10); ctx.stroke(); ctx.restore();
  ctx.save(); strokeStyle(1, 3.5); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.moveTo(1050, GY); ctx.lineTo(1050, GY - 140); ctx.moveTo(960, GY - 140); ctx.lineTo(1140, GY - 140); ctx.stroke(); ctx.beginPath(); ctx.ellipse(1050, GY - 150, 95, 18, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.rect(990, GY - 290, 120, 140); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(1050, GY - 290, 60, 12, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = WH; ctx.fillRect(990, GY - 185, 120, 16); ctx.restore();
  const poof = prog(t, tn - 0.2, tn + 0.4, 'out');
  if (poof > 0) { ctx.save(); ctx.globalAlpha *= (1 - prog(t, tn + 1.0, tn + 1.6)) * 0.8; ctx.fillStyle = '#9a9a9c'; ctx.filter = 'blur(2px)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(1050 + (k - 2.5) * 26 * poof, GY - 330 - Math.sin(k * 1.3) * 20 * poof, 26 * poof, 0, 7); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.globalAlpha *= poof; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ddd'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(1050, GY - 410, 46, 0, 7); ctx.stroke(); ctx.restore(); text('€', 1050, GY - 408, { size: 40, w: 900, alpha: poof * 0.8 }); }
  topPill(t, [[t0 + 0.05, 'DAS PROBLEM'], [tg, 'GELD ENTSTEHT NIE VON ALLEIN']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 4  Jeder Euro … kommt von jemand anderem, der dafür etwas haben wollte — Glas, Käufer */
function jar(x, n, a = 1) { ctx.save(); strokeStyle(a, 3.5); ctx.beginPath(); ctx.moveTo(x - 46, GY - 150); ctx.lineTo(x + 46, GY - 150); ctx.moveTo(x - 40, GY - 150); ctx.lineTo(x - 40, GY - 135); ctx.quadraticCurveTo(x - 56, GY - 125, x - 56, GY - 105); ctx.lineTo(x - 56, GY - 14); ctx.quadraticCurveTo(x - 56, GY, x - 42, GY); ctx.lineTo(x + 42, GY); ctx.quadraticCurveTo(x + 56, GY, x + 56, GY - 14); ctx.lineTo(x + 56, GY - 105); ctx.quadraticCurveTo(x + 56, GY - 125, x + 40, GY - 135); ctx.lineTo(x + 40, GY - 150); ctx.stroke(); ctx.restore(); for (let k = 0; k < n; k++) bill(x + (k % 2 ? 8 : -8), GY - 22 - k * 22, k % 2 ? 0.25 : -0.2, a, 0.85); }
function s4(t) {
  const t0 = SENT[4], tv = WT(4, 5), tk = WT(4, 6), tw = WT(4, 10); bgP(t); groundP(); coneP(560, 0.9, 200);
  const z = kf(t, [[t0, 1.3], [tk, 1.3], [tk + 0.6, 1.0, 'io']]);
  cam(lerp(640, 960, prog(t, tk, tk + 0.6, 'io')), 650, z, () => {
    pawn(560, GY, { s: 0.95 }); const n = Math.min(3, Math.floor(prog(t, t0 + 0.3, tv) * 3.99)); jar(700, n);
    const fb = prog(t, t0, t0 + 0.6, 'in'); if (fb < 1) bill(700, lerp(520, GY - 40, fb), fb * 3, 1, 0.9);
    [1000, 1150, 1300].forEach((x, k) => { const a = prog(t, tk + k * 0.12, tk + 0.35 + k * 0.12); pawn(x, GY, { s: 0.85, alpha: a }); wantThought(x, 650, k, prog(t, tw + k * 0.12, tw + 0.3 + k * 0.12));
      if (a > 0) { ctx.save(); ctx.globalAlpha *= a * 0.6; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 20, GY - 120 + k * 4); ctx.lineTo(760, GY - 110 + k * 8); ctx.stroke(); ctx.restore(); } });
    lbl('JEMAND ANDERES', 1150, GY + 32, prog(t, WT(4, 8), WT(4, 8) + 0.3));
  });
  counter(lerp(700, 640, 0), 280, 'VERDIENT', '3 €', prog(t, tv - 0.2, tv + 0.1), { size: 58, align: 'center' });
  topPill(t, [[t0 + 0.1, 'JEDER EURO KOMMT VON JEMAND ANDEREM'], [tw, 'DER DAFÜR ETWAS HABEN WOLLTE']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 5  Verstehen, wie Geld entsteht = verstehen, was andere so sehr wollen, dass sie zahlen */
function s5(t) {
  const t0 = SENT[5], t1 = SEND(5), tw = WT(5, 9), tz = WT(5, 18); bgP(t); groundP();
  const sw = prog(t, tw - 0.3, tw + 0.2, 'io');
  if (sw < 1) { ctx.save(); ctx.globalAlpha *= 1 - sw; coneP(560, 1, 200); pawn(560, GY, { s: 1 }); glowDot(860, 560, 160, 0.5); circIcon('q', 860, 560, 56, prog(t, t0 + 0.2, t0 + 0.5)); lbl('WIE ES ENTSTEHT', 860, 650); ctx.restore(); }
  if (sw > 0) { ctx.save(); ctx.globalAlpha *= sw; coneP(560, 0.8, 200); pawn(560, GY, { s: 1, arm: 95 });
    ctx.save(); ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(760, 600); ctx.lineTo(1500, 600); ctx.stroke(); ctx.restore(); lbl('ZAHLT', 1550, 600);
    [800, 1000, 1200, 1400].forEach((x, k) => { pawn(x - 60, GY, { s: 0.65, col: '#cfcfcf', glow: 8 }); const lv = k === 1 ? lerp(0.3, 0.92, prog(t, tw, tz, 'io')) : [0.35, 0, 0.45, 0.25][k]; ctx.save(); strokeStyle(1, 3); ctx.beginPath(); ctx.roundRect(x - 12, 520, 24, 360, 12); ctx.stroke(); ctx.beginPath(); ctx.arc(x, GY - 10, 20, 0, 7); ctx.fillStyle = k === 1 ? WH : 'rgba(255,255,255,0.6)'; ctx.fill(); ctx.stroke(); ctx.fillStyle = k === 1 ? WH : 'rgba(255,255,255,0.55)'; ctx.fillRect(x - 6, GY - 20 - lv * 340, 12, lv * 340); ctx.restore(); want(WANTS[k], x, 480, 22, 1); if (k === 1) glowDot(x, GY - 20 - lv * 340, 120, prog(t, tz - 0.6, tz)); });
    ctx.restore(); }
  topPill(t, [[t0 + 0.1, 'ZU VERSTEHEN, WIE GELD ENTSTEHT'], [tw, 'WAS MENSCHEN SO SEHR WOLLEN, DASS SIE ZAHLEN']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 6  … diese Frage hört man auf zu stellen, sobald man nur noch aufs eigene Einkommen schaut */
function chair(x) { ctx.save(); strokeStyle(1, 4); ctx.beginPath(); ctx.moveTo(x - 50, GY - 200); ctx.lineTo(x - 50, GY - 90); ctx.lineTo(x + 20, GY - 90); ctx.moveTo(x - 15, GY - 90); ctx.lineTo(x - 15, GY - 30); ctx.moveTo(x - 55, GY - 10); ctx.lineTo(x + 25, GY - 10); ctx.moveTo(x - 15, GY - 30); ctx.lineTo(x - 50, GY - 10); ctx.moveTo(x - 15, GY - 30); ctx.lineTo(x + 20, GY - 10); ctx.stroke(); ctx.restore(); }
function s6(t) {
  const t0 = SENT[6], t1 = SEND(6), ts = WT(6, 9); bgP(t); groundP();
  chair(560); pawn(600, GY - 30, { s: 0.95, sit: 1, arm: 95 + Math.sin(t * 12) * 5 }); desk(700, 1);
  const sw = prog(t, ts, ts + 0.3); const scx = 1140, scy = 420;
  ctx.save(); strokeStyle(1, 4); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(scx - 230, scy - 140, 460, 280, 14); ctx.fill(); ctx.stroke(); if (sw > 0) { ctx.beginPath(); ctx.moveTo(scx, scy + 140); ctx.lineTo(scx, scy + 200); ctx.moveTo(scx - 80, scy + 200); ctx.lineTo(scx + 80, scy + 200); ctx.stroke(); } ctx.restore();
  if (sw < 1) { ctx.save(); ctx.globalAlpha *= 1 - sw; const pts = [[-140, -80], [140, -80], [-140, 80], [140, 80]]; ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; pts.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(scx, scy); ctx.lineTo(scx + a, scy + b); ctx.stroke(); }); ctx.setLineDash([]); pts.forEach(([a, b]) => pawn(scx + a, scy + b + 30, { s: 0.35, glow: 6 })); ctx.strokeStyle = WH; ctx.lineWidth = 3; ctx.fillStyle = '#111'; ctx.fillRect(scx - 36, scy - 36, 72, 72); ctx.strokeRect(scx - 36, scy - 36, 72, 72); ctx.restore(); text('?', scx, scy + 2, { size: 46, w: 900, alpha: 1 - sw }); lbl('WAS WOLLEN SIE?', scx, scy + 175, (1 - sw) * prog(t, t0 + 0.4, t0 + 0.7)); }
  if (sw > 0) { ctx.save(); ctx.globalAlpha *= sw; ctx.restore(); text('MEIN EINKOMMEN', scx, scy - 80, { size: 18, w: 800, ls: 4, color: '#ccc', alpha: sw }); text(fmt(lerp(4373, 10610, prog(t, ts, t1))), scx, scy - 20, { size: 64, w: 900, alpha: sw, glow: 'rgba(255,255,255,0.5)' }); for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(255,255,255,${0.9 * sw})`; const h = 12 + k * 9 * (0.6 + 0.4 * prog(t, ts, t1)); ctx.fillRect(scx - 80 + k * 30, scy + 90 - h, 20, h); } glowDot(scx, scy, 320, 0.4 * sw); }
  topPill(t, [[t0 + 0.1, 'DIESE FRAGE HÖRT MAN AUF ZU STELLEN'], [ts, 'SOBALD MAN NUR AUFS EIGENE EINKOMMEN SCHAUT']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 7–8  Methode wechseln → Teiche, unter Wasser voller Fische */
const POND = [520, 960, 1400], PW = 300;
function pondGround(t, under) {
  ctx.save(); strokeStyle(1, 3.5); ctx.beginPath(); ctx.moveTo(0, GY - 200); POND.forEach(x => { ctx.lineTo(x - PW / 2, GY - 200); ctx.quadraticCurveTo(x - PW / 2 + 10, GY + 260, x, GY + 260); ctx.quadraticCurveTo(x + PW / 2 - 10, GY + 260, x + PW / 2, GY - 200); }); ctx.lineTo(W, GY - 200); ctx.stroke(); ctx.restore();
  POND.forEach(x => { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let xx = x - PW / 2 + 6; xx < x + PW / 2 - 6; xx += 8) ctx.lineTo(xx, GY - 186 + Math.sin(xx * 0.1 + t * 3) * 3); ctx.stroke(); if (under > 0) { ctx.globalAlpha = under; const g = ctx.createRadialGradient(x, GY + 60, 10, x, GY + 60, 220); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - PW / 2, GY - 186, PW, 450); for (let k = 0; k < 7; k++) { const fx = x - 100 + ((k * 53 + t * (30 + k * 6)) % 200), fy = GY - 80 + (k * 37 % 260); ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.ellipse(fx, fy, 22, 9, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(fx - 20, fy); ctx.lineTo(fx - 34, fy - 9); ctx.lineTo(fx - 34, fy + 9); ctx.closePath(); ctx.fill(); } } ctx.restore(); });
}
function s7(t) {
  const t0 = SENT[7], t8 = SENT[8], t9 = SEND(8), tz = WT(7, 13);
  const under = prog(t, t8 + 0.1, t8 + 1.0, 'io'); bgP(t);
  cam(W / 2, lerp(GY - 340, GY - 60, under), lerp(1.0, 1.0, under), () => {
    pondGround(t, under);
    POND.forEach((x, k) => sign(x + PW / 2 + 60, GY - 200, ['cam', 'code', 'chart'][k], 1));
    // Fischer wechselt die Teiche
    const hop = [t0 + 0.2, t0 + (tz - t0) * 0.55, tz + 0.2, t8 + 0.5]; let pos = 0; for (let i = 1; i < hop.length; i++) if (t > hop[i] - 0.5) pos = i;
    const px = lerp(POND[Math.max(0, pos - 1)] - PW / 2 - 70, POND[Math.min(2, pos)] - PW / 2 - 70, pos === 0 ? 0 : prog(t, hop[pos] - 0.5, hop[pos], 'io'));
    const gx = pos === 0 ? POND[0] - PW / 2 - 70 : px;
    pawn(gx, GY - 200, { s: 0.85, arm: 135 });
    ctx.save(); strokeStyle(1, 3); ctx.beginPath(); ctx.moveTo(gx + 40, GY - 330); ctx.lineTo(gx + 110, GY - 420); ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx + 110, GY - 420); ctx.lineTo(gx + 160 + 30, GY - 190); ctx.stroke(); ctx.restore();
    for (let k = 0; k < 3; k++) { const ta = hop[k + 1] - 0.9; const a = prog(t, ta, ta + 0.25); if (a > 0) { text('0 €', POND[k] - 40, GY - 420, { size: 22, w: 900, alpha: a }); xBadge(POND[k] + 10, GY - 420, a, 13); } }
  });
  topPill(t, [[t0 + 0.1, 'WER DEM GELD HINTERHERJAGT'], [WT(7, 4), 'WECHSELT STÄNDIG DIE METHODE'], [tz, 'SOBALD SIE NICHT SCHNELL GENUG ZAHLT'], [t8, 'UND VERLÄSST JEDES FELD'], [WT(8, 5), 'BEVOR ER VERSTEHT, WARUM DORT JEMAND ZAHLT']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 9–10  Scheinbar mühelos → jahrelang an einem Problem → bezahlt für Verständnis */
function easel(x, filled, a = 1) { ctx.save(); strokeStyle(a, 4); ctx.beginPath(); ctx.moveTo(x - 40, GY - 260); ctx.lineTo(x - 90, GY); ctx.moveTo(x + 40, GY - 260); ctx.lineTo(x + 90, GY); ctx.stroke(); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.rect(x - 150, GY - 480, 300, 230); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0; const r = rng(17); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const idx = j * 5 + i; const order = Math.floor(r() * 1000); if ((order % 20) / 20 < filled || filled >= 1) { ctx.fillStyle = 'rgba(240,240,240,0.92)'; ctx.beginPath(); ctx.roundRect(x - 134 + i * 54, GY - 465 + j * 52, 46, 42, 5); ctx.fill(); } } ctx.restore(); }
function s9(t) {
  const t0 = SENT[9], tj = WT(9, 6), t10 = SENT[10], t11 = SEND(10);
  bgP(t); groundP();
  const back = prog(t, tj - 0.1, tj + 0.25); const fill = prog(t, tj + 0.3, t10 + 0.3, 'io'); const yr = Math.max(1, Math.round(lerp(1, 7, fill)));
  coneP(1300, 1, 200);
  [1150, 1240].forEach(x => pawn(x, GY, { s: 0.75, col: '#cfcfcf', glow: 6, alpha: back > 0 ? lerp(1, 0.25, back) * (t > t10 ? 4 : 1) : 1 }));
  const cheer = prog(t, t10 + 0.6, t10 + 0.9);
  pawn(1360, GY, { s: 0.95, alpha: back > 0 && t < t10 ? 0.3 : 1, arm: lerp(10, 150, cheer), armL: cheer > 0 ? lerp(10, 150, cheer) : null });
  const nc = t < tj ? 6 : Math.floor(lerp(0, 8, prog(t, t10, t11))); coins(1440, GY - 6, nc); coins(1475, GY - 6, Math.max(0, nc - 3));
  if (back > 0) { ctx.save(); ctx.globalAlpha *= back; coneP(560, 0.6, 180); easel(760, fill); pawn(560, GY, { s: 0.95, arm: 95 + Math.sin(t * 8) * 10 }); text('JAHR', 760, 330, { size: 18, w: 800, ls: 4, color: '#ccc' }); text(String(yr), 760, 370, { size: 46, w: 900 }); lbl('JAHRE VORHER', 560, GY + 30); lbl('EIN EINZIGES PROBLEM', 790, GY + 30, prog(t, WT(9, 12), WT(9, 12) + 0.3)); ctx.restore(); }
  if (t > t10) { const fl = prog(t, t10, t11); for (let k = 0; k < 12; k++) { const ph = (fl * 2 + k / 12) % 1; if (fl * 12 < k) continue; const q = qbez([920, 560], [1150, 380], [1360, GY - 150], ph); ctx.save(); ctx.fillStyle = WH; ctx.shadowColor = '#fff'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(q[0], q[1], 7, 0, 7); ctx.fill(); ctx.restore(); }
    counter(1500, 330, 'BEZAHLT', lerp(0, 1000333, prog(t, t10 + 0.2, t11 - 0.2, 'in')), prog(t, t10, t10 + 0.3), { size: 56, align: 'center' }); glowDot(760, 520, 300, 0.25 * fl); }
  topPill(t, [[t0 + 0.1, 'MENSCHEN, DIE SCHEINBAR MÜHELOS VERDIENEN'], [tj, 'ARBEITETEN JAHRELANG AN EINEM PROBLEM'], [t10, 'UND WURDEN FÜR IHR VERSTÄNDNIS BEZAHLT']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 11  Wie Geld entsteht, versteht nur, wer die Person studiert, die bezahlt */
function s11(t) {
  const t0 = SENT[11], ts = WT(11, 5); bgP(t); groundP();
  coneP(700, 1, 200);
  const st = prog(t, ts, ts + 0.4);
  [[760, 300], [860, 250], [940, 330]].forEach(([x, y], k) => glowDot(x + 120, y, 60, 0.4 * (1 - st)));
  pawn(700, GY, { s: 1, arm: st > 0 ? 100 : null });
  if (st > 0) { ctx.save(); ctx.translate(800, GY - 160); strokeStyle(st, 3); ctx.fillStyle = 'rgba(14,14,15,0.95)'; ctx.beginPath(); ctx.roundRect(-30, -50, 60, 96, 8); ctx.fill(); ctx.stroke(); ctx.restore(); for (let k = 0; k < 3; k++) { want(WANTS[k], 790, GY - 190 + k * 28, 9, st); okBadge(812, GY - 190 + k * 28, prog(t, ts + 0.3 + k * 0.25, ts + 0.5 + k * 0.25), 8); } }
  pawn(1100, GY, { s: 1, arm: 90 }); bill(1030, GY - 150, 0, 1, 1);
  for (let k = 0; k < 3; k++) { const x = 980 + k * 120, a = prog(t, ts + k * 0.1, ts + 0.3 + k * 0.1); want(WANTS[k], x, 480, 28, a); if (a > 0) { ctx.save(); ctx.globalAlpha *= a * 0.6; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(1100, GY - 180); ctx.lineTo(x, 510); ctx.stroke(); ctx.restore(); } }
  topPill(t, [[t0 + 0.1, 'WIE GELD ENTSTEHT, WIRD NUR KLAR'], [ts, 'WER DIE PERSON STUDIERT, DIE BEZAHLT']]);
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
}

/* 12  Die härtesten Jäger verstehen es zuletzt — Vermögenskurve */
function s12(t) {
  const t0 = SENT[12], tL = WT(12, 9), tEnd = DUR - 1.2; bgP(t);
  const ox = 520, oy = 900, gw = 1100, gh = 620;
  const u = prog(t, t0 + 0.3, tEnd, 'lin');
  const z = kf(t, [[t0, 1.45], [t0 + 1.2, 1.45], [tEnd - 0.5, 1.0, 'io']]);
  const curve = v => [ox + v * gw * 0.95, oy - Math.pow(v, 3.2) * gh * 1.05];
  const hp = curve(u);
  cam(lerp(ox + 120, ox + gw / 2, prog(t, t0 + 1.2, tEnd - 0.5, 'io')), lerp(oy - 120, oy - gh / 2 + 40, prog(t, t0 + 1.2, tEnd - 0.5, 'io')), z, () => {
    ctx.save(); strokeStyle(1, 3); ctx.beginPath(); ctx.moveTo(ox, oy - gh - 40); ctx.lineTo(ox, oy); ctx.lineTo(ox + gw + 40, oy); ctx.stroke(); ctx.restore();
    for (let k = 1; k <= 5; k++) text(String(k * 2 - 1 > 9 ? '' : k * 2), ox + k * gw / 5.4, oy + 26, { size: 14, w: 800, color: '#999' }); text('JAHRE', ox + gw + 40, oy + 26, { size: 14, w: 800, ls: 3, color: '#999' });
    ctx.save(); ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy - gh); ctx.lineTo(ox + gw, oy - gh); ctx.moveTo(ox + gw * 0.38, oy - gh - 40); ctx.lineTo(ox + gw * 0.38, oy); ctx.stroke(); ctx.restore(); text('1 MIO. €', ox + gw + 40, oy - gh, { size: 14, w: 900, color: '#bbb', align: 'left' });
    ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(ox, oy - gh - 40, gw * 0.38, gh + 40); lbl('EIN PROBLEM', ox + gw * 0.19, oy + 92, 0.8);
    // Jäger: kurze Anläufe mit X
    const ja = prog(t, WT(12, 7), WT(12, 7) + 0.4);
    for (let k = 0; k < 6; k++) { const x0 = ox + 20 + k * 170; ctx.save(); ctx.globalAlpha *= ja * 0.8; ctx.strokeStyle = '#bbb'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, oy - 6); ctx.lineTo(x0 + 110, oy - 46); ctx.stroke(); ctx.restore(); xBadge(x0 + 115, oy - 66, ja, 10); }
    lbl('JÄGER', ox + gw - 50, oy - 108, ja);
    ctx.save(); strokeStyle(1, 5); ctx.shadowBlur = 20; ctx.beginPath(); for (let i = 0; i <= 80; i++) { const p = curve(u * i / 80); i ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.stroke(); ctx.restore();
    glowDot(hp[0], hp[1] - 30, 160, 0.8);
    const cheer = prog(t, tEnd - 0.8, tEnd - 0.5); pawn(hp[0], hp[1], { s: 0.45, arm: lerp(10, 150, cheer), armL: cheer > 0 ? lerp(10, 150, cheer) : null });
  });
  counter(450, 250, 'VERMÖGEN', lerp(1505, 1248161, Math.pow(u, 3.2)), 1, { size: 58 });
  title('STUDIERE DIE PERSON, DIE BEZAHLT.', W / 2, 90, t, tL + 0.4, { size: 56 });
  vigP(); grainP(t); fadeIn(t, t0, 0.15);
  const fo = prog(t, DUR - 0.7, DUR); if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
}

const SCENES = [[0, s0], [1, s1], [2, s2], [3, s3], [4, s4], [5, s5], [6, s6], [7, s7], [9, s9], [11, s11], [12, s12]];
function render(t) {
  ctx.save(); let f = SCENES[0][1];
  for (const [i, fn] of SCENES) if (t >= (i === 0 ? 0 : SENT[i] - 0.08)) f = fn;
  f(t); ctx.restore();
}
