import { spawnFireball } from '../projectiles.js';

export default {
  id: 'wave',
  name: 'Magic wave',
  description: 'Sends out a tall wave of sky magic. Slower than a fireball, but so big it\'s hard to miss.',
  color: '150, 215, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M8 2c7 3 9 7 9 10s-2 7-9 10c3-3 4-6.5 4-10S11 5 8 2z"/><path d="M3 6c3 2 4 4 4 6s-1 4-4 6c1-2 1.5-4 1.5-6S4 8 3 6z" opacity=".6"/></svg>',
  cooldown: 0.6,
  school: 'skies',
  unlock: { school: 'skies', level: 1 }, // the first sky tower
  cast(p) {
    spawnFireball(p.x + p.facing * (p.w / 2 + 10), p.y - p.h * 0.5, p.facing, 'wave');
  },
};
