// Invisibility (water school level 6): a human's counterpart to the lanternfish's Vanish, on land and in water.
// Nothing notices you (`noticed` in main.js) until it runs out, you attack, or you transform. A sword or magic
// blade swung from hiding hits harder (breakCover in forms/common.js). The time left is p.vanish.
import { INVISIBILITY } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'invisibility',
  name: 'Invisibility',
  description: `Turn invisible for ${INVISIBILITY.time} seconds: nothing notices you, and whatever was hunting you gives up. Attacking or transforming ends it, but a sword or magic blade swung from hiding hits ${INVISIBILITY.ambush} times as hard.`,
  color: '150, 190, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 1 3 9c4 1 6 4 6 8v3H3v-3c0-4 2-7 6-8a5 5 0 0 1 3-9z" fill="none" stroke="#f4efe6" stroke-width="2" stroke-dasharray="3 2.4" stroke-linecap="round"/></svg>',
  cooldown: INVISIBILITY.cooldown,
  calm: true,
  school: 'water',
  unlock: { school: 'water', level: 6 }, // water towers adding up to level 6
  cast(p) {
    p.vanish = p.vanishMax = INVISIBILITY.time;
    burst(p.x, p.y - p.h / 2, '#d8e4ff', 24);
  },
};
