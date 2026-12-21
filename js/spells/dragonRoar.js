// The elder dragon's second spell: a roar that blasts a ring of fiery force out all round it,
// hitting everything it reaches (each enemy once) 4 times as hard as a fireball, and burning away
// the spitters' globs and drakes' fire in flight. Not in the spellbook: it's on the spell bar only
// while you're an elder dragon (see `spells` in forms/elder.js).
import { spawnFireball } from '../projectiles.js';
import { ROAR } from '../config.js';
import { enemyShots } from '../enemies.js';
import { drakeFire } from '../drakes.js';
import { burst } from '../effects.js';

export default {
  id: 'dragonRoar',
  name: 'Dragon roar',
  description: `A roar that blasts a ring of fiery force out all round the dragon (about ${Math.round(ROAR.range / 32)} blocks), hitting everything it reaches ${ROAR.power} times as hard as a fireball and burning enemy shots out of the air.`,
  color: '255, 170, 70',
  icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 4a8 8 0 0 1 0 16 8 8 0 0 1 0-16zm0 2a6 6 0 0 0 0 12 6 6 0 0 0 0-12z" fill-rule="evenodd"/><path d="M12 0v3M12 21v3M0 12h3M21 12h3M3.5 3.5l2 2M18.5 18.5l2 2M3.5 20.5l2-2M18.5 5.5l2-2" stroke="#f4efe6" stroke-width="1.6"/></svg>',
  cooldown: 3,
  formOnly: true,
  cast(p) {
    const cx = p.x, cy = p.y - p.h / 2;
    for (let i = 0; i < ROAR.shots; i++) {
      const ang = (i / ROAR.shots) * Math.PI * 2;
      const d = { x: Math.cos(ang), y: Math.sin(ang) };
      spawnFireball(cx + d.x * 10, cy + d.y * 10, p.facing, 'roar', d);
    }
    const reach = ROAR.range + 20;
    for (const b of [...enemyShots, ...drakeFire]) {
      if (!b.dead && (b.x - cx) ** 2 + (b.y - cy) ** 2 < reach * reach) { b.dead = true; burst(b.x, b.y, '#ffd070', 6); }
    }
    burst(cx, cy, '#ffb060', 30);
    if (p.elder) p.elder.mouthT = 0.6;
  },
};
