// Sailfish (water school level 5): the traveller among the water forms, as the paradise bird is among the
// birds. Very fast and at home in the dark, but it can't attack and has no spells (see forms/sailfish.js).
import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'sailfish',
  name: 'Sailfish',
  description: 'In water only. The fastest swimmer in the sea, whose golden eyes see in the dark for as long as you like. It never runs out of breath, but it can\'t attack and has no spells of its own.',
  color: '80, 150, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M23 13c-3-.6-5-1-6.5-1.8C15.5 6 11 3 6.5 4c1 2 1.2 4 .8 6.5L5 11.6 1 7c.6 3 .6 7 0 11l4.5-4.3C10 17.5 15 17 17 14.3c1.5-.6 3.5-.9 6-1.3zm-8.5-1.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z" fill-rule="evenodd"/></svg>',
  cooldown: 0.5,
  form: 'sailfish',
  school: 'water',
  unlock: { school: 'water', level: 5 }, // water towers adding up to level 5
  cast(p) {
    if (!bodyInWater(p)) return 'A sailfish needs water';
    setForm(p, 'sailfish');
    burst(p.x, p.y - p.h / 2, '#8fc8ff', 20);
  },
};
