import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';
import { BIRD, RAVEN } from '../config.js';

export default {
  id: 'raven',
  name: 'White raven',
  description: `Turn into a white raven and fly in any direction. Its wings last ${RAVEN.flightTime / BIRD.maxStamina} times longer than a bird's.`,
  color: '235, 240, 250',
  icon: '<svg viewBox="0 0 24 24"><path d="M1 8c4-1 7 0 10 4l1-1c1-2 3-3 5-3l3-1-2 2c2 0 4 1 5 3-2-1-4 0-5 1-1 3-4 6-9 7l2-3c-4 0-7-2-10-9z"/></svg>',
  cooldown: 0.5,
  form: 'raven',
  school: 'skies',
  unlock: { school: 'skies', level: 2 }, // sky towers adding up to level 2
  cast(p) {
    if (bodyInWater(p)) return "Ravens can't take off from water";
    if (p.stamina < BIRD.minStamina) return 'Wings too tired: land to rest';
    setForm(p, 'raven');
    p.vy = Math.min(p.vy, -120); // a little hop into the air
    burst(p.x, p.y - p.h / 2, '#ffffff', 18);
  },
};
