// Drakes: big, fierce flying beasts that guard the high skies past the sky city.
//
// Each one flies lazy figure-eights over its own patch of sky until you come near. Then:
//   roar:    it rears up and roars (your warning), and calls the other drakes nearby.
//   stalk:   it circles you, a little above and off to one side, faster than you can run or
//            fly, waiting for its moment. Drakes on the hunt spread out to come at you from
//            both sides.
//   aim -> dive: it hangs still and flashes, then dives at where you're GOING to be (it reads
//            your speed), and can only bend its dive a little: sidestep at the last moment.
//            Only one drake dives at a time; the others breathe fire meanwhile.
//            A dive into rock stuns it for a while: lure it into a wall and strike.
//   breathe: it rears its head, its mouth glows, then it breathes a fan of fire bolts aimed
//            ahead of you. Your sword cuts fire bolts.
//   recover: after a dive it climbs away for a moment: the time to hit back.
//            Better still, meet the dive with your sword: that knocks it out of the air, dazed.
// It sees your spells coming and flicks aside, but only every few seconds, so a second shot
// right after the first can catch it, and it can't dodge while winding up an attack.
// A hit during its wind-up stops the attack. Hurt badly, it gets angry: faster, with shorter
// warnings. Get far enough away and it flies home, healing slowly (it takes about a minute to heal fully).
//
// Laid out in the level data as `drakes`: [column, row, how far it ranges sideways, up/down in
// tiles], and `drakeSkies` holds the nests and the area that names itself. Numbers are in DRAKE
// in config.js.
import { TILE, isSolid, waterAt } from './level.js';
import { DRAKE, REGROW } from './config.js';
import { burst } from './effects.js';
import { takenKey, isTaken, take, regrow } from './progress.js';
import { onScreen } from './view.js';

// Each map keeps its own drakes (and their wounds) while you're away.
export let drakes = [];
const drakesByMap = new Map();
export const drakeFire = []; // fire bolts in flight
let nests = [], ruins = [], area = null, inArea = false;
let target = null; // the player's middle and speed this frame, or null

export function setupDrakes(mapId, level) {
  if (!drakesByMap.has(mapId)) {
    drakesByMap.set(mapId, (level.drakes ?? []).map(([c, r, rx, ry], i) => ({
      hx: c * TILE, hy: r * TILE, rx: rx * TILE, ry: ry * TILE,
      x: c * TILE, y: r * TILE, vx: 0, vy: 0, r: DRAKE.radius, facing: i % 2 ? -1 : 1,
      hp: DRAKE.hp, alive: true, respawnT: 0,
      state: 'patrol', stateT: 0, phase: i * 2.1, side: 1,
      attackT: 0, dodgeT: 0, hitT: 0, flashT: 0, shots: 0, flap: i * 1.3,
    })));
  }
  drakes = drakesByMap.get(mapId);
  drakeFire.length = 0;
  const D = level.drakeSkies ?? {};
  nests = (D.nests ?? []).map(([c, r], i) => ({ x: c * TILE, y: r * TILE, seed: i, eggs: [0, 1, 2].map((e) => takenKey(mapId, `egg${e}`, c, r)) })); // eggs: what each is called in progress.taken
  for (const n of nests) for (const egg of n.eggs) regrow(egg, REGROW.drakeEgg);
  ruins = (D.ruins ?? []).map(([c, r, kind, size], i) => ({ x: c * TILE, y: r * TILE, kind, size: size ?? 1, seed: i }));
  area = D.area && { x: D.area[0] * TILE, w: D.area[1] * TILE, bottom: (D.area[2] ?? 999) * TILE, top: (D.area[3] ?? -999) * TILE };
  inArea = false;
}

function reset(d) {
  Object.assign(d, { alive: true, hp: DRAKE.hp, x: d.hx, y: d.hy, vx: 0, vy: 0, state: 'patrol', stateT: 0 });
}

// Defeated drakes come back after a long wait, and only while their patch is out of view.
export function updateDrakeRespawns(dt, mapId, isHidden) {
  for (const [id, list] of drakesByMap) {
    for (const d of list) {
      if (d.alive) continue;
      d.respawnT -= dt;
      if (d.respawnT <= 0 && (id !== mapId || isHidden(d))) reset(d);
    }
  }
}

