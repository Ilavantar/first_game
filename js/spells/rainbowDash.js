// The paradise bird's own spell (see forms/paradise.js, which flies the dash): a long rush that hits nothing.
import { PARADISE } from '../config.js';
import { aimDir, controlLocked } from '../forms/common.js';
import { burst } from '../effects.js';

export default {
  id: 'rainbowDash',
  name: 'Rainbow dash',
  description: 'A long rush where the joystick points, trailing a rainbow. It hurts nothing.',
  color: '255, 130, 170',
  icon: '<svg viewBox="0 0 24 24"><path d="M13 5l9 7-9 7v-4.500H9v-5h4z"/><path d="M2 8h9v1.800H2zm2 3.100h4v1.800H4zM2 14.200h9V16H2z" opacity=".65"/></svg>',
  cooldown: PARADISE.dashCooldown,
  formOnly: true,
  cast(p) {
    if (controlLocked(p)) return 'Too shaken to dash';
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred)
    p.dashDx = a.x; p.dashDy = a.y;
    p.dash = PARADISE.dashTime;
    p.onGround = false;
    burst(p.x, p.y - p.h / 2, '#ff9ac0', 6);
    burst(p.x, p.y - p.h / 2, '#8fd0ff', 6);
  },
};
