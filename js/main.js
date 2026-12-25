// Title screen and the main loop.
G.resize();
G.build(G.rooms[location.hash.slice(1)] ? location.hash.slice(1) : 'hallway');   // index.html#whale jumps straight to a room

const begin = () => {
  G.sfx.start();
  $('title').hidden = true;
  $('hud').hidden = false;
  G.playing = true;
  G.lock();
  G.showPlace();
  G.say(G.room.hello, 6);
};
$('start').onclick = begin;
$('wipe').hidden = !Object.keys(G.save.solved).length;
$('wipe').onclick = () => { G.forget(); G.build('hallway'); };
$('resume').onclick = () => { G.pause(false); G.lock(); };
$('restart').onclick = () => { G.pause(false); G.lock(); G.forget(); G.go(G.next()); };
$('leave').onclick = () => { G.pause(false); G.lock(); if (G.room.id !== 'hallway') G.go('hallway'); };

let last = performance.now(), slow = 0;
const frame = now => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.manual) {
    if (!G.paused) G.step(dt);
    G.renderer.render(G.room.scene, G.camera);
    // If a phone cannot keep up, draw a bit less sharply
    if (G.touch && G.playing && !G.paused) { slow = clamp(slow + (dt > 0.03 ? 1 : -1), 0, 60); if (slow === 60 && G.sharp > 0.8) { slow = 0; G.sharp = Math.min(G.sharp, devicePixelRatio, 1.6) * 0.8; G.resize(); } }
  }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
