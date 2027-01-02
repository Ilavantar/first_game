// Spell projectiles (each with a power: how many ordinary hits it counts as, 1 for most): fireballs, thorn darts, water bolts, magic waves, phoenix flames and lightning share one list, so every
// collision check in main.js handles them all. Each kind has its own look and rules.
import { isSolid, waterAt } from './level.js';
import { FIREBALL, THORN, WATER_BOLT, WAVE, PHOENIX_FLAME, LIGHTNING, DRAGON_FIRE, INFERNO, ROAR, QUAKE, BOULDER, WATER_LANCE, MAELSTROM, TAME, GLOB } from './config.js';
import { burst } from './effects.js';
import { SHOT_TYPES } from './types.js';
import { GREAT_KINDS, updateGreat, explode, drawGreat, drawGreatOverWater } from './greatSpells.js';

// The schools' great spells (comets, brambles, tidal waves...) are in greatSpells.js: GREAT_KINDS.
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
  lance: { ...WATER_LANCE, inWater: true },           // the squid's jet of water
  tame: { speed: TAME.speed, range: TAME.range, radius: TAME.radius, inWater: true, pierce: 0 }, // the Taming charm: never hurts (see taming.js)
  glob: { ...GLOB, inWater: false, pierce: 0 },       // a tamed spitter's amber
  bite: { speed: 0, range: Infinity, radius: 12, inWater: true, pierce: 0, still: true, patient: true, life: 0.3 }, // a tamed creature strikes
  poison: { speed: 0, range: Infinity, radius: 4, inWater: true, pierce: Infinity, still: true, patient: true }, // the frog's skin (poison.js)
  maelstrom: { ...MAELSTROM, inWater: true, pierce: Infinity, range: Infinity }, // the Maelstrom spell's whirlpool: drifts, then stays (updateMaelstrom)
};

export const fireballs = []; // every projectile in flight, whatever its kind

// dir: 1 right, -1 left. aim (optional): a unit vector to fly along instead (the phoenix's flame).
export function spawnFireball(x, y, dir, kind = 'fire', aim = null) {
  const k = KINDS[kind] ?? GREAT_KINDS[kind];
  const ux = aim ? aim.x : dir, uy = aim ? aim.y : 0;
  const f = { x, y, dir: Math.sign(ux) || dir, ux, uy, kind, r: k.radius, speed: k.speed, range: k.range, inWater: k.inWater,
              pierce: k.pierce, power: k.power ?? 1, type: SHOT_TYPES[kind] ?? 'magic', // its attack type (types.js)
               gravity: k.gravity ?? 0, grounded: !!k.grounded,
              hw: 0, hh: 0,                     // stretches the hit circle this far each way, sideways and up and down
              great: !!k.great, still: !!k.still, patient: !!k.patient, blast: k.blast ?? 0, life: k.life ?? Infinity, hitEvery: k.hitEvery ?? 0,
              hits: new Set(), dist: 0, dead: false, t: 0 };
  fireballs.push(f);
  return f;
}

// Projectiles still to come (one meteor after another): { t: seconds left, launch() }.
const pending = [];
export const launchLater = (t, launch) => pending.push({ t, launch });

// A new map: nothing left flying, or about to, from the last one.
export function clearFireballs() { fireballs.length = pending.length = 0; }

// The projectile striking a round enemy, or one with a box, if any. A `patient` one doesn't waste
// itself on an enemy that was hit a moment ago and can't be hurt yet: it waits until it can be.
const canStrike = (f, e) => !f.dead && f.kind !== 'tame' && !f.hits.has(e) && !(f.patient && e.hitT > 0);
const away = (d, half) => Math.max(0, Math.abs(d) - half);
export const shotOn = (e) => fireballs.find((f) => canStrike(f, e) &&
  away(f.x - e.x, f.hw) ** 2 + away(f.y - e.y, f.hh) ** 2 < (e.r + f.r) ** 2);
// One with several parts to its body (circles, see monsterParts in seaMonsters.js).
export const shotOnParts = (e, parts) => fireballs.find((f) => canStrike(f, e) && parts.some((p) =>
  away(f.x - p.x, f.hw) ** 2 + away(f.y - p.y, f.hh) ** 2 < (p.r + f.r) ** 2));
