// Flying enemies. Every kind circles its spot in the air until something sets it off:
//   bat:    the purple one. Only ever circles.
//   hunter: the red one, found in the hunting grounds. When you come close it stops,
//           flashes, and flies straight at you. If you get far enough away (or it strays too
//           far from home) it gives up and flies back to circle its spot again.
//   green:  a tougher hunter. It hunts just like the red one, but takes two hits to defeat:
//           the first knocks it back and cracks its shell.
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
    state: 'circle', // hunters: circle -> notice -> chase -> home -> circle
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

// target: the point to chase (the player's middle), or null when there is nothing to chase.
export function updateEnemies(enemies, dt, target) {
  const spotted = [];
  for (const e of enemies) {
    if (!e.alive) continue;
    e.flashT -= dt;
    e.hitT -= dt;
    if (!hunts(e)) { circle(e, dt); continue; }
    const before = e.state;
    updateHunter(e, dt, target);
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

function updateHunter(e, dt, t) {
  e.stateT -= dt;
  const toPlayer = t ? dist(e.x, e.y, t.x, t.y) : Infinity;
  if (e.state === 'circle') {
    circle(e, dt);
    if (toPlayer < HUNTER.sightRange) { e.state = 'notice'; e.stateT = HUNTER.noticeTime; }
  } else if (e.state === 'notice') {
    // Freeze for a moment with a flash: a fair warning before it comes at you.
    if (!t) e.state = 'home';
    else if (e.stateT <= 0) e.state = 'chase';
  } else if (e.state === 'chase') {
    if (!t || toPlayer > HUNTER.loseRange || dist(e.x, e.y, e.cx, e.cy) > HUNTER.leash) { e.state = 'home'; return; }
    if (e.stateT > 0) { fly(e, dt); slow(e, dt); return; } // bounced off you: drift back before diving again
    steer(e, t.x, t.y, HUNTER.chaseSpeed, dt);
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

// Turn the velocity toward (tx, ty) at the given top speed, then move.
function steer(e, tx, ty, speed, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, dt * HUNTER.turn);
  e.vx += ((dx / d) * speed - e.vx) * k;
  e.vy += ((dy / d) * speed - e.vy) * k;
  fly(e, dt);
}

function slow(e, dt) {
  const k = Math.max(0, 1 - dt * 3);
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
  if (!hunts(e) || e.state !== 'chase') return;
  const s = Math.hypot(e.vx, e.vy) || 1;
  e.vx = (-e.vx / s) * HUNTER.bounce;
  e.vy = (-e.vy / s) * HUNTER.bounce - 60;
  e.stateT = HUNTER.recoverTime;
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
  if (e.state === 'circle' || e.state === 'home') e.state = 'chase'; // now it's angry
  e.stateT = HUNTER.recoverTime;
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
    const hunting = hunts(e) && (e.state === 'notice' || e.state === 'chase');
    // A hunter about to strike shakes and glows.
    const shake = e.state === 'notice' ? Math.sin(time * 70) * 1.5 : 0;
    const x = e.x + shake, y = e.y;
    if (hunting) {
      const glow = e.kind === 'green' ? '90, 255, 110' : '255, 70, 40';
      ctx.fillStyle = `rgba(${glow}, ${e.state === 'notice' ? 0.35 + 0.25 * Math.sin(time * 30) : 0.22})`;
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
