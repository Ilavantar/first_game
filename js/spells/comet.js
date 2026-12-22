// Comet (temple level 7): the Fireball's big sister. It flies straight ahead and explodes on the first
// thing it hits (see explode in greatSpells.js).
import { spawnFireball } from '../projectiles.js';
import { COMET } from '../config.js';

export default {
  id: 'comet',
  name: 'Comet',
  description: `A huge ball of fire that explodes on whatever it hits, burning everything around it. Hits ${COMET.power} times as hard as a fireball.`,
  color: '255, 95, 40',
  icon: '<svg viewBox="0 0 24 24"><circle cx="16" cy="15" r="6"/><path d="M11 11 2 2l12 6zM9 14 1 9l8 9zM16 8 11 1l9 8z"/></svg>',
  cooldown: COMET.cooldown,
  unlock: { shrine: 7 },
  cast(p) {
    if (p.headUnder) return 'Fire won\'t burn under water';
    spawnFireball(p.x + p.facing * (p.w / 2 + 10), p.y - p.h * 0.55, p.facing, 'comet');
  },
};
