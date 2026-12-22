// The kraken's first spell: a needle of water under enormous pressure, shot where the joystick points.
// It flies on out of the water too. Not in the spellbook: it's on the spell bar only while you're a
// kraken (see `spells` in forms/kraken.js).
import { spawnFireball } from '../projectiles.js';
import { WATER_LANCE } from '../config.js';
import { aimDir } from '../forms/common.js';

export default {
  id: 'waterLance',
  name: 'Water lance',
  description: `A fast, piercing jet of water, shot where the joystick points. It flies on through ${WATER_LANCE.pierce} enemies and hits ${WATER_LANCE.power} times as hard as a fireball.`,
  color: '90, 200, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M23 1 13 15l-4-4z"/><path d="M8 12l4 4-3 1-2-2z" opacity=".8"/><circle cx="5" cy="19" r="2.2"/><circle cx="9.5" cy="21" r="1.2"/><circle cx="2.8" cy="14.5" r="1.2"/></svg>',
  cooldown: 0.5,
  formOnly: true,
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    const cx = p.x, cy = p.y - p.h / 2;
    spawnFireball(cx + a.x * (p.w / 2 + 4), cy + a.y * (p.h / 2 + 4), p.facing, 'lance', a);
    if (p.kraken) p.kraken.castT = 0.35;
  },
};
