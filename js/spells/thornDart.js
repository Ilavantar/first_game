import { spawnFireball } from '../projectiles.js';
import { THORN } from '../config.js';

export default {
  id: 'thorn',
  name: 'Thorn dart',
  description: `A fast thorn that flies on through ${THORN.pierce} enemies.`,
  color: '120, 200, 90',
  icon: '<svg viewBox="0 0 24 24"><path d="M22 12 9 7.5V10H2v4h7v2.5z"/><path d="M6 6c-1 1-2 3-1 4h2C7 8 7 7 6 6zm0 12c-1-1-2-3-1-4h2c0 2 0 3-1 4z"/></svg>',
  cooldown: 0.5,
  school: 'nature',
  unlock: { school: 'nature', level: 1 }, // a nature tower at level 1
  cast(p) {
    spawnFireball(p.x + p.facing * (p.w / 2 + 6), p.y - p.h * 0.55, p.facing, 'thorn');
  },
};
