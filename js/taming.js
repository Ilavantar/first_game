// The Taming charm (spells/tame.js): the creature it hits follows you and fights for you for a while, then goes home.
//
// Which creatures it works on depends on the level of your nature towers (TAME.kinds in config.js). A few can't be tamed
// at all (UNTAMED). Only one is tame at a time: taming another lets the first one go.
//
// While it's tame (e.tamedT > 0, see tamed.js) a creature's own mind is asleep: its module doesn't move it, main.js doesn't let it
// hurt you or you hurt it, and spells that seek out enemies pass it over. This file moves it instead, the same simple way for every
// kind: stay near you, go for the nearest enemy, wind up, strike, get its breath back. Its strikes are projectiles
// like your own spells (a 'bite' where it hits, or shots), so main.js deals the damage and you get the energy.
// It moves in its own element (MOVES): flyers and walkers stay out of the water, swimmers in it. When it can't keep up, it
// appears at your side.
import { TAME, WATER_BOLT, DRAGON_FIRE, THORN, GLOB } from './config.js';
import { isSolid, waterAt } from './level.js';
import { fireballs, spawnFireball } from './projectiles.js';
import { foesNear } from './foes.js';
import { schoolLevel } from './buildings.js';
import { roomFor } from './physics.js';
import { clear, fly, steer } from './flyerMoves.js';
import { move, sign } from './beastMoves.js';
import { skyOver } from './greatSpells.js';
import { trail } from './seaMonsters.js';
import { burst } from './effects.js';
import { hitType, shotType } from './types.js';

const UNTAMED = {
  amberhide: 'The amberhide bows to nobody',
  giantWolf: 'A giant wolf obeys nobody but the pack',
  packLeader: 'The leader of the giant wolves obeys nobody',
  spider: 'A cave spider won\'t leave its thread',
  worm: 'A rockmaw won\'t leave the rock',
  weaver: 'A weaver won\'t leave its thread',
  snapjaw: 'A snapjaw is rooted to its spot',
};

// What each kind looks like as it follows you, winds up, strikes and gets its breath: its own states, so its own drawing fits.
const POSES = {
  flyer: ['circle', 'windup', 'lunge', 'recover'],
  beast: ['walk', 'walk', 'walk', 'walk'],
  drake: ['patrol', 'aim', 'dive', 'recover'],
  skyFoe: ['keep', 'aim', 'lunge', 'recover'],
  shark: ['circle', 'aim', 'lunge', 'circle'],
  monster: ['chase', 'aim', 'lunge', 'recover'],
  giant: ['chase', 'windup', 'smash', 'recover'],
  bat: ['circle', 'circle', 'circle', 'circle'],
  glimmer: ['circle', 'circle', 'flee', 'tired'],
  crawler: ['walk', 'rattle', 'charge', 'recover'],
  wolf: ['chase', 'crouch', 'pounce', 'recover'],
  thornback: ['walk', 'aim', 'reload', 'reload'],
  stalker: ['stalk', 'raise', 'slash', 'recover'],
  sentinel: ['march', 'raise', 'slam', 'stuck'],
  gargoyle: ['chase', 'aim', 'lunge', 'recover'],
  wyvern: ['keep', 'aim', 'keep', 'keep'],
  wisp: ['calm', 'swell', 'shock', 'calm'],
};
const FOLLOW = 0, WINDUP = 1, STRIKE = 2, REST = 3;
const HOME = { flyer: 'circle', beast: 'walk', drake: 'patrol', shark: 'patrol', monster: 'patrol', giant: 'walk', skyFoe: 'patrol', gargoyle: 'stone', wisp: 'calm' };

const HEAVY = new Set(['sentinel', 'giant']);            // these don't leap at an enemy: they walk up and strike
const SHOT_SPEED = { water: WATER_BOLT.speed, dragonFire: DRAGON_FIRE.speed, thorn: THORN.speed, glob: GLOB.speed };
const DEEPEST = 10;                                       // how many blocks down a walker jumps after you or an enemy

