// What digging looks like: the tunnel behind a mole, which falls in again after a moment, the soil it throws up, and
// its nose for loose ground, which shows it through the dark. How moles dig is in forms/digger.js.
import { TILE, looseAt } from './level.js';
import { formOf } from './player.js';
import { burst } from './effects.js';
import { view } from './view.js';

const LASTS = 1.6;  // seconds until a stretch of tunnel has closed up
const SENSE = 420;  // how far off a mole smells loose ground
let holes = [];     // { x, y, r, t }
let gone = 0;       // how far it has dug since the last crumbs flew

export function clearTunnels() { holes = []; }

export function updateTunnels(p, dt) {
  for (const h of holes) h.t += dt;
  holes = holes.filter((h) => h.t < LASTS);
  if (!p.digging) return;
  const x = p.x, y = p.y - p.h / 2, last = holes[holes.length - 1];
  if (!last || Math.hypot(last.x - x, last.y - y) > 7) holes.push({ x, y, r: Math.min(p.w, p.h) / 2 + 5, t: 0 });
  else last.t = 0;
  gone += Math.hypot(p.vx, p.vy) * dt;
  if (gone > 26) { gone = 0; burst(x + Math.sign(p.vx) * p.w * 0.4, y + Math.sign(p.vy) * p.h * 0.4, '#a08058', 3); }
}

// Drawn over the tiles, under the player.
export function drawTunnels(ctx) {
  if (!holes.length) return;
  ctx.save();
  ctx.beginPath(); // only loose ground can be dug: never draw over firm rock
  const c0 = Math.floor(Math.min(...holes.map((h) => h.x - h.r)) / TILE), c1 = Math.floor(Math.max(...holes.map((h) => h.x + h.r)) / TILE);
  const r0 = Math.floor(Math.min(...holes.map((h) => h.y - h.r)) / TILE), r1 = Math.floor(Math.max(...holes.map((h) => h.y + h.r)) / TILE);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (looseAt((c + 0.5) * TILE, (r + 0.5) * TILE)) ctx.rect(c * TILE, r * TILE, TILE, TILE);
  ctx.clip();
  for (const [grow, color] of [[3, '#4a3624'], [0, '#1c151a']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const h of holes) {
      const r = (h.r + grow) * Math.min(1, (1 - h.t / LASTS) * 1.6);
      if (r > 1) { ctx.moveTo(h.x + r, h.y); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); }
    }
    ctx.fill();
  }
  ctx.restore();
}

// Drawn over the dark: glints in the loose ground round a mole, brighter the nearer.
export function drawMoleSense(ctx, p, time) {
  if (!formOf(p).digs) return;
  const y = p.y - p.h / 2;
  const c0 = Math.floor(Math.max(view.x, p.x - SENSE) / TILE), c1 = Math.floor(Math.min(view.x + view.w, p.x + SENSE) / TILE);
  const r0 = Math.floor(Math.max(view.y, y - SENSE) / TILE), r1 = Math.floor(Math.min(view.y + view.h, y + SENSE) / TILE);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const x = (c + 0.5) * TILE, ty = (r + 0.5) * TILE;
      if (!looseAt(x, ty)) continue;
      const a = 1 - Math.hypot(x - p.x, ty - y) / SENSE;
      if (a <= 0) continue;
      const k = 0.6 + 0.4 * Math.sin(time * 2.4 + c * 1.7 + r * 2.3);
      ctx.fillStyle = `rgba(255, 214, 150, ${0.13 * a})`; ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
      ctx.fillStyle = `rgba(255, 228, 170, ${0.75 * a * k})`; ctx.fillRect(x - 9 + (c * 7) % 17, ty - 9 + (r * 5) % 17, 2.5, 2.5);
    }
  }
}