export const shotOnBox = (e, b) => fireballs.find((f) => canStrike(f, e) &&
  away(f.x - b.x - b.w / 2, f.hw + b.w / 2) ** 2 + away(f.y - b.y - b.h / 2, f.hh + b.h / 2) ** 2 < f.r * f.r);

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
  for (const p of pending) if ((p.t -= dt) <= 0) p.launch();
  for (let i = pending.length - 1; i >= 0; i--) if (pending[i].t <= 0) pending.splice(i, 1);
  for (const f of fireballs) {
    if (f.great) { updateGreat(f, dt); continue; }
    if (f.kind === 'maelstrom') { updateMaelstrom(f, dt); continue; }
    if (f.still) { // stays where it is until its time is up; one with hitEvery strikes again and again
      const beat = Math.floor(f.t / f.hitEvery);
      f.t += dt;
      if (f.t > f.life) f.dead = true;
      if (f.hitEvery && Math.floor(f.t / f.hitEvery) !== beat) f.hits.clear();
      continue;
    }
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
  const spent = fireballs.filter((f) => f.dead);
  for (let i = fireballs.length - 1; i >= 0; i--) if (fireballs[i].dead) fireballs.splice(i, 1);
  for (const f of spent) if (f.blast) explode(f); // comets and meteors
}

// The Maelstrom spell's whirlpool drifts to its place and turns there, striking what's inside again and again.
// It can't leave the water or go through rock: it stops there.
function updateMaelstrom(f, dt) {
  f.t += dt;
  if (f.t > MAELSTROM.life) { f.dead = true; return; }
  if (f.dist < MAELSTROM.travel) {
    const step = f.speed * dt, nx = f.x + f.ux * step, ny = f.y + f.uy * step;
    if (waterAt(nx + f.ux * f.r * 0.5, ny + f.uy * f.r * 0.5)) { f.x = nx; f.y = ny; f.dist += step; }
    else f.dist = Infinity;
  }
  const beat = Math.floor(f.t / MAELSTROM.hitEvery);
  if (beat !== f.beat) { f.beat = beat; f.hits.clear(); }
}

export function drawFireballs(ctx) {
  for (const f of fireballs) {
    if (GREAT_KINDS[f.kind]) drawGreat(ctx, f);
    else if (f.kind === 'tame') drawCharm(ctx, f);
    else if (f.kind === 'glob') drawGlob(ctx, f);
    else if (f.kind === 'bite') drawBite(ctx, f);
    else if (f.kind === 'poison') continue; // the frog's own skin
    else if (f.kind === 'thorn') drawThorn(ctx, f);
    else if (f.kind === 'water') drawWaterBolt(ctx, f);
    else if (f.kind === 'wave') drawWave(ctx, f);
    else if (f.kind === 'phoenix') drawPhoenixFlame(ctx, f);
    else if (f.kind === 'lightning') drawLightning(ctx, f);
    else if (f.kind === 'dragonFire') drawDragonFire(ctx, f);
    else if (f.kind === 'inferno') drawInferno(ctx, f);
    else if (f.kind === 'roar') drawRoar(ctx, f);
    else if (f.kind === 'quake') drawQuake(ctx, f);
    else if (f.kind === 'boulder') drawBoulder(ctx, f);
    else if (f.kind !== 'lance' && f.kind !== 'maelstrom') drawFire(ctx, f); // those two: drawWaterMagic
  }
}

// The squid's lance, the maelstrom and the water school's great ones glow, so they're drawn over the water and the dark of the deep.
export function drawWaterMagic(ctx) {
  for (const f of fireballs) {
    if (f.kind === 'lance') drawLance(ctx, f);
    else if (f.kind === 'maelstrom') drawMaelstrom(ctx, f);
    else if (GREAT_KINDS[f.kind]) drawGreatOverWater(ctx, f);
  }
}