let pet = null; // { e, group (foes.js's kind), kind, K (its line in TAME.kinds), phase, t (left of it), lostT, sideT, foe, struck }

const swims = (o) => o.group === 'shark' || o.group === 'monster';
const walks = (o) => o.group === 'beast' || o.group === 'giant';
const middle = (o) => (walks(o) ? o.e.y - o.e.h / 2 : o.e.y);
const size = (o) => (walks(o) ? Math.max(o.e.w, o.e.h) / 2 : o.e.r);

// ---- Taming, and letting go ----

// The charm has hit o (from foesNear). Returns what to tell the player.
function tryTame(o) {
  const kind = o.kind === 'giant' ? 'giant' : o.kind === 'shark' ? 'shark' : o.kind === 'drake' ? 'drake' : o.e.kind;
  const K = TAME.kinds[kind], level = schoolLevel('nature');
  if (!K) return UNTAMED[kind] ?? 'It\'s far too mighty to be tamed';
  if (level < K.level) return `Too strong to tame: a ${K.name} needs nature towers adding up to level ${K.level} (now ${level})`;
  letGo();
  const e = o.e;
  pet = { e, group: o.kind, kind, K, phase: FOLLOW, t: 0, lostT: 0, foe: null, struck: null };
  Object.assign(e, { tamedT: TAME.time, frozenT: 0, stunT: 0, vx: 0, vy: 0, knockT: 0, turnT: 0 });
  pose(FOLLOW);
  burst(o.x, o.y, '#a8f07a', 26);
  return `The ${K.name} is on your side for ${TAME.time} seconds!`;
}

// It goes back to where it lives and to its old ways. Called when its time is up, when another one is tamed, and on leaving the map.
export function letGo() {
  if (!pet) return;
  const { e, group, kind } = pet;
  burst(e.x, middle(pet), '#a8f07a', 16);
  e.tamedT = 0;
  e.vx = e.vy = 0;
  if (group === 'flyer') { e.x = e.cx + Math.cos(e.angle) * e.orbit; e.y = e.cy + Math.sin(e.angle) * e.orbit; }
  else if (walks(pet)) { e.x = e.home; e.y = e.homeY; }
  else { e.x = e.hx; e.y = e.hy; }
  e.state = HOME[kind] ?? HOME[group];
  e.stateT = 1;
  if (kind === 'gargoyle') e.buried = true; // stone again
  if (e.body?.length) for (const b of e.body) { b.x = e.x; b.y = e.y; }
  pet = null;
}

// ---- Every frame ----

// p: the player, or null while there isn't one (dead). Returns a message, or null.
export function updateTaming(dt, p) {
  let note = null;
  for (const f of fireballs) {
    if (f.kind !== 'tame' || f.dead) continue;
    const o = foesNear(f.x, f.y, f.r)[0];
    if (!o) seekOut(f, dt);
    else { f.dead = true; note = tryTame(o); if (!pet || pet.e !== o.e) burst(f.x, f.y, '#8a9a80', 10); }
  }
  if (!pet) return note;
  const { e, K } = pet;
  e.tamedT -= dt;
  if (!e.alive || !p || e.tamedT <= 0) {
    if (e.alive && p) note ??= `The ${K.name} goes back to the wild`;
    letGo();
    return note;
  }
  think(dt, p);
  look(dt);
  return note;
}

// The charm bends toward a creature it's about to fly past, so a near miss still hits.
function seekOut(f, dt) {
  const o = foesNear(f.x, f.y, TAME.pull, true).find((q) => (q.x - f.x) * f.ux + (q.y - f.y) * f.uy > 0);
  if (!o) return;
  const k = Math.min(1, dt * TAME.bend), ux = f.ux + ((o.x - f.x) / (o.d || 1) - f.ux) * k, uy = f.uy + ((o.y - f.y) / (o.d || 1) - f.uy) * k;
  const n = Math.hypot(ux, uy) || 1;
  f.ux = ux / n; f.uy = uy / n;
}

