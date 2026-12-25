// Looks like the inside of a sleeping whale. Is really a living room, and you are about as tall as a teacup.
G.rooms.whale = () => {
  const r = new Room({ id: 'whale', name: 'Room 3', x: 18, z: 17, spawn: [0, 13], odd: 6 });
  r.realName = 'The Living Room';
  const s = r.scene, H = 16;
  const PING = [262, 330, 392, 494, 587], TINT = ['#ff6b5e', '#ffb52e', '#58d07a', '#4db4ff', '#c58bff'];
  const song = r.song = (() => { let g; do g = shuffle([0, 1, 2, 3, 4]).slice(0, 3); while (g.every((v, i) => !i || v > g[i - 1])); return g; })();
  let awake = false, heard = false, sung = false, feather = false, tickles = 0, sneezed = false, life = 0, shake = 0, gust = 0;

  // ----- light -----
  s.background = new THREE.Color('#2a0d14');
  s.fog = new THREE.FogExp2('#4a1822', 0.012);
  const sky = new THREE.HemisphereLight('#ffc2b0', '#6b2233', 0.3);
  const sun = G.sun(s, '#ffd9c0', 0.35, 8, 32, 14, 27);
  const middle = new THREE.PointLight('#ffb08a', 0.45, 60, 1);
  middle.position.set(0, 11, 2);
  const tummyLight = new THREE.PointLight('#ff8a2a', 1, 22, 1.4);
  tummyLight.position.set(-13, 2.6, 4);
  s.add(sky, middle, tummyLight);

  // ----- walls and floor -----
  const flesh = (w, h, repeat) => picture(w, h, c => {
    c.fillStyle = '#d9707a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { c.fillStyle = ['#e2808a', '#cf6470', '#c95b69'][i % 3]; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(12, 60), rand(8, 30), rand(0, 3), 0, 7); c.fill(); }
    c.globalAlpha = 0.5; c.strokeStyle = '#a63f55'; c.lineCap = 'round';
    for (let i = 0; i < 16; i++) { let x = rand(0, w), y = rand(0, h), a = rand(0, 6.28); c.lineWidth = rand(1.5, 4.5); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 14; k++) { a += rand(-0.6, 0.6); x += Math.cos(a) * 14; y += Math.sin(a) * 14; c.lineTo(x, y); } c.stroke(); }
    c.globalAlpha = 1;
  }, repeat);
  const belly = new THREE.SphereGeometry(1, 72, 40), bp = belly.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), q = (Math.abs(x) ** 6 + Math.abs(y) ** 6 + Math.abs(z) ** 6) ** (-1 / 6);
    const lump = 1 - 0.022 * (1 + Math.sin(x * 9 + z * 5) * Math.sin(y * 8 + z * 7));
    bp.setXYZ(i, x * q * 18.8 * lump, y * q * 15.7 * lump, z * q * 17.8 * lump);
  }
  belly.computeVertexNormals();
  const skin = mesh(belly, G.wiped(new THREE.MeshStandardMaterial({ side: THREE.BackSide, roughness: 0.45, map: flesh(1024, 1024, [3, 2]) }), r.wipe, false));
  skin.castShadow = false; s.add(skin);
  const wallpaper = w => new THREE.MeshStandardMaterial({ roughness: 0.95, map: picture(256, 256, c => {
    c.fillStyle = '#7fae98'; c.fillRect(0, 0, 256, 256);
    for (const [x, y] of [[64, 64], [192, 192]]) for (let i = 0; i < 6; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 3); c.fillStyle = i % 2 ? '#9cc5b0' : '#e9f0dc'; c.beginPath(); c.ellipse(0, -26, 8, 20, 0, 0, 7); c.fill(); c.restore(); }
  }, [w / 7, H / 7]) });
  G.shell(r, H, wallpaper, new THREE.MeshStandardMaterial({ color: '#fdf5e4' }), true);
  const floor = (m, y, inside) => { const o = mesh(new THREE.PlaneGeometry(40, 38).rotateX(-Math.PI / 2), G.wiped(m, r.wipe, inside), 0, y, 0); o.castShadow = false; s.add(o); };
  floor(new THREE.MeshStandardMaterial({ roughness: 0.4, map: flesh(1024, 1024, [3, 3]) }), 0, false);
  floor(new THREE.MeshStandardMaterial({ roughness: 0.55, map: picture(512, 512, c => {
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#b9794a', '#ad6f42', '#c28351', '#b27446'][i]; c.fillRect(i * 128, 0, 128, 512); c.fillStyle = '#80502f'; c.fillRect(i * 128, 0, 4, 512); c.fillRect(i * 128, (i * 190) % 512, 128, 4); }
  }, [3, 2]) }), 0.02, true);
  const rug = mesh(new THREE.CircleGeometry(9, 60).rotateX(-Math.PI / 2), G.wiped(new THREE.MeshStandardMaterial({ roughness: 1, map: picture(512, 512, c => { ['#d9663f', '#f3dcb8', '#2f6b73', '#f3dcb8', '#d9663f', '#f0b64a'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(256, 256, 256 - i * 40, 0, 7); c.fill(); }); }) }), r.wipe, true), 1, 0.05, 1);
  rug.castShadow = false; s.add(rug);
  G.scatter(r, new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.35 }), 1300, o => {
    o.position.set(rand(-17.5, 17.5), rand(-0.06, 0.02), rand(-16.5, 16.5)); o.scale.set(rand(0.6, 1.5), rand(0.4, 1.1), rand(0.6, 1.5));
    return ['#e58a93', '#d8707c', '#ee9ea2'][Math.floor(Math.random() * 3)];
  }, false);

  // ----- ribs, which are the beams in the ceiling -----
  const ribs = new THREE.Group(); s.add(ribs);
  const bone = mat('#f4e6d0', { roughness: 0.5, flatShading: false });
  for (const z of [-9.6, -3.2, 3.2, 9.6]) {
    const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, c = Math.cos(a), n = Math.sin(a); pts.push([Math.sign(c) * Math.abs(c) ** 0.45 * 17.7, Math.abs(n) ** 0.6 * 14.6, z + n * 0.8]); }
    const rib = tube(pts, 0.5, bone, 60); rib.castShadow = false;
    r.pair('end', rib, group(box(38, 1.1, 1.3, '#8a5a3a', 0, H - 0.55, z)), { parent: ribs });
  }

  // ----- the heart, which is a grandfather clock -----
  const chest = r.put(new THREE.Group(), 15, 0, -7, -Math.PI / 2);
  const red = new THREE.MeshStandardMaterial({ color: '#c4303f', roughness: 0.3, emissive: '#ff3040', emissiveIntensity: 0 });
  const heart = new THREE.Group(); heart.position.y = 5;
  heart.add(size(ball(2.3, red, -0.75, 0.6, 0, 26), 1, 1.05, 0.9), size(ball(2.1, red, 0.95, 0.5, 0, 26), 1, 1.05, 0.9), size(ball(2.2, red, 0.05, -1.1, 0.1, 26), 1.05, 1.15, 0.9));
  for (const [pts, w] of [[[[0.2, 2, 0], [0.5, 4, -0.2], [2.4, 5, -0.8], [3, 8, -2]], 0.6], [[[-1.2, 2, 0], [-1.6, 4, -0.4], [-1.4, 9, -1.6]], 0.5], [[[-2, -1, -0.6], [-4, -2.6, -1], [-6, -4.6, -1.6]], 0.36], [[[2, -1.4, -0.6], [4, -3, -1], [5.4, -5, -1.4]], 0.36]]) heart.add(tube(pts, w, mat('#a3324e', { roughness: 0.35, flatShading: false })));
  const spots = [0, 1, 2, 3, 4].map(i => { const a = (i - 2) * 0.42, o = ball(0.3, new THREE.MeshBasicMaterial({ color: '#5a1622', toneMapped: false }), Math.sin(a) * 1.95, 0.35 - Math.abs(i - 2) * 0.1, 0.9 + Math.cos(a) * 1.4, 14); o.castShadow = false; heart.add(o); return o; });
  const clock = new THREE.Group(), wood = '#7a4527', dark = '#5b3320';
  clock.add(box(4.4, 1.6, 2.6, dark, 0, 0.8, 0), box(3.2, 6.4, 2, wood, 0, 4.8, 0), box(4.2, 3.8, 2.4, dark, 0, 9.7, 0), turn(box(3, 3, 2.2, wood, 0, 11.4, 0), 0, 0, Math.PI / 4), box(2.2, 4.8, 0.1, '#2b1a12', 0, 4.8, 1.0),
    turn(cyl(1.6, 1.6, 0.12, mat('#fff6e0', { flatShading: false }), 0, 9.7, 1.24, 36), Math.PI / 2, 0, 0), box(0.12, 1.1, 0.06, '#2b1a12', 0, 10.2, 1.34), turn(box(0.14, 0.85, 0.06, '#2b1a12', 0.32, 9.5, 1.34), 0, 0, 1.0));
  for (let i = 0; i < 12; i++) clock.add(box(0.1, 0.26, 0.05, dark, Math.sin(i * Math.PI / 6) * 1.35, 9.7 + Math.cos(i * Math.PI / 6) * 1.35, 1.32).rotateZ(-i * Math.PI / 6));
  const swing = group(cyl(0.05, 0.05, 3.4, '#e8b23a', 0, -1.7, 0), turn(cyl(0.6, 0.6, 0.12, mat('#f0b93a', { metalness: 0.4, roughness: 0.3, flatShading: false }), 0, -3.5, 0, 28), Math.PI / 2, 0, 0));
  swing.position.set(0, 7.1, 1.12); clock.add(swing);
  r.pair('heart', heart, clock, { parent: chest });
  r.block(15.2, -7, 3.2, 5.2);
  let beat = 0, step = -1, spotOff = 0;
  r.use(chest, [0, 4.4, 0.6], [5.4, 7, 5], () => r.shown('heart') ? 'Look at the grandfather clock' : awake ? 'Listen to the heart' : 'Give the big still heart a push', () => {
    if (r.shown('heart')) return G.say('Tick, tock. As steady as a heartbeat.');
    if (awake) {
      if (!heard) {
        heard = true; G.sfx.spot();
        G.note(song.map(n => c => { const cols = n > 2 ? 2 : 1, rows = Math.ceil((n + 1) / cols); c.fillStyle = '#3b1420'; c.fillRect(0, 0, 96, 96); c.fillStyle = TINT[n]; for (let k = 0; k <= n; k++) { const row = Math.floor(k / cols), alone = cols === 1 || row === rows - 1 && (n + 1) % cols; c.beginPath(); c.arc(48 + (alone ? 0 : (k % cols - 0.5) * 34), 48 + (row - (rows - 1) / 2) * 29, 12, 0, 7); c.fill(); } }));
      }
      return G.say('Ba-dum, ba-dum. It is humming a tune with three notes. The teeth have the same dots.', 6);
    }
    awake = true; step = -3; beat = 0;
    G.sfx.tone(60, 0.5, { vol: 0.5 });
    G.say('Ba-dum! It starts beating, and hums a little tune.', 6);
  }, 8);

  // ----- the mouth, which is a piano -----
  const mouth = r.put(new THREE.Group(), 0, 0, -14.6);
  const lips = new THREE.Group(), piano = new THREE.Group(), gum = mat('#c2475c', { roughness: 0.3, flatShading: false });
  const hole = mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#1c0509' }), 0, 4.6, -1.9); hole.scale.set(7.6, 4.8, 1); hole.castShadow = false;
  const ring = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; ring.push([Math.cos(a) * 7.8, 4.6 + Math.sin(a) * 5, -1.7]); }
  lips.add(hole, tube(ring, 0.75, gum, 70), size(ball(1, gum, 0, 0.6, 0.2, 26), 7.6, 1.15, 1.7));
  for (let i = 0; i < 6; i++) { const x = i * 1.9 - 4.75; lips.add(turn(cone(0.62, 2.1 - Math.abs(x) * 0.12, mat('#fff3dc', { flatShading: false }), x, 8.3 - Math.abs(x) * 0.24, -1.2, 14), Math.PI, 0, 0)); }
  piano.add(box(14, 9.4, 2, '#3a2219', 0, 4.7, -1.4), box(14.4, 0.4, 2.6, '#4d2e20', 0, 9.5, -1.3), box(14, 0.7, 3.6, '#3a2219', 0, 1.35, 0.6), box(1, 1.3, 1, '#3a2219', -6.3, 0.6, 1.7), box(1, 1.3, 1, '#3a2219', 6.3, 0.6, 1.7), box(1, 1.7, 3, '#4d2e20', -6.4, 2.2, 0.8), box(1, 1.7, 3, '#4d2e20', 6.4, 2.2, 0.8),
    turn(box(5, 3.2, 0.1, mat('#ffffff', { map: picture(512, 330, c => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 512, 330); c.strokeStyle = '#8b8378'; c.lineWidth = 3; for (let l = 0; l < 3; l++) for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(24, 40 + l * 96 + k * 12); c.lineTo(488, 40 + l * 96 + k * 12); c.stroke(); } c.fillStyle = '#2b1a12'; for (let i = 0; i < 18; i++) { const x = 60 + (i % 6) * 76, y = 48 + Math.floor(i / 6) * 96 + (i * 7 % 4) * 12; c.beginPath(); c.ellipse(x, y, 10, 7, -0.3, 0, 7); c.fill(); c.fillRect(x + 7, y - 36, 3, 36); } }) }), 0, 6.7, -0.2), -0.12, 0, 0));
  for (const x of [-1.15, 1.15, 3.45]) piano.add(box(0.9, 0.5, 1.7, '#231612', x, 3.1, 0.1));
  piano.add(box(0.9, 0.5, 1.7, '#231612', -3.45, 3.1, 0.1));
  r.pair('mouth', lips, piano, { parent: mouth });
  r.block(0, -14.8, 15.4, 5);
  const played = [];
  const teeth = [0, 1, 2, 3, 4].map(i => {
    const g = new THREE.Group(); g.position.set((i - 2) * 2.3, 1.4, 1.4); mouth.add(g);
    const dots = (z, y, flat) => [...Array(i + 1)].map((_, k) => { const cols = i > 2 ? 2 : 1, rows = Math.ceil((i + 1) / cols), row = Math.floor(k / cols), last = row === rows - 1 && (i + 1) % cols; const o = ball(0.2, new THREE.MeshStandardMaterial({ color: TINT[i], emissive: TINT[i], emissiveIntensity: 0.55, roughness: 0.4 }), last || cols === 1 ? 0 : (k % cols - 0.5) * 0.62, y - (row - (rows - 1) / 2) * 0.58, z, 12); if (flat) o.scale.z = 0.35; return o; });
    const tooth = new THREE.LatheGeometry([[0, 2.75], [0.5, 2.68], [0.82, 2.3], [0.95, 1.4], [0.9, 0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 22);
    const fake = group(size(mesh(tooth, mat('#fff3dc', { roughness: 0.3, flatShading: false, side: THREE.DoubleSide })), 1.02, 1, 0.75), ...dots(0.68, 1.35));
    const real = group(box(2.2, 1.35, 3, mat('#fffaf0', { roughness: 0.25 }), 0, 0.75, -0.3), ...dots(1.22, 0.78, true).map(o => { o.scale.multiplyScalar(0.62); o.position.y = 0.78 + (o.position.y - 0.78) * 0.62; o.position.x *= 0.7; return o; }));
    r.pair('mouth', fake, real, { parent: g });
    r.use(g, [0, 1.4, 0.2], [2.2, 3.2, 2.6], () => r.shown('mouth') ? 'Play the piano key' : 'Tap the tooth', () => {
      ping(i, 0.35);
      r.tween(0.35, t => { g.position.y = 1.4 - Math.sin(t * Math.PI) * 0.35; });
      if (sung || r.done) return;
      if (!awake) return G.say('Ping! The tooth plays a note. Nothing stirs.');
      if (!heard) return G.say('The big heart is beating out a tune. Go and listen to it first.');
      if (played.includes(i)) return G.say('You have done that one. What comes next?');
      if (i !== song[played.length]) { G.sfx.wrong(); return G.say('Not that one yet. Count the dots on the teeth.'); }
      G.tick(played.length); played.push(i);
      if (played.length === song.length) sing(); else G.say(`Yes! ${played.length} of ${song.length}.`);
    }, 6);
    return g;
  });
  const ping = (i, vol) => { G.sfx.tone(PING[i], 0.7, { type: 'triangle', vol }); G.sfx.tone(PING[i] * 2, 0.35, { vol: vol * 0.35 }); };
  const sing = () => {
    sung = true; shake = 0.5; G.note();
    song.forEach((n, i) => { G.sfx.tone(PING[n] / 2, 1.1, { to: PING[n] / 2 * 1.12, vol: 0.4, at: 0.5 + i * 0.42 }); G.sfx.tone(PING[n], 1.1, { to: PING[n] * 1.1, vol: 0.14, at: 0.55 + i * 0.42 }); });
    G.say('"Ooooo-OOOOO-ooo!" The whale sings along! Its teeth were piano keys all this time.', 6);
    r.reveal('mouth', 0.6); r.reveal('heart', 2);
    r.after(4.2, () => {
      r.reveal('tongue'); fluff.visible = true;
      G.sfx.tone(120, 0.6, { to: 70, vol: 0.4 });
      G.say('The tongue flops back. No, it is a sofa! Something soft was lost underneath it.', 6);
      r.after(0.4, () => r.tween(0.9, t => { const z = lerp(-1.5, -5, smooth(t)); tongue.position.z = z; tongue.position.y = Math.sin(t * Math.PI) * 0.9; tongueWall.z = z - 0.4; }));
    });
  };

  // ----- the tongue, which is a sofa -----
  const tongue = r.put(new THREE.Group(), 1, 0, -1.5), tongueWall = r.block(1, -1.9, 10.4, 5);
  const lick = mat('#d9465e', { roughness: 0.3, flatShading: false }), slab = new THREE.Group(), sofa = new THREE.Group();
  slab.add(size(ball(1, lick, -2.3, 0.9, 0, 30), 3.4, 1.9, 2.7), size(ball(1, lick, 2.3, 0.9, 0, 30), 3.4, 1.9, 2.7), size(ball(1, lick, 0, 0.8, 0.3, 30), 4.4, 1.6, 2.6));
  for (let i = 0; i < 46; i++) { const x = rand(-4.6, 4.6), q = 1 - ((Math.abs(x) - 2.3) / 3.4) ** 2, z = rand(-1.5, 1.9); slab.add(ball(rand(0.12, 0.22), '#ea7486', x, 0.85 + 1.8 * Math.sqrt(Math.max(0.05, Math.min(q, 1) - (z / 2.8) ** 2)), z, 8)); }
  const cloth = mat('#d9533f', { flatShading: false }), cushion = mat('#e8705a', { flatShading: false });
  sofa.add(box(10, 1.5, 4.6, cloth, 0, 1.2, -0.3), box(10, 4.6, 1.3, cloth, 0, 3.1, -2.2), box(1.4, 3, 4.8, cloth, -4.7, 2, -0.3), box(1.4, 3, 4.8, cloth, 4.7, 2, -0.3), box(3.9, 0.8, 3.4, cushion, -2, 2.3, 0.1), box(3.9, 0.8, 3.4, cushion, 2, 2.3, 0.1), turn(box(2, 2, 0.7, '#f0b64a', -2.9, 3.6, -0.9), -0.25, 0.2, 0.15), turn(box(2, 2, 0.7, '#2f6b73', 3, 3.6, -0.9), -0.25, -0.2, -0.1));
  for (const x of [-4.4, 4.4]) for (const z of [-2.2, 1.6]) sofa.add(cyl(0.25, 0.18, 0.5, dark, x, 0.25, z));
  r.pair('tongue', slab, sofa, { parent: tongue });
  r.use(tongue, [0, 1.8, 0], [10.4, 3.6, 5.4], () => r.shown('tongue') ? 'Bounce on the sofa' : 'Poke the tongue', () => {
    G.sfx.tone(140, 0.25, { to: 90, vol: 0.3 });
    r.tween(0.4, t => { tongue.scale.y = 1 - Math.sin(t * Math.PI) * 0.12; });
    G.say(r.shown('tongue') ? 'Boing. Very comfy. You find 20 cents and an old crisp.' : 'Squidgy. And there is a row of buttons sewn along it. Something soft is stuck underneath.');
  }, 5.5);

  // ----- a feather (duster), for tickling -----
  const plume = ['#ffe28a', '#fff6e6', '#ffd34d'].map(c => mat(c, { emissive: c, emissiveIntensity: 0.35, flatShading: false }));
  const feathers = () => { const g = new THREE.Group(); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1.5 + (i % 9) * 0.14; g.add(turn(size(ball(0.3, plume[i % 3], Math.cos(a) * 0.32, y, Math.sin(a) * 0.32, 8), 0.5, 1.2, 0.5), Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9)); } g.add(cyl(0.09, 0.11, 1.7, '#8a5232', 0, 0.7, 0)); return g; };
  const fluff = r.put(feathers(), 1, 1, -0.6); fluff.visible = false; fluff.rotation.z = 0.5;
  const held = feathers(); held.scale.setScalar(0.32); held.visible = false; s.add(held); held.traverse(o => { o.castShadow = false; });
  r.use(null, [1, 1.4, -0.6], [3.4, 3, 2.6], () => fluff.visible ? 'Pick up the feather' : '', () => { fluff.visible = false; feather = held.visible = true; G.sfx.good(); G.say('A very tickly feather. Go and tickle something!'); }, 6);

  // ----- the dangly thing at the back of a throat, which is a lamp -----
  const dangle = r.put(new THREE.Group(), -7, H - 0.6, -3);
  const blob = group(cyl(0.7, 0.3, 7, gum, 0, -3.5, 0), size(ball(1.15, gum, 0, -8.6, 0, 24), 1, 1.75, 1), cyl(0.3, 0.55, 1.6, gum, 0, -7.2, 0));
  const shade = mesh(new THREE.CylinderGeometry(0.9, 2.2, 2.2, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#f7e3b4', side: THREE.DoubleSide, emissive: '#ffbf5e', emissiveIntensity: 0.55 }), 0, -8, 0); shade.castShadow = false;
  const bulb = ball(0.6, new THREE.MeshBasicMaterial({ color: '#fff1c4', toneMapped: false }), 0, -8.5, 0); bulb.castShadow = false;
  r.pair('dangle', blob, group(cyl(0.06, 0.06, 7.4, dark, 0, -3.6, 0), shade, bulb), { parent: dangle });
  r.use(dangle, [0, -9.2, 0], [2.8, 5.4, 2.8], () => r.shown('dangle') ? 'Admire the lamp' : feather && !sneezed ? 'Tickle the dangly thing' : 'Look at the dangly thing', () => {
    if (r.shown('dangle')) return G.say('A nice warm lamp. It is not ticklish any more.');
    if (!feather) { G.sfx.tone(200, 0.2, { to: 260 }); return G.say('It wobbles. It looks very, very ticklish, but your finger is too small to do it.'); }
    if (sneezed) return;
    tickles++; shake = 0.12 * tickles;
    r.tween(0.9, t => { dangle.rotation.z = Math.sin(t * 22) * 0.12 * (1 - t); held.userData.wave = Math.sin(t * 30) * (1 - t); });
    for (let i = 0; i < 2 + tickles; i++) G.sfx.tone(150 + tickles * 45, 0.14, { to: 210 + tickles * 50, vol: 0.3, at: i * 0.17 });
    if (tickles < 3) return G.say(tickles === 1 ? '"Hoo hoo." The walls wobble. Do it again!' : '"HOO HOO HOO! Ah... ahh..." One more should do it!');
    sneezed = true; G.say('"Ahh... AHHH..."', 2);
    r.tween(1.7, t => { swell = t * 0.05; });
    r.after(1.8, sneeze);
  }, 7);
  let swell = 0;
  const drops = [];
  const sneeze = () => {
    swell = 0; shake = 1.4; gust = 1; held.visible = false;
    G.sfx.hiss(1.1, 900, 0.9, 300); G.sfx.tone(320, 0.7, { to: 70, type: 'sawtooth', vol: 0.25 });
    G.say('AAAH-CHOOOO! A key shoots out and lands by the sofa.', 7);
    for (let i = 0; i < 90; i++) { const o = ball(rand(0.06, 0.2), new THREE.MeshBasicMaterial({ color: ['#cfeaf5', '#ffffff', '#a8dcef'][i % 3], transparent: true, opacity: 0.8 }), rand(-4, 4), rand(3, 7), -14, 6); o.castShadow = false; o.userData.v = new V3(rand(-6, 6), rand(1, 7), rand(12, 28)); s.add(o); drops.push(o); }
    r.reveal('dangle', 0.4); r.reveal('lungs', 0.7);
    key.visible = true;
    r.tween(1.5, t => { key.position.set(lerp(0, 1, t), lerp(5, 1.4, t) + Math.sin(t * Math.PI) * 5, lerp(-13, 2.4, t)); key.rotation.x = t * 14; }, () => { key.rotation.x = 0; keyDown = true; G.sfx.click(); });
  };
  const key = G.keyModel(); key.visible = false; s.add(key);
  let keyDown = false;
  r.use(key, [0, 0, 0], [2.6, 2.6, 2.6], () => keyDown ? 'Take the key' : '', () => { keyDown = false; key.visible = false; r.hasKey = true; G.sfx.good(); G.showPlace(); G.say('A soggy key! Take it back to where you came in.'); }, 6);

  // ----- odd things -----
  const socket = r.put(new THREE.Group(), -14.6, 0, -10, Math.PI / 2 - 0.35);
  const eye = new THREE.Group(), gaze = new THREE.Group(), lid = mat('#c7566a', { roughness: 0.4, flatShading: false, side: THREE.DoubleSide }), hemi = up => new THREE.SphereGeometry(2.5, 28, 12, 0, 7, up ? 0 : Math.PI / 2, Math.PI / 2);
  eye.position.y = 5;
  gaze.add(ball(2.3, mat('#fff8ee', { roughness: 0.15, flatShading: false }), 0, 0, 0, 32), size(ball(1.25, mat('#2f8f9c', { roughness: 0.2, flatShading: false }), 0, 0, 1.42, 26), 1, 1, 0.75), size(ball(0.7, mat('#10161a', { roughness: 0.1, flatShading: false }), 0, 0, 2, 22), 1, 1, 0.55), ball(0.2, new THREE.MeshBasicMaterial({ color: '#fff' }), 0.45, 0.5, 2.24, 10));
  const top = mesh(hemi(true), lid), low = mesh(hemi(false), lid);
  eye.add(gaze, top, low);
  const eyeball = group(eye, cyl(1.3, 2.2, 3, lid, 0, 1.4, -0.4), size(ball(2.9, lid, 0, 5, -1.9, 22), 1.15, 1.1, 0.7)), bowl = new THREE.Group();
  const glass = mesh(new THREE.SphereGeometry(2.3, 32, 22, 0, 7, 0.62), new THREE.MeshStandardMaterial({ color: '#d8f3fa', transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 0, 5, 0), waterIn = mesh(new THREE.SphereGeometry(2.2, 32, 22, 0, 7, 1.05), new THREE.MeshStandardMaterial({ color: '#6fc6dc', transparent: true, opacity: 0.45, depthWrite: false }), 0, 5, 0);
  glass.castShadow = waterIn.castShadow = false;
  const gold = mat('#ff8a2a', { flatShading: false, emissive: '#8a3000' }), fish = group(size(ball(0.55, gold, 0, 0, 0), 1.4, 0.9, 0.6), turn(size(cone(0.5, 0.8, gold, -1, 0, 0, 12), 1, 1, 0.3), 0, 0, -Math.PI / 2), ball(0.1, '#10161a', 0.45, 0.12, 0.28, 8), ball(0.1, '#10161a', 0.45, 0.12, -0.28, 8));
  bowl.add(box(4.6, 0.4, 4, '#a9693f', 0, 2.5, 0), box(0.4, 2.4, 0.4, dark, -1.9, 1.2, -1.6), box(0.4, 2.4, 0.4, dark, 1.9, 1.2, -1.6), box(0.4, 2.4, 0.4, dark, -1.9, 1.2, 1.6), box(0.4, 2.4, 0.4, dark, 1.9, 1.2, 1.6), fish, waterIn, glass);
  r.pair('eye', eyeball, bowl, { parent: socket }); r.round(-14.8, -10, 2.9);
  r.use(socket, [0, 4.6, 0], [5.4, 6, 5.4], () => r.shown('eye') ? 'Wave at the goldfish' : awake ? 'Stare back at the eye' : 'Look at the closed eye', () => {
    G.sfx.tone(500, 0.12, { to: 800 }); if (r.shown('eye')) return G.say('Blub.'); if (!awake) return G.say('Fast asleep. It has not got a heartbeat, which is a bit worrying.');
    blink = 0.4; r.odd('eye', 'It blinks. Then something small and orange swims right across it.');
  }, 7);
  let blink = 0, open = 0;

  const tum = r.put(new THREE.Group(), -16.6, 0, 4, Math.PI / 2), tummy = new THREE.Group(), fire = new THREE.Group();
  const juice = new THREE.MeshBasicMaterial({ color: '#ff9a3a', toneMapped: false });
  const mouthRing = []; for (let i = 0; i <= 21; i++) { const a = i / 20 * Math.PI * 2; mouthRing.push([Math.cos(a) * 3.3, 2.6 + Math.sin(a) * 2.7, 0.3]); }
  const pit = mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: '#5a1208' }), 0, 2.6, 0.2); pit.scale.set(3.2, 2.6, 1);
  tummy.add(tube(mouthRing, 0.65, gum, 60), pit);
  fire.add(box(9, 6.4, 1.8, '#b5543c', 0, 3.2, -0.4), box(10, 0.6, 2.8, '#fff0d8', 0, 6.6, 0), box(5.4, 4.2, 0.2, '#1d100c', 0, 2.1, 0.52), box(7, 0.35, 2.6, '#8b8378', 0, 0.18, 1), cyl(0.5, 0.35, 1.3, '#2f6b73', -3.6, 7.5, 0), box(1.6, 1.6, 0.2, '#f0b64a', 3, 7.7, 0));
  for (let i = 0; i < 24; i++) fire.add(box(1.25, 0.05, 0.05, '#e9cdb0', (i % 6) * 1.6 - 4, 4.7 + Math.floor(i / 6) * 0.5, 0.53));
  for (const [x, a] of [[-0.6, 0.3], [0.6, -0.3]]) fire.add(turn(cyl(0.3, 0.3, 3, dark, x, 0.75, 1), 0, a, Math.PI / 2));
  r.pair('tummy', tummy, fire, { parent: tum }); r.block(-16.8, 4, 3.4, 9.6);
  const flames = [0, 1, 2, 3, 4, 5].map(i => { const o = cone(0.5, 1.9, i % 2 ? juice : new THREE.MeshBasicMaterial({ color: '#ffd34d', toneMapped: false }), i * 0.62 - 1.55, 1.7, 0.95, 8); o.castShadow = false; tum.add(o); return o; });
  r.use(tum, [0, 3, 0.6], [8, 6, 3], () => r.shown('tummy') ? 'Warm your hands' : 'Peer into the tummy', () => { G.sfx.tone(70, 0.9, { to: 45, type: 'sawtooth', vol: 0.12 }); r.odd('tummy', r.shown('tummy') ? 'Toasty.' : 'Grrrumble. It is warm, it crackles, and it smells of toasted marshmallows.'); }, 7);

  const chestAir = [[12.6, 5.4], [12.6, 11.4]].map(([x, z], i) => {
    const g = r.put(new THREE.Group(), x, 0, z), lung = new THREE.Group(), pink = mat('#e99aa6', { roughness: 0.35, flatShading: false });
    lung.add(size(ball(2.6, pink, 0, 2.6, 0, 26), 1, 1.25, 1), size(ball(1.7, pink, 0.6, 5, 0, 22), 1, 1.2, 1), tube([[0.6, 6, 0], [1.4, 9, 0], [3.4, 13, 0]], 0.45, gum));
    const c = mat(['#4f86c6', '#f0b64a'][i], { flatShading: false });
    r.pair('lungs', lung, group(size(ball(2.8, c, 0, 1.2, 0, 26), 1, 0.55, 1), size(ball(2, c, 0.9, 2.3, 0, 22), 0.75, 0.9, 1.05), ball(0.2, c, 1, 4.1, 0, 8)), { parent: g });
    r.round(x, z, 2.5);
    r.use(g, [0, 2.6, 0], [5, 5.4, 5], () => r.shown('lungs') ? 'Flop into the beanbag' : 'Squeeze the pink balloon', () => { G.sfx.hiss(0.8, 700, 0.35, 250); r.tween(0.5, t => { g.scale.y = 1 - Math.sin(t * Math.PI) * 0.15; }); r.odd('lungs', r.shown('lungs') ? 'Fwump. Best seat in the whale.' : 'Fwuff! It breathes, but it feels like it is stuffed with tiny foam beads.'); }, 5.5);
    return lung;
  });

  const guts = r.put(new THREE.Group(), -11.5, 0, 12), wool = new THREE.Group(), coils = new THREE.Group();
  for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 4 + i, q = 2.3 - i * 0.32 + Math.sin(k * 1.3) * 0.25; pts.push([Math.cos(a) * q, 0.45 + i * 0.62 + Math.sin(k * 0.9 + i) * 0.18, Math.sin(a) * q]); } coils.add(tube(pts, 0.42, mat(['#e88a96', '#dd7484'][i % 2], { roughness: 0.3, flatShading: false }), 90)); }
  const yarn = (R, c, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(ball(R, c, 0, 0, 0, 20)); for (let i = 0; i < 9; i++) g.add(turn(mesh(new THREE.TorusGeometry(R * 1.0, R * 0.05, 5, 30), '#fff0e4'), i * 0.35, i * 0.8, 0)); return g; };
  wool.add(yarn(1.7, '#ef8fb0', -0.6, 1.7, 0), yarn(1.2, '#5aa9a3', 1.7, 1.2, 1), yarn(1.1, '#f0b64a', 1.1, 1.1, -1.6), turn(cyl(0.09, 0.09, 6, '#d9dfe4', -0.4, 3.3, 0.2), 0.3, 0, 0.7), turn(cyl(0.09, 0.09, 6, '#d9dfe4', -0.6, 3.3, 0), -0.2, 0, -0.6));
  r.pair('guts', coils, wool, { parent: guts }); r.round(-11.5, 12, 2.6);
  r.use(guts, [0, 1.8, 0], [5.6, 4, 5.6], () => r.shown('guts') ? 'Look at the wool' : 'Prod the wiggly guts', () => { G.sfx.tone(180, 0.3, { to: 320 }); r.odd('guts', r.shown('guts') ? 'Somebody is knitting a very small jumper.' : 'Not slimy at all. Fuzzy. One end has started to unravel.'); }, 5.5);

  const lost = r.put(new THREE.Group(), 7.2, 0, 8.4, 0.7);
  const rem = group(box(1.5, 0.5, 4.6, '#2d3338', 0, 0.28, 0), ball(0.22, '#e2483d', 0, 0.55, -1.8, 10)); for (let i = 0; i < 12; i++) rem.add(box(0.3, 0.12, 0.26, '#cfd6db', (i % 3 - 1) * 0.42, 0.57, Math.floor(i / 3) * 0.6 - 1));
  r.pair('bone', group(turn(cyl(0.36, 0.36, 3.6, bone, 0, 0.45, 0), Math.PI / 2, 0, 0), ball(0.55, bone, -0.35, 0.5, 1.9), ball(0.55, bone, 0.35, 0.5, 1.9), ball(0.55, bone, -0.35, 0.5, -1.9), ball(0.55, bone, 0.35, 0.5, -1.9)), rem, { parent: lost });
  r.use(lost, [0, 0.6, 0], [2.4, 1.8, 5.4], () => r.shown('bone') ? 'Press the remote' : 'Look at the old bone', () => { G.sfx.click(); r.odd('bone', r.shown('bone') ? 'Click. Nothing. It needs batteries. It always needs batteries.' : 'A bone with twelve little rubber buttons. One says "volume".'); }, 5.5);

  // ----- the way out: a bit of skin that is far too flat -----
  const flap = group(box(4.8, 9.4, 0.5, mat('#b84a60', { roughness: 0.4 }), 0, 4.7, 0), ball(0.32, mat('#e8b23a', { metalness: 0.4, roughness: 0.3, emissive: '#7a5200' }), 1.7, 4, -0.45), box(0.22, 0.5, 0.1, '#2a0d14', 1.7, 3.1, -0.27));
  for (const y of [1.4, 3.1, 4.8, 6.5, 8.2]) flap.add(size(ball(0.5, gum, -0.4, y, -0.2, 12), 3, 0.35, 0.4));
  const door = G.door(5, 10.5, '#3f7f77');
  flap.position.set(0, 0, 16.7); door.position.set(0, 0, 17.6); door.rotation.y = Math.PI;
  r.pair('door', flap, door); r.block(0, 17.2, 5.6, 1.2);
  let leaving = false;
  r.use(null, [0, 3.5, 16.7], [5.2, 7, 1.2], () => r.done ? G.nextLabel() : r.hasKey ? 'Use the key' : 'Knock on the flat bit of skin', () => {
    if (r.done) { if (!leaving) { leaving = true; r.tween(0.6, t => door.userData.open(t)); G.go(G.next()); } return; }
    if (!r.hasKey) { G.sfx.tone(180, 0.1, { type: 'triangle' }); G.sfx.tone(180, 0.1, { type: 'triangle', at: 0.2 }); return r.odd('door', 'Knock knock. Skin is not usually made of wood. It has a keyhole, too.'); }
    r.askWhat('The key turns. The whale stops breathing and listens. "So, tiny thing. What am I, really?"', ['A submarine', 'A fish shop', 'A living room', 'A cinema'], 'A living room',
      '"Nope! Think about it. I am a room, and I am very much alive..."', () => {
        r.hasKey = false;
        G.say('"Ha! A LIVING room. I have been waiting years for someone to get that."', 7);
        const f0 = s.fog.color.clone(), bg = new THREE.Color('#ffe9cc'), a0 = sky.color.clone(), b0 = sky.groundColor.clone(), i0 = sky.intensity;
        r.tween(3, t => { s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.012, 0.002, t); sky.color.copy(a0).lerp(new THREE.Color('#fff6e4'), t); sky.groundColor.copy(b0).lerp(new THREE.Color('#c79a72'), t); sky.intensity = lerp(i0, 0.62, t); sun.intensity = lerp(0.35, 0.55, t); middle.color.set('#ffb08a').lerp(new THREE.Color('#ffe2b0'), t); });
      });
  }, 6);

  // ----- plain living room things that only show at the end -----
  const tv = group(box(0.5, 5.4, 9, '#20262b', 0, 5.6, 0), box(0.1, 4.8, 8.4, mat('#35506b', { emissive: '#35506b', emissiveIntensity: 0.5 }), -0.27, 5.6, 0), box(2.6, 2.2, 10, '#a9693f', -0.4, 1.1, 0));
  tv.position.set(18.5, 0, 8.4); r.pair('end', null, tv);
  const view = picture(256, 200, c => { c.fillStyle = '#a9dcf0'; c.fillRect(0, 0, 256, 200); c.fillStyle = '#fff'; c.beginPath(); c.arc(70, 60, 20, 0, 7); c.arc(96, 54, 26, 0, 7); c.arc(122, 62, 18, 0, 7); c.fill(); c.fillStyle = '#7dbb6a'; c.beginPath(); c.ellipse(128, 210, 190, 60, 0, 0, 7); c.fill(); });
  const win = group(box(0.3, 7, 8, '#ffffff', 0, 0, 0), box(0.1, 6.2, 7.2, new THREE.MeshBasicMaterial({ map: view, toneMapped: false }), 0.2, 0, 0), box(0.2, 6.4, 0.3, '#ffffff', 0.26, 0, 0), box(0.6, 8.6, 2.2, '#f0b64a', 0.5, -0.2, -4.6), box(0.6, 8.6, 2.2, '#f0b64a', 0.5, -0.2, 4.6), turn(cyl(0.15, 0.15, 12.6, '#a9693f', 0.6, 4.3, 0), Math.PI / 2, 0, 0));
  win.position.set(-18.7, 9.6, -7.5); r.pair('end', null, win);
  const whale = group(box(6, 4, 0.3, '#a9693f', 0, 0, 0), box(5.4, 3.4, 0.1, mat('#ffffff', { map: picture(320, 200, c => { c.fillStyle = '#bfe6ef'; c.fillRect(0, 0, 320, 200); c.fillStyle = '#4b7fa6'; c.beginPath(); c.ellipse(150, 115, 95, 52, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(232, 110); c.lineTo(296, 62); c.lineTo(284, 112); c.lineTo(300, 142); c.fill(); c.fillStyle = '#e8f3f5'; c.beginPath(); c.ellipse(130, 142, 66, 22, 0, 0, 7); c.fill(); c.fillStyle = '#10161a'; c.beginPath(); c.arc(88, 104, 6, 0, 7); c.fill(); c.strokeStyle = '#4b7fa6'; c.lineWidth = 5; c.beginPath(); c.moveTo(130, 62); c.quadraticCurveTo(128, 34, 108, 32); c.moveTo(130, 62); c.quadraticCurveTo(132, 34, 152, 32); c.stroke(); }) }), 0, 0, 0.15));
  whale.position.set(0, 12, -17.8); r.pair('end', null, whale);

  // ----- plain whale things that vanish -----
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, b = size(ball(rand(0.5, 1.3), ['#e58a93', '#c95b69', '#d8707c'][i % 3], side * rand(16.6, 18), rand(0, 1), rand(-15, 15), 14), 1, 0.8, 1);
    r.pair('end', b, null);
  }
  const drip = tube([[4, 15, -11], [4.4, 12, -11], [4.1, 9.6, -11]], 0.14, mat('#f2c4c9', { roughness: 0.2, flatShading: false })); r.pair('end', drip, null);

  // ----- every frame -----
  const note = (n, on) => { spots.forEach((o, i) => o.material.color.set(on && i <= n ? TINT[n] : '#5a1622')); };
  let pulse = 0, breathT = 0;
  r.ticks.push((dt, T) => {
    life += ((awake ? 1 : 0.12) - life) * Math.min(1, dt * 0.8);
    if (!r.done) {
      sky.intensity = lerp(0.3, 0.62, life); middle.intensity = lerp(0.35, 0.8, life);
      const was = breathT % (Math.PI * 2); breathT += dt * 1.25;
      const b = Math.sin(breathT) * life + swell * 30;
      if (awake && !G.paused && was < Math.PI / 2 && breathT % (Math.PI * 2) >= Math.PI / 2) G.sfx.hiss(1.8, 260, 0.1, 160);
      skin.scale.set(1 - 0.012 + b * 0.012, 1 - 0.012 + b * 0.014, 1 - 0.012 + b * 0.012);
      ribs.scale.set(1 + b * 0.008, 1 + b * 0.014, 1);
      chestAir.forEach((l, i) => { if (!r.shown('lungs')) { const k = 1 + b * 0.1; l.scale.set(k, 1 + b * 0.07, k); } });
    }
    // The heart hums its four notes, then rests for two beats
    if (awake) {
      beat += dt;
      if (beat > 0.95) {
        beat = 0; step++; pulse = 1;
        const far = Math.hypot(G.player.pos.x - 14, G.player.pos.z + 7), vol = clamp(1.3 - far / 26, 0.35, 1);
        if (!sung && step >= 0) { const n = song[step % 5]; if (n !== undefined) { note(n, true); spotOff = 0.6; ping(n, 0.17 * vol); } }
        if (r.done || r.shown('heart')) G.sfx.tone(step % 2 ? 900 : 1150, 0.03, { type: 'square', vol: 0.025 * vol });
        else { G.sfx.tone(62, 0.16, { to: 45, vol: 0.4 * vol }); G.sfx.tone(55, 0.18, { to: 40, vol: 0.3 * vol, at: 0.2 }); }
      }
      if (spotOff > 0 && (spotOff -= dt) <= 0) note(0, false);
      pulse = Math.max(0, pulse - dt * 2.6);
      if (!r.shown('heart')) heart.scale.setScalar(1 + pulse * 0.1);
      red.emissiveIntensity = 0.1 + pulse * 0.45;
    }
    swing.rotation.z = Math.sin(T * Math.PI / 0.95) * 0.16;
    // The eye watches you
    open += ((awake && blink <= 0 ? 1 : 0) - open) * Math.min(1, dt * (blink > 0 ? 25 : 6));
    if (blink > 0) blink -= dt; else if (awake && Math.random() < dt * 0.22) blink = 0.16;
    top.rotation.x = -0.75 * open; low.rotation.x = 0.6 * open;
    gaze.lookAt(G.camera.position);
    fish.position.set(Math.cos(T * 0.7) * 1.05, 4.7 + Math.sin(T * 1.1) * 0.35, Math.sin(T * 0.7) * 1.05); fish.rotation.y = -T * 0.7 - Math.PI / 2;
    flames.forEach((f, i) => { const k = 0.75 + 0.35 * Math.sin(T * 7 + i * 2.1) + 0.15 * Math.sin(T * 13 + i); f.scale.set(1, k, 1); f.position.y = 0.75 + k * 0.95; });
    tummyLight.intensity = 1 + Math.sin(T * 9) * 0.1 + Math.sin(T * 15.3) * 0.08;
    if (!tickles) dangle.rotation.z = Math.sin(T * 1.25) * 0.03;
    if (fluff.visible) fluff.position.y = 1 + Math.sin(T * 2) * 0.15;
    if (keyDown) { key.rotation.y = T; key.position.y = 1.4 + Math.sin(T * 2) * 0.15; }
    for (const o of drops) if (o.visible) { o.userData.v.y -= 9 * dt; o.position.addScaledVector(o.userData.v, dt); if (o.position.y < 0 || o.position.z > 17) o.visible = false; }
    if (gust > 0) { gust -= dt; G.player.vz += 26 * dt * Math.max(0, gust); }
    if (shake > 0) { shake = Math.max(0, shake - dt * 0.9); G.camera.position.x += rand(-1, 1) * shake * 0.12; G.camera.position.y += rand(-1, 1) * shake * 0.12; }
    if (held.visible) { held.position.set(0.55, -0.62, -1.1).applyEuler(G.camera.rotation).add(G.camera.position); held.rotation.set(G.camera.rotation.x - 0.5, G.camera.rotation.y, -0.35 + (held.userData.wave || 0) * 0.3, 'YXZ'); }
  });

  r.shown = n => r.pairs.some(p => p.name === n && p.shown);
  r.hello = 'Dark. Warm. A bit squishy. You are inside something very, very big.';
  r.next = () => {
    if (r.done) return ['Go through the door', 'The door is where you came in.', [0, 5, 16.6]];
    if (r.hasKey) return ['Take the key to the flat bit of skin', 'It is right where you came in. It has a keyhole.', [0, 5, 16.6]];
    if (keyDown) return ['Get the key', 'It landed near the sofa.', [1, 2.4, 2.4]];
    if (sneezed) return ['Hold on tight!', 'The whale is about to sneeze.'];
    if (feather) return ['Tickle the dangly thing', 'It hangs down from the roof, on the left. Tickle it three times.', [-7, 9, -3]];
    if (fluff.visible) return ['Pick up the feather', 'It is on the floor in front of the sofa.', [1, 3, -0.6]];
    if (sung) return ['Listen to the whale sing', 'What a lovely voice.'];
    if (heard) return ['Tap the teeth in this order', 'Count the dots on each tooth. Match them from left to right.', [(song[played.length] - 2) * 2.3, 4.8, -13.2]];
    if (awake) return ['Listen to the heart', 'Go back to the big red heart and listen to its tune.', [15, 7.6, -7]];
    return ['Wake up the big red heart', 'It is on the right, and it is not beating. Give it a push.', [15, 7.6, -7]];
  };
  return r;
};