// A message the first time you come into the drake skies, otherwise null.
export function drakeNote(p) {
  if (!area) return null;
  const inside = p.x > area.x && p.x < area.x + area.w && p.y < area.bottom && p.y > area.top;
  const msg = inside && !inArea ? 'The drake skies: something big circles up here' : null;
  inArea = inside;
  return msg;
}

const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const angry = (d) => d.hp <= DRAKE.hp * DRAKE.rage;
const pace = (d) => (angry(d) ? DRAKE.rageSpeed : 1);  // speeds
const warn = (d) => (angry(d) ? DRAKE.rageTime : 1);   // wind-ups and gaps
const gap = (d) => (DRAKE.attackGap[0] + Math.random() * (DRAKE.attackGap[1] - DRAKE.attackGap[0])) * warn(d);
const HUNTING = new Set(['roar', 'stalk', 'aim', 'dive', 'breathe', 'recover', 'stunned']);

// tgt: { x, y, vx, vy } of the player's middle, or null. shots: the player's projectiles
// (to dodge). isNear(d): whether it's close enough to the player to move at all.
export function updateDrakes(dt, tgt, shots, isNear) {
  target = tgt;
  const spotted = [];
  for (const d of drakes) {
    if (!d.alive || !isNear(d)) continue;
    d.stateT -= dt; d.attackT -= dt; d.dodgeT -= dt; d.hitT -= dt; d.flashT -= dt;
    d.flap += dt * (d.state === 'patrol' || d.state === 'home' ? 7 : d.state === 'dive' ? 3 : 12);
    const before = d.state;
    think(d, dt);
    if (before !== 'roar' && d.state === 'roar') spotted.push(d);
    dodge(d, shots);
    fly(d, dt);
  }
  // One drake's roar calls the others whose patches are close to its own.
  for (const s of spotted) {
    for (const d of drakes) {
      if (d.alive && (d.state === 'patrol' || d.state === 'home') && dist(d.hx, d.hy, s.hx, s.hy) < DRAKE.packRange &&
          target && dist(d.x, d.y, target.x, target.y) < DRAKE.loseRange * 0.8) {
        d.state = 'roar';
        d.stateT = DRAKE.roarTime + 0.2 + Math.random() * 0.4;
      }
    }
  }
  spreadOut(dt);
  updateFire(dt);
}

function think(d, dt) {
  const t = target;
  const toPlayer = t ? dist(d.x, d.y, t.x, t.y) : Infinity;
  // Gives up when you're dead, far away, or it has strayed too far from home (not mid-dive).
  if (HUNTING.has(d.state) && d.state !== 'dive' && d.state !== 'stunned' &&
      (!t || toPlayer > DRAKE.loseRange || dist(d.x, d.y, d.hx, d.hy) > DRAKE.leash)) {
    d.state = 'home';
  }
  if (t && HUNTING.has(d.state) && d.state !== 'dive') d.facing = t.x > d.x ? 1 : -1;
  const S = pace(d);

  switch (d.state) {
    case 'patrol': {
      d.hp = Math.min(DRAKE.hp, d.hp + DRAKE.heal * dt); // wounds heal slowly while it isn't hunting
      d.phase += dt * 0.55;
      const tx = d.hx + Math.cos(d.phase) * d.rx, ty = d.hy + Math.sin(d.phase * 2) * d.ry;
      steer(d, tx, ty, DRAKE.patrolSpeed, 2.5, dt);
      if (Math.abs(d.vx) > 10) d.facing = d.vx > 0 ? 1 : -1;
      if (toPlayer < DRAKE.sightRange) { d.state = 'roar'; d.stateT = DRAKE.roarTime; }
      break;
    }
    case 'roar':
      brake(d, dt, 4);
      if (d.stateT <= 0) startStalk(d);
      break;
    case 'stalk': {
      // Circle at a distance, a little above, bobbing, on its own side of you.
      const tx = t.x + d.side * DRAKE.stalkDist;
      let ty = t.y - DRAKE.stalkHeight + Math.sin(d.flap * 0.25) * 28;
      for (let i = 0; i < 8 && isSolid(tx, ty); i++) ty -= TILE; // never aim into rock
      steer(d, tx, ty, DRAKE.stalkSpeed * S, 3, dt);
      if (d.attackT <= 0) chooseAttack(d, toPlayer);
      break;
    }
    case 'aim':
      brake(d, dt, 6);
      if (d.stateT <= 0) startDive(d, toPlayer);
      break;
    case 'dive':
      // Bends toward you only a little.
      steer(d, t ? t.x : d.x + d.vx, t ? t.y : d.y + d.vy, DRAKE.diveSpeed * S, DRAKE.diveTurn, dt);
      if (d.stateT <= 0) startRecover(d, DRAKE.recoverTime);
      break;
    case 'breathe':
      brake(d, dt, 6);
      if (d.stateT <= 0) {
        if (d.shots > 0 && t) { breathe(d); d.shots--; d.stateT = 0.11; }
        else { d.state = 'stalk'; d.attackT = gap(d); }
      }
      break;
    case 'recover': {
      // Climb away, up and past where you are.
      const away = t ? (d.x > t.x ? 1 : -1) : d.side;
      steer(d, d.x + away * 90, (t ? t.y : d.y) - 170, DRAKE.stalkSpeed * S, 3, dt);
      if (d.stateT <= 0) { if (t) { d.side = away; d.state = 'stalk'; d.attackT = gap(d); } else d.state = 'home'; }
      break;
    }
    case 'stunned':
      // Dazed: it drifts down a little, wings limp.
      d.vx *= Math.max(0, 1 - dt * 4);
      d.vy = Math.min(60, d.vy + 200 * dt);
      if (d.stateT <= 0) startRecover(d, DRAKE.recoverTime);
      break;
    case 'home':
      d.hp = Math.min(DRAKE.hp, d.hp + DRAKE.heal * dt);
      steer(d, d.hx, d.hy, DRAKE.patrolSpeed * 1.4, 2.5, dt);
      if (Math.abs(d.vx) > 10) d.facing = d.vx > 0 ? 1 : -1;
      if (dist(d.x, d.y, d.hx, d.hy) < 24) { d.state = 'patrol'; d.phase = 0; }
      else if (t && toPlayer < DRAKE.sightRange * 0.8 && dist(d.x, d.y, d.hx, d.hy) < DRAKE.leash * 0.5) {
        d.state = 'roar'; d.stateT = DRAKE.roarTime * 0.5;
      }
      break;
  }
}

