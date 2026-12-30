// Shared body physics. A body is any object with:
//   x (centre), y (feet / bottom edge), w, h, vx, vy, onGround,
// and optionally tiny (fits through tiny tunnels, like the mouse form) and digs (loose ground doesn't stop it, like a mole)
// Anything that walks, swims or flies through the level can use these helpers.

import { solidsIn, LEVEL_WIDTH } from './level.js';

export function overlaps(b, s) {
  const eps = 0.001;
  return b.x + b.w / 2 > s.x + eps && b.x - b.w / 2 < s.x + s.w - eps &&
         b.y > s.y + eps && b.y - b.h < s.y + s.h - eps;
}

// The body's box as { x, y, w, h } with x, y at the top-left.
export function boxOf(b) {
  return { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h };
}

// Integrate one axis at a time, pushing out of solid tiles. Only the tiles the body
// touches are checked, so this costs the same in a world of any size.
export function moveAndCollide(b, dt) {
  b.x += b.vx * dt;
  b.x = Math.max(b.w / 2, Math.min(LEVEL_WIDTH - b.w / 2, b.x));
  for (const s of solidsIn(boxOf(b), b.tiny, b.digs)) {
    if (!overlaps(b, s)) continue;
    if (b.vx > 0 || (b.vx === 0 && b.x < s.x + s.w / 2)) b.x = s.x - b.w / 2;
    else b.x = s.x + s.w + b.w / 2;
    b.vx = 0;
  }

  b.y += b.vy * dt;
  b.onGround = false;
  for (const s of solidsIn(boxOf(b), b.tiny, b.digs)) {
    if (!overlaps(b, s)) continue;
    if (b.vy >= 0) { b.y = s.y; b.onGround = true; }
    else b.y = s.y + s.h + b.h;
    b.vy = 0;
  }
}

// After a size change: if the body overlaps a block, move it the shortest way out
// (up onto it, down below it, or to either side).
export function pushOut(b) {
  for (const s of solidsIn(boxOf(b), b.tiny, b.digs)) {
    if (!overlaps(b, s)) continue;
    const up = b.y - s.y;
    const down = s.y + s.h - (b.y - b.h);
    const left = b.x + b.w / 2 - s.x;
    const right = s.x + s.w - (b.x - b.w / 2);
    const m = Math.min(up, down, left, right);
    if (m === up) b.y = s.y;
    else if (m === down) b.y = s.y + s.h + b.h;
    else if (m === left) b.x -= left;
    else b.x += right;
  }
}

// Ease a velocity component toward a target, by at most accel * dt.
export function approach(v, target, accel, dt) {
  const dv = accel * dt;
  return v + Math.max(-dv, Math.min(dv, target - v));
}

// True if a body of size w x h with its feet at (x, y) would overlap nothing solid.
export function roomFor(x, y, w, h, tiny = false, digs = false) {
  const b = { x, y, w, h };
  return !solidsIn(boxOf(b), tiny, digs).some((s) => overlaps(b, s));
}
