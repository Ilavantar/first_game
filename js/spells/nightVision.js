// Night vision (water school level 6): for a while a human sees in the dark, without a light to give them away: what
// hunts down there hardly notices them (`quiet` in MONSTERS). Any other form ends it (setForm in player.js).
// The time left is p.nightVision (counted down in player.js), shown as a bar over your head.
import { burst } from '../effects.js';
import { NIGHT_VISION } from '../config.js';

export default {
  id: 'nightVision',
  name: 'Night vision',
  description: `See in the dark for ${NIGHT_VISION.time / 60} minutes, with no light to give you away: what hunts in the deep hardly notices you. Only as a human: transforming ends it. Cast it again any time to start the time over.`,
  color: '130, 240, 150',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.6 9 1 12c1.6 3 5.5 7 11 7s9.4-4 11-7c-1.6-3-5.5-7-11-7zm0 2.2c4 0 7 2.6 8.5 4.8-1.5 2.2-4.5 4.8-8.5 4.8S5 14.2 3.5 12C5 9.8 8 7.2 12 7.2z" fill-rule="evenodd"/><path d="M12 7.5c1.3 1.3 2 2.8 2 4.5s-.7 3.2-2 4.5c-1.3-1.3-2-2.8-2-4.5s.7-3.2 2-4.5z"/></svg>',
  cooldown: 1,
  calm: true,
  school: 'water',
  unlock: { school: 'water', level: 6 }, // water towers adding up to level 6
  cast(p) {
    p.nightVision = NIGHT_VISION.time;
    p.light = false; // one or the other
    burst(p.x, p.y - p.h + 6, '#a8ffb8', 18);
  },
};
