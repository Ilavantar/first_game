// How the great tree's flyers fly, shared by treeFlyers.js and skyHunters.js. t: your middle; d: how far away you are.
import { TILE, isSolid } from './level.js';
import { set, steer } from './skyMoves.js';

// Round and round its nest.
export function patrol(e, dt) {
  steer(e, e.hx + Math.cos(e.phase * 0.5) * e.range, e.hy + Math.sin(e.phase) * 24, e.K.patrol, 2, dt);
  if (Math.abs(e.vx) > 8) e.facing = e.vx > 0 ? 1 : -1;
}
// Off in a straight line at where you'll be.
export function rush(e, t, d, state, speed, time) {
  const lead = Math.min(0.4, d / speed), dx = t.x + t.vx * lead - e.x, dy = t.y + t.vy * lead * 0.5 - e.y, n = Math.hypot(dx, dy) || 1;
  e.vx = (dx / n) * speed; e.vy = (dy / n) * speed;
  e.facing = dx > 0 ? 1 : -1;
  set(e, state, time);
}
// To a spot beside you and above, or round what's in the way there.
export function hover(e, dt, t, dist, height, speed) {
  let ty = t.y - height + Math.sin(e.phase * 1.7) * 18;
  const tx = t.x + e.side * dist;
  for (let i = 0; i < 6 && isSolid(tx, ty); i++) ty += TILE;
  steer(e, tx, ty, speed, 2.8, dt);
  e.stuckT = e.bumped ? e.stuckT + dt : 0;
  if (e.stuckT > 0.8) { e.stuckT = 0; e.side = -e.side; }
}