// Take the side of you that no other hunting drake has, so a pair comes at you from both sides.
function startStalk(d) {
  if (!target) { d.state = 'home'; return; }
  const mine = d.x > target.x ? 1 : -1;
  const taken = drakes.some((o) => o !== d && o.alive && o.state === 'stalk' && o.side === mine);
  d.side = taken ? -mine : mine;
  d.state = 'stalk';
  d.attackT = 0.5 + Math.random() * 0.6;
}

function chooseAttack(d, toPlayer) {
  const t = target;
  const clear = lineClear(d.x, d.y, t.x, t.y);
  if (!clear) { d.attackT = 0.3; return; } // move round the rock first
  const someoneDiving = drakes.some((o) => o !== d && o.alive && (o.state === 'aim' || o.state === 'dive'));
  // Close enough to dive and nobody else is: usually dive, sometimes breathe to mix it up.
  if (!someoneDiving && toPlayer < 420 && Math.random() < 0.65) {
    d.state = 'aim'; d.stateT = DRAKE.aimTime * warn(d);
  } else {
    d.state = 'breathe'; d.stateT = DRAKE.breathTime * warn(d); d.shots = DRAKE.breathShots;
  }
}

// Dive at where the player will be when it gets there.
function startDive(d, toPlayer) {
  const t = target;
  if (!t) { d.state = 'home'; return; }
  const speed = DRAKE.diveSpeed * pace(d);
  const lead = Math.min(0.6, toPlayer / speed);
  const px = t.x + t.vx * lead, py = t.y + Math.max(-200, Math.min(200, t.vy)) * lead * 0.5;
  const dx = px - d.x, dy = py - d.y, n = Math.hypot(dx, dy) || 1;
  d.vx = (dx / n) * speed; d.vy = (dy / n) * speed;
  d.facing = d.vx >= 0 ? 1 : -1;
  d.state = 'dive';
  d.stateT = Math.min(DRAKE.diveTime, n / speed + 0.35); // it overshoots a little past you
}

function startRecover(d, time) {
  d.state = 'recover';
  d.stateT = time;
  d.vy = Math.min(d.vy, -120);
}

