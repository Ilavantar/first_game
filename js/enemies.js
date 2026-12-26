// Flying enemies. Every kind circles its spot in the air until something sets it off:
//   bat:    the purple one. Only ever circles.
//   hunter: the red one, found in the hunting grounds. When you come close it stops,
//           flashes, and starts hunting: it hovers around you just out of reach, weaving up
//           and down, then shakes and glows (the warning) and lunges fast and straight at
//           where you're going to be. If you dodge, it shoots past, swings round and hovers
//           again. If you get far enough away (or it strays too far from home) it gives up
//           and flies back to circle its spot again.
//   green:  a tougher, craftier hunter. It takes two hits to defeat (the first knocks it back
//           and cracks its shell), waits less and warns you more briefly, lunges faster,
//           turns round for a second lunge straight after the first, and sidesteps spells.
//           Hunters live in packs: when one spots you, the others close by come too, and
//           they keep a little apart from each other instead of piling up in one spot.
//   spitter: an amber one that flies with the hunters' packs but never lunges: it hangs back,
//           above you and to one side, puffs up with a glowing mouth (the warning) and spits
//           a glob of amber at where you're going. Your sword cuts the globs (see SPITTER in config.js).
//   glimmer, ironwing, shade, warden: the flyers of the high hunting grounds, in highFlyers.js.
// The kind is the 4th value of an enemy in the level data (bat if left out).
import { ENEMY_SPAWNS, isSolid, waterAt } from './level.js';
import { ENEMY, ENERGY, HUNTER, PLAYER, SPITTER } from './config.js';
import { HIGH_KINDS, setWardens, warded, drawWards } from './highFlyers.js';
import { circle, blocked, dist, fly, goHome, pick, slow, steer } from './flyerMoves.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';

// What each kind does: hunts = comes after you, and calls its pack, hp = hits it takes, energy = orbs it drops.
const KINDS = {
  bat: { hunts: false, hp: 1, energy: ENERGY.perEnemy },
  hunter: { hunts: true, hp: 1, energy: ENERGY.perEnemy },
  green: { hunts: true, hp: HUNTER.greenHp, energy: HUNTER.greenEnergy },
  spitter: { hunts: true, hp: SPITTER.hp, energy: ENERGY.perEnemy },
  ...HIGH_KINDS,
};
const kindOf = (e) => KINDS[e.kind] ?? KINDS.bat;
const hunts = (e) => kindOf(e).hunts;
export const enemyEnergy = (e) => kindOf(e).energy;
// Can anything touch it right now? Not a shade while it's mist: blades and spells go right through.
export const isTouchable = (e) => kindOf(e).touchable?.(e) ?? true;
// The health it costs to bump into it now, 0 if it does no harm.
export const enemyTouch = (e) => kindOf(e).touch?.(e) ?? PLAYER.hitDamage;

const R = ENEMY.radius;

export const enemyShots = []; // spitters' globs in flight: { x, y, vx, vy, r, life, dead }

export function createEnemies() {
  return ENEMY_SPAWNS.map((s, i) => ({
    kind: s.kind,
    cx: s.x, cy: s.y, orbit: s.r,
    angle: i * 1.7,
    speed: (i % 2 ? -1 : 1) * ENEMY.orbitSpeed, // radians per second, alternating direction
    x: s.x, y: s.y, r: KINDS[s.kind]?.r ?? R,
    vx: 0, vy: 0,
    state: 'circle', // hunters: circle -> notice -> stalk -> windup -> lunge -> recover -> stalk ... -> home -> circle
    side: 0, weaveT: 0, lunges: 0, aimX: 0, aimY: 0, dodgeT: 0,
    facing: i % 2 ? 1 : -1, turnT: 0, // ironwings
    stateT: 0,
    hp: KINDS[s.kind]?.hp ?? 1,
    hitT: 0, // > 0 just after a hit that didn't kill it: one sword swing only counts once
    alive: true, respawnT: 0, flashT: 0,
  }));
}

