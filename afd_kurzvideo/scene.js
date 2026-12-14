// „AfD regiert in Sachsen-Anhalt – warum hinsehen?“ – deterministische Canvas-Szene, alles über Keyframes.
// Fakten (Stand 14.12.2026): Landtagswahl 6.9.2026, AfD 43,8 %, 39 von 83 Sitzen; MP-Wahl 8.12.2026, 2. Wahlgang 44 Stimmen (geheim);
// Landesverfassungsschutz: AfD Sachsen-Anhalt „gesichert rechtsextremistisch“; Antrag der AfD-Fraktion: Kündigung der Rundfunkstaatsverträge.
(() => {
  const W = 1080, H = 1920;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const WORDS = window.WORDS;
  const ws = i => WORDS[i][1], we = i => WORDS[i][2];
  const END = we(WORDS.length - 1) + 1.8;
  const BI = [0, 13, 19, 33, 49, 62, 66, 84, 90, 100, 106, 114, 124];
  const T = BI.map(ws); T.push(END);

  const BLUE = '#3fa9f5', RED = '#ff3b4e', AMB = '#ffb547', BG = '#090c14', GREY = '#3a4152';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: k => k, out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k,
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  };
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t <= t1) { const [t0, v0] = keys[i - 1]; return v0 + (v1 - v0) * (E[e || 'io'])((t - t0) / Math.max(1e-6, t1 - t0)); }
    }
    return keys[keys.length - 1][1];
  }
  const win = (t, a, b, f = .22) => clamp(Math.min((t - a) / f + 1, (b - t) / f + 1));
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const pop = (t, t0, d = .35) => kf(t, [[t0 - .05, 0], [t0 + d, 1, 'back']]);

  // ---------- Typografie ----------
  function title(txt, x, y, size, k, o = {}) {
    if (k <= 0) return;
    ctx.save();
    const s = lerp(1.3, 1, E.back(clamp(k))), a = clamp(k * 2);
    ctx.translate(x, y + (1 - E.out(clamp(k))) * 36); ctx.scale(s, s); ctx.globalAlpha = a * (o.alpha ?? 1);
    ctx.font = o.font || `400 ${size}px Anton`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 40; }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(txt, 0, 0);
    ctx.restore();
  }
  const italic = (txt, x, y, size, k, color = RED, al = 1) => title(txt, x, y, size, k, { font: `italic 900 ${size}px Playfair`, color, glow: color, alpha: al });
  function mono(txt, x, y, size, t0, t, cps = 26, color = AMB, al = 1, cursor = true) {
    if (t < t0 || al <= 0) return;
    const n = Math.min(txt.length, Math.floor((t - t0) * cps));
    ctx.save(); ctx.globalAlpha = al; ctx.font = `700 ${size}px SpaceMono`; ctx.textBaseline = 'middle';
    const full = ctx.measureText(txt).width, s = txt.slice(0, n);
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.fillText(s, x - full / 2, y);
    if (cursor && (Math.floor(t * 2.5) % 2 === 0 || n < txt.length)) ctx.fillRect(x - full / 2 + ctx.measureText(s).width + 4, y - size * .45, size * .5, size * .9);
    ctx.restore();
  }
  const groups = []; { let g = []; WORDS.forEach((w, i) => { g.push(i); if (/[.,:?]$/.test(w[0]) || g.length === 4) { groups.push(g); g = []; } }); if (g.length) groups.push(g); }
  function subtitles(t, a = 1) {
    const g = groups.find(g => t >= ws(g[0]) - .05 && t < (WORDS[g[g.length - 1] + 1] ? ws(g[g.length - 1] + 1) - .05 : END - 1.2));
    if (!g || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 54px Montserrat'; ctx.textBaseline = 'middle';
    const txt = g.map(i => WORDS[i][0].toUpperCase());
    const sp = 18, wd = txt.map(s => ctx.measureText(s).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (txt.length - 1);
    const sc = Math.min(1, 960 / tot), y = 1720;
    ctx.save(); ctx.globalAlpha = a * .6; ctx.fillStyle = '#000'; rr(W / 2 - tot * sc / 2 - 34, y - 50, tot * sc + 68, 100, 50); ctx.fill(); ctx.restore();
    ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.translate(-W / 2, -y);
    let x = W / 2 - tot / 2;
    g.forEach((wi, j) => {
      const on = t >= ws(wi) - .03;
      ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(txt[j], x, y);
      ctx.fillStyle = on ? (t < we(wi) + .05 ? AMB : '#fff') : 'rgba(255,255,255,.35)'; ctx.fillText(txt[j], x, y);
      x += wd[j] + sp;
    });
    ctx.restore();
  }
  function bg(t, alarm = 0) {
    const g = ctx.createRadialGradient(W / 2, H * .42, 80, W / 2, H * .42, 1300);
    g.addColorStop(0, `rgb(${22 + alarm * 40},${28 - alarm * 6},${46 - alarm * 14})`); g.addColorStop(1, BG);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = .05; ctx.fillStyle = '#fff';
    for (let y = (t * 40) % 8; y < H; y += 8) ctx.fillRect(0, y, W, 2); // feine Nachrichten-Scanlines
    ctx.restore();
    // Nachrichtenleiste oben
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(0, 90, W, 56);
    ctx.font = '700 28px SpaceMono'; ctx.fillStyle = '#9aa6b8'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const tick = 'SACHSEN-ANHALT · LANDTAG · 8. DEZEMBER 2026 · MINISTERPRÄSIDENTENWAHL · ';
    const tw = ctx.measureText(tick).width, off = (t * 90) % tw;
    for (let x = -off; x < W; x += tw) ctx.fillText(tick, x, 118);
    ctx.fillStyle = RED; ctx.fillRect(0, 90, 150, 56); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('AKTUELL', 75, 118);
    ctx.restore();
  }
  const flash = (t, t0, a = .5, col = '#fff') => { const k = (t - t0) / .3; if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = a * (1 - k); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
  const shake = (t, t0, amp = 14) => { const k = (t - t0) / .35; return k > 0 && k < 1 ? [Math.sin(t * 90) * amp * (1 - k), Math.cos(t * 77) * amp * (1 - k)] : [0, 0]; };

  // ---------- Landtag: Halbrund mit 83 Sitzen ----------
  const PARTIES = [['Linke', 8, '#be3075'], ['SPD', 8, '#e3000f'], ['Grüne', 8, '#46962b'], ['BSW', 5, '#792351'], ['CDU', 15, '#5b6270'], ['AfD', 39, BLUE]];
  const SEATS = (() => {
    const rows = 6, r0 = 200, dr = 62, tot = 83; let pts = [];
    const lens = []; for (let r = 0; r < rows; r++) lens.push(r0 + r * dr);
    const sum = lens.reduce((a, b) => a + b, 0); let left = tot;
    lens.forEach((R, r) => { const n = r === rows - 1 ? left : Math.round(tot * R / sum); left -= n; for (let i = 0; i < n; i++) { const a = Math.PI * (1 - (i + .5) / n); pts.push({ R, a }); } });
    pts.sort((p, q) => q.a - p.a); // links nach rechts
    let k = 0; PARTIES.forEach(([name, n, col]) => { for (let i = 0; i < n; i++) { pts[k].party = name; pts[k].col = col; pts[k].i = k; k++; } });
    return pts;
  })();
  function parliament(cx, cy, s, t, o = {}) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    SEATS.forEach((p, n) => {
      const x = Math.cos(p.a) * p.R, y = -Math.sin(p.a) * p.R;
      const appear = o.appear ? clamp((o.appear - n * .012) / .3) : 1;
      if (appear <= 0) return;
      let col = p.col, hl = 0;
      if (o.mode === 'afd') col = p.party === 'AfD' ? BLUE : GREY;
      if (o.extra && o.extra.includes(n)) { col = AMB; hl = o.extraK; }
      ctx.beginPath(); ctx.arc(x, y, 22 * E.back(appear) * (1 + .25 * hl), 0, 7);
      ctx.fillStyle = col; if (hl > 0) { ctx.shadowColor = AMB; ctx.shadowBlur = 30 * hl; }
      ctx.fill(); ctx.shadowBlur = 0;
      if (hl > .5) { ctx.fillStyle = '#000'; ctx.font = '700 26px SpaceMono'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', x, y + 1); }
    });
    ctx.restore();
  }

  // ================= Szenen =================
  // A: Beat 1–2 – Datum, „noch nie“
  function sceneA(t) {
    bg(t);
    // Kalenderblatt
    const ck = pop(t, .1, .45);
    ctx.save(); ctx.translate(W / 2, 800); ctx.scale(ck, ck);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; rr(-250, -280, 500, 560, 40); ctx.fillStyle = '#f2f4f8'; ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); rr(-250, -280, 500, 560, 40); ctx.clip(); ctx.fillStyle = RED; ctx.fillRect(-250, -280, 500, 150); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = '400 84px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DEZEMBER', 0, -205);
    const n = Math.round(kf(t, [[.2, 1], [ws(1) + .3, 8, 'out']]));
    ctx.fillStyle = '#111'; ctx.font = '400 300px Anton'; ctx.fillText(String(n), 0, 60);
    ctx.font = '700 44px SpaceMono'; ctx.fillStyle = '#555'; ctx.fillText('2026', 0, 225);
    ctx.restore();
    title('ZUM ERSTEN MAL', W / 2, 330, 110, kf(t, [[ws(10) - .1, 0], [ws(10) + .3, 1, 'lin']]), { alpha: kf(t, [[T[1] - .2, 1], [T[1], 0]]) });
    // Beat 2: Schlagzeile
    const hk = kf(t, [[T[1] - .1, 0], [T[1] + .3, 1, 'out']]);
    if (hk > 0) {
      ctx.save(); ctx.globalAlpha = hk; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 1150, W, 330); ctx.restore();
      title('SACHSEN-ANHALT', W / 2, 1230, 120, kf(t, [[ws(14) - .1, 0], [ws(14) + .3, 1, 'lin']]));
      title('REGIERT JETZT DIE AFD.', W / 2, 1390, 104, kf(t, [[ws(15), 0], [ws(15) + .3, 1, 'lin']]), { color: BLUE, glow: BLUE });
    }
    flash(t, ws(18), .35);
  }

  // B: Beat 3–4 – Landtag, zwei Wahlgänge, 39 Sitze vs. 44 Stimmen
  function sceneB(t) {
    bg(t);
    const ap = kf(t, [[T[2], 0], [T[2] + 1.6, 1.6, 'lin']]);
    const mode = t > ws(33) ? 'afd' : null;
        parliament(W / 2, 1100, 1.0, t, { appear: ap, mode });
    // fünf Stimmen von außerhalb der AfD – Herkunft unbekannt (geheime Wahl), daher frei schwebend, keiner Fraktion zugeordnet
    for (let i = 0; i < 5; i++) {
      const k = kf(t, [[ws(40) + i * .08, 0], [ws(40) + .35 + i * .08, 1, 'back']]);
      if (k <= 0) continue;
      const x = W / 2 + (i - 2) * 64, y = 1040 - Math.sin(t * 3 + i) * 6;
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fillStyle = AMB; ctx.shadowColor = AMB; ctx.shadowBlur = 30; ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#000'; ctx.font = '700 30px SpaceMono'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 2); ctx.restore();
    }
    // Mehrheitslinie (42)
    const ml = kf(t, [[ws(26), 0], [ws(26) + .4, 1]]);
    if (ml > 0) {
      ctx.save(); ctx.globalAlpha = ml; ctx.setLineDash([16, 12]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(W / 2, 1100 + 30); ctx.lineTo(W / 2, 1100 - 560); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '700 32px SpaceMono'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('MEHRHEIT: 42', W / 2, 1100 - 590); ctx.restore();
    }
    // Wahlgänge
    const b1 = pop(t, ws(22)), b2 = pop(t, ws(30) + .1);
    const box = (x, label, val, ok, k) => {
      if (k <= 0) return;
      ctx.save(); ctx.translate(x, 1320); ctx.scale(k, k);
      rr(-200, -40, 400, 230, 26); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = ok ? BLUE : '#666'; ctx.stroke();
      ctx.font = '700 30px SpaceMono'; ctx.fillStyle = '#9aa6b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 5);
      ctx.font = '400 110px Anton'; ctx.fillStyle = ok ? BLUE : '#8a8f99'; ctx.fillText(val, -30, 110);
      ctx.font = '400 80px Anton'; ctx.fillStyle = ok ? '#2bd66b' : RED; ctx.fillText(ok ? '✓' : '✗', 110, 110);
      ctx.restore();
    };
    const bo = kf(t, [[ws(33) - .2, 1], [ws(33) + .2, 0]]);
    ctx.save(); ctx.globalAlpha = bo;
    box(290, '1. WAHLGANG', '< 42', false, b1);
    box(790, '2. WAHLGANG', String(Math.round(kf(t, [[ws(30) + .1, 41], [ws(31) + .4, 44, 'out']]))), true, b2);
    ctx.restore();
    // 39 vs. 44
    const cmp = kf(t, [[ws(38) - .1, 0], [ws(38) + .3, 1, 'back']]);
    if (cmp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(cmp * 2);
      ctx.font = '400 150px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = BLUE; ctx.fillText('39', 300, 1330); ctx.fillStyle = '#fff'; ctx.font = '400 90px Anton'; ctx.fillText('≠', W / 2, 1330);
      ctx.font = '400 150px Anton'; ctx.fillStyle = AMB; ctx.fillText('44', 780, 1330);
      ctx.font = '700 30px SpaceMono'; ctx.fillStyle = '#9aa6b8'; ctx.fillText('SITZE', 300, 1430); ctx.fillText('STIMMEN', 780, 1430);
      ctx.restore();
    }
    const gk = pop(t, ws(48));
    if (gk > 0) { ctx.save(); ctx.translate(W / 2, 1560); ctx.scale(gk, gk); ctx.rotate(-.05); rr(-250, -48, 500, 96, 14); ctx.lineWidth = 6; ctx.strokeStyle = AMB; ctx.stroke(); ctx.font = '400 64px Anton'; ctx.fillStyle = AMB; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GEHEIME WAHL', 0, 4); ctx.restore(); }
    title('ULRICH SIEGMUND (AFD)', W / 2, 260, 84, kf(t, [[ws(19), 0], [ws(19) + .3, 1, 'lin']]), { alpha: kf(t, [[ws(28) - .1, 1], [ws(28), 0]]) });
    italic('Ministerpräsident.', W / 2, 380, 100, kf(t, [[ws(26) - .1, 0], [ws(26) + .3, 1, 'lin']]), BLUE, kf(t, [[ws(28) - .1, 1], [ws(28), 0]]));
    title('GANZ REGULÄR GEWÄHLT', W / 2, 300, 92, kf(t, [[ws(28), 0], [ws(28) + .3, 1, 'lin']]), { alpha: kf(t, [[ws(40) - .1, 1], [ws(40), 0]]) });
    title('5 STIMMEN VON AUSSEN', W / 2, 260, 92, kf(t, [[ws(40), 0], [ws(40) + .3, 1, 'lin']]), { color: AMB, glow: AMB });
    italic('Von wem?', W / 2, 385, 110, kf(t, [[ws(45) - .1, 0], [ws(45) + .3, 1, 'lin']]), '#fff');
  }

  // C: Beat 5 – Stempel „gesichert rechtsextremistisch“
  function sceneC(t) {
    bg(t, .3);
    // Akte
    const dk = kf(t, [[T[4] - .1, 0], [T[4] + .5, 1, 'out']]);
    ctx.save(); ctx.globalAlpha = dk; ctx.translate(W / 2, 1000 + (1 - dk) * 200); ctx.rotate(.03);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 50; rr(-380, -500, 760, 1000, 16); ctx.fillStyle = '#e9e3d4'; ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#2b2b2b'; ctx.font = '700 34px SpaceMono'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('VERFASSUNGSSCHUTZ', -320, -440); ctx.fillText('SACHSEN-ANHALT', -320, -395);
    ctx.font = '700 28px SpaceMono'; ctx.fillStyle = '#555'; ctx.fillText('Beobachtungsobjekt:', -320, -300);
    ctx.font = '400 64px Anton'; ctx.fillStyle = '#111'; ctx.fillText('AfD-Landesverband', -320, -255); ctx.fillText('Sachsen-Anhalt', -320, -180);
    ctx.fillStyle = '#bfb8a6'; for (let i = 0; i < 9; i++) { const lw = 600 - (i % 3) * 120; ctx.fillRect(-320, -60 + i * 52, lw * clamp((t - T[4] - .3 - i * .06) / .3), 18); }
    ctx.restore();
    // Stempel
    const sk = kf(t, [[ws(59) - .05, 0], [ws(59) + .18, 1, 'in']]);
    if (sk > 0) {
      const [sx, sy] = shake(t, ws(59) + .18, 16);
      ctx.save(); ctx.translate(W / 2 + sx, 1080 + sy); ctx.rotate(-.12); const s = lerp(2.4, 1, sk); ctx.scale(s, s); ctx.globalAlpha = clamp(sk * 1.5) * .92;
      ctx.lineWidth = 12; ctx.strokeStyle = RED; rr(-400, -130, 800, 260, 18); ctx.stroke();
      ctx.lineWidth = 4; rr(-380, -110, 760, 220, 12); ctx.stroke();
      ctx.fillStyle = RED; ctx.font = '400 92px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('GESICHERT', 0, -45); ctx.font = '400 74px Anton'; ctx.fillText('RECHTSEXTREMISTISCH', 0, 55);
      ctx.restore();
    }
    title('DER VERFASSUNGSSCHUTZ', W / 2, 300, 92, kf(t, [[ws(51) - .1, 0], [ws(51) + .3, 1, 'lin']]));
    italic('des Landes sagt:', W / 2, 410, 90, kf(t, [[ws(52) - .1, 0], [ws(52) + .3, 1, 'lin']]), '#fff');
    flash(t, ws(59) + .18, .35, RED);
  }

  // D: Beat 6 – „Warum das gefährlich ist?“
  function sceneD(t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    title('WARUM IST DAS', W / 2, 820, 130, kf(t, [[ws(62) - .1, 0], [ws(62) + .3, 1, 'lin']]));
    italic('gefährlich?', W / 2, 1010, 190, kf(t, [[ws(64) - .1, 0], [ws(64) + .3, 1, 'lin']]), RED);
  }

  // E: Beat 7–8 – Was eine Landesregierung führt; Bundesrat
  function icon(kind, x, y, s, k, col) {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * k, s * k);
    ctx.beginPath(); ctx.arc(0, 0, 110, 0, 7); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 25; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineJoin = 'round';
    if (kind === 'polizei') { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 26 : 60; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
    if (kind === 'schule') { ctx.beginPath(); ctx.moveTo(-60, -10); ctx.lineTo(0, -55); ctx.lineTo(60, -10); ctx.closePath(); ctx.fill(); ctx.fillRect(-50, -10, 100, 65); ctx.fillStyle = '#0c1020'; ctx.fillRect(-14, 20, 28, 35); }
    if (kind === 'auge') { ctx.beginPath(); ctx.moveTo(-65, 0); ctx.quadraticCurveTo(0, -60, 65, 0); ctx.quadraticCurveTo(0, 60, -65, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function sceneE(t) {
    bg(t, .2);
    const cx = W / 2, cy = 640;
    const gk = pop(t, T[6] + .1, .4);
    const items = [['polizei', 'POLIZEI', ws(70)], ['schule', 'SCHULEN', ws(72)], ['auge', 'VERFASSUNGS-\nSCHUTZ', ws(76)]];
    const ea = kf(t, [[T[7] - .3, 1], [T[7], 0]]);
    if (ea > 0) {
      ctx.save(); ctx.globalAlpha = ea;
      // Knoten Landesregierung
      if (gk > 0) { ctx.save(); ctx.translate(cx, cy); ctx.scale(gk, gk); rr(-300, -70, 600, 140, 70); ctx.fillStyle = BLUE; ctx.shadowColor = BLUE; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#04121e'; ctx.font = '400 66px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('LANDESREGIERUNG', 0, 4); ctx.restore(); }
      items.forEach(([kind, label, t0], i) => {
        const x = 200 + i * 340, y = 1090, k = pop(t, t0, .4);
        if (k <= 0) return;
        const lk = kf(t, [[t0, 0], [t0 + .35, 1, 'out']]);
        ctx.save(); ctx.strokeStyle = 'rgba(63,169,245,.8)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy + 70); ctx.lineTo(lerp(cx, x, lk), lerp(cy + 70, y - 115, lk)); ctx.stroke(); ctx.restore();
        icon(kind, x, y, 1, k, i === 2 ? AMB : '#e9edf2');
        ctx.save(); ctx.globalAlpha = ea * clamp(k); ctx.font = '400 50px Anton'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        label.split('\n').forEach((l, j) => ctx.fillText(l, x, y + 180 + j * 56)); ctx.restore();
      });
      // Pfeil zurück: „beobachtet“
      const bk = kf(t, [[ws(80), 0], [ws(83) + .2, 1, 'io']]);
      if (bk > 0) {
        ctx.save(); ctx.strokeStyle = AMB; ctx.lineWidth = 8; ctx.setLineDash([22, 14]); ctx.lineDashOffset = -t * 60;
        ctx.beginPath(); const x0 = 880, y0 = 975, x1 = cx + 300, y1 = cy;
        const N = 40; for (let i = 0; i <= N * bk; i++) { const u = i / N; const x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * 1040 + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * 800 + u * u * y1; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = AMB; ctx.font = '700 32px SpaceMono'; ctx.textAlign = 'right'; ctx.fillText('BEOBACHTET', 1040, 780);
        ctx.restore();
      }
      ctx.restore();
    }
    title('EINE LANDESREGIERUNG', W / 2, 270, 96, kf(t, [[ws(67) - .1, 0], [ws(67) + .3, 1, 'lin']]), { alpha: ea });
    italic('führt …', W / 2, 390, 100, kf(t, [[ws(68) - .1, 0], [ws(68) + .3, 1, 'lin']]), '#fff', ea);
    // Beat 8: Bundesrat 69 Stimmen, 4 hervorgehoben
    const ba = kf(t, [[T[7] - .1, 0], [T[7] + .4, 1]]);
    if (ba > 0) {
      ctx.save(); ctx.globalAlpha = ba;
      const cols = 10, sz = 66, x0 = W / 2 - cols * sz / 2 + sz / 2, y0 = 650;
      for (let i = 0; i < 69; i++) {
        const x = x0 + (i % cols) * sz, y = y0 + Math.floor(i / cols) * sz;
        const k = clamp((t - T[7] - i * .008) / .25), mine = i >= 30 && i < 34;
        const hl = mine ? kf(t, [[ws(86), 0], [ws(86) + .3, 1, 'back']]) : 0;
        ctx.save(); ctx.translate(x, y); ctx.scale(E.out(k) * (1 + .2 * hl), E.out(k) * (1 + .2 * hl));
        rr(-24, -24, 48, 48, 10); ctx.fillStyle = hl > .3 ? BLUE : '#4a5163'; if (hl > .3) { ctx.shadowColor = BLUE; ctx.shadowBlur = 30; } ctx.fill(); ctx.restore();
      }
      ctx.font = '700 36px SpaceMono'; ctx.fillStyle = '#9aa6b8'; ctx.textAlign = 'center'; ctx.fillText('BUNDESRAT · 69 STIMMEN', W / 2, 1180);
      ctx.restore();
      title('4 STIMMEN', W / 2, 300, 140, kf(t, [[ws(86) - .1, 0], [ws(86) + .3, 1, 'lin']]), { color: BLUE, glow: BLUE });
      italic('im Bundesrat.', W / 2, 440, 100, kf(t, [[ws(88) - .1, 0], [ws(88) + .3, 1, 'lin']]), '#fff');
    }
  }

  // F: Beat 9–10 – Antrag zur Kündigung der Rundfunkstaatsverträge, Reaktion ZDF
  function sceneF(t) {
    bg(t, .25);
    // Fernseher
    const tk = pop(t, T[8], .45), cut = kf(t, [[ws(99), 0], [ws(99) + .5, 1, 'in']]);
    if (tk > 0) {
      ctx.save(); ctx.translate(W / 2, 760); ctx.scale(tk, tk);
      rr(-330, -230, 660, 430, 30); ctx.fillStyle = '#1a1f2c'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#59627a'; ctx.stroke();
      ctx.save(); rr(-300, -200, 600, 370, 18); ctx.clip();
      // Testbild, das zu Rauschen wird
      const bars = ['#fff', '#ff0', '#0ff', '#0f0', '#f0f', '#f00', '#00f'];
      bars.forEach((c, i) => { ctx.fillStyle = c; ctx.globalAlpha = 1 - cut; ctx.fillRect(-300 + i * 600 / 7, -200, 600 / 7 + 1, 370); });
      ctx.globalAlpha = cut; for (let i = 0; i < 900; i++) { const v = Math.abs(Math.sin(i * 12.9898 + Math.floor(t * 24) * 78.233)) * 255 | 0; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(-300 + (i * 37) % 600, -200 + ((i * 53) % 370), 20, 12); }
      ctx.restore();
      ctx.fillStyle = '#59627a'; ctx.fillRect(-120, 200, 240, 22); ctx.fillRect(-20, 200, 40, 50);
      ctx.restore();
    }
    // Antrag-Dokument
    const dk = pop(t, ws(95), .4);
    if (dk > 0) {
      ctx.save(); ctx.translate(W / 2, 1290); ctx.rotate(-.03); ctx.scale(dk, dk);
      rr(-400, -170, 800, 340, 14); ctx.fillStyle = '#e9e3d4'; ctx.fill();
      ctx.fillStyle = '#555'; ctx.font = '700 28px SpaceMono'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('ANTRAG DER AFD-FRAKTION', -350, -135);
      ctx.fillStyle = '#111'; ctx.font = '400 56px Anton'; ctx.fillText('Kündigung der', -350, -85); ctx.fillText('Rundfunkstaatsverträge', -350, -20);
      ctx.fillStyle = RED; ctx.font = '700 30px SpaceMono'; ctx.fillText('ZUM 31.12.2029', -350, 75);
      ctx.restore();
    }
    // Zitat ZDF
    const qk = kf(t, [[ws(101) - .1, 0], [ws(101) + .4, 1, 'out']]);
    if (qk > 0) {
      ctx.save(); ctx.globalAlpha = qk; ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(0, 1060, W, 470); ctx.restore();
      title('ZDF:', W / 2, 1170, 90, qk, { color: '#9aa6b8' });
      italic('„größte Sorge“', W / 2, 1320, 130, kf(t, [[ws(104) - .1, 0], [ws(104) + .3, 1, 'lin']]), AMB);
      mono('MAINZER ERKLÄRUNG VON ZDF-GREMIEN', W / 2, 1450, 30, ws(105), t, 40, '#9aa6b8', qk, false);
    }
    title('DIE AFD-FRAKTION', W / 2, 270, 100, kf(t, [[ws(92) - .1, 0], [ws(92) + .3, 1, 'lin']]), { alpha: kf(t, [[T[9] - .15, 1], [T[9], 0]]) });
    italic('will kündigen.', W / 2, 390, 110, kf(t, [[ws(99) - .1, 0], [ws(99) + .3, 1, 'lin']]), RED, kf(t, [[T[9] - .15, 1], [T[9], 0]]));
  }

  // G: Beat 11–13 – Dominosteine „Stück für Stück“, Pointe
  function sceneG(t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const labels = ['POLIZEI', 'SCHULEN', 'RUNDFUNK', 'VERFASSUNGS­SCHUTZ', 'BUNDESRAT'];
    const da = kf(t, [[T[11] - .1, 0], [T[11] + .4, 1]]);
    const fallT = [ws(115), ws(116) + .1, ws(117), ws(119), ws(121)];
    const fade = kf(t, [[T[12] + .2, 1], [T[12] + .8, .25]]);
    if (da > 0) {
      ctx.save(); ctx.globalAlpha = da * fade;
      labels.forEach((l, i) => {
        const x = 170 + i * 185, y = 1300, f = kf(t, [[fallT[i], 0], [fallT[i] + .4, 1, 'in']]);
        ctx.save(); ctx.translate(x + 60, y); ctx.rotate(f * 1.15);
        rr(-60 - 60, -330, 120, 330, 14); ctx.fillStyle = f > .05 ? '#e9edf2' : '#cfd5de'; ctx.fill();
        ctx.save(); ctx.translate(-60, -165); ctx.rotate(-Math.PI / 2); ctx.fillStyle = '#0b0d12'; ctx.font = '400 44px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l.replace('­', ''), 0, 0); ctx.restore();
        ctx.restore();
      });
      ctx.restore();
    }
    title('DEMOKRATIE GEHT SELTEN', W / 2, 520, 86, kf(t, [[ws(106) - .1, 0], [ws(106) + .3, 1, 'lin']]), { alpha: kf(t, [[T[11] - .15, 1], [T[11], 0]]) });
    italic('an einem Tag verloren.', W / 2, 650, 84, kf(t, [[ws(111) - .1, 0], [ws(111) + .3, 1, 'lin']]), '#fff', kf(t, [[T[11] - .15, 1], [T[11], 0]]));
    title('SONDERN', W / 2, 520, 110, kf(t, [[T[11], 0], [T[11] + .3, 1, 'lin']]), { alpha: kf(t, [[T[12] - .15, 1], [T[12], 0]]) });
    italic('Stück für Stück.', W / 2, 660, 130, kf(t, [[ws(115) - .1, 0], [ws(115) + .3, 1, 'lin']]), RED, kf(t, [[T[12] - .15, 1], [T[12], 0]]));
    // Pointe
    title('DESHALB:', W / 2, 560, 110, kf(t, [[ws(124) - .1, 0], [ws(124) + .3, 1, 'lin']]));
    const [sx, sy] = shake(t, ws(130), 10);
    ctx.save(); ctx.translate(sx, sy);
    title('JETZT GENAU', W / 2, 740, 150, kf(t, [[ws(128) - .05, 0], [ws(128) + .3, 1, 'lin']]));
    italic('hinsehen.', W / 2, 930, 200, kf(t, [[ws(130) - .05, 0], [ws(130) + .3, 1, 'lin']]), AMB);
    ctx.restore();
    // Quellenzeile
    const qa = kf(t, [[ws(130) + .5, 0], [ws(130) + 1, 1]]);
    if (qa > 0) { ctx.save(); ctx.globalAlpha = qa * .85; ctx.font = '700 24px SpaceMono'; ctx.fillStyle = '#9aa6b8'; ctx.textAlign = 'center';
      ctx.fillText('Quellen: Landtag Sachsen-Anhalt, Landeswahlleiter, bpb,', W / 2, 1560); ctx.fillText('ZDF, LTO · Stand: 14.12.2026', W / 2, 1596); ctx.restore(); }
    flash(t, ws(130), .25);
  }

  const SCENES = [
    [sceneA, 0, T[2]], [sceneB, T[2], T[4]], [sceneC, T[4], T[5]], [sceneD, T[5], T[6]],
    [sceneE, T[6], T[8]], [sceneF, T[8], T[10]], [sceneG, T[10], END],
  ];

  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    for (const [fn, a, b] of SCENES) {
      const v = win(t, a, b);
      if (v <= 0) continue;
      ctx.save(); fn(t); ctx.restore();
      if (v < 1) { ctx.save(); ctx.globalAlpha = 1 - v; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      break;
    }
    subtitles(t, kf(t, [[END - 1.6, 1], [END - 1.0, 0]]));
    const fo = kf(t, [[END - .6, 0], [END, 1]]);
    if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
  }

  function getEvents() {
    const ev = [];
    const add = (t, s, g) => ev.push(g ? { t: +t.toFixed(3), s, g } : { t: +t.toFixed(3), s });
    add(.1, 'whoosh', .8); add(ws(1) + .3, 'impact', .5); add(ws(10), 'pop', .7);
    add(T[1] - .1, 'whoosh'); add(ws(18), 'impact', .7);
    add(T[2] - .2, 'whoosh'); add(T[2] + .2, 'riser_end', .4); add(ws(22), 'click', 1.3); add(ws(26), 'zap', .4);
    add(ws(30) + .1, 'click', 1.6); add(ws(31) + .4, 'pop', 1);
    add(ws(38), 'impact', .5); add(ws(40), 'zap', .7); add(ws(48), 'click', 1.5);
    add(T[4] - .2, 'whoosh'); add(ws(59) + .18, 'impact', 1.1);
    add(T[5] - .2, 'whoosh'); add(ws(64), 'riser_end', .6); add(ws(64), 'impact', .6);
    add(T[6] - .2, 'whoosh'); add(T[6] + .1, 'pop', .8); add(ws(70), 'pop', .7); add(ws(72), 'pop', .7); add(ws(76), 'pop', .9); add(ws(80), 'zap', .7);
    add(T[7] - .2, 'whoosh'); add(ws(86), 'pop', 1);
    add(T[8] - .2, 'whoosh'); add(ws(95), 'click', 1.4); add(ws(99), 'zap', .9);
    add(ws(101), 'whoosh', .7); add(ws(104), 'impact', .4);
    add(T[10] - .2, 'whoosh');
    [ws(115), ws(116) + .1, ws(117), ws(119), ws(121)].forEach(x => add(x + .35, 'click', 1.8));
    add(T[12] - .2, 'whoosh'); add(ws(130), 'riser_end', .8); add(ws(130), 'impact', .8);
    return ev.sort((a, b) => a.t - b.t);
  }

  window.render = render; window.getEvents = getEvents; window.DURATION = END; window.TIMES = T;
  window.ready = Promise.all(['400 40px Anton', 'italic 900 40px Playfair', '700 40px SpaceMono', '800 40px Montserrat'].map(f => document.fonts.load(f)));
})();
