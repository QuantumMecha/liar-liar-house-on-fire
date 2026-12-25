# Winner Winner Chicken Dinner

A 3D game where every room is wearing a costume. Solve its puzzles, find the key, and tell the room what it really is. Unmask them all and dinner is yours.

## Play

Online: https://quantummecha.github.io/winner-winner-chicken-dinner/

Or double-click `index.html`. Nothing to install. Works on a computer or a phone.

- Walk: W A S D or arrow keys (hold Shift to run)
- Look: mouse
- Use things: E or click
- On a phone: left thumb walks, right thumb looks, tap things to use them.
- Hint: H. Mute: M. Pause: Esc

The goal on screen always says what to do next, a picture note shows anything you have to match, and Hint puts an arrow over the thing you need. Wrong taps never undo your progress.

Rooms, in order: the jungle, the night sky, the whale. There is only ever one door to go through, and finishing a room leads straight into the next. The game never names a room before you solve it.

Add `#jungle`, `#night` or `#whale` to the address to jump straight to a room.

## Add a room

1. Copy `js/jungle.js` or `js/night.js` and change it.
2. Add it to `G.list` in `js/hallway.js`. That list is the order you play them in.
3. Add its `<script>` line to `index.html`.

`r.pair('name', costume, realThing)` makes a thing in disguise. `r.reveal('name')` drops its costume.
`r.next` returns what to do now: `[short goal, longer hint, [x, y, z] for the arrow]`. Never name the real room in it.

When you change any `.js` or `.css` file, bump every `?v=` in `index.html`. Otherwise browsers can mix old and new files, and the game freezes.
