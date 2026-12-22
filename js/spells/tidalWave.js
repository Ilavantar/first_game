// Tidal wave (water school level 10): rolls along the ground (or the sea floor, or the water's surface)
// through everything in its way. See roll in greatSpells.js.
import { spawnFireball } from '../projectiles.js';
import { TIDAL } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'tidalWave',
  name: 'Tidal wave',
  description: `A towering wave that rolls along the ground, over ledges and under water, sweeping through every enemy and shot in its way. Hits ${TIDAL.power} times as hard as a water bolt.`,
  color: '60, 145, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M1 21C2 9 9 3 16 4c5 1 7 5 5 8-1-3-4-4-6-2-3 3 0 8 8 8v3z"/></svg>',
  cooldown: TIDAL.cooldown,
  school: 'water',
  unlock: { school: 'water', level: 10 },
  cast(p) {
    const f = spawnFireball(p.x + p.facing * 8, p.y - TIDAL.height / 2, p.facing, 'tidal');
    f.foot = p.y;
    burst(p.x + p.facing * 14, p.y - 10, '#a8dcff', 20);
  },
};
