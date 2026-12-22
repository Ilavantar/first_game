// Bramble wall (nature school level 10): thorns shoot up along the ground ahead and stand for a while,
// a wall to hold back what's after you. It follows steps in the ground, and stops at a wall or a drop.
import { spawnFireball, launchLater } from '../projectiles.js';
import { BRAMBLE } from '../config.js';
import { groundNear } from '../greatSpells.js';
import { burst } from '../effects.js';

export default {
  id: 'brambleWall',
  name: 'Bramble wall',
  description: `A thicket of giant thorns bursts out of the ground ahead for ${BRAMBLE.life} seconds. It tears at whatever touches it and stops enemy shots.`,
  color: '95, 175, 75',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 22C3 14 5 9 9 2c0 8 0 13-1 20zM10 22c1-7 3-11 7-15-1 6-2 10-2 15zM17 22c1-4 2-6 5-9 0 4 0 6-1 9z"/><path d="M5 13 1 11l5-1zM9 11l5-2-5-1z"/></svg>',
  cooldown: BRAMBLE.cooldown,
  school: 'nature',
  unlock: { school: 'nature', level: 10 },
  cast(p) {
    if (!p.onGround) return 'Needs solid ground underfoot';
    const dir = p.facing, spots = [];
    for (let i = 0, foot = p.y; i < BRAMBLE.clumps; i++) {
      const x = p.x + dir * (BRAMBLE.from + i * BRAMBLE.spacing);
      foot = groundNear(x, foot);
      if (foot == null) break;
      spots.push([x, foot]);
    }
    if (!spots.length) return 'No ground for thorns there';
    spots.forEach(([x, foot], i) => launchLater(i * BRAMBLE.every, () => {
      const f = spawnFireball(x, foot, dir, 'bramble');
      f.foot = foot;
      burst(x, foot - 6, '#8a6a42', 6);
    }));
  },
};