// The Taming charm: a heart of green light in a ring of leaves.
function drawCharm(ctx, f) {
  const r = f.r, g = ctx.createRadialGradient(f.x, f.y, 1, f.x, f.y, r * 2.2);
  g.addColorStop(0, 'rgba(210, 255, 170, 0.75)'); g.addColorStop(1, 'rgba(120, 220, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(f.x, f.y, r * 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(f.x, f.y);
  for (let i = 0; i < 5; i++) {
    const a = f.t * 7 * f.dir + (i * Math.PI * 2) / 5;
    ctx.fillStyle = i % 2 ? '#5fb04a' : '#9ce070';
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r, 4.5, 2, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
  }
  const s = 1 + Math.sin(f.t * 18) * 0.12;
  ctx.scale(s, s);
  ctx.fillStyle = '#f4ffe0';
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-9, -1, -5, -8, 0, -3); ctx.bezierCurveTo(5, -8, 9, -1, 0, 6); ctx.fill();
  ctx.restore();
}

function drawGlob(ctx, f) {
  for (let i = 1; i <= 2; i++) {
    ctx.fillStyle = `rgba(255, 190, 60, ${0.4 - i * 0.12})`;
    ctx.beginPath(); ctx.arc(f.x - f.ux * i * 8, f.y - f.uy * i * 8, f.r - i * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb21a';
  ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff0b0';
  ctx.beginPath(); ctx.arc(f.x - 2, f.y - 2, f.r * 0.35, 0, Math.PI * 2); ctx.fill();
}

// Where a tamed creature strikes: three quick green slashes.
function drawBite(ctx, f) {
  ctx.strokeStyle = `rgba(210, 255, 170, ${Math.max(0, 1 - f.t / f.life)})`;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(f.x + i * 8 + 7, f.y - 15); ctx.quadraticCurveTo(f.x + i * 8 + 2, f.y, f.x + i * 8 - 7, f.y + 15); ctx.stroke();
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

// The squid's lance: a long, bright needle of water with rings of pressure and bubbles behind it.
function drawLance(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(Math.atan2(f.uy, f.ux));
  const r = f.r;
  ctx.fillStyle = 'rgba(130, 215, 255, 0.45)';
  ctx.beginPath(); ctx.moveTo(r * 2, 0); ctx.quadraticCurveTo(0, -r * 1.3, -44, 0); ctx.quadraticCurveTo(0, r * 1.3, r * 2, 0); ctx.fill();
  ctx.fillStyle = '#e8fbff';
  ctx.beginPath(); ctx.moveTo(r * 1.7, 0); ctx.quadraticCurveTo(0, -r * 0.55, -28, 0); ctx.quadraticCurveTo(0, r * 0.55, r * 1.7, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(225, 248, 255, 0.8)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { // rings
    const k = (f.t * 5 + i / 3) % 1;
    ctx.globalAlpha = 1 - k;
    ctx.beginPath(); ctx.ellipse(-6 - k * 36, 0, 2 + k * 2, r * (0.7 + k * 0.5), 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// The maelstrom: arms of white water spiralling into a dark eye, with bubbles whirled round in it.
function drawMaelstrom(ctx, f) {
  const k = Math.min(1, f.t * 4, (MAELSTROM.life - f.t) * 2), R = f.r * 1.25 * Math.max(0, k), spin = f.t * 7 * f.dir;
  if (R < 1) return;
  ctx.save();
  ctx.translate(f.x, f.y);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, R);
  g.addColorStop(0, 'rgba(10, 10, 60, 0.85)');
  g.addColorStop(0.35, 'rgba(90, 110, 255, 0.55)');
  g.addColorStop(1, 'rgba(150, 220, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = i % 2 ? 'rgba(170, 225, 255, 0.8)' : 'rgba(245, 252, 255, 0.95)';
    ctx.lineWidth = i % 2 ? 2 : 3.5;
    ctx.beginPath();
    for (let j = 0; j <= 14; j++) {
      const u = j / 14, a = spin + i * Math.PI * 0.4 - u * 2.6 * f.dir, r = R * (0.14 + 0.86 * u);
      ctx[j ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(235, 250, 255, 0.9)';
  for (let i = 0; i < 8; i++) { // bubbles drawn in
    const u = 1 - (f.t * 0.9 + i * 0.31) % 1, a = spin * 0.8 + i * 2.4;
    ctx.beginPath(); ctx.arc(Math.cos(a) * R * 1.3 * u, Math.sin(a) * R * 1.3 * u, 1 + u * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
