// Lanternfish (water school level 9): the traveller among the water forms, as the paradise bird is among the
// birds. Very fast and at home in the dark, but it can't attack; its one spell makes it invisible (see forms/lanternfish.js).
import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'lanternfish',
  name: 'Lanternfish',
  description: 'In water only. A small, harmless fish, but the fastest swimmer in the sea, with huge eyes that see in the dark for as long as you like. It never runs out of breath, but it can\'t attack. Its own spell, Vanish, makes it invisible for a while.',
  color: '150, 130, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M23 11.5C22 7.5 18 5.5 14 6 10.5 6.5 8.5 8.5 6.5 10.5 5 8.5 3 7 1 7c.3 2 .8 3.5 2 5-1.2 1.5-1.7 3-2 5 2 0 4-1.5 5.5-3.5 2 2 4 3.5 7.5 4 4 .5 8-2 9-6zM17 8a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" fill-rule="evenodd"/><circle cx="17.5" cy="11" r="1.5"/></svg>',
  cooldown: 0.5,
  form: 'lanternfish',
  school: 'water',
  unlock: { school: 'water', level: 9 }, // water towers adding up to level 9
  cast(p) {
    if (!bodyInWater(p)) return 'A lanternfish needs water';
    setForm(p, 'lanternfish');
    burst(p.x, p.y - p.h / 2, '#c4b8ff', 20);
  },
};
