// How the beasts of the high skies and the great tree move, see and call down lightning: helpers shared by skyFoes.js and
// treeFlyers.js. A foe has a middle (x, y), a radius r, a speed (vx, vy), a home (hx, hy), a state with a time left
// (stateT), and its kind's numbers in K.
import { TILE, isSolid } from './level.js';
import { burst } from './effects.js';

export const set = (e, state, t = 0) => { e.state = state; e.stateT = t; };
export const between = ([a, b]) => a + Math.random() * (b - a);
export const angry = (e) => e.hp <= e.K.hp * (e.K.rage ?? 0);

// ---- Lightning ----

// { x, y0, y1, mark (seconds until it strikes), live (seconds it still burns), K (whose it is: mark, strike, width, damage) }
export const bolts = [];

// Lightning where you'll be when it falls, from the rock above you (or high up) to the rock below.
// It comes down `wait` seconds later than usual. aim: { mark, lead } to have it fall after `mark` seconds, up to `lead` ahead of you.
export function callBolt(t, off, K, wait = 0, aim = null) {
  const { reach } = K, mark = aim?.mark ?? K.mark, far = aim?.lead ?? 130;
  const x = t.x + Math.max(-far, Math.min(far, t.vx * (aim ? mark + wait : mark * 0.6))) + off;
  if (isSolid(x, t.y)) return;
  let y0 = t.y, y1 = t.y;
  while (t.y - y0 < reach && !isSolid(x, y0 - 8)) y0 -= 8;
  while (y1 - t.y < reach * 0.8 && !isSolid(x, y1 + 8)) y1 += 8;
  bolts.push({ x, y0, y1, mark: mark + wait, live: 0, K, seed: Math.random() * 100 });
}

export function updateBolts(dt) {
  for (const b of bolts) {
    if (b.mark > 0) { b.mark -= dt; if (b.mark <= 0) { b.live = b.K.strike; burst(b.x, b.y1, '#d8d0ff', 10); } }
    else b.live -= dt;
  }
  for (let i = bolts.length - 1; i >= 0; i--) if (bolts[i].mark <= 0 && bolts[i].live <= 0) bolts.splice(i, 1);
}

export const boltBox = (b) => ({ x: b.x - b.K.width / 2, y: b.y0, w: b.K.width, h: b.y1 - b.y0 });

// ---- Moving ----

// Back to where it lives. If rock is in the way for long, it flies straight through: nobody's there to see it.
export function goHome(e, dt, speed, rest) {
  steer(e, e.hx, e.hy, speed, 3, dt);
  if (Math.abs(e.vx) > 8) e.facing = e.vx > 0 ? 1 : -1;
  e.stuckT = e.bumped ? e.stuckT + dt : Math.max(0, e.stuckT - dt * 0.2);
  if (Math.hypot(e.x - e.hx, e.y - e.hy) > 10) return;
  e.x = e.hx; e.y = e.hy; e.vx = e.vy = e.stuckT = 0;
  set(e, rest);
}

export function steer(e, tx, ty, speed, turn, dt) {
  const dx = tx - e.x, dy = ty - e.y, n = Math.hypot(dx, dy) || 1, s = Math.min(speed, n * 3), k = Math.min(1, dt * turn);
  e.vx += ((dx / n) * s - e.vx) * k;
  e.vy += ((dy / n) * s - e.vy) * k;
}
export function brake(e, dt, k) { const f = Math.max(0, 1 - dt * k); e.vx *= f; e.vy *= f; }

export function move(e, dt) {
  const r = e.r - 3, nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  const blocked = (x, y) => isSolid(x - r, y) || isSolid(x + r, y) || isSolid(x, y - r) || isSolid(x, y + r);
  e.bumped = false;
  if (e.state === 'home' && e.stuckT > 1) { e.x = nx; e.y = ny; return; }
  if (!blocked(nx, e.y)) e.x = nx; else { e.vx = 0; e.bumped = true; }
  if (!blocked(e.x, ny)) e.y = ny; else { e.vy = 0; e.bumped = true; }
}

// Is there nothing solid on the straight line between?
export function clear(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 12);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}
