// Elder dragon: the sky school's other greatest spell, at the most a school can reach (three
// level-5 towers), beside the sky dragon. Where the sky dragon is a slender serpent, this one is
// huge, heavy and winged, and hits far harder (see forms/elder.js).
import { setForm, bodyInWater, roomForForm } from '../player.js';
import { burst } from '../effects.js';
import { ELDER } from '../config.js';

export default {
  id: 'elderDragon',
  name: 'Elder dragon',
  description: `Turn into a huge, mighty winged dragon. It flies as long as you like, can't be knocked back and takes only an eighth of the damage. Its claws (the sword button) strike ${ELDER.clawPower} times as hard as a sword, and it has its own spells: Inferno and Dragon roar. Needs room: it's almost 3 blocks wide.`,
  color: '225, 80, 50',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 6c1-2 3-3 5-3l-2 2 3 1-3 1c1 1 1 3 0 4 3-3 6-4 8-3-2 1-3 3-3 5-1-1-3-1-4 0l1 4-3-2-2 5-2-5-3 2 1-4c-1-1-3-1-4 0 0-2-1-4-3-5 2-1 5 0 8 3-1-1-1-3 0-4L5 6l3-1-2-2c2 0 4 1 5 3z"/></svg>',
  cooldown: 0.5,
  form: 'elder',
  school: 'skies',
  unlock: { school: 'skies', level: 15 }, // three sky towers at level 5
  cast(p) {
    if (bodyInWater(p)) return "An elder dragon can't rise from water";
    if (!roomForForm(p, 'elder')) return 'No room for so huge a dragon here';
    p.elder = null; // the form sets up its body
    setForm(p, 'elder');
    p.vy = Math.min(p.vy, 0);
    burst(p.x, p.y - p.h / 2, '#ff7a3a', 44);
    burst(p.x, p.y - p.h / 2, '#ffe08a', 20);
  },
};
