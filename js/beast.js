// Shared bits for rooms that look like the inside of a living animal: soft breathing walls, watching eyes, a way out.
G.flesh = (colors, vein, repeat) => picture(1024, 1024, (c, w, h) => {
  c.fillStyle = colors[0]; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { c.fillStyle = colors[1 + i % (colors.length - 1)]; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(rand(0, w), rand(0, h), rand(12, 60), rand(8, 30), rand(0, 3), 0, 7); c.fill(); }
  c.globalAlpha = 0.5; c.strokeStyle = vein; c.lineCap = 'round';
  for (let i = 0; i < 16; i++) { let x = rand(0, w), y = rand(0, h), a = rand(0, 6.28); c.lineWidth = rand(1.5, 4.5); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 14; k++) { a += rand(-0.6, 0.6); x += Math.cos(a) * 14; y += Math.sin(a) * 14; c.lineTo(x, y); } c.stroke(); }
  c.globalAlpha = 1;
}, repeat);
G.floor = (r, m, y, inside) => { const o = mesh(new THREE.PlaneGeometry(r.hx * 2 + 4, r.hz * 2 + 4).rotateX(-Math.PI / 2), G.wiped(m, r.wipe, inside), 0, y, 0); o.castShadow = false; r.scene.add(o); return o; };

// The belly you are standing in. `breathe` returns how full of air it is, from -1 to 1.
G.beast = (r, H, wall, ground, bumps, pace = 1.25) => {
  const geo = new THREE.SphereGeometry(1, 72, 40), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = (Math.abs(x) ** 6 + Math.abs(y) ** 6 + Math.abs(z) ** 6) ** (-1 / 6);
    const lump = 1 - 0.022 * (1 + Math.sin(x * 9 + z * 5) * Math.sin(y * 8 + z * 7));
    p.setXYZ(i, x * q * (r.hx + 0.8) * lump, y * q * (H - 0.3) * lump, z * q * (r.hz + 0.8) * lump);
  }
  geo.computeVertexNormals();
  const skin = mesh(geo, G.wiped(new THREE.MeshStandardMaterial({ side: THREE.BackSide, ...wall }), r.wipe, false));
  skin.castShadow = false; r.scene.add(skin);
  G.floor(r, new THREE.MeshStandardMaterial(ground), 0, false);
  G.scatter(r, new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.35 }), 1300, o => {
    o.position.set(rand(-r.hx, r.hx), rand(-0.06, 0.02), rand(-r.hz, r.hz)); o.scale.set(rand(0.6, 1.5), rand(0.4, 1.1), rand(0.6, 1.5));
    return bumps[Math.floor(Math.random() * bumps.length)];
  }, false);
  let t = 0;
  return dt => {
    const was = t % (Math.PI * 2);
    t += dt * pace;
    if (!G.paused && was < Math.PI / 2 && t % (Math.PI * 2) >= Math.PI / 2) G.sfx.hiss(1.8, 260, 0.1, 160);
    const b = Math.sin(t);
    skin.scale.set(0.988 + b * 0.012, 0.988 + b * 0.014, 0.988 + b * 0.012);
    return b;
  };
};

// An eye that watches you and blinks. `eye.userData.tick(dt)` keeps it alive.
G.eye = (iris, lidColor, slit = 1, white = '#fff8ee') => {
  const lid = mat(lidColor, { roughness: 0.4, flatShading: false, side: THREE.DoubleSide }), half = up => mesh(new THREE.SphereGeometry(2.5, 28, 12, 0, 7, up ? 0 : Math.PI / 2, Math.PI / 2), lid);
  const gaze = group(ball(2.3, mat(white, { roughness: 0.15, flatShading: false }), 0, 0, 0, 32), size(ball(1.25, mat(iris, { roughness: 0.2, flatShading: false }), 0, 0, 1.42, 26), 1, 1, 0.75),
    size(ball(0.7, mat('#10161a', { roughness: 0.1, flatShading: false }), 0, 0, 2, 22), slit, slit < 1 ? 1.45 : 1, 0.55), ball(0.2, new THREE.MeshBasicMaterial({ color: '#fff' }), 0.45, 0.5, 2.24, 10));
  const top = half(true), low = half(false), eye = group(gaze, top, low);
  let blink = 0, open = 0;
  eye.userData.gaze = gaze;
  eye.userData.tick = dt => {
    open += ((blink > 0 ? 0 : 1) - open) * Math.min(1, dt * (blink > 0 ? 25 : 6));
    if (blink > 0) blink -= dt; else if (Math.random() < dt * 0.22) blink = 0.16;
    top.rotation.x = -0.75 * open; low.rotation.x = 0.6 * open;
    gaze.lookAt(G.camera.position);
  };
  return eye;
};

// The way out: a bit of skin that is far too flat.
G.wayOut = (r, x, z, skin, lump, doorColor) => {
  const flap = group(box(4.8, 9.4, 0.5, skin, 0, 4.7, 0), ball(0.32, mat('#e8b23a', { metalness: 0.4, roughness: 0.3, emissive: '#7a5200' }), 1.7, 4, -0.45), box(0.22, 0.5, 0.1, '#1a0a0e', 1.7, 3.1, -0.27));
  for (const y of [1.4, 3.1, 4.8, 6.5, 8.2]) flap.add(size(ball(0.5, lump, -0.4, y, -0.2, 12), 3, 0.35, 0.4));
  const door = G.door(5, 10.5, doorColor);
  flap.position.set(x, 0, z); door.position.set(x, 0, z + 0.9); door.rotation.y = Math.PI;
  r.pair('door', flap, door); r.block(x, z + 0.5, 5.6, 1.2);
};
