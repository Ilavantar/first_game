// Wolf: a swift land form at nature towers adding up to level 3 (see forms/wolf.js).
import { setForm, bodyInWater, roomBeside } from '../player.js';
import { burst } from '../effects.js';
import { WOLF_FORM, HUMAN } from '../config.js';

export default {
  id: 'wolfForm',
  name: 'Wolf',
  description: `Turn into a wolf and run ${(WOLF_FORM.runSpeed / HUMAN.runSpeed).toFixed(1)} times as fast as a human, bounding up low ledges without slowing down. Its bite (the sword button) hits ${WOLF_FORM.attackPower} times as hard as a sword. It has no spells. Deep water turns it back.`,
  color: '165, 185, 210',
  icon: '<svg viewBox="0 0 24 24"><path d="M3 2l5 4h8l5-4v9l-3 5-4 2-2 4-2-4-4-2-3-5zM7 10l1 2.5 3 .5zM17 10l-4 3 3-.5z" fill-rule="evenodd"/></svg>',
  cooldown: 0.5,
  form: 'wolf',
  school: 'nature',
  unlock: { school: 'nature', level: 3 }, // nature towers adding up to level 3
  cast(p) {
    if (bodyInWater(p)) return "A wolf can't rise from water";
    const x = roomBeside(p, 'wolf');
    if (x === null) return 'No room for a wolf here';
    p.x = x;
    p.runner = null; // the form sets up its body
    setForm(p, 'wolf');
    burst(p.x, p.y - p.h / 2, '#c3cedb', 22);
  },
};
