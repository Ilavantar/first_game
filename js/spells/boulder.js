// The earth golem's second spell: it tears up a boulder and hurls it where the joystick points.
// The boulder flies in an arc (it's heavy, so it drops as it goes), crashes on through 2 enemies
// and hits 6 times as hard as a fireball. Not in the spellbook: it's on the spell bar only while
// you're a golem (see `spells` in forms/golem.js).
import { spawnFireball } from '../projectiles.js';
import { BOULDER } from '../config.js';
import { aimDir } from '../forms/common.js';

export default {
  id: 'boulder',
  name: 'Boulder',
  description: `The golem hurls a boulder where the joystick points. It flies in an arc, crashes on through ${BOULDER.pierce} enemies and hits ${BOULDER.power} times as hard as a fireball.`,
  color: '160, 150, 130',
  icon: '<svg viewBox="0 0 24 24"><path d="M5 9l4-5h7l4 4 1 6-3 5-6 2-6-2-3-5z"/><path d="M9 9l3 2 4-2M12 11v5" fill="none" stroke="#f4efe6" stroke-width="1.3"/></svg>',
  cooldown: 0.9,
  formOnly: true,
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    // Thrown from up over its head, a little in front.
    const cx = p.x + p.facing * 8, cy = p.y - p.h - 8;
    spawnFireball(cx + a.x * 12, cy + a.y * 12, p.facing, 'boulder', a);
    if (p.golem) p.golem.throwT = 0.4;
  },
};
