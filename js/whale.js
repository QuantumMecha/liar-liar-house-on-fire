// Looks like the inside of a sleeping whale. Is really a living room, and you are about as tall as a teacup.
G.rooms.whale = () => {
  const r = new Room({ id: 'whale', name: 'Room 3', x: 18, z: 17, spawn: [0, 13] });
  r.really = 'Living room'; r.truth = '"Ha! A LIVING room. I have been waiting years for someone to get that."';
  const s = r.scene, H = 16;

  // ----- light -----
  s.background = new THREE.Color('#2a0d14');
  s.fog = new THREE.FogExp2('#4a1822', 0.012);
  const sky = new THREE.HemisphereLight('#ffc2b0', '#6b2233', 0.6);
  const sun = G.sun(s, '#ffd9c0', 0.35, 8, 32, 14, 27);
  const middle = new THREE.PointLight('#ffb08a', 0.75, 60, 1);
  middle.position.set(0, 11, 2);
  const tummyLight = new THREE.PointLight('#ff8a2a', 1, 22, 1.4);
  tummyLight.position.set(-13, 2.6, 4);
  s.add(sky, middle, tummyLight);

  // ----- walls and floor -----
  const pinks = ['#d9707a', '#e2808a', '#cf6470', '#c95b69'];
  const breathe = G.beast(r, H, { roughness: 0.45, map: G.flesh(pinks, '#a63f55', [3, 2]) }, { roughness: 0.4, map: G.flesh(pinks, '#a63f55', [3, 3]) }, ['#e58a93', '#d8707c', '#ee9ea2']);
  const wallpaper = w => new THREE.MeshStandardMaterial({ roughness: 0.95, map: picture(256, 256, c => {
    c.fillStyle = '#7fae98'; c.fillRect(0, 0, 256, 256);
    for (const [x, y] of [[64, 64], [192, 192]]) for (let i = 0; i < 6; i++) { c.save(); c.translate(x, y); c.rotate(i * Math.PI / 3); c.fillStyle = i % 2 ? '#9cc5b0' : '#e9f0dc'; c.beginPath(); c.ellipse(0, -26, 8, 20, 0, 0, 7); c.fill(); c.restore(); }
  }, [w / 7, H / 7]) });
  G.shell(r, H, wallpaper, new THREE.MeshStandardMaterial({ color: '#fdf5e4' }), true);
  G.floor(r, new THREE.MeshStandardMaterial({ roughness: 0.55, map: picture(512, 512, c => {
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#b9794a', '#ad6f42', '#c28351', '#b27446'][i]; c.fillRect(i * 128, 0, 128, 512); c.fillStyle = '#80502f'; c.fillRect(i * 128, 0, 4, 512); c.fillRect(i * 128, (i * 190) % 512, 128, 4); }
  }, [3, 2]) }), 0.02, true);
  const rug = mesh(new THREE.CircleGeometry(9, 60).rotateX(-Math.PI / 2), G.wiped(new THREE.MeshStandardMaterial({ roughness: 1, map: picture(512, 512, c => { ['#d9663f', '#f3dcb8', '#2f6b73', '#f3dcb8', '#d9663f', '#f0b64a'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(256, 256, 256 - i * 40, 0, 7); c.fill(); }); }) }), r.wipe, true), 1, 0.05, 1);
  rug.castShadow = false; s.add(rug);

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
  const clock = new THREE.Group(), wood = '#7a4527', dark = '#5b3320';
  clock.add(box(4.4, 1.6, 2.6, dark, 0, 0.8, 0), box(3.2, 6.4, 2, wood, 0, 4.8, 0), box(4.2, 3.8, 2.4, dark, 0, 9.7, 0), turn(box(3, 3, 2.2, wood, 0, 11.4, 0), 0, 0, Math.PI / 4), box(2.2, 4.8, 0.1, '#2b1a12', 0, 4.8, 1.0),
    turn(cyl(1.6, 1.6, 0.12, mat('#fff6e0', { flatShading: false }), 0, 9.7, 1.24, 36), Math.PI / 2, 0, 0), box(0.12, 1.1, 0.06, '#2b1a12', 0, 10.2, 1.34), turn(box(0.14, 0.85, 0.06, '#2b1a12', 0.32, 9.5, 1.34), 0, 0, 1.0));
  for (let i = 0; i < 12; i++) clock.add(box(0.1, 0.26, 0.05, dark, Math.sin(i * Math.PI / 6) * 1.35, 9.7 + Math.cos(i * Math.PI / 6) * 1.35, 1.32).rotateZ(-i * Math.PI / 6));
  const pendulum = () => { const g = group(cyl(0.05, 0.05, 3.4, '#e8b23a', 0, -1.7, 0), turn(cyl(0.6, 0.6, 0.12, mat('#f0b93a', { metalness: 0.4, roughness: 0.3, flatShading: false }), 0, -3.5, 0, 28), Math.PI / 2, 0, 0)); return g; };
  const swing = pendulum(), dangler = pendulum();
  swing.position.set(0, 7.1, 1.12); clock.add(swing); dangler.position.set(0, -1.2, 1.3); heart.add(dangler);
  r.pair('heart', heart, clock, { parent: chest });
  r.block(15.2, -7, 3.2, 5.2);
  let beat = 0, step = 0, pulse = 0;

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
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(); g.position.set((i - 2) * 2.3, 1.4, 1.4); mouth.add(g);
    const tooth = new THREE.LatheGeometry([[0, 2.75], [0.5, 2.68], [0.82, 2.3], [0.95, 1.4], [0.9, 0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 22);
    r.pair('mouth', size(mesh(tooth, mat('#fff3dc', { roughness: 0.3, flatShading: false, side: THREE.DoubleSide })), 1.02, 1, 0.75), box(2.2, 1.35, 3, mat('#fffaf0', { roughness: 0.25 }), 0, 0.75, -0.3), { parent: g });
  }
  for (const x of [-3.45, -1.15, 1.15, 3.45]) lips.add(size(mesh(new THREE.ConeGeometry(0.42, 2.6, 14), mat('#231612', { roughness: 0.3, flatShading: false })), 1, 1, 0.8).translateX(x).translateY(3.4).translateZ(0.4));   // the black teeth

  // ----- the tongue, which is a sofa -----
  const tongue = r.put(new THREE.Group(), 1, 0, -3.5); r.block(1, -3.9, 10.4, 5);
  const lick = mat('#d9465e', { roughness: 0.3, flatShading: false }), slab = new THREE.Group(), sofa = new THREE.Group();
  slab.add(size(ball(1, lick, -2.3, 0.9, 0, 30), 3.4, 1.9, 2.7), size(ball(1, lick, 2.3, 0.9, 0, 30), 3.4, 1.9, 2.7), size(ball(1, lick, 0, 0.8, 0.3, 30), 4.4, 1.6, 2.6));
  for (let i = 0; i < 46; i++) { const x = rand(-4.6, 4.6), q = 1 - ((Math.abs(x) - 2.3) / 3.4) ** 2, z = rand(-1.5, 1.9); slab.add(ball(rand(0.12, 0.22), '#ea7486', x, 0.85 + 1.8 * Math.sqrt(Math.max(0.05, Math.min(q, 1) - (z / 2.8) ** 2)), z, 8)); }
  for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) slab.add(size(ball(0.28, '#8f2338', x, 1.9, 2.05, 12), 1, 1, 0.5));   // sewn on buttons
  const cloth = mat('#d9533f', { flatShading: false }), cushion = mat('#e8705a', { flatShading: false });
  sofa.add(box(10, 1.5, 4.6, cloth, 0, 1.2, -0.3), box(10, 4.6, 1.3, cloth, 0, 3.1, -2.2), box(1.4, 3, 4.8, cloth, -4.7, 2, -0.3), box(1.4, 3, 4.8, cloth, 4.7, 2, -0.3), box(3.9, 0.8, 3.4, cushion, -2, 2.3, 0.1), box(3.9, 0.8, 3.4, cushion, 2, 2.3, 0.1), turn(box(2, 2, 0.7, '#f0b64a', -2.9, 3.6, -0.9), -0.25, 0.2, 0.15), turn(box(2, 2, 0.7, '#2f6b73', 3, 3.6, -0.9), -0.25, -0.2, -0.1));
  for (const x of [-4.4, 4.4]) for (const z of [-2.2, 1.6]) sofa.add(cyl(0.25, 0.18, 0.5, dark, x, 0.25, z));
  r.pair('tongue', slab, sofa, { parent: tongue });

  // ----- the dangly thing at the back of a throat, which is a lamp -----
  const dangle = r.put(new THREE.Group(), -7, H - 0.6, -3);
  const blob = group(cyl(0.7, 0.3, 7, gum, 0, -3.5, 0), size(ball(1.15, gum, 0, -8.6, 0, 24), 1, 1.75, 1), cyl(0.3, 0.55, 1.6, gum, 0, -7.2, 0));
  const shade = mesh(new THREE.CylinderGeometry(0.9, 2.2, 2.2, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#f7e3b4', side: THREE.DoubleSide, emissive: '#ffbf5e', emissiveIntensity: 0.55 }), 0, -8, 0); shade.castShadow = false;
  const bulb = ball(0.6, new THREE.MeshBasicMaterial({ color: '#fff1c4', toneMapped: false }), 0, -8.5, 0); bulb.castShadow = false;
  r.pair('dangle', blob, group(cyl(0.06, 0.06, 7.4, dark, 0, -3.6, 0), shade, bulb), { parent: dangle });

  // ----- the eye, which is a goldfish bowl -----
  const socket = r.put(new THREE.Group(), -14.6, 0, -10, Math.PI / 2 - 0.35);
  const eye = G.eye('#2f8f9c', '#c7566a'), lid = mat('#c7566a', { roughness: 0.4, flatShading: false, side: THREE.DoubleSide });
  eye.position.y = 5;
  const eyeball = group(eye, cyl(1.3, 2.2, 3, lid, 0, 1.4, -0.4), size(ball(2.9, lid, 0, 5, -1.9, 22), 1.15, 1.1, 0.7)), bowl = new THREE.Group();
  const glass = mesh(new THREE.SphereGeometry(2.3, 32, 22, 0, 7, 0.62), new THREE.MeshStandardMaterial({ color: '#d8f3fa', transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }), 0, 5, 0), waterIn = mesh(new THREE.SphereGeometry(2.2, 32, 22, 0, 7, 1.05), new THREE.MeshStandardMaterial({ color: '#6fc6dc', transparent: true, opacity: 0.45, depthWrite: false }), 0, 5, 0);
  glass.castShadow = waterIn.castShadow = false;
  const gold = mat('#ff8a2a', { flatShading: false, emissive: '#8a3000' }), goldfish = () => group(size(ball(0.55, gold, 0, 0, 0), 1.4, 0.9, 0.6), turn(size(cone(0.5, 0.8, gold, -1, 0, 0, 12), 1, 1, 0.3), 0, 0, -Math.PI / 2), ball(0.1, '#10161a', 0.45, 0.12, 0.28, 8), ball(0.1, '#10161a', 0.45, 0.12, -0.28, 8));
  const fish = goldfish(), speck = size(goldfish(), 0.34); eye.userData.gaze.add(speck);
  bowl.add(box(4.6, 0.4, 4, '#a9693f', 0, 2.5, 0), box(0.4, 2.4, 0.4, dark, -1.9, 1.2, -1.6), box(0.4, 2.4, 0.4, dark, 1.9, 1.2, -1.6), box(0.4, 2.4, 0.4, dark, -1.9, 1.2, 1.6), box(0.4, 2.4, 0.4, dark, 1.9, 1.2, 1.6), fish, waterIn, glass);
  r.pair('eye', eyeball, bowl, { parent: socket }); r.round(-14.8, -10, 2.9);

  // ----- the tummy, which is a fireplace -----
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

  // ----- more things in costume -----
  const chestAir = [[12.6, 5.4], [12.6, 11.4]].map(([x, z], i) => {
    const g = r.put(new THREE.Group(), x, 0, z), lung = new THREE.Group(), pink = mat('#e99aa6', { roughness: 0.35, flatShading: false });
    lung.add(size(ball(2.6, pink, 0, 2.6, 0, 26), 1, 1.25, 1), size(ball(1.7, pink, 0.6, 5, 0, 22), 1, 1.2, 1), tube([[0.6, 6, 0], [1.4, 9, 0], [3.4, 13, 0]], 0.45, gum));
    const c = mat(['#4f86c6', '#f0b64a'][i], { flatShading: false });
    r.pair('lungs', lung, group(size(ball(2.8, c, 0, 1.2, 0, 26), 1, 0.55, 1), size(ball(2, c, 0.9, 2.3, 0, 22), 0.75, 0.9, 1.05), ball(0.2, c, 1, 4.1, 0, 8)), { parent: g });
    r.round(x, z, 2.5);
    return lung;
  });

  const guts = r.put(new THREE.Group(), -11.5, 0, 12), wool = new THREE.Group(), coils = new THREE.Group();
  for (let i = 0; i < 5; i++) { const pts = []; for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 4 + i, q = 2.3 - i * 0.32 + Math.sin(k * 1.3) * 0.25; pts.push([Math.cos(a) * q, 0.45 + i * 0.62 + Math.sin(k * 0.9 + i) * 0.18, Math.sin(a) * q]); } coils.add(tube(pts, 0.42, mat(['#e88a96', '#dd7484'][i % 2], { roughness: 0.3, flatShading: false }), 90)); }
  const yarn = (R, c, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(ball(R, c, 0, 0, 0, 20)); for (let i = 0; i < 9; i++) g.add(turn(mesh(new THREE.TorusGeometry(R * 1.0, R * 0.05, 5, 30), '#fff0e4'), i * 0.35, i * 0.8, 0)); return g; };
  wool.add(yarn(1.7, '#ef8fb0', -0.6, 1.7, 0), yarn(1.2, '#5aa9a3', 1.7, 1.2, 1), yarn(1.1, '#f0b64a', 1.1, 1.1, -1.6), turn(cyl(0.09, 0.09, 6, '#d9dfe4', -0.4, 3.3, 0.2), 0.3, 0, 0.7), turn(cyl(0.09, 0.09, 6, '#d9dfe4', -0.6, 3.3, 0), -0.2, 0, -0.6));
  r.pair('guts', coils, wool, { parent: guts }); r.round(-11.5, 12, 2.6);

  const lost = r.put(new THREE.Group(), 7.2, 0, 8.4, 0.7);
  const rem = group(box(1.5, 0.5, 4.6, '#2d3338', 0, 0.28, 0), ball(0.22, '#e2483d', 0, 0.55, -1.8, 10)); for (let i = 0; i < 12; i++) rem.add(box(0.3, 0.12, 0.26, '#cfd6db', (i % 3 - 1) * 0.42, 0.57, Math.floor(i / 3) * 0.6 - 1));
  r.pair('bone', group(turn(cyl(0.36, 0.36, 3.6, bone, 0, 0.45, 0), Math.PI / 2, 0, 0), ball(0.55, bone, -0.35, 0.5, 1.9), ball(0.55, bone, 0.35, 0.5, 1.9), ball(0.55, bone, -0.35, 0.5, -1.9), ball(0.55, bone, 0.35, 0.5, -1.9)), rem, { parent: lost });
  const old = r.pairs[r.pairs.length - 1].fake; for (let i = 0; i < 12; i++) old.add(ball(0.09, '#8d7d6a', (i % 3 - 1) * 0.24, 0.8 - Math.abs(i % 3 - 1) * 0.09, Math.floor(i / 3) * 0.42 - 0.65, 8));

  G.wayOut(r, 0, 16.7, mat('#b84a60', { roughness: 0.4 }), gum, '#3f7f77');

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

  r.lightsUp = () => {
        const f0 = s.fog.color.clone(), bg = new THREE.Color('#ffe9cc'), a0 = sky.color.clone(), b0 = sky.groundColor.clone(), i0 = sky.intensity;
        r.tween(3, t => { s.fog.color.copy(f0).lerp(bg, t); s.background.copy(s.fog.color); s.fog.density = lerp(0.012, 0.002, t); sky.color.copy(a0).lerp(new THREE.Color('#fff6e4'), t); sky.groundColor.copy(b0).lerp(new THREE.Color('#c79a72'), t); sky.intensity = lerp(i0, 0.62, t); sun.intensity = lerp(0.35, 0.55, t); middle.color.set('#ffb08a').lerp(new THREE.Color('#ffe2b0'), t); });
  };

  // ----- every frame -----
  r.ticks.push((dt, T) => {
    if (!r.done) {
      const b = breathe(dt);
      ribs.scale.set(1 + b * 0.008, 1 + b * 0.014, 1);
      chestAir.forEach(l => { const k = 1 + b * 0.1; l.scale.set(k, 1 + b * 0.07, k); });
    }
    // The heart beats, with a little tick-tock in it
    if ((beat += dt) > 0.95) {
      beat = 0; step++; pulse = 1;
      const vol = clamp(1.3 - Math.hypot(G.player.pos.x - 14, G.player.pos.z + 7) / 26, 0.35, 1);
      G.sfx.tone(step % 2 ? 900 : 1150, 0.03, { type: 'square', vol: 0.03 * vol });
      if (!r.done) { G.sfx.tone(62, 0.16, { to: 45, vol: 0.4 * vol }); G.sfx.tone(55, 0.18, { to: 40, vol: 0.3 * vol, at: 0.2 }); }
    }
    pulse = Math.max(0, pulse - dt * 2.6);
    if (!r.done) heart.scale.setScalar(1 + pulse * 0.1);
    red.emissiveIntensity = 0.1 + pulse * 0.45;
    swing.rotation.z = dangler.rotation.z = Math.sin(T * Math.PI / 0.95) * 0.16;
    eye.userData.tick(dt);
    const q = T * 0.8 % 8 - 4; speck.position.set(q, Math.sin(T * 1.4) * 0.4, 2.55 - Math.abs(q) * 0.25); speck.visible = Math.abs(q) < 1.9;   // something orange swims across it
    fish.position.set(Math.cos(T * 0.7) * 1.05, 4.7 + Math.sin(T * 1.1) * 0.35, Math.sin(T * 0.7) * 1.05); fish.rotation.y = -T * 0.7 - Math.PI / 2;
    flames.forEach((f, i) => { const k = 0.75 + 0.35 * Math.sin(T * 7 + i * 2.1) + 0.15 * Math.sin(T * 13 + i); f.scale.set(1, k, 1); f.position.y = 0.75 + k * 0.95; });
    tummyLight.intensity = 1 + Math.sin(T * 9) * 0.1 + Math.sin(T * 15.3) * 0.08;
    dangle.rotation.z = Math.sin(T * 1.25) * 0.03;
  });

  r.looks = 'the inside of a whale'; r.hello = 'You are inside a whale. But what room of the house is it really?';
  return r;
};
