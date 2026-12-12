// The level: square, block-built hills (Mario-style) on flat ground, plus water pools.
// The world is a row of columns, each TILE wide; every column has a height in tiles.
// Runs of equal-height columns become solid rectangles the player collides with.

export const TILE = 32;
export const COLS = 100;
export const LEVEL_WIDTH = COLS * TILE;
export const VIEW_HEIGHT = 360; // world units visible vertically
const BASE = 320;              // top of the flat ground (y grows downward)
const BOTTOM = BASE + 1200;    // solids reach far below the screen

// Hills: [first column, width in columns, height in tiles]. Overlaps keep the taller height.
const HILLS = [
  [10, 4, 1],
  [19, 3, 2],
  // staircase up and down
  [29, 2, 1], [31, 2, 2], [33, 3, 3], [36, 2, 2], [38, 2, 1],
  [48, 6, 1], [50, 2, 2],
  [60, 2, 3],
  [68, 5, 2],
  [79, 2, 1], [81, 2, 2], [83, 4, 3],
];

// Pools: [first column, width in columns, depth in tiles]. The pit is dug into the
// ground and filled with water up to a little below the brim.
const POOLS = [
  [41, 7, 5],
];
const WATER_GAP = 10; // distance from the ground line down to the water surface

const heights = new Array(COLS).fill(0);
for (const [c, w, h] of HILLS) for (let i = c; i < c + w; i++) heights[i] = Math.max(heights[i], h);
for (const [c, w, d] of POOLS) for (let i = c; i < c + w; i++) heights[i] = -d;

export const water = POOLS.map(([c, w, d]) => ({
  x: c * TILE, y: BASE + WATER_GAP, w: w * TILE, h: d * TILE - WATER_GAP,
}));

// The water body containing point (x, y), or null.
export function waterAt(x, y) {
  for (const r of water) if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r;
  return null;
}

// Merge equal-height neighbours into rectangles.
export const solids = [];
for (let c = 0; c < COLS;) {
  let e = c;
  while (e < COLS && heights[e] === heights[c]) e++;
  const top = BASE - heights[c] * TILE;
  solids.push({ x: c * TILE, y: top, w: (e - c) * TILE, h: BOTTOM - top });
  c = e;
}

// Top surface y of the ground at world x.
export function groundTop(x) {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor(x / TILE)));
  return BASE - heights[c] * TILE;
}

export function isSolid(x, y) {
  if (x < 0 || x >= LEVEL_WIDTH) return true;
  return y >= groundTop(x);
}

// Enemies circle in place. Each orbit dips to about chest height above the ground
// below it, without cutting into nearby blocks.
const ENEMY_SPOTS = [
  { x: 520, r: 45 }, { x: 850, r: 50 }, { x: 1380, r: 55 },
  { x: 1760, r: 50 }, { x: 2350, r: 50 }, { x: 2900, r: 50 },
];
export const ENEMY_SPAWNS = ENEMY_SPOTS.map(({ x, r }) => {
  let minTop = Infinity;
  for (let sx = x - r - 14; sx <= x + r + 14; sx += 8) minTop = Math.min(minTop, groundTop(sx));
  const lowest = Math.min(groundTop(x) - 20, minTop - 10);
  return { x, y: lowest - r, r };
});

export const PLAYER_START = { x: 3 * TILE, y: BASE };

export function drawLevel(ctx, cam, viewW, viewH) {
  // Sky
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  g.addColorStop(0, '#24305a');
  g.addColorStop(1, '#5a4a78');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, viewH);
  const skyOffset = -cam.y; // screen-space shift when extra sky is shown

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
    // Raised blocks
    for (let row = 0; row < heights[c]; row++) {
      const y = BASE - (row + 1) * TILE;
      ctx.fillStyle = '#6e4526';
      ctx.fillRect(x, y, TILE, TILE);
      ctx.fillStyle = '#a8703f';
      ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
      ctx.fillStyle = '#7d5030';
      ctx.fillRect(x + 7, y + 9, 4, 4);
      ctx.fillRect(x + 20, y + 19, 4, 4);
    }
    // Grass on whatever is the top of this column (not at the bottom of a pool)
    if (heights[c] >= 0) {
      ctx.fillStyle = '#6fbf5a';
      ctx.fillRect(x, top - 2, TILE, 6);
    }
  }

  // Level edge walls
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(-400, cam.y - 10, 400, viewH + 20);
  ctx.fillRect(LEVEL_WIDTH, cam.y - 10, 400, viewH + 20);
  ctx.restore();
}

// Drawn after the player so the player shows through the water.
export function drawWater(ctx, time) {
  for (const r of water) {
    ctx.fillStyle = 'rgba(60, 140, 220, 0.55)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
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
