import { spawnFireball } from '../projectiles.js';

export default {
  id: 'fireball',
  name: 'Fireball',
  description: 'Throws a ball of fire straight ahead.',
  color: '255, 120, 50',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z"/></svg>',
  cooldown: 0.4,
  unlock: { shrine: 2 }, // learned at the town shrine
  cast(p) {
    spawnFireball(p.x + p.facing * (p.w / 2 + 6), p.y - p.h * 0.55, p.facing);
  },
};
