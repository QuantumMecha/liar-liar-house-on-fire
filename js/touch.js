// Phones and tablets: left thumb walks, right thumb looks, tap a thing to use it.
G.touchOn = () => {
  if (G.touch) return;
  G.touch = G.noLock = true;
  document.body.classList.add('touch');
  G.resize();
};
if (matchMedia('(pointer: coarse)').matches) G.touchOn();
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') G.touchOn(); }, true);

{
  const REACH = 52, fingers = new Map(), stick = $('stick'), knob = $('knob');
  const letGo = () => { G.stick.x = G.stick.y = 0; stick.style.left = stick.style.top = knob.style.transform = ''; };
  G.dropTouches = () => { fingers.clear(); letGo(); };
  const playing = () => G.playing && !G.modal && !G.paused;

  view.addEventListener('touchstart', e => {
    e.preventDefault();   // or the phone also sends a pretend mouse click
    if (!playing()) return;
    for (const t of e.changedTouches) {
      const walking = t.clientX < innerWidth * 0.42 && ![...fingers.values()].some(f => f.walking);
      fingers.set(t.identifier, { walking, x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, moved: 0, at: performance.now() });
      if (walking) { stick.style.left = t.clientX + 'px'; stick.style.top = t.clientY + 'px'; }
    }
  }, { passive: false });

  view.addEventListener('touchmove', e => {
    e.preventDefault();
    if (!playing()) return;
    for (const t of e.changedTouches) {
      const f = fingers.get(t.identifier);
      if (!f) continue;
      const dx = t.clientX - f.x, dy = t.clientY - f.y;
      f.x = t.clientX; f.y = t.clientY;
      f.moved = Math.max(f.moved, Math.hypot(f.x - f.x0, f.y - f.y0));
      if (f.walking) {
        const x = f.x - f.x0, y = f.y - f.y0, far = Math.hypot(x, y), k = far > REACH ? REACH / far : 1;
        knob.style.transform = `translate(${x * k}px, ${y * k}px)`;
        G.stick.x = far < 8 ? 0 : x * k / REACH; G.stick.y = far < 8 ? 0 : y * k / REACH;
      } else {
        G.player.yaw -= dx * 0.0055;
        G.player.pitch = clamp(G.player.pitch - dy * 0.0055, -1.45, 1.45);
      }
    }
  }, { passive: false });

  const up = e => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const f = fingers.get(t.identifier);
      if (!f) continue;
      fingers.delete(t.identifier);
      if (f.walking) letGo();
      if (e.type === 'touchend' && playing() && f.moved < 12 && performance.now() - f.at < 350) {
        G.focus = G.aim(f.x / innerWidth * 2 - 1, 1 - f.y / innerHeight * 2) || G.focus;
        G.useFocus();
      }
    }
  };
  view.addEventListener('touchend', up, { passive: false });
  view.addEventListener('touchcancel', up, { passive: false });
}

$('prompt').onclick = () => G.useFocus();
$('hintKey').onclick = () => { if (!G.modal && !G.paused) G.say(G.room.hint()); };
$('muteKey').onclick = () => G.mute();
$('menuKey').onclick = () => { if (!G.modal) G.pause(true); };
document.addEventListener('contextmenu', e => { if (G.touch) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (G.touch && document.hidden && G.playing && !G.modal) G.pause(true); });
addEventListener('pointerup', () => { if (ac && ac.state !== 'running') ac.resume(); });   // phones cut the sound when you switch apps

// Fill the whole screen, sideways, where the phone allows it (iPhones do not)
$('start').addEventListener('click', () => {
  const el = document.documentElement;
  if (!G.touch || !el.requestFullscreen) return;
  el.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation.lock('landscape')).catch(() => {});
});
