// „Die unsichtbare Tastatur“ – deterministische Canvas-Szene, alles über Keyframes.
// render(t) zeichnet Frame t (Sekunden). Zeiten hängen an den Wort-Zeitstempeln (window.WORDS).
(() => {
  const W = 1080, H = 1920;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const WORDS = window.WORDS;
  const ws = i => WORDS[i][1], we = i => WORDS[i][2];
  const END = we(WORDS.length - 1) + 1.4;
  // Beat-Grenzen als Wortindizes (13 Beats)
  const BI = [0, 10, 18, 26, 42, 48, 54, 73, 77, 88, 99, 108, 120];
  const T = BI.map(ws); T.push(END);

  // ---------- Farben & Helfer ----------
  const CY = '#22e3ff', RED = '#ff3b4e', BG = '#07090d';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    lin: k => k,
    out: k => 1 - Math.pow(1 - k, 3),
    in: k => k * k * k,
    io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
  };
  // Keyframes: kf(t, [[zeit, wert, easing], ...]) – easing gilt für das Segment, das an diesem Key endet
  function kf(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1];
        const k = (E[e || 'io'])((t - t0) / Math.max(1e-6, t1 - t0));
        return v0 + (v1 - v0) * k;
      }
    }
    return keys[keys.length - 1][1];
  }
  const win = (t, a, b, f = .25) => clamp(Math.min((t - a) / f + 1, (b - t) / f + 1)); // Sichtbarkeit mit Überblendung
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ---------- Tastatur-Modell (Koordinaten 0..1000 x 0..520) ----------
  const KW = 1000, KH = 520, U = KW / 11, PITCH = 128, KEYW = U - 10, KEYH = 108;
  const keys = [];
  ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ'].forEach((row, r) => [...row].forEach((ch, i) =>
    keys.push({ ch, x: i * U + 5, y: 12 + r * PITCH, w: KEYW, h: KEYH })));
  [...'YXCVBNM'].forEach((ch, i) => keys.push({ ch, x: (i + 2) * U + 5, y: 12 + 2 * PITCH, w: KEYW, h: KEYH }));
  keys.push({ ch: '⇧', x: 5, y: 12 + 2 * PITCH, w: U * 1.6 - 10, h: KEYH, fn: 1 });
  keys.push({ ch: '⌫', x: KW - U * 1.6 + 5, y: 12 + 2 * PITCH, w: U * 1.6 - 10, h: KEYH, fn: 1 });
  keys.push({ ch: '123', x: 5, y: 12 + 3 * PITCH, w: U * 2.2 - 10, h: KEYH, fn: 1 });
  keys.push({ ch: 'Leerzeichen', x: U * 2.2 + 5, y: 12 + 3 * PITCH, w: U * 6.6 - 10, h: KEYH, fn: 1 });
  keys.push({ ch: '⏎', x: U * 8.8 + 5, y: 12 + 3 * PITCH, w: U * 2.2 - 10, h: KEYH, fn: 1 });
  keys.forEach((k, i) => { k.cx = k.x + k.w / 2; k.cy = k.y + k.h / 2; k.i = i; k.ph = rnd() * 6.28; k.fr = .6 + rnd() * .9; });
  const K = ch => keys.find(k => k.ch === ch);

  function drawKeys(o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    if (!o.noPanel) { rr(-14, -8, KW + 28, KH + 22, 34); ctx.fillStyle = '#151922'; ctx.fill(); }
    for (const k of keys) {
      const hl = o.hl && o.hl[k.ch];
      ctx.globalAlpha = a * (o.keyAlpha ?? 1);
      rr(k.x, k.y + 4, k.w, k.h, 14); ctx.fillStyle = '#0b0d12'; ctx.fill();
      rr(k.x, k.y, k.w, k.h, 14);
      ctx.fillStyle = hl ? hl : (k.fn ? '#2a2f3a' : '#3b414e'); ctx.fill();
      if (o.outline) { ctx.lineWidth = 3; ctx.strokeStyle = o.outline(k) || 'transparent'; ctx.stroke(); }
      ctx.globalAlpha = a * (o.letterAlpha ?? 1);
      ctx.fillStyle = hl ? '#05121a' : '#f2f4f8';
      ctx.font = k.fn ? (k.ch.length > 2 ? '800 30px Montserrat' : '800 44px Montserrat') : '800 52px Montserrat';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(k.ch, k.cx, k.cy + 3);
    }
    ctx.restore();
  }

  // ---------- Trefferzonen (gewichtetes Voronoi, Raster in Tastatur-Koordinaten) ----------
  const ZS = 0.4, ZW = Math.round((KW + 40) * ZS), ZH = Math.round((KH + 30) * ZS);
  const zc = document.createElement('canvas'); zc.width = ZW; zc.height = ZH;
  const zx = zc.getContext('2d'); const zimg = zx.createImageData(ZW, ZH);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function zoneTex(weight, fill) { // weight(k) -> Faktor, fill(k) -> [r,g,b,a] | null
    const wt = keys.map(weight), fl = keys.map(fill), d = zimg.data;
    for (let py = 0; py < ZH; py++) for (let px = 0; px < ZW; px++) {
      const x = px / ZS - 20, y = py / ZS - 15;
      let b1 = 1e9, b2 = 1e9, bi = 0;
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i], dx = (x - k.cx) / (k.fn ? k.w / KEYW : 1), dy = (y - k.cy) * 0.78;
        const dd = Math.sqrt(dx * dx + dy * dy) / wt[i];
        if (dd < b1) { b2 = b1; b1 = dd; bi = i; } else if (dd < b2) b2 = dd;
      }
      const o = (py * ZW + px) * 4, edge = clamp(1 - (b2 - b1) / 7), f = fl[bi];
      let r = 10, g = 40, bl = 58, al = 150;
      if (f) { r = lerp(r, f[0], f[3]); g = lerp(g, f[1], f[3]); bl = lerp(bl, f[2], f[3]); al = lerp(al, 235, f[3]); }
      const e = Math.pow(edge, 3);
      d[o] = lerp(r, 120, e); d[o + 1] = lerp(g, 245, e); d[o + 2] = lerp(bl, 255, e); d[o + 3] = Math.max(al, 255 * e);
    }
    zx.putImageData(zimg, 0, 0);
    return zc;
  }
  function drawZones(t, weight, fill, o = {}) {
    const a = o.alpha ?? 1; if (a <= 0) return;
    zoneTex(weight, fill);
    ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.roundRect(-14, -8, KW + 28, KH + 22, 34); ctx.clip();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.shadowColor = CY; ctx.shadowBlur = 30;
    ctx.drawImage(zc, -20, -15, KW + 40, KH + 30);
    ctx.shadowBlur = 0;
    if (o.letters) {
      ctx.font = '800 40px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const k of keys) if (!k.fn) { ctx.globalAlpha = a * o.letters; ctx.fillStyle = '#bff6ff'; ctx.fillText(k.ch, k.cx, k.cy); }
    }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = a; rr(-14, -8, KW + 28, KH + 22, 34); ctx.lineWidth = 4; ctx.strokeStyle = CY; ctx.shadowColor = CY; ctx.shadowBlur = 25; ctx.stroke(); ctx.restore();
  }
  // pulsierende Gewichte („Zonen ändern ihre Größe“)
  const pulse = (k, t, amp) => 1 + amp * Math.sin(t * k.fr * 2.2 + k.ph);

  // ---------- Kamera für die Tastatur-Ebene ----------
  // fx,fy: Fokuspunkt in Tastatur-Koordinaten, sx,sy: Bildschirmposition, z: Zoom, tilt 0..1 (Draufsicht -> schräg)
  function plane(cam, fn) {
    ctx.save();
    ctx.translate(cam.sx, cam.sy - (cam.lift || 0));
    ctx.scale(cam.z, cam.z * lerp(1, .5, cam.tilt || 0));
    ctx.rotate(-.62 * (cam.tilt || 0));
    ctx.translate(-cam.fx, -cam.fy);
    fn();
    ctx.restore();
  }
  // Tastatur-Koordinate -> Bildschirm (für Daumen, Labels)
  function toScreen(cam, x, y) {
    const tl = cam.tilt || 0, r = -.62 * tl, dx = x - cam.fx, dy = y - cam.fy;
    const rx = dx * Math.cos(r) - dy * Math.sin(r), ry = dx * Math.sin(r) + dy * Math.cos(r);
    return [cam.sx + rx * cam.z, cam.sy - (cam.lift || 0) + ry * cam.z * lerp(1, .5, tl)];
  }

  // ---------- Daumen ----------
  function thumb(x, y, s, press, a = 1) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(-.32); ctx.scale(s * (1 - .05 * press), s * (1 - .05 * press));
    // Schatten
    ctx.save(); ctx.globalAlpha = a * (.35 + .3 * press); ctx.filter = 'blur(18px)'; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(10, 40 - 30 * press, 125, 90, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.translate(0, -60 + 40 * press);
    const g = ctx.createLinearGradient(-130, 0, 130, 0);
    g.addColorStop(0, '#b97a5c'); g.addColorStop(.45, '#e7b293'); g.addColorStop(1, '#a86a4e');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(-125, 900); ctx.lineTo(-125, 40); ctx.bezierCurveTo(-125, -150, 125, -150, 125, 40); ctx.lineTo(125, 900); ctx.fill();
    // Nagel
    const ng = ctx.createLinearGradient(0, -110, 0, 120); ng.addColorStop(0, '#f6d9cc'); ng.addColorStop(1, '#e2b3a0');
    ctx.fillStyle = ng; rr(-72, -86, 144, 190, 62); ctx.fill();
    ctx.globalAlpha = a * .5; ctx.fillStyle = '#fff'; rr(-50, -70, 40, 120, 20); ctx.fill();
    ctx.restore();
  }
  function contact(x, y, rw, rh, col, a) { // Auflagefläche des Daumens
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, 0, 7);
    ctx.fillStyle = col + '33'; ctx.fill(); ctx.lineWidth = 6; ctx.setLineDash([18, 12]); ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
  }

  // ---------- Typografie ----------
  function title(txt, x, y, size, k, o = {}) { // k: 0..1 Auftritt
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
  function mono(txt, x, y, size, t0, t, cps = 22, color = CY, al = 1) { // Schreibmaschine mit Cursor
    if (t < t0) return;
    const n = Math.min(txt.length, Math.floor((t - t0) * cps));
    ctx.save(); ctx.globalAlpha = al; ctx.font = `700 ${size}px SpaceMono`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const full = ctx.measureText(txt).width, s = txt.slice(0, n);
    ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.fillText(s, x - full / 2, y);
    if (Math.floor(t * 2.5) % 2 === 0 || n < txt.length) ctx.fillRect(x - full / 2 + ctx.measureText(s).width + 4, y - size * .45, size * .5, size * .9);
    ctx.restore();
  }

  // Untertitel Wort für Wort (Gruppen bis Satzzeichen, max. 4 Wörter)
  const groups = []; { let g = []; WORDS.forEach((w, i) => { g.push(i); if (/[.,:]$/.test(w[0]) || g.length === 4) { groups.push(g); g = []; } }); if (g.length) groups.push(g); }
  function subtitles(t, a = 1) {
    const g = groups.find(g => t >= ws(g[0]) - .05 && t < (WORDS[g[g.length - 1] + 1] ? ws(g[g.length - 1] + 1) - .05 : END - 1));
    if (!g || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.font = '800 54px Montserrat'; ctx.textBaseline = 'middle';
    const txt = g.map(i => WORDS[i][0].toUpperCase());
    const sp = 18, wd = txt.map(s => ctx.measureText(s).width), tot = wd.reduce((a, b) => a + b, 0) + sp * (txt.length - 1);
    const sc = Math.min(1, 960 / tot); const y = 1690;
    ctx.save(); ctx.globalAlpha = a * .55; ctx.fillStyle = '#000'; rr(W / 2 - tot * sc / 2 - 34, y - 50, tot * sc + 68, 100, 50); ctx.fill(); ctx.restore();
    ctx.translate(W / 2, y); ctx.scale(sc, sc); ctx.translate(-W / 2, -y);
    let x = W / 2 - tot / 2;
    g.forEach((wi, j) => {
      const on = t >= ws(wi) - .03;
      ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(txt[j], x, y);
      ctx.fillStyle = on ? (t < we(wi) + .05 ? CY : '#fff') : 'rgba(255,255,255,.35)'; ctx.fillText(txt[j], x, y);
      x += wd[j] + sp;
    });
    ctx.restore();
  }

  function bg(t, tint = 0) {
    const g = ctx.createRadialGradient(W / 2, H * .45, 100, W / 2, H * .45, 1200);
    g.addColorStop(0, `rgb(${18 + tint * 4},${24 + tint * 20},${34 + tint * 26})`); g.addColorStop(1, BG);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // feines Raster
    ctx.save(); ctx.globalAlpha = .07; ctx.strokeStyle = CY; ctx.lineWidth = 1;
    const off = (t * 12) % 60;
    for (let x = -60 + off; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = -60 + off; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
  }
  const flash = (t, t0, a = .7) => { const k = (t - t0) / .25; if (k > 0 && k < 1) { ctx.save(); ctx.globalAlpha = a * (1 - k); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); } };
  const shake = (t, t0, amp = 14) => { const k = (t - t0) / .35; return k > 0 && k < 1 ? [Math.sin(t * 90) * amp * (1 - k), Math.cos(t * 77) * amp * (1 - k)] : [0, 0]; };

  // ================= Szenen =================
  // A: Beat 1–2 – Makro: Daumen über den Tasten, Fehltipp trifft trotzdem
  function sceneA(t) {
    bg(t);
    const tap = ws(11);
    const cam = { fx: kf(t, [[0, 560], [T[1], 590], [T[2], 600, 'lin']]), fy: K('H').cy - 40, sx: W / 2, sy: 930, z: kf(t, [[0, 3.0], [1.2, 2.45, 'out'], [T[2], 2.3, 'lin']]) };
    const press = kf(t, [[tap - .25, 0], [tap, 1, 'in'], [tap + .35, .25, 'out']]);
    const hl = {}; if (t > tap + .05) hl['H'] = CY;
    plane(cam, () => drawKeys({ hl, outline: k => (t > ws(3) && t < tap && (k.ch === 'G' || k.ch === 'H')) ? CY : null }));
    // Zielpunkt zwischen G und H, etwas näher an H
    const [px, py] = toScreen(cam, (K('G').cx + K('H').cx) / 2 + 8, K('H').cy + 8);
    const tin = kf(t, [[ws(1) - .4, 0], [ws(1) + .3, 1, 'out']]);
    const hover = kf(t, [[0, 1], [tap - .3, 1], [tap, 0]]);
    const ty = py + 30 + (1 - tin) * 700 + hover * 120 + Math.sin(t * 2) * 8 * hover;
    // Vergleichsklammern: Taste vs. Daumen
    const br = kf(t, [[ws(3), 0], [ws(3) + .4, 1, 'out'], [tap - .1, 1], [tap + .2, 0]]);
    if (br > 0) {
      const [kx0] = toScreen(cam, K('H').x, 0), [kx1] = toScreen(cam, K('H').x + K('H').w, 0), [, ky] = toScreen(cam, 0, K('H').y);
      ctx.save(); ctx.globalAlpha = br; ctx.lineWidth = 6; ctx.strokeStyle = CY; ctx.fillStyle = CY;
      ctx.beginPath(); ctx.moveTo(kx0, ky - 30); ctx.lineTo(kx0, ky - 50); ctx.lineTo(kx1, ky - 50); ctx.lineTo(kx1, ky - 30); ctx.stroke();
      ctx.font = '700 40px SpaceMono'; ctx.textAlign = 'center'; ctx.fillText('TASTE', (kx0 + kx1) / 2, ky - 80);
      const tw = 250 * 1.0;
      ctx.strokeStyle = RED; ctx.fillStyle = RED;
      ctx.beginPath(); ctx.moveTo(px - tw / 2, ty + 300); ctx.lineTo(px - tw / 2, ty + 320); ctx.lineTo(px + tw / 2, ty + 320); ctx.lineTo(px + tw / 2, ty + 300); ctx.stroke();
      ctx.fillText('DAUMEN', px, ty + 370);
      ctx.restore();
    }
    contact(px, py, 150, 118, RED, kf(t, [[tap - .1, 0], [tap, 1], [tap + .9, 1], [tap + 1.4, 0]]));
    thumb(px, ty, 1.18, press, tin);
    // iOS-Pop-up über H
    const pk = kf(t, [[tap + .05, 0], [tap + .3, 1, 'back']]);
    if (pk > 0) {
      const [hx, hy] = toScreen(cam, K('H').cx, K('H').y);
      ctx.save(); ctx.translate(hx, hy - 40); ctx.scale(pk, pk);
      rr(-95, -230, 190, 220, 30); ctx.fillStyle = '#eef3f7'; ctx.shadowColor = CY; ctx.shadowBlur = 50; ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#0b0d12'; ctx.font = '800 130px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('H', 0, -115);
      ctx.restore();
      const ck = kf(t, [[ws(16) - .1, 0], [ws(16) + .25, 1, 'back']]);
      if (ck > 0) { ctx.save(); ctx.translate(hx + 120, hy - 260); ctx.scale(ck, ck); ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7); ctx.fillStyle = '#2bd66b'; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, 2); ctx.lineTo(-6, 20); ctx.lineTo(24, -16); ctx.stroke(); ctx.restore(); }
    }
    // Titel
    title('DEIN DAUMEN', W / 2, 250, 118, kf(t, [[ws(1) - .1, 0], [ws(1) + .35, 1, 'lin']]), { alpha: kf(t, [[T[1] - .2, 1], [T[1], 0]]) });
    title('IST BREITER.', W / 2, 380, 118, kf(t, [[ws(3) - .1, 0], [ws(3) + .35, 1, 'lin']]), { color: RED, glow: RED, alpha: kf(t, [[T[1] - .2, 1], [T[1], 0]]) });
    title('UND TRIFFT', W / 2, 250, 118, kf(t, [[ws(11), 0], [ws(11) + .35, 1, 'lin']]));
    italic('trotzdem.', W / 2, 390, 130, kf(t, [[ws(13), 0], [ws(13) + .35, 1, 'lin']]), CY);
    flash(t, tap, .35);
  }

  // B: Beat 3 – „Kein Zufall. Trick.“
  function sceneB(t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const [sx, sy] = shake(t, ws(25));
    ctx.save(); ctx.translate(sx, sy);
    title('KEIN ZUFALL.', W / 2, 760, 140, kf(t, [[ws(20) - .1, 0], [ws(20) + .35, 1, 'lin']]), { alpha: kf(t, [[ws(25) - .1, 1], [ws(25) + .1, .35]]) });
    mono('DAS IST EIN', W / 2, 930, 54, ws(22), t, 26, '#fff');
    italic('Trick.', W / 2, 1110, 260, kf(t, [[ws(25) - .05, 0], [ws(25) + .3, 1, 'lin']]));
    ctx.restore();
    flash(t, ws(25), .5);
  }

  // C: Beat 4–7 – flache Tastatur -> schräg -> Ebenen trennen -> Trefferzonen
  function sceneC(t) {
    bg(t, kf(t, [[T[5], 0], [T[5] + 1, 1]]));
    const tilt = kf(t, [[T[4], 0], [T[4] + 1.0, 1], [T[6], 1], [T[6] + 1.1, 0]]);
    const lift = kf(t, [[T[5], 0], [T[5] + 1.0, 300, 'out'], [T[6], 300], [T[6] + 1.0, 1400, 'in']]);
    const cam = { fx: KW / 2, fy: KH / 2, sx: W / 2, sy: kf(t, [[T[3], 1000], [T[5], 1020], [T[5] + 1, 1180], [T[6], 1180], [T[6] + 1.1, 1060]]), z: kf(t, [[T[3], .9], [T[4], .96], [T[4] + 1, 1.02], [T[6] + 1.1, 1.0]]), tilt };
    // Zonen-Ebene (unten)
    const za = kf(t, [[T[5] + .1, 0], [T[5] + .9, 1]]);
    if (za > 0) {
      const amp = kf(t, [[T[6] + .6, .05], [ws(63), .32], [T[7], .32]]);
      // „mit jedem Buchstaben, den du tippst“ – Impulse
      const taps = [ws(68), ws(70), ws(72)], tk = ['E', 'N', 'S'];
      plane({ ...cam, lift: 0 }, () => drawZones(t, k => {
        let w = pulse(k, t, amp);
        taps.forEach((tt, j) => { if (k.ch === tk[j]) w += kf(t, [[tt, 0], [tt + .15, .7, 'out'], [tt + .8, 0]]); });
        return w;
      }, k => {
        const tt = taps[tk.indexOf(k.ch)];
        return tt && t > tt && t < tt + .8 ? [34, 227, 255, kf(t, [[tt, 0], [tt + .1, .9], [tt + .8, 0]])] : null;
      }, { alpha: za, letters: kf(t, [[T[6] + .4, 0], [T[6] + 1.2, .9]]) }));
    }
    // Tasten-Ebene (oben), mit Dicke
    const ka = kf(t, [[T[6] + .4, 1], [T[6] + 1.0, 0]]);
    if (ka > 0) {
      for (let d = 14; d > 0; d -= 2) plane({ ...cam, lift: lift - d * (tilt) }, () => { ctx.globalAlpha = ka; rr(-14, -8, KW + 28, KH + 22, 34); ctx.fillStyle = '#0d1016'; ctx.fill(); });
      const sweep = (ws(33) - .1);
      plane({ ...cam, lift }, () => drawKeys({
        alpha: ka,
        outline: k => {
          const g = kf(t, [[sweep + k.cx / 1400, 0], [sweep + k.cx / 1400 + .15, 1], [ws(41) + .3, 1], [T[4], 0]]);
          return g > 0 && !k.fn ? `rgba(34,227,255,${g})` : null;
        },
      }));
      // Messraster
      const gr = kf(t, [[T[3] + .3, 0], [ws(32), 1], [T[4], 1], [T[4] + .5, 0]]);
      if (gr > 0) plane({ ...cam, lift }, () => {
        ctx.save(); ctx.globalAlpha = gr * ka; ctx.strokeStyle = CY; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
        for (let i = 0; i <= 11; i++) { const x = i * U; const h = KH * clamp((t - T[3] - .3 - i * .04) / .5); ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, -40 + h + 60); ctx.stroke(); }
        ctx.restore();
      });
      // Pins „fest an seinem Platz“
      const pin = kf(t, [[ws(38), 0], [ws(38) + .3, 1, 'back'], [T[4], 1], [T[4] + .3, 0]]);
      if (pin > 0) for (const ch of ['Q', 'G', 'P', 'M']) {
        const k = K(ch), [x, y] = toScreen({ ...cam, lift }, k.cx, k.y);
        ctx.save(); ctx.translate(x, y - 10); ctx.scale(pin, pin); ctx.fillStyle = RED;
        ctx.beginPath(); ctx.arc(0, -34, 18, 0, 7); ctx.fill(); ctx.fillRect(-3, -20, 6, 26); ctx.restore();
      }
    }
    // Titel
    const out4 = kf(t, [[T[4] - .15, 1], [T[4], 0]]);
    title('ORDENTLICH.', W / 2, 330, 130, kf(t, [[ws(32) - .1, 0], [ws(32) + .35, 1, 'lin']]), { alpha: out4 });
    mono('JEDE TASTE GLEICH GROSS', W / 2, 470, 44, ws(33), t, 30, CY, out4);
    title('NUR DIE', W / 2, 330, 120, kf(t, [[ws(45) - .1, 0], [ws(45) + .3, 1, 'lin']]), { alpha: kf(t, [[T[5] - .15, 1], [T[5], 0]]) });
    italic('Oberfläche.', W / 2, 470, 120, kf(t, [[ws(47) - .1, 0], [ws(47) + .3, 1, 'lin']]), '#fff', kf(t, [[T[5] - .15, 1], [T[5], 0]]));
    title('DARUNTER:', W / 2, 330, 110, kf(t, [[ws(48), 0], [ws(48) + .3, 1, 'lin']]), { alpha: kf(t, [[T[6] - .15, 1], [T[6], 0]]) });
    italic('unsichtbar.', W / 2, 470, 140, kf(t, [[ws(52) - .1, 0], [ws(52) + .3, 1, 'lin']]), CY, kf(t, [[T[6] - .15, 1], [T[6], 0]]));
    title('JEDER BUCHSTABE:', W / 2, 330, 100, kf(t, [[ws(55), 0], [ws(55) + .3, 1, 'lin']]), { alpha: kf(t, [[ws(61) - .15, 1], [ws(61), 0]]) });
    italic('eine Trefferzone.', W / 2, 470, 112, kf(t, [[ws(60) - .1, 0], [ws(60) + .3, 1, 'lin']]), CY, kf(t, [[ws(61) - .15, 1], [ws(61), 0]]));
    title('ZONEN ÄNDERN', W / 2, 330, 110, kf(t, [[ws(63), 0], [ws(63) + .3, 1, 'lin']]));
    italic('ihre Größe.', W / 2, 470, 130, kf(t, [[ws(66) - .1, 0], [ws(66) + .3, 1, 'lin']]), '#fff');
    flash(t, ws(52), .3);
  }

  // D: Beat 8–11 – Beispiel „Ha“ -> L wächst -> Fehltipp ergibt L
  function sceneD(t) {
    bg(t, .4);
    const cam = { fx: KW / 2, fy: KH / 2, sx: W / 2, sy: 1210, z: 1.0 };
    const zA = kf(t, [[T[9] - .1, 0], [T[9] + .5, 1]]);
    const grow = kf(t, [[ws(89), 0], [ws(92) + .3, 1, 'out']]), shrink = kf(t, [[ws(95), 0], [ws(98) + .3, 1, 'out']]);
    const wL = 1 + .85 * grow, wK = 1 - .45 * shrink;
    const tap = ws(102), typedL = ws(105);
    if (zA > 0) plane(cam, () => drawZones(t, k => k.ch === 'L' ? wL : k.ch === 'K' ? wK : 1,
      k => k.ch === 'L' ? [34, 227, 255, .75 * grow] : k.ch === 'K' ? [255, 59, 78, .7 * shrink] : null, { alpha: zA }));
    plane(cam, () => drawKeys({
      noPanel: zA > .5, keyAlpha: lerp(1, .22, zA), letterAlpha: 1,
      hl: t > tap && t < tap + .6 ? { L: CY } : null,
    }));
    // Labels L ↑ / K ↓
    const [lx, ly] = toScreen(cam, K('L').cx, K('L').y), [kx, ky] = toScreen(cam, K('K').cx, K('K').y);
    const la = kf(t, [[ws(89), 0], [ws(89) + .3, 1, 'back'], [T[10] + .4, 1], [T[10] + .8, 0]]);
    if (la > 0) { title('L ▲', lx, ly - 125, 72, la, { color: CY, glow: CY }); }
    const ka = kf(t, [[ws(96), 0], [ws(96) + .3, 1, 'back'], [T[10] + .4, 1], [T[10] + .8, 0]]);
    if (ka > 0) { title('K ▼', kx - 60, ky - 125, 72, ka, { color: RED, glow: RED }); }
    // Chat
    const ca = kf(t, [[T[7], 0], [T[7] + .4, 1, 'out']]);
    const txt = t < ws(75) + .15 ? '' : t < ws(76) + .1 ? 'H' : t < typedL ? 'Ha' : 'Hal';
    ctx.save(); ctx.globalAlpha = ca;
    rr(90, 670, 900, 150, 75); ctx.fillStyle = '#1c2230'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#33405a'; ctx.stroke();
    ctx.font = '800 76px Montserrat'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
    ctx.fillText(txt, 150, 748);
    const tw = ctx.measureText(txt).width;
    // Vorschlag „Hallo“
    const ga = kf(t, [[ws(87) - .1, 0], [ws(87) + .3, .55]]);
    if (ga > 0 && txt.length < 5) { ctx.globalAlpha = ca * ga; ctx.fillStyle = '#8a97ad'; ctx.fillText('Hallo'.slice(txt.length), 150 + tw, 748); ctx.globalAlpha = ca; }
    if (Math.floor(t * 2.5) % 2 === 0) { ctx.fillStyle = CY; ctx.fillRect(152 + tw, 708, 7, 80); }
    ctx.restore();
    // Wahrscheinlichkeits-Balken
    const pa = kf(t, [[ws(79), 0], [ws(79) + .4, 1, 'out'], [T[9] - .15, 1], [T[9] + .1, 0]]);
    if (pa > 0) {
      ctx.save(); ctx.globalAlpha = pa;
      mono('NÄCHSTER BUCHSTABE?', W / 2, 240, 44, ws(79), t, 30, '#fff', pa);
      [['L', .92, CY, ws(85)], ['K', .14, '#8a97ad', ws(83)], ['Ö', .08, '#8a97ad', ws(83) + .2]].forEach(([ch, v, col, t0], i) => {
        const y = 340 + i * 95, k = kf(t, [[t0, 0], [t0 + .6, v, 'out']]);
        ctx.font = '800 64px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(ch, 170, y);
        rr(240, y - 30, 700, 60, 30); ctx.fillStyle = '#1c2230'; ctx.fill();
        if (k > 0) { rr(240, y - 30, Math.max(60, 700 * k), 60, 30); ctx.fillStyle = col; if (col === CY) { ctx.shadowColor = CY; ctx.shadowBlur = 30; } ctx.fill(); ctx.shadowBlur = 0; }
      });
      ctx.restore();
    }
    mono('BEISPIEL', W / 2, 590, 40, T[7], t, 30, CY, kf(t, [[T[8] + .3, 1], [T[8] + .6, 0]]));
    // Titel Beat 10/11
    title('DIE ZONE VOM L', W / 2, 330, 100, kf(t, [[ws(91), 0], [ws(91) + .3, 1, 'lin']]), { alpha: kf(t, [[T[10] - .15, 1], [T[10], 0]]) });
    italic('wächst.', W / 2, 470, 140, kf(t, [[ws(89) - .1, 0], [ws(89) + .3, 1, 'lin']]), CY, kf(t, [[T[10] - .15, 1], [T[10], 0]]));
    title('LEICHT DANEBEN …', W / 2, 330, 100, kf(t, [[ws(101), 0], [ws(101) + .3, 1, 'lin']]));
    italic('trotzdem L.', W / 2, 470, 130, kf(t, [[ws(104), 0], [ws(104) + .3, 1, 'lin']]), CY);
    // Daumen tippt auf die K/L-Grenze (sichtbar auf K, aber in der L-Zone)
    const [px, py] = toScreen(cam, K('K').x + K('K').w - 12, K('K').cy + 6);
    const tin = kf(t, [[T[10] - .2, 0], [T[10] + .5, 1, 'out'], [END - 3, 1], [T[11], 0]]);
    const press = kf(t, [[tap - .25, 0], [tap, 1, 'in'], [tap + .35, .2, 'out']]);
    const hover = kf(t, [[T[10], 1], [tap - .3, 1], [tap, 0]]);
    contact(px, py, 120, 95, '#ffffff', kf(t, [[tap - .05, 0], [tap + .05, 1], [tap + 1.2, 1], [tap + 1.6, 0]]));
    if (t > tap) { // Trefferpunkt
      ctx.save(); ctx.globalAlpha = kf(t, [[tap, 1], [tap + 1.6, 0]]); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 14, 0, 7); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 14 + (t - tap) * 120, 0, 7); ctx.stroke(); ctx.restore();
    }
    thumb(px, py + 30 + (1 - tin) * 800 + hover * 110, 1.0, press, tin);
    flash(t, typedL, .25);
  }

  // E: Beat 12 – Split: Tasten bleiben, Ziel wandert
  function sceneE(t) {
    bg(t, .3);
    const t0 = T[11];
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(0, 960, W, 4); ctx.restore();
    plane({ fx: KW / 2, fy: KH / 2, sx: W / 2, sy: 700, z: .86 }, () => drawKeys({}));
    plane({ fx: KW / 2, fy: KH / 2, sx: W / 2, sy: 1290, z: .86 }, () => drawZones(t, k => pulse(k, t * 1.6, .38), k => k.ch === 'L' ? [34, 227, 255, .35 + .3 * Math.sin(t * 3)] : null, { alpha: kf(t, [[t0, 0], [t0 + .4, 1]]), letters: .8 }));
    mono('WAS DU SIEHST', W / 2, 420, 44, t0 + .1, t, 30, '#fff');
    mono('WAS WIRKLICH ZÄHLT', W / 2, 1010, 44, ws(116), t, 30, CY);
    title('DIE TASTEN BLEIBEN.', W / 2, 260, 96, kf(t, [[ws(113), 0], [ws(113) + .3, 1, 'lin']]));
    italic('Das Ziel wandert.', W / 2, 1585, 104, kf(t, [[ws(118), 0], [ws(118) + .3, 1, 'lin']]), CY);
  }

  // F: Beat 13 – Pointe
  function sceneF(t) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const t0 = T[12];
    ctx.save(); ctx.globalAlpha = .25;
    plane({ fx: KW / 2, fy: KH / 2, sx: W / 2, sy: 1480, z: 1.15, tilt: .8 }, () => drawZones(t, k => pulse(k, t, .3), () => null, { alpha: 1 }));
    ctx.restore();
    title('DARUM FÜHLST DU DICH', W / 2, 640, 84, kf(t, [[t0, 0], [t0 + .35, 1, 'lin']]));
    const [sx, sy] = shake(t, ws(126), 10);
    ctx.save(); ctx.translate(sx, sy);
    title('PRÄZISER,', W / 2, 820, 190, kf(t, [[ws(126) - .05, 0], [ws(126) + .3, 1, 'lin']]), { color: CY, glow: CY });
    ctx.restore();
    italic('als du bist.', W / 2, 1010, 150, kf(t, [[ws(127), 0], [ws(127) + .35, 1, 'lin']]));
    flash(t, ws(126), .3);
  }

  const SCENES = [
    [sceneA, 0, T[2]], [sceneB, T[2], T[3]], [sceneC, T[3], T[7]],
    [sceneD, T[7], T[11]], [sceneE, T[11], T[12]], [sceneF, T[12], END],
  ];

  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    for (const [fn, a, b] of SCENES) {
      const v = win(t, a, b, .22);
      if (v <= 0) continue;
      ctx.save(); ctx.globalAlpha = 1;
      fn(t);
      ctx.restore();
      if (v < 1) { // Überblendung: Szene abdunkeln statt Alpha-Stapel (vermeidet Doppelbilder)
        ctx.save(); ctx.globalAlpha = 1 - v; ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
      break;
    }
    subtitles(t, kf(t, [[END - 1.2, 1], [END - .6, 0]]));
    // Ausblenden am Ende
    const fo = kf(t, [[END - .7, 0], [END, 1]]);
    if (fo > 0) { ctx.fillStyle = `rgba(0,0,0,${fo})`; ctx.fillRect(0, 0, W, H); }
  }

  function getEvents() {
    const ev = [];
    const add = (t, s, g) => ev.push(g ? { t: +t.toFixed(3), s, g } : { t: +t.toFixed(3), s });
    add(ws(1) - .4, 'whoosh', .8);
    add(ws(11), 'click', 1.6); add(ws(11) + .05, 'pop', 1.2); add(ws(16), 'pop', .8);
    add(T[2] - .2, 'whoosh'); add(ws(20), 'click', 1.2); add(ws(25), 'riser_end'); add(ws(25), 'impact');
    add(T[3] - .2, 'whoosh'); add(ws(32), 'pop', .8); add(ws(33), 'zap', .5); add(ws(38), 'click', 1.2);
    add(T[4], 'whoosh', 1.1); add(T[5], 'whoosh', 1.2); add(ws(52), 'zap', 1.0);
    add(T[6], 'whoosh', 1.0); add(ws(60), 'pop', .8); [68, 70, 72].forEach(i => add(ws(i), 'click', 1.2));
    add(T[7] - .2, 'whoosh'); add(ws(75) + .15, 'click', 1.4); add(ws(76) + .1, 'click', 1.4);
    add(ws(79), 'zap', .5); add(ws(85), 'pop', .9);
    add(ws(89), 'whoosh', .8); add(ws(96), 'pop', .6);
    add(T[10] - .2, 'whoosh', .7); add(ws(102), 'click', 1.8); add(ws(105), 'pop', 1.2);
    add(T[11] - .2, 'whoosh'); add(ws(118), 'zap', .6);
    add(T[12] - .2, 'whoosh'); add(ws(126), 'riser_end', .8); add(ws(126), 'impact', .8);
    return ev.sort((a, b) => a.t - b.t);
  }

  window.render = render; window.getEvents = getEvents; window.DURATION = END;
  window.TIMES = T;
  window.ready = Promise.all(['400 40px Anton', 'italic 900 40px Playfair', '700 40px SpaceMono', '800 40px Montserrat'].map(f => document.fonts.load(f)));
})();
