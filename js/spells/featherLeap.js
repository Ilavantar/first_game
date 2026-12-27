// Feather leap (nature school level 4): High jump's leap, and you come down like a leaf: however far you fall
// before you next touch the ground, landing doesn't hurt (p.softFall, see player.js).
import { FEATHER_LEAP } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'featherLeap',
  name: 'Feather leap',
  description: 'Leap up to 10 blocks from solid ground, like High jump, and land unhurt however far you fall. Hold the button for the full height, let go to stop rising.',
  color: '150, 220, 130',
  icon: '<svg viewBox="0 0 24 24"><path d="M20 2C11 3 6 8 6 15l-3 6 1.6 1 2.6-5C15 17 20 11 20 2zM8.5 14.5c1.5-3.5 4-6 8-8-2.5 3.5-4.5 6-8 8z" fill-rule="evenodd"/><path d="M15 22v-4h-2.5l4-4.5 4 4.5H18v4z"/></svg>',
  cooldown: 1,
  calm: true,
  school: 'nature',
  unlock: { school: 'nature', level: 4 },
  cast(p) {
    if (p.levitate > 0) return 'Not while levitating';
    if (p.inWater || !p.onGround) return 'Needs solid ground to leap from';
    p.vy = -FEATHER_LEAP.speed;
    p.onGround = false;
    p.canCutJump = false; // as in highJump.js: letting go of the spell button cuts the leap short
    p.leapCut = true;
    p.softFall = true;
    burst(p.x, p.y, '#a8e88a', 18);
  },
};
