// Spell projectiles: fireballs, thorn darts and water bolts share one list, so every
// collision check in main.js handles them all. Each kind has its own look and rules.
import { isSolid, waterAt } from './level.js';
import { FIREBALL, THORN, WATER_BOLT } from './config.js';

const KINDS = {
  fire: { ...FIREBALL, inWater: false, pierce: 0 },  // burns out in water
  thorn: { ...THORN, inWater: false },
  water: { ...WATER_BOLT, inWater: true, pierce: 0 }, // flies through water
};

export const fireballs = []; // every projectile in flight, whatever its kind

export function spawnFireball(x, y, dir, kind = 'fire') {
  const k = KINDS[kind];
  fireballs.push({ x, y, dir, kind, r: k.radius, speed: k.speed, range: k.range, inWater: k.inWater,
                   pierce: k.pierce, hits: new Set(), dist: 0, dead: false, t: 0 });
}

// A projectile has struck `target`: it's spent, unless it can fly on through (thorn darts).
// Returns false if it already hit this target, so one dart counts once per enemy.
export function strike(f, target) {
  if (f.hits.has(target)) return false;
  f.hits.add(target);
  if (f.pierce > 0) f.pierce--;
  else f.dead = true;
  return true;
}

export function updateFireballs(dt) {
  for (const f of fireballs) {
    const step = f.speed * dt;
    f.x += f.dir * step;
    f.dist += step;
    f.t += dt;
    // Burn out on range, hitting a block / the level edge, or (most kinds) touching water.
    if (f.dist > f.range || isSolid(f.x + f.dir * f.r * 0.5, f.y) || (!f.inWater && waterAt(f.x, f.y))) {
      f.dead = true;
    }
  }
  for (let i = fireballs.length - 1; i >= 0; i--) if (fireballs[i].dead) fireballs.splice(i, 1);
}

export function drawFireballs(ctx) {
  for (const f of fireballs) {
    if (f.kind === 'thorn') drawThorn(ctx, f);
    else if (f.kind === 'water') drawWaterBolt(ctx, f);
    else drawFire(ctx, f);
  }
}

function drawFire(ctx, f) {
  for (let i = 1; i <= 3; i++) { // trail
    ctx.fillStyle = `rgba(255,${120 - i * 25},40,${0.5 - i * 0.12})`;
    ctx.beginPath();
    ctx.arc(f.x - f.dir * i * 7, f.y, f.r - i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ff8a2a';
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.r + Math.sin(f.t * 40), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe48a';
  ctx.beginPath();
  ctx.arc(f.x, f.y, f.r * 0.45, 0, Math.PI * 2);
  ctx.fill();
}

// A long green thorn with a leafy tail.
function drawThorn(ctx, f) {
  const d = f.dir;
  ctx.fillStyle = 'rgba(150, 230, 110, 0.35)';
  ctx.fillRect(Math.min(f.x - d * 26, f.x - d * 6), f.y - 1, 20, 2);
  ctx.fillStyle = '#6fbf4a';
  ctx.beginPath();
  ctx.moveTo(f.x + d * 9, f.y); ctx.lineTo(f.x - d * 8, f.y - 3); ctx.lineTo(f.x - d * 8, f.y + 3);
  ctx.fill();
  ctx.fillStyle = '#d8ffb0';
  ctx.fillRect(f.x + (d > 0 ? 2 : -7), f.y - 1, 5, 2);
  ctx.fillStyle = '#3f8f3a'; // leaves at the back
  ctx.beginPath(); ctx.ellipse(f.x - d * 10, f.y - 3, 4, 2, d * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(f.x - d * 10, f.y + 3, 4, 2, -d * 0.6, 0, Math.PI * 2); ctx.fill();
}

// A wobbling ball of water with a bright core and droplets behind it.
function drawWaterBolt(ctx, f) {
  for (let i = 1; i <= 3; i++) {
    ctx.fillStyle = `rgba(120, 200, 255, ${0.45 - i * 0.12})`;
    ctx.beginPath();
    ctx.arc(f.x - f.dir * i * 8, f.y + Math.sin(f.t * 20 + i) * 2, f.r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const wob = Math.sin(f.t * 25) * 1.5;
  ctx.fillStyle = '#4aa8ff';
  ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r + wob, f.r - wob, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d6f0ff';
  ctx.beginPath(); ctx.arc(f.x + f.dir * 2, f.y - 2, f.r * 0.35, 0, Math.PI * 2); ctx.fill();
}
