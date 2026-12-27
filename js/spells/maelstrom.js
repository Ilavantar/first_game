// Maelstrom (water school level 15): it spins the water into a maelstrom that drifts off where the joystick
// points, then stays there for a few seconds, dragging sharks in (pullSharks in sharks.js) and
// battering everything inside. Cast as a human, only in water.
import { spawnFireball } from '../projectiles.js';
import { MAELSTROM } from '../config.js';
import { aimDir } from '../forms/common.js';
import { bodyInWater } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'maelstrom',
  name: 'Maelstrom',
  description: `In water only. Spins up a whirlpool where the joystick points. For ${MAELSTROM.life} seconds it drags in sharks and smaller sea creatures, too dizzy to strike, and batters whatever is inside twice a second.`,
  color: '120, 130, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 12c0-2 3-2 3 .5 0 3-6 3.5-6-1C9 7 18 6.5 18 13c0 7-13 7.5-13-1.5C5 3 17 1 21 7" fill="none" stroke="#f4efe6" stroke-width="2.2" stroke-linecap="round"/></svg>',
  cooldown: MAELSTROM.cooldown,
  school: 'water',
  unlock: { school: 'water', level: 15 }, // water towers adding up to level 15
  cast(p) {
    if (!bodyInWater(p)) return 'A maelstrom needs water';
    const a = aimDir(p);
    const cx = p.x, cy = p.y - p.h / 2;
    spawnFireball(cx, cy, p.facing, 'maelstrom', a);
    burst(cx, cy, '#c8e8ff', 20);
  },
};
