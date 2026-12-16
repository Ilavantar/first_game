// Sky dragon: the sky school's greatest spell, at the most a school can reach (three level-5 towers).
import { setForm, bodyInWater, roomForForm } from '../player.js';
import { burst } from '../effects.js';

export default {
  id: 'dragon',
  name: 'Sky dragon',
  description: 'Turn into a huge, tough serpent dragon that rides the wind: it flies as long as you like, hovers when you let go, and takes under a third of the damage. The sword button bites, and it has its own spells: Lightning breath and Dragon fire.',
  color: '90, 175, 235',
  icon: '<svg viewBox="0 0 24 24"><path d="M21 6c-1-2-3-3-5-2l-2-2 0 3c-2 1-2 3-1 5-2 2-6 0-8 2-2 2-1 5 1 6 2 1 4 0 4-2 0-1-1-2-2-1 1-2 4-1 6-3 1 2 4 2 5 0l1 1v-3c1 0 2-1 2-2l-2-1z"/><path d="M3 20c2 1 4 1 6-1-2 0-4 0-6 1z"/></svg>',
  cooldown: 0.5,
  form: 'dragon',
  school: 'skies',
  unlock: { school: 'skies', level: 15 }, // three sky towers at level 5
  cast(p) {
    if (bodyInWater(p)) return "A sky dragon can't rise from water";
    if (!roomForForm(p, 'dragon')) return 'No room for a dragon here';
    p.dragon = null; // the form sets up its body
    setForm(p, 'dragon');
    p.vy = Math.min(p.vy, 0);
    burst(p.x, p.y - p.h / 2, '#9fd8ff', 34);
    burst(p.x, p.y - p.h / 2, '#ffe08a', 14);
  },
};
