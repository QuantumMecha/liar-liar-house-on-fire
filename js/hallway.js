// The hallway that links every room. Doors show the costume name until you have seen through it.
G.list = [
  { id: 'jungle', costume: 'The Jungle', real: 'The Bathroom', color: '#4f8f4a', z: 2 },
  { id: 'night', costume: 'The Night Sky', real: 'The Bedroom', color: '#3d4a94', z: -4 },
  { id: 'whale', costume: 'The Whale', real: 'The Living Room', color: '#4b7fa6', z: -6.4, alive: true },   // opens once the ones above are solved
];

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five'];
G.rooms.hallway = () => {
  const r = new Room({ id: 'hallway', name: 'The Hallway', x: 3, z: 10, spawn: [0, 8.2] });
  const solved = G.list.filter(d => G.save.solved[d.id]).length, all = solved === G.list.length;
  const s = r.scene, ready = d => !d.alive || G.list.every(q => q.alive || G.save.solved[q.id]);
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
  s.add(mesh(new THREE.PlaneGeometry(2.4, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 1, map: picture(256, 256, (c, a, b) => {
    c.fillStyle = '#28506b'; c.fillRect(0, 0, a, b); c.fillStyle = '#f0b64a'; c.fillRect(12, 0, 10, b); c.fillRect(a - 22, 0, 10, b);
    c.fillStyle = '#d9663f'; c.beginPath(); c.moveTo(128, 30); c.lineTo(200, 128); c.lineTo(128, 226); c.lineTo(56, 128); c.fill();
  }, [1, 7]) }), 0, 0.02, 0));
  for (const x of [-3.9, 3.9]) s.add(box(0.1, 1.1, 22, '#fff0d8', x * 1.013, 0.55, 0));

  for (const z of [6, 0, -6]) {
    const l = new THREE.PointLight('#ffca85', 0.7, 13, 1.4);
    l.position.set(0, 3.7, z);
    const shade = cone(0.5, 0.45, mat('#ffdf9e', { emissive: '#ffb84d', emissiveIntensity: 0.9, side: THREE.DoubleSide }), 0, 4.1, z, 18);
    shade.castShadow = false;
    s.add(l, shade, cyl(0.03, 0.03, 0.4, '#5b3320', 0, 4.5, z));
  }
  // Wonky picture frames
  [[-3.92, 6.6, '#7fb7a3', 0.05], [3.92, 5, '#e8b23a', -0.06], [-3.92, -1.2, '#d98a9b', -0.04], [3.92, -0.6, '#8fb0d9', 0.05]].forEach(([x, z, c, tilt], i) => {
    const g = group(box(1.3, 1.6, 0.1, '#6b3a1f', 0, 0, 0), box(1.05, 1.35, 0.12, c, 0, 0, 0.01));
    g.add([ball(0.3, '#fff6e6', 0, 0, 0.08), cone(0.35, 0.8, '#fff6e6', 0, 0, 0.1), box(0.6, 0.45, 0.1, '#fff6e6', 0, 0, 0.06), ball(0.3, '#ffe28a', 0.1, 0.1, 0.08)][i]);
    g.children[2].scale.z = 0.15;
    r.put(g, x, 2.4, z, x < 0 ? Math.PI / 2 : -Math.PI / 2);
    g.rotation.z = tilt;
  });

  G.list.forEach((d, i) => {
    const side = i % 2 ? 1 : -1, ok = G.save.solved[d.id];
    const door = r.put(G.door(1.9, 3, d.color), side * 3.85, 0, d.z, -side * Math.PI / 2);
    const sign = mesh(new THREE.PlaneGeometry(2.1, 0.6), new THREE.MeshStandardMaterial({ map: words(ok ? d.real : d.costume, ok ? '#ffc34d' : '#fff6e6', '#3a1d12', 512, 146, 62) }), 0, 3.6, 0.14);
    door.add(sign);
    if (d.alive && !ok) r.ticks.push((dt, T) => { const k = Math.sin(T * 1.6); door.scale.set(1 + k * 0.025, 1 + k * 0.012, 1 + k * 0.3); });   // this one breathes
    r.use(door, [0, 1.5, 0.2], [2.2, 3.4, 0.5], () => ready(d) ? `Open ${ok ? d.real : d.costume}` : 'Touch the damp door', () => {
      if (!ready(d)) { G.sfx.hiss(1.2, 200, 0.4, 320); return G.say('It is warm, and it is breathing. It will not let you in until you have unmasked the other two rooms.'); }
      r.tween(0.4, t => door.userData.open(t)); G.go(d.id); }, 4.5);
  });

  const end = r.put(G.door(2.3, 3.3, '#d9832b'), 0, 0, -10.93);
  end.add(mesh(new THREE.PlaneGeometry(2.1, 0.6), new THREE.MeshStandardMaterial({ map: words('Dinner', '#fff6e6', '#3a1d12', 512, 146, 80) }), 0, 3.95, 0.14));
  G.list.forEach((d, i) => {
    const lit = G.save.solved[d.id];
    end.add(ball(0.17, mat(lit ? '#ffe28a' : '#5a4038', lit ? { emissive: '#ffb52e', emissiveIntensity: 1.6 } : {}), (i - (G.list.length - 1) / 2) * 1, 4.42, 0.1));
  });
  r.use(end, [0, 1.6, 0.2], [2.6, 3.6, 0.5], () => all ? 'Go in to dinner' : 'Try the door', () => {
    if (all) { r.tween(0.4, t => end.userData.open(t)); return G.go('dinner'); }
    G.sfx.wrong();
    G.say(`Locked. ${G.list.length - solved === 1 ? 'One light is' : COUNT[G.list.length - solved] + ' lights are'} still out. Something smells delicious.`);
  }, 4.5);

  r.hello = all ? 'All the lights are on. Dinner is ready!' : solved === G.list.length - 1 && !G.save.solved.whale ? 'Did that door on the left just... breathe?'
    : solved ? `${COUNT[solved]} ${solved === 1 ? 'light is' : 'lights are'} on. Keep unmasking.` : 'A row of doors, and one at the end that smells of roast chicken.';
  r.hint = () => all ? 'Dinner is behind the orange door at the far end.' : 'Pick a door with a white sign and go in.';
  return r;
};
