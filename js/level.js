// Builds the playable level from level data (see levels/meadow.js) and draws it.
// The ground is a row of columns, each TILE wide, with a height in blocks.
// Runs of equal-height columns become solid rectangles; sky platforms are extra solids.

import { TILE, VIEW_HEIGHT } from './config.js';
import LEVEL from './levels/meadow.js';

export { TILE, VIEW_HEIGHT };
export const COLS = LEVEL.cols;
export const LEVEL_WIDTH = COLS * TILE;
export const BASE = 320;       // top of the flat ground (y grows downward)
const BOTTOM = BASE + 1200;    // solids reach far below the screen
const WATER_GAP = 10;          // distance from the ground line down to the water surface

const heights = new Array(COLS).fill(0);
for (const [c, w, h] of LEVEL.hills) for (let i = c; i < c + w; i++) heights[i] = Math.max(heights[i], h);
for (const [c, w, d] of LEVEL.pools) for (let i = c; i < c + w; i++) heights[i] = -d;
// Tunnels: an open gap [top y, bottom y] inside a column's solid ground.
const gaps = new Array(COLS).fill(null);
for (const [c, w, top, bottom] of LEVEL.tunnels ?? []) {
  for (let i = c; i < c + w; i++) gaps[i] = [BASE + top * TILE, BASE + bottom * TILE];
}

// World y of a height given in blocks above the ground line.
export const heightY = (h) => BASE - h * TILE;

// Water rectangles. `open` means the surface is open to the air (it gets waves).
export const water = [
  ...LEVEL.pools.map(([c, w, d]) => ({
    x: c * TILE, y: BASE + WATER_GAP, w: w * TILE, h: d * TILE - WATER_GAP, open: true,
  })),
  ...(LEVEL.tunnels ?? []).map(([c, w, top, bottom]) => ({
    x: c * TILE, y: BASE + top * TILE, w: w * TILE, h: (bottom - top) * TILE, open: false,
  })),
];

// The water body containing point (x, y), or null.
export function waterAt(x, y) {
  for (const r of water) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r;
  return null;
}

export const platforms = LEVEL.platforms.map(([c, w, h]) => ({
  x: c * TILE, y: BASE - h * TILE, w: w * TILE, h: TILE,
}));

// Every solid rectangle: merged ground columns (split around tunnels), then sky platforms.
export const solids = [];
const sameColumn = (a, b) => heights[a] === heights[b] && String(gaps[a]) === String(gaps[b]);
for (let c = 0; c < COLS;) {
  let e = c;
  while (e < COLS && sameColumn(e, c)) e++;
  const top = BASE - heights[c] * TILE, x = c * TILE, w = (e - c) * TILE, g = gaps[c];
  if (g) {
    solids.push({ x, y: top, w, h: g[0] - top });
    solids.push({ x, y: g[1], w, h: BOTTOM - g[1] });
  } else {
    solids.push({ x, y: top, w, h: BOTTOM - top });
  }
  c = e;
}
solids.push(...platforms);

// Top surface y of the ground (ignoring sky platforms) at world x.
export function groundTop(x) {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor(x / TILE)));
  return BASE - heights[c] * TILE;
}

export function isSolid(x, y) {
  if (x < 0 || x >= LEVEL_WIDTH) return true;
  const g = gaps[Math.floor(x / TILE)];
  if (y >= groundTop(x) && !(g && y >= g[0] && y < g[1])) return true;
  for (const s of platforms) if (x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) return true;
  return false;
}

// Enemy orbit centres: low enough to threaten, high enough to clear nearby blocks.
export const ENEMY_SPAWNS = LEVEL.enemies.map(({ x, r }) => {
  let minTop = Infinity;
  for (let sx = x - r - 14; sx <= x + r + 14; sx += 8) minTop = Math.min(minTop, groundTop(sx));
  const lowest = Math.min(groundTop(x) - 20, minTop - 10, BASE - 20); // over water, stay above it
  return { x, y: lowest - r, r };
});

export const GEM_SPAWNS = LEVEL.gems.map(([c, h]) => ({ x: c * TILE, y: BASE - h * TILE + TILE / 2 }));

export const PLAYER_START = { x: LEVEL.start.col * TILE, y: BASE };

