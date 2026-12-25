// Shared bits every room uses: the player, clicking on things, sounds, and the "costume falls off" effect.
THREE.ColorManagement.legacyMode = false;
const V3 = THREE.Vector3;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const G = { rooms: {}, room: null, modal: false, playing: false, keys: {}, stick: { x: 0, y: 0 }, sharp: 2, time: 0 };

G.renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true });
G.renderer.outputEncoding = THREE.sRGBEncoding;
G.renderer.toneMapping = THREE.ACESFilmicToneMapping;
G.renderer.shadowMap.enabled = true;
G.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
G.camera = new THREE.PerspectiveCamera(70, 1, 0.1, 140);
G.camera.rotation.order = 'YXZ';
G.player = { pos: new V3(), y: 0, yaw: 0, pitch: 0, bob: 0, r: 0.5 };

G.resize = () => {
  G.renderer.setPixelRatio(Math.min(devicePixelRatio, G.touch ? Math.min(G.sharp, 1.6) : G.sharp));
  G.renderer.setSize(innerWidth, innerHeight, false);
  const wide = G.camera.aspect = innerWidth / innerHeight;
  G.camera.fov = wide < 1 ? Math.min(92, Math.atan(0.55 / wide) * 360 / Math.PI) : 70;   // a phone held upright needs a taller view
  G.camera.updateProjectionMatrix();
};
addEventListener('resize', G.resize);

// ---------- saving ----------
G.save = { solved: {} };
try { G.save = JSON.parse(localStorage.getItem('wwcd')) || G.save; } catch {}
G.store = () => { try { localStorage.setItem('wwcd', JSON.stringify(G.save)); } catch {} };

// ---------- building blocks ----------
const mats = {};
const mat = (color, o = {}) => {
  const key = color + JSON.stringify(o);
  return mats[key] ||= new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...o });
};
const chrome = () => mat('#d9e2e8', { metalness: 0.35, roughness: 0.22, flatShading: false });
const china = () => mat('#fbfbf7', { roughness: 0.25, flatShading: false });
const mesh = (geo, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r1, r2, h, m, x, y, z, n = 16) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), m, x, y, z);
const ball = (r, m, x, y, z, n = 18) => mesh(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), m, x, y, z);
const rock = (r, m, x, y, z, d = 1) => mesh(new THREE.IcosahedronGeometry(r, d), m, x, y, z);
const cone = (r, h, m, x, y, z, n = 9) => mesh(new THREE.ConeGeometry(r, h, n), m, x, y, z);
const group = (...kids) => { const g = new THREE.Group(); kids.forEach(k => g.add(k)); return g; };
const turn = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
const size = (o, x, y = x, z = x) => { o.scale.set(x, y, z); return o; };
const tube = (pts, r, m, n = 24) =>
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), n, r, 8), m);

const picture = (w, h, draw, repeat) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const words = (text, bg, fg, w = 512, h = 160, px = 74) => picture(w, h, c => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `800 ${px}px "Trebuchet MS", sans-serif`;
  c.fillText(text, w / 2, h / 2 + 4);
});

// A door with a hinge. `open` swings from 0 to 1.
G.door = (w, h, color, trim = '#fff6e6') => {
  const g = new THREE.Group(), hinge = new THREE.Group(), t = w * 0.09;
  g.add(box(t, h + t, t * 1.6, trim, -w / 2 - t / 2, (h + t) / 2, 0), box(t, h + t, t * 1.6, trim, w / 2 + t / 2, (h + t) / 2, 0),
    box(w + t * 2, t, t * 1.6, trim, 0, h + t / 2, 0));
  const glow = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#ffe2a3' }), 0, h / 2, -t * 0.4);
  glow.castShadow = false;
  hinge.position.set(-w / 2, 0, 0);
  hinge.add(box(w, h, t, color, w / 2, h / 2, 0));
  for (const y of [0.27, 0.72]) hinge.add(box(w * 0.66, h * 0.34, t * 0.4, trim, w / 2, h * y, t * 0.42), box(w * 0.58, h * 0.3, t * 0.4, color, w / 2, h * y, t * 0.5));
  hinge.add(ball(w * 0.055, mat('#e8b23a', { metalness: 0.4, roughness: 0.3 }), w * 0.92, h * 0.46, t * 1.1));
  g.add(glow, hinge);
  g.userData.open = v => { hinge.rotation.y = v * 1.5; };
  return g;
};

