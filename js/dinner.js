// The prize at the end of the hallway.
G.rooms.dinner = () => {
  const r = new Room({ id: 'dinner', name: 'Dinner', x: 5, z: 5.5, spawn: [0, 4.4] });
  const s = r.scene, H = 5;
  r.speed = 0.7;
  s.background = new THREE.Color('#3a1512');
  s.add(new THREE.HemisphereLight('#ffd9b0', '#8a3a32', 0.5));
  r.wipe.r.value = 999;
  const wall = () => new THREE.MeshStandardMaterial({ color: '#b8524a', roughness: 0.7 });
  G.shell(r, H, wall, new THREE.MeshStandardMaterial({ color: '#a8463f' }), true);
  const walls = s.children.filter(o => o.isMesh);
  s.add(mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8e3b36', roughness: 0.6 })), mesh(new THREE.CircleGeometry(3.6, 40).rotateX(-Math.PI / 2), '#f0b64a', 0, 0.02, -0.6), mesh(new THREE.CircleGeometry(3.3, 40).rotateX(-Math.PI / 2), '#d9663f', 0, 0.03, -0.6));
  const table = r.put(new THREE.Group(), 0, 0, -0.6);
  table.add(cyl(1.9, 1.9, 0.1, '#fff6e6', 0, 1, 0, 40), cyl(1.95, 2.1, 0.5, mat('#fff6e6', { side: THREE.DoubleSide }), 0, 0.78, 0, 24), cyl(0.2, 0.3, 1, '#6b3a1f', 0, 0.5, 0), cyl(0.7, 0.6, 0.1, china(), 0, 1.1, 0, 30));
  const skin = mat('#c9742c', { roughness: 0.35, flatShading: false }), bird = new THREE.Group(); bird.position.set(0, 1.15, 0); table.add(bird);
  bird.add(size(ball(0.45, skin, 0, 0.3, 0), 1, 0.8, 1.2), size(ball(0.3, skin, 0, 0.45, -0.15), 1.1, 0.7, 1.1));
  for (const x of [-1, 1]) bird.add(turn(size(ball(0.2, skin, x * 0.32, 0.32, 0.38), 0.8, 0.8, 1.4), -0.4, x * 0.3, 0), turn(cyl(0.05, 0.05, 0.4, '#fff3d6', x * 0.38, 0.5, 0.72), 1.1, 0, -x * 0.3), ball(0.08, '#fff3d6', x * 0.42, 0.58, 0.9), turn(size(ball(0.15, skin, x * 0.46, 0.32, -0.1), 0.5, 0.7, 1.5), 0, x * 0.3, 0));
  for (let i = 0; i < 12; i++) bird.add(i % 2 ? ball(0.11, '#f0c060', Math.cos(i * 0.52) * 0.6, 0.07, Math.sin(i * 0.52) * 0.6, 9) : rock(0.12, '#5da043', Math.cos(i * 0.52) * 0.6, 0.07, Math.sin(i * 0.52) * 0.6, 0));
  for (const a of [0.7, 2.44, 3.9, 5.5]) { const x = Math.cos(a) * 1.35, z = Math.sin(a) * 1.35; table.add(cyl(0.3, 0.24, 0.04, china(), x, 1.08, z, 24)); }
  for (const x of [-0.95, 0.95]) { table.add(cyl(0.05, 0.05, 0.6, '#fff6e6', x, 1.35, 0), size(ball(0.05, new THREE.MeshBasicMaterial({ color: '#ffd34d' }), x, 1.74, 0, 8), 1, 2, 1)); }
  const candle = new THREE.PointLight('#ffb45c', 1.3, 14, 1.2); candle.position.set(0, 3.2, 0.2); candle.castShadow = true; candle.shadow.bias = -0.003; s.add(candle);
  for (const [x, z, ry] of [[-2.7, -0.6, Math.PI / 2], [2.7, -0.6, -Math.PI / 2], [0, -3.2, 0]]) { r.put(group(box(0.9, 0.1, 0.9, '#8a5232', 0, 0.62, 0), box(0.9, 1.2, 0.1, '#8a5232', 0, 1.2, -0.42), box(0.8, 0.6, 0.8, '#6b3a1f', 0, 0.3, 0)), x, 0, z, ry); r.round(x, z, 0.55); }
  r.round(0, -0.6, 2);
  const steam = [];
  for (let i = 0; i < 7; i++) { const b = ball(0.12, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.2, depthWrite: false }), 0, 0, 0, 8); b.castShadow = false; table.add(b); steam.push(b); }
  const door = r.put(G.door(2, 3.3, '#d9832b'), 0, 0, 6.43, Math.PI);

  let eaten = false, breathing = 0, confetti = [];
  r.use(table, [0, 1.5, 0], [1.8, 1.3, 1.8], () => eaten ? '' : 'Eat the chicken dinner', () => {
    eaten = true;
    G.sfx.good(); setTimeout(() => G.sfx.good(), 500);
    G.say('Winner winner, chicken dinner!', 5);
    for (let i = 0; i < 130; i++) { const c = mesh(new THREE.PlaneGeometry(0.09, 0.14), new THREE.MeshBasicMaterial({ color: ['#ffc34d', '#5aa9a3', '#e2483d', '#fff6e6', '#8fb0d9'][i % 5], side: THREE.DoubleSide }), 0, 1.8, -0.6); c.castShadow = false; c.userData = { v: new V3(rand(-2.6, 2.6), rand(3, 7), rand(-2.6, 2.6)), s: rand(2, 9) }; s.add(c); confetti.push(c); }
    r.tween(1.2, t => { bird.scale.setScalar(Math.max(0.001, 1 - t)); });
    r.after(6, () => { r.tween(3, t => { breathing = t; }); [0, 3, 6].forEach(k => r.after(k, () => { G.sfx.hiss(1.4, 160, 0.7, 260); G.sfx.tone(52, 0.5, { vol: 0.4 }); })); G.say('Hang on. Did that wall just breathe?', 6); });
    r.after(14, () => G.say('To be continued. The door is still there, if you are quick.', 7));
  }, 5);
  r.use(door, [0, 1.6, 0.2], [2.4, 3.6, 0.6], () => 'Back to the hallway', () => { r.tween(0.4, t => door.userData.open(t)); G.go('hallway'); }, 4);

  const base = walls.map(w => w.position.clone());
  r.ticks.push((dt, T) => {
    candle.intensity = 1.25 + Math.sin(T * 11) * 0.04 + Math.sin(T * 17) * 0.04;
    steam.forEach((b, i) => { const t = (T * 0.35 + i / 7) % 1; b.visible = !eaten; b.position.set(Math.sin(i * 5 + T) * 0.12, 1.9 + t * 1.3, Math.cos(i * 3 + T) * 0.12); b.material.opacity = 0.22 * Math.sin(t * Math.PI); b.scale.setScalar(0.7 + t * 1.6); });
    const k = breathing * (0.5 - 0.5 * Math.cos(T * 2.1)) * 0.09;
    walls.forEach((w, i) => { w.position.copy(base[i]); w.position.x *= 1 - k; w.position.z *= 1 - k; w.position.y = base[i].y; });
    for (const c of confetti) { const d = c.userData; if (c.position.y < 0.05) continue; d.v.y -= 6 * dt; d.v.y = Math.max(d.v.y, -1.1); c.position.addScaledVector(d.v, dt); d.v.x *= 1 - dt; d.v.z *= 1 - dt; c.rotation.x += d.s * dt; c.rotation.y += d.s * dt * 0.7; c.position.x = clamp(c.position.x, -5.6, 5.6); c.position.z = clamp(c.position.z, -6, 6); }
  });
  r.hello = 'Roast chicken, with all the trimmings. You earned it.';
  r.next = () => eaten ? ['You won!', 'The door is behind you.', [0, 3, 6.4]] : ['Eat your dinner', 'Walk up to the table and eat!', [0, 2.6, -0.6]];
  return r;
};
