// Bird of paradise: a sky creature that can't attack, with spells for getting around and for keeping safe
// (see forms/paradise.js).
import { setForm, bodyInWater } from '../player.js';
import { burst } from '../effects.js';
import { BIRD } from '../config.js';

export default {
  id: 'paradise',
  name: 'Paradise bird',
  description: 'Turn into a bird of paradise: a swift flyer with the longest-lasting wings of all the birds. It can\'t attack. Its own spells get it past danger: Rainbow dash, Tailwind and Sun veil.',
  color: '255, 190, 70',
  icon: '<svg viewBox="0 0 24 24"><path d="M22 6l-3-1.200a3 3 0 0 0-5.500 1.200c-3 .5-5 2-6 4.500C5 11 3 13 2 16c2-2 3.500-2.800 5-3-2 2-3 4.500-3 7.500 1.500-3 3-4.800 5-6 -.8 2-.8 4-.2 6.500.8-3 2-5.200 4-6.800 3.500-.7 6-3 6.200-6.700z"/></svg>',
  cooldown: 0.5,
  form: 'paradise',
  school: 'skies',
  unlock: { school: 'skies', level: 10 }, // sky towers adding up to level 10
  cast(p) {
    if (bodyInWater(p)) return "A paradise bird can't rise from water";
    if (p.stamina < BIRD.minStamina) return 'Wings too tired: land to rest';
    setForm(p, 'paradise');
    p.vy = Math.min(p.vy, -140); // rises into the air
    burst(p.x, p.y - p.h / 2, '#ffd34a', 20);
    burst(p.x, p.y - p.h / 2, '#3fe0a0', 10);
  },
};
