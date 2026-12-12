import { isSolid, waterAt } from './level.js';
import { FIREBALL } from './config.js';

const SPEED = FIREBALL.speed;
const RANGE = FIREBALL.range;
export const FIREBALL_R = FIREBALL.radius;

export const fireballs = [];

export function spawnFireball(x, y, dir) {
  fireballs.push({ x, y, dir, dist: 0, dead: false, t: 0 });
}

export function updateFireballs(dt) {
  for (const f of fireballs) {
    const step = SPEED * dt;
    f.x += f.dir * step;
    f.dist += step;
    f.t += dt;
    // Burn out on range, hitting a block / the level edge, or touching water.
    if (f.dist > RANGE || isSolid(f.x + f.dir * FIREBALL_R * 0.5, f.y) || waterAt(f.x, f.y)) {
      f.dead = true;
    }
  }
  for (let i = fireballs.length - 1; i >= 0; i--) if (fireballs[i].dead) fireballs.splice(i, 1);
}

export function drawFireballs(ctx) {
  for (const f of fireballs) {
    // Trail
    for (let i = 1; i <= 3; i++) {
      ctx.fillStyle = `rgba(255,${120 - i * 25},40,${0.5 - i * 0.12})`;
      ctx.beginPath();
      ctx.arc(f.x - f.dir * i * 7, f.y, FIREBALL_R - i, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath();
    ctx.arc(f.x, f.y, FIREBALL_R + Math.sin(f.t * 40), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe48a';
    ctx.beginPath();
    ctx.arc(f.x, f.y, FIREBALL_R * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
}
