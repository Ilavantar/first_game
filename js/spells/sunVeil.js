// The paradise bird's own spell (see forms/paradise.js): for a few seconds nothing can hurt it, not even a
// giant's club (isImmune in player.js), and shots glance off. It drops if the bird turns back into a human.
import { PARADISE } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'sunVeil',
  name: 'Sun veil',
  description: `Wrapped in sunlight, nothing can hurt you for ${PARADISE.veilTime} seconds.`,
  color: '255, 215, 90',
  icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.500"/><path d="M11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM3.500 4.900l1.400-1.400 2.800 2.800-1.400 1.400zm12.800 12.800 1.400-1.400 2.800 2.800-1.400 1.400zM4.900 20.500l-1.400-1.400 2.800-2.800 1.400 1.400zM17.700 7.700l-1.400-1.400 2.800-2.800 1.400 1.400z"/></svg>',
  cooldown: PARADISE.veilCooldown,
  formOnly: true,
  cast(p) {
    p.veil = PARADISE.veilTime;
    p.hurtT = 0; // it steadies you at once, even just after a hit
    burst(p.x, p.y - p.h / 2, '#ffe28a', 22);
  },
};
