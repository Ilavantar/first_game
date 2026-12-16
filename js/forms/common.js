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
