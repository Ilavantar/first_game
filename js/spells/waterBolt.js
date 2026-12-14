import { spawnFireball } from '../projectiles.js';

export default {
  id: 'waterBolt',
  name: 'Water bolt',
  description: 'A heavy ball of water. Unlike fire, it flies under water too.',
  color: '80, 170, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13zm-3 12c0 2 1 4 3 4v-2c-1 0-1.5-1-1.5-2z" fill-rule="evenodd"/></svg>',
  cooldown: 0.55,
  school: 'water',
  unlock: { school: 'water', level: 1 }, // a water tower at level 1
  cast(p) {
    spawnFireball(p.x + p.facing * (p.w / 2 + 8), p.y - p.h * 0.55, p.facing, 'water');
  },
};
