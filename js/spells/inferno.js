// The elder dragon's first spell: a roaring cone of huge fire bolts from its jaws, each flying on
// through 2 enemies and hitting 4 times as hard as a fireball. Aimed where the joystick points.
// Not in the spellbook: it's on the spell bar only while you're an elder dragon (see `spells` in forms/elder.js).
import { spawnFireball } from '../projectiles.js';
import { INFERNO } from '../config.js';
import { aimDir } from '../forms/common.js';

export default {
  id: 'inferno',
  name: 'Inferno',
  description: `A roaring cone of ${INFERNO.shots} huge fire bolts from the dragon's jaws, aimed where the joystick points. Each flies on through ${INFERNO.pierce} enemies and hits ${INFERNO.power} times as hard as a fireball.`,
  color: '255, 100, 40',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 12 15 4l1 2zM2 12h14v2zM2 12l14 8-1 2z"/><circle cx="18" cy="5" r="3.4"/><circle cx="19.5" cy="13" r="3.4"/><circle cx="18" cy="21" r="2.8"/></svg>',
  cooldown: 1.1,
  formOnly: true,
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    const base = Math.atan2(a.y, a.x);
    // From the jaws: well in front of and above the body's middle.
    const cx = p.x + p.facing * (p.w / 2 + 20), cy = p.y - p.h / 2 - 16;
    for (let i = 0; i < INFERNO.shots; i++) {
      const ang = base + (i - (INFERNO.shots - 1) / 2) * INFERNO.spread;
      const d = { x: Math.cos(ang), y: Math.sin(ang) };
      spawnFireball(cx + d.x * 10, cy + d.y * 10, p.facing, 'inferno', d);
    }
    if (p.elder) p.elder.mouthT = 0.5;
  },
};
