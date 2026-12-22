// The paradise bird's own spell (see forms/paradise.js): a wind at its back.
import { PARADISE } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'tailwind',
  name: 'Tailwind',
  description: `Fly much faster for ${PARADISE.tailwindTime} seconds, without tiring your wings.`,
  color: '120, 220, 200',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 8h11a2 2 0 1 0-2-2H9a4 4 0 1 1 4 4H2zm0 3h16a3.500 3.500 0 1 1-3.500 3.500h2A1.500 1.500 0 1 0 18 13H2zm0 3h8a3 3 0 1 1-3 3h2a1 1 0 1 0 1-1H2z"/></svg>',
  cooldown: PARADISE.tailwindCooldown,
  formOnly: true,
  cast(p) {
    p.tailwind = PARADISE.tailwindTime;
    burst(p.x, p.y - p.h / 2, '#a8ffe8', 16);
  },
};