// Defeated enemies count down wherever they are, and come back once the time is up
// and their whole orbit is out of view (isHidden(e) says so), so nothing pops in on screen.
export function updateRespawns(enemies, dt, isHidden) {
  for (const e of enemies) {
    if (e.alive) continue;
    e.respawnT -= dt;
    if (e.respawnT <= 0 && isHidden(e)) {
      e.alive = true;
      e.state = 'circle';
      e.vx = e.vy = 0;
      e.hp = kindOf(e).hp;
      e.x = e.cx + Math.cos(e.angle) * e.orbit;
      e.y = e.cy + Math.sin(e.angle) * e.orbit;
    }
  }
}

// target: { x, y, vx, vy } of the player's middle, or null when there is nothing to chase.
// shots: the player's projectiles in flight (green hunters dodge them).
// Returns a message the first time one of the high grounds' kinds notices you, otherwise null.
const told = new Set();
export function updateEnemies(enemies, dt, target, shots = []) {
  const spotted = [];
  let note = null;
  for (const e of enemies) {
    if (!e.alive) continue;
    e.flashT -= dt;
    e.hitT -= dt;
    e.dodgeT -= dt;
    const before = e.state, kind = kindOf(e);
    if (kind.update) {
      kind.update(e, dt, target);
      if (e.state !== 'circle' && e.state !== 'home' && !told.has(e.kind)) { told.add(e.kind); note = kind.note; }
    } else if (!kind.hunts) { circle(e, dt); continue; }
    else if (e.kind === 'spitter') updateSpitter(e, dt, target);
    else updateHunter(e, dt, target);
    if (e.kind === 'green') dodge(e, shots);
    if (before === 'circle' && e.state === 'notice') spotted.push(e);
  }
  // A hunter that spots you calls its pack: the hunters whose spots are close to its own
  // (and they call theirs, so a whole line of them comes).
  for (let i = 0; i < spotted.length; i++) {
    const s = spotted[i];
    for (const e of enemies) {
      if (e.alive && hunts(e) && (e.state === 'circle' || e.state === 'home') &&
          dist(e.cx, e.cy, s.cx, s.cy) < HUNTER.packRange) {
        e.state = 'notice';
        e.stateT = HUNTER.noticeTime + Math.random() * 0.25; // not all at the same instant
        spotted.push(e);
      }
    }
  }
  spreadOut(enemies, dt);
  setWardens(enemies);
  updateShots(dt);
  return note;
}

function updateShots(dt) {
  for (const f of enemyShots) {
    f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt;
    if (isSolid(f.x, f.y) || waterAt(f.x, f.y)) { f.dead = true; burst(f.x, f.y, '#ffc040', 5); }
    else if (f.life <= 0) f.dead = true;
  }
  for (let i = enemyShots.length - 1; i >= 0; i--) if (enemyShots[i].dead) enemyShots.splice(i, 1);
}

// A new map: no globs left flying from the last one.
export function clearEnemyShots() { enemyShots.length = 0; }

// Hunters on the move push away from each other, so a pack comes at you from a few sides.
function spreadOut(enemies, dt) {
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (!a.alive || !hunts(a) || a.state === 'circle') continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (!b.alive || !hunts(b) || b.state === 'circle') continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), gap = a.r + b.r + HUNTER.spacing;
      if (d >= gap) continue;
      const nx = d > 0.01 ? dx / d : 1, ny = d > 0.01 ? dy / d : 0;
      const push = Math.min(gap - d, HUNTER.spreadSpeed * dt) / 2;
      nudge(a, -nx * push, -ny * push);
      nudge(b, nx * push, ny * push);
    }
  }
}

// Move by (dx, dy) unless that would put it inside the ground or a wall.
function nudge(e, dx, dy) {
  const x = e.x + dx, y = e.y + dy;
  if (blocked(e, x, y)) return;
  e.x = x; e.y = y;
}

