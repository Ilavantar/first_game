// Dying spills your bag, like in Minecraft: every kind of thing you carried bursts out as a stack
// where you fell, and lies there for 5 minutes (DEATH_DROP.despawn, counted only while you're on that
// map) waiting for you to come back and touch it. Stacks fall and rest on the ground, hover in water, ride on lava,
// spin slowly and glow so you can find them in the dark, and blink before they vanish.
// Trade goods that are too heavy for your bag by now stay where they are.
// Each map keeps its own stacks, so they're still there when you respawn or travel away and back.
import { DEATH_DROP, WORLD } from './config.js';
import { ITEMS, addItem, fits } from './inventory.js';
import { progress } from './progress.js';
import { itemPicture } from './forage.js';
import { boxOf, moveAndCollide } from './physics.js';
import { waterAt, looseAt, lavaAt, lavaTop, LEVEL_HEIGHT } from './level.js';
import { burst } from './effects.js';

const GRAVITY = 900;
const BOX = 12; // each stack's body, for landing on the ground
let drops = [];
const dropsByMap = new Map();

export function setupDeathDrops(mapId) {
  if (!dropsByMap.has(mapId)) dropsByMap.set(mapId, []);
  drops = dropsByMap.get(mapId);
}

const stack = (kind, n, x, y) => ({ kind, n, x, y, w: BOX, h: BOX, vx: 0, vy: 0, tiny: true, digs: looseAt(x, y), onGround: false, age: 0, life: DEATH_DROP.despawn, phase: Math.random() * 6 });

// For saves (saveGame.js): every stack still lying somewhere, as { map, kind, n, x, y, life }, and putting them back.
export const savedDrops = () => [...dropsByMap].flatMap(([map, list]) => list.map(({ kind, n, x, y, life }) => ({ map, kind, n, x, y, life })));
export function setSavedDrops(list) {
  dropsByMap.clear(); // setupDeathDrops picks up the new lists when the map loads
  for (const { map, kind, n, x, y, life } of list) {
    if (!Object.hasOwn(ITEMS, kind)) continue;
    if (!dropsByMap.has(map)) dropsByMap.set(map, []);
    dropsByMap.get(map).push({ ...stack(kind, n, x, y), life: Math.min(life, DEATH_DROP.despawn) });
  }
}

// Empties the bag onto the ground at (x, y), one stack per kind. Returns how many things fell out.
export function spillBag(x, y) {
  const kinds = Object.keys(ITEMS).filter((id) => (progress.inventory[id] ?? 0) > 0);
  let total = 0;
  kinds.forEach((kind, i) => {
    const n = progress.inventory[kind];
    progress.inventory[kind] = 0;
    total += n;
    // Fan them out upward, so they land spread around the spot instead of in one heap.
    const a = -Math.PI / 2 + (kinds.length > 1 ? (i / (kinds.length - 1) - 0.5) * 2.2 : 0) + (Math.random() - 0.5) * 0.3;
    const s = DEATH_DROP.scatter * (0.7 + Math.random() * 0.5);
    drops.push({ ...stack(kind, n, x, y), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60 });
  });
  return total;
}

// Moves the stacks and picks up the ones the player touches (canCollect: the player is alive).
// Returns what was picked up this frame as { kind: count }, or null.
export function updateDeathDrops(p, dt, canCollect) {
  if (!drops.length) return null;
  const b = boxOf(p);
  const px = b.x + b.w / 2, py = b.y + b.h / 2;
  let got = null;
  for (const d of drops) {
    d.age += dt;
    d.life -= dt;
    const cy = d.y - d.h / 2;
    const dx = px - d.x, dy = py - cy, dist = Math.hypot(dx, dy) || 1;
    const room = canCollect && d.age > DEATH_DROP.pickupDelay ? Math.min(d.n, fits(d.kind)) : 0; // trade goods may be too heavy
    const ready = room > 0;
    if (ready && dist < DEATH_DROP.magnetRange + b.h / 2) { // slide to the player
      d.vx += ((dx / dist) * 260 - d.vx) * Math.min(1, dt * 8);
      d.vy += ((dy / dist) * 260 - d.vy) * Math.min(1, dt * 8);
    } else if (lavaAt(d.x, d.y)) { // rides on top of lava, so it isn't lost
      d.vx *= Math.max(0, 1 - dt * 4); d.vy = 0;
      d.y = lavaTop(d.x, d.y);
    } else if (waterAt(d.x, cy) || (d.digs && looseAt(d.x, cy))) { // hover where it is, bobbing gently (in loose ground, if a mole fell there)
      const k = Math.max(0, 1 - dt * 3);
      d.vx *= k; d.vy *= k;
    } else {
      d.vy = Math.min(d.vy + GRAVITY * dt, 600);
      if (d.onGround) d.vx *= Math.max(0, 1 - dt * 8); // slide to a stop
    }
    moveAndCollide(d, dt);
    if (d.y > LEVEL_HEIGHT + WORLD.activeMargin) d.life = 0; // fell out of the world
    if (ready && d.x + d.w / 2 > b.x && d.x - d.w / 2 < b.x + b.w && d.y > b.y && d.y - d.h < b.y + b.h) {
      d.n -= room;
      if (!d.n) d.life = 0;
      addItem(d.kind, room);
      (got ??= {})[d.kind] = (got[d.kind] ?? 0) + room;
      burst(d.x, cy, `rgb(${ITEMS[d.kind].color})`, 10);
    }
  }
  for (let i = drops.length - 1; i >= 0; i--) if (drops[i].life <= 0) drops.splice(i, 1);
  return got;
}

export function drawDeathDrops(ctx, time) {
  const S = DEATH_DROP.size;
  for (const d of drops) {
    if (d.life < DEATH_DROP.blinkTime && Math.floor(d.life * (d.life < 5 ? 8 : 4)) % 2) continue; // blink, faster at the end
    const pic = itemPicture(d.kind);
    const cx = d.x, cy = d.y - d.h / 2 - 4 + Math.sin(time * 2.5 + d.phase) * 2.5;
    // A soft glow in the item's colour, so the stack shows up in caves and the deep sea.
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, S);
    g.addColorStop(0, `rgba(${ITEMS[d.kind].color}, 0.45)`);
    g.addColorStop(1, `rgba(${ITEMS[d.kind].color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, S, 0, Math.PI * 2); ctx.fill();
    if (!pic) continue;
    // Spins slowly, like a dropped item in Minecraft. A stack of several shows a second copy behind.
    const turn = Math.cos(time * 2 + d.phase);
    const sx = Math.max(0.15, Math.abs(turn));
    ctx.save();
    ctx.translate(cx, cy);
    if (d.n > 1) {
      ctx.globalAlpha = 0.7;
      ctx.drawImage(pic, -S / 2 * sx + 4, -S / 2 - 4, S * sx, S);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(pic, -S / 2 * sx, -S / 2, S * sx, S);
    ctx.restore();
  }
}
