# Winner Winner Chicken Dinner

A 3D game where every room is wearing a costume. Solve its puzzles, find the key, and tell the room what it really is. Unmask them all and dinner is yours.

## Play

Double-click `index.html`. Nothing to install.

- Walk: W A S D or arrow keys (hold Shift to run)
- Look: mouse
- Use things: E or click
- Hint: H. Mute: M. Pause: Esc

## Add a room

1. Copy `js/jungle.js` or `js/night.js` and change it.
2. Add it to `G.list` in `js/hallway.js`.
3. Add its `<script>` line to `index.html`.

`r.pair('name', costume, realThing)` makes a thing in disguise. `r.reveal('name')` drops its costume.