// One bolt of the fan: aimed ahead of the player, each a little off to a side.
function breathe(d) {
  const t = target;
  const mx = d.x + d.facing * 30, my = d.y - 10;
  const lead = Math.min(0.8, dist(mx, my, t.x, t.y) / DRAKE.fireSpeed);
  const a = Math.atan2(t.y + t.vy * lead * 0.3 - my, t.x + t.vx * lead - mx);
  const i = DRAKE.breathShots - d.shots; // 0, 1, 2 ...
  const off = (i - (DRAKE.breathShots - 1) / 2) * DRAKE.breathSpread;
  drakeFire.push({ x: mx, y: my, vx: Math.cos(a + off) * DRAKE.fireSpeed, vy: Math.sin(a + off) * DRAKE.fireSpeed,
                   r: DRAKE.fireRadius, life: DRAKE.fireLife, dead: false });
}

// A player's spell flying straight at it: flick up or down out of its way (not while
// winding up an attack, diving or dazed, and only every few seconds).
function dodge(d, shots) {
  if (d.dodgeT > 0 || !['patrol', 'stalk', 'recover', 'home'].includes(d.state)) return;
  for (const f of shots) {
    if (f.dead || f.hits.has(d)) continue;
    const ahead = (d.x - f.x) * f.dir;
    if (ahead <= 0 || ahead > DRAKE.dodgeRange || Math.abs(f.y - d.y) > d.r + f.r + 10) continue;
    let up = f.y >= d.y;
    if (up && isSolid(d.x, d.y - d.r - 30)) up = false;
    else if (!up && isSolid(d.x, d.y + d.r + 30)) up = true;
    d.vy = (up ? -1 : 1) * DRAKE.dodgeSpeed;
    d.dodgeT = DRAKE.dodgeCooldown * warn(d);
    return;
  }
}

