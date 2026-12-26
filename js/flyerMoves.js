// How the flying enemies move, shared by enemies.js and highFlyers.js. A flyer is { x, y, vx, vy, r } and circles
// its home spot { cx, cy, orbit, angle, speed } until something sets it off.
import { isSolid } from './level.js';
import { HUNTER } from './config.js';

export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const pick = ([lo, hi]) => lo + Math.random() * (hi - lo);

export function circle(e, dt) {
  e.angle += e.speed * dt;
  e.x = e.cx + Math.cos(e.angle) * e.orbit;
  e.y = e.cy + Math.sin(e.angle) * e.orbit;
}

// Is there rock where a body of e's size would be at (x, y)?
export function blocked(e, x, y) {
  const r = e.r - 2;
  return isSolid(x - r, y) || isSolid(x + r, y) || isSolid(x, y - r) || isSolid(x, y + r);
}

// No rock on the straight line between two points.
export function clear(ax, ay, bx, by) {
  const n = Math.ceil(dist(ax, ay, bx, by) / 14);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// Move, sliding along walls and ground instead of flying through them.
export function fly(e, dt) {
  const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  if (!blocked(e, nx, e.y)) e.x = nx; else e.vx = 0;
  if (!blocked(e, e.x, ny)) e.y = ny; else e.vy = 0;
}

// Turn the velocity toward (tx, ty) at the given top speed, then move.
export function steer(e, tx, ty, speed, dt, turn = HUNTER.turn) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, dt * turn);
  e.vx += ((dx / d) * speed - e.vx) * k;
  e.vy += ((dy / d) * speed - e.vy) * k;
  fly(e, dt);
}

export function slow(e, dt, rate = 3) {
  const k = Math.max(0, 1 - dt * rate);
  e.vx *= k; e.vy *= k;
}

// Fly back to the spot on its orbit, then circle again.
export function goHome(e, dt, speed = HUNTER.returnSpeed) {
  const hx = e.cx + Math.cos(e.angle) * e.orbit, hy = e.cy + Math.sin(e.angle) * e.orbit;
  if (dist(e.x, e.y, hx, hy) < 6) { e.state = 'circle'; e.vx = e.vy = 0; return; }
  steer(e, hx, hy, speed, dt);
}
