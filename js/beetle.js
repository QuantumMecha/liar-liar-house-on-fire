// Looks like the inside of a giant beetle. Is really a garage, and you are about as tall as a spark plug.
G.rooms.beetle = () => {
  const r = new Room({ id: 'beetle', name: 'Room 6', x: 20, z: 19, spawn: [0, 15] });
  r.really = 'Garage'; r.truth = '"Click click. Caught! I am a garage. And yes, that one in the middle really is called a Beetle."';
  const s = r.scene, H = 17, soft = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.3, ...o });

  // ----- light -----
  s.background = new THREE.Color('#0c1a10');
  s.fog = new THREE.FogExp2('#1f3a20', 0.011);
  const sky = new THREE.HemisphereLight('#d8ffb0', '#2a4020', 0.6), sun = G.sun(s, '#f4ffd0', 0.35, 8, 32, 14, 29);
  const middle = new THREE.PointLight('#c8ff8a', 0.7, 62, 1); middle.position.set(0, 13.5, 3);
  s.add(sky, middle);

  // ----- walls and floor: shell plates, then bricks and concrete -----
  const plates = repeat => picture(512, 512, c => {
    for (let j = 0; j < 4; j++) { const g = c.createLinearGradient(0, j * 128, 0, j * 128 + 128); g.addColorStop(0, '#7fae4a'); g.addColorStop(0.55, '#4c7f3c'); g.addColorStop(0.93, '#2c5a38'); g.addColorStop(1, '#16301c'); c.fillStyle = g; c.fillRect(0, j * 128, 512, 128); }
    for (let i = 0; i < 120; i++) { c.fillStyle = i % 2 ? '#d8ff9a30' : '#16301c50'; c.beginPath(); c.arc(rand(0, 512), rand(0, 512), rand(2, 6), 0, 7); c.fill(); }
  }, repeat);
  const breathe = G.beast(r, H, { roughness: 0.3, metalness: 0.15, map: plates([3, 3]) }, { roughness: 0.4, map: G.flesh(['#4c6f3a', '#5d8444', '#3f6034', '#6b8f4a'], '#24401f', [3, 3]) }, ['#7fae4a', '#5d8444', '#a8c860'], 1.5);
  G.shell(r, H, w => new THREE.MeshStandardMaterial({ roughness: 0.95, map: picture(256, 256, c => {
    c.fillStyle = '#e6ddcf'; c.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { c.fillStyle = ['#c96f52', '#bd6248', '#d47d5e'][(i * 2 + j * 5 + 8) % 3]; c.fillRect(i * 64 + (j % 2 ? 32 : 0) + 2, j * 32 + 2, 60, 28); }
  }, [w / 9, H / 9]) }), new THREE.MeshStandardMaterial({ color: '#efe9dc' }), true);
  G.floor(r, new THREE.MeshStandardMaterial({ roughness: 0.9, map: picture(512, 512, c => { c.fillStyle = '#b3b1aa'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 300; i++) { c.fillStyle = i % 2 ? '#a6a49d60' : '#c2c0b960'; c.beginPath(); c.arc(rand(0, 512), rand(0, 512), rand(4, 26), 0, 7); c.fill(); } c.fillStyle = '#8f8d86'; c.fillRect(0, 0, 512, 4); c.fillRect(0, 0, 4, 512); }, [3, 3]) }), 0.02, true);

  const shell = soft('#3f7f4a', { metalness: 0.2 }), shell2 = soft('#6fa04a', { metalness: 0.2 }), leg = mat('#26331f'), bone = soft('#e6e2b8'), rubber = mat('#24282b', { roughness: 0.95 }), steel = chrome(), red = soft('#e2483d'), wood = '#c08a52';

  // ----- a big sleepy grub: a little round car -----
  const pet = r.put(new THREE.Group(), 0, 0, -3.6), grub = new THREE.Group(), car = new THREE.Group(), paint = soft('#5fb8c9', { roughness: 0.15 }), glass = soft('#dff3fa', { roughness: 0.05, metalness: 0.2 });
  const humps = new THREE.Group(); grub.add(humps);
  for (let i = 0; i < 6; i++) humps.add(size(ball(3.4, i % 2 ? shell : shell2, 0, 2.4 + Math.sin((i + 0.6) / 6 * Math.PI) * 1.7, i * 2.3 - 6.6, 26), 1.08, 0.85 + Math.sin((i + 0.6) / 6 * Math.PI) * 0.35, 0.75));
  humps.add(size(ball(2.6, shell, 0, 2.5, 6.6, 24), 1.2, 0.85, 0.7), ...[-1, 1].map(k => tube([[k * 0.9, 4.2, 6.6], [k * 1.8, 7, 7.4], [k * 3.2, 7.8, 8.6]], 0.13, leg)));
  car.add(size(ball(4, paint, 0, 2.9, 0, 34), 0.95, 0.55, 2.05), size(ball(3.4, paint, 0, 4.4, -0.8, 34), 0.95, 0.95, 1.2), ...[[Math.PI / 2, 1.1], [-Math.PI / 2, 0.9], [0.42, 0.7], [-0.42, 0.7], [Math.PI - 0.42, 0.7], [Math.PI + 0.42, 0.7]].map(([way, wide]) => size(mesh(new THREE.SphereGeometry(3.44, 16, 8, way - wide / 2, wide, 0.72, 0.6), glass, 0, 4.4, -0.8), 0.95, 0.95, 1.2)), box(7, 0.6, 0.5, steel, 0, 1.5, 8.1), box(7, 0.6, 0.5, steel, 0, 1.5, -8.1), box(2, 0.7, 0.1, '#fff6e6', 0, 2.3, 8.25));
  for (const x of [-3.4, 3.4]) for (const z of [-4.9, 4.9]) {
    grub.add(turn(mesh(new THREE.TorusGeometry(1.05, 0.55, 10, 26), leg, x, 1.6, z), 0, Math.PI / 2, 0)); for (let k = 0; k < 9; k++) { const a = k * 0.7; grub.add(turn(cone(0.13, 0.5, leg, x * 1.05, 1.6 + Math.sin(a) * 1.7, z + Math.cos(a) * 1.7, 5), Math.PI / 2 - a, 0, 0)); }
    car.add(turn(mesh(new THREE.TorusGeometry(1.05, 0.55, 14, 30), rubber, x, 1.6, z), 0, Math.PI / 2, 0), turn(cyl(0.85, 0.85, 0.5, steel, x, 1.6, z, 24), 0, 0, Math.PI / 2), size(ball(2.1, paint, x * 0.93, 2.3, z, 24), 0.6, 0.85, 1.1));
  }
  const smile = tube([[-1.5, 2, 8.3], [0, 1.5, 8.6], [1.5, 2, 8.3]], 0.12, leg); grub.add(smile);
  const lamps = [-1, 1].map(k => { const g = new THREE.Group(); g.position.set(k * 2.5, 3.5, 7.2); pet.add(g); const look = size(ball(0.5, '#10161a', 0, 0, 0.95, 18), 1, 1.2, 0.5); g.add(ball(1.05, soft('#fff6c4', { emissive: '#ffe27a', emissiveIntensity: 0.55 }), 0, 0, 0, 26)); r.pair('car', look, mesh(new THREE.TorusGeometry(1, 0.14, 8, 28), steel, 0, 0, 0.4), { parent: g }); return look; });
  r.pair('car', grub, car, { parent: pet }); r.block(0, -3.6, 9.4, 17.6);
  const puffs = [...Array(6)].map(() => { const o = ball(0.4, new THREE.MeshBasicMaterial({ color: '#e6ecd8', transparent: true, depthWrite: false }), 0, 0, 0, 10); o.castShadow = false; pet.add(o); return o; });

  // ----- belly plates with a handle: the garage door -----
  const slats = r.put(new THREE.Group(), 0, 0, -18.4), rows = new THREE.Group(), roller = new THREE.Group();
  for (let i = 0; i < 8; i++) { rows.add(size(turn(cyl(0.95, 0.95, 17, i % 2 ? shell2 : shell, 0, i * 1.6 + 0.8, 0, 14), 0, 0, Math.PI / 2), 1, 1, 0.6)); roller.add(box(17, 1.5, 0.6, soft('#f2efe6'), 0, i * 1.6 + 0.8, 0)); }
  rows.add(tube([[-1.4, 3.3, 0.6], [-0.8, 3.1, 1.3], [0.8, 3.1, 1.3], [1.4, 3.3, 0.6]], 0.22, bone)); roller.add(box(3, 0.35, 0.4, steel, 0, 3.2, 0.7), box(0.6, 13.4, 0.9, '#8b8378', -8.9, 6.7, 0.1), box(0.6, 13.4, 0.9, '#8b8378', 8.9, 6.7, 0.1));
  r.pair('roller', rows, roller, { parent: slats }); r.block(0, -18.6, 19, 2);

  // ----- curled up millipedes: a stack of tyres -----
  const stack = r.put(new THREE.Group(), 14.8, 0, 11.4), bugs = new THREE.Group(), tyres = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const x = Math.sin(i * 2) * 0.25, y = 0.8 + i * 1.5; bugs.add(mesh(new THREE.TorusGeometry(1.75, 0.75, 10, 26).rotateX(Math.PI / 2), i % 2 ? '#3a2c22' : '#2d2a1c', x, y, 0)); tyres.add(mesh(new THREE.TorusGeometry(1.75, 0.75, 14, 34).rotateX(Math.PI / 2), rubber, x, y, 0));
    for (let k = 0; k < 26; k++) { const a = k / 26 * Math.PI * 2 + i; bugs.add(turn(box(0.7, 0.14, 0.16, '#c98a3a', x + Math.cos(a) * 2.55, y - 0.15, Math.sin(a) * 2.55), 0, -a, -0.35)); tyres.add(turn(box(0.2, 1, 0.26, rubber, x + Math.cos(a) * 2.47, y, Math.sin(a) * 2.47), 0, -a, 0)); }
  }
  bugs.add(ball(0.7, '#c98a3a', 2, 6.4, 0.8), ball(0.2, '#fff', 2.5, 6.7, 1), ball(0.2, '#fff', 2.3, 6.7, 1.35), ball(0.1, '#111', 2.66, 6.72, 1.05), ball(0.1, '#111', 2.4, 6.72, 1.5)); r.pair('tyres', bugs, tyres, { parent: stack }); r.round(14.8, 11.4, 2.9);

  // ----- a stick insect with two webs: a bicycle -----
  const twig = r.put(new THREE.Group(), -17.6, 0, 3, Math.PI / 2), stick = new THREE.Group(), bike = new THREE.Group();
  const frame = [[[-3.8, 2.6, 0], [-1.6, 5.8, 0]], [[-3.8, 2.6, 0], [-0.4, 2.4, 0]], [[-1.9, 6.6, 0], [-0.4, 2.4, 0]], [[-0.4, 2.4, 0], [3, 6, 0]], [[-1.7, 6, 0], [3, 6.2, 0]], [[3.9, 2.6, 0], [2.8, 7, 0]]];
  frame.forEach(([a, b]) => { stick.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.12, 0.12], b], 0.17, mat('#8a7a3a'))); bike.add(tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], b], 0.2, red)); });
  for (const x of [-3.8, 3.9]) { stick.add(mesh(new THREE.TorusGeometry(2.4, 0.08, 6, 30), '#e8f0d8', x, 2.6, 0), mesh(new THREE.TorusGeometry(1.4, 0.05, 6, 24), '#e8f0d8', x, 2.6, 0), mesh(new THREE.TorusGeometry(0.6, 0.05, 6, 18), '#e8f0d8', x, 2.6, 0)); bike.add(mesh(new THREE.TorusGeometry(2.4, 0.2, 10, 40), rubber, x, 2.6, 0)); for (let i = 0; i < 8; i++) { stick.add(turn(cyl(0.03, 0.03, 4.8, '#e8f0d8', x, 2.6, 0, 5), 0, 0, i * Math.PI / 8)); bike.add(turn(cyl(0.03, 0.03, 4.8, steel, x, 2.6, 0, 5), 0, 0, i * Math.PI / 8)); } }
  stick.add(size(ball(0.5, '#a08c44', 2.7, 7.3, 0), 1.6, 0.8, 0.8), ball(0.14, '#fff', 3.2, 7.5, 0.3), tube([[2.8, 7.3, 0], [3.6, 8.3, 0.8], [3.2, 8.6, 1.6]], 0.08, '#8a7a3a'), tube([[2.8, 7.3, 0], [3.6, 8.3, -0.8], [3.2, 8.6, -1.4]], 0.08, '#8a7a3a'), size(ball(0.5, '#a08c44', -2, 6.8, 0), 1.7, 0.5, 0.9), mesh(new THREE.TorusGeometry(0.6, 0.08, 6, 16), '#8a7a3a', -0.4, 2.4, 0.2));
  bike.add(turn(cyl(0.12, 0.12, 2.8, steel, 2.7, 7.3, 0), Math.PI / 2, 0, 0), turn(cyl(0.2, 0.2, 0.7, rubber, 2.7, 7.3, 1.3), Math.PI / 2, 0, 0), turn(cyl(0.2, 0.2, 0.7, rubber, 2.7, 7.3, -1.3), Math.PI / 2, 0, 0), size(ball(0.5, rubber, -2, 6.8, 0), 1.7, 0.5, 0.9), mesh(new THREE.TorusGeometry(0.6, 0.12, 8, 20), steel, -0.4, 2.4, 0.2));
  for (const g of [stick, bike]) g.rotation.x = -0.14; r.pair('bike', stick, bike, { parent: twig }); r.block(-17.8, 3, 2.8, 12.6);

  // ----- feelers joined by hairs: a ladder -----
  const climb = r.put(new THREE.Group(), -13.4, 0, -14.4, 0.7), feel = new THREE.Group(), ladder = new THREE.Group();
  for (const x of [-1.3, 1.3]) { feel.add(tube([[x, 0, 0], [x * 1.05, 5, -1], [x, 10, -2], [x * 1.5, 13, -2.2]], 0.2, mat('#6a4a22'))); ladder.add(turn(box(0.35, 13, 0.5, wood, x, 6.4, -1.25), -0.2, 0, 0)); }
  for (let i = 0; i < 9; i++) { const y = 1 + i * 1.3; feel.add(turn(cyl(0.09, 0.09, 2.6, '#8a6a32', 0, y, -y * 0.2, 6), 0, 0, Math.PI / 2)); ladder.add(turn(cyl(0.17, 0.17, 2.6, wood, 0, y, -y * 0.2), 0, 0, Math.PI / 2)); }
  r.pair('ladder', feel, ladder, { parent: climb }); r.round(-13.8, -14.8, 1.9);

  // ----- jaws and spiky legs hung in neat rows: tools on a board, over a workbench -----
  const wall = r.put(new THREE.Group(), 18.9, 0, -4.4, -Math.PI / 2), claws = new THREE.Group(), tools = new THREE.Group();
  claws.add(box(13, 6, 0.4, mat('#3a5a30'), 0, 9.4, -0.6)); tools.add(box(13, 6, 0.4, '#d9b98a', 0, 9.4, -0.6)); for (let i = 0; i < 36; i++) for (const g of [claws, tools]) g.add(ball(0.09, '#1a2016', (i % 12) * 1.05 - 5.8, 7.4 + Math.floor(i / 12) * 1.9, -0.4, 6));
  const spanner = (m, h) => group(box(0.4, h, 0.25, m, 0, 0, 0), mesh(new THREE.TorusGeometry(0.5, 0.2, 8, 20, 4.4), m, 0, h / 2 + 0.4, 0).rotateZ(2.5), mesh(new THREE.TorusGeometry(0.42, 0.18, 8, 20), m, 0, -h / 2 - 0.3, 0));
  [3.4, 2.7, 2.1].forEach((h, i) => { for (const [g, m] of [[claws, soft('#4a3a1c')], [tools, steel]]) { const o = spanner(m, h); o.position.set(-5.2 + i * 1.6, 10, -0.1); g.add(o); } });
  const saw = new THREE.Shape(); saw.moveTo(0, 0); saw.lineTo(4.4, 0.5); saw.lineTo(4.4, 1.2); saw.lineTo(0, 1.8); const teeth = new THREE.ExtrudeGeometry(saw, { depth: 0.1, bevelEnabled: false });
  for (const [g, m, h] of [[claws, soft('#5a4a22'), soft('#8a6a32')], [tools, steel, red]]) { g.add(mesh(teeth, m, 0.8, 9.6, -0.2), box(1.2, 2, 0.35, h, 0.3, 10.5, -0.1), box(0.28, 3.4, 0.28, h === red ? wood : m, -0.6, 9.4, 0)); for (let i = 0; i < 10; i++) g.add(turn(cone(0.2, 0.35, m, 1.1 + i * 0.42, 9.55 + i * 0.045, -0.15, 4), Math.PI, 0, 0)); g.add(box(1.7, 0.7, 0.7, h === red ? steel : h, -0.6, 11.2, 0)); }
  claws.add(box(13, 0.9, 4, mat('#7a6a3a'), 0, 4.9, 1)); tools.add(box(13, 0.7, 4, wood, 0, 4.9, 1)); for (let i = 0; i < 9; i++) claws.add(size(ball(1.1, i % 2 ? '#8a7a42' : '#6a5a2e', i * 1.6 - 6.4, 4.7, 2.9, 9), 1, 0.5, 0.7));
  for (const x of [-5.6, 5.6]) for (const z of [-0.4, 2.4]) { claws.add(tube([[x, 4.8, z], [x * 1.1, 2.6, z * 1.3], [x, 0, z]], 0.3, leg)); tools.add(box(0.6, 4.8, 0.6, wood, x, 2.4, z)); }
  for (const [g, a, b] of [[claws, soft('#4a3a1c'), leg], [tools, soft('#4f86c6'), steel]]) g.add(box(1.4, 1.3, 1.2, a, 3.6, 5.9, 1.4), box(0.5, 1.5, 1.6, a, 5, 6.2, 1.4), turn(cyl(0.15, 0.15, 3, b, 5.6, 6, 1.4), 0, 0, Math.PI / 2), turn(cyl(0.1, 0.1, 1.8, b, 7, 6, 1.4), 0.4, 0, 0));
  r.pair('tools', claws, tools, { parent: wall }); r.block(18, -4.4, 5, 13.6);

  // ----- a long-nosed bug dripping goo: an oil can and its puddle -----
  const drip = r.put(new THREE.Group(), 8.6, 0, 6.8, 2.6), weevil = new THREE.Group(), can = new THREE.Group();
  weevil.add(size(ball(1.6, soft('#a8602a'), 0, 1.4, 0, 20), 1, 0.9, 1), tube([[0.6, 2.2, 0], [1.6, 3.6, 0], [3.6, 4.6, 0]], 0.2, soft('#a8602a')), ball(0.2, '#fff', 0.9, 2.5, 0.6), ball(0.2, '#fff', 0.9, 2.5, -0.6), ball(0.1, '#111', 1.02, 2.56, 0.7), ball(0.1, '#111', 1.02, 2.56, -0.7)); for (let i = 0; i < 6; i++) weevil.add(tube([[Math.cos(i * 1.05) * 1.2, 1, Math.sin(i * 1.05) * 1.2], [Math.cos(i * 1.05) * 2.1, 1.5, Math.sin(i * 1.05) * 2.1], [Math.cos(i * 1.05) * 2.5, 0, Math.sin(i * 1.05) * 2.5]], 0.12, leg, 10));
  can.add(cyl(0.5, 1.6, 2.4, soft('#f0b64a'), 0, 1.3, 0, 28), cyl(1.65, 1.65, 0.25, steel, 0, 0.13, 0, 28), tube([[0, 2.4, 0], [1.6, 3.6, 0], [3.6, 4.6, 0]], 0.17, steel), tube([[-0.6, 2.2, 0], [-2, 2.4, 0], [-1.6, 0.8, 0]], 0.17, steel));
  r.pair('oil', weevil, can, { parent: drip }); r.round(8.6, 6.8, 1.8);
  const puddle = mesh(new THREE.CircleGeometry(1.7, 30).rotateX(-Math.PI / 2).scale(1.3, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.05, metalness: 0.2, map: picture(256, 256, c => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 128); ['#15171a', '#2a2140', '#3a5a8a', '#4a9a7a', '#a89a4a', '#15171a'].forEach((k, i) => g.addColorStop(i / 5, k)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }) }), 3.8, 0.06, 0); puddle.castShadow = false; drip.add(puddle);
  const drop = size(ball(0.16, '#1c1c20', 3.7, 0, 0, 10), 1, 1.4, 1); drip.add(drop);

  // ----- stripy stings: traffic cones -----
  [[-8.8, 10.6], [-11.4, 8.4], [6.4, 13.2]].forEach(([x, z], i) => {
    const sting = group(turn(cone(1.1, 4, '#c98a2a', 0, 2, 0, 9), 0, 0, 0.06), cyl(0.55, 0.78, 0.8, '#3a2c14', 0, 2.1, 0, 9), rock(1.4, '#4c6f3a', 0, 0.1, 0, 1)), cone1 = group(cone(1.05, 4, soft('#f2762e'), 0, 2.2, 0, 28), cyl(0.56, 0.78, 0.8, soft('#ffffff'), 0, 2.2, 0, 28), box(2.8, 0.3, 2.8, soft('#f2762e'), 0, 0.15, 0));
    r.pair('cones', sting, cone1, { parent: r.put(new THREE.Group(), x, 0, z, i) }); r.round(x, z, 1.2);
  });

  // ----- two worms with toothy mouths: jump leads -----
  const worms = r.put(new THREE.Group(), -8.2, 0, 2.6);
  for (const k of [0, 1]) {
    const pts = [...Array(18)].map((_, i) => [Math.sin(i * 0.9 + k * 2) * 1.5 + k * 1.2, 0.28, i * 0.4 - 3.6]), end = pts[17], first = pts[0], skin = soft(k ? '#d9706a' : '#4a4a5a'), wire = soft(k ? '#e2483d' : '#24282b');
    const clip = (m, p, back) => { const g = group(turn(box(0.5, 0.16, 1.5, m, 0, 0.2, 0.7), -0.25, 0, 0), turn(box(0.5, 0.16, 1.5, m, 0, -0.02, 0.7), 0.05, 0, 0)); for (let i = 0; i < 4; i++) g.add(turn(cone(0.07, 0.22, m === steel ? steel : bone, i % 2 ? 0.15 : -0.15, 0.32, 0.9 + i * 0.15, 4), Math.PI, 0, 0)); g.position.set(...p); if (back) g.rotation.y = Math.PI; return g; };
    r.pair('leads', group(tube(pts, 0.26, skin, 70), clip(skin, end), clip(skin, first, true), ball(0.12, '#fff', end[0] - 0.2, 0.75, end[2] + 0.2), ball(0.12, '#fff', end[0] + 0.2, 0.75, end[2] + 0.2)), group(tube(pts, 0.17, wire, 70), clip(steel, end), clip(steel, first, true)), { parent: worms });
  }

  // ----- six-sided eggs: nuts and bolts -----
  [[3.4, 9.6], [2.2, 11], [-3.6, 8.6], [-4.6, 12.2], [11.4, 1.4], [10.2, 13.8], [-13.6, 12.6], [-12.2, 14]].forEach(([x, z], i) => {
    const g = r.put(new THREE.Group(), x, 0, z, i), hex = m => cyl(0.75, 0.75, 0.7, m, 0, 0.36, 0, 6);
    r.pair('nuts', group(hex(mat('#d8e6a0', { emissive: '#5a7a2a', emissiveIntensity: 0.3 })), size(ball(0.45, '#8aa84a', 0, 0.7, 0, 12), 1, 0.35, 1)), group(hex(steel), cyl(0.36, 0.36, i % 4 > 2 ? 2 : 0.74, i % 4 > 2 ? steel : rubber, 0, i % 4 > 2 ? 1 : 0.36, 0, 18)), { parent: g });
  });

  // ----- ribs, lights and a window -----
  const ribs = new THREE.Group(); s.add(ribs);
  for (const z of [-12, -4, 4, 12]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, c = Math.cos(a), n = Math.sin(a); pts.push([Math.sign(c) * Math.abs(c) ** 0.45 * 19.7, Math.abs(n) ** 0.6 * 15.6, z]); }
    const rib = tube(pts, 0.38, mat('#26401f'), 60); rib.castShadow = false; r.pair('end', rib, group(box(42, 0.8, 0.9, '#a57a4a', 0, H - 0.5, z)), { parent: ribs });
  }
  const glow = new THREE.MeshStandardMaterial({ color: '#e6ffb0', emissive: '#d8ff8a', emissiveIntensity: 0.9 });
  for (const x of [-7, 7]) r.pair('end', r.put(group(size(ball(1, glow, 0, 0, 0, 18), 0.8, 0.6, 3.4)), x, 14.6, 3), r.put(group(box(1.4, 0.4, 7.4, '#8b8378', 0, 0.4, 0), turn(cyl(0.35, 0.35, 7, mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8 }), 0, 0, 0), Math.PI / 2, 0, 0)), x, 14.6, 3));
  r.pair('end', null, r.put(group(box(0.3, 4.6, 8, '#ffffff', 0, 0, 0), box(0.1, 4, 7.4, mat('#bfe8ff', { emissive: '#bfe8ff', emissiveIntensity: 0.6 }), 0.2, 0, 0), box(0.2, 4.2, 0.3, '#ffffff', 0.26, 0, 0)), -20.7, 12, 3));
  G.wayOut(r, 0, 18.7, shell, shell2, '#e2483d');

  r.lightsUp = () => {
    const f0 = s.fog.color.clone(), bg = new THREE.Color('#f0e6d6'), a0 = sky.color.clone(), b0 = sky.groundColor.clone();
    r.tween(3, t => { s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.011, 0.002, t); sky.color.copy(a0).lerp(new THREE.Color('#ffffff'), t); sky.groundColor.copy(b0).lerp(new THREE.Color('#a89e92'), t); sun.intensity = lerp(0.35, 0.55, t); middle.intensity = lerp(0.7, 0.45, t); middle.color.set('#c8ff8a').lerp(new THREE.Color('#fff8ea'), t); });
  };

  // ----- every frame -----
  let tick = 1;
  r.ticks.push((dt, T) => {
    if (!r.done) {
      const b = breathe(dt); ribs.scale.set(1 + b * 0.008, 1 + b * 0.012, 1); humps.scale.set(1 + b * 0.02, 1 + b * 0.035, 1);
      if ((tick -= dt) < 0) { tick = rand(1, 3.5); for (let i = 0; i < 3; i++) G.sfx.tone(rand(1800, 2600), 0.02, { type: 'square', vol: 0.03, at: i * 0.07 }); }
    }
    const dx = clamp((G.player.pos.x - pet.position.x) * 0.05, -0.45, 0.45), dz = G.player.pos.z > 3 ? 0.95 : 0.8;
    lamps.forEach(l => l.position.set(dx, -0.1, dz));
    puffs.forEach((o, i) => { const t = (T * 0.3 + i / 6) % 1; o.position.set(-2 - Math.sin(i * 3) * 0.3, 0.9 + t * 1.6, -8.4 - t * 0.7); o.scale.setScalar(0.4 + t * 1.6); o.material.opacity = 0.35 * (1 - t); });
    const q = T * 0.7 % 1; drop.position.y = lerp(4.4, 0.1, q * q);
  });

  r.looks = 'the inside of a giant beetle'; r.hello = 'You are inside a giant beetle. But what room of the house is it really?';
  return r;
};