const pose = (phase, t = 0) => {
  pet.phase = phase; pet.t = t;
  pet.e.state = (POSES[pet.kind] ?? POSES[pet.group])[phase];
};

function think(dt, p) {
  const o = pet, { e, K } = o;
  o.t -= dt;
  const mid = p.y - p.h / 2, x = e.x, y = middle(o);
  // Left behind, or shut off from you: it appears at your side, if there's room for it there.
  const far = Math.hypot(p.x - x, mid - y);
  o.lostT = far < 90 || clear(x, y, p.x, mid) ? 0 : o.lostT + dt;
  if ((far > TAME.recall || o.lostT > 2.5 || (walks(o) && waterAt(e.x, y))) && o.phase !== STRIKE && besideYou(p)) return;

  if (o.phase === FOLLOW || !o.foe?.alive) o.foe = chooseFoe(p, x, y);
  const foe = o.foe && foesNear(x, y, 900).find((q) => q.e === o.foe); // where it is now
  if (o.phase === FOLLOW) {
    if (foe) hunt(dt, foe, y);
    else follow(dt, p, mid);
  } else if (o.phase === WINDUP) {
    drift(dt, 7);
    if (foe) turnTo(foe.x - x, foe.y - y);
    if (o.t <= 0) foe ? strike(foe, y) : pose(FOLLOW);
  } else if (o.phase === STRIKE) {
    if (walks(o)) move(e, dt, 0); else glide(dt);
    if (foe && !o.struck && Math.hypot(foe.x - e.x, foe.y - middle(o)) < size(o) + foe.r + 8) bite(foe);
    if (o.t <= 0) pose(REST, TAME.recover);
  } else {
    drift(dt, 3);
    if (o.t <= 0) pose(FOLLOW);
  }
}

// The nearest enemy it can get at: in its own element, in sight of it, and near you. It lets sleeping giants lie.
function chooseFoe(p, x, y) {
  let best = null, near = Infinity;
  for (const q of foesNear(p.x, p.y - p.h / 2, TAME.seek)) {
    if (!!waterAt(q.x, q.y) !== swims(pet) || q.e.kind === 'amberhide') continue;
    if ((q.kind === 'giant' || q.e.K?.huge) && ['walk', 'return', 'patrol', 'home'].includes(q.e.state)) continue;
    const d = Math.hypot(q.x - x, q.y - y);
    if (d < near && clear(x, y, q.x, q.y)) { best = q.e; near = d; }
  }
  return best;
}

function hunt(dt, foe, y) {
  const o = pet, { e, K } = o, d = Math.hypot(foe.x - e.x, foe.y - y);
  const reach = K.shoots ? 230 : HEAVY.has(o.kind) ? size(o) + foe.r + 14 : size(o) + foe.r + 90;
  if (d < reach && (!walks(o) || e.onGround) && clear(e.x, y, foe.x, foe.y)) { pose(WINDUP, TAME.windup); turnTo(foe.x - e.x, foe.y - y); return; }
  go(dt, foe.x, foe.y, 1);
}

// Keep to your side: flyers over your shoulder, walkers a few steps behind.
function follow(dt, p, mid) {
  const { e } = pet, side = p.facing > 0 ? -1 : 1, gap = 46 + size(pet);
  if (walks(pet)) {
    if (Math.abs(p.x - e.x) > gap + 20) go(dt, p.x, mid, 1);
    else { turnTo(p.x - e.x, 0); move(e, dt, 0); }
    return;
  }
  const tx = p.x + side * gap, ty = mid - (swims(pet) ? 6 : 34) + Math.sin(e.tamedT * 2.4) * 6;
  const d = Math.hypot(tx - e.x, ty - e.y);
  go(dt, tx, ty, Math.min(1, d / 90));
  if (d < 30) turnTo(p.x - e.x, 0);
}

// ---- Moving ----

const SPEED = { walk: 270, fly: 270, swim: 250 }; // a little faster than you

