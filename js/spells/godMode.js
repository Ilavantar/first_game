// God mode: a Test mode only spell (see mainMenu.js). Fly anywhere for as long as you like,
// and nothing can hurt you. Cast again (the turn-back button) to become a plain human.
import { setForm, roomForForm } from '../player.js';
import { burst } from '../effects.js';
import { PLAYER } from '../config.js';

export default {
  id: 'god',
  name: 'God mode',
  description: 'Test mode only. Fly anywhere with no limit, and nothing can hurt you. Cast again to turn back.',
  color: '255, 214, 90',
  icon: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="4" rx="6" ry="2" fill="none" stroke="#f4efe6" stroke-width="1.8"/><circle cx="12" cy="9.5" r="2.6"/><path d="M9.5 13h5l1 8h-7zM9 13.5C6 13 3 11 1 8c2 4 4 7 8 8zM15 13.5c3-.5 6-2.5 8-5.5-2 4-4 7-8 8z"/></svg>',
  cooldown: 0.5,
  form: 'god',
  testOnly: true,
  cast(p) {
    if (!roomForForm(p, 'god')) return 'No room here';
    setForm(p, 'god');
    p.hp = PLAYER.maxHp;     // fully healed on the way in
    p.vy = Math.min(p.vy, -80); // a little lift off the ground
    burst(p.x, p.y - p.h / 2, '#ffe08a', 24);
  },
};