// Clear sky between two points (it won't dive or breathe through rock).
function lineClear(ax, ay, bx, by) {
  const n = Math.ceil(dist(ax, ay, bx, by) / 16);
  for (let i = 1; i < n; i++) if (isSolid(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
  return true;
}

// Turn the velocity toward (tx, ty) at the given top speed.
function steer(d, tx, ty, speed, turn, dt) {
  const dx = tx - d.x, dy = ty - d.y, n = Math.hypot(dx, dy) || 1;
  const s = Math.min(speed, n * 3); // ease in as it arrives
  const k = Math.min(1, dt * turn);
  d.vx += ((dx / n) * s - d.vx) * k;
  d.vy += ((dy / n) * s - d.vy) * k;
}

function brake(d, dt, k) {
  const f = Math.max(0, 1 - dt * k);
  d.vx *= f; d.vy *= f;
}

const blocked = (x, y) => {
  const r = DRAKE.radius - 4;
  return isSolid(x - r, y) || isSolid(x + r, y) || isSolid(x, y - r) || isSolid(x, y + r);
};

// Move, sliding along rock. A dive that slams into rock stuns it.
function fly(d, dt) {
  const nx = d.x + d.vx * dt, ny = d.y + d.vy * dt;
  let hit = false;
  if (!blocked(nx, d.y)) d.x = nx; else { hit = true; d.vx = 0; }
  if (!blocked(d.x, ny)) d.y = ny; else { hit = true; d.vy = 0; }
  if (hit && d.state === 'dive') {
    d.state = 'stunned';
    d.stateT = DRAKE.crashStun;
    burst(d.x, d.y, '#b89a72', 16);
  }
}

// Hunting drakes keep apart, so they come at you from different sides.
function spreadOut(dt) {
  for (let i = 0; i < drakes.length; i++) {
    const a = drakes[i];
    if (!a.alive || !HUNTING.has(a.state)) continue;
    for (let j = i + 1; j < drakes.length; j++) {
      const b = drakes[j];
      if (!b.alive || !HUNTING.has(b.state)) continue;
      const dx = b.x - a.x, dy = b.y - a.y, n = Math.hypot(dx, dy);
      if (n >= DRAKE.spacing) continue;
      const nx = n > 0.01 ? dx / n : 1, ny = n > 0.01 ? dy / n : 0;
      const push = Math.min(DRAKE.spacing - n, 200 * dt) / 2;
      if (!blocked(a.x - nx * push, a.y - ny * push)) { a.x -= nx * push; a.y -= ny * push; }
      if (!blocked(b.x + nx * push, b.y + ny * push)) { b.x += nx * push; b.y += ny * push; }
    }
  }
}

function updateFire(dt) {
  for (const f of drakeFire) {
    f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt;
    if (isSolid(f.x, f.y) || waterAt(f.x, f.y)) { f.dead = true; burst(f.x, f.y, '#ff9a3a', 5); }
    else if (f.life <= 0) f.dead = true;
  }
  for (let i = drakeFire.length - 1; i >= 0; i--) if (drakeFire[i].dead) drakeFire.splice(i, 1);
}

// Whether touching it hurts: not while it's dazed.
export const drakeBites = (d) => d.state !== 'stunned';

// The drake touched the player: a diving drake bounces off and climbs away.
export function drakeHitPlayer(d) {
  if (d.state === 'dive') startRecover(d, DRAKE.recoverTime);
  else if (d.state === 'stalk') d.attackT = Math.max(d.attackT, 0.6);
}

export const drakeDamage = (d) => (d.state === 'dive' ? DRAKE.diveDamage : DRAKE.biteDamage);

// The player hit a drake from (fromX, fromY), with the sword if melee. Returns 'killed', 'hurt',
// or null when it was just hit (one sword swing counts once). Meeting a dive with your sword
// knocks it out of the air, dazed.
export function hitDrake(d, fromX, fromY, melee = false, power = 1) { // power: how many ordinary hits this blow counts as
  if (!d.alive || d.hitT > 0) return null;
  d.hitT = DRAKE.hitGuard;
  d.flashT = 0.15;
  d.hp -= power;
  if (d.hp <= 0) { d.alive = false; d.respawnT = DRAKE.respawnTime; return 'killed'; }
  if (melee && d.state === 'dive') {
    d.state = 'stunned';
    d.stateT = DRAKE.parryStun;
    const dx = d.x - fromX, n = Math.abs(dx) || 1;
    d.vx = (dx / n) * DRAKE.knockback; d.vy = -120;
    return 'parried';
  }
  if (d.state !== 'stunned' && d.state !== 'dive') {
    const dx = d.x - fromX, dy = d.y - fromY, n = Math.hypot(dx, dy) || 1;
    d.vx += (dx / n) * DRAKE.knockback;
    d.vy += (dy / n) * DRAKE.knockback - 40;
  }
  if (d.state === 'aim' || d.state === 'breathe') startRecover(d, 0.4); // a hit breaks its wind-up
  else if (d.state === 'patrol' || d.state === 'home') { startStalk(d); d.attackT = 0.4; } // and now it's angry
  return 'hurt';
}

// ---- Drawing ----

const OLD = '#8a8498', OLD_LIGHT = '#aaa4b8', OLD_DARK = '#5e596c', MOSS = '#5f8a5a';

// A broken column: a weathered shaft with a jagged top, moss creeping up its foot.
function drawColumn(ctx, r) {
  const { x, y } = r, h = r.size * TILE, w = 16;
  ctx.fillStyle = OLD_DARK; ctx.fillRect(x - w / 2 - 4, y - 6, w + 8, 6); // base
  // The shaft, with a jagged top where it broke off
  const j = r.seed % 3;
  ctx.fillStyle = OLD;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - 6); ctx.lineTo(x - w / 2, y - h);
  ctx.lineTo(x - 2, y - h + 7 + j); ctx.lineTo(x + 3, y - h + 2); ctx.lineTo(x + w / 2, y - h + 10);
  ctx.lineTo(x + w / 2, y - 6); ctx.fill();
  ctx.fillStyle = OLD_LIGHT; ctx.fillRect(x - w / 2 + 3, y - h + 4, 3, h - 10); // fluting
  ctx.fillStyle = OLD_DARK; ctx.fillRect(x + 3, y - h + 10, 2, h - 16);
  ctx.fillStyle = MOSS; ctx.fillRect(x - w / 2, y - 14, 5, 8); ctx.fillRect(x + 2, y - 10, 6, 4);
}

// Half of a fallen archway: one pillar and the stump of its arc.
function drawArch(ctx, r) {
  const { x, y } = r, h = r.size * TILE;
  ctx.fillStyle = OLD; ctx.fillRect(x - 9, y - h, 18, h);
  ctx.fillStyle = OLD_LIGHT; ctx.fillRect(x - 6, y - h, 3, h);
  ctx.strokeStyle = OLD; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(x + 44, y - h + 6, 44, Math.PI, Math.PI * 1.42); ctx.stroke();
  ctx.fillStyle = OLD_DARK; // carved band, and the worn gold that's left of its trim
  ctx.fillRect(x - 11, y - h * 0.62, 22, 4);
  ctx.fillStyle = '#9a8040'; ctx.fillRect(x - 9, y - h * 0.62 + 1, 8, 2);
  ctx.strokeStyle = '#4f6a48'; ctx.lineWidth = 2; // a hanging vine
  ctx.beginPath(); ctx.moveTo(x + 14, y - h - 20); ctx.quadraticCurveTo(x + 20, y - h + 10, x + 12, y - h + 34); ctx.stroke();
  ctx.fillStyle = MOSS; ctx.fillRect(x - 9, y - 8, 7, 8);
}

// A headless winged statue, cracked and leaning.
function drawStatue(ctx, r) {
  const { x, y } = r;
  ctx.fillStyle = OLD_DARK; ctx.fillRect(x - 14, y - 12, 28, 12);
  ctx.save(); ctx.translate(x, y - 12); ctx.rotate(0.08);
  ctx.fillStyle = OLD;
  ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-7, -38); ctx.lineTo(7, -38); ctx.lineTo(9, 0); ctx.fill(); // robed body
  ctx.fillStyle = OLD_LIGHT; // one wing still up, the other broken off
  ctx.beginPath(); ctx.moveTo(-5, -34); ctx.lineTo(-30, -52); ctx.lineTo(-24, -36); ctx.lineTo(-30, -30); ctx.lineTo(-6, -24); ctx.fill();
  ctx.beginPath(); ctx.moveTo(5, -34); ctx.lineTo(14, -40); ctx.lineTo(12, -30); ctx.fill();
  ctx.fillStyle = OLD_DARK; ctx.fillRect(-4, -42, 8, 4); // the broken neck
  ctx.restore();
  ctx.fillStyle = OLD; ctx.beginPath(); ctx.arc(x + 22, y - 6, 6, 0, Math.PI * 2); ctx.fill(); // its head, fallen
  ctx.fillStyle = OLD_DARK; ctx.fillRect(x + 19, y - 8, 2, 2);
}

