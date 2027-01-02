// The poison on a form's skin (`poison` in its form file: the frog). It works like a spell that never leaves the
// player's body: main.js's hits do the rest, so whatever touches you is hurt, again and again.
import { formOf } from './player.js';
import { spawnFireball, fireballs } from './projectiles.js';

let skin = null; // the projectile that is the skin

// p: the player, or null while there isn't one (dead).
export function updatePoison(p) {
  const K = p && formOf(p).poison;
  if (!K) { if (skin) { skin.dead = true; skin = null; } return; }
  if (!skin || skin.dead || !fireballs.includes(skin)) {
    skin = spawnFireball(p.x, p.y, 1, 'poison');
    skin.power = K.power; skin.type = K.type ?? 'physical'; skin.hitEvery = K.every; skin.r = K.reach;
  }
  skin.x = p.x; skin.y = p.y - p.h / 2;
  skin.hw = p.w / 2; skin.hh = p.h / 2;
}