G.keyModel = () => {
  const m = mat('#ffcf3f', { metalness: 0.3, roughness: 0.3, emissive: '#a86a00', emissiveIntensity: 0.6 });
  return group(mesh(new THREE.TorusGeometry(0.42, 0.12, 8, 20), m, -0.7, 0, 0), cyl(0.1, 0.1, 1.5, m, 0.35, 0, 0).rotateZ(Math.PI / 2),
    box(0.14, 0.42, 0.14, m, 0.95, -0.22, 0), box(0.14, 0.32, 0.14, m, 0.65, -0.17, 0));
};

// Shows a material only inside (or only outside) a growing bubble, with a bright edge.
G.newWipe = () => ({ c: { value: new V3() }, r: { value: 0 } });
G.wiped = (material, wipe, inside) => {
  const m = material.clone();
  m.onBeforeCompile = s => {
    s.uniforms.uC = wipe.c; s.uniforms.uR = wipe.r;
    s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp_ = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wp_ = instanceMatrix * wp_;
      #endif
      vWP = (modelMatrix * wp_).xyz;`);
    s.fragmentShader = 'varying vec3 vWP; uniform vec3 uC; uniform float uR;\n' + s.fragmentShader
      .replace('void main() {', `void main() {
        float wd = distance(vWP, uC) + sin(vWP.x * 1.7 + vWP.y) * 0.25 + sin(vWP.z * 1.9 - vWP.y * 1.3) * 0.25;
        if (${inside ? 'uR <= 0.0 || wd > uR' : 'uR > 0.0 && wd < uR'}) discard;`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        if (uR > 0.0) gl_FragColor.rgb += vec3(1.0, 0.8, 0.35) * smoothstep(0.9, 0.0, abs(wd - uR));`);
  };
  m.customProgramCacheKey = () => 'wipe' + inside;
  return m;
};

// ---------- a room ----------
class Room {
  constructor({ id, name, x, z, spawn, yaw = 0, odd = 0 }) {
    Object.assign(this, { id, name, hx: x, hz: z, spawn, yaw, oddTotal: odd });
    this.scene = new THREE.Scene();
    this.solids = []; this.uses = []; this.pairs = []; this.jobs = []; this.ticks = []; this.found = new Set();
    this.wipe = G.newWipe();
    this.heightAt = () => 0;
    this.next = () => [];   // what to do now: [short goal, longer hint, where it is]
    this.hasKey = false; this.done = false;
  }
  put(o, x = 0, y = 0, z = 0, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; this.scene.add(o); return o; }
  // Things you bump into. `when`: 'both', 'fake' (only in costume) or 'real' (only once revealed).
  round(x, z, r, when = 'both') { const s = { x, z, r, when, on: when !== 'real' }; this.solids.push(s); return s; }
  block(x, z, w, d, when = 'both') { const s = { x, z, w: w / 2, d: d / 2, when, on: when !== 'real' }; this.solids.push(s); return s; }
  // Things you can use. `label` can be text or a function; return nothing to switch it off.
  use(parent, [x, y, z], [w, h, d], label, on, range = 5) {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(x, y, z);
    (parent || this.scene).add(hit);
    const u = { hit, label: typeof label === 'function' ? label : () => label, on, range };
    hit.userData.use = u;
    this.uses.push(u);
    return u;
  }
  odd(key, text) {
    if (!this.found.has(key)) { this.found.add(key); G.sfx.spot(); G.showPlace(); }
    G.say(text);
  }
  // A thing in costume. `fake` shows first; `real` pops up when it is revealed. Either can be null.
  pair(name, fake, real, { solids = [], parent = this.scene } = {}) {
    const p = { name, fake, real, solids, shown: false };
    if (fake) parent.add(fake);
    if (real) { parent.add(real); real.visible = false; }
    this.pairs.push(p);
    return p;
  }
  reveal(name, delay = 0, quiet = false) {
    for (const p of this.pairs) if (p.name === name && !p.shown) this.flip(p, delay, quiet);
  }
  flip(p, delay = 0, quiet = false) {
    p.shown = true;
    const { fake, real } = p;
    this.after(delay, () => {
      if (!quiet) G.sfx.pop();
      if (fake) {
        const s = fake.scale.clone(), ry = fake.rotation.y;
        this.tween(0.35, t => { const k = Math.max(0.001, 1 - t * t); fake.scale.copy(s).multiplyScalar(k); fake.rotation.y = ry + t * 1.2; }, () => { fake.visible = false; });
      }
      if (real) {
        const s = real.scale.clone();
        real.visible = true;
        this.tween(0.75, t => {
          const u = t - 1, k = 1 + 2.7 * u * u * u + 1.7 * u * u;
          real.scale.copy(s).multiplyScalar(Math.max(0.001, k));
        });
      }
      for (const c of p.solids) c.on = c.when !== 'fake';
    });
  }
  tween(sec, fn, done) { this.jobs.push({ t: 0, sec, fn, done }); fn(0); }
  after(sec, done) { this.jobs.push({ t: 0, sec, done }); }

