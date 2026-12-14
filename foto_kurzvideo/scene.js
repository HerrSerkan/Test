// „Dein Handyfoto ist gar kein Foto“ – deterministische Canvas-Szene, alles über Keyframes.
// render(t) zeichnet Frame t (Sekunden). Zeiten hängen an den Wort-Zeitstempeln (window.WORDS).
(() => {
  const W = 1080, H = 1920;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const WORDS = window.WORDS;
  const ws = i => WORDS[i][1], we = i => WORDS[i][2];
  const END = we(WORDS.length - 1) + 1.4;
  // Beat-Grenzen als Wortindizes (13 Beats)
  const BI = [0, 12, 14, 22, 36, 57, 62, 74, 87, 96, 102, 108, 117];
  const T = BI.map(ws); T.push(END);

  // ---------- Farben & Helfer ----------
  const CY = '#22e3ff', RED = '#ff3b4e', GOLD = '#ffb547', BG = '#07090d';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: k => k, out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k,
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  };
  // Keyframes: kf(t, [[zeit, wert, easing], ...]) – easing gilt für das Segment, das an diesem Key endet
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
  let seed = 11; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---------- Das Motiv (Gegenlicht-Szene: heller Himmel, dunkle Schatten) ----------
  const PW = 540, PH = 720, HOR = 430;
  const mk = () => { const c = document.createElement('canvas'); c.width = PW; c.height = PH; return [c, c.getContext('2d')]; };
  const [sky, sx] = mk(), [gnd, gx] = mk();
  { // Himmel mit Sonne und Wolken
    let g = sx.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, '#3a3f8f'); g.addColorStop(.55, '#d9668a'); g.addColorStop(1, '#ffb15a');
    sx.fillStyle = g; sx.fillRect(0, 0, PW, HOR + 40);
    const sg = sx.createRadialGradient(330, 360, 10, 330, 360, 200); sg.addColorStop(0, 'rgba(255,245,200,1)'); sg.addColorStop(.25, 'rgba(255,200,110,.7)'); sg.addColorStop(1, 'rgba(255,150,80,0)');
    sx.fillStyle = sg; sx.fillRect(0, 0, PW, HOR + 40);
    sx.fillStyle = '#fff6dc'; sx.beginPath(); sx.arc(330, 362, 46, 0, 7); sx.fill();
    seed = 3;
    for (let i = 0; i < 9; i++) {
      const x = rnd() * PW, y = 60 + rnd() * 230, w = 90 + rnd() * 140;
      const cg = sx.createLinearGradient(0, y - 30, 0, y + 30); cg.addColorStop(0, 'rgba(255,210,190,.9)'); cg.addColorStop(1, 'rgba(120,70,130,.85)');
      sx.fillStyle = cg; for (let k = 0; k < 4; k++) { sx.beginPath(); sx.ellipse(x + (k - 1.5) * w * .28, y + Math.sin(k * 2) * 8, w * .3, 20 + rnd() * 12, 0, 0, 7); sx.fill(); }
    }
    // ferne Berge
    sx.fillStyle = '#8a4f86'; sx.beginPath(); sx.moveTo(0, HOR); for (let x = 0; x <= PW; x += 30) sx.lineTo(x, HOR - 40 - 30 * Math.sin(x * .013) - 18 * Math.sin(x * .041)); sx.lineTo(PW, HOR + 40); sx.lineTo(0, HOR + 40); sx.fill();
  }
  { // Vordergrund: Wiese, Haus, Baum, Weg, Person
    gx.fillStyle = '#2f6b3a'; gx.beginPath(); gx.moveTo(0, HOR + 10); for (let x = 0; x <= PW; x += 20) gx.lineTo(x, HOR + 8 + 14 * Math.sin(x * .02)); gx.lineTo(PW, PH); gx.lineTo(0, PH); gx.fill();
    const gg = gx.createLinearGradient(0, HOR, 0, PH); gg.addColorStop(0, 'rgba(90,150,80,.6)'); gg.addColorStop(1, 'rgba(20,50,30,.2)'); gx.fillStyle = gg; gx.fillRect(0, HOR, PW, PH - HOR);
    seed = 5; for (let i = 0; i < 260; i++) { gx.fillStyle = rnd() < .5 ? '#3f8a49' : '#245a2e'; const x = rnd() * PW, y = HOR + 20 + rnd() * (PH - HOR); gx.fillRect(x, y, 2, 6 + rnd() * 8); }
    gx.fillStyle = '#c9a36b'; gx.beginPath(); gx.moveTo(250, HOR + 30); gx.lineTo(290, HOR + 30); gx.lineTo(420, PH); gx.lineTo(160, PH); gx.fill();
    // Haus
    gx.fillStyle = '#d8d1c4'; gx.fillRect(70, HOR - 60, 150, 120); gx.fillStyle = '#9a3b33'; gx.beginPath(); gx.moveTo(55, HOR - 58); gx.lineTo(145, HOR - 130); gx.lineTo(235, HOR - 58); gx.fill();
    gx.fillStyle = '#6b4a2e'; gx.fillRect(130, HOR, 34, 60); gx.fillStyle = '#ffd36a'; gx.fillRect(86, HOR - 36, 30, 30); gx.fillRect(176, HOR - 36, 30, 30);
    gx.strokeStyle = '#7a6a55'; gx.lineWidth = 3; gx.strokeRect(86, HOR - 36, 30, 30); gx.strokeRect(176, HOR - 36, 30, 30);
    // Baum
    gx.fillStyle = '#4b3523'; gx.fillRect(430, HOR - 90, 22, 150);
    [[441, HOR - 150, 70], [405, HOR - 110, 50], [478, HOR - 108, 52], [441, HOR - 200, 50]].forEach(([x, y, r]) => { gx.fillStyle = '#2d5e2c'; gx.beginPath(); gx.arc(x, y, r, 0, 7); gx.fill(); gx.fillStyle = '#3f7a3a'; gx.beginPath(); gx.arc(x - r * .25, y - r * .3, r * .55, 0, 7); gx.fill(); });
    // Person mit Rucksack
    gx.fillStyle = '#d24a3a'; gx.fillRect(316, HOR + 70, 34, 60); gx.fillStyle = '#e8b896'; gx.beginPath(); gx.arc(333, HOR + 56, 15, 0, 7); gx.fill();
    gx.fillStyle = '#2b3a66'; gx.fillRect(318, HOR + 128, 13, 50); gx.fillRect(336, HOR + 128, 13, 50); gx.fillStyle = '#f2c14e'; gx.fillRect(345, HOR + 78, 14, 38);
  }
  // Rausch-Texturen (je Einzelbild andere Körner)
  const noiseTex = [0, 1, 2, 3, 4, 5].map(n => {
    const [c, x] = mk(); seed = 100 + n * 17;
    for (let i = 0; i < 1400; i++) { const v = rnd(); x.fillStyle = v < .33 ? 'rgba(255,60,90,.85)' : v < .66 ? 'rgba(60,255,140,.8)' : 'rgba(90,140,255,.85)'; x.fillRect(rnd() * PW, rnd() * PH, 3, 3); }
    return c;
  });
  // Ein Foto zeichnen. blow: Himmel überbelichtet (0..1), crush: Schatten abgesoffen (0..1), noise: Index/Stärke
  function photo(x, y, w, h, o = {}) {
    const blow = o.blow ?? .65, crush = o.crush ?? .65;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(x + (o.jx || 0), y + (o.jy || 0)); ctx.scale(w / PW, h / PH);
    if (o.rot) { ctx.translate(PW / 2, PH / 2); ctx.rotate(o.rot); ctx.translate(-PW / 2, -PH / 2); }
    if (o.zoom) { const z = o.zoom; ctx.translate(o.zx * (1 - z), o.zy * (1 - z)); ctx.scale(z, z); }
    ctx.drawImage(sky, 0, 0); ctx.drawImage(gnd, 0, 0);
    // Belichtung: Himmel kann ausbrennen, Vordergrund absaufen (sky-Maske: bis Horizont)
    const hz = HOR + 6;
    if (blow > 0) { const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, `rgba(255,250,240,${blow * .8})`); g.addColorStop(1, `rgba(255,252,245,${blow})`); ctx.fillStyle = g; ctx.fillRect(-60, -60, PW + 120, hz + 60); }
    if (crush > 0) { ctx.fillStyle = `rgba(4,6,10,${crush * .9})`; ctx.fillRect(-60, hz - 140 * (o.crushHouse ?? 1) * 0, PW + 120, PH - hz + 200); }
    if (o.dark) { ctx.fillStyle = `rgba(0,0,0,${o.dark})`; ctx.fillRect(-60, -60, PW + 120, PH + 120); }
    if (o.noise) { ctx.globalAlpha = o.noise; ctx.drawImage(noiseTex[(o.ni || 0) % 6], 0, 0); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  function card(x, y, w, h, o = {}) { // Foto mit Rahmen, zentriert um x,y
    const a = o.alpha ?? 1; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); if (o.r) ctx.rotate(o.r); if (o.s) ctx.scale(o.s, o.s);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
    rr(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 14); ctx.fillStyle = o.frame || '#e9edf2'; ctx.fill();
    ctx.shadowColor = 'transparent';
    photo(-w / 2, -h / 2, w, h, o);
    if (o.glow) { rr(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 14); ctx.lineWidth = 6; ctx.strokeStyle = o.glow; ctx.shadowColor = o.glow; ctx.shadowBlur = 30; ctx.stroke(); }
    if (o.label) { ctx.shadowBlur = 0; ctx.font = `700 ${o.ls || 34}px SpaceMono`; ctx.textAlign = 'center'; ctx.fillStyle = o.lc || '#fff'; ctx.fillText(o.label, 0, h / 2 + 62); }
    ctx.restore();
  }

  // ---------- Handy ----------
  function phone(cx, cy, s, a, inner) {
    if (a <= 0) return;
    const w = 600, h = 1180;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
    rr(-w / 2, -h / 2, w, h, 86); ctx.fillStyle = '#1a1d24'; ctx.fill(); ctx.shadowColor = 'transparent';
    ctx.lineWidth = 8; ctx.strokeStyle = '#3a404d'; ctx.stroke();
    rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 66); ctx.fillStyle = '#000'; ctx.fill();
    ctx.save(); rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 66); ctx.clip(); inner(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44); ctx.restore();
    rr(-70, -h / 2 + 40, 140, 38, 19); ctx.fillStyle = '#000'; ctx.fill();
    ctx.restore();
  }
  function shutterBtn(x, y, r, press, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.lineWidth = r * .12; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * (.8 - .12 * press), 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  }

  // ---------- Typografie ----------
  function title(txt, x, y, size, k, o = {}) {
    if (k <= 0) return;
    ctx.save();
    const s = lerp(1.35, 1, E.back(clamp(k))), a = clamp(k * 2);
    ctx.translate(x, y + (1 - E.out(clamp(k))) * 40); ctx.scale(s, s); ctx.globalAlpha = a * (o.alpha ?? 1);
    ctx.font = o.font || `400 ${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 40; }
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(txt, 0, 0);
    ctx.restore();
  }
  const italic = (txt, x, y, size, k, color = RED, al = 1) => title(txt, x, y, size, k, { font: `italic 900 ${size}px Playfair`, color, glow: color, alpha: al });
  function mono(txt, x, y, size, t0, t, cps = 26, color = CY, al = 1) {
    if (t < t0 || al <= 0) return;
    const n = Math.min(txt.length, Math.floor((t - t0) * cps));
    ctx.save(); ctx.globalAlpha = al; ctx.font = `700 ${size}px SpaceMono`; ctx.textBaseline = 'middle';
    const full = ctx.measureText(txt).width, s = txt.slice(0, n);
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.fillText(s, x - full / 2, y);
    if (Math.floor(t * 2.5) % 2 === 0 || n < txt.length) ctx.fillRect(x - full / 2 + ctx.measureText(s).width + 4, y - size * .45, size * .5, size * .9);
    ctx.restore();
  }
  // Wort-für-Wort-Untertitel
  const groups = []; { let g = []; WORDS.forEach((w, i) => { g.push(i); if (/[.,:]$/.test(w[0]) || g.length === 4) { groups.push(g); g = []; } }); if (g.length) groups.push(g); }
  function subtitles(t, a = 1) {
    const g = groups.find(g => t >= ws(g[0]) - .05 && t < (WORDS[g[g.length - 1] + 1] ? ws(g[g.length - 1] + 1) - .05 : END - 1));
    if (!g || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 54px Montserrat'; ctx.textBaseline = 'middle';
    const txt = g.map(i => WORDS[i][0].toUpperCase());
    const sp = 18, wd = txt.map(s => ctx.measureText(s).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (txt.length - 1);
    const sc = Math.min(1, 960 / tot), y = 1720;
    ctx.save(); ctx.globalAlpha = a * .55; ctx.fillStyle = '#000'; rr(W / 2 - tot * sc / 2 - 34, y - 50, tot * sc + 68, 100, 50); ctx.fill(); ctx.restore();
    ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.translate(-W / 2, -y);
    let x = W / 2 - tot / 2;
    g.forEach((wi, j) => {
      const on = t >= ws(wi) - .03;
      ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(txt[j], x, y);
      ctx.fillStyle = on ? (t < we(wi) + .05 ? GOLD : '#fff') : 'rgba(255,255,255,.35)'; ctx.fillText(txt[j], x, y);
      x += wd[j] + sp;
    });
    ctx.restore();
  }
  function bg(t, warm = 0) {
    const g = ctx.createRadialGradient(W / 2, H * .42, 80, W / 2, H * .42, 1250);
    g.addColorStop(0, `rgb(${26 + warm * 30},${22 + warm * 8},${34 - warm * 6})`); g.addColorStop(1, BG);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Sucher-Ecken als Rahmen-Motiv
    ctx.save(); ctx.globalAlpha = .18; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    [[60, 60, 1, 1], [W - 60, 60, -1, 1], [60, H - 60, 1, -1], [W - 60, H - 60, -1, -1]].forEach(([x, y, a, b]) => { ctx.beginPath(); ctx.moveTo(x, y + b * 70); ctx.lineTo(x, y); ctx.lineTo(x + a * 70, y); ctx.stroke(); });
    ctx.restore();
  }
  const flash = (t, t0, a = .8, d = .3) => { const k = (t - t0) / d; if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = a * (1 - k); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
  const shake = (t, t0, amp = 14) => { const k = (t - t0) / .35; return k > 0 && k < 1 ? [Math.sin(t * 90) * amp * (1 - k), Math.cos(t * 77) * amp * (1 - k)] : [0, 0]; };
  const sway = (t, a = 1) => [Math.sin(t * 1.7) * 6 * a + Math.sin(t * 4.3) * 3 * a, Math.cos(t * 1.3) * 5 * a];

  // Belichtungsreihe: je Einzelbild ein Satz Parameter
  const STACK = [
    { blow: .65, crush: .65, ni: 0 }, { blow: .7, crush: .6, ni: 1 }, { blow: .6, crush: .7, ni: 2 },
    { blow: .65, crush: .65, ni: 3 }, { blow: .05, crush: .92, ni: 4 }, { blow: .95, crush: 0, ni: 5 },
  ];

  // ================= Szenen =================
  // A: Beat 1–2 – Handy macht ein Foto … es sind viele
  function sceneA(t) {
    bg(t, .3);
    const snap = ws(6) + .05;
    const ph = kf(t, [[0, 1.08], [1.2, 1, 'out'], [T[1], 1], [T[1] + .5, .86]]);
    const pa = kf(t, [[T[1] + .2, 1], [T[1] + .8, 0]]);
    const py = kf(t, [[T[1], 980], [T[1] + .7, 1060]]);
    const [jx, jy] = sway(t, kf(t, [[snap, 1], [snap + .3, .2]]));
    phone(W / 2, py, ph, pa, (x, y, w, h) => {
      photo(x + jx - 10, y + jy - 10, w + 20, h + 20, { noise: .35, ni: Math.floor(t * 12) % 6 });
      // Sucher-UI
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + w * i / 3, y); ctx.lineTo(x + w * i / 3, y + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y + h * i / 3); ctx.lineTo(x + w, y + h * i / 3); ctx.stroke(); }
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, y + h - 230, w, 230);
      shutterBtn(x + w / 2, y + h - 115, 70, kf(t, [[snap - .15, 0], [snap, 1], [snap + .25, 0]]));
      ctx.fillStyle = GOLD; ctx.font = '800 28px Montserrat'; ctx.textAlign = 'center'; ctx.fillText('FOTO', x + w / 2, y + h - 205);
    });
    flash(t, snap, .9, .35);
    // Stapel fächert sich auf (Beat 2)
    const fan = kf(t, [[T[1] - .1, 0], [T[1] + .8, 1, 'out']]);
    if (fan > 0) for (let i = 0; i < STACK.length; i++) {
      const k = STACK.length - 1 - i, f = fan;
      card(W / 2 + (k - 2.5) * 110 * f, 1000 + (k - 2.5) * -60 * f, 420, 560, { ...STACK[k], noise: .5, r: (k - 2.5) * .07 * f, alpha: clamp(fan * 3) });
    }
    title('EIN FOTO =', W / 2, 220, 120, kf(t, [[ws(8) - .1, 0], [ws(8) + .3, 1, 'lin']]), { alpha: kf(t, [[T[1] - .2, 1], [T[1], 0]]) });
    italic('ein Bild?', W / 2, 360, 120, kf(t, [[ws(10) - .1, 0], [ws(10) + .3, 1, 'lin']]), '#fff', kf(t, [[T[1] - .2, 1], [T[1], 0]]));
    title('SONDERN', W / 2, 220, 120, kf(t, [[ws(12), 0], [ws(12) + .3, 1, 'lin']]));
    italic('viele.', W / 2, 370, 170, kf(t, [[ws(13) - .1, 0], [ws(13) + .3, 1, 'lin']]), GOLD);
  }

  // B: Beat 3–4 – Kamera läuft ständig, Ringspeicher
  function sceneB(t) {
    bg(t);
    const press = ws(21);
    // Filmstreifen läuft nach links
    const sa = kf(t, [[T[3] - .2, 1], [T[3] + .4, 0]]);
    if (sa > 0) {
      ctx.save(); ctx.globalAlpha = sa;
      const cw = 260, chh = 350, gap = 34, spd = 240, yC = 1000;
      const frozen = t > press ? press : t;
      const off = (frozen * spd) % (cw + gap);
      ctx.fillStyle = '#111'; ctx.fillRect(0, yC - chh / 2 - 50, W, chh + 100);
      ctx.fillStyle = '#2a2a2a'; for (let x = -40 - off * 0; x < W + 40; x += 46) { const xx = x - (frozen * spd) % 46; ctx.fillRect(xx, yC - chh / 2 - 38, 24, 18); ctx.fillRect(xx, yC + chh / 2 + 20, 24, 18); }
      for (let i = -1; i < 6; i++) {
        const x = W / 2 + 60 - i * (cw + gap) + off - (cw + gap) * 0;
        const idx = Math.floor(frozen * spd / (cw + gap)) - i;
        const past = x < W / 2 + 40;
        const hl = t > press && past ? kf(t, [[press + .1 + i * .06, 0], [press + .3 + i * .06, 1]]) : 0;
        card(x - cw / 2, yC, cw, chh, { blow: .65, crush: .65, ni: ((idx % 6) + 6) % 6, noise: .45, jx: Math.sin(idx * 1.7) * 6, glow: hl > .5 ? CY : null, alpha: past || t < press ? 1 : .35 });
      }
      // „Jetzt“-Marke
      ctx.fillStyle = RED; ctx.fillRect(W / 2 + 40, yC - chh / 2 - 90, 8, chh + 180);
      ctx.font = '700 34px SpaceMono'; ctx.textAlign = 'center'; ctx.fillText('JETZT', W / 2 + 44, yC - chh / 2 - 110);
      const pk = kf(t, [[press - .1, 0], [press + .2, 1, 'back']]);
      if (pk > 0) { ctx.save(); ctx.translate(W / 2 + 44, yC + chh / 2 + 150); ctx.scale(pk, pk); shutterBtn(0, 0, 70, kf(t, [[press, 1], [press + .3, 0]])); ctx.restore(); }
      const lb = kf(t, [[press + .3, 0], [press + .6, 1, 'back']]);
      if (lb > 0) { ctx.save(); ctx.globalAlpha = sa * lb; ctx.strokeStyle = CY; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(30, yC - chh / 2 - 70); ctx.lineTo(W / 2 + 10, yC - chh / 2 - 70); ctx.stroke(); ctx.fillStyle = CY; ctx.font = '700 36px SpaceMono'; ctx.textAlign = 'center'; ctx.fillText('SCHON AUFGENOMMEN', W / 2 - 220, yC - chh / 2 - 92); ctx.restore(); }
      ctx.restore();
    }
    // Ringspeicher
    const ra = kf(t, [[T[3], 0], [T[3] + .5, 1, 'out']]);
    if (ra > 0) {
      const cx = W / 2, cy = 1060, R = 330, N = 8, head = (t - T[3]) * 2.6;
      ctx.save(); ctx.globalAlpha = ra;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(34,227,255,.3)'; ctx.setLineDash([12, 14]); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < N; i++) {
        const ang = -Math.PI / 2 + i / N * Math.PI * 2;
        const age = ((head - i) % N + N) % N; // 0 = gerade geschrieben
        const fresh = clamp(1 - age / 1.2), x = cx + Math.cos(ang) * R, y = cy + Math.sin(ang) * R;
        card(x, y, 150, 200, { ni: (i + Math.floor(head / N)) % 6, noise: .4, s: ra * (1 + .15 * fresh), alpha: lerp(.45, 1, 1 - age / N), glow: fresh > .05 ? `rgba(34,227,255,${fresh})` : null });
      }
      // Schreibkopf
      const ha = -Math.PI / 2 + (head % N) / N * Math.PI * 2;
      ctx.strokeStyle = CY; ctx.lineWidth = 8; ctx.shadowColor = CY; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * (R - 120), cy + Math.sin(ha) * (R - 120)); ctx.stroke();
      ctx.shadowBlur = 0; ctx.fillStyle = CY; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, 7); ctx.fill();
      ctx.restore();
      mono('ÄLTESTES BILD WIRD ÜBERSCHRIEBEN', W / 2, 1500, 32, ws(30), t, 34, '#9aa6b8', ra);
    }
    title('DEIN HANDY FOTOGRAFIERT', W / 2, 220, 84, kf(t, [[ws(16) - .1, 0], [ws(16) + .3, 1, 'lin']]), { alpha: kf(t, [[T[3] - .2, 1], [T[3], 0]]) });
    italic('bevor du drückst.', W / 2, 350, 120, kf(t, [[ws(18) - .1, 0], [ws(18) + .3, 1, 'lin']]), CY, kf(t, [[T[3] - .2, 1], [T[3], 0]]));
    title('LÄUFT STÄNDIG MIT', W / 2, 220, 100, kf(t, [[ws(24), 0], [ws(24) + .3, 1, 'lin']]));
    italic('Zwischenspeicher.', W / 2, 350, 112, kf(t, [[ws(35) - .1, 0], [ws(35) + .3, 1, 'lin']]), CY);
  }

  // C: Beat 5 – Auslöser: Bilder aus dem Speicher + dunkel/hell dazu
  function sceneC(t) {
    bg(t, .2);
    const press = ws(40);
    const bk = kf(t, [[T[4], 0], [T[4] + .3, 1, 'back'], [ws(41), 1], [ws(41) + .4, 0]]);
    if (bk > 0) { ctx.save(); ctx.translate(W / 2, 1000); ctx.scale(bk * 2.2, bk * 2.2); shutterBtn(0, 0, 70, kf(t, [[press - .1, 0], [press + .05, 1], [press + .35, 0]])); ctx.restore(); }
    flash(t, press + .05, .5);
    // Bilder aus dem Speicher fliegen in eine Reihe
    for (let i = 0; i < 4; i++) {
      const k = kf(t, [[ws(41) + i * .1, 0], [ws(41) + .6 + i * .1, 1, 'out']]);
      if (k <= 0) continue;
      const tx = 165 + i * 250, ty = 760;
      card(lerp(W / 2, tx, k), lerp(1500, ty, k), 210, 280, { ...STACK[i], noise: .5, r: (1 - k) * (i - 1.5) * .4, alpha: clamp(k * 3), label: i === 3 ? '' : '' });
    }
    mono('AUS DEM SPEICHER', W / 2, 560, 38, ws(43), t, 30, CY);
    // Zusatzbilder: dunkel und hell
    const dk = kf(t, [[ws(53) - .15, 0], [ws(53) + .35, 1, 'back']]), hk = kf(t, [[ws(55) - .15, 0], [ws(55) + .35, 1, 'back']]);
    if (dk > 0) card(300, 1260, 360, 480, { ...STACK[4], noise: .25, s: dk, label: 'DUNKEL', lc: '#9aa6b8', ls: 40 });
    if (hk > 0) card(780, 1260, 360, 480, { ...STACK[5], noise: .25, s: hk, label: 'HELL', lc: GOLD, ls: 40 });
    mono('+ NEUE BILDER', W / 2, 960, 38, ws(48), t, 30, GOLD, kf(t, [[ws(48), 0], [ws(48) + .2, 1]]));
    title('AUSLÖSER', W / 2, 220, 120, kf(t, [[ws(40) - .1, 0], [ws(40) + .3, 1, 'lin']]));
    italic('und noch ein paar.', W / 2, 360, 100, kf(t, [[ws(49) - .1, 0], [ws(49) + .3, 1, 'lin']]), GOLD);
  }

  // D: Beat 6 – „Dann passiert der eigentliche Trick.“
  function sceneD(t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const [sx, sy] = shake(t, ws(61));
    ctx.save(); ctx.translate(sx, sy);
    mono('DANN PASSIERT DER', W / 2, 800, 56, ws(57), t, 28, '#fff');
    title('EIGENTLICHE', W / 2, 920, 130, kf(t, [[ws(60) - .1, 0], [ws(60) + .3, 1, 'lin']]));
    italic('Trick.', W / 2, 1110, 250, kf(t, [[ws(61) - .05, 0], [ws(61) + .3, 1, 'lin']]), GOLD);
    ctx.restore();
    flash(t, ws(61), .45);
  }

  // E: Beat 7–9 – ausrichten, Himmel/Schatten mischen, Rauschen raus
  function sceneE(t) {
    bg(t, .15);
    const X = 150, Y = 600, PWB = 780, PHB = 1040;
    const align = kf(t, [[ws(64), 0], [ws(68) + .4, 1, 'io']]);
    // Rahmen der Arbeitsfläche
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; ctx.strokeRect(X - 10, Y - 10, PWB + 20, PHB + 20); ctx.restore();
    // Beat 7: verwackelte Einzelbilder schieben sich übereinander
    const sa = kf(t, [[T[7] - .1, 1], [T[7] + .3, 0]]);
    if (sa > 0) for (let i = 0; i < 5; i++) {
      seed = 50 + i; const ox = (rnd() - .5) * 120, oy = (rnd() - .5) * 90, rot = (rnd() - .5) * .08;
      const k = 1 - align;
      ctx.save(); ctx.globalAlpha = sa * (i === 0 ? 1 : lerp(.35, .2, align));
      photo(X, Y, PWB, PHB, { ...STACK[i % 4], noise: .4, jx: ox * k, jy: oy * k, rot: rot * k });
      ctx.restore();
    }
    // Zittern-Kurve wird glatt
    const za = kf(t, [[ws(70), 0], [ws(70) + .3, 1], [T[7] - .2, 1], [T[7] + .1, 0]]);
    if (za > 0) {
      const flat = kf(t, [[ws(72), 0], [ws(73) + .4, 1]]);
      ctx.save(); ctx.globalAlpha = za; rr(X + 60, Y + PHB - 220, PWB - 120, 170, 24); ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fill();
      ctx.strokeStyle = flat > .9 ? CY : RED; ctx.lineWidth = 6; ctx.beginPath();
      for (let x = 0; x <= PWB - 200; x += 6) { const y = Y + PHB - 135 + (1 - flat) * (Math.sin(x * .07 + t * 9) * 28 + Math.sin(x * .19 + t * 5) * 14); x === 0 ? ctx.moveTo(X + 100 + x, y) : ctx.lineTo(X + 100 + x, y); }
      ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = '700 30px SpaceMono'; ctx.textAlign = 'left'; ctx.fillText(flat > .9 ? 'ZITTERN: 0' : 'ZITTERN', X + 100, Y + PHB - 186); ctx.restore();
    }
    // Ausrichtungs-Fadenkreuze
    const cx = kf(t, [[ws(66), 0], [ws(66) + .3, 1], [T[7] - .2, 1], [T[7], 0]]);
    if (cx > 0) { ctx.save(); ctx.globalAlpha = cx; ctx.strokeStyle = CY; ctx.lineWidth = 4; [[X + 240, Y + 300], [X + 700, Y + 520], [X + 520, Y + 800]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.moveTo(x - 55, y); ctx.lineTo(x + 55, y); ctx.moveTo(x, y - 55); ctx.lineTo(x, y + 55); ctx.stroke(); }); ctx.restore(); }
    // Beat 8: Himmel aus dunklem, Schatten aus hellem Bild
    const ma = kf(t, [[T[7] - .1, 0], [T[7] + .3, 1]]);
    if (ma > 0) {
      const skyK = kf(t, [[ws(80), 0], [ws(81) + .5, 1, 'io']]), shK = kf(t, [[ws(85), 0], [ws(86) + .5, 1, 'io']]);
      const hz = Y + PHB * (HOR + 6) / PH;
      ctx.save(); ctx.globalAlpha = ma;
      photo(X, Y, PWB, PHB, { blow: .65, crush: .65, noise: lerp(.35, .12, 0) });
      // Himmel: Wischblende von oben bis Horizont
      const sy = lerp(Y, hz, skyK);
      ctx.save(); ctx.beginPath(); ctx.rect(X, Y, PWB, sy - Y); ctx.clip(); photo(X, Y, PWB, PHB, { blow: 0, crush: .65, noise: .12 }); ctx.restore();
      // Schatten: Wischblende vom Horizont nach unten
      const gy = lerp(hz, Y + PHB, shK);
      ctx.save(); ctx.beginPath(); ctx.rect(X, hz, PWB, gy - hz); ctx.clip(); photo(X, Y, PWB, PHB, { blow: skyK > .99 ? 0 : .65, crush: 0, noise: .12 }); ctx.restore();
      // Scanlinien
      if (skyK > 0 && skyK < 1) { ctx.fillStyle = CY; ctx.shadowColor = CY; ctx.shadowBlur = 25; ctx.fillRect(X, sy - 3, PWB, 6); }
      if (shK > 0 && shK < 1) { ctx.fillStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = 25; ctx.fillRect(X, gy - 3, PWB, 6); }
      ctx.restore();
      // kleine Quellbilder
      const d = kf(t, [[ws(76) - .1, 0], [ws(76) + .3, 1, 'back'], [T[8] - .2, 1], [T[8], 0]]), h = kf(t, [[ws(84) - .1, 0], [ws(84) + .3, 1, 'back'], [T[8] - .2, 1], [T[8], 0]]);
      if (d > 0) card(290, 390, 160, 210, { ...STACK[4], s: d, label: 'DUNKEL → HIMMEL', ls: 24, lc: CY });
      if (h > 0) card(790, 390, 160, 210, { ...STACK[5], s: h, label: 'HELL → SCHATTEN', ls: 24, lc: GOLD });
    }
    // Beat 9: Rauschen – Lupe
    const na = kf(t, [[T[8] - .1, 0], [T[8] + .4, 1]]);
    if (na > 0) {
      const gone = kf(t, [[ws(94), 0], [ws(95) + .5, 1, 'io']]);
      const lx = W / 2, ly = 1060, R = 400;
      ctx.save(); ctx.globalAlpha = na;
      ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.clip();
      photo(lx - R, ly - R, 2 * R, 2 * R * PH / PW, { blow: 0, crush: 0, zoom: 2.6, zx: 333, zy: HOR + 90 });
      // Körner je Einzelbild in eigener Farbe, fliegen raus
      seed = 900;
      for (let f = 0; f < 3; f++) for (let i = 0; i < 70; i++) {
        const x = lx + (rnd() - .5) * 2 * R, y = ly + (rnd() - .5) * 2 * R, dx = (rnd() - .5) * 900, dy = -300 - rnd() * 700;
        const show = kf(t, [[T[8] + .2 + f * .25, 0], [T[8] + .4 + f * .25, 1]]) * (1 - gone);
        if (show <= 0) continue;
        ctx.globalAlpha = na * show; ctx.fillStyle = ['#ff3c5a', '#3cff8c', '#5a8cff'][f];
        ctx.fillRect(x + dx * gone, y + dy * gone, 12, 12);
      }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = na; ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.lineWidth = 14; ctx.strokeStyle = '#e9edf2'; ctx.stroke();
      ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx + R * .72, ly + R * .72); ctx.lineTo(lx + R * 1.0, ly + R * 1.0); ctx.stroke(); ctx.restore();
    }
    // Titel
    const o7 = kf(t, [[T[7] - .15, 1], [T[7], 0]]), o8 = kf(t, [[T[8] - .15, 1], [T[8], 0]]);
    title('ALLE BILDER', W / 2, 220, 110, kf(t, [[ws(65) - .1, 0], [ws(65) + .3, 1, 'lin']]), { alpha: o7 });
    italic('exakt übereinander.', W / 2, 360, 96, kf(t, [[ws(67) - .1, 0], [ws(67) + .3, 1, 'lin']]), CY, o7);
    title('HIMMEL', W / 2 - 230, 200, 96, kf(t, [[ws(81) - .1, 0], [ws(81) + .3, 1, 'lin']]), { alpha: o8, color: CY, glow: CY });
    title('+', W / 2, 200, 96, kf(t, [[ws(84), 0], [ws(84) + .3, 1, 'lin']]), { alpha: o8 });
    title('SCHATTEN', W / 2 + 220, 200, 96, kf(t, [[ws(86) - .1, 0], [ws(86) + .3, 1, 'lin']]), { alpha: o8, color: GOLD, glow: GOLD });
    title('RAUSCHEN', W / 2, 260, 130, kf(t, [[ws(87) - .1, 0], [ws(87) + .3, 1, 'lin']]));
    italic('fliegt raus.', W / 2, 410, 120, kf(t, [[ws(94) - .1, 0], [ws(94) + .3, 1, 'lin']]), CY);
    mono('NUR IN EINEM BILD = RAUSCHEN', W / 2, 520, 32, ws(89), t, 34, '#9aa6b8', kf(t, [[ws(94), 1], [ws(94) + .3, 0]]));
  }

  // F: Beat 10–11 – Wimpernschlag, ein scharfes Foto
  function sceneF(t) {
    bg(t, .3);
    // Auge (Beat 10)
    const ea = kf(t, [[T[9], 0], [T[9] + .3, 1], [T[10] - .1, 1], [T[10] + .2, 0]]);
    if (ea > 0) {
      const blink = kf(t, [[ws(101) + .1, 0], [ws(101) + .3, 1, 'in'], [ws(101) + .55, 0, 'out']]);
      ctx.save(); ctx.globalAlpha = ea; ctx.translate(W / 2, 1000);
      const ew = 360, eh = 190 * (1 - blink * .97);
      ctx.beginPath(); ctx.moveTo(-ew, 0); ctx.quadraticCurveTo(0, -eh * 1.6, ew, 0); ctx.quadraticCurveTo(0, eh * 1.6, -ew, 0); ctx.closePath();
      ctx.fillStyle = '#f2f4f8'; ctx.fill(); ctx.save(); ctx.clip();
      ctx.fillStyle = '#1f9fd0'; ctx.beginPath(); ctx.arc(0, 0, 130, 0, 7); ctx.fill();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-40, -42, 22, 0, 7); ctx.fill(); ctx.restore();
      ctx.lineWidth = 12; ctx.strokeStyle = '#f2f4f8'; ctx.stroke();
      // Wimpern
      for (let i = -4; i <= 4; i++) { const x = i * 70, y = -eh * .8 * (1 - (i * i) / 25); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x * 1.15, y - 60 * (1 - blink * .4)); ctx.stroke(); }
      ctx.restore();
      // Bilder fliegen ins Auge-Zentrum zusammen
      const col = kf(t, [[T[9] + .2, 0], [ws(101), 1, 'in']]);
      for (let i = 0; i < 6; i++) { const ang = i / 6 * 6.28 + t; const r = lerp(520, 0, col); card(W / 2 + Math.cos(ang) * r, 1000 + Math.sin(ang) * r, 150, 200, { ...STACK[i], s: lerp(1, .1, col), alpha: ea * (1 - col * .9) }); }
    }
    // Ergebnis im Handy (Beat 11)
    const pa = kf(t, [[T[10] - .1, 0], [T[10] + .4, 1, 'out']]);
    if (pa > 0) {
      phone(W / 2, 1040, lerp(.8, .92, E.out(pa)), pa, (x, y, w, h) => {
        photo(x, y + 40, w, h - 40, { blow: 0, crush: 0 });
        const ck = kf(t, [[ws(106), 0], [ws(106) + .3, 1, 'back']]);
        if (ck > 0) { ctx.save(); ctx.translate(x + w - 80, y + 130); ctx.scale(ck, ck); ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fillStyle = '#2bd66b'; ctx.fill(); ctx.lineWidth = 13; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-21, 2); ctx.lineTo(-6, 19); ctx.lineTo(23, -15); ctx.stroke(); ctx.restore(); }
      });
    }
    title('IN EINEM', W / 2, 220, 120, kf(t, [[ws(99), 0], [ws(99) + .3, 1, 'lin']]), { alpha: kf(t, [[T[10] - .15, 1], [T[10], 0]]) });
    italic('Wimpernschlag.', W / 2, 360, 130, kf(t, [[ws(101) - .1, 0], [ws(101) + .3, 1, 'lin']]), CY, kf(t, [[T[10] - .15, 1], [T[10], 0]]));
    title('EIN EINZIGES', W / 2, 220, 120, kf(t, [[ws(104), 0], [ws(104) + .3, 1, 'lin']]));
    italic('scharfes Foto.', W / 2, 360, 130, kf(t, [[ws(106) - .1, 0], [ws(106) + .3, 1, 'lin']]), '#fff');
  }

  // G: Beat 12 – das Foto zerfällt in seine Einzelbilder
  function sceneG(t) {
    bg(t, .2);
    const ex = kf(t, [[ws(111), 0], [ws(116) + .3, 1, 'io']]);
    const n = 6;
    for (let i = n - 1; i >= 0; i--) {
      const k = i / (n - 1);
      const x = W / 2 + (k - .5) * 520 * ex, y = 1040 + (k - .5) * -420 * ex;
      card(x, y, 560, 750, { ...(i === 0 ? { blow: 0, crush: 0 } : STACK[(i - 1) % 6]), noise: i === 0 ? 0 : .45 * ex, r: (k - .5) * .12 * ex, s: lerp(1, .62, ex), alpha: i === 0 ? 1 : clamp(ex * 4), glow: i === 0 && ex > .5 ? RED : null });
    }
    title('DIESES FOTO', W / 2, 220, 120, kf(t, [[ws(109), 0], [ws(109) + .3, 1, 'lin']]));
    italic('gab es nie.', W / 2, 370, 150, kf(t, [[ws(115) - .1, 0], [ws(115) + .3, 1, 'lin']]), RED);
  }

  // H: Beat 13 – Pointe
  function sceneH(t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const t0 = T[12];
    ctx.save(); ctx.globalAlpha = .28;
    for (let i = 0; i < 6; i++) card(W / 2 + (i - 2.5) * 150, 1350 + Math.sin(t * .8 + i) * 20, 220, 300, { ...STACK[i], r: (i - 2.5) * .08 });
    ctx.restore();
    mono('DEIN HANDY HAT ES', W / 2, 560, 52, t0, t, 30, '#fff');
    title('AUS VIELEN', W / 2, 720, 150, kf(t, [[ws(121) - .05, 0], [ws(121) + .3, 1, 'lin']]));
    const [sx, sy] = shake(t, ws(123), 10);
    ctx.save(); ctx.translate(sx, sy);
    italic('Momenten', W / 2, 900, 190, kf(t, [[ws(123) - .05, 0], [ws(123) + .3, 1, 'lin']]), GOLD);
    ctx.restore();
    title('GEBAUT.', W / 2, 1080, 150, kf(t, [[ws(124) - .05, 0], [ws(124) + .3, 1, 'lin']]), { color: CY, glow: CY });
    flash(t, ws(123), .3);
  }

  const SCENES = [
    [sceneA, 0, T[2]], [sceneB, T[2], T[4]], [sceneC, T[4], T[5]], [sceneD, T[5], T[6]],
    [sceneE, T[6], T[9]], [sceneF, T[9], T[11]], [sceneG, T[11], T[12]], [sceneH, T[12], END],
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
    subtitles(t, kf(t, [[END - 1.2, 1], [END - .6, 0]]));
    const fo = kf(t, [[END - .7, 0], [END, 1]]);
    if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
  }

  function getEvents() {
    const ev = [];
    const add = (t, s, g) => ev.push(g ? { t: +t.toFixed(3), s, g } : { t: +t.toFixed(3), s });
    add(ws(6) + .05, 'click', 2); add(ws(6) + .05, 'impact', .35);
    add(T[1] - .1, 'whoosh', 1.1); add(ws(13), 'pop', .8);
    add(T[2] - .2, 'whoosh'); add(ws(21), 'click', 2); add(ws(21) + .3, 'zap', .5);
    add(T[3], 'whoosh', .8); add(ws(35), 'pop', .8);
    add(T[4] - .2, 'whoosh'); add(ws(40) + .05, 'click', 2); add(ws(41), 'whoosh', .8); add(ws(53), 'pop', .9); add(ws(55), 'pop', .9);
    add(T[5] - .2, 'whoosh'); add(ws(61), 'riser_end'); add(ws(61), 'impact');
    add(T[6] - .2, 'whoosh'); add(ws(68), 'zap', .6); add(ws(72), 'click', 1);
    add(T[7], 'whoosh', .7); add(ws(81), 'zap', .7); add(ws(86), 'zap', .7);
    add(T[8], 'whoosh', .8); add(ws(94), 'whoosh', 1.1);
    add(T[9] - .2, 'whoosh'); add(ws(101) + .1, 'pop', .8);
    add(T[10] - .2, 'whoosh', .7); add(ws(106), 'pop', 1);
    add(T[11] - .2, 'whoosh'); add(ws(115), 'impact', .5);
    add(T[12] - .2, 'whoosh'); add(ws(123), 'riser_end', .8); add(ws(123), 'impact', .8);
    return ev.sort((a, b) => a.t - b.t);
  }

  window.render = render; window.getEvents = getEvents; window.DURATION = END; window.TIMES = T;
  window.ready = Promise.all(['400 40px Anton', 'italic 900 40px Playfair', '700 40px SpaceMono', '800 40px Montserrat'].map(f => document.fonts.load(f)));
})();
