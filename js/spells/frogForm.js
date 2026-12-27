// Frog: a climber's form at nature towers adding up to level 8 (see forms/frog.js).
import { setForm, roomBeside } from '../player.js';
import { burst } from '../effects.js';
import { FROG, TILE } from '../config.js';

export default {
  id: 'frogForm',
  name: 'Frog',
  description: `Turn into a giant tree frog. It jumps about 9 blocks high and swims, and only a fall of more than ${FROG.safeFall / TILE} blocks hurts it. Its long tongue (the sword button) strikes where you aim, and its poison skin hurts enemies that touch it. It has no spells.`,
  color: '120, 220, 90',
  icon: '<svg viewBox="0 0 24 24"><path d="M7 4a3 3 0 0 1 2.9 2.3 9 9 0 0 1 4.2 0A3 3 0 1 1 19 9c1.3 1.3 2 3 2 5 0 4-4 7-9 7s-9-3-9-7c0-2 .7-3.7 2-5a3 3 0 0 1 2-5zm0 1.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zm10 0a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM6 14c1.5 2.5 3.5 3.5 6 3.5s4.5-1 6-3.5c-2 1.3-4 1.8-6 1.8S8 15.3 6 14z" fill-rule="evenodd"/></svg>',
  cooldown: 0.5,
  form: 'frog',
  school: 'nature',
  unlock: { school: 'nature', level: 8 }, // nature towers adding up to level 8
  cast(p) {
    const x = roomBeside(p, 'frog');
    if (x === null) return 'No room for a giant frog here';
    p.x = x;
    p.frog = null; // the form sets up its body
    setForm(p, 'frog');
    burst(p.x, p.y - p.h / 2, '#a4ec70', 22);
  },
};
