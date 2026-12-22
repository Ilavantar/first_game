// Thorn swarm (nature school level 15, the highest): thorns that fan out, then seek enemies by
// themselves, sharing them out (see seek in greatSpells.js).
import { spawnFireball, launchLater } from '../projectiles.js';
import { SWARM } from '../config.js';
import { burst } from '../effects.js';

export default {
  id: 'thornSwarm',
  name: 'Thorn swarm',
  description: `Lets loose ${SWARM.count} living thorns that hunt down the enemies around you. Each hits ${SWARM.power} times as hard as a thorn dart.`,
  color: '165, 225, 70',
  icon: '<svg viewBox="0 0 24 24"><path d="M22 4 12 7l2 3zM22 13l-10-2v4zM19 22l-6-8-2 3z"/><path d="M2 12c3-6 6-6 9-5M2 13c4-2 6-1 9 0M3 15c3 0 5 1 8 3" fill="none" stroke="#f4efe6" stroke-width="1.8"/></svg>',
  cooldown: SWARM.cooldown,
  school: 'nature',
  unlock: { school: 'nature', level: 15 },
  cast(p) {
    if (p.headUnder) return 'The thorns can\'t fly under water';
    for (let i = 0; i < SWARM.count; i++) {
      launchLater(i * SWARM.every, () => {
        const a = -Math.PI / 2 + ((i * 5) % SWARM.count / (SWARM.count - 1) - 0.5) * 2.6; // a fan overhead
        spawnFireball(p.x, p.y - p.h * 0.7, p.facing, 'seeker', { x: Math.cos(a), y: Math.sin(a) });
      });
    }
    burst(p.x, p.y - p.h / 2, '#b8f080', 20);
  },
};
