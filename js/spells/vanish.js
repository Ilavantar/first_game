// The lanternfish's own spell: invisible for a while. Nothing notices it, and what was hunting it gives up
// (`noticed` in main.js). The time left is p.vanish (counted down in player.js), shown as a bar over your head;
// turning back into a human ends it. Not in the spellbook: it's on the spell bar only while you're a
// lanternfish (see `spells` in forms/lanternfish.js).
import { VANISH } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'vanish',
  name: 'Vanish',
  description: `Turn invisible for ${VANISH.time} seconds: nothing notices you, and whatever was hunting you gives up.`,
  color: '170, 160, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.6 9 1 12c1.6 3 5.5 7 11 7s9.4-4 11-7c-1.6-3-5.5-7-11-7zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" fill-rule="evenodd" opacity=".6"/><path d="M3 21 21 3" stroke="#f4efe6" stroke-width="2.6" stroke-linecap="round"/></svg>',
  cooldown: VANISH.cooldown,
  formOnly: true,
  cast(p) {
    p.vanish = p.vanishMax = VANISH.time;
    burst(p.x, p.y - p.h / 2, '#d8d0ff', 24);
  },
};
