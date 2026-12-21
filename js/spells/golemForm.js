// Earth golem: the nature school's greatest form, at nature towers adding up to level 7. A hulking
// golem of mossy stone: slow and earthbound, but hard to hurt, and shots bounce off it
// (see forms/golem.js).
import { setForm, bodyInWater, roomForForm } from '../player.js';
import { burst } from '../effects.js';
import { GOLEM } from '../config.js';

export default {
  id: 'golemForm',
  name: 'Earth golem',
  description: `Turn into a hulking golem of mossy stone. It walks slowly and can't jump (it can only heave itself up a one-block ledge), but it takes only about a seventh of the damage, can't be knocked back, and arrows, quills, globs and fire bounce off it. Its stone fist (the sword button) hits ${GOLEM.punchPower} times as hard as a sword, and it has its own spells: Earthquake and Boulder. Water turns it back.`,
  color: '130, 190, 90',
  icon: '<svg viewBox="0 0 24 24"><path d="M9 2h6v4h-6z"/><path d="M6 7h12l2 2v6l-2 1v2h-3v4h-2v-5h-2v5H9v-4H6v-2l-2-1V9z"/><path d="M9 3.5h2v1H9zm4 0h2v1h-2z" fill="#9dff9b"/></svg>',
  cooldown: 0.5,
  form: 'golem',
  school: 'nature',
  unlock: { school: 'nature', level: 7 }, // nature towers adding up to level 7
  cast(p) {
    if (bodyInWater(p)) return "A golem of stone can't rise from water";
    if (!roomForForm(p, 'golem')) return 'No room for a golem here';
    p.golem = null; // the form sets up its body
    setForm(p, 'golem');
    burst(p.x, p.y - p.h / 2, '#a19d8e', 30);
    burst(p.x, p.y - p.h / 2, '#8cc152', 16);
  },
};
