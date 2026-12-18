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
// The kind is the 4th value of an enemy in the level data (bat if left out).
import { ENEMY_SPAWNS, isSolid } from './level.js';
import { ENEMY, HUNTER } from './config.js';
import { onScreen } from './view.js';

// What each kind does: hunts = chases you like the red hunters, hp = hits it takes.
const KINDS = {
  bat: { hunts: false, hp: 1 },
  hunter: { hunts: true, hp: 1 },
  green: { hunts: true, hp: HUNTER.greenHp },
};
const hunts = (e) => KINDS[e.kind]?.hunts;

const R = ENEMY.radius;

export function createEnemies() {
  return ENEMY_SPAWNS.map((s, i) => ({
    kind: s.kind,
    cx: s.x, cy: s.y, orbit: s.r,
    angle: i * 1.7,
    speed: (i % 2 ? -1 : 1) * ENEMY.orbitSpeed, // radians per second, alternating direction
    x: s.x, y: s.y, r: R,
    vx: 0, vy: 0,
    state: 'circle', // hunters: circle -> notice -> stalk -> windup -> lunge -> recover -> stalk ... -> home -> circle
    side: 0, weaveT: 0, lunges: 0, aimX: 0, aimY: 0, dodgeT: 0,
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
      e.hp = KINDS[e.kind]?.hp ?? 1;
      e.x = e.cx + Math.cos(e.angle) * e.orbit;
      e.y = e.cy + Math.sin(e.angle) * e.orbit;
    }
  }
}

// target: { x, y, vx, vy } of the player's middle, or null when there is nothing to chase.
// shots: the player's projectiles in flight (green hunters dodge them).
export function updateEnemies(enemies, dt, target, shots = []) {
  const spotted = [];
  for (const e of enemies) {
    if (!e.alive) continue;
    e.flashT -= dt;
    e.hitT -= dt;
    e.dodgeT -= dt;
    if (!hunts(e)) { circle(e, dt); continue; }
    const before = e.state;
    updateHunter(e, dt, target);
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
}

// Hunters on the move push away from each other, so a pack comes at you from a few sides.
function spreadOut(enemies, dt) {
  const gap = R * 2 + HUNTER.spacing;
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (!a.alive || !hunts(a) || a.state === 'circle') continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (!b.alive || !hunts(b) || b.state === 'circle') continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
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
  const r = R - 2, x = e.x + dx, y = e.y + dy;
  if (isSolid(x - r, y) || isSolid(x + r, y) || isSolid(x, y - r) || isSolid(x, y + r)) return;
  e.x = x; e.y = y;
}

function circle(e, dt) {
  e.angle += e.speed * dt;
  e.x = e.cx + Math.cos(e.angle) * e.orbit;
  e.y = e.cy + Math.sin(e.angle) * e.orbit;
}

const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);

const ACTIVE = new Set(['stalk', 'windup', 'lunge', 'recover']); // hunting you, once it has noticed you
const green = (e) => e.kind === 'green';
const pick = ([lo, hi]) => lo + Math.random() * (hi - lo);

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
    // Fly back to the spot on its orbit, then circle again.
    const hx = e.cx + Math.cos(e.angle) * e.orbit, hy = e.cy + Math.sin(e.angle) * e.orbit;
    if (dist(e.x, e.y, hx, hy) < 6) { e.state = 'circle'; e.vx = e.vy = 0; return; }
    steer(e, hx, hy, HUNTER.returnSpeed, dt);
    if (t && toPlayer < HUNTER.sightRange * 0.8 && dist(e.x, e.y, e.cx, e.cy) < HUNTER.leash * 0.5) {
      e.state = 'notice'; e.stateT = HUNTER.noticeTime * 0.5;
    }
  }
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

// Turn the velocity toward (tx, ty) at the given top speed, then move.
function steer(e, tx, ty, speed, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, dt * HUNTER.turn);
  e.vx += ((dx / d) * speed - e.vx) * k;
  e.vy += ((dy / d) * speed - e.vy) * k;
  fly(e, dt);
}

function slow(e, dt, rate = 3) {
  const k = Math.max(0, 1 - dt * rate);
  e.vx *= k; e.vy *= k;
}

// Move, sliding along walls and ground instead of flying through them.
function fly(e, dt) {
  const nx = e.x + e.vx * dt, ny = e.y + e.vy * dt, r = R - 2;
  const blocked = (x, y) => isSolid(x - r, y) || isSolid(x + r, y) || isSolid(x, y - r) || isSolid(x, y + r);
  if (!blocked(nx, e.y)) e.x = nx; else e.vx = 0;
  if (!blocked(e.x, ny)) e.y = ny; else e.vy = 0;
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
// Returns 'killed', 'hurt', or null when it was just hit and can't be hit again yet. A green hunter survives its first hit: it is knocked
// back, flashes, and can't be hit again for a moment, so one sword swing counts only once.
export function hitEnemy(e, fromX, fromY) {
  if (e.hitT > 0) return null;
  e.hp -= 1;
  if (e.hp <= 0) { killEnemy(e); return 'killed'; }
  e.hitT = HUNTER.hitGuard;
  e.flashT = 0.25;
  const dx = e.x - fromX, dy = e.y - fromY, d = Math.hypot(dx, dy) || 1;
  e.vx = (dx / d) * HUNTER.knockback;
  e.vy = (dy / d) * HUNTER.knockback - 40;
  e.state = 'recover'; // now it's angry: it hunts you after this
  e.stateT = HUNTER.recoverTime;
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
};

export function drawEnemies(ctx, enemies, time) {
  for (const e of enemies) {
    if (!e.alive || !onScreen(e.x, e.y, 80, 80)) continue;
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
