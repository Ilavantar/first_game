// Magma mole: digs, fights and swims in lava, at nature towers adding up to level 10 (see forms/magmaMole.js).
import { setForm, bodyInWater, roomBeside } from '../player.js';
import { burst } from '../effects.js';
import { MAGMA_MOLE } from '../config.js';

export default {
  id: 'magmaMoleForm',
  name: 'Magma mole',
  description: `Turn into a magma mole, bigger and tougher than the giant mole. It digs through loose ground just as well, and lava can't hurt it: it swims in it (push down to dive). Its burning claws (the sword button) hit ${MAGMA_MOLE.attackPower} times as hard as a sword, its hide burns enemies that touch it, and it takes less than a third of the damage. It has no spells. Water turns it back.`,
  color: '255, 130, 60',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 13c0-5 4-8 9-8 4 0 7 2 9 5l2 2-3 2c-1 2-4 3-7 3H6c-2 0-4-2-4-4zm13-4a1 1 0 1 0 0 2 1 1 0 0 0 0-2zM6 9l2 3-1 3h1l2-3-2-3z" fill-rule="evenodd"/><path d="M2 21c2-2 3-2 5 0s3 2 5 0 3-2 5 0 3 2 5 0" stroke="#ffd070" stroke-width="2" fill="none"/></svg>',
  cooldown: 0.5,
  form: 'magmaMole',
  school: 'nature',
  unlock: { school: 'nature', level: 10 }, // nature towers adding up to level 10
  cast(p) {
    if (bodyInWater(p)) return "A magma mole can't rise from water";
    const x = roomBeside(p, 'magmaMole');
    if (x === null) return 'No room for a magma mole here';
    p.x = x;
    p.mole = null; // the form sets up its body
    setForm(p, 'magmaMole');
    burst(p.x, p.y - p.h / 2, '#ff9040', 30);
  },
};
