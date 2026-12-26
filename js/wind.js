// The celestial wind: a gale that blows down over the whole first map (and the high hunting grounds) without a pause, from one end of the world to
// the other, and shuts the way up to the celestial realm. It moves the air you're in, so it adds to however you're
// flying: a little at its lower edge, and further in more than anything can fly against, so no flying form, jump, dash
// or levitation gets through. The dragon kingdom lies right under it.
//
// Something to come (a spell, a form) will let you cross it: give the player seconds of `windproof` (they run down in
// player.js), or a form `windproof: true`. God mode has that.
//
// `wind` in the level data is the lowest row it reaches (a map without it has none). Numbers are in WIND in config.js.
import { TILE, WIND } from './config.js';

let bottom = -Infinity, inside = false; // bottom: its lower edge

export function setupWind(level) {
  bottom = level.wind === undefined ? -Infinity : level.wind * TILE;
  inside = false;
}

// How strong it is at a height: 0 below it, 1 at full force.
export const windAt = (y) => Math.max(0, Math.min(1, (bottom - y) / (WIND.depth * TILE)));

// What it makes of a body's own speed downwards, or null where there's no wind (or the body doesn't mind it).
export function inWind(p, windproof) {
  const k = windproof ? 0 : windAt(p.y - p.h / 2);
  if (k <= 0) return null;
  const vy = p.vy + WIND.speed * k * k;
  return k >= 1 ? Math.max(vy, WIND.least) : vy;
}

// A message when you first feel it, otherwise null.
export function windNote(p) {
  const k = windAt(p.y - p.h / 2);
  if (k <= 0) inside = false;
  if (k < 0.3 || inside || p.windproof > 0) return null;
  inside = true;
  return 'The celestial wind. No wings are strong enough to cross it';
}

const mod = (a, n) => ((a % n) + n) % n;

// Over everything in the world, in world coordinates: a pale haze, shreds of cloud and long streaks rushing down.
// They're laid out over the screen but move with the world, and go round only out of view.
export function drawWind(ctx, cam, viewW, viewH, time) {
  if (cam.y >= bottom) return;
  const depth = WIND.depth * TILE;
  ctx.save();
  ctx.beginPath(); ctx.rect(cam.x, cam.y, viewW, bottom - cam.y); ctx.clip();
  const g = ctx.createLinearGradient(0, bottom, 0, bottom - depth * 1.6);
  g.addColorStop(0, 'rgba(226, 222, 255, 0)'); g.addColorStop(1, 'rgba(226, 222, 255, 0.3)');
  ctx.fillStyle = g; ctx.fillRect(cam.x, cam.y, viewW, bottom - cam.y);
  const W = viewW + 320, H = viewH + 320;
  const spot = (i, vx, vy) => ({ x: cam.x - 160 + mod(i * 197.3 + time * vx - cam.x, W), y: cam.y - 160 + mod(i * 113.7 + time * vy - cam.y, H) });
  const strength = (y) => Math.max(0, Math.min(1, (bottom - y) / depth));
  for (let i = 0; i < Math.round(W * H / 26000); i++) { // shreds of cloud, torn along
    const { x, y } = spot(i, -110, 330), a = strength(y + 104) * 0.24;
    if (a <= 0) continue;
    ctx.fillStyle = `rgba(255, 250, 255, ${a})`;
    ctx.beginPath(); ctx.ellipse(x, y, 58 + (i % 4) * 16, 9 + (i % 3) * 3, 1.25, 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < Math.round(W * H / 6500); i++) {
    const fast = 620 + (i % 5) * 70, { x, y } = spot(i * 3 + 1, -fast * 0.33, fast), len = 60 + (i % 4) * 22, a = strength(y + len) * (0.3 + (i % 3) * 0.14);
    if (a <= 0) continue;
    ctx.strokeStyle = `rgba(255, 255, 255, ${a})`; ctx.lineWidth = 1.2 + (i % 3) * 0.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - len * 0.1, y + len * 0.5, x - len * 0.33, y + len); // now and then with a curl at its end
    if (i % 6 === 0) ctx.arc(x - len * 0.33 - 8, y + len, 8, 0, Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
}
