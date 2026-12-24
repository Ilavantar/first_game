// Mountain lion: a swift, high-leaping land form at nature towers adding up to level 6 (see forms/lion.js).
import { setForm, bodyInWater, roomBeside } from '../player.js';
import { burst } from '../effects.js';
import { LION, HUMAN } from '../config.js';

export default {
  id: 'lionForm',
  name: 'Mountain lion',
  description: `Turn into a mountain lion. It runs ${(LION.runSpeed / HUMAN.runSpeed).toFixed(1)} times as fast as a human, jumps about 6 blocks high, and its claws (the sword button) hit ${LION.attackPower} times as hard as a sword. It has no spells. Deep water turns it back.`,
  color: '225, 170, 95',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 5c1.5 0 2.8.3 4 .8A3.5 3.5 0 1 1 20.5 10c.3 1 .5 2 .5 3 0 5-4 9-9 9s-9-4-9-9c0-1 .2-2 .5-3A3.5 3.5 0 1 1 8 5.8c1.2-.5 2.5-.8 4-.8zM6.5 11l1 2.5 3 .5zM17.5 11l-4 3 3-.5zM10 16l2 2 2-2z" fill-rule="evenodd"/></svg>',
  cooldown: 0.5,
  form: 'lion',
  school: 'nature',
  unlock: { school: 'nature', level: 6 }, // nature towers adding up to level 6
  cast(p) {
    if (bodyInWater(p)) return "A mountain lion can't rise from water";
    const x = roomBeside(p, 'lion');
    if (x === null) return 'No room for a mountain lion here';
    p.x = x;
    p.runner = null; // the form sets up its body
    setForm(p, 'lion');
    burst(p.x, p.y - p.h / 2, '#f0c98a', 22);
  },
};
