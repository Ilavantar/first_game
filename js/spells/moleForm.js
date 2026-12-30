// Giant mole: digs through loose ground, at nature towers adding up to level 7 (see forms/mole.js).
import { setForm, bodyInWater, roomBeside } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'moleForm',
  name: 'Giant mole',
  description: 'Turn into a giant mole. It digs through loose ground (the pale, crumbly soil) in any direction: push into it, and keep pushing the way you want to go. The soil closes behind it, so nothing can follow. It can\'t attack, and it has no spells. Water turns it back.',
  color: '190, 150, 130',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 14c0-5 4-8 9-8 4 0 7 2 9 5l2 2-3 2c-1 2-4 3-7 3H6c-2 0-4-2-4-4zm13-4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" fill-rule="evenodd"/><path d="M10 17l-1 4M13 17v4M16 16l1 4" stroke="#f4efe6" stroke-width="1.8" fill="none"/></svg>',
  cooldown: 0.5,
  form: 'mole',
  school: 'nature',
  unlock: { school: 'nature', level: 7 }, // nature towers adding up to level 7
  cast(p) {
    if (bodyInWater(p)) return "A mole can't rise from water";
    const x = roomBeside(p, 'mole');
    if (x === null) return 'No room for a giant mole here';
    p.x = x;
    p.mole = null; // the form sets up its body
    setForm(p, 'mole');
    burst(p.x, p.y - p.h / 2, '#a08060', 22);
  },
};
