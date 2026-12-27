// Taming charm (nature school level 5): a charm that turns the creature it hits into your companion for a while.
// The higher the nature school's level, the mightier the creatures it works on. What happens then is in taming.js.
import { spawnFireball } from '../projectiles.js';
import { TAME } from '../config.js';
import { aimDir } from '../forms/common.js';
import { schoolLevel } from '../buildings.js';

const kinds = Object.values(TAME.kinds).sort((a, b) => a.level - b.level);

function note() {
  const level = schoolLevel('nature');
  const can = kinds.filter((k) => k.level <= level), next = kinds.find((k) => k.level > level);
  return `At nature level ${level} it tames ${can.length} of ${kinds.length} kinds${can.length ? `, up to: ${can.slice(-3).map((k) => k.name).join(', ')}` : ''}.${next ? ` Next: ${next.name} at level ${next.level}.` : ''}`;
}

export default {
  id: 'tame',
  name: 'Taming charm',
  description: `Throw a charm where you aim: it tames the creature it hits. For ${TAME.time} seconds it follows you and fights for you. One at a time. The higher your nature towers, the stronger the creatures you can tame.`,
  color: '170, 235, 120',
  icon: '<svg viewBox="0 0 24 24"><path d="M12 21C5 16 2 12.5 2 8.5A5 5 0 0 1 12 6a5 5 0 0 1 10 2.5c0 4-3 7.5-10 12.5zm0-4.5c2.3 0 3.5-.8 3.5-2.2 0-1.3-1.7-2.8-3.5-2.8s-3.5 1.5-3.5 2.8c0 1.4 1.2 2.2 3.5 2.2zM8 11.5a1.2 1.5 0 1 0 0-3 1.2 1.5 0 0 0 0 3zm8 0a1.2 1.5 0 1 0 0-3 1.2 1.5 0 0 0 0 3zm-4-1.3a1.2 1.5 0 1 0 0-3 1.2 1.5 0 0 0 0 3z" fill-rule="evenodd"/></svg>',
  cooldown: TAME.cooldown,
  calm: true,
  school: 'nature',
  unlock: { school: 'nature', level: 5 },
  note, // shown in the spellbook once learned
  cast(p) {
    const a = aimDir(p); // where the joystick points (straight ahead if it's centred): many creatures fly
    spawnFireball(p.x + a.x * 14, p.y - p.h * 0.55 + a.y * 14, p.facing, 'tame', a);
  },
};