const ACTIVE = new Set(['stalk', 'windup', 'lunge', 'recover']); // hunting you, once it has noticed you
const green = (e) => e.kind === 'green';

function updateHunter(e, dt, t) {
  e.stateT -= dt;
  const toPlayer = t ? dist(e.x, e.y, t.x, t.y) : Infinity;
  // Gives up when you're gone, far away, or it has strayed too far from home (never mid-lunge).
  if (ACTIVE.has(e.state) && e.state !== 'lunge' &&
      (!t || toPlayer > HUNTER.loseRange || dist(e.x, e.y, e.cx, e.cy) > HUNTER.leash)) {
    e.state = 'home';
  }
  if (e.state === 'circle') {
    circle(e, dt);
    if (toPlayer < HUNTER.sightRange) { e.state = 'notice'; e.stateT = HUNTER.noticeTime; }
  } else if (e.state === 'notice') {
    // Freeze for a moment with a flash: a fair warning before it comes for you.
    if (!t) e.state = 'home';
    else if (e.stateT <= 0) startStalk(e, t);
  } else if (e.state === 'stalk') {
    // Hover on a ring around you, mostly above, drifting round it and bobbing, out of sword reach.
    e.weaveT += dt;
    e.side += e.drift * dt;
    if (e.side < -Math.PI + 0.35 || e.side > -0.35) { e.drift = -e.drift; e.side = Math.max(-Math.PI + 0.35, Math.min(-0.35, e.side)); }
    const hx = t.x + Math.cos(e.side) * HUNTER.stalkRange;
    const hy = t.y + Math.sin(e.side) * HUNTER.stalkRange * 0.8 + Math.sin(e.weaveT * 5) * HUNTER.weave;
    steer(e, hx, hy, HUNTER.stalkSpeed, dt);
    if (e.stateT <= 0) {
      e.state = 'windup';
      e.stateT = green(e) ? HUNTER.greenWindup : HUNTER.windupTime;
      e.lunges = green(e) ? 2 : 1;
    }
  } else if (e.state === 'windup') {
    // Brake, shake and glow: the warning. It aims at the last moment, where you'll be.
    slow(e, dt, 8); fly(e, dt);
    if (e.stateT <= 0) {
      const ax = t.x + (t.vx ?? 0) * HUNTER.lead - e.x, ay = t.y + (t.vy ?? 0) * HUNTER.lead * 0.5 - e.y;
      const d = Math.hypot(ax, ay) || 1, sp = green(e) ? HUNTER.greenLungeSpeed : HUNTER.lungeSpeed;
      e.vx = (ax / d) * sp; e.vy = (ay / d) * sp;
      e.state = 'lunge'; e.stateT = HUNTER.lungeTime; e.lunges--;
    }
  } else if (e.state === 'lunge') {
    // Straight and fast, no turning: dodge it and it shoots past you.
    fly(e, dt);
    const stuck = Math.hypot(e.vx, e.vy) < 40; // ran into the ground or a wall
    if (e.stateT <= 0 || stuck) {
      if (e.lunges > 0 && t) { e.state = 'windup'; e.stateT = HUNTER.greenRelunge; } // a green turns for another go
      else { e.state = 'recover'; e.stateT = HUNTER.recoverTime; }
    }
  } else if (e.state === 'recover') {
    // Bounced off you, or a lunge is spent: drift and slow, then hover again.
    fly(e, dt); slow(e, dt, 3);
    if (e.stateT <= 0) startStalk(e, t);
  } else if (e.state === 'home') {
    goHome(e, dt);
    if (e.state === 'home' && t && toPlayer < HUNTER.sightRange * 0.8 && dist(e.x, e.y, e.cx, e.cy) < HUNTER.leash * 0.5) {
      e.state = 'notice'; e.stateT = HUNTER.noticeTime * 0.5;
    }
  }
}

