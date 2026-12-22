import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'mouse',
  name: 'Mouse form',
  description: 'Turn into a mouse: small enough for tiny tunnels, and too small for giants to notice. Can\'t swim.',
  color: '190, 170, 150',
  icon: '<svg viewBox="0 0 24 24"><path d="M3 17c0-4 3-7 8-7 2 0 3 .5 4 1.2A3.5 3.5 0 1 1 19 15l2 2zm13-7a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" fill-rule="evenodd"/><path d="M3 17c-1 1-2 3 0 4" fill="none" stroke="#f4efe6" stroke-width="1.5"/></svg>',
  cooldown: 0.5,
  form: 'mouse',
  school: 'nature',
  unlock: { school: 'nature', level: 2 }, // nature towers adding up to level 2
  cast(p) {
    if (bodyInWater(p)) return 'Mice can\'t swim';
    setForm(p, 'mouse');
    burst(p.x, p.y - 6, '#d8ccc0', 14);
  },
};
