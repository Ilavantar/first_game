// Thunderbolt (sky school level 8): strikes the nearest enemies at once. Only ones you can see: on the
// screen, with no rock in between. Under water it strikes what's in the water with you; out of it, what's in the air.
import { spawnFireball } from '../projectiles.js';
import { THUNDER } from '../config.js';
import { foesNear } from '../foes.js';
import { skyOver } from '../greatSpells.js';
import { waterAt } from '../level.js';
import { view, onScreen } from '../view.js';
import { burst } from '../effects.js';

export default {
  id: 'thunderbolt',
  name: 'Thunderbolt',
  description: `Lightning strikes the ${THUNDER.targets} nearest enemies in sight, no aiming needed. Hits ${THUNDER.power} times as hard as a magic wave. It carries through water too: cast it down there and it strikes what swims.`,
  color: '255, 225, 90',
  icon: '<svg viewBox="0 0 24 24"><path d="M14 1 4 14h6l-2 9L20 9h-7z"/></svg>',
  cooldown: THUNDER.cooldown,
  school: 'skies',
  unlock: { school: 'skies', level: 8 },
  cast(p) {
    const hit = foesNear(p.x, p.y - p.h / 2, THUNDER.range, true)
      .filter((o) => onScreen(o.x, o.y, 0, 0) && !!waterAt(o.x, o.y) === !!p.headUnder).slice(0, THUNDER.targets);
    if (!hit.length) return 'No enemy in sight to strike';
    for (const o of hit) {
      const f = spawnFireball(o.x, o.y, p.facing, 'bolt');
      f.top = skyOver(o.x, o.y, Math.max(120, o.y - view.y + 20)); // from the top of the screen, or a cave's roof
      f.deep = p.headUnder; // drawn over the water and the dark
      burst(o.x, o.y, '#fff3a0', 14);
    }
  },
};