// A spitter keeps its distance: it hovers above you and off to the side it's on, backing
// away as you come, and every couple of seconds stops, puffs up and spits at you.
function updateSpitter(e, dt, t) {
  e.stateT -= dt;
  const toPlayer = t ? dist(e.x, e.y, t.x, t.y) : Infinity;
  if (t) { e.aimX = t.x - e.x; e.aimY = t.y - e.y; }
  if (ACTIVE.has(e.state) && (!t || toPlayer > HUNTER.loseRange || dist(e.x, e.y, e.cx, e.cy) > HUNTER.leash)) {
    e.state = 'home';
  }
  if (e.state === 'circle') {
    circle(e, dt);
    if (toPlayer < SPITTER.sightRange) { e.state = 'notice'; e.stateT = HUNTER.noticeTime; }
  } else if (e.state === 'notice') {
    if (!t) e.state = 'home';
    else if (e.stateT <= 0) startKeep(e, t, pick(SPITTER.firstShot));
  } else if (e.state === 'stalk') {
    e.weaveT += dt;
    // Stay on its own side of you; if you get past it, it swaps sides.
    if (Math.abs(e.x - t.x) > 30 && Math.sign(e.x - t.x) !== e.side) e.side = Math.sign(e.x - t.x);
    const hx = t.x + e.side * SPITTER.range;
    const hy = t.y - SPITTER.height + Math.sin(e.weaveT * 3) * HUNTER.weave;
    steer(e, hx, hy, SPITTER.speed, dt);
    if (e.stateT <= 0) { e.state = 'windup'; e.stateT = SPITTER.windup; }
  } else if (e.state === 'windup') {
    slow(e, dt, 8); fly(e, dt);
    if (e.stateT <= 0) { spit(e, t); startKeep(e, t, pick(SPITTER.reload)); }
  } else if (e.state === 'recover') {
    fly(e, dt); slow(e, dt, 3);
    if (e.stateT <= 0) startKeep(e, t, pick(SPITTER.firstShot));
  } else if (e.state === 'home') {
    goHome(e, dt);
    if (e.state === 'home' && t && toPlayer < SPITTER.sightRange * 0.8 && dist(e.x, e.y, e.cx, e.cy) < HUNTER.leash * 0.5) {
      e.state = 'notice'; e.stateT = HUNTER.noticeTime * 0.5;
    }
  }
}

function startKeep(e, t, wait) {
  if (!t) { e.state = 'home'; return; }
  e.state = 'stalk';
  e.stateT = wait;
  e.side = e.x < t.x ? -1 : 1;
}

// One glob, aimed at where you'll be.
function spit(e, t) {
  if (!t) return;
  const mx = e.x + Math.sign(e.aimX || 1) * 6, my = e.y + 6;
  const tx = t.x + (t.vx ?? 0) * SPITTER.lead, ty = t.y + (t.vy ?? 0) * SPITTER.lead * 0.5;
  const dx = tx - mx, dy = ty - my, d = Math.hypot(dx, dy) || 1;
  enemyShots.push({ x: mx, y: my, vx: (dx / d) * SPITTER.shotSpeed, vy: (dy / d) * SPITTER.shotSpeed,
                    r: SPITTER.shotRadius, life: SPITTER.shotLife, dead: false });
}

// Start hovering round the player, on the side of the ring it's already on (above you).
function startStalk(e, t) {
  if (!t) { e.state = 'home'; return; }
  e.state = 'stalk';
  e.stateT = pick(green(e) ? HUNTER.greenStalkTime : HUNTER.stalkTime);
  const a = Math.atan2(Math.min(e.y - t.y, -10), e.x - t.x);
  e.side = Math.max(-Math.PI + 0.35, Math.min(-0.35, a));
  e.drift = (Math.random() < 0.5 ? -1 : 1) * (0.6 + Math.random() * 0.6); // radians per second round the ring
}

