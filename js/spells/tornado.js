// Tornado (sky school level 12): wanders along the ground (or over water), pulling enemies in (see
// sweepUp in foes.js) and battering them.
import { spawnFireball } from '../projectiles.js';
import { TORNADO } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'tornado',
  name: 'Tornado',
  description: `A whirlwind that wanders ahead for ${TORNADO.life} seconds, sweeping up enemies and shots around it and battering them. Giants and thornbacks are too heavy to lift.`,
  color: '190, 215, 235',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 3h20v3H2zM4 8h15v3H4zM8 13h10v2.5H8zM10 17.5h6V20h-6zM12 21.5h3V24h-3z"/></svg>',
  cooldown: TORNADO.cooldown,
  school: 'skies',
  unlock: { school: 'skies', level: 12 },
  cast(p) {
    if (p.inWater) return 'No wind under water';
    const f = spawnFireball(p.x + p.facing * 40, p.y - TORNADO.height / 2, p.facing, 'tornado');
    f.foot = p.y;
    burst(p.x + p.facing * 40, p.y - 10, '#dfeaf2', 20);
  },
};
