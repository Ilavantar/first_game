// Meteor storm (temple level 10, the highest): meteors rain on the ground ahead, one after another.
// Under a roof they start right below it, so it works in caves too.
import { spawnFireball, launchLater } from '../projectiles.js';
import { METEOR } from '../config.js';
import { skyOver } from '../greatSpells.js';
import { burst } from '../effects.js';

export default {
  id: 'meteorStorm',
  name: 'Meteor storm',
  description: `${METEOR.count} burning meteors rain down on the ground ahead, each exploding where it lands. Hits ${METEOR.power} times as hard as a fireball.`,
  color: '255, 70, 60',
  icon: '<svg viewBox="0 0 24 24"><circle cx="6" cy="17" r="4"/><circle cx="17" cy="19" r="3.2"/><circle cx="14" cy="9" r="2.6"/><path d="M8 13 12 1 4 13zM18.5 16 22 6l-6 10zM15 6.5 17 0l-4 6.5z"/></svg>',
  cooldown: METEOR.cooldown,
  unlock: { shrine: 10 },
  cast(p) {
    if (p.headUnder) return 'Fire won\'t burn under water';
    const dir = p.facing, x0 = p.x, y0 = p.y - p.h / 2, part = (METEOR.to - METEOR.from) / METEOR.count;
    // One for each stretch of the ground ahead, in a shuffled order.
    const order = [...Array(METEOR.count).keys()].sort(() => Math.random() - 0.5);
    order.forEach((n, i) => launchLater(i * METEOR.every, () => {
      const x = x0 + dir * (METEOR.from + part * (n + Math.random()));
      spawnFireball(x, skyOver(x, y0, METEOR.height), dir, 'meteor', { x: dir * 0.2, y: 0.98 });
    }));
    burst(p.x, p.y - p.h, '#ff9a50', 24);
  },
};
