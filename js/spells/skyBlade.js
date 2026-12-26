// Sky blade (sky school level 3): one broad swing of a long sword of light (blades.js). The storm blade
// is the same spell, grown up.
import { swingBlade } from '../blades.js';
import { BLADES, SWORD } from '../config.js';

const B = BLADES.sky;
export default {
  id: 'skyBlade',
  name: 'Sky blade',
  description: `Swing a magic sword of sky light in a broad arc, from behind you to the ground ahead. It reaches ${(B.reach / SWORD.reach).toFixed(1)} times as far as your own sword, hits ${B.power} times as hard and cuts shots out of the air.`,
  color: '120, 205, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M21 2v4L10 17l-3-3L18 2z"/><path d="m5 13 6 6-1.6 1.6-2.2-2.2L4 22l-2-2 3.6-3.2-2.2-2.2z"/></svg>',
  cooldown: B.cooldown,
  school: 'skies',
  unlock: { school: 'skies', level: 3 },
  cast(p) { swingBlade(p, 'sky'); },
};