function go(dt, tx, ty, k) {
  const { e } = pet;
  if (!walks(pet)) {
    const speed = (swims(pet) ? SPEED.swim : SPEED.fly) * k;
    if (swims(pet)) { aimSpeed(tx, ty, speed, dt); glide(dt); } else steer(e, tx, ty, speed, dt, 5);
    turnTo(e.vx, e.vy);
    return;
  }
  if (Math.abs(tx - e.x) > 12) e.facing = sign(tx - e.x);
  const bumped = move(e, dt, Math.abs(tx - e.x) > 12 ? SPEED.walk : 0, DEEPEST);
  if (e.onGround && (bumped || (ty < e.y - e.h - 40 && Math.abs(tx - e.x) < 160))) e.vy = -640; // hop up after you
}

function aimSpeed(tx, ty, speed, dt) {
  const { e } = pet, dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 5);
  e.vx += ((dx / d) * speed - e.vx) * k;
  e.vy += ((dy / d) * speed - e.vy) * k;
}

// On at the speed it has: flyers through the air, swimmers only where there's water.
function glide(dt) {
  const { e } = pet;
  if (!swims(pet)) { fly(e, dt); return; }
  const r = Math.min(e.r, 20), wet = (x, y) => waterAt(x, y - r) && waterAt(x, y + r * 0.6) && !isSolid(x + r, y) && !isSolid(x - r, y);
  const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt;
  if (wet(nx, e.y)) e.x = nx; else e.vx = 0;
  if (wet(e.x, ny)) e.y = ny; else e.vy = 0;
}

function drift(dt, brake) {
  const { e } = pet;
  if (walks(pet)) { move(e, dt, 0); return; }
  const k = Math.max(0, 1 - dt * brake);
  e.vx *= k; e.vy *= k;
  glide(dt);
}

function turnTo(dx, dy) {
  const { e } = pet;
  if (e.heading !== undefined) { if (Math.hypot(dx, dy) > 8) e.heading = Math.atan2(dy, dx); }
  else if (Math.abs(dx) > 6) e.facing = sign(dx);
}

// To your side in a puff of leaves. Returns false if there's no room for it there.
function besideYou(p) {
  const o = pet, { e } = o, r = size(o);
  for (const d of [-p.facing, p.facing]) for (const gap of [r + 30, r + 8, 0]) {
    const x = p.x + d * gap;
    let y;
    if (walks(o)) {
      if (!p.onGround || waterAt(x, p.y - 4) || !isSolid(x, p.y + 4)) continue; // it waits until you stand somewhere
      y = p.y;
      if (!roomFor(x, y, e.w, e.h)) continue;
    } else {
      y = p.y - p.h / 2 - (swims(o) ? 0 : 20);
      if (!roomFor(x, y + e.r, e.r * 2, e.r * 2) || !!waterAt(x, y) !== swims(o)) continue;
    }
    burst(e.x, middle(o), '#a8f07a', 10);
    e.x = x; e.y = y; e.vx = e.vy = 0; o.lostT = 0;
    for (const b of e.body ?? []) { b.x = x; b.y = y; }
    pose(FOLLOW);
    burst(x, middle(o), '#a8f07a', 14);
    return true;
  }
  return false;
}

// ---- Striking ----

function strike(foe, y) {
  const o = pet, { e, K } = o, dx = foe.x - e.x, dy = foe.y - y, d = Math.hypot(dx, dy) || 1;
  o.struck = null;
  if (K.shoots) { shoot(foe, y, dx / d, dy / d); pose(REST, TAME.recover * 1.6); return; }
  pose(STRIKE, TAME.lungeTime);
  if (!walks(o)) { e.vx = (dx / d) * TAME.lunge; e.vy = (dy / d) * TAME.lunge; }
  else if (!HEAVY.has(o.kind)) { // a leap that comes down on the enemy
    const T = Math.max(0.22, Math.min(0.45, d / TAME.lunge));
    e.vx = dx / T; e.vy = Math.max(-700, Math.min(-160, dy / T - 750 * T));
    e.onGround = false; e.knockT = 0;
  }
  if (o.kind === 'jelly') e.shockT = e.K.shockTime;
}

