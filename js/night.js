// Looks like open hills at night. Is really a kid's bedroom, and you are about as tall as a crayon.
const SHAPES = {
  fish: [[-1, 0], [-0.5, 0.5], [0.1, 0.55], [0.55, 0.1], [1, 0.55], [1, -0.55], [0.55, -0.1], [0.1, -0.55], [-0.5, -0.5]],
  house: [[-0.7, -0.8], [-0.7, 0.15], [-1, 0.15], [0, 1], [1, 0.15], [0.7, 0.15], [0.7, -0.8]],
  heart: [[0, -0.9], [-0.9, 0], [-0.95, 0.5], [-0.5, 0.85], [0, 0.45], [0.5, 0.85], [0.95, 0.5], [0.9, 0]],
  boat: [[-1, -0.3], [-0.05, -0.3], [-0.05, 0.95], [0.75, 0], [0.1, 0], [0.1, -0.3], [1, -0.3], [0.6, -0.85], [-0.6, -0.85]],
};
const starShape = r => { const p = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, d = i % 2 ? r * 0.45 : r; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } return p; };

G.rooms.night = () => {
  const r = new Room({ id: 'night', name: 'Room 2', x: 20, z: 18, spawn: [2, 13], yaw: 0.05, odd: 6 });
  r.realName = 'The Bedroom';
  const s = r.scene, H = 18;
  const names = Object.keys(SHAPES);
  const start = [0, 1, 2].map(() => Math.floor(Math.random() * 4));
  const goal = r.goal = (() => { let g; do g = shuffle([0, 1, 2, 3]).slice(0, 3); while (g.some((v, i) => v === start[i])); return g; })();

  // ----- light -----
  s.background = new THREE.Color('#101a3c');
  s.fog = new THREE.FogExp2('#16224a', 0.009);
  const sky = new THREE.HemisphereLight('#7f9bff', '#2b3f6b', 0.62);
  const sun = G.sun(s, '#a9bcff', 0.3, -12, 30, 16, 29);
  s.add(sky);
  const moonLight = new THREE.PointLight('#ffeebf', 0, 60, 1.1);
  moonLight.position.set(0, 11.6, -4); s.add(moonLight);

  // ----- walls and floor -----
  const nightWall = () => new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, map: picture(1024, 460, (c, a, b) => {
    const g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, '#0d1636'); g.addColorStop(0.7, '#26376f'); g.addColorStop(1, '#3b4f86');
    c.fillStyle = g; c.fillRect(0, 0, a, b);
    for (let l = 0; l < 3; l++) { c.fillStyle = ['#2a3b70', '#1f2e5c', '#17234a'][l]; c.beginPath(); c.moveTo(0, b); for (let x = 0; x <= a; x += 8) c.lineTo(x, b * (0.72 + l * 0.08) - Math.abs(Math.sin(x * 0.006 * (l + 1) + l * 2)) * 60 - Math.sin(x * 0.02) * 8); c.lineTo(a, b); c.fill(); }
  }) });
  const wallpaper = w => new THREE.MeshStandardMaterial({ roughness: 0.95, map: picture(512, 512, c => {
    c.fillStyle = '#ffd9a0'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#ffcf8c'; for (let i = 0; i < 4; i++) c.fillRect(i * 128, 0, 64, 512);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = ['#f08a5d', '#5aa9a3', '#fff6e6'][(i + j) % 3]; c.beginPath(); c.arc(i * 128 + 96, j * 128 + (i % 2 ? 96 : 32), 15, 0, 7); c.fill(); }
  }, [w / 9, 2]) });
  G.shell(r, H, nightWall, new THREE.MeshBasicMaterial({ color: '#0d1636', toneMapped: false, fog: false }), false, 0.12);
  G.shell(r, H, wallpaper, new THREE.MeshStandardMaterial({ color: '#8fb8e0' }), true);
  const floor = (color, y, inside) => { const o = mesh(new THREE.PlaneGeometry(44, 40).rotateX(-Math.PI / 2), G.wiped(new THREE.MeshStandardMaterial({ color, roughness: 1 }), r.wipe, inside), 0, y, 0); o.castShadow = false; s.add(o); };
  floor('#3b5f86', 0, false); floor('#c8697b', 0.02, true);

  // ----- stars: glow-in-the-dark stickers -----
  const dimStar = new THREE.MeshBasicMaterial({ color: '#c9d6ff', toneMapped: false, fog: false }), starGeo = new THREE.ShapeGeometry(starShape(0.26));
  const spots = [];
  for (let i = 0; i < 190; i++) spots.push([rand(-20, 20), H - 0.2, rand(-18, 18), 'top']);
  for (let i = 0; i < 60; i++) { const side = i % 3; spots.push(side === 0 ? [rand(-20, 20), rand(8, 17), -18.8, 'n'] : [side === 1 ? -20.8 : 20.8, rand(9, 17), rand(-18, 18), side === 1 ? 'w' : 'e']); }
  const centres = [[-6.5, 11], [3, 12], [12.5, 11]];
  const starField = G.scatter(r, starGeo, dimStar, spots.length, (o, i) => {
    const [x, y, z, w] = spots[i];
    if (w === 'n' && centres.some(([a, b]) => Math.hypot(a - x, b - y) < 4)) return false;
    o.position.set(x, y, z); o.rotation.set(w === 'top' ? Math.PI / 2 : 0, w === 'w' ? Math.PI / 2 : w === 'e' ? -Math.PI / 2 : 0, rand(0, 6)); o.scale.setScalar(rand(0.5, 1.15));
  });
  starField.receiveShadow = false;
  const glowStar = new THREE.MeshBasicMaterial({ color: '#8dff9a', toneMapped: false, fog: false, transparent: true, opacity: 0.1 });
  const glowLine = new THREE.LineBasicMaterial({ color: '#8dff9a', transparent: true, opacity: 0, fog: false, toneMapped: false });
  goal.forEach((g, i) => {
    const pts = SHAPES[names[g]].map(([x, y]) => [x * 2.9, y * 2.9]), out = [];
    pts.forEach((p, k) => { const q = pts[(k + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.05)); for (let j = 0; j < n; j++) out.push([lerp(p[0], q[0], j / n), lerp(p[1], q[1], j / n)]); });
    const c = r.put(new THREE.Group(), centres[i][0], centres[i][1], -18.7);
    const inst = new THREE.InstancedMesh(starGeo, glowStar, out.length), o = new THREE.Object3D();
    out.forEach(([x, y], k) => { o.position.set(x, y, 0); o.rotation.z = k; o.scale.setScalar(1.15); o.updateMatrix(); inst.setMatrixAt(k, o.matrix); });
    inst.frustumCulled = false;
    c.add(inst, new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(p => new V3(p[0], p[1], -0.02))), glowLine));
  });
  let looked = false;
  r.use(null, [3, 11.4, -18.6], [28, 8, 0.6], () => 'Look at the stars', () => {
    if (!charged) return G.say('The moon is so bright that you can hardly see the stars.');
    if (!looked && !solved) { looked = true; G.sfx.spot(); G.note(goal.map(k => c => { c.fillStyle = '#16224a'; c.fillRect(0, 0, 96, 96); c.strokeStyle = '#8dff9a'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); SHAPES[names[k]].forEach(([x, y]) => c.lineTo(48 + x * 34, 48 - y * 34)); c.closePath(); c.stroke(); }), false); blocks.forEach((b, i) => { if (b.right) G.tick(i); }); }
    G.say(`Star pictures! A ${names[goal[0]]}, a ${names[goal[1]]} and a ${names[goal[2]]}. The square mountains have pictures too.`);
  }, 30);

  // ----- the moon, and its thread -----
  const moon = r.put(new THREE.Group(), 0, 12.4, -4);
  const moonMat = new THREE.MeshStandardMaterial({ roughness: 1, color: '#aeb9d6', emissive: '#ffe9ad', emissiveIntensity: 0.03, map: picture(512, 256, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 26; i++) { c.fillStyle = '#c9cfe0'; c.beginPath(); c.arc((i * 83) % 512, 30 + (i * 47) % 200, 8 + (i * 7) % 22, 0, 7); c.fill(); } }) });
  const paperMat = new THREE.MeshStandardMaterial({ roughness: 1, color: '#fff6df', emissive: '#ffe9ad', emissiveIntensity: 0.03 });
  const moonBall = mesh(new THREE.SphereGeometry(2.7, 32, 22), moonMat);
  const lantern = group(size(mesh(new THREE.SphereGeometry(2.7, 32, 22), paperMat), 1, 0.9, 1), cyl(0.05, 0.05, 3.4, '#5b4a3a', 0, 4, 0), cyl(0.6, 0.6, 0.12, '#5b4a3a', 0, 2.45, 0));
  for (let i = -3; i <= 3; i++) { const q = Math.sqrt(1 - (i / 4) ** 2) * 2.72; lantern.add(mesh(new THREE.TorusGeometry(q, 0.035, 5, 40).rotateX(Math.PI / 2), '#d9c08a', 0, i * 0.61, 0)); }
  moonBall.castShadow = false; lantern.children[0].castShadow = false;
  r.pair('moon', group(moonBall), lantern, { parent: moon });
  const cord = r.put(group(cyl(0.035, 0.035, 7.6, '#e8edff', 0, 3.8, 0, 6)), 0, 2.3, -4);
  const knob = mesh(new THREE.ExtrudeGeometry(starShape(0.42), { depth: 0.14, bevelEnabled: false }), mat('#ffd34d', { emissive: '#ffb52e', emissiveIntensity: 0.7 }));
  cord.add(knob);
  let lit = true, charged = false, glow = 0, bright = 1;
  r.use(cord, [0, 0.8, 0], [1.5, 3.6, 1.5], () => r.shown('moon') ? 'Pull the light cord' : 'Pull the silver thread', () => {
    lit = !lit;
    G.sfx.click(); G.sfx.tone(300, 0.08, { to: 200, type: 'square', vol: 0.06, at: 0.12 });
    r.tween(0.45, t => { cord.position.y = 2.3 - Math.sin(t * Math.PI) * 0.45; });
    if (r.done) return;
    if (lit) { charged = false; G.say('Click. The moon comes back on.'); }
    else {
      charged = true;
      if (!saw) { saw = true; r.reveal('moon', 0.6); G.sfx.spot(); }
      G.say('Click. The moon goes off, and the stars glow green! There are pictures up there.');
    }
  });
  let saw = false;

  // ----- the ring river, which is a train track -----
  const C = { x: 0, z: -5, a: 14, b: 8 }, table = [];
  let len = 0;
  for (let i = 0; i <= 720; i++) {   // starts at the front and heads right
    const q = Math.PI / 2 - i / 720 * Math.PI * 2, x = C.x + Math.cos(q) * C.a, z = C.z + Math.sin(q) * C.b;
    if (i) len += Math.hypot(x - table[i - 1].x, z - table[i - 1].z);
    table.push({ x, z, u: len });
  }
  const at = u => {
    u = ((u % len) + len) % len;
    let a = 0, b = 720;
    while (b - a > 1) { const m = (a + b) >> 1; if (table[m].u <= u) a = m; else b = m; }
    const p = table[a], q = table[b], t = (u - p.u) / (q.u - p.u);
    return { x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t), ry: Math.atan2(q.x - p.x, q.z - p.z) };
  };
  const ringGeo = (w, off = 0) => {
    const pos = [], idx = [];
    table.forEach((p, i) => { const q = at(p.u + 0.01), nx = Math.cos(q.ry), nz = -Math.sin(q.ry); pos.push(p.x + nx * (off - w / 2), 0, p.z + nz * (off - w / 2), p.x + nx * (off + w / 2), 0, p.z + nz * (off + w / 2)); if (i < 720) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const strip = (w, off, m, y) => { const o = mesh(ringGeo(w, off), m, 0, y, 0); o.material.side = THREE.DoubleSide; o.castShadow = false; s.add(o); return o; };
  strip(3, 0, G.wiped(new THREE.MeshStandardMaterial({ color: '#5fa0e0', roughness: 0.15, emissive: '#234a86', emissiveIntensity: 0.5 }), r.wipe, false), 0.07);
  for (const off of [-0.75, 0.75]) { strip(0.16, off, new THREE.MeshStandardMaterial({ color: '#b9c6dd', metalness: 0.3, roughness: 0.35 }), 0.27); }
  const plank = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.14, 0.5), mat('#8a5a3a'), 60), po = new THREE.Object3D();
  for (let i = 0; i < 60; i++) { const p = at(i / 60 * len); po.position.set(p.x, 0.16, p.z); po.rotation.y = p.ry; po.updateMatrix(); plank.setMatrixAt(i, po.matrix); }
  plank.receiveShadow = true; s.add(plank);

  // ----- the village that is a wind-up train -----
  const cars = [], gap = 2.9;
  const colors = ['#e2483d', '#3f7fd0', '#f0b030', '#4fa85a'];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); s.add(g);
    const win = mat('#ffd978', { emissive: '#ffb53d', emissiveIntensity: 1.1 }), fake = new THREE.Group(), real = new THREE.Group(), c = colors[i];
    fake.add(box(2, 0.3, 2.4, '#5d6a86', 0, 0.45, 0), box(1.7, 1.6, 2, ['#8d7a94', '#7a86a8', '#94806f', '#6f8a8d'][i], 0, 1.4, 0), turn(cyl(0.02, 1.62, 1.2, '#46507a', 0, 2.8, 0, 4), 0, Math.PI / 4, 0), box(0.35, 0.9, 0.35, '#5d5470', 0.5, 2.9, 0.4));
    for (const x of [-0.86, 0.86]) for (const z of [-0.5, 0.5]) fake.add(box(0.04, 0.5, 0.42, win, x, 1.5, z));
    if (i === 0) real.add(box(1.7, 0.5, 2.5, '#2d3338', 0, 0.75, 0), turn(cyl(0.72, 0.72, 1.6, c, 0, 1.6, 0.45, 20), Math.PI / 2, 0, 0), box(1.7, 1.9, 0.95, c, 0, 1.9, -0.72), box(1.95, 0.18, 1.2, '#f0b030', 0, 2.94, -0.72), cyl(0.3, 0.2, 0.75, '#f0b030', 0, 2.55, 0.8), ball(0.24, '#fff3b0', 0, 1.6, 1.3));
    else real.add(box(1.7, 1.1, 2.4, c, 0, 1.25, 0), box(1.9, 0.18, 2.6, '#fff3d6', 0, 1.85, 0), ball(0.45, colors[(i + 1) % 4], -0.3, 2.2, 0.5), box(0.7, 0.7, 0.7, colors[(i + 2) % 4], 0.3, 2.2, -0.5));
    for (const x of [-0.85, 0.85]) for (const z of [-0.75, 0.75]) real.add(turn(cyl(0.42, 0.42, 0.18, '#2d3338', x, 0.68, z, 18), 0, 0, Math.PI / 2), turn(cyl(0.2, 0.2, 0.2, '#f0b030', x, 0.68, z, 12), 0, 0, Math.PI / 2));
    r.pair('train', fake, real, { parent: g });
    const solid = r.round(0, 0, 1.35);
    cars.push({ g, solid });
  }
  const wind = new THREE.Group(); wind.position.set(-1.15, 1.65, -0.3); wind.rotation.y = Math.PI; cars[0].g.add(wind);
  const sails = group(turn(cyl(0.08, 0.08, 0.6, '#5b4a3a', 0, 0, 0), 0, 0, Math.PI / 2)), windKey = group(turn(cyl(0.1, 0.1, 0.7, chrome(), 0, 0, 0), 0, 0, Math.PI / 2));
  for (let i = 0; i < 4; i++) sails.add(turn(box(0.06, 1.25, 0.36, '#e6e0f0', 0.3, Math.cos(i * Math.PI / 2) * 0.7, Math.sin(i * Math.PI / 2) * 0.7), i * Math.PI / 2, 0, 0));
  for (const z of [-0.45, 0.45]) windKey.add(turn(mesh(new THREE.TorusGeometry(0.36, 0.13, 8, 20), chrome(), 0.42, 0, z), 0, Math.PI / 2, 0));
  r.pair('train', sails, windKey, { parent: wind });
  const HOME = gap * 1.5;
  let u = HOME, running = false, solved = false, hasCargo = false;
  const setTrain = v => { u = v; cars.forEach((c, i) => { const p = at(u - i * gap); c.g.position.set(p.x, 0, p.z); c.g.rotation.y = p.ry; c.solid.x = p.x; c.solid.z = p.z; }); };
  setTrain(HOME);
  r.use(cars[0].g, [-0.4, 1.6, -0.2], [2.9, 2.8, 2.4], () => running || r.hasKey || r.done || hasCargo ? '' : r.shown('train') ? 'Wind up the train' : 'Turn the little windmill', () => {
    running = true;
    const a = wind.rotation.x;
    r.tween(1.5, t => { wind.rotation.x = a + t * 12; });
    for (let i = 0; i < 12; i++) G.sfx.tone(700 + i * 40, 0.03, { type: 'square', vol: 0.06, at: i * 0.12 });
    r.after(1.6, solved ? fullLap : bonk);
  });
  const chug = (from, to, sec, done, ease = t => t) => { let n = 0; r.tween(sec, t => { setTrain(lerp(from, to, ease(t))); const k = Math.floor(Math.abs(u - from) / 1.4); if (k !== n) { n = k; G.sfx.hiss(0.09, 500, 0.12); } }, done); };
  const bonk = () => {
    G.say('The whole village rolls away down the river!');
    let stop = HOME;
    while (stop < len / 2) { const p = at(stop + 1.4); if (Math.abs(p.x - 13) < 1.9 && Math.abs(p.z + 0.4) < 1.9) break; stop += 0.05; }
    chug(HOME, stop, 2.2, () => {
      G.sfx.tone(150, 0.25, { to: 80, type: 'square', vol: 0.14 });
      G.say('Bonk! The three square mountains are in the way.', 6);
      chug(stop, HOME, 2.8, () => { running = false; }, smooth);
    }, t => t * t);
  };
  const fullLap = () => {
    G.say('Off goes the village, past the mountains...');
    chug(HOME, HOME + len, 11, () => {
      setTrain(HOME); running = false; hasCargo = true;
      r.reveal('train', 0.2); r.reveal('track', 0.2);
      G.sfx.good(); G.say('It is a wind-up train! And it brought something gold out of the dark cave.', 6);
    }, t => t);
    r.after(8, () => { cargo.visible = true; });
  };
  const cargo = G.keyModel(); cargo.position.set(0, 3.7, 0); cargo.visible = false; cars[1].g.add(cargo);
  r.use(cars[1].g, [0, 2.8, 0], [2.4, 3.2, 2.6], () => hasCargo ? 'Take the key' : '', () => { hasCargo = false; cargo.visible = false; r.hasKey = true; G.sfx.good(); G.showPlace(); G.say('A key! Take it back to where you came in.'); }, 6);

  // ----- three square mountains, which are toy blocks -----
  const blocks = [0, 1, 2].map(i => {
    const z = -9.2 + i * 4.4, g = r.put(new THREE.Group(), 13, 0, z), spin = new THREE.Group(); g.add(spin);
    const face = (k, bg, line, border, noisy) => new THREE.MeshStandardMaterial({ roughness: 0.8, emissive: '#ffffff', emissiveIntensity: noisy ? 0.32 : 0, map: picture(256, 256, c => {
      c.fillStyle = bg; c.fillRect(0, 0, 256, 256);
      if (noisy) for (let n = 0; n < 60; n++) { c.fillStyle = ['#3f4c78', '#55648f', '#4b5a86'][n % 3]; c.beginPath(); c.moveTo(rand(0, 256), rand(0, 256)); c.lineTo(rand(0, 256), rand(0, 256)); c.lineTo(rand(0, 256), rand(0, 256)); c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1; }
      if (border) { c.strokeStyle = border; c.lineWidth = 22; c.strokeRect(11, 11, 234, 234); }
      c.strokeStyle = line; c.lineWidth = noisy ? 11 : 13; c.lineJoin = 'round'; c.beginPath(); SHAPES[names[k]].forEach(([x, y]) => c.lineTo(128 + x * 74, 128 - y * 74)); c.closePath(); if (!noisy) { c.fillStyle = border; c.fill(); } c.stroke();
    }) });
    const sides = make => { const o = []; o[1] = make(0); o[5] = make(1); o[0] = make(2); o[4] = make(3); o[2] = o[3] = null; return o; };
    const rm = sides(k => { const m = face(k, '#4a5882', '#eaf2ff', null, true); m.emissiveMap = m.map; return m; }), wm = sides(k => face(k, '#fbe8c6', '#7a4a2b', ['#e2483d', '#3f7fd0', '#4fa85a', '#f0b030'][k], false));
    rm[2] = rm[3] = mat('#4a5882'); wm[2] = wm[3] = mat('#fbe8c6');
    const peak = group(mesh(new THREE.BoxGeometry(3.6, 3.6, 3.6), rm, 0, 1.8, 0), turn(cone(2.6, 2.6, '#4a5882', 0, 4.8, 0, 4), 0, Math.PI / 4, 0), turn(cone(1.35, 1.36, '#eaf2ff', 0, 5.5, 0, 4), 0, Math.PI / 4, 0), rock(0.6, '#55648f', 1.6, 3.5, 1.5, 0), rock(0.5, '#3f4c78', -1.5, 3.6, 1.6, 0));
    r.pair('blocks', peak, group(mesh(new THREE.BoxGeometry(3.6, 3.6, 3.6), wm, 0, 1.8, 0)), { parent: spin });
    const b = { g, spin, k: start[i], angle: start[i] * Math.PI / 2, solid: r.block(13, z, 3.7, 3.7) };
    spin.rotation.y = b.angle;
    r.use(g, [0, 2.2, 0], [3.9, 4.4, 3.9], () => solved || running || b.right ? '' : 'Turn the square mountain', () => {
      if (b.busy || b.right) return;
      b.busy = true; b.k = (b.k + 1) % 4;
      const a = b.angle; b.angle += Math.PI / 2;
      G.sfx.hiss(0.5, 180, 0.5, 120);
      r.tween(0.5, t => { spin.rotation.y = lerp(a, b.angle, smooth(t)); g.position.y = Math.sin(t * Math.PI) * 0.15; }, () => {
        b.busy = false;
        if (b.k !== goal[i]) return;
        b.right = true; G.tick(i); G.sfx.spot();   // the right picture stays put
        if (blocks.every(q => q.right)) opened(); else G.say(`Clunk! The ${names[b.k]} is right. This mountain is done.`);
      });
      if (!turned) { turned = true; G.say('The mountain slides round. There is a different picture on each side.'); }
    }, 6);
    return b;
  });
  let turned = false;
  r.blocks = blocks;
  const opened = () => {
    solved = true; G.note();
    G.sfx.good(); r.reveal('blocks', 0.3);
    G.say('All three match! They are toy blocks, and they hop out of the way.', 6);
    blocks.forEach((b, i) => r.after(1.2 + i * 0.3, () => { G.sfx.pop(); r.tween(0.7, t => { b.g.position.x = lerp(13, 18, smooth(t)); b.g.position.y = Math.sin(t * Math.PI) * 2.4; b.solid.x = b.g.position.x; }); }));
  };

  // ----- the cliff with a cave: a bed -----
  const bedX = -15.6, bedZ = -5.5, cave = new THREE.MeshBasicMaterial({ color: '#070a18' });
  const cliff = new THREE.Group(), bed = new THREE.Group();
  for (const g of [cliff, bed]) g.position.set(bedX, 0, bedZ);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) cliff.add(turn(rock(rand(1.8, 2.4), ['#46557f', '#52628f', '#3d4a72'][(i + j) % 3], 4 - j * 3.6 + rand(-0.4, 0.3), 6 + rand(-0.3, 0.5) + j * 0.8, i * 2 - 11, 0), i, j, i * 2));
  for (let i = 0; i < 6; i++) for (const e of [-1, 1]) cliff.add(turn(rock(rand(1.2, 1.7), '#46557f', 3.9 - (i % 2) * 0.5, 0.6 + Math.floor(i / 2) * 2, e * (10.6 - (i % 2)), 0), i, i, 0));
  cliff.add(box(8.6, 2.6, 22, '#3d4a72', 0, 5.9, 0));
  for (let i = 0; i < 9; i++) cliff.add(size(ball(1.7, '#dfe8ff', 3.2 - (i % 3) * 2.6, 7.6, i * 2.6 - 10.4, 9), 1.2, 0.4, 1.3));
  bed.add(box(9.6, 1, 22.6, '#a9693f', 0, 4.4, 0), box(9, 2, 22, '#fff6e6', 0, 5.8, 0), box(9.5, 0.9, 15, '#4f86c6', 0.1, 6.8, 3.6), box(0.5, 3, 15, '#4f86c6', 4.75, 5.8, 3.6), box(9.7, 1, 1.8, '#fff6e6', 0.1, 6.95, -4.4), size(ball(2.6, mat('#ffffff', { flatShading: false }), 0, 7.4, -8), 1.4, 0.42, 0.85), box(9.8, 11, 0.9, '#a9693f', 0, 5.5, -11.5), box(9.8, 7.6, 0.9, '#a9693f', 0, 3.8, 11.4));
  for (let i = 0; i < 7; i++) bed.add(mesh(new THREE.ShapeGeometry(starShape(0.8)), mat('#ffd34d', { side: THREE.DoubleSide }), (i % 3) * 2.8 - 2.8, 7.27, i * 1.9 - 2).rotateX(-Math.PI / 2));
  r.pair('bed', cliff, bed);
  const dark = box(0.1, 4.3, 21.6, cave, -11.7, 2.15, bedZ); dark.castShadow = dark.receiveShadow = false; s.add(dark);
  r.block(-15.8, bedZ, 9.6, 23.2);
  r.use(null, [-11.5, 2, bedZ], [0.8, 4, 9], () => solved && hasCargo || r.hasKey || r.done ? '' : 'Peer into the cave', () => G.say('Something gold is glinting in there, but you cannot reach it. The river runs right past it.'));
  const glint = ball(0.13, new THREE.MeshBasicMaterial({ color: '#ffd34d', toneMapped: false }), -11.55, 0.8, -6, 8); glint.castShadow = false; s.add(glint);

  // ----- odd things -----
  const furry = new THREE.Group(), teddy = new THREE.Group();
  for (const g of [furry, teddy]) { g.position.set(15.6, 0, 11.6); g.rotation.y = -2.3; }
  furry.add(size(ball(3.4, '#6f5a63', 0, 0.4, 0, 14), 1.15, 0.85, 1), size(ball(2.2, '#7d6570', 1.6, 0.6, 1.6, 11), 1, 0.8, 1));
  for (let i = 0; i < 60; i++) { const a = rand(0, 6.28), q = rand(0.1, 1.35); furry.add(turn(cone(0.1, 0.7, '#8d7580', Math.sin(q) * Math.cos(a) * 3.8, 0.5 + Math.cos(q) * 2.85, Math.sin(q) * Math.sin(a) * 3.3, 4), Math.sin(a) * q, 0, -Math.cos(a) * q)); }
  const fur = mat('#c98a4f', { roughness: 1, flatShading: false }), cream = mat('#f3d9a8', { roughness: 1, flatShading: false });
  teddy.add(size(ball(2.2, fur, 0, 2.1, 0), 1, 1.05, 0.95), size(ball(1.4, cream, 0, 2.1, 1.05), 1, 1.1, 0.8), ball(1.7, fur, 0, 5.2, 0.2), size(ball(0.75, cream, 0, 4.8, 1.55), 1.1, 0.85, 0.8), ball(0.24, '#2d2320', 0, 5.05, 2.15), ball(0.17, '#2d2320', -0.6, 5.55, 1.72), ball(0.17, '#2d2320', 0.6, 5.55, 1.72));
  for (const x of [-1, 1]) teddy.add(ball(0.65, fur, x * 1.25, 6.5, 0), size(ball(0.85, fur, x * 2.1, 2.9, 0.7), 0.8, 1.4, 0.9), size(ball(1, fur, x * 1.4, 0.85, 1.9), 0.95, 0.9, 1.4), size(ball(0.6, cream, x * 1.45, 0.95, 3.1), 1, 1, 0.3));
  teddy.add(size(cone(0.45, 0.9, '#e2483d', -0.45, 3.75, 1.65, 4).rotateZ(-Math.PI / 2), 1), size(cone(0.45, 0.9, '#e2483d', 0.45, 3.75, 1.65, 4).rotateZ(Math.PI / 2), 1));
  r.pair('teddy', furry, teddy); r.round(15.6, 11.6, 3.3);
  r.use(null, [15.6, 2, 11.6], [7, 5, 7], () => r.shown('teddy') ? 'Hug the teddy' : 'Pat the furry hill', () => { G.sfx.tone(160, 0.5, { to: 95, type: 'sawtooth', vol: 0.08 }); r.odd('teddy', r.shown('teddy') ? 'Growwwl. Very huggable.' : 'The hill is warm and furry. When you press it, it goes "growwwl", like a squeezed toy.'); }, 5.5);

  const pines = new THREE.Group(), crayons = new THREE.Group();
  for (const g of [pines, crayons]) g.position.set(-14, 0, 12);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, q = i ? 1.1 + (i % 3) * 0.65 : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 6 + (i * 5) % 4, c = ['#e2483d', '#f0b030', '#4fa85a', '#3f7fd0', '#9b5fc0', '#f2874a', '#ef8fb0', '#46b0b5', '#8a5a3a'][i];
    const dull = '#' + new THREE.Color(c).lerp(new THREE.Color('#35507a'), 0.62).getHexString();
    pines.add(cyl(0.48, 0.48, h, dull, x, h / 2, z, 9), cone(0.48, 1.3, dull, x, h + 0.65, z), cone(1, 1.5, '#35507a', x, h * 0.75, z, 6));
    crayons.add(cyl(0.48, 0.48, h, mat(c, { flatShading: false }), x, h / 2, z), cone(0.46, 1.1, mat(c, { flatShading: false }), x, h + 0.55, z, 16), cyl(0.5, 0.5, h * 0.62, mat('#fff3d6', { flatShading: false }), x, h * 0.42, z), cyl(0.51, 0.51, 0.3, '#2d2320', x, h * 0.66, z), cyl(0.51, 0.51, 0.3, '#2d2320', x, h * 0.18, z));
  }
  r.pair('crayons', pines, crayons); r.round(-14, 12, 2.9);
  r.use(null, [-14, 4, 12], [6, 8, 6], () => r.shown('crayons') ? 'Look at the crayons' : 'Look at the straight little wood', () => { G.sfx.click(); r.odd('crayons', 'Nine very straight trees, each a different colour. They are pointy, and a bit waxy.'); }, 5.5);

  const hills = new THREE.Group(), slippers = new THREE.Group();
  for (const g of [hills, slippers]) { g.position.set(-5, 0, 10.4); g.rotation.y = 0.5; }
  for (const x of [-1.5, 1.5]) {
    hills.add(size(ball(1.6, '#3f638c', x, 0.1, -0.4, 10), 0.8, 0.95, 1.6)); for (let i = 0; i < 5; i++) hills.add(cone(0.22, 0.8, '#2f4f77', x + rand(-0.5, 0.5), 1.4, rand(-1.6, 0.8), 5));
    slippers.add(size(ball(1.3, mat('#f2f2ee', { flatShading: false }), x, 0.2, 0), 0.95, 0.22, 2), size(ball(1.25, mat('#8fd0c0', { flatShading: false }), x, 0.45, -1), 0.95, 0.85, 1.25), ball(0.42, '#ffffff', x, 1.55, -1.4));
    for (const q of [-0.45, 0.45]) slippers.add(size(ball(0.5, mat('#8fd0c0', { flatShading: false }), x + q, 1.7, -0.7), 0.4, 1.3, 0.3));
  }
  r.pair('slippers', hills, slippers); r.round(-5, 10.2, 2.7);
  r.use(null, [-5, 1, 10.2], [5.4, 2.4, 5], () => r.shown('slippers') ? 'Look at the bunny slippers' : 'Look at the twin hills', () => { G.sfx.click(); r.odd('slippers', 'Two hills, exactly the same, one left and one right. They smell faintly of feet.'); });

  const books = new THREE.Group(), stripes = new THREE.Group();
  for (const g of [books, stripes]) g.position.set(3, 0, -16.4);
  let bx = -7;
  for (let i = 0; bx < 7; i++) {
    const w = 1 + (i * 7 % 5) * 0.17, h = 4.6 + (i * 3 % 4) * 0.55, c = ['#e2483d', '#3f7fd0', '#f0b030', '#4fa85a', '#9b5fc0', '#f2874a'][i % 6], dull = '#' + new THREE.Color(c).lerp(new THREE.Color('#42527e'), 0.8).getHexString();
    stripes.add(box(w, h, 2.8, dull, bx + w / 2, h / 2, 0), rock(0.6, '#55648f', bx + w / 2, h, 0.6, 0));
    books.add(box(w - 0.06, h, 2.8, c, bx + w / 2, h / 2, 0), box(w - 0.02, 0.3, 2.84, '#fff3d6', bx + w / 2, h * 0.82, 0), box(w - 0.02, 0.3, 2.84, '#fff3d6', bx + w / 2, h * 0.2, 0));
    bx += w;
  }
  r.pair('books', stripes, books); r.block(3, -16.4, 14.8, 3);
  r.use(null, [3, 2.2, -16.2], [14.4, 4.4, 3.2], () => r.shown('books') ? 'Look at the books' : 'Look at the stripy cliff', () => { G.sfx.click(); r.odd('books', 'The cliff has writing down its side: "How to Train Your Hamster, Volume 4".'); }, 5.5);

  const boulder = r.put(new THREE.Group(), 8.6, 1.5, 8.2);
  const dots = new THREE.MeshStandardMaterial({ roughness: 0.5, map: picture(512, 256, c => { ['#e2483d', '#fff6e6', '#3f7fd0', '#fff6e6', '#f0b030', '#fff6e6'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 512 / 6, 0, 86, 256); }); }) });
  r.pair('ball', group(mesh(new THREE.SphereGeometry(1.5, 14, 10), '#56658f')), group(mesh(new THREE.SphereGeometry(1.5, 30, 20), dots)), { parent: boulder });
  const ballSolid = r.round(8.6, 8.2, 1.5), roll = { x: 0, z: 0 };
  r.use(boulder, [0, 0, 0], [3.2, 3.2, 3.2], () => r.shown('ball') ? 'Kick the ball' : 'Push the round boulder', () => {
    const p = G.player.pos, d = Math.hypot(boulder.position.x - p.x, boulder.position.z - p.z) || 1;
    roll.x = (boulder.position.x - p.x) / d * 7; roll.z = (boulder.position.z - p.z) / d * 7;
    G.sfx.tone(190, 0.2, { to: 110, vol: 0.3 });
    r.odd('ball', 'Boing! The boulder weighs almost nothing. It bounces.');
  });

  // ----- the way out: a standing stone that is far too flat -----
  const slab = group(box(4.6, 9.6, 0.7, '#5c6a94', 0, 4.8, 0), box(4, 1, 0.8, '#6d7ba6', 0.2, 9.8, 0), ball(0.3, mat('#e8b23a', { metalness: 0.4, roughness: 0.3, emissive: '#7a5200' }), 1.7, 4, -0.55), box(0.22, 0.5, 0.1, '#0b1020', 1.7, 3.1, -0.37));
  for (let i = 0; i < 9; i++) slab.add(rock(rand(0.4, 0.8), '#46557f', i * 0.65 - 2.6, 0.2, -0.4, 0));
  const door = G.door(5, 10.5, '#5a78c8'); door.rotation.y = Math.PI;
  slab.position.set(2, 0, 17.7); door.position.set(2, 0, 18.6);
  r.pair('door', slab, door); r.block(2, 18.1, 5.6, 1.2);
  let leaving = false;
  r.use(null, [2, 3.5, 17.7], [5.2, 7, 1.2], () => r.done ? G.nextLabel() : r.hasKey ? 'Use the key' : 'Knock on the standing stone', () => {
    if (r.done) { if (!leaving) { leaving = true; r.tween(0.6, t => door.userData.open(t)); G.go(G.next()); } return; }
    if (!r.hasKey) { G.sfx.tone(180, 0.1, { type: 'triangle' }); G.sfx.tone(180, 0.1, { type: 'triangle', at: 0.2 }); return r.odd('door', 'Knock knock. That is not stone, it is painted wood. It has a keyhole.'); }
    r.askWhat('The key turns. All the crickets stop. "Well, well. So what am I, really?"', ['A toy shop', 'A bedroom', 'A camp site', 'A space station'], 'A bedroom',
      'Somewhere, a cricket sniggers. "Nope! Who sleeps under stars like those?"', () => {
        r.hasKey = false; lit = true; charged = false;
        G.say('"Fine. Lights on." The night sky was a bedroom all along!', 7);
        const bg = new THREE.Color('#ffe4bd'), f0 = s.fog.color.clone(), a0 = sky.color.clone(), b0 = sky.groundColor.clone(), d0 = sun.color.clone();
        r.tween(3, t => { s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.009, 0.002, t); sky.color.copy(a0).lerp(new THREE.Color('#fff4e0'), t); sky.groundColor.copy(b0).lerp(new THREE.Color('#d49a8c'), t); sun.color.copy(d0).lerp(new THREE.Color('#fff0d0'), t); sun.intensity = lerp(0.3, 0.5, t); });
      });
  }, 6);

  const curtains = group(box(0.3, 8, 8, '#ffffff', 0, 0, 0), box(0.4, 7.2, 3.4, mat('#22336b', { emissive: '#22336b', emissiveIntensity: 0.5 }), 0, 0, -1.9), box(0.4, 7.2, 3.4, mat('#22336b', { emissive: '#22336b', emissiveIntensity: 0.5 }), 0, 0, 1.9), turn(cyl(0.16, 0.16, 13, '#a9693f', -0.6, 4.7, 0), Math.PI / 2, 0, 0), box(0.6, 9.4, 2.6, '#e8734f', -0.5, 0, -4.9), box(0.6, 9.4, 2.6, '#e8734f', -0.5, 0, 4.9));
  curtains.position.set(20.7, 9.6, 3); r.pair('end', null, curtains);

  // ----- plain hillside things that vanish -----
  [[-7.6, 15.4, 1], [10.6, 15.6, 1.1], [18.2, 5.6, 1.1], [-17.6, 7.6, 0.9], [-9.6, 7.6, 0.7], [18.4, -14.6, 1.2], [-8, -16.2, 1.2], [-3.4, -10.2, 0.8], [5.6, -8, 0.75], [-18, 16.4, 1.2]].forEach(([x, z, k], i) => {
    const g = new THREE.Group(); g.add(cyl(0.22, 0.32, 1.6, '#40406a', 0, 0.7, 0, 7));
    for (let j = 0; j < 3; j++) g.add(cone(1.9 - j * 0.45, 2.2, ['#2c5672', '#326080', '#3a6d8d'][j], 0, 2.1 + j * 1.35, 0, 8));
    g.position.set(x, 0, z); g.scale.setScalar(k); g.rotation.y = i;
    r.pair('tree', g, null, { solids: [r.round(x, z, 0.8 * k, 'fake')] });
  });
  [[5.4, 13.4], [-1.4, 7.4], [12, 4.6], [-7, -2], [5, -13], [0.4, -12.4]].forEach(([x, z], i) => { const g = group(rock(0.8, '#4d5c88', 0, 0.3, 0, 0), rock(0.5, '#5b6a98', 0.8, 0.2, 0.3, 0)); g.position.set(x, 0, z); g.rotation.y = i; r.pair('tree', g, null, { solids: [r.round(x, z, 0.8, 'fake')] }); });

  // Grass, which stays as carpet
  const onRiver = (x, z) => { const q = Math.hypot((x - C.x) / C.a, (z - C.z) / C.b); return Math.abs(q - 1) < 0.2; };
  for (const inside of [false, true]) G.scatter(r, new THREE.ConeGeometry(0.075, 0.5, 3).translate(0, 0.2, 0), new THREE.MeshStandardMaterial({ roughness: 1 }), 6500, o => {
    const x = rand(-20, 20), z = rand(-18, 18);
    if (onRiver(x, z) || x < -11) if (onRiver(x, z) || z < 6) return false;
    o.position.set(x, 0, z); o.rotation.set(rand(-0.25, 0.25), rand(0, 6), rand(-0.25, 0.25));
    return inside ? ['#d97a8a', '#c8697b', '#e08a97'][Math.floor(Math.random() * 3)] : ['#4a7a9a', '#3f6b90', '#5488a4'][Math.floor(Math.random() * 3)];
  }, inside);
  const flies = [];
  for (let i = 0; i < 22; i++) { const f = ball(0.045, new THREE.MeshBasicMaterial({ color: '#ffe98a', toneMapped: false, transparent: true }), 0, 0, 0, 6); f.castShadow = false; f.userData = { x: rand(-10, 17), z: rand(-14, 15), o: rand(0, 60) }; s.add(f); flies.push(f); }

  // ----- every frame -----
  r.start = () => { const chirp = () => { if (G.room !== r) return; if (!r.done && !G.paused) for (let i = 0; i < 4; i++) G.sfx.tone(4100, 0.045, { vol: 0.018, at: i * 0.075 }); setTimeout(chirp, rand(700, 1700)); }; chirp(); };
  const white = new THREE.Color('#fff4d2'), grey = new THREE.Color('#aeb9d6');
  r.ticks.push((dt, T) => {
    bright += ((lit ? 1 : 0) - bright) * Math.min(1, dt * 9);
    glow += ((charged ? 1 : 0) - glow) * Math.min(1, dt * 3);
    moonLight.intensity = bright * (r.done ? 0.75 : 0.9);
    moonMat.emissiveIntensity = paperMat.emissiveIntensity = 0.03 + bright * 0.9;
    moonMat.color.copy(grey).lerp(white, bright);
    sky.intensity = 0.62 - glow * 0.14;
    glowStar.opacity = 0.02 + glow * 0.98 + (r.done ? 0.3 : 0); glowLine.opacity = glow * 0.55;
    dimStar.color.set('#c9d6ff').multiplyScalar(1 - bright * 0.45 - glow * 0.4);
    if (r.done) dimStar.color.set('#eaffc9');
    cord.rotation.z = Math.sin(T * 0.9) * 0.012;
    if (!running) sails.rotation.x += dt * 0.35;
    cargo.rotation.y = T; glint.visible = !solved || !(cargo.visible || r.hasKey || r.done); glint.scale.setScalar(0.7 + Math.sin(T * 4) * 0.5);
    if (Math.hypot(roll.x, roll.z) > 0.05) {
      const p = { x: boulder.position.x + roll.x * dt, z: boulder.position.z + roll.z * dt }, q = { ...p };
      for (const c of r.solids) if (c.on && c !== ballSolid) push(p, c, 1.5);
      p.x = clamp(p.x, -18.4, 18.4); p.z = clamp(p.z, -16.4, 16.4);
      if (Math.abs(p.x - q.x) > 0.001) roll.x *= -0.7; if (Math.abs(p.z - q.z) > 0.001) roll.z *= -0.7;
      boulder.position.x = ballSolid.x = p.x; boulder.position.z = ballSolid.z = p.z;
      boulder.rotation.x += roll.z * dt / 1.5; boulder.rotation.z -= roll.x * dt / 1.5;
      roll.x *= 1 - dt * 0.9; roll.z *= 1 - dt * 0.9;
    }
    flies.forEach(f => { const d = f.userData, t = T * 0.4 + d.o; f.position.set(d.x + Math.sin(t) * 2, 1.4 + Math.sin(t * 1.7) * 0.8, d.z + Math.cos(t * 1.2) * 2); f.visible = !r.done && f.position.distanceTo(G.camera.position) > 3; f.material.opacity = 0.5 + Math.sin(T * 3 + d.o) * 0.5; });
  });

  r.shown = n => r.pairs.some(p => p.name === n && p.shown);
  r.hello = 'Outside at last. Quiet hills, and a very bright moon.';
  r.next = () => {
    const [front, second] = cars.map(c => c.g.position);
    if (r.done) return ['Go through the door', 'The door is where you came in.', [2, 5, 17.6]];
    if (r.hasKey) return ['Take the key to the flat stone', 'The flat stone is where you came in. It has a keyhole.', [2, 5, 17.6]];
    if (hasCargo) return ['Take the key', 'It is floating over the second carriage.', [second.x, 4.6, second.z]];
    if (running) return ['Watch the village go', 'Off it goes!'];
    if (solved) return ['Turn the little windmill', 'It is on the side of the front house. Nothing is in the way now.', [front.x, 4.2, front.z]];
    if (looked) { const b = blocks.find(b => !b.right); return ['Match the mountains to these', 'Turn each square mountain until it shows its picture. The first one is on the left.', [11, 4.2, b.g.position.z]]; }
    if (charged) return ['Look at the star pictures', 'Look up at the glowing green stars.', [3, 12, -18.6]];
    return ['Turn off the moon', 'A silver thread hangs down from the moon. Pull it.', [0, 3.6, -4]];
  };
  return r;
};
