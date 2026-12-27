// Light (water school level 4): a globe of light goes with you and shows the way in the dark, in any form, for as long
// as you like. But whatever lives in the dark sees it from far away (MONSTERS and SHARK in config.js): cast it again
// to put it out. Your state is p.light; how it lights up the dark is in sight.js.
import { burst } from '../effects.js';

export default {
  id: 'light',
  name: 'Light',
  description: 'A globe of light goes with you and lights up the dark all around, for as long as you like, even while transformed. But every creature in the water sees it from far away. Cast it again to put it out.',
  color: '255, 226, 140',
  icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 1.5v3.6M12 18.9v3.6M1.5 12h3.6M18.9 12h3.6M4.6 4.6l2.5 2.5M16.9 16.9l2.5 2.5M4.6 19.4l2.5-2.5M16.9 7.1l2.5-2.5" stroke="#f4efe6" stroke-width="2" stroke-linecap="round"/></svg>',
  cooldown: 0.5,
  calm: true,
  school: 'water',
  unlock: { school: 'water', level: 4 }, // water towers adding up to level 4
  cast(p) {
    p.light = !p.light;
    if (p.light) p.nightVision = 0; // it would dazzle you
    burst(p.x, p.y - p.h - 10, p.light ? '#fff0b8' : '#8a8468', p.light ? 20 : 8);
  },
};
