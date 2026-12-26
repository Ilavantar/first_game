// Pickups: gems placed in the level, and energy orbs dropped by defeated enemies.
import { GEM_SPAWNS, TILE } from './level.js';
import { boxOf } from './physics.js';
import { burst } from './effects.js';
import { ENERGY, REGROW } from './config.js';
import { addEnergy, takenKey, isTaken, take, regrow } from './progress.js';
import { onScreen } from './view.js';

const R = 9;
// The current map's gems. Gems you took come back after a while (REGROW.gem).
export let gems = [];
const gemsByMap = new Map();
export function setupGems(mapId) {
  if (!gemsByMap.has(mapId)) gemsByMap.set(mapId, GEM_SPAWNS.map((g) => {
    const key = takenKey(mapId, 'gem', g.x / TILE, g.y / TILE);
    return { ...g, key, get taken() { return isTaken(key); } };
  }));
  gems = gemsByMap.get(mapId);
  for (const g of gems) regrow(g.key, REGROW.gem);
}
// Energy orbs left behind belong to the map you left: clear them when changing maps.
export function clearEnergyOrbs() { orbs.length = 0; }

// Returns true when a gem was picked up this frame.
export function updateGems(p) {
  const b = boxOf(p);
  let got = false;
  for (const g of gems) {
    if (g.taken) {
      if (!onScreen(g.x, g.y, 40, 40)) regrow(g.key, REGROW.gem);
      continue;
    }
    if (g.x + R > b.x && g.x - R < b.x + b.w && g.y + R > b.y && g.y - R < b.y + b.h) {
      take(g.key);
      got = true;
      addEnergy(ENERGY.perGem);
      burst(g.x, g.y, '#7ff5d0', 18);
    }
  }
  return got;
}

export function drawGems(ctx, time) {
  for (const g of gems) {
    if (g.taken) continue;
    const y = g.y + Math.sin(time * 3 + g.x) * 3;
    ctx.fillStyle = 'rgba(127, 245, 208, 0.25)';
    ctx.beginPath(); ctx.arc(g.x, y, R + 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3fd6a6';
    ctx.beginPath();
    ctx.moveTo(g.x, y - R); ctx.lineTo(g.x + R * 0.75, y); ctx.lineTo(g.x, y + R); ctx.lineTo(g.x - R * 0.75, y);
    ctx.fill();
    ctx.fillStyle = '#c9fff0';
    ctx.beginPath();
    ctx.moveTo(g.x, y - R + 3); ctx.lineTo(g.x + 3, y - 1); ctx.lineTo(g.x, y + 1); ctx.lineTo(g.x - 3, y - 1);
    ctx.fill();
  }
}

// Energy orbs: burst out of a defeated enemy, slow to a gentle float, and fly to the player
// when they come close. Each is worth 1 energy.
const ORB_R = 5;
const orbs = [];

export function dropEnergy(x, y, count = ENERGY.perEnemy) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (i - (count - 1) / 2) * 0.9 + (Math.random() - 0.5) * 0.4;
    const s = 110 + Math.random() * 50;
    orbs.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, age: 0, life: ENERGY.orbLife, phase: Math.random() * 6 });
  }
}

export function updateEnergyOrbs(p, dt, canCollect) {
  const b = boxOf(p);
  const px = b.x + b.w / 2, py = b.y + b.h / 2;
  for (const o of orbs) {
    o.life -= dt;
    o.age += dt;
    const ready = canCollect && o.age > ENERGY.popTime; // let them pop out visibly first
    const dx = px - o.x, dy = py - o.y, d = Math.hypot(dx, dy) || 1;
    if (ready && d < ENERGY.magnetRange) { // pulled in, faster the closer it gets
      const pull = ENERGY.magnetSpeed * (1.4 - d / ENERGY.magnetRange);
      o.vx += ((dx / d) * pull - o.vx) * Math.min(1, dt * 10);
      o.vy += ((dy / d) * pull - o.vy) * Math.min(1, dt * 10);
    } else { // drag down to a slow drift
      const k = Math.max(0, 1 - dt * 3);
      o.vx *= k; o.vy *= k;
    }
    o.x += o.vx * dt;
    o.y += o.vy * dt;
    if (ready && o.x + ORB_R > b.x && o.x - ORB_R < b.x + b.w && o.y + ORB_R > b.y && o.y - ORB_R < b.y + b.h) {
      o.life = 0;
      addEnergy(1);
      burst(o.x, o.y, '#ffe07a', 5);
    }
  }
  for (let i = orbs.length - 1; i >= 0; i--) if (orbs[i].life <= 0) orbs.splice(i, 1);
}

export function drawEnergyOrbs(ctx, time) {
  for (const o of orbs) {
    if (o.life < 4 && Math.floor(o.life * 8) % 2) continue; // blink before fading away
    const y = o.y + Math.sin(time * 4 + o.phase) * 2;
    ctx.fillStyle = 'rgba(255, 214, 90, 0.3)';
    ctx.beginPath(); ctx.arc(o.x, y, ORB_R + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffc93a';
    ctx.beginPath(); ctx.arc(o.x, y, ORB_R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath(); ctx.arc(o.x - 1.5, y - 1.5, 2, 0, Math.PI * 2); ctx.fill();
  }
}
