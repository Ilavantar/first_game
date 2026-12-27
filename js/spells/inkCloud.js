// The squid's second spell: a cloud of ink that stuns what it touches for a moment, time to strike or to get
// away. It does no damage. See ink.js. Not in the spellbook: it's on the spell bar only while you're a squid
// (see `spells` in forms/squid.js).
import { INK } from '../config.js';
import { spillInk } from '../ink.js';
import { burst } from '../effects.js';

export default {
  id: 'inkCloud',
  name: 'Ink cloud',
  description: `A burst of ink all round you stuns every sea creature it touches for ${INK.stun} seconds (the greatest ones for ${INK.stunHuge}). It does no damage.`,
  color: '150, 90, 210',
  icon: '<svg viewBox="0 0 24 24"><path d="M7 19a5 5 0 0 1-3-9 5 5 0 0 1 7-5 5.5 5.5 0 0 1 9 4 5 5 0 0 1-2 9 4 4 0 0 1-5 2 4 4 0 0 1-6-1z"/><circle cx="3" cy="21" r="1.5"/><circle cx="21.5" cy="4" r="1.5"/></svg>',
  cooldown: INK.cooldown,
  formOnly: true,
  cast(p) {
    spillInk(p.x, p.y - p.h / 2);
    burst(p.x, p.y - p.h / 2, '#8a5ac8', 22);
    if (p.squid) p.squid.castT = 0.7;
  },
};
