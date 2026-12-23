// How beasts move and see: helpers shared by beasts.js and deepBeasts.js. A beast is a body (physics.js)
// that also has a home, a range to pace either way of it, a facing, and its kind's numbers in K.
import { TILE, isSolid, waterAt } from './level.js';
import { moveAndCollide } from './physics.js';
import { WOLF } from './config.js';

export const GRAVITY = 1500;

export const sign = (v, d = 1) => (v > 0 ? 1 : v < 0 ? -1 : d);
export const pick = ([lo, hi]) => lo + Math.random() * (hi - lo);

// Can it see (or feel) you? Nothing solid on the straight line between its head and your middle.
export function inSight(b, t) {
  const ax = b.x, ay = b.y - b.h * 0.7, bx = t.x, by = t.y - t.h / 2;
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 14);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// Is the way ahead blocked by a drop deeper than `maxDrop` tiles, or by water?
export function dropAhead(b, maxDrop) {
  const ax = b.x + b.facing * (b.w / 2 + 4);
  if (waterAt(ax, b.y - 4) || waterAt(ax, b.y + 6)) return true;
  for (let d = 0; d <= maxDrop; d++) if (isSolid(ax, b.y + 6 + d * TILE)) return false;
  return true;
}

// Walk (or run) at `speed` the way it faces, with gravity. Stops at a drop deeper than maxDrop tiles.
// Returns true if it bumped into a wall.
export function move(b, dt, speed, maxDrop = 0) {
  if (b.onGround && b.knockT <= 0) {
    if (speed > 0 && dropAhead(b, maxDrop)) speed = 0;
    b.vx = b.facing * speed;
  } else if (b.onGround) b.vx *= Math.max(0, 1 - dt * 6); // sliding after a knock
  else if (speed > 0 && b.knockT <= 0) b.vx = b.facing * speed;  // jumping up a step: keep going
  b.vy = Math.min(900, b.vy + GRAVITY * dt);
  const wasX = b.x;
  moveAndCollide(b, dt);
  if (speed > 0) b.step += dt * speed * 0.09;
  return speed > 0 && b.onGround && Math.abs(b.x - wasX) < speed * dt * 0.5;
}

// Pace up and down its patch, turning at the ends, at walls and at drops.
export function patrol(b, dt) {
  const fromHome = b.x - b.home;
  if (Math.abs(fromHome) > b.range && sign(fromHome) === b.facing) b.facing = -b.facing;
  if (b.onGround && dropAhead(b, 0)) b.facing = -b.facing;
  if (move(b, dt, b.K.walkSpeed)) b.facing = -b.facing;
}

// Walk home; true once it's there.
export function goHome(b, dt, speed) {
  const d = b.home - b.x;
  if (Math.abs(d) < 8) return true;
  b.facing = sign(d);
  if (move(b, dt, speed, 3) && b.onGround) b.vy = -(b.kind === 'wolf' ? WOLF.jumpSpeed : 420); // hop up a step on the way
  return false;
}
