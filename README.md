# Winner Winner Chicken Dinner

A 3D game where every room is wearing a costume. Walk in, look around, and work out what the room really is. Get them all right and dinner is yours.

## Play

Online: https://quantummecha.github.io/winner-winner-chicken-dinner/

Or double-click `index.html`. Nothing to install. Works on a computer or a phone.

- Walk: W A S D or arrow keys (hold Shift to run)
- Look: mouse
- Click when you know what the room is, then pick an answer
- On a phone: left thumb walks, right thumb looks, tap the yellow button to answer
- Mute: M. Pause: Esc

There are no puzzles, keys or written hints. The things in the room are the clues. A wrong answer gets crossed off, and you keep looking.

Rooms, in order: the jungle, the night sky, then the living animals: whale, dragon, octopus, beetle. There is only ever one door to go through, and finishing a room leads straight into the next. The game never names a room before you solve it.

Add `#jungle`, `#night`, `#whale`, `#dragon`, `#octopus` or `#beetle` to the address to jump straight to a room.

## Add a room

1. Copy `js/dragon.js` and change it. `js/beast.js` has the shared animal bits: breathing walls, eyes, the way out.
2. Add it to `G.list` in `js/hallway.js`. That list is the order you play them in.
3. Add its `<script>` line to `index.html`.
4. Set `r.really` to one of the `ANSWERS` in `js/engine.js` (or add a new one there).

`r.pair('name', costume, realThing)` makes a thing in disguise. All the costumes drop when the room is solved. The clues are the shapes: make each costume show a bit of the real thing.

When you change any `.js` or `.css` file, bump every `?v=` in `index.html`. Otherwise browsers can mix old and new files, and the game freezes.
