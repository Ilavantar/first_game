// The earth golem's first spell: it pounds the ground with both fists, and two shockwaves roll
// away along the ground, one each way, hitting everything they reach (each enemy once) 4 times as
// hard as a fireball. They stop at a wall or the edge of a drop. Not in the spellbook: it's on the
// spell bar only while you're a golem (see `spells` in forms/golem.js).
import { spawnFireball } from '../projectiles.js';
import { QUAKE } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'earthquake',
  name: 'Earthquake',
  description: `The golem pounds the ground, and shockwaves roll away along it both ways (about ${Math.round(QUAKE.range / 32)} blocks), hitting everything on their way ${QUAKE.power} times as hard as a fireball. Needs solid ground underfoot.`,
  color: '190, 150, 90',
  icon: '<svg viewBox="0 0 24 24"><path d="M1 20h22v3H1z"/><path d="M12 19l-2-5 3-3-2-4 4 4-3 3 2 5z"/><path d="M2 17c2-3 3-3 5 0M17 17c2-3 3-3 5 0" fill="none" stroke="#f4efe6" stroke-width="2"/></svg>',
  cooldown: 1.6,
  formOnly: true,
  cast(p) {
    if (!p.onGround) return 'The golem needs solid ground to pound';
    const y = p.y - QUAKE.radius;
    for (const dir of [-1, 1]) spawnFireball(p.x + dir * (p.w / 2 - 4), y, dir, 'quake');
    burst(p.x + 10 * p.facing, p.y - 4, '#c8b48a', 24);
    burst(p.x - 10 * p.facing, p.y - 4, '#8a8577', 16);
    if (p.golem) p.golem.slamT = 0.45;
  },
};
