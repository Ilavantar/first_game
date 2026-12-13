import { ENEMY_SPAWNS } from './level.js';
import { ENEMY } from './config.js';

const R = ENEMY.radius;

export function createEnemies() {
  return ENEMY_SPAWNS.map((s, i) => ({
    cx: s.x, cy: s.y, orbit: s.r,
    angle: i * 1.7,
    speed: (i % 2 ? -1 : 1) * ENEMY.orbitSpeed, // radians per second, alternating direction
    x: s.x, y: s.y, r: R,
    alive: true, respawnT: 0, flashT: 0,
  }));
}

// Defeated enemies count down wherever they are, and come back once the time is up
// and their whole orbit is out of view (isHidden(e) says so), so nothing pops in on screen.
export function updateRespawns(enemies, dt, isHidden) {
  for (const e of enemies) {
    if (e.alive) continue;
    e.respawnT -= dt;
    if (e.respawnT <= 0 && isHidden(e)) e.alive = true;
  }
}

export function updateEnemies(enemies, dt) {
  for (const e of enemies) {
    if (!e.alive) continue;
    e.angle += e.speed * dt;
    e.x = e.cx + Math.cos(e.angle) * e.orbit;
    e.y = e.cy + Math.sin(e.angle) * e.orbit;
    e.flashT -= dt;
  }
}

export function killEnemy(e) {
  e.alive = false;
  e.respawnT = ENEMY.respawnTime;
}

export function drawEnemies(ctx, enemies, time) {
  for (const e of enemies) {
    if (!e.alive) continue;
    // Body
    ctx.fillStyle = '#8a4bd6';
    ctx.beginPath();
    ctx.arc(e.x, e.y, R, 0, Math.PI * 2);
    ctx.fill();
    // Flapping wings
    const flap = Math.sin(time * 18) * 6;
    ctx.fillStyle = '#5e2fa0';
    ctx.beginPath();
    ctx.moveTo(e.x - R + 2, e.y);
    ctx.lineTo(e.x - R - 12, e.y - 6 - flap);
    ctx.lineTo(e.x - R + 2, e.y + 5);
    ctx.moveTo(e.x + R - 2, e.y);
    ctx.lineTo(e.x + R + 12, e.y - 6 - flap);
    ctx.lineTo(e.x + R - 2, e.y + 5);
    ctx.fill();
    // Eye
    ctx.fillStyle = '#ffe14a';
    ctx.beginPath();
    ctx.arc(e.x, e.y - 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
