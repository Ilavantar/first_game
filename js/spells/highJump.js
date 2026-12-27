import { HIGH_JUMP } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'highJump',
  name: 'High jump',
  description: 'Leap up to 10 blocks from solid ground. Hold the button for the full height, let go to stop rising. Falls still hurt.',
  color: '255, 200, 90',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 2 5 9h4v5h6V9h4z"/><path d="M8 16h8v2H8zm1 3h6v2H9z"/></svg>',
  cooldown: 1,
  calm: true,
  unlock: { shrine: 5 }, // learned at the town shrine
  cast(p) {
    if (p.levitate > 0) return 'Not while levitating';
    if (p.inWater || !p.onGround) return 'Needs solid ground to leap from';
    p.vy = -HIGH_JUMP.speed;
    p.onGround = false;
    p.canCutJump = false; // letting go of jump doesn't cut this leap short...
    p.leapCut = true;     // ...but letting go of the spell button does (see forms/human.js)
    burst(p.x, p.y, '#ffe0a0', 18);
  },
};
