// The question: type what room this really is.

// Every room in a normal house, and the other words people use for it.
const ROOMS = {
  Kitchen: 'kitchen, kitchenette, galley, cooking room, cook room',
  Bedroom: 'bedroom, bed room, kids room, kid room, childs room, childrens room, boys room, girls room, playroom, play room, toy room, nursery, guest room, sleeping room',
  Study: 'study, office, home office, library, computer room, reading room',
  Garage: 'garage, car port, carport, car garage, workshop, car room',
  Bathroom: 'bathroom, bath room, bath, toilet, loo, washroom, wash room, restroom, rest room, shower, shower room, ensuite, wc, lavatory, powder room, dunny',
  'Dining room': 'dining room, diner, dinner room, dining, eating room',
  'Living room': 'living room, lounge, lounge room, sitting room, family room, tv room, front room, den, rumpus room, parlour, parlor, drawing room, television room',
  Laundry: 'laundry, laundry room, laundrette, laundromat, utility room, utility, washing room, washroom, wash room, clothes washing room',
  Attic: 'attic, loft',
};
// These we know, but no room in the game is one, so they are not on the list of choices.
const OTHERS = {
  'Garden shed': 'shed, garden shed, tool shed', Hallway: 'hall, hallway, corridor, entrance, entry', Basement: 'basement, cellar', Pantry: 'pantry, larder',
  Closet: 'closet, wardrobe, cupboard', Classroom: 'classroom, school', Garden: 'garden, yard, back yard, backyard', Conservatory: 'conservatory, sun room, sunroom, greenhouse',
};
const listOf = rooms => Object.entries(rooms).flatMap(([name, all]) => all.split(', ').map(word => ({ name, word })));
const WORDS = listOf({ ...ROOMS, ...OTHERS });
const COSTUMES = 'jungle, forest, rainforest, night, night sky, sky, outside, outdoors, space, whale, fish, dragon, dinosaur, lizard, octopus, squid, kraken, beetle, bug, insect, grub, caterpillar, animal, monster, stomach, belly, mouth, cave, village'
  .split(', ').map(word => ({ name: 'costume', word }));

const typos = (a, b) => {   // how many letters are wrong, missing, extra or swapped round
  const d = [[...Array(b.length + 1).keys()]];
  for (let i = 1; i <= a.length; i++) {
    d[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
};
const allowed = word => {   // short words get fewer typos, or "hot room" would count as "toy room"
  const n = word.replace(/ /g, '').length;
  return n < 5 ? 0 : n < 8 || /^.{1,5} room$/.test(word) ? 1 : 2;
};
// Which rooms could they mean? One word can mean two rooms, so this gives back a list.
G.readGuess = typed => {
  const words = typed.toLowerCase().replace(/['’]/g, '').split(/[^a-z]+/).filter(Boolean), text = ` ${words.join(' ')} `;
  // Rooms beat costumes, and a longer match beats a shorter one: "bath room" is more than "bath"
  const best = found => {
    const rooms = found.filter(w => w.name !== 'costume'), pick = rooms.length ? rooms : found, longest = Math.max(...pick.map(w => w.word.length));
    return [...new Set(pick.filter(w => w.word.length === longest).map(w => w.name))];
  };
  // The right words, anywhere in what they typed: "is it a kitchen?"
  const exact = [...WORDS, ...COSTUMES].filter(w => text.includes(` ${w.word} `));
  if (exact.some(w => w.name !== 'costume')) return best(exact);
  // Nearly the right words, anywhere: "is it a kichen?", "livingroom", "kids bedrom"
  const bits = words.flatMap((_, i) => [1, 2, 3].map(n => words.slice(i, i + n).join('')));
  const near = [...WORDS, ...COSTUMES].map(w => ({ ...w, off: Math.min(...bits.map(b => typos(b, w.word.replace(/ /g, '')))) })).filter(w => w.off <= allowed(w.word));
  const rooms = near.filter(w => w.name !== 'costume'), least = Math.min(...rooms.map(w => w.off));
  return rooms.length ? best(rooms.filter(w => w.off === least)) : best([...exact, ...near]);
};

const field = $('askType'), a_ = name => (/^[aeiou]/i.test(name) ? 'an ' : 'a ') + name.toLowerCase();
G.closeGuess = () => { field.blur(); $('ask').hidden = true; G.modal = false; scrollTo(0, 0); G.lock(); };
const wrong = said => { G.room.tries++; G.sfx.wrong(); G.closeGuess(); G.say(said); };
const answer = names => {
  const r = G.room;
  if (names.includes(r.really)) { G.closeGuess(); return r.unmask(); }
  names.forEach(n => r.no.add(n));
  wrong(names.length ? `Nope, not ${a_(names[0])}. Keep looking!` : 'Nope, that is not it. Keep looking!');
};
const showChoices = () => {
  field.blur();
  $('askForm').hidden = $('askMore').hidden = true;
  $('askNote').textContent = '';
  $('askChoices').hidden = false;
  $('askChoices').replaceChildren(...Object.keys(ROOMS).map(name => {
    const b = document.createElement('button');
    b.textContent = name;
    b.disabled = G.room.no.has(name);
    b.onclick = () => { if (G.modal) answer([name]); };
    return b;
  }));
};
G.guess = () => {
  const r = G.room;
  G.dropTouches();
  G.keys = {};
  G.modal = true;
  G.unlock();
  $('askLooks').textContent = `It looks like ${r.looks}.`;
  $('askNote').textContent = field.value = '';
  $('askForm').hidden = false;
  $('askChoices').hidden = true;
  $('askMore').hidden = r.tries < 3;
  $('ask').hidden = false;
  field.focus();
  setTimeout(() => { if (G.modal) field.focus(); });   // a mouse click takes the cursor away again
};
$('askForm').onsubmit = e => {
  e.preventDefault();
  if (!G.modal || !field.value.trim()) return;
  const names = G.readGuess(field.value);
  if (names[0] !== 'costume') return answer(names);
  $('askNote').textContent = 'That is just the costume! What room is it really?';
  field.value = '';
  field.focus();
};
$('askMore').onclick = showChoices;
$('askBack').onclick = G.closeGuess;
