// The sky dragon's second spell: a dense fan of fire bolts from its jaws, like a drake's fire
// breath but far thicker. Aimed where the joystick points. Not in the spellbook: it's on the
// spell bar only while you're a dragon (see `spells` in forms/dragon.js).
import { spawnFireball } from '../projectiles.js';
import { DRAGON_FIRE } from '../config.js';
import { aimDir } from '../forms/common.js';

export default {
  id: 'dragonFire',
  name: 'Dragon fire',
  description: `A dense fan of ${DRAGON_FIRE.shots} fire bolts from the dragon's jaws, aimed where the joystick points.`,
  color: '255, 160, 60',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 12 17 5l1 2zM2 12h16v2zM2 12l16 7-1 2z"/><circle cx="19" cy="5.5" r="2.6"/><circle cx="20" cy="13" r="2.6"/><circle cx="19" cy="20.5" r="2.6"/></svg>',
  cooldown: 0.9,
  formOnly: true,
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    const base = Math.atan2(a.y, a.x);
    const cx = p.x + p.facing * 14, cy = p.y - p.h / 2;
    for (let i = 0; i < DRAGON_FIRE.shots; i++) {
      const ang = base + (i - (DRAGON_FIRE.shots - 1) / 2) * DRAGON_FIRE.spread;
      const d = { x: Math.cos(ang), y: Math.sin(ang) };
      spawnFireball(cx + d.x * 16, cy + d.y * 16, p.facing, 'dragonFire', d);
    }
  },
};
