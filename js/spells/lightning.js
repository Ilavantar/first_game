// The sky dragon's own spell. Not in the spellbook: it's on the spell bar only while you're a
// dragon (see `spells` in forms/dragon.js).
import { spawnFireball } from '../projectiles.js';
import { LIGHTNING } from '../config.js';
import { aimDir } from '../forms/common.js';

export default {
  id: 'lightning',
  name: 'Lightning breath',
  description: `A bolt of lightning from the dragon's jaws, shot where the joystick points, that flies on through ${LIGHTNING.pierce} enemies.`,
  color: '150, 200, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M14 1 4 14h6l-2 9 11-14h-6z"/></svg>',
  cooldown: 0.4,
  formOnly: true,
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    const cx = p.x + p.facing * 14, cy = p.y - p.h / 2;
    spawnFireball(cx + a.x * 16, cy + a.y * 16, p.facing, 'lightning', a);
  },
};
