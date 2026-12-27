import { PLAYER, MEND } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'mend',
  name: 'Mend',
  description: `Heals ${MEND.heal} health.`,
  color: '255, 120, 150',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 21 3.5 12.6A5 5 0 0 1 12 6a5 5 0 0 1 8.5 6.6z"/></svg>',
  cooldown: 8,
  calm: true,
  unlock: { shrine: 4 }, // learned at the town shrine
  cast(p) {
    if (p.hp >= PLAYER.maxHp) return 'Already at full health';
    p.hp = Math.min(PLAYER.maxHp, p.hp + MEND.heal);
    burst(p.x, p.y - p.h / 2, '#ffb0c4', 18);
  },
};
