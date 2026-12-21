// Spell projectiles (each with a power: how many ordinary hits it counts as, 1 for most): fireballs, thorn darts, water bolts, magic waves, phoenix flames and lightning share one list, so every
// collision check in main.js handles them all. Each kind has its own look and rules.
import { isSolid, waterAt } from './level.js';
import { FIREBALL, THORN, WATER_BOLT, WAVE, PHOENIX_FLAME, LIGHTNING, DRAGON_FIRE, INFERNO, ROAR, QUAKE, BOULDER } from './config.js';
import { burst } from './effects.js';

const KINDS = {
  fire: { ...FIREBALL, inWater: false, pierce: 0 },  // burns out in water
  thorn: { ...THORN, inWater: false },
  water: { ...WATER_BOLT, inWater: true, pierce: 0 }, // flies through water
  wave: { ...WAVE, inWater: false, pierce: 0 },       // a big wave of sky magic: hard to miss
  phoenix: { ...PHOENIX_FLAME, inWater: false },      // the blue phoenix's flame
  lightning: { ...LIGHTNING, inWater: false },        // the sky dragon's breath
  dragonFire: { ...DRAGON_FIRE, inWater: false, pierce: 0 }, // the sky dragon's fan of fire
  inferno: { ...INFERNO, inWater: false },            // the elder dragon's breath: huge bolts that hit 4 times as hard
  roar: { ...ROAR, inWater: false },                  // the elder dragon's roar: a ring blasting out all round
  quake: { ...QUAKE, inWater: false, grounded: true }, // the earth golem's shockwaves: roll along the ground, stop at a drop
  boulder: { ...BOULDER, inWater: false },            // the earth golem's boulder: thrown in an arc (gravity)
};

export const fireballs = []; // every projectile in flight, whatever its kind

// dir: 1 right, -1 left. aim (optional): a unit vector to fly along instead (the phoenix's flame).
export function spawnFireball(x, y, dir, kind = 'fire', aim = null) {
  const k = KINDS[kind];
  const ux = aim ? aim.x : dir, uy = aim ? aim.y : 0;
  fireballs.push({ x, y, dir: Math.sign(ux) || dir, ux, uy, kind, r: k.radius, speed: k.speed, range: k.range, inWater: k.inWater,
                   pierce: k.pierce, power: k.power ?? 1, gravity: k.gravity ?? 0, grounded: !!k.grounded,
                   hits: new Set(), dist: 0, dead: false, t: 0 });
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
    if (f.gravity) { // heavy shots (the golem's boulder) drop as they fly
      const vx = f.ux * f.speed, vy = f.uy * f.speed + f.gravity * dt;
      f.speed = Math.hypot(vx, vy);
      f.ux = vx / f.speed; f.uy = vy / f.speed;
      f.dir = Math.sign(vx) || f.dir;
    }
    const step = f.speed * dt;
    f.x += f.ux * step;
    f.y += f.uy * step;
    f.dist += step;
    f.t += dt;
    // Burn out on range, hitting a block / the level edge, or (most kinds) touching water.
    if (f.dist > f.range || isSolid(f.x + f.ux * f.r * 0.5, f.y + f.uy * f.r * 0.5) || (!f.inWater && waterAt(f.x, f.y))) {
      f.dead = true;
      if (f.kind === 'boulder') { burst(f.x, f.y, '#8a8577', 14); burst(f.x, f.y, '#c8b48a', 8); } // it shatters
    }
    // A shockwave rolling along the ground stops where the ground ends.
    if (f.grounded && !isSolid(f.x, f.y + f.r + 8)) f.dead = true;
  }
  for (let i = fireballs.length - 1; i >= 0; i--) if (fireballs[i].dead) fireballs.splice(i, 1);
}

