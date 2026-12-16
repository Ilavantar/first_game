// The blue phoenix's own spell. Not in the spellbook: it's on the spell bar only while you're a phoenix
// (see `spells` in forms/phoenix.js).
import { spawnFireball } from '../projectiles.js';
import { PHOENIX_FLAME } from '../config.js';
import { aimDir } from '../forms/common.js';

export default {
  id: 'phoenixFlame',
  name: 'Phoenix flame',
  description: `A long-range bolt of blue fire, shot where the joystick points, that flies on through ${PHOENIX_FLAME.pierce} enemy.`,
  color: '70, 150, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M22 12c-3-4-7-6-11-5 2 1 2 2 1 3-3-2-7-2-10 0 3 0 5 1 6 2-1 1-3 2-6 2 3 2 7 2 10 0 1 1 1 2-1 3 4 1 8-1 11-5z"/></svg>',
  cooldown: 0.45,
  formOnly: true,
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    const cx = p.x, cy = p.y - p.h / 2;
    spawnFireball(cx + a.x * (p.w / 2 + 8), cy + a.y * (p.h / 2 + 8), p.facing, 'phoenix', a);
  },
};