// Green hunters sidestep a spell flying at them (up or down, whichever is open).
function dodge(e, shots) {
  if (e.dodgeT > 0 || !(e.state === 'stalk' || e.state === 'recover' || e.state === 'windup')) return;
  for (const f of shots) {
    if (f.dead || f.hits.has(e)) continue;
    const ahead = (e.x - f.x) * f.ux + (e.y - f.y) * f.uy; // how far ahead of the shot it is
    if (ahead <= 0 || ahead > HUNTER.dodgeRange) continue;
    const off = (e.x - f.x) * -f.uy + (e.y - f.y) * f.ux;  // how far to the side of its path
    if (Math.abs(off) > R + f.r + 8) continue;
    let s = off >= 0 ? 1 : -1;                        // away from the path...
    const px = -f.uy * s, py = f.ux * s;
    if (isSolid(e.x + px * 36, e.y + py * 36)) s = -s; // ...unless that way is blocked
    e.vx = -f.uy * s * HUNTER.dodgeSpeed;
    e.vy = f.ux * s * HUNTER.dodgeSpeed;
    e.dodgeT = HUNTER.dodgeCooldown;
    if (e.state !== 'recover') { e.state = 'recover'; e.stateT = 0.35; }
    return;
  }
}

// The enemy just hit the player: a hunter bounces off and backs away for a moment,
// so it doesn't sit on top of you.
export function enemyHitPlayer(e) {
  if (!hunts(e) || !ACTIVE.has(e.state)) return;
  const s = Math.hypot(e.vx, e.vy) || 1;
  e.vx = (-e.vx / s) * HUNTER.bounce;
  e.vy = (-e.vy / s) * HUNTER.bounce - 60;
  e.state = 'recover';
  e.stateT = HUNTER.recoverTime;
  e.lunges = 0;
}

// The player hit the enemy (sword or fireball), from point (fromX, fromY).
// Returns 'killed', 'hurt', 'blocked' (off an ironwing's armour, or a warden's ward), or null when it was just hit and can't be hit again yet. A green hunter survives its first hit: it is knocked
// back, flashes, and can't be hit again for a moment, so one sword swing counts only once.
export function hitEnemy(e, fromX, fromY, power = 1) {
  if (e.hitT > 0) return null;
  if (warded(e, power) || kindOf(e).blocks?.(e, fromX, power)) { e.hitT = HUNTER.hitGuard; return 'blocked'; }
  e.hp -= power; // power: how many ordinary hits this blow counts as (the elder dragon hits far harder)
  if (e.hp <= 0) { killEnemy(e); return 'killed'; }
  e.hitT = HUNTER.hitGuard;
  e.flashT = 0.25;
  if (e.state === 'stunned') return 'hurt'; // an ironwing that crashed stays put, dazed
  const dx = e.x - fromX, dy = e.y - fromY, d = Math.hypot(dx, dy) || 1;
  e.vx = (dx / d) * HUNTER.knockback;
  e.vy = (dy / d) * HUNTER.knockback - 40;
  e.state = 'recover'; // now it's angry: it hunts you after this
  e.stateT = kindOf(e).hurtTime ?? HUNTER.recoverTime;
  e.lunges = 0;
  return 'hurt';
}

export function killEnemy(e) {
  e.alive = false;
  e.respawnT = ENEMY.respawnTime;
}

const LOOK = {
  bat: { body: '#8a4bd6', wing: '#5e2fa0', eye: '#ffe14a' },
  hunter: { body: '#d8342c', wing: '#8a1612', eye: '#ffe14a' },
  green: { body: '#3fa64a', wing: '#1f5e2a', eye: '#ffe14a' },
  spitter: { body: '#e09a1c', wing: '#7a4a0c', eye: '#3a1a04' },
};

