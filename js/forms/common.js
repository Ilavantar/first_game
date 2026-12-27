// Helpers shared by the player's forms.
import { input } from '../input.js';
import { waterAt } from '../level.js';
import { PLAYER, SWIM } from '../config.js';
import { approach, roomFor } from '../physics.js';

// True for a moment after being hit: knockback wins over steering.
export function controlLocked(p) {
  return p.hurtT > PLAYER.hurtTime - PLAYER.hurtControlLoss;
}

// Call as a human starts a swing (the sword or a magic blade): it ends the Invisibility spell, and one from
// hiding hits harder (swordPower in player.js).
export function breakCover(p) {
  p.ambush = p.vanish > 0;
  p.vanish = 0;
}

// -1, 0 or 1 from left / right input. Also turns the player to face that way.
export function inputX(p) {
  let dir = 0;
  if (input.held('left')) dir -= 1;
  if (input.held('right')) dir += 1;
  if (dir) p.facing = dir;
  return dir;
}

// -1, 0 or 1 from up / down input.
export function inputY() {
  let dir = 0;
  if (input.held('up')) dir -= 1;
  if (input.held('down')) dir += 1;
  return dir;
}

// Where the player aims, as a unit vector: the joystick's exact angle, else the held arrow keys,
// else straight ahead. Also turns the player to face that way.
export function aimDir(p) {
  let x = input.stick.x, y = input.stick.y;
  if (!x && !y) { x = inputX(p); y = inputY(); }
  if (!x && !y) return { x: p.facing, y: 0 };
  if (x) p.facing = Math.sign(x);
  const n = Math.hypot(x, y);
  return { x: x / n, y: y / n };
}

export function steerX(p, top, accel, dt) {
  const dir = inputX(p);
  if (controlLocked(p)) return;
  p.vx = approach(p.vx, dir * top, accel, dt);
}

// Swimming for the water-only forms (the fish, the lanternfish, the squid): any direction at K.speed, no
// gravity. Returns 'human' when out of the water, or leaping out of it with a jump at the surface.
export function swimFreely(p, dt, K) {
  const pool = waterAt(p.x, p.y - p.h / 2);
  p.inWater = !!pool;
  p.headUnder = p.inWater;

  // Out of water (e.g. knocked out): flop back to human.
  if (!pool) return 'human';

  steerX(p, K.speed, K.accel, dt);
  if (!controlLocked(p)) p.vy = approach(p.vy, inputY() * K.speed, K.accel, dt);

  // Stay below the surface; jump at the surface leaps out as a human.
  const nearSurface = pool.open && p.y - p.h <= pool.y + 4; // under rock there's nowhere to leap
  if (nearSurface && input.pressed('jump')) {
    p.vy = -SWIM.waterJump;
    p.canCutJump = false;
    return 'human';
  }
  if (p.y - p.h < pool.y && p.vy < 0) p.vy = 0;
}

// Keeps a swimmer's top edge at or below the surface (its form's afterMove). In water too shallow for
// it, a big one's back sticks out instead.
export function stayUnder(p) {
  const pool = waterAt(p.x, p.y - p.h / 2);
  if (pool && p.y - p.h < pool.y && roomFor(p.x, pool.y + p.h, p.w, p.h)) p.y = pool.y + p.h;
}
