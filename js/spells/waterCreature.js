// Water creature (water school level 7): PLACEHOLDER for the school's own magical creature.
// The spell and the form work, but its name, look and own spells are still to be designed
// (see forms/waterCreature.js).
import { setForm, bodyInWater, roomForForm } from '../player.js';
import { burst } from '../effects.js';
import { WATER_CREATURE } from '../config.js';

export default {
  id: 'waterCreature',
  name: 'Water creature',
  description: `In water only. A magical creature of the deep, its true shape still to come. Faster than sharks circle, tough, never out of breath, and its bite (the sword button) hits ${WATER_CREATURE.bitePower} times as hard as a sword.`,
  color: '90, 140, 255',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 1l2.5 4H13v7h3.5V7H15l2.5-4L20 7h-1.5v7.5H13V23h-2v-8.5H5.5V7H4l2.5-4L9 7H7.5v5H11V5H9.5z"/></svg>', // a trident, until the creature is designed
  cooldown: 0.5,
  form: 'waterCreature',
  school: 'water',
  unlock: { school: 'water', level: 7 }, // water towers adding up to level 7
  cast(p) {
    if (!bodyInWater(p)) return 'The water creature needs water';
    if (!roomForForm(p, 'waterCreature')) return 'Not enough room here';
    setForm(p, 'waterCreature');
    burst(p.x, p.y - p.h / 2, '#8ab4ff', 24);
  },
};