// Tumbled blocks and a fallen drum of a column.
function drawRubble(ctx, r) {
  const { x, y } = r;
  ctx.fillStyle = OLD; ctx.fillRect(x - 22, y - 10, 14, 10); ctx.fillRect(x - 6, y - 7, 10, 7);
  ctx.fillStyle = OLD_LIGHT; ctx.fillRect(x - 22, y - 10, 14, 2);
  ctx.fillStyle = OLD_DARK; ctx.beginPath(); ctx.ellipse(x + 14, y - 7, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = OLD; ctx.beginPath(); ctx.ellipse(x + 14, y - 7, 9, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = MOSS; ctx.fillRect(x - 20, y - 12, 6, 3);
}

const SCALE = '#3e5c7c', SCALE_DARK = '#28405a', BELLY = '#d8a050', MEMBRANE = '#2c4560';
const MEMBRANE_LIT = '#4f7398', HORN = '#ece2c8';

// Where egg i of a nest lies (its middle).
const eggAt = (n, i) => ({ x: n.x - 12 + i * 12, y: n.y - 14 - (i % 2) * 3 });

// Drake eggs: touch one to take it (it goes into your bag, see inventory.js). Each nest holds three,
// and new ones are laid after a while (REGROW.drakeEgg).
// box: the player's box. Returns how many eggs were taken this frame.
export function takeDrakeEggs(box) {
  let got = 0;
  for (const n of nests) {
    if (!onScreen(n.x, n.y, 60, 120)) for (const egg of n.eggs) regrow(egg, REGROW.drakeEgg);
    if (box.x > n.x + 40 || box.x + box.w < n.x - 40 || box.y > n.y + 10 || box.y + box.h < n.y - 40) continue;
    for (let i = 0; i < 3; i++) {
      if (isTaken(n.eggs[i])) continue;
      const e = eggAt(n, i);
      if (e.x + 6 > box.x && e.x - 6 < box.x + box.w && e.y + 8 > box.y && e.y - 8 < box.y + box.h) {
        take(n.eggs[i]);
        got++;
        burst(e.x, e.y, '#d0dcea', 12);
      }
    }
  }
  return got;
}

// The ruins of an older sky city, then the nests on them.
export function drawDrakeNests(ctx, cam, viewW) {
  for (const r of ruins) {
    if (!onScreen(r.x, r.y, 140)) continue;
    if (r.kind === 'column') drawColumn(ctx, r);
    else if (r.kind === 'arch') drawArch(ctx, r);
    else if (r.kind === 'statue') drawStatue(ctx, r);
    else drawRubble(ctx, r);
  }
  for (const n of nests) {
    if (!onScreen(n.x, n.y, 60, 120)) continue;
    const { x, y } = n;
    // Bones scattered about
    ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 46, y - 2); ctx.lineTo(x - 34, y - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 34, y - 3); ctx.lineTo(x + 44, y - 1); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#e8e0cc';
    ctx.beginPath(); ctx.arc(x + 50, y - 4, 4, 0, Math.PI * 2); ctx.fill();
    // Eggs, then the bowl of sticks in front of them
    const eggs = ['#c8d8e8', '#b8cce0', '#d0dcea'];
    for (let i = 0; i < 3; i++) {
      if (isTaken(n.eggs[i])) continue;
      const e = eggAt(n, i);
      ctx.fillStyle = eggs[(i + n.seed) % 3];
      ctx.beginPath(); ctx.ellipse(e.x, e.y, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(70, 100, 140, .45)'; // speckles
      ctx.beginPath(); ctx.arc(e.x - 2, e.y - 3, 1.2, 0, Math.PI * 2); ctx.arc(e.x + 2, e.y + 1, 1, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#5a4028';
    ctx.beginPath(); ctx.ellipse(x, y - 6, 30, 9, 0, 0, Math.PI); ctx.fill();
    ctx.fillRect(x - 30, y - 10, 60, 5);
    ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      const sx = x - 32 + i * 8;
      ctx.beginPath(); ctx.moveTo(sx, y - 12 + (i % 3) * 2); ctx.lineTo(sx + 12, y - 3 - (i % 2) * 3); ctx.stroke();
    }
  }
}

export function drawDrakes(ctx, cam, viewW, time) {
  for (const d of drakes) {
    if (!d.alive || !onScreen(d.x, d.y, 80, 160)) continue;
    drawDrake(ctx, d, time);
    if (d.hp < DRAKE.hp) drawHealthBar(ctx, d);
  }
  for (const f of drakeFire) drawFireBolt(ctx, f, time);
}

function drawDrake(ctx, d, time) {
  const flash = d.flashT > 0;
  const shake = d.state === 'aim' ? Math.sin(time * 70) * 2 : 0;
  // Warnings: a red glow while it aims a dive, an orange one while it gathers fire.
  if (d.state === 'aim' || d.state === 'dive') {
    ctx.fillStyle = `rgba(255, 60, 40, ${d.state === 'aim' ? 0.3 + 0.2 * Math.sin(time * 30) : 0.18})`;
    ctx.beginPath(); ctx.arc(d.x + shake, d.y, d.r + 16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.translate(d.x + shake, d.y);
  ctx.scale(d.facing, 1);
  let tilt = Math.max(-0.35, Math.min(0.35, d.vy * 0.0012));
  if (d.state === 'dive') tilt = Math.atan2(d.vy, Math.abs(d.vx));
  if (d.state === 'breathe' || d.state === 'roar') tilt = -0.25; // rearing up
  ctx.rotate(tilt);

  const lift = d.state === 'stunned' ? -0.6 : d.state === 'dive' ? 0.15 : Math.sin(d.flap);
  // Tail, swishing
  const sw = Math.sin(time * 4 + d.phase) * 6;
  ctx.strokeStyle = flash ? '#fff' : SCALE_DARK; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.quadraticCurveTo(-34, 4 + sw, -48, -2 - sw); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = flash ? '#fff' : SCALE_DARK;
  ctx.beginPath(); ctx.moveTo(-46, -2 - sw); ctx.lineTo(-58, -9 - sw); ctx.lineTo(-56, 3 - sw); ctx.fill();
  // Far wing
  drawWing(ctx, -4, lift * 0.85, flash ? '#ddd' : SCALE_DARK, flash ? '#ddd' : MEMBRANE);
  // Legs tucked under
  ctx.fillStyle = flash ? '#fff' : SCALE_DARK;
  ctx.fillRect(-8, 6, 5, 9); ctx.fillRect(6, 6, 5, 9);
  // Body and belly
  ctx.fillStyle = flash ? '#fff' : SCALE;
  ctx.beginPath(); ctx.ellipse(0, 0, 21, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : BELLY;
  ctx.beginPath(); ctx.ellipse(3, 5, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Spines down the back
  ctx.fillStyle = flash ? '#fff' : HORN;
  for (let i = 0; i < 4; i++) {
    const sx = -12 + i * 7;
    ctx.beginPath(); ctx.moveTo(sx, -9); ctx.lineTo(sx + 3, -15); ctx.lineTo(sx + 6, -9); ctx.fill();
  }
  // Neck and head
  ctx.strokeStyle = flash ? '#fff' : SCALE; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -3); ctx.lineTo(24, -11); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = flash ? '#fff' : SCALE;
  ctx.beginPath(); ctx.ellipse(29, -13, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  const open = d.state === 'breathe' || d.state === 'roar' ? 4 : 0;
  ctx.beginPath(); ctx.moveTo(30, -16); ctx.lineTo(42, -13); ctx.lineTo(30, -9 + open * 0.2); ctx.fill(); // snout
  ctx.fillStyle = flash ? '#fff' : SCALE_DARK;
  ctx.beginPath(); ctx.moveTo(28, -9); ctx.lineTo(40, -9 + open); ctx.lineTo(28, -6); ctx.fill(); // jaw
  ctx.strokeStyle = HORN; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(25, -17); ctx.lineTo(15, -26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(29, -18); ctx.lineTo(22, -28); ctx.stroke();
  // Eye: amber, red when it's angry
  ctx.fillStyle = angry(d) ? '#ff3a2a' : '#ffcf3a';
  ctx.beginPath(); ctx.arc(31, -15, 2.4, 0, Math.PI * 2); ctx.fill();
  // Fire gathering in its mouth
  if (d.state === 'breathe') {
    const g = 0.5 + 0.5 * Math.sin(time * 40);
    ctx.fillStyle = `rgba(255, 150, 40, ${0.5 + 0.4 * g})`;
    ctx.beginPath(); ctx.arc(42, -11, 5 + g * 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff0a0';
    ctx.beginPath(); ctx.arc(42, -11, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Near wing
  drawWing(ctx, 2, lift, flash ? '#fff' : SCALE, flash ? '#fff' : MEMBRANE_LIT);
  ctx.restore();

  // Dazed after slamming into rock: stars round its head.
  if (d.state === 'stunned') {
    ctx.fillStyle = '#ffe680';
    for (let i = 0; i < 3; i++) {
      const a = time * 6 + i * 2.1;
      ctx.fillRect(d.x + d.facing * 26 + Math.cos(a) * 14 - 2, d.y - 30 + Math.sin(a) * 5 - 2, 4, 4);
    }
  }
}

// A bat-like wing from the shoulder at (x, -6); lift -1 (down) .. 1 (up).
function drawWing(ctx, x, lift, bone, skin) {
  const up = lift * 34;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(x + 6, -6);
  ctx.lineTo(x - 4, -6 - up);          // wrist
  ctx.lineTo(x - 34, -2 - up * 0.7);   // wing tip
  ctx.lineTo(x - 22, 2 - up * 0.2);
  ctx.lineTo(x - 14, -1 - up * 0.3);
  ctx.lineTo(x - 8, 3);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = bone; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x + 6, -6); ctx.lineTo(x - 4, -6 - up); ctx.lineTo(x - 34, -2 - up * 0.7); ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - 4, -6 - up); ctx.lineTo(x - 22, 2 - up * 0.2); ctx.stroke();
}

function drawHealthBar(ctx, d) {
  const w = 44, h = 5, x = d.x - w / 2, y = d.y - 44;
  ctx.fillStyle = 'rgba(10, 10, 20, 0.75)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#5a1414';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = angry(d) ? '#ff5a2a' : '#e0402a';
  ctx.fillRect(x, y, w * Math.max(0, d.hp / DRAKE.hp), h);
}

function drawFireBolt(ctx, f, time) {
  const s = Math.hypot(f.vx, f.vy) || 1, ux = f.vx / s, uy = f.vy / s;
  for (let i = 1; i <= 3; i++) {
    ctx.fillStyle = `rgba(255, ${110 - i * 20}, 30, ${0.5 - i * 0.12})`;
    ctx.beginPath(); ctx.arc(f.x - ux * i * 7, f.y - uy * i * 7, f.r - i * 1.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ff6a1a';
  ctx.beginPath(); ctx.arc(f.x, f.y, f.r + Math.sin(time * 40 + f.x) * 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe070';
  ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.45, 0, Math.PI * 2); ctx.fill();
}
