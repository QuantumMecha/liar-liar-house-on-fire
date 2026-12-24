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
$('wipe').onclick = () => { G.save = { solved: {} }; G.store(); $('wipe').hidden = true; G.build('hallway'); };
$('resume').onclick = () => { G.pause(false); G.lock(); };
$('leave').onclick = () => { G.pause(false); G.lock(); if (G.room.id !== 'hallway') G.go('hallway'); };

let last = performance.now();
const frame = now => {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.manual) {
    if (!G.paused) G.step(dt);
    G.renderer.render(G.room.scene, G.camera);
  }
  requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
