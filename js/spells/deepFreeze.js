// Deep freeze (water school level 12): a ring of cold that freezes what it reaches (see
// freeze in foes.js). On land and under water.
import { spawnFireball } from '../projectiles.js';
import { FREEZE } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'deepFreeze',
  name: 'Deep freeze',
  description: `A ring of bitter cold freezes every enemy around you for ${FREEZE.time} seconds and shatters their shots. Hits on a frozen enemy count ${FREEZE.brittle} times. Giants and the greatest sea monsters are too big to freeze.`,
  color: '165, 235, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 1v22M2.5 6.5l19 11M21.5 6.5l-19 11M9 2.5l3 3 3-3M9 21.5l3-3 3 3M2.5 10.5l4-1-1-4M21.5 13.5l-4 1 1 4M21.5 10.5l-4-1 1-4M2.5 13.5l4 1-1 4" fill="none" stroke="#f4efe6" stroke-width="1.8" stroke-linecap="round"/></svg>',
  cooldown: FREEZE.cooldown,
  school: 'water',
  unlock: { school: 'water', level: 12 },
  cast(p) {
    spawnFireball(p.x, p.y - p.h / 2, p.facing, 'frost');
    burst(p.x, p.y - p.h / 2, '#e0f8ff', 28);
  },
};
