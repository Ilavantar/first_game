// Water breathing (water school level 3): for a while a human can't run out of breath under water,
// so unlike fish form you keep your hands: the sword and Water bolt still work down there.
// The time left is p.waterBreath (counted down in player.js), shown as a green bar over your head.
import { burst } from '../effects.js';
import { WATER_BREATHING } from '../config.js';

export default {
  id: 'waterBreathing',
  name: 'Water breathing',
  description: `Breathe under water as a human for ${WATER_BREATHING.time} seconds, with your sword and spells at hand. Cast it again any time to start the time over.`,
  color: '110, 230, 200',
  icon: '<svg viewBox="0 0 24 24"><path d="M10 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z" fill-rule="evenodd"/><path d="M6.5 13a4 4 0 0 1 3-2.8v1.6A2.5 2.5 0 0 0 8 13z"/><circle cx="19" cy="7" r="2.6"/><circle cx="15.5" cy="2.8" r="1.6"/></svg>',
  cooldown: 1,
  calm: true,
  school: 'water',
  unlock: { school: 'water', level: 3 }, // water towers adding up to level 3
  cast(p) {
    p.waterBreath = WATER_BREATHING.time;
    burst(p.x, p.y - p.h + 6, '#b8ffe8', 18);
  },
};