  // Turning the last lock: the room asks what it is, and the right answer makes the whole costume drop.
  askWhat(text, answers, right, wrong, onRight) {
    G.ask(text, answers, right, wrong, () => {
      onRight();
      this.wipe.c.value.copy(G.player.pos);
      const speed = 16;
      G.sfx.drop();
      this.tween(5, t => { this.wipe.r.value = t * 5 * speed; });
      const p = new V3();
      for (const q of this.pairs) if (!q.shown) {
        (q.fake || q.real).getWorldPosition(p);
        this.flip(q, p.distanceTo(G.player.pos) / speed, Math.random() < 0.6);
      }
      for (const s of this.solids) if (s.when !== 'both') s.on = s.when === 'real';
      this.done = true;
      this.name = this.realName;
      G.save.solved[this.id] = true; G.store(); G.showPlace();
    });
  }
  update(dt) {
    const jobs = this.jobs;
    this.jobs = [];
    for (const j of jobs) {
      j.t += dt;
      const t = Math.min(1, j.t / (j.sec || 1e-6));
      if (j.fn) j.fn(t);
      if (t < 1) this.jobs.push(j); else if (j.done) j.done();
    }
    for (const f of this.ticks) f(dt, G.time);
  }
}

// Four walls, floor-to-ceiling, either the real ones or the painted costume.
G.shell = (room, h, wall, ceiling, inside, gap = 0) => {
  const X = room.hx + 1 - gap, Z = room.hz + 1 - gap, H = h - gap;
  const add = (w, hh, m, x, y, z, rx, ry) => {
    const o = mesh(new THREE.PlaneGeometry(w, hh), G.wiped(m, room.wipe, inside), x, y, z);
    o.castShadow = false;
    turn(o, rx, ry); room.scene.add(o);
  };
  add(X * 2, H, wall(X * 2), 0, H / 2, -Z, 0, 0);
  add(X * 2, H, wall(X * 2), 0, H / 2, Z, 0, Math.PI);
  add(Z * 2, H, wall(Z * 2), -X, H / 2, 0, 0, Math.PI / 2);
  add(Z * 2, H, wall(Z * 2), X, H / 2, 0, 0, -Math.PI / 2);
  add(X * 2, Z * 2, ceiling, 0, H, 0, Math.PI / 2, 0);
};

// Lots of the same small thing (grass, ferns) drawn in one go.
G.scatter = (room, geo, material, count, place, wipeInside) => {
  const m = new THREE.InstancedMesh(geo, wipeInside === undefined ? material : G.wiped(material, room.wipe, wipeInside), count);
  const o = new THREE.Object3D(), c = new THREE.Color();
  let n = 0;
  for (let i = 0; i < count; i++) {
    o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1);
    const tint = place(o, i);
    if (tint === false) continue;
    o.updateMatrix();
    m.setMatrixAt(n, o.matrix);
    m.setColorAt(n++, c.set(tint || '#ffffff'));
  }
  m.count = n;
  m.receiveShadow = true;
  m.frustumCulled = false;
  room.scene.add(m);
  return m;
};

