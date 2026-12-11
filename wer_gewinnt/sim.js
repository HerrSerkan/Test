// Deterministische Ball-Simulation „Wer wird gewinnen?“ (läuft im Browser und in Node)
// Bälle springen im Kreis; jeder Wandkontakt spannt einen neuen Faden (Ankerpunkt → Ball).
// Fliegt ein Ball durch den Faden eines anderen, reißt dieser. Ohne Fäden ist ein Ball raus.
function simulate(seed, o = {}) {
  const R = o.R || 450, CX = 0, CY = 0, BR = o.br || 17, G = o.g || 1700, DT = 1 / 240, FPS = 30, T = o.T || 9;
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const N = o.n || 6, balls = [];
  for (let i = 0; i < N; i++) {
    const a = rnd() * Math.PI * 2, r = rnd() * R * 0.6, sp = (o.sp || 800) + rnd() * 300, va = rnd() * Math.PI * 2;
    const b = { x: Math.cos(a) * r, y: Math.sin(a) * r, vx: Math.cos(va) * sp, vy: Math.sin(va) * sp, str: [], alive: true, out: -1, id: i }; b.px = b.x; b.py = b.y;
    for (let k = 0; k < (o.s0 ?? 1); k++) { const aa = rnd() * Math.PI * 2; b.str.push([Math.cos(aa) * R, Math.sin(aa) * R]); }
    balls.push(b);
  }
  const E0 = balls.map(b => 0.5 * (b.vx * b.vx + b.vy * b.vy) - G * b.y);
  const frames = []; const hits = [];
  const steps = Math.round(T / DT), per = Math.round(1 / DT / FPS);
  const segX = (ax, ay, bx, by, cx, cy, dx, dy) => { const o1 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), o2 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax), o3 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx), o4 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx); return o1 * o2 < 0 && o3 * o4 < 0; };
  const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let u = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; u = Math.max(0, Math.min(1, u)); const qx = ax + u * dx - px, qy = ay + u * dy - py; return Math.sqrt(qx * qx + qy * qy); };
  for (let k = 0; k <= steps; k++) {
    const t = k * DT;
    if (k % per === 0) frames.push(balls.map(b => ({ x: b.x, y: b.y, alive: b.alive, out: b.out, str: b.str.map(p => p.slice()) })));
    for (let i = 0; i < N; i++) {
      const b = balls[i]; if (!b.alive) continue;
      b.vy += G * DT; b.x += b.vx * DT; b.y += b.vy * DT;
      const d = Math.hypot(b.x, b.y);
      if (d > R - BR) {
        const nx = b.x / d, ny = b.y / d; b.x = nx * (R - BR); b.y = ny * (R - BR);
        const vn = b.vx * nx + b.vy * ny; if (vn > 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; }
        // Energie konstant halten
        const want = E0[i] + G * b.y, v2 = 2 * want, cur = b.vx * b.vx + b.vy * b.vy;
        if (v2 > 1000 && cur > 1) { const f = Math.sqrt(v2 / cur); b.vx *= f; b.vy *= f; }
        b.str.push([nx * R, ny * R]); hits.push([t, i]);
      }
    }
    // Fäden reißen: nur wenn ein Ball den Faden wirklich kreuzt (mit Wahrscheinlichkeit pc)
    const aliveN = balls.filter(b => b.alive).length;
    for (let i = 0; i < N; i++) { const b = balls[i]; if (!b.alive) continue;
      for (let j = 0; j < N; j++) { if (i === j) continue; const a = balls[j]; if (!a.alive) continue;
        const keep = [];
        for (const p of a.str) {
          const cross = segX(b.px, b.py, b.x, b.y, p[0], p[1], a.x, a.y) && Math.hypot(b.x - a.x, b.y - a.y) > BR * 3;
          if (cross && rnd() < (aliveN <= 2 ? (o.pc2 ?? 0.1) : (o.pc ?? 0.35))) continue; keep.push(p);
        }
        if (!keep.length && aliveN <= 2) keep.push(a.str[a.str.length - 1]);
        if (a.str.length && !keep.length) { a.alive = false; a.out = t; }
        a.str = keep;
      } }
    for (const b of balls) { b.px = b.x; b.py = b.y; }
  }
  return { frames, hits, R, BR };
}
if (typeof module !== 'undefined') module.exports = { simulate };