export function drawLevel(ctx, cam, viewW, viewH) {
  // Sky: darker the higher the camera goes.
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  const high = Math.max(0, Math.min(1, -cam.y / 500));
  g.addColorStop(0, high > 0 ? mix('#24305a', '#0e1430', high) : '#24305a');
  g.addColorStop(1, '#5a4a78');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, viewH);
  const skyOffset = -cam.y; // screen-space shift when extra sky is shown

  // Faint stars, drifting slowly with the camera.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) {
    const sx = ((i * 97.3 - cam.x * 0.1) % (viewW + 40) + viewW + 40) % (viewW + 40) - 20;
    const sy = skyOffset * 0.3 + ((i * 53.7) % 260) - 140;
    if (sy < viewH) ctx.fillRect(sx, sy, 2, 2);
  }

  // Distant parallax hills
  ctx.fillStyle = '#3a3a66';
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let sx = 0; sx <= viewW + 20; sx += 20) {
    const wx = sx + cam.x * 0.4;
    ctx.lineTo(sx, skyOffset + 230 + Math.sin(wx * 0.006) * 30 + Math.sin(wx * 0.017) * 12);
  }
  ctx.lineTo(viewW, viewH);
  ctx.fill();

  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawTrees(ctx, cam, viewW);
  const c0 = Math.max(0, Math.floor(cam.x / TILE));
  const c1 = Math.min(COLS - 1, Math.ceil((cam.x + viewW) / TILE));
  const yBottom = cam.y + viewH;
  for (let c = c0; c <= c1; c++) {
    const x = c * TILE;
    const top = BASE - heights[c] * TILE;
    // Earth below the base line (or below the pit floor)
    ctx.fillStyle = '#4a3a2c';
    ctx.fillRect(x, Math.max(BASE, top), TILE, yBottom - Math.max(BASE, top));
    if (heights[c] < 0) {
      ctx.fillStyle = '#3a2d22'; // pit floor
      ctx.fillRect(x, top, TILE, 6);
    }
    const g = gaps[c];
    if (g) {
      ctx.fillStyle = '#1e2433'; // tunnel: dark rock behind the water
      ctx.fillRect(x, g[0], TILE, g[1] - g[0]);
      ctx.fillStyle = '#3a2d22';
      ctx.fillRect(x, g[1], TILE, 6);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(x, g[0] - 4, TILE, 4);
    }
    // Raised blocks
    for (let row = 0; row < heights[c]; row++) drawBlock(ctx, x, BASE - (row + 1) * TILE);
    // Grass on whatever is the top of this column (not at the bottom of a pool)
    if (heights[c] >= 0) {
      ctx.fillStyle = '#6fbf5a';
      ctx.fillRect(x, top - 2, TILE, 6);
    }
  }

  // Sky platforms: pale floating stone with a mossy top and a soft glow underneath.
  for (const s of platforms) {
    if (s.x > cam.x + viewW || s.x + s.w < cam.x) continue;
    ctx.fillStyle = 'rgba(160, 200, 255, 0.12)';
    ctx.fillRect(s.x + 4, s.y + s.h, s.w - 8, 6);
    for (let x = s.x; x < s.x + s.w; x += TILE) {
      ctx.fillStyle = '#5b6480';
      ctx.fillRect(x, s.y, TILE, TILE);
      ctx.fillStyle = '#8f9bc0';
      ctx.fillRect(x + 2, s.y + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#6c7697';
      ctx.fillRect(x + 8, s.y + 12, 4, 4);
      ctx.fillRect(x + 21, s.y + 20, 4, 4);
    }
    ctx.fillStyle = '#7fcf8a';
    ctx.fillRect(s.x, s.y - 2, s.w, 5);
  }

  // Level edge walls
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(-400, cam.y - 10, 400, viewH + 20);
  ctx.fillRect(LEVEL_WIDTH, cam.y - 10, 400, viewH + 20);
  ctx.restore();
}

function drawBlock(ctx, x, y) {
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#a8703f';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = '#7d5030';
  ctx.fillRect(x + 7, y + 9, 4, 4);
  ctx.fillRect(x + 20, y + 19, 4, 4);
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// Forest trees, behind everything else in the world. Two layers: a dim one further back.
const TREES = (LEVEL.trees ?? []).map(([c, size]) => ({ x: c * TILE, size }));
function drawTrees(ctx, cam, viewW) {
  for (const back of [true, false]) {
    for (const t of TREES) {
      const x = t.x + (back ? TILE * 1.3 : 0);
      if (x < cam.x - 120 || x > cam.x + viewW + 120) continue;
      const s = back ? t.size * 0.8 + 0.4 : t.size;
      const ground = groundTop(x);
      const trunkH = 30 + s * 22, r = 18 + s * 9;
      ctx.fillStyle = back ? '#2c2a3a' : '#4a3326';
      ctx.fillRect(x - 3 - s, ground - trunkH, 6 + s * 2, trunkH);
      ctx.fillStyle = back ? '#23384a' : '#2f6b45';
      const cy = ground - trunkH - r * 0.4;
      ctx.beginPath();
      ctx.arc(x, cy, r, 0, Math.PI * 2);
      ctx.arc(x - r * 0.7, cy + r * 0.45, r * 0.7, 0, Math.PI * 2);
      ctx.arc(x + r * 0.7, cy + r * 0.45, r * 0.7, 0, Math.PI * 2);
      ctx.fill();
      if (!back) {
        ctx.fillStyle = '#3f8a57';
        ctx.beginPath();
        ctx.arc(x - r * 0.25, cy - r * 0.3, r * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// Drawn after the player so the player shows through the water. Deeper water is darker.
export function drawWater(ctx, time) {
  for (const r of water) {
    const g = ctx.createLinearGradient(0, BASE, 0, BASE + 10 * TILE);
    g.addColorStop(0, 'rgba(60, 140, 220, 0.55)');
    g.addColorStop(1, 'rgba(20, 50, 120, 0.78)');
    ctx.fillStyle = g;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    if (!r.open) continue;
    // Wavy bright surface line
    ctx.strokeStyle = 'rgba(190, 230, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = r.x; x <= r.x + r.w; x += 4) {
      const y = r.y + Math.sin(x * 0.08 + time * 3) * 1.5;
      if (x === r.x) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
