// Storm blade (sky school level 17): works just like the sky blade, but it's far longer (blades.js).
import { swingBlade } from '../blades.js';
import { BLADES, SWORD } from '../config.js';

const B = BLADES.storm;
export default {
  id: 'stormBlade',
  name: 'Storm blade',
  description: `Swing a gigantic sword of lightning in a broad arc, like the Sky blade but far longer: it reaches ${Math.round(B.reach / SWORD.reach)} times as far as your own sword and hits ${B.power} times as hard.`,
  color: '175, 150, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M22 1v4L10 17l-3-3L18 1z"/><path d="m5 13 6 6-1.6 1.6-2.2-2.2L4 22l-2-2 3.6-3.2-2.2-2.2z"/><path d="M8 1 3 7h3l-2 5 6-7H7l3-4zM20 12l-5 5h3l-2 5 6-6h-3l3-4z"/></svg>',
  cooldown: B.cooldown,
  school: 'skies',
  unlock: { school: 'skies', level: 17 },
  cast(p) { swingBlade(p, 'storm'); },
};
