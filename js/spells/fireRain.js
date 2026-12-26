// Fire rain (sky school level 21, the most a school can reach): the sky all round you rains fire for a
// few seconds. Where the Meteor storm strikes a stretch of ground ahead, this covers both sides, far out.
// Under a roof the fire starts right below it, so it works in caves too.
import { spawnFireball, launchLater } from '../projectiles.js';
import { FIRE_RAIN } from '../config.js';
import { skyOver } from '../greatSpells.js';
import { burst } from '../effects.js';

export default {
  id: 'fireRain',
  name: 'Fire rain',
  description: `The sky rains fire all round you for ${Math.round(FIRE_RAIN.count * FIRE_RAIN.every)} seconds: ${FIRE_RAIN.count} burning drops, each exploding where it lands and hitting ${FIRE_RAIN.power} times as hard as a fireball.`,
  color: '255, 120, 40',
  icon: '<svg viewBox="0 0 24 24"><path d="M6 9a4 4 0 0 1-.5-8A6 6 0 0 1 16.5 1.8 3.7 3.7 0 0 1 18 9z"/><path d="M6 11c.4 2 2.2 2.8 2.2 5a2.2 2.2 0 0 1-4.4 0C3.8 13.8 5.6 13 6 11zM18 11c.4 2 2.2 2.8 2.2 5a2.2 2.2 0 0 1-4.4 0c0-2.2 1.8-3 2.2-5zM12 14c.5 2.5 2.7 3.5 2.7 6a2.7 2.7 0 0 1-5.4 0c0-2.5 2.2-3.5 2.7-6z"/></svg>',
  cooldown: FIRE_RAIN.cooldown,
  school: 'skies',
  unlock: { school: 'skies', level: 21 }, // three sky towers at level 7
  cast(p) {
    if (p.headUnder) return 'Fire won\'t burn under water';
    const x0 = p.x, y0 = p.y - p.h / 2, dir = p.facing, part = (FIRE_RAIN.reach * 2) / FIRE_RAIN.count;
    // One for each stretch of the land around, in a shuffled order.
    const order = [...Array(FIRE_RAIN.count).keys()].sort(() => Math.random() - 0.5);
    order.forEach((n, i) => launchLater(i * FIRE_RAIN.every, () => {
      const x = x0 - FIRE_RAIN.reach + part * (n + Math.random());
      spawnFireball(x, skyOver(x, y0, FIRE_RAIN.height), dir, 'fireRain', { x: dir * 0.12, y: 0.993 });
    }));
    burst(p.x, p.y - p.h, '#ff9a50', 30);
    burst(p.x, p.y - p.h, '#ffe08a', 14);
  },
};