function bite(foe) {
  const f = spawnFireball(foe.x, foe.y, pet.e.facing ?? 1, 'bite');
  f.power = pet.K.power;
  f.type = hitType(pet.kind);
  pet.struck = foe.e;
  if (!walks(pet)) { pet.e.vx *= -0.35; pet.e.vy *= -0.35; } // it bounces off
}

function shoot(foe, y, ux, uy) {
  const { e, K } = pet;
  if (K.shoots === 'bolt') { // lightning, like the Thunderbolt spell
    const f = spawnFireball(foe.x, foe.y, 1, 'bolt');
    f.top = skyOver(foe.x, foe.y, 260);
    f.type = shotType(pet.kind);
    f.power = K.power;
    return;
  }
  const n = K.shots ?? 1, a = Math.atan2(uy, ux);
  for (let i = 0; i < n; i++) {
    const b = a + (i - (n - 1) / 2) * 0.12;
    const f = spawnFireball(e.x + ux * 12, y + uy * 12, ux < 0 ? -1 : 1, K.shoots, { x: Math.cos(b), y: Math.sin(b) });
    f.speed = SHOT_SPEED[K.shoots];
    f.type = shotType(pet.kind);
    f.power = K.power;
  }
}

// ---- Looks ----

// Keep what its own drawing goes by running: wings, tails, blinks, trailing bodies.
function look(dt) {
  const { e, group, phase } = pet;
  e.stateT = Math.max(0, pet.t);
  e.hitT -= dt; e.flashT = 0;
  if (e.phase !== undefined) e.phase += dt;
  if (e.flap !== undefined) e.flap += dt * 10;
  const pace = Math.hypot(e.vx, e.vy);
  if (e.tail !== undefined && group === 'shark') e.tail += dt * (2 + pace / 40);
  if (group === 'monster') {
    e.swim += dt * (1.5 + pace / 45); e.shockT -= dt;
    e.open += ((phase === WINDUP || phase === STRIKE ? 1 : 0) - e.open) * Math.min(1, dt * 12);
    trail(e);
  }
  if (pet.kind === 'spitter') { e.aimX = (pet.foe?.x ?? e.x + e.vx) - e.x; e.aimY = (pet.foe?.y ?? e.y) - e.y; }
}

// A ring of leaves round your companion, and its time left over its head.
export function drawTamed(ctx, time) {
  if (!pet) return;
  const { e } = pet, x = e.x, y = middle(pet), r = Math.min(60, size(pet)) + 9, left = e.tamedT / TAME.time;
  if (e.tamedT < 5 && Math.floor(time * 6) % 2) return; // flickers when its time is nearly up
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.35);
  g.addColorStop(0, 'rgba(170, 255, 120, 0)'); g.addColorStop(0.65, 'rgba(170, 255, 120, 0.28)'); g.addColorStop(1, 'rgba(120, 230, 100, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 6; i++) {
    const a = time * 1.6 + (i * Math.PI) / 3;
    ctx.fillStyle = i % 2 ? '#7ad05a' : '#c8f48a';
    ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, 4.2, 1.9, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
  }
  const w = 34, by = (walks(pet) ? e.y - e.h : y - e.r) - 20;
  ctx.fillStyle = 'rgba(10, 30, 14, 0.75)'; ctx.fillRect(x - w / 2 - 2, by - 2, w + 4, 8);
  ctx.fillStyle = '#9cf06a'; ctx.fillRect(x - w / 2, by, w * left, 4);
  ctx.fillStyle = '#ffd0dc'; // a heart
  const hx = x - w / 2 - 8, hy = by + 2;
  ctx.beginPath(); ctx.moveTo(hx, hy + 4); ctx.bezierCurveTo(hx - 7, hy - 1, hx - 3, hy - 6, hx, hy - 2); ctx.bezierCurveTo(hx + 3, hy - 6, hx + 7, hy - 1, hx, hy + 4); ctx.fill();
}