G.sun = (scene, color, power, x, y, z, reach) => {
  const l = new THREE.DirectionalLight(color, power);
  l.position.set(x, y, z);
  l.castShadow = true;
  l.shadow.mapSize.setScalar(G.touch ? 1024 : 2048);
  Object.assign(l.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 90 });
  l.shadow.bias = -0.0006; l.shadow.normalBias = 0.05;
  scene.add(l);
  return l;
};

// ---------- words on screen ----------
let sayTimer;
G.say = (text, sec) => {
  $('say').textContent = text;
  $('say').classList.add('on');
  clearTimeout(sayTimer);
  sayTimer = setTimeout(() => $('say').classList.remove('on'), 1000 * (sec || 2.2 + text.length * 0.055));
};
G.showPlace = () => {
  const r = G.room;
  $('placeName').textContent = r.name;
  $('odd').textContent = r.oddTotal ? `Bonus finds: ${r.found.size} of ${r.oddTotal}` : '';
  $('pocket').hidden = !r.hasKey;
};
// The goal on screen, and the arrow that Hint puts over the thing you need
let goal = '', markGoal = '', markTill = 0;
const at3 = new V3();
G.hint = () => { const [now, hint] = G.room.next(); if (hint) G.say(hint); markGoal = now; markTill = G.time + 9; };
G.showGoal = () => {
  const [now = '', , at] = G.room.next(), m = $('mark');
  if (now !== goal) $('goal').textContent = goal = now;
  m.hidden = !at || now !== markGoal || G.time > markTill || !G.playing || G.modal || G.paused;
  if (m.hidden) return;
  const c = G.camera, tall = Math.tan(c.fov * Math.PI / 360);
  at3.set(...at).applyMatrix4(c.matrixWorldInverse);
  const deep = Math.max(0.01, Math.abs(at3.z));
  let x = at3.x / deep / tall / c.aspect, y = at3.y / deep / tall;
  if (at3.z > 0) { x = x < 0 ? -9 : 9; y = 0; }   // behind you
  const X = clamp(x, -0.88, 0.88), Y = clamp(y, -0.6, 0.45), off = X !== x || Y !== y;
  m.style.left = (X + 1) * 50 + '%'; m.style.top = (1 - Y) * 50 + '%';
  m.style.setProperty('--turn', off ? Math.atan2(X - x, Y - y) + 'rad' : '0rad');
};
// A picture note of what you have to match, so there is nothing to remember
G.note = (pics, inOrder = true) => {
  $('note').className = inOrder ? 'order' : '';
  $('note').replaceChildren(...(pics || []).map(draw => { const c = document.createElement('canvas'); c.width = c.height = 96; draw(c.getContext('2d')); return c; }));
};
G.tick = i => { const c = $('note').children[i]; if (c) c.classList.add('done'); };
G.ask = (text, answers, right, wrong, onRight) => {
  G.dropTouches();
  G.modal = true;
  G.unlock();
  $('ask').hidden = false;
  $('askText').textContent = text;
  $('askFoot').textContent = G.touch ? 'Tap your answer.' : 'Press a number, or click.';
  $('askChoices').replaceChildren(...answers.map((a, i) => {
    const b = document.createElement('button');
    b.textContent = `${i + 1}. ${a}`;
    b.onclick = () => {
      if (!G.modal) return;
      if (a !== right) { b.classList.add('no'); $('askFoot').textContent = wrong; G.sfx.wrong(); return; }
      $('ask').hidden = true;
      G.modal = false;
      G.lock();
      onRight();
    };
    return b;
  }));
};