export function drawEnemies(ctx, enemies, time) {
  for (const f of enemyShots) if (onScreen(f.x, f.y, 30, 30)) drawGlob(ctx, f, time);
  for (const e of enemies) {
    if (!e.alive || !onScreen(e.x, e.y, 80, 80)) continue;
    if (kindOf(e).draw) { kindOf(e).draw(ctx, e, time); continue; }
    if (e.kind === 'spitter') { drawSpitter(ctx, e, time); continue; }
    const look = LOOK[e.kind] ?? LOOK.bat;
    const hunting = hunts(e) && (e.state === 'notice' || ACTIVE.has(e.state));
    const warning = e.state === 'notice' || e.state === 'windup';
    // A hunter about to strike shakes and glows.
    const shake = warning ? Math.sin(time * 70) * (e.state === 'windup' ? 2.5 : 1.5) : 0;
    const x = e.x + shake, y = e.y;
    if (hunting) {
      const glow = e.kind === 'green' ? '90, 255, 110' : '255, 70, 40';
      ctx.fillStyle = `rgba(${glow}, ${warning ? 0.4 + 0.3 * Math.sin(time * 30) : 0.22})`;
      ctx.beginPath(); ctx.arc(x, y, R + 7, 0, Math.PI * 2); ctx.fill();
    }
    // Body
    ctx.fillStyle = e.flashT > 0 ? '#ffffff' : look.body; // flashes white when hit
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fill();
    if (e.kind === 'green') drawShell(ctx, x, y, e.hp < (KINDS.green.hp));
    // Flapping wings (faster while hunting)
    const flap = Math.sin(time * (hunting ? 30 : 18)) * 6;
    ctx.fillStyle = look.wing;
    ctx.beginPath();
    ctx.moveTo(x - R + 2, y);
    ctx.lineTo(x - R - 12, y - 6 - flap);
    ctx.lineTo(x - R + 2, y + 5);
    ctx.moveTo(x + R - 2, y);
    ctx.lineTo(x + R + 12, y - 6 - flap);
    ctx.lineTo(x + R - 2, y + 5);
    ctx.fill();
    if (hunts(e)) {
      // Little horns
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 9); ctx.lineTo(x - 11, y - 18); ctx.lineTo(x - 4, y - 12);
      ctx.moveTo(x + 8, y - 9); ctx.lineTo(x + 11, y - 18); ctx.lineTo(x + 4, y - 12);
      ctx.fill();
    }
    // Eye, looking where it flies
    const s = Math.hypot(e.vx, e.vy);
    const ex = x + (s > 1 ? (e.vx / s) * 3 : 0), ey = y - 2 + (s > 1 ? (e.vy / s) * 2 : 0);
    ctx.fillStyle = look.eye;
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
    if (hunts(e)) {
      // Angry brow
      ctx.strokeStyle = e.kind === 'green' ? '#0e2a12' : '#3a0806';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ex - 6, ey - 8); ctx.lineTo(ex, ey - 4); ctx.lineTo(ex + 6, ey - 8); ctx.stroke();
    }
  }
  drawWards(ctx, enemies, time);
}

