import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';
import { BIRD, RAVEN, PHOENIX } from '../config.js';

export default {
  id: 'phoenix',
  name: 'Blue phoenix',
  description: `Turn into a blue phoenix. Its wings last ${PHOENIX.flightTime / RAVEN.flightTime} times longer than the raven's. The sword button charges, and it has its own spell: Phoenix flame.`,
  color: '70, 150, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 3c1 2 1 4 0 6 3-3 7-4 11-3-3 1-6 3-7 6 2 0 4 1 5 3-3-1-5 0-6 1l1 7-3-4-3 4 1-7c-1-1-3-2-6-1 1-2 3-3 5-3-1-3-4-5-7-6 4-1 8 0 11 3-1-2-1-4 0-6z"/></svg>',
  cooldown: 0.5,
  form: 'phoenix',
  school: 'skies',
  unlock: { school: 'skies', level: 7 }, // sky towers adding up to level 7
  cast(p) {
    if (bodyInWater(p)) return "A phoenix can't rise from water";
    if (p.stamina < BIRD.minStamina) return 'Wings too tired: land to rest';
    setForm(p, 'phoenix');
    p.vy = Math.min(p.vy, -140); // rises into the air
    burst(p.x, p.y - p.h / 2, '#7fc4ff', 26);
  },
};