// ---------- sound (all made in code, no files) ----------
let ac, master;
G.muted = false;
G.sfx = {
  start() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    const n = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    G.noise = n;
  },
  tone(f, len = 0.2, { to = f, type = 'sine', vol = 0.3, at = 0 } = {}) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
  },
  hiss(len, f = 1200, vol = 0.3, to = f) {
    if (!ac) return;
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime;
    s.buffer = G.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = 0.8;
    b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b).connect(g).connect(master); s.start(t); s.stop(t + len + 0.05);
  },
  // A steady sound you can turn up and down. Returns a volume setter.
  steady(f, vol, q = 0.6) {
    if (!ac) return () => {};
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = G.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = 0;
    s.connect(b).connect(g).connect(master); s.start();
    const set = v => g.gain.setTargetAtTime(v * vol, ac.currentTime, 0.15);
    G.room.sounds = [...(G.room.sounds || []), s];
    set(1);
    return set;
  },
  pop() { this.tone(rand(300, 420), 0.12, { to: rand(800, 1100), vol: 0.25 }); },
  click() { this.tone(900, 0.04, { to: 500, type: 'square', vol: 0.08 }); },
  spot() { this.tone(880, 0.12, { vol: 0.14 }); this.tone(1320, 0.2, { vol: 0.14, at: 0.09 }); },
  wrong() { this.tone(240, 0.3, { to: 130, type: 'triangle', vol: 0.3 }); },
  good() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.28, { type: 'triangle', vol: 0.22, at: i * 0.09 })); },
  drop() { this.hiss(2.6, 300, 0.4, 3500); [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.6, { type: 'triangle', vol: 0.18, at: i * 0.16 })); },
  door() { this.tone(110, 0.5, { to: 190, type: 'sawtooth', vol: 0.06 }); this.hiss(0.25, 400, 0.2); },
};
G.mute = () => {
  G.muted = !G.muted;
  $('muteLabel').textContent = G.muted ? 'Unmute' : 'Mute';
  if (master) master.gain.value = G.muted ? 0 : 0.5;
};

// ---------- moving, looking, using ----------
const view = $('view');
let dragging = false, dragged = 0;
G.noLock = false;
G.locked = () => document.pointerLockElement === view;
G.lock = () => {
  if (G.noLock || G.locked()) return;
  try {
    const p = view.requestPointerLock();
    if (p && p.catch) p.catch(e => { if (e.name !== 'SecurityError' && e.name !== 'InvalidStateError') G.noLock = true; });
  } catch { G.noLock = true; }
};
G.unlock = () => { if (G.locked()) { G.meantToUnlock = true; document.exitPointerLock(); } };
G.pause = on => { G.paused = on; $('paused').hidden = !on; if (on) { G.keys = {}; G.dropTouches(); } };

document.addEventListener('pointerlockerror', () => { G.lockFails = (G.lockFails || 0) + 1; if (G.lockFails > 2) G.noLock = true; });
document.addEventListener('pointerlockchange', () => {
  if (!G.locked() && !G.meantToUnlock && G.playing && !G.modal) G.pause(true);
  G.meantToUnlock = false;
});
const look = e => {
  const p = G.player;
  p.yaw -= e.movementX * 0.0023;
  p.pitch = clamp(p.pitch - e.movementY * 0.0023, -1.45, 1.45);
};
view.addEventListener('mousedown', () => {
  if (!G.playing || G.modal) return;
  if (G.locked()) return G.useFocus();
  G.lock();
  dragging = true; dragged = 0;
});
addEventListener('mouseup', () => {
  if (dragging && G.noLock && dragged < 5 && G.playing && !G.modal) G.useFocus();
  dragging = false;
});
addEventListener('mousemove', e => {
  if (!G.playing || G.modal || G.paused) return;
  if (G.locked()) look(e);
  else if (dragging) { dragged += Math.abs(e.movementX) + Math.abs(e.movementY); look(e); }
});
addEventListener('keydown', e => {
  if (!G.playing || e.ctrlKey || e.metaKey || e.altKey) return;
  if (G.modal) {
    const b = $('askChoices').children[+e.key - 1];
    if (b) b.click();
    return;
  }
  if (G.paused) return;
  if (/^(Arrow|Space)/.test(e.code)) e.preventDefault();
  G.keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'KeyE') G.useFocus();
  if (e.code === 'KeyH') G.hint();
  if (e.code === 'KeyM') G.mute();
});
addEventListener('keyup', e => { G.keys[e.code] = false; });
addEventListener('blur', () => { G.keys = {}; });

G.useFocus = () => { if (G.focus && !G.modal && !G.paused && !G.moving) G.focus.on(); };

