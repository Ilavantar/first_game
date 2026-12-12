// Helpers shared by the player's forms.
import { input } from '../input.js';
import { PLAYER } from '../config.js';
import { approach } from '../physics.js';

// True for a moment after being hit: knockback wins over steering.
export function controlLocked(p) {
  return p.hurtT > PLAYER.hurtTime - PLAYER.hurtControlLoss;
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

export function steerX(p, top, accel, dt) {
  const dir = inputX(p);
  if (controlLocked(p)) return;
  p.vx = approach(p.vx, dir * top, accel, dt);
}