export function drawFireballs(ctx) {
  for (const f of fireballs) {
    if (f.kind === 'thorn') drawThorn(ctx, f);
    else if (f.kind === 'water') drawWaterBolt(ctx, f);
    else if (f.kind === 'wave') drawWave(ctx, f);
    else if (f.kind === 'phoenix') drawPhoenixFlame(ctx, f);
    else if (f.kind === 'lightning') drawLightning(ctx, f);
    else if (f.kind === 'dragonFire') drawDragonFire(ctx, f);
    else if (f.kind === 'inferno') drawInferno(ctx, f);
    else if (f.kind === 'roar') drawRoar(ctx, f);
    else if (f.kind === 'quake') drawQuake(ctx, f);
    else if (f.kind === 'boulder') drawBoulder(ctx, f);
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

// A tall crescent of shimmering sky magic, as big as its hitbox, with fading echoes behind it.
function drawWave(ctx, f) {
  const d = f.dir, r = f.r, pulse = Math.sin(f.t * 18) * 1.5;
  ctx.save();
  for (let i = 3; i >= 0; i--) {
    const x = f.x - d * i * 9;
    ctx.fillStyle = i ? `rgba(170, 225, 255, ${0.28 - i * 0.07})` : 'rgba(150, 215, 255, 0.75)';
    ctx.beginPath();
    ctx.moveTo(x, f.y - r - pulse);
    ctx.quadraticCurveTo(x + d * (r * 1.4), f.y, x, f.y + r + pulse);
    ctx.quadraticCurveTo(x + d * (r * 0.1), f.y, x, f.y - r - pulse);
    ctx.fill();
  }
  // Bright leading edge and sparkles
  ctx.strokeStyle = '#f2fbff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(f.x, f.y - r - pulse);
  ctx.quadraticCurveTo(f.x + d * (r * 1.4), f.y, f.x, f.y + r + pulse);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) {
    const a = f.t * 9 + i * 2.1;
    ctx.fillRect(f.x + d * (4 + Math.sin(a) * 4), f.y + Math.cos(a * 1.3) * r * 0.8, 2, 2);
  }
  ctx.restore();
}

// A streak of blue fire, hotter (whiter) at its core, pointing the way it flies.
function drawPhoenixFlame(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  f = { ...f, x: 0, y: 0, dir: 1 }; // drawn flying right, rotated into place
  for (let i = 1; i <= 4; i++) {
    ctx.fillStyle = `rgba(80, 160, 255, ${0.5 - i * 0.1})`;
    ctx.beginPath();
    ctx.arc(f.x - f.dir * i * 8, f.y + Math.sin(f.t * 30 + i) * 1.5, f.r - i * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3f8cff';
  ctx.beginPath();
  ctx.ellipse(f.x, f.y, f.r + 3 + Math.sin(f.t * 40), f.r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fdcff';
  ctx.beginPath(); ctx.arc(f.x + f.dir * 2, f.y, f.r * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(f.x + f.dir * 3, f.y, f.r * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A crackling bolt of lightning: a jagged white-blue streak, re-forked every frame, in a glow.
function drawLightning(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, f.r * 2.2);
  glow.addColorStop(0, 'rgba(200, 235, 255, 0.7)');
  glow.addColorStop(1, 'rgba(120, 180, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.ellipse(-6, 0, f.r * 2.6, f.r * 1.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.lineJoin = 'round';
  for (const [w, color] of [[5, 'rgba(120, 190, 255, 0.6)'], [2, '#f4fbff']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(f.r, 0);
    for (let x = f.r - 7; x > -38; x -= 7) ctx.lineTo(x, (Math.random() - 0.5) * f.r * 1.4);
    ctx.stroke();
  }
  // A forked spark or two
  ctx.strokeStyle = '#cfe8ff';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 2; i++) {
    const x = -8 - Math.random() * 20, y = (Math.random() - 0.5) * f.r;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + (Math.random() - 0.5) * 14); ctx.stroke();
  }
  ctx.restore();
}

// One bolt of the sky dragon's fire: a golden-white flame streaking the way it flies.
function drawDragonFire(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  for (let i = 1; i <= 3; i++) {
    ctx.fillStyle = `rgba(255, ${170 - i * 30}, 60, ${0.5 - i * 0.12})`;
    ctx.beginPath();
    ctx.arc(-i * 6, Math.sin(f.t * 35 + i) * 1.2, f.r - i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.ellipse(0, 0, f.r + 2 + Math.sin(f.t * 40), f.r * 0.85, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3c0';
  ctx.beginPath(); ctx.arc(1.5, 0, f.r * 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// One bolt of the elder dragon's inferno: a big roiling ball of red-gold fire with a long smoky tail.
function drawInferno(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  for (let i = 4; i >= 1; i--) {
    ctx.fillStyle = `rgba(${230 - i * 20}, ${90 - i * 15}, 30, ${0.55 - i * 0.11})`;
    ctx.beginPath();
    ctx.arc(-i * 9, Math.sin(f.t * 30 + i * 1.7) * 2.5, f.r - i * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8401c';
  ctx.beginPath();
  ctx.ellipse(0, 0, f.r + 4 + Math.sin(f.t * 40) * 1.5, f.r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffa22e';
  ctx.beginPath(); ctx.ellipse(2, 0, f.r * 0.8, f.r * 0.65, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath(); ctx.arc(4, 0, f.r * 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// A piece of the elder dragon's roar: together the pieces make one ring of fiery force that
// swells out from the dragon and fades as it goes.
function drawRoar(ctx, f) {
  const R = f.dist + 10, cx = f.x - f.ux * R, cy = f.y - f.uy * R;
  const a = Math.atan2(f.uy, f.ux), half = Math.PI / ROAR.shots * 1.02;
  const fade = Math.max(0, 1 - f.dist / f.range);
  ctx.save();
  ctx.lineCap = 'butt';
  for (const [w, color] of [[f.r * 1.4, `rgba(255, 120, 40, ${0.35 * fade})`], [f.r * 0.5, `rgba(255, 220, 150, ${0.8 * fade})`]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(cx, cy, R, a - half, a + half);
    ctx.stroke();
  }
  ctx.restore();
}

// One of the earth golem's shockwaves: a ripple of heaving ground with rocks jumping out of it,
// fading as it rolls on.
function drawQuake(ctx, f) {
  const fade = Math.max(0, 1 - f.dist / f.range), d = f.dir, floor = f.y + f.r;
  ctx.save();
  ctx.fillStyle = `rgba(150, 120, 80, ${0.55 * fade})`;
  ctx.beginPath();
  ctx.moveTo(f.x - d * 34, floor);
  ctx.quadraticCurveTo(f.x - d * 10, floor - f.r * 1.3, f.x + d * 6, floor - f.r * 0.6);
  ctx.quadraticCurveTo(f.x + d * 14, floor - 4, f.x + d * 16, floor);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(230, 210, 160, ${0.8 * fade})`;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(f.x - d * 30, floor - 2); ctx.quadraticCurveTo(f.x - d * 8, floor - f.r * 1.2, f.x + d * 6, floor - f.r * 0.6); ctx.stroke();
  ctx.fillStyle = `rgba(138, 133, 119, ${fade})`;
  for (let i = 0; i < 4; i++) { // chunks of rock tossed up
    const ph = (f.t * 5 + i * 0.27) % 1, x = f.x - d * (i * 8 + ph * 6), y = floor - Math.sin(ph * Math.PI) * (10 + i * 4);
    ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
  }
  ctx.restore();
}

// The golem's boulder: a tumbling lump of rock with a tuft of moss, and dust trailing behind it.
function drawBoulder(ctx, f) {
  for (let i = 1; i <= 3; i++) {
    ctx.fillStyle = `rgba(180, 165, 130, ${0.35 - i * 0.09})`;
    ctx.beginPath(); ctx.arc(f.x - f.ux * i * 10, f.y - f.uy * i * 10, f.r * (1 - i * 0.18), 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.t * 9 * f.dir);
  const r = f.r;
  ctx.fillStyle = '#5a564c';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, rr = r * (0.88 + ((i * 37) % 5) * 0.04);
    i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(rr, 0);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8577';
  ctx.beginPath(); ctx.arc(-1.5, -1.5, r * 0.78, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aaa594';
  ctx.beginPath(); ctx.arc(-4, -4, r * 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5d8c36';
  ctx.beginPath(); ctx.ellipse(2, r * 0.55, r * 0.5, r * 0.25, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