const ray = new THREE.Raycaster(), spot = new THREE.Vector2();
// The usable thing at a point on the screen (0, 0 is the middle)
G.aim = (x, y) => {
  ray.setFromCamera(spot.set(x, y), G.camera);
  for (const h of ray.intersectObjects(G.room.uses.map(u => u.hit), false)) {
    const u = h.object.userData.use;
    if (h.distance <= u.range && u.label()) return u;
  }
  return null;
};
G.findFocus = () => {
  const best = G.focus = G.aim(0, 0);
  $('cross').classList.toggle('on', !!best);
  $('prompt').hidden = !best;
  if (best) $('promptText').textContent = best.label();
};

const push = (p, s, r) => {
  if (s.fn) return s.fn(p, r);
  if (s.r) {
    const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz) || 0.001, m = s.r + r;
    if (d < m) { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m; }
    return;
  }
  const dx = p.x - s.x, dz = p.z - s.z, ox = s.w + r - Math.abs(dx), oz = s.d + r - Math.abs(dz);
  if (ox > 0 && oz > 0) { if (ox < oz) p.x += Math.sign(dx || 1) * ox; else p.z += Math.sign(dz || 1) * oz; }
};
G.walk = dt => {
  const p = G.player, k = G.keys, on = G.playing && !G.modal && !G.paused && !G.moving;
  let f = 0, s = 0;
  if (on) {
    f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - G.stick.y;
    s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + G.stick.x;
    p.yaw += ((k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0)) * dt * 2.2;
  }
  const speed = (k.ShiftLeft || k.ShiftRight ? 11 : G.touch ? 8 : 6.5) * (G.room.speed || 1), n = Math.max(1, Math.hypot(f, s));
  p.vx = lerp(p.vx || 0, (-Math.sin(p.yaw) * f + Math.cos(p.yaw) * s) / n * speed, Math.min(1, dt * 12));
  p.vz = lerp(p.vz || 0, (-Math.cos(p.yaw) * f - Math.sin(p.yaw) * s) / n * speed, Math.min(1, dt * 12));
  const steps = Math.ceil(Math.hypot(p.vx, p.vz) * dt / 0.3) || 1;
  for (let i = 0; i < steps; i++) {
    p.pos.x += p.vx * dt / steps; p.pos.z += p.vz * dt / steps;
    for (let pass = 0; pass < 2; pass++) for (const c of G.room.solids) if (c.on) push(p.pos, c, p.r);
    p.pos.x = clamp(p.pos.x, -G.room.hx + p.r, G.room.hx - p.r);
    p.pos.z = clamp(p.pos.z, -G.room.hz + p.r, G.room.hz - p.r);
  }
  p.pos.y = lerp(p.pos.y, G.room.heightAt(p.pos.x, p.pos.z), Math.min(1, dt * 14));
  const v = Math.hypot(p.vx, p.vz);
  p.bob += v * dt * 1.5;
  G.camera.position.set(p.pos.x, p.pos.y + 1.7 + Math.sin(p.bob) * 0.045 * Math.min(1, v / 5), p.pos.z);
  G.camera.rotation.set(p.pitch, p.yaw, 0);
};

// ---------- going between rooms ----------
G.build = id => {
  const old = G.room;
  if (old) {
    (old.sounds || []).forEach(s => s.stop());
    if (old.stop) old.stop();
    old.scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.isInstancedMesh || o.isLight) o.dispose && o.dispose();
    });
  }
  G.focus = null;
  G.note();
  const r = G.rooms[id]();
  G.room = r;
  const p = G.player;
  p.pos.set(r.spawn[0], r.heightAt(...r.spawn), r.spawn[1]);
  p.yaw = r.yaw; p.pitch = 0; p.vx = p.vz = 0;
  if (r.start) r.start();
  r.scene.updateMatrixWorld();
  G.showPlace();
};
G.go = id => {
  if (G.moving) return;
  G.moving = true;
  G.sfx.door();
  $('fade').classList.add('on');
  setTimeout(() => {
    G.build(id);
    G.moving = false;
    $('say').classList.remove('on');
    if (G.room.hello) G.say(G.room.hello, 6);
    $('fade').classList.remove('on');
  }, 450);
};

G.step = dt => {
  G.time += dt;
  G.walk(dt);
  G.camera.updateMatrixWorld();
  G.room.update(dt);
  G.showGoal();
  if (G.playing && !G.modal && !G.paused) G.findFocus(); else { G.focus = null; $('prompt').hidden = true; }
};
