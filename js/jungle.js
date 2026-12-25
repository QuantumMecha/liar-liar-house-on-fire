// Looks like a jungle. Is really a bathroom, and you are about as tall as a toothbrush.

G.rooms.jungle = () => {
  const r = new Room({ id: 'jungle', name: 'Room 1', x: 18, z: 15, spawn: [0, 10.5] });
  r.really = 'Bathroom'; r.truth = '"Rats. You got me." The jungle was a bathroom all along!';
  const s = r.scene, H = 20;
  const pond = { x: -7, z: -6, w: 6, d: 4, r: 2.6 };
  const edge = (x, z) => {   // distance to the pond's edge, minus means inside
    const qx = Math.abs(x - pond.x) - pond.w + pond.r, qz = Math.abs(z - pond.z) - pond.d + pond.r;
    return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - pond.r;
  };
  r.heightAt = (x, z) => -2.6 * smooth(clamp(-edge(x, z) / 1.7, 0, 1));

  // ----- light -----
  s.background = new THREE.Color('#8fbf8a');
  s.fog = new THREE.FogExp2('#8fbf8a', 0.012);
  const sky = new THREE.HemisphereLight('#e6ffd0', '#3b5a2a', 0.75);
  const sun = G.sun(s, '#fff0b8', 1.15, 10, 34, 14, 27);
  s.add(sky);

  // ----- walls and floor, costume and real -----
  const jungleWall = w => new THREE.MeshBasicMaterial({ map: picture(1024, 512, (c, a, b) => {
    const g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, '#2f6b3a'); g.addColorStop(0.55, '#7fb67c'); g.addColorStop(1, '#3f7a41');
    c.fillStyle = g; c.fillRect(0, 0, a, b);
    for (let l = 0; l < 3; l++) {
      c.fillStyle = ['#6aa56b', '#4c8a51', '#2f6a3a'][l];
      for (let i = 0; i < 16; i++) { const x = (i * 71 + l * 37) % a, tw = 8 + l * 7; c.fillRect(x, 0, tw, b); c.beginPath(); c.ellipse(x, 40 + (i * 53) % 90, 80, 46, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + 30, b - 10, 60, 40 + l * 12, 0, 0, 7); c.fill(); }
    }
  }), toneMapped: false, fog: false });
  const tiles = (w, h, a, b, line, n = 4) => new THREE.MeshStandardMaterial({ roughness: 0.3, map: picture(512, 512, (c, W) => {
    const k = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = line; c.fillRect(i * k, j * k, k, k); c.fillStyle = (i + j) % 2 ? a : b; c.beginPath(); c.roundRect(i * k + 3, j * k + 3, k - 6, k - 6, 8); c.fill(); }
  }, [w / 8, h / 8]) });
  G.shell(r, H, jungleWall, new THREE.MeshBasicMaterial({ color: '#2f6b3a', toneMapped: false, fog: false }), false, 0.12);
  G.shell(r, H, w => tiles(w, H, '#bfe3e6', '#cdebec', '#f7fbfa'), new THREE.MeshStandardMaterial({ color: '#fffdf5' }), true);

  const ground = (step, lift, only) => {
    const g = new THREE.PlaneGeometry(40, 34, 40 / step, 34 / step).rotateX(-Math.PI / 2), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, r.heightAt(p.getX(i), p.getZ(i)) + lift);
    if (only) {
      const keep = [], idx = g.index.array;
      for (let i = 0; i < idx.length; i += 3) if ([0, 1, 2].every(k => edge(p.getX(idx[i + k]), p.getZ(idx[i + k])) < 0.25)) keep.push(idx[i], idx[i + 1], idx[i + 2]);
      g.setIndex(keep);
    }
    g.computeVertexNormals();
    return g;
  };
  const soil = ground(0.5, 0), sp = soil.attributes.position, col = [];
  const c1 = new THREE.Color(), c2 = new THREE.Color('#5d9442'), mud = new THREE.Color('#6d5a35');
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), z = sp.getZ(i);
    c1.set('#79ad4c').lerp(c2, 0.5 + 0.5 * Math.sin(x * 0.7) * Math.cos(z * 0.9 + x * 0.3)).lerp(mud, clamp(1 - edge(x, z) / 0.9, 0, 1));
    col.push(c1.r, c1.g, c1.b);
  }
  soil.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const flat = o => { o.castShadow = false; s.add(o); return o; };
  flat(mesh(soil, G.wiped(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), r.wipe, false)));
  const tiled = ground(0.5, 0.03), tp = tiled.attributes.position;
  for (let i = 0; i < tp.count; i++) if (edge(tp.getX(i), tp.getZ(i)) < 0.1) tp.setY(i, tp.getY(i) - 0.7);   // out of the bath's way
  flat(mesh(tiled, G.wiped(tiles(40, 34, '#f3efe6', '#4d7f94', '#d9d4c8', 4), r.wipe, true)));

  // The bath hiding under the pond
  flat(mesh(ground(0.25, 0.07, true), G.wiped(china(), r.wipe, true)));
  const rimPath = new THREE.Path();
  const shapeOf = (P, grow) => {
    const w = pond.w + grow, d = pond.d + grow, k = pond.r + grow;
    P.moveTo(-w + k, -d); P.lineTo(w - k, -d); P.absarc(w - k, -d + k, k, -Math.PI / 2, 0); P.lineTo(w, d - k); P.absarc(w - k, d - k, k, 0, Math.PI / 2);
    P.lineTo(-w + k, d); P.absarc(-w + k, d - k, k, Math.PI / 2, Math.PI); P.lineTo(-w, -d + k); P.absarc(-w + k, -d + k, k, Math.PI, Math.PI * 1.5);
    return P;
  };
  const rimShape = shapeOf(new THREE.Shape(), 0.55);
  rimShape.holes.push(shapeOf(rimPath, -0.05));
  const rim = mesh(new THREE.ExtrudeGeometry(rimShape, { depth: 0.22, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, curveSegments: 14 }).rotateX(-Math.PI / 2), china());
  rim.position.set(pond.x, 0, pond.z);
  const banks = new THREE.Group();
  banks.position.set(pond.x, 0, pond.z);
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2;
    let q = 3; while (edge(pond.x + Math.cos(a) * q, pond.z + Math.sin(a) * q) < 0.35) q += 0.1;
    banks.add(turn(rock(rand(0.25, 0.5), ['#8b9284', '#7a8275', '#9aa08d'][i % 3], Math.cos(a) * q, 0.05, Math.sin(a) * q, 0), i, i * 2, 0));
  }
  for (const [x, z] of [[2, 4.2], [2.6, 4.4], [5.6, 3.4], [-3.4, 4.5], [5.9, 2.9]]) banks.add(cyl(0.04, 0.06, 2.4, '#5d8a3a', x, 1.2, z, 5), cyl(0.14, 0.14, 0.6, '#6d4426', x, 2.3, z, 7));
  r.pair('bath', banks, rim);

  // Water in the pond
  const water = mesh(new THREE.ShapeGeometry(shapeOf(new THREE.Shape(), 0), 14).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#3fa3b5', transparent: true, opacity: 0.66, roughness: 0.12, depthWrite: false }), pond.x, -0.4, pond.z);
  water.castShadow = false;
  s.add(water);
  const pondWall = { on: true, when: 'both', fn: (p, rad) => {
    const d = edge(p.x, p.z);
    if (d >= rad * 0.6) return;
    const e = 0.05, gx = edge(p.x + e, p.z) - d, gz = edge(p.x, p.z + e) - d, n = Math.hypot(gx, gz) || 1;
    p.x += gx / n * (rad * 0.6 - d); p.z += gz / n * (rad * 0.6 - d);
  } };
  r.solids.push({ on: true, when: 'both', fn: (p, rad) => {
    const d = edge(p.x, p.z);
    if (d >= rad * 0.6) return;
    const e = 0.05, gx = edge(p.x + e, p.z) - d, gz = edge(p.x, p.z + e) - d, n = Math.hypot(gx, gz) || 1;
    p.x += gx / n * (rad * 0.6 - d); p.z += gz / n * (rad * 0.6 - d);
  } });

  // ----- the waterfall and its two flowers -----
  const cliff = new THREE.Group();
  cliff.position.set(-16, 0, -4.4);
  for (let y = 0; y < 5; y++) for (let i = 0; i < 6; i++)
    cliff.add(turn(size(rock(1.9, ['#7f8878', '#6f7a6c', '#8f9684', '#64705f'][(i + y) % 4], rand(-0.4, 0.4) - y * 0.12, y * 2.1 + 0.6, i * 2.55 - 6.4 + (y % 2)), 1.1, 0.85, 1), i, y * 2 + i, 0));
  for (let i = 0; i < 10; i++) cliff.add(rock(rand(0.7, 1.2), '#5f9a45', rand(-0.6, 0.9), 10.4 + rand(-0.4, 0.4), i * 1.4 - 6.4));
  const pillar = group(box(3.6, 11, 14.6, new THREE.MeshStandardMaterial({ roughness: 0.3, map: tiles(14, 11, '#4d9aa8', '#5aa8b5', '#e9f5f5').map }), 0, 5.5, 0));
  pillar.position.copy(cliff.position);
  r.pair('taps', cliff, pillar);
  r.block(-16.2, -4.4, 4.4, 14.8);

  const FX = -12.7, FZ = -6, TOP = 9.2;
  const fallTex = picture(256, 256, (c, a, b) => {
    c.fillStyle = '#bfe9f0'; c.fillRect(0, 0, a, b);
    for (let i = 0; i < 90; i++) { c.fillStyle = ['#ffffffcc', '#8fd0e0cc', '#e4f8fbcc'][i % 3]; const x = Math.random() * a, y = Math.random() * b, l = rand(30, 120); c.fillRect(x, y, rand(2, 8), l); c.fillRect(x, y - b, 4, l); }
  }, [1, 1.4]);
  const fall = mesh(new THREE.CylinderGeometry(1.9, 2.1, TOP, 18, 1, true, 0.25, Math.PI - 0.5).translate(0, -TOP / 2, 0),
    new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), FX - 1.7, TOP, FZ);
  fall.castShadow = false;
  const stream = mesh(new THREE.CylinderGeometry(0.62, 0.55, 8, 14).translate(0, -4, 0), new THREE.MeshStandardMaterial({ color: '#c9eef5', transparent: true, opacity: 0.75, roughness: 0.1 }), FX + 0.2, 7.6, FZ);
  const fallBox = group(fall), streamBox = group(stream);
  r.pair('taps', fallBox, streamBox);
  const spout = group(tube([[-1.8, 0, 0], [0.6, 0.3, 0], [2, 0, 0], [2.15, -1.2, 0]], 0.75, chrome()), turn(cyl(1.3, 1.3, 0.4, chrome(), -1.7, 0, 0), 0, 0, Math.PI / 2));
  spout.position.set(FX - 1.9, 8.7, FZ);
  r.pair('taps', null, spout);
  const spray = [];
  for (let i = 0; i < 14; i++) { const b = ball(0.3, new THREE.MeshBasicMaterial({ color: '#f4feff', transparent: true, opacity: 0.8 }), 0, 0, 0, 8); b.castShadow = false; b.userData.o = Math.random() * 6; s.add(b); spray.push(b); }

  // Two flowers, which are the taps
  [['#e8432f', 0.2], ['#3c74e0', 2.3]].forEach(([color, z]) => {
    const spin = new THREE.Group(); spin.position.set(-13.35, 2, z);
    s.add(spin);
    const petals = new THREE.Group();
    for (let i = 0; i < 4; i++) petals.add(turn(size(ball(0.5, color, 0, Math.cos(i * Math.PI / 2) * 0.62, Math.sin(i * Math.PI / 2) * 0.62), 0.35, 1, 1), 0, 0, 0));
    petals.add(size(ball(0.36, '#ffd84a', 0.2, 0, 0), 0.7, 1, 1));
    const handle = group(turn(cyl(0.3, 0.42, 0.9, chrome(), -0.2, 0, 0), 0, 0, Math.PI / 2), turn(cyl(0.17, 0.17, 1.9, chrome(), 0.2, 0, 0), 0, 0, 0), turn(cyl(0.17, 0.17, 1.9, chrome(), 0.2, 0, 0), Math.PI / 2, 0, 0),
      turn(cyl(0.3, 0.3, 0.14, color, 0.32, 0, 0), 0, 0, Math.PI / 2));
    for (const [y, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) handle.add(ball(0.24, chrome(), 0.2, y, q));
    r.pair('taps', petals, handle, { parent: spin });
    r.pair('taps', group(tube([[-0.1, 0, z], [-0.2, -0.8, z + 0.15], [0.1, -2, z]].map(([x, y, q]) => [x - 13.4, y + 2, q]), 0.09, '#4f8f3a'), size(ball(0.4, '#5da043', -13.2, 0.7, z + 0.4), 0.3, 0.7, 1.4)), null);
  });

  // ----- the silver lake standing on its side: a mirror -----
  const mTex = picture(640, 720, c => {
    const g = c.createLinearGradient(0, 0, 640, 720);
    [['#dff1f2', 0], ['#9fc6c4', 0.3], ['#eefafa', 0.42], ['#86b3ad', 0.6], ['#c6e2e0', 0.8], ['#7da69d', 1]].forEach(([k, a]) => g.addColorStop(a, k));
    c.fillStyle = g; c.fillRect(0, 0, 640, 720);
  });
  const MX = 8, glass = mesh(new THREE.PlaneGeometry(8, 9), new THREE.MeshStandardMaterial({ map: mTex, roughness: 0.25, emissive: '#ffffff', emissiveMap: mTex, emissiveIntensity: 0.22 }), MX, 5.4, -14.7);
  glass.castShadow = glass.receiveShadow = false; s.add(glass);
  const frameFake = new THREE.Group(); frameFake.position.set(MX, 0, -14.5);
  for (const x of [-4.5, 4.5]) { frameFake.add(cyl(0.5, 0.75, 14, '#6b4a2f', x, 7, 0, 8)); for (let y = 0; y < 7; y++) frameFake.add(rock(rand(0.4, 0.7), '#5f9a45', x + rand(-0.3, 0.3), y * 1.6 + 0.8, 0.3, 0)); }
  for (let i = 0; i < 11; i++) frameFake.add(rock(rand(0.6, 0.95), i % 2 ? '#4e8a3c' : '#6aa84a', i * 0.85 - 4.2, 10.2 + rand(-0.2, 0.3), 0.1, 1), rock(rand(0.35, 0.6), '#8b9284', i * 0.85 - 4.2, 0.6, 0.2, 0));
  const frameReal = group(box(9, 0.5, 0.5, '#f2c14e', 0, 10.1, 0), box(9, 0.5, 0.5, '#f2c14e', 0, 0.7, 0), box(0.5, 9.9, 0.5, '#f2c14e', -4.25, 5.4, 0), box(0.5, 9.9, 0.5, '#f2c14e', 4.25, 5.4, 0));
  frameReal.position.copy(frameFake.position);
  r.pair('mirror', frameFake, frameReal);
  r.block(MX, -14.9, 10, 1.4);

  // ----- four frogs: soap bottles -----
  const log = turn(cyl(0.95, 1.05, 11.5, '#7a5233', 15.6, 0.75, 1.5, 11), Math.PI / 2, 0, 0);
  const shelf = group(box(2.6, 0.35, 11.6, '#e9c793', 15.6, 1.5, 1.5), box(2, 1.35, 0.35, '#d4ac74', 15.6, 0.67, -3.6), box(2, 1.35, 0.35, '#d4ac74', 15.6, 0.67, 6.6));
  r.pair('frogs', log, shelf);
  r.block(15.7, 1.5, 2.6, 11.8);
  const frogs = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.position.set(15.5, 1.68, i * 2.7 - 2.55); g.rotation.y = -Math.PI / 2; s.add(g);
    const skin = ['#6cbb3c', '#3fae7a', '#a3bf3a', '#4a9fc0'][i], label = new THREE.MeshStandardMaterial({ map: picture(256, 256, (c, a) => {
      c.fillStyle = '#fdf3cf'; c.fillRect(0, 0, a, a); c.strokeStyle = '#4a9fc0'; c.lineWidth = 9;
      for (const [x, y, q] of [[104, 146, 46], [168, 108, 30], [130, 66, 17]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.stroke(); } }) });
    const belly = mesh(new THREE.CircleGeometry(0.62, 24), label, 0, 0.88, 1.02);
    const fake = group(size(ball(1, skin, 0, 0.9, 0), 1.05, 0.95, 0.95), size(ball(0.8, skin, 0, 1.75, 0.2), 1.1, 0.7, 0.9), belly);
    for (const x of [-1, 1]) fake.add(ball(0.3, skin, x * 0.48, 2.25, 0.35), ball(0.22, '#fffbe8', x * 0.5, 2.3, 0.5), ball(0.11, '#1c1c1c', x * 0.5, 2.31, 0.69), size(ball(0.5, skin, x * 0.95, 0.35, 0.3), 0.6, 0.6, 1.1), size(ball(0.3, skin, x * 0.75, 0.12, 0.95), 1, 0.35, 1.2));
    fake.add(turn(mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 16, Math.PI), '#2b4a1f', 0, 1.72, 0.86), 0.1, 0, Math.PI));
    fake.add(cyl(0.13, 0.13, 0.5, '#fffaf0', 0, 2.5, 0.1), box(0.34, 0.16, 0.9, '#fffaf0', 0, 2.8, 0.35));   // a funny little hat
    const real = group(cyl(0.85, 0.85, 2.6, skin, 0, 1.3, 0, 22), cyl(0.3, 0.6, 0.35, skin, 0, 2.75, 0, 18), cyl(0.2, 0.2, 0.7, '#fffaf0', 0, 3.2, 0), box(0.5, 0.22, 1.2, '#fffaf0', 0, 3.6, 0.3), mesh(new THREE.CylinderGeometry(0.88, 0.88, 1.3, 20, 1, true, -0.75, 1.5), label, 0, 1.35, 0));
    r.pair('frogs', fake, real, { parent: g });
    frogs.push(g);
  }
  const bubbles = [];
  const bubble = g => { const b = ball(rand(0.15, 0.4), mat('#e9fbff', { transparent: true, opacity: 0.45, roughness: 0.05, flatShading: false }), 14.2, 4.4, g.position.z + rand(-0.4, 0.4), 12); b.castShadow = false; b.userData = { v: rand(1, 2), life: 0 }; s.add(b); bubbles.push(b); };

  // ----- vines that are a shower curtain -----
  const CX = -4.2, vines = new THREE.Group(), cloth = new THREE.Group();
  vines.position.set(CX, 0, -15.4); cloth.position.copy(vines.position);
  for (let i = 0; i < 26; i++) {
    const z = i * 0.225 + 0.2;
    vines.add(cyl(0.07, 0.09, 9.6, i % 2 ? '#3f7d34' : '#558f3e', Math.sin(i * 1.3) * 0.18, 5, z, 5));
    for (let y = 0; y < 5; y++) vines.add(turn(size(ball(0.3, i % 3 ? '#5da043' : '#78b84e', Math.sin(i * 1.3) * 0.25, y * 1.9 + 0.8 + (i % 4) * 0.4, z, 6), 0.3, 1, 0.65), i, 0, y));
  }
  const folds = new THREE.PlaneGeometry(5.9, 9.4, 60, 1), fp = folds.attributes.position;
  for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(fp.getX(i) * 6) * 0.22);
  folds.computeVertexNormals();
  cloth.add(turn(mesh(folds, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7, map: picture(512, 512, c => {
    c.fillStyle = '#fff4e2'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { c.fillStyle = (i + j) % 2 ? '#f08a5d' : '#4fa3a0'; c.beginPath(); c.arc(i * 102 + 51, j * 102 + 51, 26, 0, 7); c.fill(); }
  }) }), 0, 4.9, 3), 0, Math.PI / 2, 0));
  r.put(cyl(0.12, 0.12, 6.4, '#6b4a2f', 0, 0, 0), CX, 9.8, -12.6).rotation.x = Math.PI / 2;
  r.pair('curtain', vines, cloth);
  for (let i = 0; i < 9; i++) s.add(turn(mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 16), chrome(), CX, 9.75, -15.1 + i * 0.66), 0, 0.3, 0));   // curtain rings
  r.block(CX, -12.6, 0.7, 6.4);

  // ----- the vine of silver beads: a plug on a chain -----
  const PX = -8.5, PZ = -11.6;
  const branch = tube([[0, 0, 0], [0.1, 2.6, 0], [0, 4.1, 0.5], [0, 4.4, 1.6]], 0.2, '#6b4a2f');
  const stand = tube([[0, 0, 0], [0, 3.4, 0], [0, 4.3, 0.6], [0, 4.4, 1.6]], 0.16, chrome());
  branch.position.set(PX, 0, PZ); stand.position.set(PX, 0, PZ);
  r.pair('bath', branch, stand);
  r.round(PX, PZ, 0.35);
  const beads = new THREE.Group(); beads.position.set(PX, 4.4, PZ + 1.6); s.add(beads);
  for (let i = 0; i < 26; i++) beads.add(ball(0.13, chrome(), Math.sin(i * 0.5) * 0.04, -i * 0.25, i > 13 ? (i - 13) * 0.05 : 0, 9));
  beads.add(cyl(0.6, 0.5, 0.35, '#2d3338', 0, -6.55, 0.6));

  // ----- the yellow bird -----
  const duck = group(size(ball(1.25, mat('#ffd12e', { flatShading: false }), 0, 0.75, 0), 1, 0.75, 1.25), ball(0.75, mat('#ffd12e', { flatShading: false }), 0, 1.95, 0.75), turn(cone(0.45, 0.9, mat('#ffd12e', { flatShading: false }), 0, 1.15, -1.5), -0.9, 0, 0),
    size(ball(0.36, '#f2762e', 0, 1.8, 1.5), 1.2, 0.4, 1), ball(0.1, '#1c1c1c', -0.38, 2.15, 1.32), ball(0.1, '#1c1c1c', 0.38, 2.15, 1.32));
  s.add(duck);
  const crest = group(cone(0.12, 0.7, '#f2762e', 0, 2.85, 0.6), turn(cone(0.1, 0.6, '#e8432f', 0, 2.75, 0.4), -0.5, 0, 0));
  r.pair('bath', crest, null, { parent: duck });

  // ----- more things in costume -----
  const stump = group(cyl(1.9, 2.3, 2.6, '#7a5233', 0, 1.3, 0, 13), cyl(1.6, 1.6, 0.1, '#54a3b0', 0, 2.62, 0, 16), rock(1.2, '#5f9a45', 1.6, 0.4, 1.4), cyl(0.6, 0.8, 9, '#6b4a2f', 0, 4.5, 3, 9), rock(2.6, '#4e8a3c', 0, 9.4, 3), cyl(0.06, 0.06, 4, '#5da043', 1.4, 5.4, 1.6, 5), ball(0.28, '#e0a93a', 1.4, 3.3, 1.6));
  const toilet = group(cyl(1.2, 1.5, 1.6, china(), 0, 0.8, 0.4, 22), size(cyl(2, 1.3, 1.6, china(), 0, 2.2, 0, 26), 1, 1, 1.2), turn(size(mesh(new THREE.TorusGeometry(1.65, 0.3, 10, 28), china(), 0, 3.05, 0), 1, 1.2, 1), Math.PI / 2, 0, 0),
    size(cyl(1.45, 1.45, 0.1, '#8fd3e0', 0, 2.95, 0, 24), 1, 1, 1.2), box(4.4, 4.2, 1.7, china(), 0, 4.7, 3), box(4.7, 0.35, 1.95, china(), 0, 6.95, 3), box(1, 0.28, 0.3, chrome(), 1.3, 6.2, 2));
  for (const g of [stump, toilet]) g.position.set(12.6, 0, 10.2);
  r.pair('stump', stump, toilet);
  r.round(12.6, 10.2, 2.4); r.block(12.6, 13.4, 4.6, 2.4);

  const birch = group(turn(cyl(1.35, 1.35, 3, '#f4f0e6', 0, 1.35, 0, 15), 0, 0, Math.PI / 2), box(2.8, 0.06, 2.4, '#f4f0e6', 0, 0.06, -1.6));
  for (let i = 0; i < 9; i++) birch.add(box(0.5, 0.12, 0.1, '#4a4238', rand(-1.2, 1.2), 1.35 + Math.sin(i * 0.7) * 1.32, -Math.cos(i * 0.7) * 1.32));
  const roll = group(turn(cyl(1.35, 1.35, 3, mat('#ffffff', { flatShading: false }), 0, 1.35, 0, 30), 0, 0, Math.PI / 2), turn(cyl(0.5, 0.5, 3.04, '#c9a27a', 0, 1.35, 0, 20), 0, 0, Math.PI / 2), box(2.96, 0.05, 2.6, '#ffffff', 0, 0.09, -1.6));
  for (const g of [birch, roll]) { g.position.set(6.4, 0, 12.6); g.rotation.y = 0.35; }
  r.pair('birch', birch, roll);
  r.round(6.4, 12.6, 1.6);

  const pines = group(cyl(1.5, 1.2, 2.6, '#8b9284', 0, 1.3, 0, 9)), brushes = group(cyl(1.5, 1.35, 3, '#ef8fa0', 0, 1.5, 0, 24));
  [[-0.5, 0.12, '#3c74e0'], [0.55, -0.14, '#f0a030']].forEach(([x, a, c]) => {
    pines.add(turn(cyl(0.22, 0.26, 9, '#6b4a2f', x, 5, 0, 7), 0, 0, a), turn(box(1.2, 2.2, 0.8, '#e9f3dc', x - Math.sin(a) * 4 + 0.5, 9, 0), 0, 0, a));
    brushes.add(turn(cyl(0.22, 0.26, 9, c, x, 5, 0, 12), 0, 0, a), turn(box(0.4, 2.4, 0.7, c, x - Math.sin(a) * 4, 9, 0), 0, 0, a), turn(box(0.8, 2.1, 0.6, '#ffffff', x - Math.sin(a) * 4 + 0.55, 9, 0), 0, 0, a));
  });
  for (const g of [pines, brushes]) g.position.set(15.2, 0, -11.8);
  r.pair('brushes', pines, brushes);
  r.round(15.2, -11.8, 1.6);

  const moss = new THREE.Group(), mat1 = new THREE.Group();
  for (const g of [moss, mat1]) g.position.set(6, 0, 3.6);
  for (let i = 0; i < 70; i++) { const x = rand(-3, 3), z = rand(-2, 2); moss.add(size(ball(0.5, i % 2 ? '#5f9e3c' : '#74b548', x, 0.05, z, 7), 1, 0.45, 1)); mat1.add(size(ball(0.5, i % 2 ? '#f29aaa' : '#f7b3bf', x, 0.08, z, 7), 1, 0.45, 1)); }
  mat1.add(box(7, 0.16, 5, '#e67f93', 0, 0.08, 0));
  r.pair('moss', moss, mat1);

  // ----- the way out: a tree that is far too flat -----
  const flatTree = group(box(4.4, 9, 0.6, '#7d5a3a', 0, 4.5, 0), ball(0.3, mat('#e8b23a', { metalness: 0.4, roughness: 0.3 }), 1.6, 4, -0.5), box(0.22, 0.5, 0.1, '#1c1210', 1.6, 3.1, -0.32));
  for (let i = 0; i < 7; i++) flatTree.add(box(0.1, rand(2, 6), 0.1, '#5f432b', i * 0.6 - 1.8, 4.5 + rand(-1, 1), -0.32));
  for (let i = 0; i < 9; i++) flatTree.add(rock(rand(1.1, 1.7), i % 2 ? '#4e8a3c' : '#5f9a45', i * 0.7 - 2.8, 9.4 + (i % 3) * 0.5, 0.2));
  const door = G.door(5, 10.5, '#4f8f4a');
  door.rotation.y = Math.PI; flatTree.position.set(0, 0, 14.8); door.position.set(0, 0, 15.6);
  r.pair('door', flatTree, door);
  r.block(0, 15.1, 5.4, 1.2);

  // ----- plain bathroom things that only show at the end -----
  const window1 = group(box(0.4, 8, 7, '#ffffff', 0, 0, 0), box(0.5, 7, 2.8, mat('#bfe8ff', { emissive: '#bfe8ff', emissiveIntensity: 0.5 }), 0, 0, -1.6), box(0.5, 7, 2.8, mat('#bfe8ff', { emissive: '#bfe8ff', emissiveIntensity: 0.5 }), 0, 0, 1.6));
  window1.position.set(18.8, 12, 1.5); r.pair('end', null, window1);
  const towel = group(turn(cyl(0.16, 0.16, 6.4, chrome(), 0, 4, 0), 0, 0, Math.PI / 2), box(4.6, 7, 0.4, '#f2a541', 0, 0.6, -0.1), box(4.62, 0.5, 0.44, '#fff4e2', 0, -1.6, -0.1), box(4.62, 0.5, 0.44, '#fff4e2', 0, -2.4, -0.1));
  towel.position.set(-9.5, 7, 15.4); r.pair('end', null, towel);
  const lampR = group(cyl(2.4, 2.8, 0.8, mat('#fffbe8', { emissive: '#fff3c4', emissiveIntensity: 0.8 }), 0, 0, 0, 30)); lampR.position.set(2, 19.5, 0); r.pair('end', null, lampR);

  // ----- trees, ferns, grass -----
  const trees = [[-16, 7.5, 1.1], [-13.5, 12.4, 1.2], [-7.5, 13.6, 1], [-4, 12.8, 0.8], [3.6, 14, 0.9], [16.6, 8.2, 0.8], [16.8, -6.2, 1], [12.6, -8.6, 0.7], [2.2, -13.4, 1.1], [-0.4, -14.3, 0.8], [3.2, -5.6, 0.9], [-12, 6.4, 0.7], [9.6, -1.2, 0.75], [-5.4, 5.6, 0.65], [-17, 14, 1.2], [16.8, 14.6, 0.9]];
  trees.forEach(([x, z, k], i) => {
    const g = new THREE.Group(), h = 14 + (i % 4) * 1.3;
    const lean = Math.sin(i * 2.1) * 0.8;
    g.add(tube([[0, -0.2, 0], [lean * 0.3, h * 0.4, 0], [lean, h, lean * 0.5]], 0.5, i % 2 ? '#7a5233' : '#6b4a2f', 8));
    for (let j = 0; j < 4; j++) g.add(turn(cone(0.22, 1.7, '#6b4a2f', Math.cos(j * 1.6) * 0.6, 0.4, Math.sin(j * 1.6) * 0.6, 5), Math.sin(j * 1.6) * 0.6, 0, -Math.cos(j * 1.6) * -0.6));
    for (let j = 0; j < 9; j++) { const a = j * 0.7 + i, leaf = size(cone(0.8, 5, ['#3f8a3c', '#5aa245', '#2f7538'][j % 3], 0, 0, 0, 4), 1, 1, 0.16); const arm = group(leaf); leaf.position.set(0, 0, 2.3); leaf.rotation.set(Math.PI / 2 + 0.35, 0, 0); arm.position.set(lean, h - 0.2 - (j % 3) * 0.6, lean * 0.5); arm.rotation.y = a; g.add(arm); }
    if (i % 3 === 0) for (let j = 0; j < 3; j++) g.add(tube([[lean, h - 1, 0], [lean + 1.2 + j * 0.4, h - 5 - j, 0.6], [lean + 1.6, h - 8 - j, 0.9]], 0.05, '#4f8f3a', 10));
    g.position.set(x, 0, z); g.scale.set(k, 1, k);
    r.pair('tree', g, null, { solids: [r.round(x, z, 0.75 * k, 'fake')] });
  });
  const clear = (x, z, m = 0.4) => edge(x, z) > m && !(x < -13.3 && z < 3.4 && z > -12) && !(Math.abs(x - 6) < 3.6 && Math.abs(z - 3.6) < 2.6);
  const leafGeo = new THREE.ConeGeometry(0.16, 1.5, 4).translate(0, 0.75, 0).scale(1, 1, 0.25);
  let fx = 0, fz = 0, fs = 1;
  G.scatter(r, leafGeo, new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true }), 1400, (o, i) => {
    if (i % 10 === 0) { fx = rand(-17.5, 17.5); fz = rand(-14.5, 14.5); fs = rand(0.6, 1.25); if (Math.abs(fx) < 2.6 && fz > 3) fx += 5; }
    if (!clear(fx, fz, 0.9)) return false;
    o.position.set(fx, 0, fz); o.rotation.set(0, i * 0.63 + rand(-0.2, 0.2), 0); o.rotateX(rand(0.6, 1.15)); o.scale.setScalar(fs);
    return ['#4e9440', '#6bb04a', '#3c8440', '#88bf4f'][Math.floor(i / 10) % 4];
  }, false);
  G.scatter(r, new THREE.ConeGeometry(0.05, 0.5, 3).translate(0, 0.25, 0), new THREE.MeshStandardMaterial({ roughness: 1 }), 5200, o => {
    const x = rand(-18, 18), z = rand(-15, 15);
    if (!clear(x, z)) return false;
    o.position.set(x, 0, z); o.rotation.set(rand(-0.3, 0.3), rand(0, 6), rand(-0.3, 0.3)); o.scale.setScalar(rand(0.6, 1.5));
    return ['#86bb4c', '#6fa83f', '#9acb58'][Math.floor(Math.random() * 3)];
  }, false);
  const flies = [];
  for (let i = 0; i < 9; i++) {
    const c = ['#ff8f3d', '#f2d14a', '#e86fa0'][i % 3], w = m => mesh(new THREE.CircleGeometry(0.22, 7).translate(0.2, 0, 0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    const a = w(), b = group(w()); b.rotation.y = Math.PI;
    const g = group(a, b); s.add(g); flies.push({ g, a, b: b.children[0], o: i * 7, x: rand(-10, 13), z: rand(-8, 11) });
  }


  r.lightsUp = () => {
    const bg = new THREE.Color('#dff1f3'), f0 = s.fog.color.clone(), g0 = sky.groundColor.clone(), k0 = sky.color.clone(), n0 = sun.color.clone();
        r.tween(3, t => {
          s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.012, 0.003, t); calm = 1 - t;
          sky.color.copy(k0).lerp(new THREE.Color('#ffffff'), t); sky.groundColor.copy(g0).lerp(new THREE.Color('#b9ccd0'), t); sky.intensity = lerp(0.75, 0.62, t);
          sun.color.copy(n0).lerp(new THREE.Color('#fff8ea'), t); sun.intensity = lerp(1.15, 0.62, t);
        });
  };

  // ----- every frame -----
  let calm = 1, setFall = () => {}, hop = 1;
  r.start = () => { setFall = G.sfx.steady(700, 0.16); const birds = () => { if (G.room !== r) return; if (!r.done && !G.paused) { const f = rand(1800, 2900); for (let i = 0; i < 3; i++) G.sfx.tone(f, 0.09, { to: f * rand(1.1, 1.4), vol: 0.025, at: i * 0.13 }); } setTimeout(birds, rand(2500, 6500)); }; birds(); };
  r.ticks.push((dt, T) => {
    fallTex.offset.y += dt * 1.6;
    setFall(clamp(1.4 - Math.hypot(G.player.pos.x - FX, G.player.pos.z - FZ) / 26, 0.15, 1));
    spray.forEach((b, i) => { const t = (T * 1.4 + b.userData.o) % 1; b.position.set(FX + 0.5 + Math.sin(i * 9) * 0.5 + t * Math.cos(i) * 1.2, water.position.y + Math.sin(t * Math.PI) * 0.6, FZ + Math.sin(i * 2.4) * 1.8); b.scale.setScalar(1 - t * 0.7); });
    duck.position.set(pond.x + 2.2 + Math.sin(T * 0.21) * 1.6, -0.62 + Math.sin(T * 1.8) * 0.06, pond.z + 0.6 + Math.cos(T * 0.27)); duck.rotation.set(Math.sin(T * 1.3) * 0.05, Math.sin(T * 0.2) * 1.4 + 0.5, Math.cos(T * 1.1) * 0.05);
    // Every so often a frog hops and burps a bubble
    if ((hop -= dt) < 0 && !r.done) { hop = rand(1.2, 3); const g = frogs[Math.floor(Math.random() * 4)]; r.tween(0.35, t => { g.position.y = 1.68 + Math.sin(t * Math.PI) * 0.5; }); bubble(g); }
    for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.userData.life += dt; b.position.y += b.userData.v * dt; b.position.x += Math.sin(T * 2 + i) * dt * 0.4 - dt * 0.3; if (b.userData.life > 5) { s.remove(b); b.geometry.dispose(); bubbles.splice(i, 1); } }
    flies.forEach(f => { f.g.visible = calm > 0.5; const t = T * 0.5 + f.o; f.g.position.set(f.x + Math.sin(t) * 2.5, 2.2 + Math.sin(t * 2.3) * 0.8, f.z + Math.cos(t * 0.8) * 2.5); f.g.rotation.y = t; const w = Math.sin(T * 16 + f.o) * 0.9; f.a.rotation.z = w; f.b.rotation.z = w; });
  });

  r.looks = 'a jungle'; r.hello = 'You are in a jungle. But what room of the house is it really?';
  return r;
};
