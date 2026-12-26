// Kraken: the water school's magical creature, at water towers adding up to level 7, like the golem
// for nature and the phoenix for the skies. It fights with magic of its own (see forms/kraken.js).
import { setForm, bodyInWater, roomForForm } from '../player.js';
import { burst } from '../effects.js';
import { KRAKEN } from '../config.js';

export default {
  id: 'krakenForm',
  name: 'Kraken',
  description: `In water only. Turn into a young kraken, a sorcerer of the deep. It sees in the dark, never runs out of breath, takes about a third of the damage, and lashes out with its tentacles (the sword button) ${KRAKEN.lashPower} times as hard as a sword. It has its own spells: Water lance and Maelstrom.`,
  color: '170, 100, 240',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 1C7.5 1 5 4.5 5 8.5c0 2 .7 3.5 1.7 4.7h10.6c1-1.2 1.7-2.7 1.7-4.7C19 4.5 16.5 1 12 1zM9.3 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm5.4 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" fill-rule="evenodd"/><path d="M7.5 13c0 4-1 6-5.5 5.5M10.3 13c0 5-.5 8-4 9M13.7 13c0 5 .5 8 4 9M16.5 13c0 4 1 6 5.5 5.5" fill="none" stroke="#f4efe6" stroke-width="2" stroke-linecap="round"/></svg>',
  cooldown: 0.5,
  form: 'kraken',
  school: 'water',
  unlock: { school: 'water', level: 7 }, // water towers adding up to level 7
  cast(p) {
    if (!bodyInWater(p)) return 'A kraken needs water';
    if (!roomForForm(p, 'kraken')) return 'Not enough room for a kraken here';
    setForm(p, 'kraken');
    burst(p.x, p.y - p.h / 2, '#c9a0ff', 28);
  },
};
