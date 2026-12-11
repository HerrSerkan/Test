/* =========================================================
   3D-Intro mit three.js: echte Beleuchtung, weiche Schatten,
   Metall-/Holz-Materialien, plastische Modelle, Kamerafahrten.
   Nutzt die Weltkoordinaten aus scene.js (x wird für three.js gespiegelt,
   damit 2D-Overlays über proj() exakt deckungsgleich bleiben).
   ========================================================= */
const X3 = p => new THREE.Vector3(-p[0], p[1], p[2]);
let G3 = null;

function canvasTex(w, h, paint, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function gridTex(bg, line, rep) {
  return canvasTex(256, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 7; g.strokeRect(0, 0, w, h); }, rep);
}
function woodTex(base, dark, seed, w = 512, h = 512, rep) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < 90; i++) { const y = r() * h, a = 0.05 + r() * 0.18; g.strokeStyle = `rgba(${dark},${a})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + (r() - 0.5) * 3); g.stroke(); }
  }, rep);
}
function targetFaceTex() {
  return canvasTex(1024, 1024, (g, w) => {
    const c = w / 2, R = w / 2;
    const rings = [[1, '#b98a55'], [0.92, '#ebe4d6'], [0.78, '#c21f28'], [0.64, '#ebe4d6'], [0.5, '#c21f28'], [0.36, '#ebe4d6'], [0.22, '#c21f28'], [0.11, '#f2c21a']];
    for (const [k, col] of rings) { g.fillStyle = col; g.beginPath(); g.arc(c, c, R * k, 0, Math.PI * 2); g.fill(); }
    // Holzmaserung durch die Farbe
    const r = rng(4); g.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 160; i++) { const y = r() * w; g.strokeStyle = `rgba(150,110,70,${0.05 + r() * 0.12})`; g.lineWidth = 1 + r() * 4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 40) g.lineTo(x, y + Math.sin(x * 0.008 + i) * 10); g.stroke(); }
    // Einschläge / Kerben früherer Würfe
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 38; i++) { const an = r() * 6.28, d = R * (0.08 + r() * 0.8), x = c + Math.cos(an) * d, y = c + Math.sin(an) * d, l = 14 + r() * 34, a2 = r() * 3.14;
      g.strokeStyle = 'rgba(45,22,10,0.75)'; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x - Math.cos(a2) * l / 2, y - Math.sin(a2) * l / 2); g.lineTo(x + Math.cos(a2) * l / 2, y + Math.sin(a2) * l / 2); g.stroke();
      g.strokeStyle = 'rgba(255,240,220,0.35)'; g.lineWidth = 1.5; g.stroke(); }
    g.strokeStyle = 'rgba(80,45,20,0.5)'; g.lineWidth = 4; for (const k of [0.95, 0.985]) { g.beginPath(); g.arc(c, c, R * k, 0, Math.PI * 2); g.stroke(); }
  });
}

function init3D() {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.95; R.outputColorSpace = THREE.SRGBColorSpace;
  const S = new THREE.Scene(); S.background = new THREE.Color('#1b4a95');
  S.fog = new THREE.Fog('#1b4a95', 9, 22);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.45;
  const cam = new THREE.PerspectiveCamera(55, W / H, 0.03, 60);

  // Licht: blauer Himmel/Raum + warmes Hauptlicht mit weichen Schatten + Lichtkegel
  S.add(new THREE.HemisphereLight('#d6e8ff', '#1f4a8f', 1.1));
  const sun = new THREE.DirectionalLight('#fff3e2', 2.6); sun.position.copy(X3([-2.5, 7.5, -3.5])); sun.target.position.copy(X3([0.3, 0.5, 3.2]));
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: 1, far: 20 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  S.add(sun, sun.target);
  const spot = new THREE.SpotLight('#ffffff', 28, 0, 0.55, 0.85, 2); spot.position.copy(X3([0.3, 6.5, 3.4])); spot.target.position.copy(X3([0.2, 0, 3.6])); S.add(spot, spot.target);
  const rim = new THREE.DirectionalLight('#9cc8ff', 1.2); rim.position.copy(X3([3, 3, 9])); S.add(rim);

  // Raum: Rasterboden + Rasterwände
  const RM = ROOM, gW = RM.x1 - RM.x0, gD = RM.z1 - RM.z0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(gW, gD), new THREE.MeshStandardMaterial({ map: gridTex('#6fa6e4', '#eef6ff', [gW / RM.g, gD / RM.g]), roughness: 0.55, metalness: 0 }));
  floor.rotation.x = -Math.PI / 2; floor.position.copy(X3([(RM.x0 + RM.x1) / 2, 0, (RM.z0 + RM.z1) / 2])); floor.receiveShadow = true; S.add(floor);
  const wallMat = (rx, ry) => new THREE.MeshStandardMaterial({ map: gridTex('#2a62bf', '#c9dcfa', [rx, ry]), roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(gW, RM.h), wallMat(gW / RM.g, RM.h / RM.g)); back.position.copy(X3([0, RM.h / 2, RM.z1])); back.rotation.y = Math.PI; back.receiveShadow = true; S.add(back);
  for (const sx of [RM.x0, RM.x1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(gD, RM.h), wallMat(gD / RM.g, RM.h / RM.g)); m.position.copy(X3([sx, RM.h / 2, (RM.z0 + RM.z1) / 2])); m.rotation.y = (sx < 0 ? -1 : 1) * Math.PI / 2; m.receiveShadow = true; S.add(m); }

  // Zielscheibe: dicke Holzscheibe auf Staffelei
  const woodSide = new THREE.MeshStandardMaterial({ map: woodTex('#9b6a3c', '60,30,10', 2, 512, 128, [6, 1]), roughness: 0.75 });
  const face = new THREE.MeshStandardMaterial({ map: targetFaceTex(), roughness: 0.62 });
  const backMat = new THREE.MeshStandardMaterial({ map: woodTex('#8a5a30', '50,25,8', 3), roughness: 0.8 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(TGT.r, TGT.r, TGT.th, 96, 1), [woodSide, face, backMat]);
  disc.rotation.x = -Math.PI / 2; disc.position.copy(X3([TGT.c[0], TGT.c[1], TGT.c[2] + TGT.th / 2])); disc.castShadow = disc.receiveShadow = true;
  const tgtGroup = new THREE.Group(); tgtGroup.add(disc); S.add(tgtGroup);
  const legMat = new THREE.MeshStandardMaterial({ map: woodTex('#5a3a20', '30,15,5', 5, 128, 512), roughness: 0.8 });
  const c = TGT.c;
  [[[c[0] - 0.3, c[1] - 0.25, c[2] + 0.16], [c[0] - 0.55, 0, c[2] + 0.07]], [[c[0] + 0.3, c[1] - 0.25, c[2] + 0.16], [c[0] + 0.55, 0, c[2] + 0.07]],
   [[c[0], c[1] + 0.2, c[2] + 0.16], [c[0], 0, c[2] + 0.8]], [[c[0] - 0.46, 0.75, c[2] + 0.15], [c[0] + 0.46, 0.75, c[2] + 0.15]]]
    .forEach(([a, b]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), legMat); placeBox(m, a, b, 0.055, 0.035); m.castShadow = true; S.add(m); });

  // Axt (lokal: x = Richtung Stielende, y = Richtung Schneide)
  const axe = buildAxe(); S.add(axe);
  const ghosts = [0, 1, 2].map(i => { const g = buildAxe(0.22 - i * 0.06); S.add(g); return g; });

  // Holzsplitter
  const chipMat = new THREE.MeshStandardMaterial({ color: '#d9a86e', roughness: 0.7 });
  const chips = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.012), chipMat); m.castShadow = true; S.add(m); chips.push(m); }

  G3 = { R, S, cam, axe, ghosts, chips, tgtGroup, man: buildMan(S), canvas };
}
// Quader zwischen zwei Punkten (Weltkoordinaten scene.js)
function placeBox(m, a, b, w, d) {
  const A = X3(a), B = X3(b), dir = B.clone().sub(A), len = dir.length();
  m.position.copy(A.clone().add(B).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); m.scale.set(w, len, d);
}
function buildAxe(ghost = 0) {
  const g = new THREE.Group();
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = !ghost; g.add(m); return m; };
  const tr = ghost ? { transparent: true, opacity: ghost, depthWrite: false } : {};
  const wood = new THREE.MeshStandardMaterial({ map: woodTex('#c9915a', '90,50,20', 9, 512, 64), roughness: 0.5, ...tr });
  const steel = new THREE.MeshStandardMaterial({ color: '#7f868f', metalness: 0.9, roughness: 0.33, ...tr });
  const edgeM = new THREE.MeshStandardMaterial({ color: '#e8edf2', metalness: 1, roughness: 0.12, ...tr });
  const dark = new THREE.MeshStandardMaterial({ color: '#2a2d32', metalness: 0.7, roughness: 0.5, ...tr });
  // Stiel: leicht konisch, mit Knauf
  const hg = new THREE.CylinderGeometry(0.017, 0.021, 0.7, 20); hg.rotateZ(-Math.PI / 2); hg.translate(0.32, 0, 0); mk(hg, wood);
  const kn = new THREE.SphereGeometry(0.026, 16, 12); kn.scale(0.8, 1.1, 1); kn.translate(0.665, 0.005, 0); mk(kn, wood);
  // Kopf: extrudiertes Profil mit Fase
  const e = 0.19, sh = new THREE.Shape();
  sh.moveTo(-0.04, -0.085); sh.lineTo(0.035, -0.085); sh.lineTo(0.04, -0.03); sh.lineTo(0.04, 0.05); sh.quadraticCurveTo(0.05, 0.12, 0.085, e);
  sh.quadraticCurveTo(-0.01, e + 0.035, -0.11, e); sh.quadraticCurveTo(-0.06, 0.12, -0.045, 0.05); sh.lineTo(-0.045, -0.03); sh.closePath();
  const head = new THREE.ExtrudeGeometry(sh, { depth: 0.028, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3, curveSegments: 24 }); head.translate(0, 0, -0.014); mk(head, steel);
  // geschliffene Schneide
  const es = new THREE.Shape(); es.moveTo(0.085, e); es.quadraticCurveTo(-0.01, e + 0.035, -0.11, e); es.lineTo(-0.095, e - 0.03); es.quadraticCurveTo(-0.01, e + 0.0, 0.07, e - 0.03); es.closePath();
  const eg = new THREE.ExtrudeGeometry(es, { depth: 0.042, bevelEnabled: false, curveSegments: 24 }); eg.translate(0, 0, -0.021); mk(eg, edgeM);
  // Nacken (Haus) dunkel geschmiedet
  const poll = new THREE.BoxGeometry(0.07, 0.035, 0.046); poll.translate(-0.002, -0.068, 0); mk(poll, steel);
  g.userData.ghost = ghost; g.visible = false;
  return g;
}
function poseAxe(g, head, u, v) {
  const U = new THREE.Vector3(-u[0], u[1], u[2]), Vv = new THREE.Vector3(-v[0], v[1], v[2]);
  const Wv = new THREE.Vector3().crossVectors(U, Vv).normalize();
  g.matrixAutoUpdate = false; g.matrix.makeBasis(U, Vv, Wv); g.matrix.setPosition(X3(head)); g.visible = true;
}
/* ---------- Mann aus Volumenkörpern ---------- */
function buildMan(S) {
  const M = (col, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color: col, roughness: rough, ...extra });
  const mats = { shirt: M('#4f6286'), jeans: M('#3a5a8a', 0.9), skin: M('#c8917a', 0.55), shoe: M('#5b331a', 0.6), hair: M('#24170f', 0.75), belt: M('#2a1d14', 0.5) };
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 24, 16);
  const pool = []; let used = 0;
  const get = (geo, mat) => { let m = pool.find(p => !p.userData.busy && p.geometry === geo); if (!m) { m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; S.add(m); pool.push(m); } m.material = mat; m.userData.busy = true; m.visible = true; return m; };
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.155, 0.28, 8, 24), mats.shirt); torso.castShadow = torso.receiveShadow = true; S.add(torso);
  const pelvis = new THREE.Mesh(sph, mats.jeans); pelvis.castShadow = true; S.add(pelvis);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 32, 1, true), mats.belt); S.add(belt);
  const head = new THREE.Mesh(sph, mats.skin); head.castShadow = true; S.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), mats.hair); hair.castShadow = true; S.add(hair);
  const ears = [0, 1].map(() => { const m = new THREE.Mesh(sph, mats.skin); S.add(m); return m; });
  return { mats, cyl, sph, pool, get, torso, pelvis, belt, head, hair, ears };
}
function seg3(man, a, b, r, mat) {
  const A = X3(a), B = X3(b), d = B.clone().sub(A), len = d.length();
  const c = man.get(man.cyl, mat); c.position.copy(A.clone().add(B).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c.scale.set(r, len, r);
  for (const p of [A, B]) { const s = man.get(man.sph, mat); s.position.copy(p); s.scale.set(r, r, r); }
}
// Pose wie manItems (scene.js), Blickrichtung +z (zur Scheibe)
function man3(base, pose) {
  const man = G3.man; man.pool.forEach(p => { p.userData.busy = false; p.visible = false; });
  const fw = [0, 0, 1], sd = [1, 0, 0];
  const P = (f, y, s) => V.add(base, V.add(V.mul(fw, f), V.add([0, y, 0], V.mul(sd, s))));
  const { shirt, jeans, skin, shoe } = man.mats;
  // Beine + Schuhe
  for (const s of [-1, 1]) {
    seg3(man, P(0.0, 0.06, 0.11 * s), P(0.17, 0.05, 0.11 * s), 0.052, shoe);
    seg3(man, P(0, 0.1, 0.11 * s), P(0.03, 0.52, 0.1 * s), 0.066, jeans);
    seg3(man, P(0.03, 0.52, 0.1 * s), P(0, 0.93, 0.1 * s), 0.084, jeans);
  }
  man.pelvis.position.copy(X3(P(0, 0.96, 0))); man.pelvis.scale.set(0.175, 0.11, 0.12);
  man.belt.position.copy(X3(P(0, 1.0, 0))); man.belt.scale.set(0.168, 0.035, 0.112);
  man.torso.position.copy(X3(P(0.005, 1.2, 0))); man.torso.scale.set(1.05, 1, 0.68);
  seg3(man, P(0, 1.4, -0.15), P(0, 1.4, 0.15), 0.075, shirt);
  seg3(man, P(0, 1.44, 0), P(0.01, 1.57, 0), 0.052, skin);
  // linker Arm hängt locker
  seg3(man, P(0, 1.39, -0.2), P(-0.02, 1.12, -0.24), 0.056, shirt); seg3(man, P(-0.02, 1.12, -0.24), P(0.03, 0.88, -0.23), 0.046, shirt); seg3(man, P(0.03, 0.88, -0.23), P(0.05, 0.8, -0.22), 0.044, skin);
  // rechter Arm (Wurfarm)
  const rs = pose.raise || 0, fv = pose.fwd || 0;
  const R0 = { el: [-0.02, 1.12, 0.24], ha: [0.03, 0.88, 0.23] }, R1 = { el: [-0.06, 1.78, 0.2], ha: [-0.2, 2.02, 0.13] }, R2 = { el: [0.3, 1.55, 0.18], ha: [0.58, 1.46, 0.1] };
  const mix = k => [0, 1, 2].map(i => lerp(lerp(R0[k][i], R1[k][i], rs), R2[k][i], fv));
  const el = mix('el'), ha = mix('ha');
  seg3(man, P(0, 1.39, 0.2), P(...el), 0.056, shirt); seg3(man, P(...el), P(...ha), 0.046, shirt);
  const hand = P(...ha); { const s = man.get(man.sph, skin); s.position.copy(X3(hand)); s.scale.set(0.05, 0.058, 0.05); }
  // Kopf
  const hc = P(0.015, 1.665, 0);
  man.head.position.copy(X3(hc)); man.head.scale.set(0.098, 0.118, 0.108);
  man.hair.position.copy(X3(V.add(hc, [0, 0.012, -0.012]))); man.hair.scale.set(0.104, 0.118, 0.114); man.hair.rotation.set(-0.5, 0, 0);
  man.ears.forEach((m, i) => { m.position.copy(X3(V.add(hc, [i ? 0.098 : -0.098, -0.005, -0.005]))); m.scale.set(0.018, 0.03, 0.022); });
  return { hand, el: P(...el) };
}
function axeHand3(h) {
  const d = V.norm(V.sub(h.hand, h.el));
  const head = V.add(h.hand, V.mul(d, 0.52)); const u = V.mul(d, -1);
  let v = V.norm(V.cross(d, [1, 0, 0])); if (v[2] < 0) v = V.mul(v, -1);
  return { head, u, v };
}
function cam3(pos, target, fov) {
  setCam(pos, target, fov);
  const c = G3.cam; c.position.copy(X3(pos)); c.up.set(0, 1, 0); c.fov = fov; c.lookAt(X3(target)); c.updateProjectionMatrix();
}
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

function sceneIntro3D(t) {
  if (!G3) init3D();
  const raise = kf(t, [[0, 0.3], [1.25, 1.0, 'io'], [REL - 0.05, 1.0], [REL + 0.05, 0.4, 'out']]);
  const fwd = kf(t, [[REL - 0.08, 0], [REL + 0.04, 1, 'out'], [REL + 0.6, 0.6]]);
  const start = [-0.1, 2.15, 0.75];
  const p = prog(t, REL, HITT, 'lin');
  const fl = axeFlight(p, start);
  const h = man3(MANB, { raise, fwd: t < 1.5 ? 0 : fwd });
  const wob = t > HITT ? Math.sin((t - HITT) * 38) * Math.exp(-(t - HITT) * 4) * 0.12 : 0;
  const shake = t > HITT ? Math.sin((t - HITT) * 60) * Math.exp(-(t - HITT) * 10) * 0.012 : 0;
  G3.tgtGroup.position.y = shake;

  // Axt platzieren
  G3.ghosts.forEach(g => g.visible = false);
  if (t < REL) { const a = axeHand3(h); poseAxe(G3.axe, a.head, a.u, a.v); }
  else if (t < HITT) {
    poseAxe(G3.axe, fl.head, fl.u, fl.v);
    G3.ghosts.forEach((g, i) => { const q = p - (i + 1) * 0.022; if (q > 0) { const f2 = axeFlight(q, start); poseAxe(g, f2.head, f2.u, f2.v); } });
  } else poseAxe(G3.axe, HIT, rotAxis(STUCK_U, SPIN_AX, wob), rotAxis(STUCK_V, SPIN_AX, wob));

  // Holzsplitter (Ballistik ab Einschlag)
  const lt = t - HITT, rr = rng(21);
  G3.chips.forEach(m => {
    const vx = (rr() - 0.5) * 2.4, vy = 0.6 + rr() * 2.0, vz = -0.6 - rr() * 1.6, sp = rr() * 30;
    if (lt < 0 || lt > 1.4) { m.visible = false; return; }
    const y = HIT[1] + vy * lt - 4.9 * lt * lt; m.visible = y > 0.01;
    m.position.copy(X3([HIT[0] + vx * lt, Math.max(0.01, y), HIT[2] - 0.05 + vz * lt])); m.rotation.set(sp * lt, sp * 0.7 * lt, sp * 0.3 * lt);
  });

  // Kamerafahrten
  if (t < 1.5) { // A: über die Schulter – Kamera schwenkt von links hinten nach rechts hinten
    const k = prog(t, 0, 1.5, 'io');
    cam3(lerp3([-1.35, 1.25, -2.4], [0.95, 1.85, -1.55], k), lerp3([0.1, 1.45, 3.2], [0.05, 1.5, 3.6], k), 52);
  } else if (t < 2.4) { // B: Kamera fliegt seitlich mit der Axt mit
    const k = prog(t, 1.5, HITT, 'io');
    const fh = t < REL ? axeHand3(h).head : fl.head;
    const off = lerp3([1.15, 0.05, -1.25], [1.2, 0.12, -1.35], k);
    cam3(V.add(fh, off), V.add(fh, V.mul(V.norm(V.sub(TGT.c, fh)), 0.35 * k)), 52);
  } else if (t < 3.0) { // C: tiefer Dreiviertel-Bogen um die Scheibe
    const a = kf(t - 2.4, [[0, -0.85], [0.6, -0.45, 'lin']]), R = 1.7;
    cam3([HIT[0] + Math.sin(a) * R, 0.95, HIT[2] - Math.cos(a) * R], [HIT[0] - 0.05, 1.22, HIT[2]], 48);
  } else { // D: Makro auf Klinge und Stiel
    const a = kf(t - 3.0, [[0, 1.05], [0.95, 1.3, 'lin']]), R = kf(t - 3.0, [[0, 0.62], [0.95, 0.52, 'lin']]);
    cam3([HIT[0] + Math.sin(a) * R, HIT[1] + 0.12, HIT[2] - Math.cos(a) * R], [HIT[0] - 0.02, HIT[1] - 0.04, HIT[2] - 0.06], 42);
  }
  G3.R.render(G3.S, G3.cam);
  ctx.drawImage(G3.canvas, 0, 0);

  // 2D-Overlays: dezente Lichtspur im Flug, Glanz, Einschlagwelle
  if (t >= REL && t < HITT) { const it = []; trail3(it, p, start); ctx.save(); ctx.globalAlpha = 0.55; drawItems(it); ctx.restore(); }
  if (t >= HITT) hitFlash3(t - HITT);
  vignette(0.45);
  introCaption(t);
}
function hitFlash3(lt) {
  const q = proj(HIT); if (!q || lt > 0.45) return;
  const p = E.out(clamp(lt / 0.45));
  ctx.save(); ctx.globalAlpha = 0.7 * (1 - p); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5 * (1 - p) + 1; ctx.shadowColor = '#fff'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(q[0], q[1], 30 + 220 * p, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
}
// Intro in der Szenenliste austauschen
SCENES[0].f = sceneIntro3D;