// A spitter: a round amber body with dark bands, buzzing see-through wings, one big eye and a
// snout that points at you. Winding up a shot it puffs up, shakes, and its snout glows.
function drawSpitter(ctx, e, time) {
  const look = LOOK.spitter;
  const hunting = e.state === 'notice' || ACTIVE.has(e.state);
  const winding = e.state === 'windup';
  const warning = e.state === 'notice' || winding;
  const x = e.x + (warning ? Math.sin(time * 70) * (winding ? 2 : 1.5) : 0), y = e.y;
  const charge = winding ? 1 - Math.max(0, e.stateT) / SPITTER.windup : 0; // 0 -> 1 as it gets ready
  const r = R * (1 + 0.18 * charge);
  // where it looks: at you while hunting, where it flies otherwise
  let lx = e.vx, ly = e.vy;
  if (hunting && (e.aimX || e.aimY)) { lx = e.aimX; ly = e.aimY; }
  const l = Math.hypot(lx, ly), ux = l > 1 ? lx / l : 1, uy = l > 1 ? ly / l : 0;
  if (hunting) {
    ctx.fillStyle = `rgba(255, 190, 40, ${warning ? 0.35 + 0.3 * Math.sin(time * 30) : 0.2})`;
    ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2); ctx.fill();
  }
  // Wings: a quick blur above the body
  const buzz = Math.sin(time * (hunting ? 60 : 40)) * 4;
  ctx.fillStyle = 'rgba(230, 240, 255, 0.55)';
  ctx.beginPath(); ctx.ellipse(x - 8, y - r + 1, 9, 5 + buzz * 0.4, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 8, y - r + 1, 9, 5 - buzz * 0.4, 0.5, 0, Math.PI * 2); ctx.fill();
  // Body with dark bands
  ctx.fillStyle = e.flashT > 0 ? '#ffffff' : look.body;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = look.wing;
  for (const by of [-0.15, 0.35, 0.8]) ctx.fillRect(x - r, y + by * r, r * 2, r * 0.22);
  ctx.restore();
  // Snout toward its target, glowing as it gets ready to spit
  const sx = x + ux * (r + 3), sy = y + uy * (r + 3) + 3;
  ctx.fillStyle = look.wing;
  ctx.beginPath(); ctx.arc(sx, sy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = winding ? `rgba(255, ${200 + 55 * charge}, 80, ${0.5 + 0.5 * charge})` : '#2a1404';
  ctx.beginPath(); ctx.arc(sx + ux, sy + uy, 2.5 + charge * 2, 0, Math.PI * 2); ctx.fill();
  // One big eye
  const ex = x + ux * 4, ey = y - 4 + uy * 2;
  ctx.fillStyle = '#fff2a8';
  ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = look.eye;
  ctx.beginPath(); ctx.arc(ex + ux * 2, ey + uy * 2, 2.4, 0, Math.PI * 2); ctx.fill();
  if (hunting) {
    ctx.strokeStyle = look.eye;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ex - 6, ey - 8); ctx.lineTo(ex, ey - 5); ctx.lineTo(ex + 6, ey - 8); ctx.stroke();
  }
}

// A spitter's glob: a glowing amber drop with a short trail.
function drawGlob(ctx, f, time) {
  const s = Math.hypot(f.vx, f.vy) || 1, ux = f.vx / s, uy = f.vy / s;
  for (let i = 1; i <= 3; i++) {
    ctx.fillStyle = `rgba(255, 190, 40, ${0.45 - i * 0.12})`;
    ctx.beginPath(); ctx.arc(f.x - ux * i * 6, f.y - uy * i * 6, f.r - i * 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffb21a';
  ctx.beginPath(); ctx.arc(f.x, f.y, f.r + Math.sin(time * 35 + f.x) * 1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff4b0';
  ctx.beginPath(); ctx.arc(f.x - ux * 1.5, f.y - uy * 1.5 - 1, f.r * 0.4, 0, Math.PI * 2); ctx.fill();
}

// The green hunter's armour: a shell over its back that cracks after the first hit.
function drawShell(ctx, x, y, cracked) {
  ctx.fillStyle = '#7fcf6a';
  ctx.beginPath();
  ctx.arc(x, y + 1, R - 1, Math.PI * 0.05, Math.PI * 0.95);
  ctx.fill();
  ctx.strokeStyle = '#1f5e2a';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); // plates
  ctx.moveTo(x - 6, y + 4); ctx.lineTo(x - 4, y + 11);
  ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + 4, y + 11);
  ctx.moveTo(x - 11, y + 3); ctx.lineTo(x + 11, y + 3);
  ctx.stroke();
  if (!cracked) return;
  ctx.strokeStyle = '#102a14';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 9, y + 4); ctx.lineTo(x - 3, y + 8); ctx.lineTo(x - 5, y + 12);
  ctx.moveTo(x - 3, y + 8); ctx.lineTo(x + 3, y + 6); ctx.lineTo(x + 8, y + 10);
  ctx.stroke();
}
