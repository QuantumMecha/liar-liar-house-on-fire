// The hallway at the start. It only ever has one door: the next room you have not solved, and dinner once you have solved them all.
G.list = [   // the order you play them in
  { id: 'jungle', color: '#4f8f4a' },
  { id: 'night', color: '#3d4a94' },
  { id: 'whale', color: '#4b7fa6', alive: true },
  { id: 'dragon', color: '#a8473a', alive: true },
  { id: 'octopus', color: '#8459a8', alive: true },
  { id: 'beetle', color: '#5d7a3a', alive: true },
];
G.next = () => (G.list.find(d => !G.save.solved[d.id]) || { id: 'dinner' }).id;
G.nextLabel = () => G.next() === 'dinner' ? 'Go in to dinner' : 'On to the next room';

G.rooms.hallway = () => {
  const r = new Room({ id: 'hallway', name: 'The Hallway', x: 3, z: 6, spawn: [0, 4.6] });
  const n = G.list.findIndex(d => d.id === G.next()), d = G.list[n], name = d ? `Room ${n + 1}` : 'Dinner';
  const s = r.scene;
  r.speed = 0.75;
  s.background = new THREE.Color('#2a1712');
  s.add(new THREE.HemisphereLight('#ffe3bd', '#7a3f2e', 0.55));

  const paper = w => new THREE.MeshStandardMaterial({ roughness: 0.95, map: picture(256, 256, (c, a, b) => {
    c.fillStyle = '#b8493a'; c.fillRect(0, 0, a, b);
    c.fillStyle = '#c65a48'; for (let i = 0; i < 4; i++) c.fillRect(i * 64, 0, 32, b);
    c.fillStyle = '#e59a6a';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.ellipse(i * 64 + 48, j * 64 + (i % 2 ? 48 : 16), 5, 9, 0, 0, 7); c.fill(); }
  }, [w / 2.4, 2]) });
  r.wipe.r.value = 999;
  G.shell(r, 4.6, paper, new THREE.MeshStandardMaterial({ color: '#f3dcb8' }), true);

  s.add(mesh(new THREE.PlaneGeometry(8, 22).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: picture(256, 256, (c, a, b) => {
    for (let i = 0; i < 4; i++) { c.fillStyle = ['#8a5232', '#7d4a2d', '#935a37', '#84502f'][i]; c.fillRect(i * 64, 0, 64, b); c.fillStyle = '#5b3320'; c.fillRect(i * 64, 0, 2, b); c.fillRect(i * 64, (i * 97) % b, 64, 2); }
  }, [4, 5]) })));
  s.add(mesh(new THREE.PlaneGeometry(2.4, 10.3).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1, map: picture(256, 256, (c, a, b) => {
    c.fillStyle = '#28506b'; c.fillRect(0, 0, a, b); c.fillStyle = '#f0b64a'; c.fillRect(12, 0, 10, b); c.fillRect(a - 22, 0, 10, b);
    c.fillStyle = '#d9663f'; c.beginPath(); c.moveTo(128, 30); c.lineTo(200, 128); c.lineTo(128, 226); c.lineTo(56, 128); c.fill();
  }, [1, 4]) }), 0, 0.02, 0));
  for (const x of [-3.9, 3.9]) s.add(box(0.1, 1.1, 22, '#fff0d8', x * 1.013, 0.55, 0));

  for (const z of [3.2, -3.2]) {
    const l = new THREE.PointLight('#ffca85', 0.7, 13, 1.4);
    l.position.set(0, 3.7, z);
    const shade = cone(0.5, 0.45, mat('#ffdf9e', { emissive: '#ffb84d', emissiveIntensity: 0.9, side: THREE.DoubleSide }), 0, 4.1, z, 18);
    shade.castShadow = false;
    s.add(l, shade, cyl(0.03, 0.03, 0.4, '#5b3320', 0, 4.5, z));
  }
  // Wonky picture frames
  [[-3.92, 1.6, '#7fb7a3', 0.05], [3.92, 0.6, '#e8b23a', -0.06], [-3.92, -3, '#d98a9b', -0.04], [3.92, -4, '#8fb0d9', 0.05]].forEach(([x, z, c, tilt], i) => {
    const g = group(box(1.3, 1.6, 0.1, '#6b3a1f', 0, 0, 0), box(1.05, 1.35, 0.12, c, 0, 0, 0.01));
    g.add([ball(0.3, '#fff6e6', 0, 0, 0.08), cone(0.35, 0.8, '#fff6e6', 0, 0, 0.1), box(0.6, 0.45, 0.1, '#fff6e6', 0, 0, 0.06), ball(0.3, '#ffe28a', 0.1, 0.1, 0.08)][i]);
    g.children[2].scale.z = 0.15;
    r.put(g, x, 2.4, z, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    g.rotation.z = tilt;
  });

  const door = r.put(G.door(2.3, 3.3, d ? d.color : '#d9832b'), 0, 0, -6.93);
  door.add(mesh(new THREE.PlaneGeometry(2.1, 0.6), new THREE.MeshStandardMaterial({ map: words(name, '#fff6e6', '#3a1d12', 512, 146, 80) }), 0, 3.95, 0.14));
  // One light for each room, lit once it is solved
  G.list.forEach((q, i) => {
    const lit = G.save.solved[q.id];
    s.add(ball(0.17, mat(lit ? '#ffe28a' : '#5a4038', lit ? { emissive: '#ffb52e', emissiveIntensity: 1.6 } : {}), i - (G.list.length - 1) / 2, 4.42, -6.83));
  });
  if (d && d.alive) r.ticks.push((dt, T) => { const k = Math.sin(T * 1.6); door.scale.set(1 + k * 0.025, 1 + k * 0.012, 1 + k * 0.3); });   // this one breathes
  r.act = () => [d ? `Open ${name}` : 'Go in to dinner', () => { r.tween(0.4, t => door.userData.open(t)); G.go(G.next()); }];

  r.hello = !d ? 'All the lights are on. Dinner is ready!' : d.alive ? 'Did that door just... breathe?' : n ? 'Another door. Something still smells of roast chicken.' : 'One door. Somewhere behind it, something smells of roast chicken.';
  return r;
};
