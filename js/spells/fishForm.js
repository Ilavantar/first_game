import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'fish',
  name: 'Fish form',
  description: 'In water only. Swim fast in any direction and never run out of breath.',
  color: '60, 200, 190',
  icon: '<svg viewBox="0 0 24 24"><path d="M2 12c3-5 9-6 14-3l5-4v14l-5-4c-5 3-11 2-14-3zm5-1.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" fill-rule="evenodd"/></svg>',
  cooldown: 0.5,
  form: 'fish',
  school: 'water',
  unlock: { school: 'water', level: 2 }, // water towers adding up to level 2
  cast(p) {
    if (!bodyInWater(p)) return 'Fish form needs water';
    setForm(p, 'fish');
    burst(p.x, p.y - p.h / 2, '#9fe8ff', 16);
  },
};
