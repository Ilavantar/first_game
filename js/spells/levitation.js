// Levitation (sky school level 5): float through the air as a human, so the sword and every other
// spell stay at hand (the bird forms fly faster, but can't use either). It lasts longer the higher the
// sky school's level (all the sky towers added up). Casting it again lets go early. In the air it works
// only once: touch the ground (or water) before the next one, or you could stay up for ever.
// The time left is p.levitate (counted down in player.js), shown as a bar over your head; the
// floating itself is in forms/human.js.
import { burst } from '../effects.js';
import { LEVITATION } from '../config.js';
import { schoolLevel } from '../buildings.js';

const seconds = () => schoolLevel('skies') * LEVITATION.timePerLevel;

export default {
  id: 'levitation',
  name: 'Levitation',
  description: `Float in any direction, sword and spells at hand: ${LEVITATION.timePerLevel} seconds for each sky tower level. Cast it again to let go. Touch the ground before the next one. Falls still hurt.`,
  color: '205, 185, 255',
  icon: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4" r="2.6"/><path d="M8.5 8h7l1 6h-2.2l-.8 4h-3l-.8-4H7.5z"/><path d="M12 19c5 0 8 .8 8 2s-3 2-8 2-8-.8-8-2 3-2 8-2zm0 1.2c-3 0-5 .3-5 .8s2 .8 5 .8 5-.3 5-.8-2-.8-5-.8z" fill-rule="evenodd"/><path d="M3 15V9H1l3-4 3 4H5v6zm16 0V9h-2l3-4 3 4h-2v6z" opacity=".6"/></svg>',
  cooldown: 0.5,
  calm: true,
  school: 'skies',
  unlock: { school: 'skies', level: 5 }, // sky towers adding up to level 5
  note: () => `Lasts ${seconds()} seconds now (skies level ${schoolLevel('skies')})`, // shown in the spellbook once learned
  cast(p) {
    if (p.levitate > 0) { p.levitate = 0; burst(p.x, p.y, '#d8c8ff', 8); return; } // let go
    if (p.inWater) return 'Can\'t levitate in water';
    if (p.levitated && !p.onGround) return 'Touch the ground first';
    p.levitate = p.levitateMax = seconds();
    p.levitated = true;
    p.leapCut = p.canCutJump = false; // it takes over from any jump
    if (p.onGround) p.vy = -LEVITATION.liftOff;
    p.onGround = false;
    burst(p.x, p.y, '#d8c8ff', 18);
  },
};
