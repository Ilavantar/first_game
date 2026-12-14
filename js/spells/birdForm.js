import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';
import { BIRD } from '../config.js';

export default {
  id: 'bird',
  name: 'Bird form',
  description: 'Fly in any direction. Wings tire in the air; land to rest them.',
  color: '110, 170, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M1 7c4-1 8 1 11 6 3-5 7-7 11-6-4 1-7 5-11 11C8 12 5 8 1 7z"/></svg>',
  cooldown: 0.5,
  form: 'bird',
  school: 'nature',
  unlock: { school: 'nature', level: 5 }, // nature towers adding up to level 5
  cast(p) {
    if (bodyInWater(p)) return "Birds can't take off from water";
    if (p.stamina < BIRD.minStamina) return 'Wings too tired: land to rest';
    setForm(p, 'bird');
    p.vy = Math.min(p.vy, -120); // a little hop into the air
    burst(p.x, p.y - p.h / 2, '#cfe2ff', 16);
  },
};
