// Looks like the inside of an octopus. Is really a laundry, and you are about as tall as a clothes peg.
G.rooms.octopus = () => {
  const r = new Room({ id: 'octopus', name: 'Room 5', x: 18, z: 17, spawn: [0, 13] });
  r.really = 'Laundry'; r.truth = '"Blub. All right, I am a laundry. Do you know how hard it is to look scary while holding socks?"';
  const s = r.scene, H = 16, soft = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.35, ...o });

  // ----- light -----
  s.background = new THREE.Color('#150d2c');
  s.fog = new THREE.FogExp2('#2a2058', 0.012);
  const sky = new THREE.HemisphereLight('#c3b6ff', '#3a2a6b', 0.6), sun = G.sun(s, '#c9e4ff', 0.35, 8, 32, 14, 27);
  const middle = new THREE.PointLight('#8fb8ff', 0.75, 60, 1); middle.position.set(0, 12, 2);
  s.add(sky, middle);

  // ----- walls and floor -----
  const purples = ['#7a5cb0', '#8d6cc4', '#6a4d9f', '#7f54a8'];
  const breathe = G.beast(r, H, { roughness: 0.35, map: G.flesh(purples, '#4a3480', [3, 2]) }, { roughness: 0.35, map: G.flesh(purples, '#4a3480', [3, 3]) }, ['#a58ad8', '#8d6cc4', '#c79ad8'], 1.1);
  G.shell(r, H, w => new THREE.MeshStandardMaterial({ roughness: 0.5, map: picture(256, 256, c => { c.fillStyle = '#e4f1f7'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#cfe6f0'; for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 32, 256); }, [w / 8, 1]) }), new THREE.MeshStandardMaterial({ color: '#ffffff' }), true);
  G.floor(r, new THREE.MeshStandardMaterial({ roughness: 0.4, map: picture(256, 256, c => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#8fb8c9'; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) { c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x, y - 40); c.lineTo(x + 40, y); c.lineTo(x, y + 40); c.fill(); } }, [6, 6]) }), 0.02, true);

  const arm = soft('#8d5fbf'), pale = soft('#e6b8dc'), white = soft('#f7f8f6', { roughness: 0.2 }), dark = soft('#3d4a56'), clothes = ['#e2483d', '#f0b64a', '#4f9fc4', '#6bb06a', '#f7f1e3', '#ef8fb0'];

  // ----- two huge round eyes: a washing machine and a dryer -----
  const drums = [];
  [-5.2, 5.2].forEach((x, i) => {
    const g = r.put(new THREE.Group(), x, 0, -14), head = new THREE.Group(), washer = new THREE.Group(), iris = ['#f0b64a', '#5fd0c0'][i];
    head.add(box(8.6, 9.4, 3.6, soft('#7a4fae'), 0, 4.7, -0.6)); for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2; head.add(size(ball(1.25, k % 2 ? arm : '#7a4fae', Math.cos(a) * 4, 4.8 + Math.sin(a) * 4.2, 1, 14), 1, 1, 0.8)); }
    head.add(turn(cyl(3.5, 3.5, 0.5, soft('#fff6ec', { roughness: 0.15 }), 0, 4.8, 1.5, 44), Math.PI / 2, 0, 0), mesh(new THREE.TorusGeometry(2.55, 0.42, 12, 44), soft(iris, { roughness: 0.15 }), 0, 4.8, 1.85));
    washer.add(box(9, 9.8, 4.2, white, 0, 4.9, -0.5), box(8.4, 1.4, 0.1, '#dfe6ea', 0, 8.9, 1.66), mesh(new THREE.TorusGeometry(2.9, 0.42, 12, 44), chrome(), 0, 4.8, 1.75), turn(cyl(0.55, 0.55, 0.4, chrome(), 2.8, 8.9, 1.8, 20), Math.PI / 2, 0, 0), box(2.4, 0.8, 0.1, '#7fc0d4', -2.6, 8.9, 1.72), box(0.4, 1.2, 0.3, chrome(), 3.1, 4.8, 2.2));
    const pit = turn(cyl(2.4, 2.4, 0.2, '#1a1530', 0, 4.8, 1.75, 40), Math.PI / 2, 0, 0), drum = r.put(new THREE.Group(), 0, 0, 0); drum.position.set(0, 4.8, 1.95); g.add(pit, drum);
    for (let k = 0; k < 9; k++) { const a = k * 0.7, q = k ? 1.35 : 0; drum.add(turn(size(ball(0.62, soft(clothes[(k + i * 2) % 6]), Math.cos(a) * q, Math.sin(a) * q, 0, 12), 1.25, 0.75, 0.35), 0, 0, a)); }
    const shine = mesh(new THREE.SphereGeometry(2.45, 32, 12, 0, 7, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.35), new THREE.MeshStandardMaterial({ color: '#cfe9ff', transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false }), 0, 4.8, 1.8); shine.castShadow = false; g.add(shine);
    // The black slit down the middle, and lids that blink
    const slit = size(ball(0.5, '#0c0a18', 0, 4.8, 2.45, 20), 3.2, 0.7, 0.4); head.add(slit);
    const lid = soft('#9a72cf', { side: THREE.DoubleSide }), top = mesh(new THREE.SphereGeometry(3.7, 32, 12, 0, 7, 0, Math.PI / 2), lid, 0, 4.8, 0.9); head.add(top);
    r.pair('eyes', head, washer, { parent: g }); drums.push({ g, drum, top, slit });
  });
  r.block(0, -14.4, 19.6, 5.2);

  // ----- a long arm holding seaweed: a washing line -----
  const line = r.put(new THREE.Group(), 0, 0, 1.4), limb = new THREE.Group(), rope = new THREE.Group(), sag = x => 10.6 + (x / 17) ** 2 * 2.6;
  const curve = [...Array(13)].map((_, i) => { const x = i * 3 - 18; return [x, sag(x), 0]; });
  limb.add(tube(curve, 0.55, arm, 60)); for (let i = 0; i < 30; i++) { const x = i * 1.2 - 17.4; limb.add(size(ball(0.26, pale, x, sag(x) - 0.05, 0.5, 10), 1, 1, 0.6)); }
  rope.add(tube(curve, 0.08, soft('#f7f1e3'), 60));
  const outline = {
    shirt: [[-1.1, 0], [-2.4, -0.9], [-1.9, -2], [-1.25, -1.6], [-1.25, -4.2], [1.25, -4.2], [1.25, -1.6], [1.9, -2], [2.4, -0.9], [1.1, 0], [0.4, -0.35], [-0.4, -0.35]],
    trousers: [[-1.2, 0], [-1.5, -4.8], [-0.3, -4.8], [0, -1.7], [0.3, -4.8], [1.5, -4.8], [1.2, 0]],
    sock: [[-0.5, 0], [-0.5, -2], [-1.6, -2.7], [-1.5, -3.4], [0.2, -3.3], [0.6, -2.4], [0.6, 0]],
  };
  const flaps = [['trousers', -11.4, '#4f86c6'], ['sock', -7.8, '#e2483d'], ['shirt', -4.2, '#f0b64a'], ['sock', -0.7, '#6bb06a'], ['shirt', 3, '#ef8fb0'], ['trousers', 7.2, '#e08a4a'], ['sock', 10.4, '#4fa3a0']].map(([kind, x, c], i) => {
    const g = new THREE.Group(); g.position.set(x, sag(x) - 0.1, 0); line.add(g);
    const shape = new THREE.Shape(outline[kind].map(p => new THREE.Vector2(...p))), slab = m => mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false }), m, 0, 0, -0.06);
    const weed = group(slab(soft(['#3f8f6a', '#4a7f8a', '#5a9a5a'][i % 3]))); for (let k = 0; k < 7; k++) weed.add(size(ball(0.14, '#a8d8a0', rand(-0.35, 0.35), -0.6 - k * 0.32, 0.1, 8), 1, 1, 0.5));
    const cloth = group(slab(soft(c, { roughness: 0.9 }))); for (const q of kind === 'sock' ? [0] : [-0.8, 0.8]) cloth.add(box(0.2, 0.8, 0.3, '#d9a86a', q, 0.1, 0));
    r.pair('line', weed, cloth, { parent: g }); return g;
  });
  r.pair('line', limb, rope, { parent: line });

  // ----- a stingray on stilts: an ironing board and iron -----
  const ray = r.put(new THREE.Group(), 11.6, 0, 6.4, 0.5), fishy = new THREE.Group(), board = new THREE.Group();
  const top = new THREE.Shape(); top.moveTo(-5, -1.6); top.lineTo(2, -1.6); top.quadraticCurveTo(5.6, -1.2, 5.8, 0); top.quadraticCurveTo(5.6, 1.2, 2, 1.6); top.lineTo(-5, 1.6);
  const plate = m => { const o = mesh(new THREE.ExtrudeGeometry(top, { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.1 }).rotateX(-Math.PI / 2), m, 0, 4.9, 0); return o; };
  fishy.add(plate(soft('#5f7fa8')), tube([[-5, 5.1, 0], [-7, 5.5, 0.4], [-8.6, 4.6, 0]], 0.2, soft('#5f7fa8')), ball(0.28, '#fff', 4.6, 5.5, 0.5), ball(0.28, '#fff', 4.6, 5.5, -0.5), ball(0.14, '#10161a', 4.8, 5.62, 0.55), ball(0.14, '#10161a', 4.8, 5.62, -0.55)); for (let i = 0; i < 12; i++) fishy.add(size(ball(0.25, '#a9c4e0', (i % 6) * 1.2 - 4.4, 5.36, i < 6 ? 0.9 : -0.9, 9), 1, 0.3, 1));
  board.add(plate(mat('#ffffff', { map: picture(128, 128, c => { c.fillStyle = '#7fc0d4'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#ffffff'; for (const [x, y] of [[32, 32], [96, 96]]) { c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); } }, [0.6, 0.6]) })));
  for (const z of [-1, 1]) for (const d of [-1, 1]) { fishy.add(tube([[d * 3, 4.8, z], [0, 2.4, z * 1.1], [-d * 3, 0, z]], 0.2, soft('#7fa0c4'))); board.add(tube([[d * 3, 4.8, z], [0, 2.4, z], [-d * 3, 0, z]], 0.14, chrome())); }
  const wedge = new THREE.Shape(); wedge.moveTo(-1.4, -0.95); wedge.lineTo(0.2, -0.95); wedge.quadraticCurveTo(1.4, -0.7, 2, 0); wedge.quadraticCurveTo(1.4, 0.7, 0.2, 0.95); wedge.lineTo(-1.4, 0.95);
  const iron = m => mesh(new THREE.ExtrudeGeometry(wedge, { depth: 0.9, bevelEnabled: false }).rotateX(-Math.PI / 2), m, -2.4, 5.45, 0), handle = m => tube([[-3.5, 6.2, 0], [-3.4, 7.3, 0], [-1.9, 7.3, 0], [-1.4, 6.2, 0]], 0.2, m);
  fishy.add(iron(soft('#c4557a')), handle(soft('#c4557a')), ball(0.2, '#fff', -1.1, 6.2, 0.55), ball(0.2, '#fff', -1.1, 6.2, -0.55)); board.add(iron(soft('#4f86c6')), handle(dark), size(iron(chrome()), 1.04, 0.2, 1.04));
  r.pair('ray', fishy, board, { parent: ray }); r.round(9.4, 7.6, 1.6); r.round(11.6, 6.4, 1.7); r.round(13.8, 5.2, 1.6);

  // ----- a nest of soft things: a laundry basket -----
  const nest = r.put(new THREE.Group(), -11.6, 0, 6.8, 0.3), coral = new THREE.Group(), basket = new THREE.Group();
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; coral.add(size(cyl(0.42, 0.32, 3, i % 2 ? '#e08a9b' : '#c9708f', Math.cos(a) * 3.2, 1.5, Math.sin(a) * 2.5, 7), 1)); basket.add(turn(box(0.8, 3.2, 0.2, '#f0b64a', Math.cos(a) * 3.2, 1.6, Math.sin(a) * 2.5), 0, Math.PI / 2 - a, 0)); }
  for (const y of [0.5, 1.6, 2.8]) { coral.add(size(mesh(new THREE.TorusGeometry(3.25, 0.22, 7, 40).rotateX(Math.PI / 2), '#d98aa8', 0, y, 0), 1, 1, 0.78)); basket.add(size(mesh(new THREE.TorusGeometry(3.3, 0.2, 7, 40).rotateX(Math.PI / 2), '#d99a2e', 0, y, 0), 1, 1, 0.78)); }
  for (const x of [-3.5, 3.5]) { coral.add(turn(mesh(new THREE.TorusGeometry(0.75, 0.2, 8, 18, Math.PI), '#d98aa8', x, 2.8, 0), 0, Math.PI / 2, 0)); basket.add(turn(mesh(new THREE.TorusGeometry(0.75, 0.2, 8, 18, Math.PI), '#d99a2e', x, 2.8, 0), 0, Math.PI / 2, 0)); }
  for (let i = 0; i < 13; i++) { const a = i * 2.4, q = i % 4 * 0.75, x = Math.cos(a) * q, z = Math.sin(a) * q * 0.75, y = 2.7 + (i % 3) * 0.35; const lump = c => turn(size(ball(1.1, c, x, y, z, 12), 1.2, 0.6, 0.9), 0, a, 0.3); basket.add(lump(soft(clothes[i % 6], { roughness: 0.9 }))); coral.add(lump(soft(['#a8c4d8', '#c7a8d8', '#d8c4a8'][i % 3]))); }
  r.pair('basket', coral, basket, { parent: nest }); r.round(-11.6, 6.8, 3.5);

  // ----- a sea flower upside down in a barrel: a mop and bucket -----
  const flower = r.put(new THREE.Group(), 14.6, 0, -6.8), weedy = new THREE.Group(), mop = new THREE.Group();
  weedy.add(cyl(2.1, 1.6, 3, mat('#5a7f8a'), 0, 1.5, 0, 9), tube([[0, 2, 0], [0.3, 6, 0.2], [-0.2, 9, 0], [0.1, 12, 0]], 0.2, soft('#c9708f'))); mop.add(cyl(2.1, 1.6, 3, soft('#e2483d'), 0, 1.5, 0, 30), cyl(2.2, 2.2, 0.2, soft('#c43a30'), 0, 3, 0, 30), cyl(0.18, 0.18, 9.6, '#d9a86a', 0, 7.4, 0));
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, pts = [[Math.cos(a) * 0.2, 5, Math.sin(a) * 0.2], [Math.cos(a) * 1.3, 4.6, Math.sin(a) * 1.3], [Math.cos(a) * 1.8, 3.2, Math.sin(a) * 1.8], [Math.cos(a) * 2.3, 2.4 + i % 3 * 0.3, Math.sin(a) * 2.3]]; weedy.add(tube(pts, 0.17, soft(i % 2 ? '#f0a8c0' : '#e08aa8'), 12)); mop.add(tube(pts, 0.17, soft('#f7f1e3', { roughness: 1 }), 12)); }
  r.pair('mop', weedy, mop, { parent: flower }); r.round(14.6, -6.8, 2.3);

  // ----- ink sacs: bottles of washing liquid -----
  [[-14.4, -6.2, '#3f6fd0', '#4f86ff'], [-13.6, -10.2, '#3fae8a', '#6fe0b0']].forEach(([x, z, c, k], i) => {
    const g = r.put(new THREE.Group(), x, 0, z, 0.6 + i * 0.4), sac = new THREE.Group(), bottle = new THREE.Group(), glow = soft(['#3a2a7a', '#2a6a6a'][i], { emissive: k, emissiveIntensity: 0.3 });
    sac.add(size(ball(1.9, glow, 0, 2.2, 0, 24), 1, 1.2, 0.8), cyl(0.55, 0.8, 1.2, glow, 0, 4.8, 0), size(ball(0.75, arm, 0, 5.7, 0), 1, 0.7, 1), tube([[1.4, 3.6, 0], [2.4, 3.2, 0], [2.3, 1.8, 0], [1.5, 1.4, 0]], 0.26, glow));
    bottle.add(box(3.2, 4, 1.9, soft(c, { roughness: 0.2 }), 0, 2, 0), cyl(0.7, 1.3, 0.8, soft(c, { roughness: 0.2 }), 0, 4.4, 0, 24), cyl(0.75, 0.75, 1, '#ffffff', 0, 5.2, 0, 20), tube([[1.4, 3.6, 0], [2.4, 3.2, 0], [2.3, 1.8, 0], [1.5, 1.4, 0]], 0.26, soft(c, { roughness: 0.2 })), box(2.4, 2.2, 0.05, '#fff6e6', -0.1, 2, 0.97), size(ball(0.55, '#7fc0d4', -0.1, 2, 1), 1, 1, 0.1));
    r.pair('bottle', sac, bottle, { parent: g }); r.round(x, z, 2);
  });

  // ----- a square rock spilling sand: washing powder -----
  const salt = r.put(new THREE.Group(), -7.4, 0, 1.6, 0.3), crust = new THREE.Group(), packet = new THREE.Group();
  const drift = size(ball(1.8, mat('#ffffff', { roughness: 1 }), 1.9, 0, 1.2, 16), 1.3, 0.35, 1); salt.add(drift); for (let i = 0; i < 14; i++) salt.add(rock(0.12, i % 3 ? '#ffffff' : '#4f86ff', rand(0.4, 4), 0.1, rand(-0.2, 3), 0));
  crust.add(box(3, 4, 1.7, mat('#c9a8b8'), 0, 2, 0)); for (let i = 0; i < 12; i++) crust.add(turn(rock(rand(0.25, 0.55), i % 2 ? '#b58aa8' : '#d8bcc8', (i % 2 ? 1 : -1) * 1.5, rand(0, 4), rand(-0.8, 0.8), 0), i, i, 0)); crust.add(turn(box(1.4, 0.1, 1.2, '#c9a8b8', 0.9, 4.4, 0), 0, 0, 0.7));
  packet.add(box(3, 4, 1.7, mat('#ffffff', { map: picture(256, 340, c => { c.fillStyle = '#f0762e'; c.fillRect(0, 0, 256, 340); c.fillStyle = '#ffd34d'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, d = i % 2 ? 78 : 112; c.lineTo(128 + Math.cos(a) * d, 160 + Math.sin(a) * d); } c.fill(); c.fillStyle = '#28506b'; c.font = '800 56px "Trebuchet MS"'; c.textAlign = 'center'; c.fillText('SUDS', 128, 180); }) }), 0, 2, 0), turn(box(1.4, 0.1, 1.2, '#f0762e', 0.9, 4.4, 0), 0, 0, 0.7));
  r.pair('powder', crust, packet, { parent: salt }); r.round(-7.4, 1.6, 1.8);

  // ----- beaks: clothes pegs. A slug: one odd sock -----
  [[4.6, 8.6, 0.4], [6.4, 1.2, 2], [-7.4, -4.6, 1.2], [1.2, -6.8, 2.7]].forEach(([x, z, ry], i) => {
    const jaws = m => [-1, 1].map(k => turn(box(0.34, 0.5, 3, m, k * 0.34, 0.3, 0), 0, k * 0.13, 0));
    const beak = group(...jaws(mat('#4a3a5c')), turn(cone(0.42, 1.1, '#2f2440', -0.12, 0.3, 1.9, 6), Math.PI / 2, 0, 0), turn(cone(0.42, 1.1, '#2f2440', 0.12, 0.3, 1.9, 6), Math.PI / 2, 0, 0));
    r.pair('pegs', beak, group(...jaws(mat(['#f0b64a', '#4f9fc4', '#e2483d', '#6bb06a'][i])), turn(cyl(0.3, 0.3, 0.7, chrome(), 0, 0.35, -0.2, 14), 0, 0, Math.PI / 2)), { parent: r.put(new THREE.Group(), x, 0, z, ry) });
  });
  const slug = r.put(new THREE.Group(), -1.6, 0, -2.6, 0.9), stripy = cs => { const g = new THREE.Group(); [[0, -2.2], [0, -1.5], [0, -0.8], [0, -0.1], [0.15, 0.6], [0.7, 1.15], [1.4, 1.3], [2.1, 1.3]].forEach(([x, z], i) => g.add(size(ball(0.75, soft(cs[i % 2], { roughness: 0.8 }), x, 0.4, z, 14), 1, 0.65, 0.9))); return g; };
  r.pair('sock', group(stripy(['#e0a03a', '#7a3f8f']), ...[-0.3, 0.3].map(z => cyl(0.06, 0.06, 0.9, '#e0a03a', 2.5, 1, 1.3 + z)), ...[-0.3, 0.3].map(z => ball(0.16, '#fff', 2.5, 1.5, 1.3 + z))), stripy(['#f7f1e3', '#e2483d']), { parent: slug });
  r.round(-1.6, -2.6, 1.2);

  // ----- hanging arms: pipes. And the window -----
  const arms = [];
  [[-15.6, -1.6, 0.4], [15.8, 0.6, -0.4], [-15.4, 12.6, 0.3], [15.6, 13, -0.3]].forEach(([x, z, lean], i) => {
    const g = r.put(new THREE.Group(), x, H - 0.6, z), pts = [[0, 0, 0], [lean * 2, -4, 0.3], [lean * -1, -8, 0], [lean * 4, -12, 0.4], [lean * 7, -14.2, 0.8]], a = group(tube(pts, 0.8, arm, 40));
    const path = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))); for (let k = 1; k < 13; k++) { const p = path.getPoint(k / 13); a.add(size(ball(0.36, pale, p.x - Math.sign(lean) * -0.6, p.y, p.z + 0.35, 10), 0.7, 1, 1)); }
    const hose = group(tube(pts, 0.4, soft('#c9d2d8'), 40)); for (let k = 0; k < 40; k++) { const p = path.getPoint(k / 40); hose.add(ball(0.47, soft('#aab6be'), p.x, p.y, p.z, 8)); }
    r.pair('arms', a, i < 2 ? hose : null, { parent: g }); r.round(x + lean * 7, z + 0.8, 0.8); arms.push(g);
  });
  r.pair('end', null, r.put(group(box(0.3, 5.4, 7, '#ffffff', 0, 0, 0), box(0.1, 4.8, 6.4, mat('#bfe8ff', { emissive: '#bfe8ff', emissiveIntensity: 0.6 }), 0.2, 0, 0), box(0.2, 5, 0.3, '#ffffff', 0.26, 0, 0)), -18.7, 11, 5));
  r.pair('end', null, r.put(group(box(0.4, 0.4, 9, '#d9a86a', 0, 0, 0), box(2, 0.3, 9, '#d9a86a', -0.9, 0.3, 0), ...[0, 1, 2, 3].map(i => box(1.6, 0.6, 2, soft(clothes[i]), -0.9, 0.75 + (i % 2) * 0.6, i < 2 ? -2.4 : 2)), cyl(0.8, 0.8, 2, '#4fa3a0', -0.9, 1.4, 0)), 18.4, 9.4, -7));
  G.wayOut(r, 0, 16.7, soft('#8d5fbf'), pale, '#4f9fc4');

  r.lightsUp = () => {
    const f0 = s.fog.color.clone(), bg = new THREE.Color('#e6f4fa'), a0 = sky.color.clone(), b0 = sky.groundColor.clone();
    r.tween(3, t => { s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.012, 0.002, t); sky.color.copy(a0).lerp(new THREE.Color('#ffffff'), t); sky.groundColor.copy(b0).lerp(new THREE.Color('#a9b8bf'), t); sun.intensity = lerp(0.35, 0.55, t); middle.intensity = lerp(0.75, 0.4, t); middle.color.set('#8fb8ff').lerp(new THREE.Color('#fff8ea'), t); });
  };

  // ----- every frame -----
  const bubbles = [...Array(34)].map(() => { const o = ball(rand(0.12, 0.42), soft('#dff2ff', { transparent: true, opacity: 0.4, roughness: 0.05 }), rand(-16, 16), rand(0, 14), rand(-12, 15), 12); o.castShadow = false; o.userData = { v: rand(0.5, 1.4), o: rand(0, 9) }; s.add(o); return o; });
  let shut = 0, wink = 3;
  r.start = () => G.sfx.steady(320, 0.07);
  r.ticks.push((dt, T) => {
    if (!r.done) breathe(dt);
    if ((wink -= dt) < 0) { wink = rand(3, 7); shut = 0.3; }
    shut = Math.max(0, shut - dt);
    drums.forEach(({ g, drum, top, slit }, i) => {
      drum.rotation.z = -(T * 2.4 + Math.sin(T * 0.5 + i) * 2);
      const c = Math.sin(shut / 0.3 * Math.PI); top.rotation.x = -0.35 + c * 1.5;
      slit.position.x = clamp((G.player.pos.x - g.position.x) * 0.09, -0.9, 0.9); slit.position.y = 4.6;
    });
    flaps.forEach((f, i) => { f.rotation.x = Math.sin(T * 1.1 + i) * 0.12; });
    arms.forEach((a, i) => { a.rotation.z = Math.sin(T * 0.7 + i * 2) * 0.015; });
    bubbles.forEach(o => { o.position.y += o.userData.v * dt; o.position.x += Math.sin(T + o.userData.o) * dt * 0.3; if (o.position.y > 14.5) { o.position.y = 0; o.position.x = rand(-16, 16); } });
  });

  r.looks = 'the inside of an octopus'; r.hello = 'You are inside an octopus. But what room of the house is it really?';
  return r;
};
