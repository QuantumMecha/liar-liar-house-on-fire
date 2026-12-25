// Looks like the inside of a dragon. Is really a kitchen, and you are about as tall as an egg.
G.rooms.dragon = () => {
  const r = new Room({ id: 'dragon', name: 'Room 4', x: 19, z: 17, spawn: [0, 13] });
  r.really = 'Kitchen'; r.truth = '"Hrmph. Fine, I am a kitchen. The fire in my belly was only the oven."';
  const s = r.scene, H = 17, smoothMat = (c, o = {}) => mat(c, { flatShading: false, roughness: 0.4, ...o });

  // ----- light -----
  s.background = new THREE.Color('#1f0d0b');
  s.fog = new THREE.FogExp2('#4a1c10', 0.011);
  const sky = new THREE.HemisphereLight('#ffb98a', '#54202a', 0.55), sun = G.sun(s, '#ffd0a0', 0.35, 8, 32, 14, 28);
  const middle = new THREE.PointLight('#ff9a5a', 0.7, 60, 1); middle.position.set(0, 13, 3);
  const fireLight = new THREE.PointLight('#ff7a22', 1.2, 26, 1.3); fireLight.position.set(-5, 3, -11);
  s.add(sky, middle, fireLight);

  // ----- walls and floor: scales outside, tiles underneath -----
  const scales = repeat => picture(512, 512, c => {
    c.fillStyle = '#5e1b1e'; c.fillRect(0, 0, 512, 512);
    for (let j = 9; j >= -1; j--) for (let i = -1; i < 9; i++) {
      const x = i * 64 + (j % 2 ? 32 : 0) + 32, y = j * 64 + 20;
      c.fillStyle = ['#a8392f', '#97302c', '#b5483a'][(i * 5 + j * 3 + 20) % 3]; c.beginPath(); c.moveTo(x - 32, y - 20); c.quadraticCurveTo(x - 32, y + 30, x, y + 56); c.quadraticCurveTo(x + 32, y + 30, x + 32, y - 20); c.fill();
      c.strokeStyle = '#5e1b1e'; c.lineWidth = 5; c.stroke();
    }
  }, repeat);
  const breathe = G.beast(r, H, { roughness: 0.5, map: scales([7, 4]) }, { roughness: 0.55, map: scales([7, 6]) }, ['#a8392f', '#c45a3c', '#7e2a2a'], 1);
  const kitchenWall = w => new THREE.MeshStandardMaterial({ roughness: 0.6, map: picture(512, 512, c => {
    c.fillStyle = '#ffe9b0'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#ffffff' : '#9fd0c4'; c.fillRect(i * 64 + 2, 256 + j * 64 + 2, 60, 60); }
  }, [w / 12, 1]) });
  G.shell(r, H, kitchenWall, new THREE.MeshStandardMaterial({ color: '#fffaf0' }), true);
  G.floor(r, new THREE.MeshStandardMaterial({ roughness: 0.4, map: picture(256, 256, c => { c.fillStyle = '#f7f1e3'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#c9584a'; c.fillRect(0, 0, 128, 128); c.fillRect(128, 128, 128, 128); }, [5, 4.5]) }), 0.02, true);

  const horn = smoothMat('#f0dcb4'), hide = mat('#8e2e2c', { roughness: 0.5 }), gum = smoothMat('#c2503e'), wood = '#b77a45', white = smoothMat('#f8f6ee', { roughness: 0.25 }), gold = smoothMat('#ffc93d', { metalness: 0.35, roughness: 0.25 });

  // ----- the fire in its belly: a cooker -----
  const hot = r.put(new THREE.Group(), -5, 0, -14.6), gut = new THREE.Group(), cooker = new THREE.Group();
  gut.add(box(9.4, 8.4, 3.6, hide, 0, 4.2, -0.4));
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; gut.add(turn(rock(rand(0.7, 1.1), i % 2 ? '#a8392f' : '#7e2a2a', Math.cos(a) * 4.7, 4.3 + Math.sin(a) * 4.2, 1.1, 0), i, i, 0)); }
  gut.add(box(6.2, 4, 0.2, '#2a0a06', 0, 3.2, 1.45));
  for (const x of [-3.4, 3.4]) gut.add(tube([[x, 0.6, 1.6], [x * 1.05, 3, 2], [x, 5.6, 1.6]], 0.35, horn));
  for (const y of [1, 5.4]) gut.add(tube([[-3.4, y, 1.6], [0, y, 1.9], [3.4, y, 1.6]], 0.3, horn));
  for (let i = 0; i < 5; i++) gut.add(size(ball(0.42, gum, i * 1.5 - 3, 7, 1.6, 14), 1, 1, 0.8));
  cooker.add(box(9.4, 8.2, 4, white, 0, 4.1, -0.4), box(6.6, 4.4, 0.2, '#2d3338', 0, 3.2, 1.6), box(6, 3.6, 0.1, '#1a0f0c', 0, 3.2, 1.7), turn(cyl(0.16, 0.16, 6.6, chrome(), 0, 5.9, 2.1), 0, 0, Math.PI / 2), box(9.4, 3, 0.4, white, 0, 9.6, -2.2));
  for (let i = 0; i < 5; i++) cooker.add(turn(cyl(0.42, 0.42, 0.4, '#2d3338', i * 1.5 - 3, 7, 1.7, 18), Math.PI / 2, 0, 0), box(0.1, 0.4, 0.1, '#ffffff', i * 1.5 - 3, 7.15, 1.95));
  r.pair('fire', gut, cooker, { parent: hot }); r.block(-5, -15, 9.8, 5);
  for (const x of [-2.4, 2.4]) hot.add(mesh(new THREE.TorusGeometry(1.1, 0.2, 8, 30).rotateX(Math.PI / 2), mat('#ff5a26', { emissive: '#ff4a16', emissiveIntensity: 1 }), x, 8.55, 0));
  const flames = [0, 1, 2, 3, 4, 5, 6].map(i => { const o = cone(0.45, 2.2, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff8a2a' : '#ffd34d', toneMapped: false }), i * 0.78 - 2.34, 2.2, 1.85, 8); o.castShadow = false; hot.add(o); return o; });

  // ----- a round scaly thing puffing steam: a kettle -----
  const puffer = r.put(new THREE.Group(), 10.6, 0, 3.4, -0.7), snout = new THREE.Group(), kettle = new THREE.Group(), blue = smoothMat('#4f9fc4', { roughness: 0.2 });
  snout.add(size(ball(2.9, mat('#a8392f'), 0, 2.4, 0, 16), 1, 0.95, 1), tube([[-2.2, 2.6, 0], [-3.6, 3.4, 0], [-4.4, 5, 0]], 0.65, mat('#97302c')), tube([[-1.8, 4.4, 0], [-1, 6.8, 0], [1.2, 6.8, 0], [2, 4.4, 0]], 0.35, horn));
  for (let i = 0; i < 7; i++) snout.add(cone(0.35, 0.9, horn, Math.cos(i * 0.9) * 1.1, 4.95, Math.sin(i * 0.9) * 1.1, 7));
  snout.add(ball(0.5, gum, 0, 5.3, 0));
  kettle.add(cyl(2.1, 2.9, 4, blue, 0, 2.1, 0, 34), size(ball(2.1, blue, 0, 4.1, 0, 28), 1, 0.45, 1), ball(0.42, '#2d3338', 0, 5.3, 0), tube([[-2.2, 2.6, 0], [-3.6, 3.4, 0], [-4.4, 5, 0]], 0.55, blue), tube([[-1.8, 4.4, 0], [-1, 6.8, 0], [1.2, 6.8, 0], [2, 4.4, 0]], 0.32, smoothMat('#2d3338')), cyl(2.95, 2.95, 0.3, chrome(), 0, 0.15, 0, 34));
  r.pair('kettle', snout, kettle, { parent: puffer }); r.round(10.6, 3.4, 3);
  const puffs = [...Array(9)].map((_, i) => { const o = ball(0.5, new THREE.MeshBasicMaterial({ color: '#fff4ea', transparent: true, opacity: 0.4, depthWrite: false }), 0, 0, 0, 10); o.castShadow = false; puffer.add(o); return o; });

  // ----- the treasure: pots, pans and spoons -----
  const loot = r.put(new THREE.Group(), -13.2, 0, 7.8, 0.6), hoard = new THREE.Group(), pots = new THREE.Group();
  hoard.add(size(ball(3.4, gold, 0, 0, 0, 14), 1.1, 0.75, 1));
  for (let i = 0; i < 120; i++) { const a = rand(0, 6.28), q = rand(0, 3.9), y = Math.sqrt(Math.max(0, 1 - (q / 3.9) ** 2)) * 2.4; hoard.add(turn(cyl(0.38, 0.38, 0.1, gold, Math.cos(a) * q, y + 0.1, Math.sin(a) * q * 0.92, 12), rand(-0.6, 0.6), 0, rand(-0.6, 0.6))); }
  for (const [x, z, c] of [[-1.6, 1.4, '#e2483d'], [1.4, 1.8, '#3f7fd0'], [0.2, -1.4, '#4fa85a']]) hoard.add(rock(0.45, mat(c, { emissive: c, emissiveIntensity: 0.4 }), x, 2.3, z, 0));
  const pot = (R, h, y, c) => group(cyl(R, R, h, c, 0, y + h / 2, 0, 32), cyl(R + 0.12, R + 0.12, 0.16, c, 0, y + h, 0, 32), turn(cyl(0.22, 0.22, 3.4, '#2d3338', R + 1.6, y + h - 0.4, 0), 0, 0, Math.PI / 2));
  const copper = smoothMat('#d98a4f', { metalness: 0.35, roughness: 0.25 }); pots.add(pot(3.1, 1.9, 0, copper), turn(pot(2.4, 1.6, 1.95, chrome()), 0, 0.9, 0), turn(pot(1.7, 1.4, 3.6, copper), 0, 2, 0));
  const spoon = (x, z, lean) => { const g = group(cyl(0.12, 0.15, 6.4, chrome(), 0, 3.2, 0), size(ball(0.75, chrome(), 0, 7, 0, 18), 0.8, 1.2, 0.25)); g.position.set(x, 0.6, z); g.rotation.z = lean; return g; };
  loot.add(spoon(-2.7, 1.6, 0.35), spoon(2.4, 2.2, -0.4));
  r.pair('hoard', hoard, pots, { parent: loot }); r.round(-13.2, 7.8, 3.7);

  // ----- five fangs in a lump of jaw: a knife block -----
  const fangs = r.put(new THREE.Group(), 6.2, 0, -13.6, -0.25), jaw = new THREE.Group(), knives = new THREE.Group();
  jaw.add(turn(size(ball(2.6, gum, 0, 1.6, 0, 20), 1.35, 1, 0.95), 0, 0, 0)); knives.add(turn(box(6, 4, 2.8, '#8a5232', 0, 1.9, 0), -0.25, 0, 0));
  for (let i = 0; i < 5; i++) {
    const x = i * 1.15 - 2.3, h = [4.4, 5.4, 6, 5, 3.8][i];
    jaw.add(turn(cone(0.55, h, horn, x, 2.8 + h / 2, -0.5, 14), -0.25, 0, 0));
    knives.add(turn(box(0.3, 1.2, 1, chrome(), x, 4.2, -0.65), -0.25, 0, 0), turn(box(0.5, h * 0.55, 0.9, '#2d3338', x, 4.5 + h * 0.3, -0.75 - h * 0.05), -0.25, 0, 0));
  }
  r.pair('fangs', jaw, knives, { parent: fangs }); r.block(6.2, -13.6, 7, 3.6);

  // ----- a very tidy nest: an egg box -----
  const nest = r.put(new THREE.Group(), -5.6, 0, 3.8, 0.35), twigs = new THREE.Group(), carton = new THREE.Group();
  for (let i = 0; i < 90; i++) { const long = i % 2, side = i % 4 < 2 ? 1 : -1; twigs.add(turn(cyl(0.09, 0.12, rand(1.6, 3), ['#7a5233', '#8f6a42', '#5f432b'][i % 3], long ? rand(-3, 3) : side * 3.4, rand(0.1, 1.1), long ? side * 2.4 : rand(-2, 2), 5), rand(1.2, 1.9), long ? rand(1.2, 1.9) : rand(-0.4, 0.4), 0)); }
  twigs.add(box(6.6, 0.5, 4.6, '#6b4a2f', 0, 0.25, 0));
  carton.add(box(7, 1, 5, '#b9b0a4', 0, 0.5, 0), turn(box(7, 0.5, 4.8, '#c6beb2', 0, 3, -3.2), 1.25, 0, 0));
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = i * 2.2 - 2.2, z = j * 2.2 - 1.1; carton.add(cyl(1.05, 0.8, 0.9, '#a79e92', x, 1.1, z, 18)); nest.add(size(ball(0.95, smoothMat(['#e8b98c', '#f0cba4', '#dca878'][(i + j) % 3]), x, 1.75, z, 20), 1, 1.3, 1)); }
  r.pair('nest', twigs, carton, { parent: nest }); r.block(-5.6, 3.8, 7.4, 5.6);

  // ----- four leg bones and a flat back: a table, high over your head -----
  const back = r.put(new THREE.Group(), 1.2, 0, -5), bones = new THREE.Group(), table = new THREE.Group();
  bones.add(box(15, 0.7, 9, mat('#97302c'), 0, 9.6, 0)); for (let i = 0; i < 9; i++) bones.add(cone(0.7, 2, horn, i * 1.7 - 6.8, 10.8, 0, 6));
  for (let i = 0; i < 40; i++) bones.add(size(ball(1, i % 2 ? '#a8392f' : '#7e2a2a', (i % 10) * 1.6 - 7.2, 9.35, Math.floor(i / 10) * 2.6 - 3.9, 7), 1, 0.35, 1.4));
  table.add(box(15, 0.7, 9, wood, 0, 9.6, 0), box(12, 0.1, 9.1, mat('#ffffff', { map: picture(256, 256, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#5a93c988'; for (let i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 32, 256); c.fillRect(0, i * 64, 256, 32); } }, [3, 2]) }), 0, 9.98, 0));
  for (const x of [-6.6, 6.6]) for (const z of [-3.7, 3.7]) {
    bones.add(cyl(0.42, 0.42, 8.6, horn, x, 4.7, z), ball(0.75, horn, x - 0.4, 0.6, z), ball(0.75, horn, x + 0.4, 0.6, z), ball(0.7, horn, x - 0.35, 8.8, z), ball(0.7, horn, x + 0.35, 8.8, z));
    table.add(box(0.9, 9.4, 0.9, wood, x, 4.7, z)); r.round(1.2 + x, -5 + z, 0.8);
  }
  r.pair('table', bones, table, { parent: back });

  // ----- a dripping throat over a pool of spit: a tap and a sink -----
  const gulp = r.put(new THREE.Group(), -16.4, 0, -3.6, Math.PI / 2), ridge = new THREE.Group(), sink = new THREE.Group();
  for (let i = 0; i < 4; i++) { ridge.add(box(3.6, 5.6, 4, mat(i % 2 ? '#8e2e2c' : '#a03a32'), i * 3.8 - 5.7, 2.8, 0), size(ball(0.32, horn, i * 3.8 - 4.6, 4, 2.1), 1, 1, 0.7)); sink.add(box(3.7, 5.4, 4, '#5d9a8b', i * 3.8 - 5.7, 2.7, 0), box(3, 4.2, 0.2, '#6fae9e', i * 3.8 - 5.7, 2.6, 2.05), ball(0.26, chrome(), i * 3.8 - 4.7, 4, 2.3)); }
  ridge.add(size(mesh(new THREE.TorusGeometry(2.1, 0.55, 10, 30).rotateX(Math.PI / 2), gum, 0, 5.8, 0), 1.3, 1, 0.85), tube([[0, 5.6, -1.6], [0, 9, -1.6], [0, 10.2, -0.6], [0, 9, 0.4]], 0.5, gum)); for (let i = 0; i < 6; i++) ridge.add(cone(0.6, 1.6, horn, (i < 3 ? -7.2 : 4) + i % 3 * 1.6, 6.4, -1, 7));
  sink.add(box(15.6, 0.5, 4.4, '#e9d9bd', 0, 5.6, 0), size(mesh(new THREE.TorusGeometry(2.1, 0.3, 10, 30).rotateX(Math.PI / 2), chrome(), 0, 5.88, 0), 1.3, 1, 0.75), tube([[0, 5.6, -1.6], [0, 9, -1.6], [0, 10.2, -0.6], [0, 9, 0.4]], 0.28, chrome()), cyl(0.3, 0.36, 0.7, chrome(), -1.2, 6.2, -1.6), cyl(0.3, 0.36, 0.7, chrome(), 1.2, 6.2, -1.6));
  const pool = size(cyl(2, 2, 0.1, mat('#8fd3e0', { roughness: 0.1 }), 0, 5.94, 0, 28), 1.25, 1, 0.8); gulp.add(pool);
  r.pair('tap', ridge, sink, { parent: gulp }); r.block(-16.4, -3.6, 4.8, 15.6);
  const drop = size(ball(0.2, mat('#bfeaf5', { roughness: 0.1 }), 0, 0, 0.4, 10), 1, 1.4, 1); gulp.add(drop);

  // ----- a baby dragon with two slots in its back: a toaster -----
  const baby = r.put(new THREE.Group(), 8.6, 0, 9.4, -2.3), cub = new THREE.Group(), toaster = new THREE.Group(), green = smoothMat('#5da06a'), mint = smoothMat('#e2483d', { roughness: 0.2 });
  const cubBody = group(size(ball(1, green, 0, 1.9, 0, 28), 2.5, 1.5, 1.6), box(3.4, 0.5, 1.9, green, 0, 3.1, 0), ...[-1, 1].flatMap(k => [-1.5, -0.7, 0.1, 0.9].map((x, i) => turn(cone(0.5, 2.3 - i * 0.3, gum, x, 2.6, k * 1.9, 3), k * 1.1, 0, 0.5))), size(ball(1.3, green, 2.2, 3.4, 0, 20), 1.1, 0.95, 1), size(ball(0.7, green, 3.4, 3.1, 0, 16), 1, 0.7, 1), ...[-0.62, 0.62].flatMap(z => [ball(0.34, '#fff6dc', 3, 3.95, z, 16), ball(0.17, '#10161a', 3.26, 4, z * 1.08, 12), ball(0.09, '#1b2a1e', 4.02, 3.35, z * 0.4, 8)]), cone(0.25, 0.9, horn, 1.8, 4.8, -0.5, 7), cone(0.25, 0.9, horn, 1.8, 4.8, 0.5, 7), tube([[-2, 1.4, 0], [-3.4, 0.7, 0.3], [-4.2, 1.6, 0.8]], 0.4, green)); cub.add(cubBody);
  for (const z of [-0.6, 0.6]) { cubBody.add(box(3, 0.1, 0.55, '#1b2a1e', 0, 3.33, z)); toaster.add(box(3, 0.1, 0.55, '#1a1512', 0, 3.63, z)); }
  for (const x of [-1.5, 1.5]) for (const z of [-0.9, 0.9]) { cub.add(size(ball(0.55, green, x, 0.45, z), 1, 0.9, 1.1)); toaster.add(box(0.6, 0.4, 0.4, '#2d3338', x, 0.2, z)); }
  toaster.add(box(4.6, 3.2, 2.6, mint, 0, 2, 0), box(0.4, 0.3, 0.9, '#2d3338', 2.5, 2.8, 0), box(4.64, 0.3, 2.64, chrome(), 0, 0.6, 0));
  r.pair('baby', cub, toaster, { parent: baby }); r.round(8.6, 9.4, 2.4);
  const toast = [-0.6, 0.6].map(z => { const o = box(2.6, 1.6, 0.4, '#d9a05a', 0, 3.4, z); baby.add(o); return o; });

  // ----- the eye: a fried egg in a pan -----
  const socket = r.put(new THREE.Group(), 14.8, 0, -10.6, -Math.PI / 2 + 0.55), eye = G.eye('#ffb52e', '#8e2e2c', 0.4, '#fff6dc'), pan = new THREE.Group();
  eye.position.y = 5.4;
  const lids = group(eye, cyl(1.4, 2.6, 3.4, mat('#8e2e2c'), 0, 1.6, -0.4), size(ball(2.9, mat('#8e2e2c'), 0, 5.4, -1.9, 14), 1.15, 1.1, 0.7)); for (let i = 0; i < 5; i++) lids.add(turn(cone(0.4, 1.6, horn, i * 1.1 - 2.2, 8.6 - Math.abs(i - 2) * 0.35, -1.4, 7), 0, 0, (2 - i) * 0.25));
  const dish = group(cyl(3, 2.7, 0.7, '#2d3338', 0, 0, 0, 36), turn(cyl(0.28, 0.32, 4.6, '#2d3338', 0, 0.1, -5), Math.PI / 2, 0, 0), size(ball(1, white, 0.1, 0.38, 0.1, 22), 2.3, 0.18, 1.9), size(ball(1, white, -1.1, 0.36, 0.8, 18), 1.1, 0.16, 1), size(ball(0.85, smoothMat('#ffb52e', { roughness: 0.2 }), 0.1, 0.55, 0.1, 22), 1, 0.6, 1)); dish.position.y = 4; dish.rotation.x = 0.7;
  pan.add(dish, box(4, 2.6, 2, wood, 0, 1.3, -0.3)); r.pair('eye', lids, pan, { parent: socket }); r.round(14.8, -10.6, 3);

  // ----- a frozen lump that hums: a fridge -----
  const cold = r.put(new THREE.Group(), 16.8, 0, 11.2, -Math.PI / 2), ice = new THREE.Group(), fridge = new THREE.Group(), frost = mat('#bfe4f2', { roughness: 0.2, emissive: '#3f8fb0', emissiveIntensity: 0.35 });
  ice.add(box(6, 7.4, 3.4, frost, 0, 3.7, 0), box(5.8, 3.4, 3.2, frost, 0, 9.4, 0), box(0.4, 3, 0.4, horn, 2.2, 5, 1.9), box(0.4, 1.8, 0.4, horn, 2.2, 9.2, 1.9)); for (let i = 0; i < 16; i++) ice.add(turn(rock(rand(0.4, 0.9), frost, (i % 2 ? 1 : -1) * rand(2.4, 3.2), rand(0, 11), rand(-0.8, 1.4), 0), i, i, 0));
  for (let i = 0; i < 6; i++) ice.add(turn(cone(0.25, rand(0.8, 1.8), frost, i - 2.5, 7.1, 1.75, 6), Math.PI, 0, 0));
  fridge.add(box(6, 7.4, 3.4, white, 0, 3.7, 0), box(6, 3.6, 3.4, white, 0, 9.35, 0), box(0.3, 3, 0.4, chrome(), 2.3, 5, 1.95), box(0.3, 1.8, 0.4, chrome(), 2.3, 9.2, 1.95), box(1.6, 1.9, 0.05, '#ffe28a', -0.8, 5.4, 1.74), box(0.5, 0.5, 0.2, '#e2483d', -0.8, 6.3, 1.8), box(0.5, 0.5, 0.2, '#3f7fd0', 0.8, 9.8, 1.8));
  r.pair('fridge', ice, fridge, { parent: cold }); r.block(16.8, 11.2, 4, 6.4);

  // ----- ribs that are beams, lamp, window, spikes -----
  const ribs = new THREE.Group(); s.add(ribs);
  for (const z of [-11, -1, 9]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, c = Math.cos(a), n = Math.sin(a); pts.push([Math.sign(c) * Math.abs(c) ** 0.45 * 18.6, Math.abs(n) ** 0.6 * 15.6, z + n * 0.8]); }
    const rib = tube(pts, 0.5, horn, 60); rib.castShadow = false; r.pair('end', rib, null, { parent: ribs });
  }
  const shade = mesh(new THREE.CylinderGeometry(0.6, 2.2, 1.8, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#c9584a', side: THREE.DoubleSide, emissive: '#7a2a1a', emissiveIntensity: 0.4 }), 0, 13.4, 5); shade.castShadow = false;
  r.pair('end', group(tube([[0, 17, 5], [0.3, 15, 5], [0, 13.6, 5]], 0.4, gum), size(ball(0.9, mat('#ffd34d', { emissive: '#ff9a2a', emissiveIntensity: 1 }), 0, 13, 5), 1, 1.3, 1)), group(cyl(0.06, 0.06, 3, '#2d3338', 0, 15.5, 5), shade, ball(0.6, new THREE.MeshBasicMaterial({ color: '#fff1c4' }), 0, 12.9, 5)));
  const pane = picture(256, 200, c => { c.fillStyle = '#a9dcf0'; c.fillRect(0, 0, 256, 200); c.fillStyle = '#7dbb6a'; c.beginPath(); c.ellipse(128, 210, 190, 60, 0, 0, 7); c.fill(); c.fillStyle = '#ffe28a'; c.beginPath(); c.arc(200, 50, 22, 0, 7); c.fill(); });
  r.pair('end', null, r.put(group(box(0.3, 5, 8, '#ffffff', 0, 0, 0), box(0.1, 4.4, 7.2, new THREE.MeshBasicMaterial({ map: pane, toneMapped: false }), 0.2, 0, 0), box(0.2, 4.6, 0.3, '#ffffff', 0.26, 0, 0), box(0.5, 1.6, 9, '#c9584a', 0.4, 2.6, 0)), -19.6, 12.8, -3.6));
  G.wayOut(r, 0, 16.7, mat('#97302c'), smoothMat('#c45a3c'), '#5d9a8b');

  r.lightsUp = () => {
    const f0 = s.fog.color.clone(), bg = new THREE.Color('#fff0cf'), a0 = sky.color.clone(), b0 = sky.groundColor.clone();
    r.tween(3, t => { s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.011, 0.002, t); sky.color.copy(a0).lerp(new THREE.Color('#fffaf0'), t); sky.groundColor.copy(b0).lerp(new THREE.Color('#c9a58a'), t); sun.intensity = lerp(0.35, 0.55, t); middle.intensity = lerp(0.7, 0.45, t); middle.color.set('#ff9a5a').lerp(new THREE.Color('#fff0d0'), t); });
  };

  // ----- every frame -----
  let growl = 4;
  r.start = () => G.sfx.steady(180, 0.05);
  r.ticks.push((dt, T) => {
    if (!r.done) {
      const b = breathe(dt); ribs.scale.set(1 + b * 0.008, 1 + b * 0.014, 1); cubBody.scale.y = 1 + b * 0.03;
      if ((growl -= dt) < 0) { growl = rand(7, 13); G.sfx.tone(70, 1.4, { to: 42, type: 'sawtooth', vol: 0.1 }); }
    }
    eye.userData.tick(dt);
    flames.forEach((f, i) => { const k = 0.75 + 0.35 * Math.sin(T * 7 + i * 2.1) + 0.15 * Math.sin(T * 13 + i); f.scale.set(1, k, 1); f.position.y = 1.4 + k * 1.05; });
    fireLight.intensity = 1.2 + Math.sin(T * 9) * 0.12 + Math.sin(T * 15.3) * 0.1;
    puffs.forEach((o, i) => { const t = (T * 0.35 + i / 9) % 1; o.position.set(-4.5 - t * 1.6 + Math.sin(i * 4 + T) * 0.2, 5.3 + t * 5, Math.cos(i * 3 + T) * 0.3); o.scale.setScalar(0.4 + t * 1.8); o.material.opacity = 0.45 * (1 - t); });
    const q = T * 0.8 % 1; drop.position.y = lerp(8.9, 6, q * q); pool.scale.set(1.25 + 0.03 * Math.sin(q * 12), 1, 0.8);
    const up = T % 7; toast.forEach(o => { o.position.y = up < 0.25 ? 3.2 + up * 8 : up < 0.5 ? 5.2 - (up - 0.25) * 4 : up < 5 ? 4.2 : lerp(4.2, 3.2, Math.min(1, up - 5)); });
  });

  r.looks = 'the inside of a dragon'; r.hello = 'You are inside a dragon. But what room of the house is it really?';
  return r;
};
