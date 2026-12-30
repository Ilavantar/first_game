// The world: a 2D grid of tiles built from level data (see levels/), plus drawing.
//
// Everything that asks about the world (collision, water, drawing) only looks at the tiles
// near the point or box it cares about, so the cost stays the same however big the map grows.
//
// Only one map is loaded at a time. loadLevel(data) swaps it: the exported values below are
// live bindings, so every module that imports them sees the new map at once.

import { TILE } from './config.js';
import { stamp } from './sprites.js';

export { TILE };
export let LEVEL = null;
export let ROWS = 0, COLS = 0, LEVEL_WIDTH = 0, LEVEL_HEIGHT = 0;
export let HORIZON_Y = 0; // usual ground level, for the background
export let ENEMY_SPAWNS = [], GEM_SPAWNS = [], PLAYER_START = { x: 0, y: 0 };
const WATER_GAP = 10; // open water sits this far below the top of its tile

// Tile kinds.
const AIR = 0, CAVE = 1, EARTH = 2, BLOCK = 3, STONE = 4, WATER = 5, CAVE_WATER = 6, BURROW = 7, SKYSTONE = 8, PLATE = 9, RUIN = 10, NACRE = 11, DWARF = 14, LAVA = 15, ABYSS = 16, DEEP = 17, THUNDER = 18, KEEP = 30, ISLE = 31, LOOSE = 37, GATE = 38;
const WOOD = 32, LEAVES = 33, DECK = 34, HOLLOW = 35, CROWN = 36; // the great tree (giantTree.js draws them)
const SOUL = 12, ROOF = 13, VEIL = 20; // VEIL + n: the veil of the soul palace's layer n (see levels/soul.js)
const KIND = {
  '.': AIR, ',': CAVE, '#': EARTH, B: BLOCK, '=': STONE, '~': WATER, w: CAVE_WATER, m: BURROW, S: SKYSTONE, P: PLATE, R: RUIN, C: NACRE, D: DWARF, L: LAVA, V: ABYSS, O: DEEP, T: THUNDER, K: KEEP, H: ISLE, g: LOOSE, G: GATE,
  W: WOOD, F: LEAVES, J: DECK, h: HOLLOW, l: CROWN,
  A: SOUL, 2: VEIL + 2, 3: VEIL + 3, 4: VEIL + 4,
};
let tiles = new Uint8Array(0);
let surfaceOf = [];
let SKY = null; // the map's sky colours
let TREES = [];
let deepBackdrop = null; // draws what's far off in the dark water of the abyss (see setDeepBackdrop)
let caveBackdrop = null; // draws a far wall behind a cave, over its flat dark (see setCaveBackdrop)
let highBackdrop = null; // tints the sky, high up (see setHighBackdrop)
let backdrop = null; // draws a map's own far background instead of the hills (see setBackdrop)
let farBackdrop = null; // something huge on the horizon, behind the hills (see setFarBackdrop)
let treePainter = null; // draws the great tree and its tiles (see setTreePainter)
let gatesOpen = false; // whether the gates of the sea passage stand open (see setGates)
let veilLayers = 1;  // the soul palace's awakened layers: a veil into a layer past these is a wall

// A map's own far background, drawn over the sky in place of the hills: fn(ctx, cam, viewW, viewH, lift), or null.
export function setBackdrop(fn) { backdrop = fn; }
// Something to see at the back of a great cave (the dwarven city's far walls): fn(ctx, cam, viewW, viewH), or null.
export function setCaveBackdrop(fn) { caveBackdrop = fn; }
// The far sky of the high skies (dragonKingdom.js), over the hills: fn(ctx, cam, viewW, viewH), or null.
export function setHighBackdrop(fn) { highBackdrop = fn; }
// What's far off behind the water of the abyss (abyss.js): fn(ctx, cam, viewW, viewH), or null.
export function setDeepBackdrop(fn) { deepBackdrop = fn; }
// Something huge on the horizon, behind the hills (the great tree, giantTree.js): fn(ctx, cam, viewW, viewH, lift), or null.
export function setFarBackdrop(fn) { farBackdrop = fn; }
// The great tree, with every tile it's made of, in world coordinates, behind the ordinary trees: fn(ctx), or null.
export function setTreePainter(fn) { treePainter = fn; }
// How many layers of the soul palace are awake (see soulLayers() in buildings.js): veils into them open.
export function setVeilLayers(n) {
  veilLayers = n;
  for (const t of TREES) delete t.backGround; // the ground under a back tree may have changed
}

// Opens or shuts the gates of the sea passage (`G` tiles, see seaGates.js): shut they're solid, open they're cave water.
export function setGates(open) {
  if (open === gatesOpen) return;
  gatesOpen = open;
  LEVEL.map.forEach((row, r) => {
    for (let c = row.indexOf('G'); c >= 0; c = row.indexOf('G', c + 1)) tiles[r * COLS + c] = open ? CAVE_WATER : GATE;
  });
  buildWater();
}

// Default sky: [top, top when the camera is high up, bottom, far hills].
const DEFAULT_SKY = ['#24305a', '#0e1430', '#5a4a78', '#3a3a66'];

export function loadLevel(data) {
  LEVEL = data;
  ROWS = data.map.length;
  COLS = data.map[0].length;
  LEVEL_WIDTH = COLS * TILE;
  LEVEL_HEIGHT = ROWS * TILE;
  HORIZON_Y = data.horizon * TILE;
  SKY = data.sky ?? DEFAULT_SKY;
  for (const [i, row] of data.map.entries()) {
    if (row.length !== COLS) throw new Error(`${data.name}: map row ${i} has ${row.length} tiles, expected ${COLS}`);
  }
  tiles = new Uint8Array(COLS * ROWS);
  data.map.forEach((row, r) => {
    for (let c = 0; c < COLS; c++) {
      const k = KIND[row[c]];
      if (k === undefined) throw new Error(`${data.name}: unknown map tile '${row[c]}' at column ${c}, row ${r}`);
      tiles[r * COLS + c] = k === GATE && gatesOpen ? CAVE_WATER : k;
    }
  });
  buildWater();
  gradients.clear();
  TREES = (data.trees ?? []).map(([c, r, size, layer]) => ({ x: c * TILE, ground: r * TILE, size, backOnly: layer === 'back' }));
  // Spawns, in world units. Data positions are in tiles.
  ENEMY_SPAWNS = (data.enemies ?? []).map(([c, r, radius, kind]) => ({ x: c * TILE, y: r * TILE, r: radius, kind: kind ?? 'bat' }));
  GEM_SPAWNS = (data.gems ?? []).map(([c, r]) => ({ x: c * TILE, y: r * TILE }));
  PLAYER_START = { x: data.start[0] * TILE, y: data.start[1] * TILE };
}

// Outside the map: rock to the sides and below, sky above.
function tileAt(c, r) {
  if (c < 0 || c >= COLS || r >= ROWS) return EARTH;
  if (r < 0) return LEVEL.roof ? ROOF : AIR;
  return tiles[r * COLS + c];
}
// A burrow (tiny tunnel) is solid for every body except a tiny one (mouse form), which can
// run along the gap at its bottom (see solidsIn).
export const BURROW_GAP = 12; // height of the tunnel inside a burrow tile
const isVeil = (k) => k > VEIL && k < KEEP;
const isTreeKind = (k) => k >= WOOD && k <= DECK;
const isSolidKind = (k) => k === EARTH || k === BLOCK || k === STONE || k === BURROW || k === SKYSTONE || k === PLATE || k === RUIN || k === NACRE || k === DWARF || k === ABYSS || k === DEEP ||
  k === THUNDER || k === KEEP || k === ISLE || k === LOOSE || k === GATE || isTreeKind(k) ||
  k === SOUL || k === ROOF || (isVeil(k) && k - VEIL > veilLayers);
const isHidden = (k) => k === ROOF || k === GATE || isVeil(k); // solid (or not) but never drawn: the veils and gates draw themselves (soul.js, seaGates.js)
const isWaterKind = (k) => k === WATER || k === CAVE_WATER;
const isOpenKind = (k) => k === AIR || k === CAVE || k === HOLLOW || k === CROWN;
// What the map's text has at a tile, for whoever draws tiles of their own.
export const letterAt = (c, r) => (c < 0 || c >= COLS || r >= ROWS ? '#' : r < 0 ? '.' : LEVEL.map[r][c]);

// Water: each water tile knows the y of the surface above it (the top of its water column,
// a little lower when that top is open to the air). waterAt returns { y: surface } or null.
function buildWater() {
  const surfaces = new Map(); // surface y -> shared { y } object
  surfaceOf = new Array(COLS * ROWS);
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      if (!isWaterKind(tileAt(c, r))) continue;
      const top = r === 0 || !isWaterKind(tileAt(c, r - 1)) ? r : null;
      if (top === null) { surfaceOf[r * COLS + c] = surfaceOf[(r - 1) * COLS + c]; continue; }
      const y = top * TILE + (isOpenKind(tileAt(c, top - 1)) ? WATER_GAP : 0);
      if (!surfaces.has(y)) surfaces.set(y, { y, open: y !== top * TILE }); // open: to the air, not under rock
      surfaceOf[r * COLS + c] = surfaces.get(y);
    }
  }
}

// The water at point (x, y) as { y: surface y, open: whether there's air over it }, or null.
export function waterAt(x, y) {
  const c = Math.floor(x / TILE), r = Math.floor(y / TILE);
  if (c < 0 || c >= COLS || r < 0 || r >= ROWS || !isWaterKind(tiles[r * COLS + c])) return null;
  const s = surfaceOf[r * COLS + c];
  return y >= s.y ? s : null;
}

// Is there lava at (x, y)? Its surface lies a little below the top of its tile.
const LAVA_GAP = 8;
export function lavaAt(x, y) {
  const c = Math.floor(x / TILE), r = Math.floor(y / TILE);
  return tileAt(c, r) === LAVA && (tileAt(c, r - 1) === LAVA || y >= r * TILE + LAVA_GAP);
}
// The y of the surface of the lava at (x, y).
export function lavaTop(x, y) {
  const c = Math.floor(x / TILE);
  let r = Math.floor(y / TILE);
  while (tileAt(c, r - 1) === LAVA) r--;
  return r * TILE + LAVA_GAP;
}

// Loose ground (`g` tiles): solid, except for a body that digs (the moles, see forms/digger.js).
export const looseAt = (x, y) => tileAt(Math.floor(x / TILE), Math.floor(y / TILE)) === LOOSE;
// Does a box { x, y, w, h } reach into any?
export function looseIn(box) {
  const eps = 0.01;
  const c1 = Math.floor((box.x + box.w - eps) / TILE), r1 = Math.floor((box.y + box.h - eps) / TILE);
  for (let r = Math.floor((box.y + eps) / TILE); r <= r1; r++) {
    for (let c = Math.floor((box.x + eps) / TILE); c <= c1; c++) if (tileAt(c, r) === LOOSE) return true;
  }
  return false;
}

export function isSolid(x, y) {
  if (x < 0 || x >= LEVEL_WIDTH) return true;
  return isSolidKind(tileAt(Math.floor(x / TILE), Math.floor(y / TILE)));
}

// The solid tiles overlapping a box { x, y, w, h } (top-left corner), as rectangles.
// For a tiny body, a burrow tile is only solid above its tunnel. For one that's digging, loose ground isn't solid at all.
export function solidsIn(box, tiny = false, digs = false) {
  const out = [];
  const c0 = Math.floor(box.x / TILE), c1 = Math.floor((box.x + box.w) / TILE);
  const r0 = Math.floor(box.y / TILE), r1 = Math.floor((box.y + box.h) / TILE);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const k = tileAt(c, r);
      if (digs && k === LOOSE) continue;
      if (tiny && k === BURROW) out.push({ x: c * TILE, y: r * TILE, w: TILE, h: TILE - BURROW_GAP });
      else if (isSolidKind(k)) out.push({ x: c * TILE, y: r * TILE, w: TILE, h: TILE });
    }
  }
  return out;
}

export function drawLevel(ctx, cam, viewW, viewH) {
  // Sky: darker the higher the camera goes above the usual ground view.
  const lift = HORIZON_Y - 320 - cam.y; // how far above the usual view the camera is
  const g = ctx.createLinearGradient(0, 0, 0, viewH);
  const high = Math.max(0, Math.min(1, lift / 500));
  g.addColorStop(0, high > 0 ? mix(SKY[0], SKY[1], high) : SKY[0]);
  g.addColorStop(1, SKY[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewW, viewH);

  // Faint stars, drifting slowly with the camera.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) {
    const sx = ((i * 97.3 - cam.x * 0.1) % (viewW + 40) + viewW + 40) % (viewW + 40) - 20;
    const sy = lift * 0.3 + ((i * 53.7) % 260) - 140;
    if (sy < viewH) ctx.fillRect(sx, sy, 2, 2);
  }

  if (backdrop) backdrop(ctx, cam, viewW, viewH, lift);
  else { farBackdrop?.(ctx, cam, viewW, viewH, lift); drawHills(ctx, cam, viewW, viewH, lift); }
  highBackdrop?.(ctx, cam, viewW, viewH);

  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const c0 = Math.max(0, Math.floor(cam.x / TILE)), c1 = Math.min(COLS - 1, Math.floor((cam.x + viewW) / TILE));
  const r0 = Math.floor(cam.y / TILE), r1 = Math.floor((cam.y + viewH) / TILE);

  if (data().deep) drawDeep(ctx, cam, viewW, viewH);
  deepBackdrop?.(ctx, cam, viewW, viewH);
  // Cave backgrounds first, so trees and tiles go on top.
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const k = tileAt(c, r);
      if (k === CAVE || k === CAVE_WATER || k === LAVA || k === GATE) {
        ctx.fillStyle = '#1e2433';
        ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
        if (isSolidKind(tileAt(c, r - 1))) { ctx.fillStyle = '#2b2230'; ctx.fillRect(c * TILE, r * TILE, TILE, 4); }
      }
    }
  }
  caveBackdrop?.(ctx, cam, viewW, viewH);
  treePainter?.(ctx);
  drawTrees(ctx, cam, viewW, viewH);
  drawClouds(ctx, c0, c1, r0, r1);
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const k = tileAt(c, r);
      if (!isSolidKind(k) || isHidden(k)) continue;
      const x = c * TILE, y = r * TILE, above = tileAt(c, r - 1);
      if (k === STONE) { drawStone(ctx, x, y, above); continue; }
      if (k === SKYSTONE) { drawSkyStone(ctx, c, r, x, y); continue; }
      if (k === PLATE) { drawPlate(ctx, c, r, x, y); continue; }
      if (k === RUIN) { drawRuin(ctx, c, r, x, y); continue; }
      if (k === NACRE) { drawNacre(ctx, c, r, x, y); continue; }
      if (k === DWARF) { drawDwarfStone(ctx, c, r, x, y); continue; }
      if (k === ABYSS) { drawAbyssRock(ctx, c, r, x, y); continue; }
      if (k === DEEP) { drawDeepStone(ctx, c, r, x, y); continue; }
      if (k === THUNDER || isTreeKind(k)) continue; // drawClouds, giantTree.js
      if (k === KEEP) { drawKeepStone(ctx, c, r, x, y); continue; }
      if (k === SOUL) { drawSoulStone(ctx, c, r, x, y); continue; }
      if (k === BURROW) { drawBurrow(ctx, x, y, isOpenKind(tileAt(c - 1, r)), isOpenKind(tileAt(c + 1, r))); continue; }
      if (k === BLOCK) drawBlock(ctx, x, y);
      else if (k === LOOSE) drawLoose(ctx, c, r, x, y);
      else drawEarth(ctx, c, r, x, y);
      if (k === ISLE) drawIsleUnderside(ctx, c, r, x, y);
      if (above === AIR) { ctx.fillStyle = '#6fbf5a'; ctx.fillRect(x, y - 2, TILE, 6); } // grass
      else if (above === CAVE) { ctx.fillStyle = '#5a4c44'; ctx.fillRect(x, y, TILE, 5); } // bare rock floor of a cave
      else if (isWaterKind(above)) { ctx.fillStyle = '#3a2d22'; ctx.fillRect(x, y, TILE, 6); } // lake bed
    }
  }

  // World edge walls
  ctx.fillStyle = '#2a2236';
  ctx.fillRect(-400, cam.y - 10, 400, viewH + 20);
  ctx.fillRect(LEVEL_WIDTH, cam.y - 10, 400, viewH + 20);
  ctx.restore();
}

// Distant parallax hills
function drawHills(ctx, cam, viewW, viewH, lift) {
  ctx.fillStyle = SKY[3];
  ctx.beginPath();
  ctx.moveTo(0, viewH);
  for (let sx = 0; sx <= viewW + 20; sx += 20) {
    const wx = sx + cam.x * 0.4;
    ctx.lineTo(sx, lift + 230 + Math.sin(wx * 0.006) * 30 + Math.sin(wx * 0.017) * 12);
  }
  ctx.lineTo(viewW, viewH);
  ctx.fill();
}

const data = () => LEVEL ?? {};

// The deep sea: below the old sea floor the water grows darker and darker, hiding the sky and
// hills behind it. `deep` in the level data is [row where it starts to darken, row where it's darkest].
function drawDeep(ctx, cam, viewW, viewH) {
  const [from, to] = data().deep, y0 = from * TILE;
  if (cam.y + viewH < y0) return;
  let g = gradients.get('deep');
  if (!g) {
    g = ctx.createLinearGradient(0, y0, 0, to * TILE);
    g.addColorStop(0, 'rgba(6, 18, 40, 0)');
    g.addColorStop(0.25, 'rgba(6, 18, 40, 0.9)');
    g.addColorStop(1, '#01040c');
    gradients.set('deep', g);
  }
  ctx.fillStyle = g;
  const top = Math.max(y0, cam.y);
  ctx.fillRect(cam.x, top, viewW, cam.y + viewH - top);
}

// The sea people's nacre stone, dim in the deep: mother-of-pearl blocks with a shimmering band of colour,
// a scalloped rim where a terrace meets the water, and little shells set into it.
function drawNacre(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = !isSolidKind(tileAt(c, r - 1));
  const left = !isSolidKind(tileAt(c - 1, r)), right = !isSolidKind(tileAt(c + 1, r));
  ctx.fillStyle = '#3e4468'; ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#545c84'; ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
  ctx.fillStyle = ['#6a6a98', '#5a7894', '#6e6a8c'][h % 3]; // pearly sheen
  ctx.fillRect(x + 1, y + 6 + (h >> 4) % 14, TILE - 2, 4);
  ctx.fillStyle = '#464c74'; ctx.fillRect(x + (r % 2 ? 0 : 15), y + 1, 1.5, TILE - 2); // block joints
  if (h % 5 === 0) { // a shell set into the stone
    const sx = x + 8 + (h >> 7) % 16, sy = y + 14 + (h >> 11) % 10;
    ctx.fillStyle = '#8a86a8';
    ctx.beginPath(); ctx.arc(sx, sy, 4, Math.PI, 0); ctx.lineTo(sx, sy + 3); ctx.fill();
  }
  if (top) {
    ctx.fillStyle = '#8a90b8'; ctx.fillRect(x, y, TILE, 5);
    ctx.fillStyle = '#4aa0a8'; ctx.fillRect(x, y + 5, TILE, 2);
    ctx.fillStyle = '#8a90b8'; // scalloped rim
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 4 + i * 8, y + 7, 4, 0, Math.PI); ctx.fill(); }
  }
  for (const [open, ex] of [[left, x], [right, x + TILE - 3]]) {
    if (open) { ctx.fillStyle = '#30365a'; ctx.fillRect(ex, y, 3, TILE); }
  }
}

// The rock of the abyss: black basalt, cracked into columns, with a cold sheen where it meets the water and
// now and then a speck of something that glints.
function drawAbyssRock(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = !isSolidKind(tileAt(c, r - 1)), bottom = !isSolidKind(tileAt(c, r + 1));
  const left = !isSolidKind(tileAt(c - 1, r)), right = !isSolidKind(tileAt(c + 1, r));
  const rim = top || bottom || left || right;
  ctx.fillStyle = rim ? '#2a3550' : '#1a2236'; ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = rim ? '#222b43' : '#161d2f'; // columns
  ctx.fillRect(x + 2 + h % 9, y, 7, TILE); ctx.fillRect(x + 18 + (h >> 4) % 7, y, 5, TILE);
  if (h % 4 === 0) { ctx.fillStyle = '#10162a'; ctx.fillRect(x, y + (h >> 6) % 26, TILE, 2); }
  if (h % 17 === 0) { ctx.fillStyle = '#6a8ab8'; ctx.fillRect(x + (h >> 8) % 26, y + (h >> 12) % 26, 3, 2); }
  if (top) { // silt, and pebbles in it
    ctx.fillStyle = '#4c5b7c'; ctx.fillRect(x, y, TILE, 5);
    ctx.fillStyle = '#6a7ca0'; ctx.fillRect(x, y, TILE, 2);
    if (h % 3 === 0) ctx.fillRect(x + (h >> 5) % 24, y - 2, 6, 3);
  }
  if (bottom) { // stone teeth
    ctx.fillStyle = '#2a3550';
    const cx = x + 7 + h % 16, len = 5 + (h >> 3) % 16;
    ctx.beginPath(); ctx.moveTo(cx - 6, y + TILE); ctx.lineTo(cx + 6, y + TILE); ctx.lineTo(cx + 1, y + TILE + len); ctx.fill();
  }
  ctx.fillStyle = '#3c4a6a';
  if (left) ctx.fillRect(x, y, 3, TILE);
  if (right) ctx.fillRect(x + TILE - 3, y, 3, TILE);
}

// The deep folk's stone: slabs of dark sea-green marble, veined, with gold along the edge and lines of light let
// into it. A single row with water above and below is a bridge on golden brackets.
function drawDeepStone(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = !isSolidKind(tileAt(c, r - 1)), bottom = !isSolidKind(tileAt(c, r + 1));
  const left = !isSolidKind(tileAt(c - 1, r)), right = !isSolidKind(tileAt(c + 1, r));
  ctx.fillStyle = '#1c4456'; ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = ['#26566a', '#235062', '#2a5c6e'][h % 3]; ctx.fillRect(x + (r % 2 ? 0 : 1), y + 1, TILE - 1, TILE - 2);
  ctx.strokeStyle = 'rgba(150, 220, 220, 0.22)'; ctx.lineWidth = 1; // a vein
  ctx.beginPath(); ctx.moveTo(x + h % 20, y + 4); ctx.lineTo(x + 10 + (h >> 4) % 14, y + 16); ctx.lineTo(x + (h >> 8) % 28, y + TILE - 2); ctx.stroke();
  if (top) {
    ctx.fillStyle = '#7fc0c4'; ctx.fillRect(x, y, TILE, 5);
    ctx.fillStyle = '#d8f4ec'; ctx.fillRect(x, y, TILE, 1.5);
    ctx.fillStyle = '#e0b858'; ctx.fillRect(x, y + 5, TILE, 3);
    ctx.fillStyle = '#5cf0e0'; ctx.fillRect(x + 6, y + 13, 20, 2);
  }
  if (bottom) {
    ctx.fillStyle = '#c89a40'; ctx.fillRect(x, y + TILE - 4, TILE, 4);
    if (c % 3 === 0) { ctx.beginPath(); ctx.moveTo(x + 4, y + TILE); ctx.lineTo(x + 28, y + TILE); ctx.lineTo(x + 16, y + TILE + 13); ctx.fill(); }
  }
  ctx.fillStyle = '#c89a40';
  if (left) ctx.fillRect(x, y, 3, TILE);
  if (right) ctx.fillRect(x + TILE - 3, y, 3, TILE);
}

// Solid cloud: the thunderclouds of the high skies, slate grey with pale tops and rain under them. A whole bank is
// painted in layers, not tile by tile, so it's one soft mass with no seams between its tiles. Nothing in it blinks.
// It also paints the tiles just out of view, whose puffs reach in.
const CLOUD = { body: '#4b4e74', shade: '#424468', light: '#5b5f88', rim: '#7d82ac', top: '#b4b9da', under: '#33345a', rain: 'rgba(170, 190, 235, 0.3)' };
function drawClouds(ctx, c0, c1, r0, r1) {
  const list = [];
  for (let r = Math.max(0, r0 - 1); r <= Math.min(ROWS - 1, r1 + 1); r++) {
    for (let c = Math.max(0, c0 - 1); c <= Math.min(COLS - 1, c1 + 1); c++) {
      if (tileAt(c, r) !== THUNDER) continue;
      const open = (dc, dr) => !isSolidKind(tileAt(c + dc, r + dr));
      list.push({ x: c * TILE, y: r * TILE, h: hash(c, r), top: open(0, -1), bottom: open(0, 1), left: open(-1, 0), right: open(1, 0) });
    }
  }
  if (!list.length) return;
  const puff = (x, y, s, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill(); };
  const time = performance.now() / 1000;
  for (const { x, y, h, bottom } of list) { // rain, thin and fading, falling from the underside
    if (!bottom) continue;
    ctx.strokeStyle = CLOUD.rain; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 2; i++) {
      const fall = (time * 0.8 + ((h >> (i * 4)) % 16) / 16) % 1, rx = x + 6 + i * 16 + (h >> (i * 3)) % 8, ry = y + TILE + fall * 40, len = 9 * (1 - fall);
      ctx.moveTo(rx, ry); ctx.lineTo(rx - len * 0.3, ry + len);
    }
    ctx.stroke();
  }
  // Its puffs bulge a little out of the tiles (a body touching it sinks into them).
  for (const { x, y, h, bottom } of list) if (bottom) { puff(x + 9, y + 23, 12 + (h >> 5) % 5, CLOUD.under); puff(x + 24, y + 22, 13 + (h >> 7) % 4, CLOUD.under); }
  for (const { x, y, h, left, right } of list) { if (left) puff(x + 9, y + 16, 13 + (h >> 4) % 3, CLOUD.light); if (right) puff(x + 23, y + 16, 13 + (h >> 6) % 3, CLOUD.light); }
  for (const [key, dy] of [['top', 9], ['rim', 12], ['light', 16]]) {
    for (const { x, y, h, top } of list) if (top) { puff(x + 8, y + dy, 12 + h % 4, CLOUD[key]); puff(x + 24, y + dy, 11 + (h >> 3) % 5, CLOUD[key]); }
  }
  for (const { x, y, top, bottom, left, right } of list) { // the mass: each piece overlaps the next by a pixel
    const l = left ? 7 : -1, t = top ? 14 : -1;
    ctx.fillStyle = CLOUD.body; ctx.fillRect(x + l, y + t, TILE + (right ? -7 : 1) - l, TILE + (bottom ? -7 : 1) - t);
  }
  for (const { x, y, h, top, bottom, left, right } of list) { // broad soft billows inside it, across the tiles
    if (h % 5 > 1 || top || bottom || left || right) continue;
    const s = 17 + (h >> 4) % 9, bx = x + (h >> 2) % TILE, by = y + 8 + (h >> 7) % 16;
    puff(bx, by, s, CLOUD.light); puff(bx + 2, by + 6, s, CLOUD.body);
  }
  for (const { x, y, h, bottom } of list) if (bottom) { puff(x + 16, y + 20, 9 + (h >> 6) % 4, CLOUD.shade); }
}

// The dragon kingdom's stone: blocks of dark red, a golden edge along the paving, some carved with a row of
// scales. Further down it's the bare mountain they were cut from, with embers in its cracks. A single row
// with air above and below is a bridge.
function drawKeepStone(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = !isSolidKind(tileAt(c, r - 1)), bottom = !isSolidKind(tileAt(c, r + 1));
  const left = !isSolidKind(tileAt(c - 1, r)), right = !isSolidKind(tileAt(c + 1, r));
  const wild = !top && tileAt(c, r - 2) === KEEP && tileAt(c, r - 3) === KEEP; // three rows down
  if (top && bottom) {
    ctx.fillStyle = '#6e3440'; ctx.fillRect(x, y, TILE, 18);
    ctx.fillStyle = '#4a222c'; ctx.beginPath(); ctx.moveTo(x, y + 28); ctx.quadraticCurveTo(x + 16, y + 10, x + TILE, y + 28); ctx.lineTo(x + TILE, y + 16); ctx.lineTo(x, y + 16); ctx.fill();
    ctx.fillStyle = '#f0c878'; ctx.fillRect(x, y, TILE, 2); ctx.fillStyle = '#c8923e'; ctx.fillRect(x, y + 2, TILE, 4);
    ctx.fillStyle = '#c8923e'; ctx.beginPath(); ctx.moveTo(x + 11, y); ctx.lineTo(x + 16, y - 12); ctx.lineTo(x + 21, y); ctx.fill(); // spines for a railing
    return;
  }
  if (wild) {
    ctx.fillStyle = '#38212c'; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = ['#432834', '#3e2530', '#482b37'][h % 3];
    ctx.beginPath(); ctx.moveTo(x, y + 4 + (h >> 3) % 10); ctx.lineTo(x + TILE, y + (h >> 6) % 12); ctx.lineTo(x + TILE, y + 24); ctx.lineTo(x, y + TILE - (h >> 5) % 8); ctx.fill();
    if (h % 7 === 0) {
      ctx.strokeStyle = 'rgba(255, 130, 50, 0.65)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + (h >> 4) % 14, y + 5); ctx.lineTo(x + 14, y + 15); ctx.lineTo(x + 12 + (h >> 8) % 16, y + 28); ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#42202a'; ctx.fillRect(x, y, TILE, TILE);
    const shift = r % 2 ? 0 : 16;
    ctx.fillStyle = ['#6a3340', '#62303c', '#703844'][h % 3];
    ctx.fillRect(x + (shift ? 0 : 1), y + 1, shift ? 15 : 30, 30);
    if (shift) { ctx.fillStyle = ['#62303c', '#6e3643', '#6a3340'][h % 3]; ctx.fillRect(x + 17, y + 1, 15, 30); }
    if (h % 5 === 0) { // carved scales
      ctx.strokeStyle = '#8a4a50'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + 4 + i * 8, y + 16, 4, 0, Math.PI); ctx.stroke(); }
    }
  }
  if (top) {
    ctx.fillStyle = '#d8a050'; ctx.fillRect(x, y, TILE, 6);
    ctx.fillStyle = '#f6d890'; ctx.fillRect(x, y, TILE, 2);
    ctx.fillStyle = '#8a5a2c'; ctx.fillRect(x, y + 6, TILE, 2);
    ctx.fillStyle = '#d8a050'; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x + 3 + i * 16, y + 8); ctx.lineTo(x + 13 + i * 16, y + 8); ctx.lineTo(x + 8 + i * 16, y + 14); ctx.fill(); } // teeth
  }
  if (bottom) { // spikes of rock hanging from its underside
    const cx = x + 8 + h % 14, len = 10 + (h >> 4) % 22;
    ctx.fillStyle = '#2e1a24'; ctx.fillRect(x, y + TILE - 5, TILE, 5);
    ctx.beginPath(); ctx.moveTo(cx - 8, y + TILE); ctx.lineTo(cx + 8, y + TILE); ctx.lineTo(cx + 1, y + TILE + len); ctx.fill();
  }
  ctx.fillStyle = '#2e1a24';
  if (left) ctx.fillRect(x, y, 3, TILE);
  if (right) ctx.fillRect(x + TILE - 3, y, 3, TILE);
}

// Dwarven masonry: great squared blocks of dark granite, their edges cut true, a band of brass inlay under the
// paving, and now and then a rune. A single row with air above and below is a bridge hung on chains.
function drawDwarfStone(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = !isSolidKind(tileAt(c, r - 1)), bottom = !isSolidKind(tileAt(c, r + 1));
  const left = !isSolidKind(tileAt(c - 1, r)), right = !isSolidKind(tileAt(c + 1, r));
  ctx.fillStyle = '#2c2a33'; ctx.fillRect(x, y, TILE, TILE);
  if (top && bottom) { // the bridge: a slab with an arched underside and a low rail
    ctx.fillStyle = '#4e4a58'; ctx.fillRect(x, y, TILE, 18);
    ctx.fillStyle = '#3c3945'; ctx.fillRect(x + (c % 2 ? 0 : 15), y + 6, 2, 12); ctx.fillRect(x, y + 18, TILE, 6);
    ctx.fillStyle = '#a8803c'; ctx.fillRect(x, y + 20, TILE, 2);
    if (c % 3 === 0) { ctx.fillStyle = '#5c5868'; ctx.fillRect(x + 12, y - 11, 6, 11); ctx.fillStyle = '#c89a48'; ctx.fillRect(x + 12, y - 13, 6, 3); }
  } else {
    const shift = r % 2 ? 0 : 16; // courses of blocks, their joints staggered
    ctx.fillStyle = ['#45414f', '#4a4654', '#413e4a'][h % 3];
    ctx.fillRect(x + (shift ? 0 : 1), y + 1, shift ? 15 : 30, 30);
    if (shift) { ctx.fillStyle = ['#4a4654', '#413e4a', '#45414f'][h % 3]; ctx.fillRect(x + 17, y + 1, 15, 30); }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)'; ctx.fillRect(x, y + 1, TILE, 2);
    if (h % 13 === 0) { // a rune cut into the stone
      ctx.fillStyle = '#7a6238';
      ctx.fillRect(x + 7, y + 11, 2, 12); ctx.fillRect(x + 9, y + 12, 5, 2); ctx.fillRect(x + 9, y + 17, 4, 2);
    }
  }
  if (top) {
    ctx.fillStyle = '#7a7486'; ctx.fillRect(x, y, TILE, 5);
    ctx.fillStyle = '#938da0'; ctx.fillRect(x, y, TILE, 1.5);
    ctx.fillStyle = '#a8803c'; ctx.fillRect(x, y + 6, TILE, 2); // brass inlay
  }
  for (const [open, ex] of [[left, x], [right, x + TILE - 3]]) {
    if (open) { ctx.fillStyle = '#24222b'; ctx.fillRect(ex, y, 3, TILE); }
  }
}

// Lava, drawn over the player and the dark: it's its own light. Neighbouring columns are filled as one
// shape, under a crust of darker plates that drift along it, with a bright rim and a glow rising off it.
export function drawLava(ctx, cam, viewW, viewH, time) {
  const c0 = Math.max(0, Math.floor(cam.x / TILE) - 2), c1 = Math.min(COLS - 1, Math.floor((cam.x + viewW) / TILE) + 2);
  const r0 = Math.max(0, Math.floor(cam.y / TILE) - 2), r1 = Math.min(ROWS - 1, Math.floor((cam.y + viewH) / TILE));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      if (tiles[r * COLS + c] !== LAVA || tileAt(c, r - 1) === LAVA) continue;
      let e = c, d = r, b = c; // the whole pool, even what's out of view, so its glow doesn't shift as you walk
      while (b > 0 && tiles[r * COLS + b - 1] === LAVA && tileAt(b - 1, r - 1) !== LAVA) b--;
      while (e < COLS - 1 && tiles[r * COLS + e + 1] === LAVA && tileAt(e + 1, r - 1) !== LAVA) e++;
      while (d < ROWS - 1 && tiles[(d + 1) * COLS + c] === LAVA) d++;
      const x = b * TILE, w = (e - b + 1) * TILE, y = r * TILE + LAVA_GAP, bottom = (d + 1) * TILE;
      const pulse = 0.85 + 0.15 * Math.sin(time * 1.3 + x);
      const reach = w / 2 + 44; // the glow over it: half an oval of light, fading out on every side
      ctx.save();
      ctx.translate(x + w / 2, y); ctx.scale(1, 100 / reach);
      const up = ctx.createRadialGradient(0, 0, 0, 0, 0, reach);
      up.addColorStop(0, `rgba(255, 120, 40, ${0.45 * pulse})`);
      up.addColorStop(0.6, `rgba(255, 115, 35, ${0.2 * pulse})`);
      up.addColorStop(1, 'rgba(255, 110, 30, 0)');
      ctx.fillStyle = up; ctx.fillRect(-reach, -reach, reach * 2, reach);
      ctx.restore();
      const g = ctx.createLinearGradient(0, y, 0, bottom);
      g.addColorStop(0, '#ff9a2a'); g.addColorStop(0.35, '#f0561a'); g.addColorStop(1, '#8a1c10');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, bottom - y);
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, bottom - y); ctx.clip();
      ctx.fillStyle = 'rgba(90, 20, 10, 0.5)'; // crust, drifting
      for (let i = 0; i < w / 26 + 1; i++) {
        const px = x + ((i * 37 + time * 7) % (w + 40)) - 20;
        ctx.beginPath(); ctx.ellipse(px, y + 9 + (i * 13) % 22, 11, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffd86a'; // bubbles, swelling and bursting
      for (let i = 0; i < w / 48; i++) {
        const t = (time * 0.6 + i * 0.37 + b * 0.13) % 1;
        ctx.beginPath(); ctx.arc(x + 14 + (i * 53) % Math.max(1, w - 20), y + 3, 5 * Math.sin(t * Math.PI), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let sx = x; sx <= x + w; sx += 8) { const sy = y + Math.sin(sx * 0.07 + time * 1.6) * 1.5; if (sx === x) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); }
      ctx.stroke();
      c = e;
    }
  }
}

// Soul stone, the soul palace's floating island: deep violet crystal that glows from within, a
// luminous rim of pale light along the top, glowing veins, and a soft light fraying off its underside.
function drawSoulStone(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = !isSolidKind(tileAt(c, r - 1)), under = !isSolidKind(tileAt(c, r + 1));
  ctx.fillStyle = r % 2 ? '#2a1f52' : '#2d2258'; ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = ['#3a2c6e', '#33296a', '#3d2f72'][h % 3]; // crystal facets
  ctx.beginPath(); ctx.moveTo(x, y + 6 + (h >> 3) % 10); ctx.lineTo(x + TILE, y + 2 + (h >> 6) % 12); ctx.lineTo(x + TILE, y + TILE); ctx.lineTo(x, y + TILE); ctx.fill();
  if (h % 4 === 0) { // a glowing vein
    ctx.strokeStyle = 'rgba(150, 230, 255, 0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + (h >> 5) % 20, y + 4); ctx.lineTo(x + 12 + (h >> 9) % 10, y + 16); ctx.lineTo(x + 6 + (h >> 12) % 16, y + TILE); ctx.stroke();
  }
  if (top) {
    ctx.fillStyle = '#6c5bb0'; ctx.fillRect(x, y, TILE, 6);
    ctx.fillStyle = '#d8d0ff'; ctx.fillRect(x, y, TILE, 2.5);
    ctx.fillStyle = 'rgba(150, 240, 255, 0.7)'; ctx.fillRect(x, y + 6, TILE, 1.5);
    ctx.fillStyle = 'rgba(220, 210, 255, 0.8)'; // tufts of light growing like grass
    for (let i = 0; i < 3; i++) { const gx = x + 4 + ((h >> (i * 4)) % 26); ctx.fillRect(gx, y - 3 - (i % 2) * 2, 1.5, 3 + (i % 2) * 2); }
  }
  if (under) { // a fraying glow under the island
    ctx.fillStyle = 'rgba(140, 110, 255, 0.18)'; ctx.fillRect(x + 2, y + TILE, TILE - 4, 8);
    ctx.fillStyle = 'rgba(160, 235, 255, 0.35)'; ctx.fillRect(x, y + TILE - 3, TILE, 3);
  }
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

// Floating stone: pale with a mossy top and a soft glow underneath.
function drawStone(ctx, x, y, above) {
  ctx.fillStyle = 'rgba(160, 200, 255, 0.12)';
  ctx.fillRect(x + 4, y + TILE, TILE - 8, 6);
  ctx.fillStyle = '#5b6480';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#8f9bc0';
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.fillStyle = '#6c7697';
  ctx.fillRect(x + 8, y + 12, 4, 4);
  ctx.fillRect(x + 21, y + 20, 4, 4);
  if (!isSolidKind(above)) { ctx.fillStyle = '#7fcf8a'; ctx.fillRect(x, y - 2, TILE, 5); }
}

// The sky city's islands: white marble paving with a gold edge on top, pale blue rock below,
// and crystals hanging from the underside. A single row with air above and below is a bridge.
function drawSkyStone(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = isOpenKind(tileAt(c, r - 1)), bottom = isOpenKind(tileAt(c, r + 1));
  const left = isOpenKind(tileAt(c - 1, r)), right = isOpenKind(tileAt(c + 1, r));
  if (top && bottom) { // a bridge: a marble span with arches cut in its underside
    ctx.fillStyle = '#d9d3c2';
    ctx.fillRect(x, y, TILE, TILE - 10);
    ctx.fillStyle = '#b8b09c';
    ctx.fillRect(x, y + 12, TILE, TILE - 22);
    ctx.fillStyle = '#9a927e';
    ctx.beginPath(); ctx.moveTo(x, y + TILE); ctx.lineTo(x, y + TILE - 10);
    ctx.quadraticCurveTo(x + TILE / 2, y + 8, x + TILE, y + TILE - 10); ctx.lineTo(x + TILE, y + TILE);
    ctx.lineTo(x + TILE - 4, y + TILE); ctx.quadraticCurveTo(x + TILE / 2, y + 14, x + 4, y + TILE); ctx.fill();
    ctx.fillStyle = '#f2ecdc'; ctx.fillRect(x, y, TILE, 4);
    ctx.fillStyle = '#d8b040'; ctx.fillRect(x, y + 4, TILE, 2);
    // railing posts
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(x + 2, y - 12, 3, 12);
    ctx.fillRect(x, y - 13, TILE, 2);
    return;
  }
  ctx.fillStyle = '#56618a';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#6a77a3';
  ctx.fillRect(x + (h % 22) + 2, y + ((h >> 5) % 20) + 6, 6, 3);
  if (h % 4 === 0) { ctx.fillStyle = '#9fd8ff'; ctx.fillRect(x + ((h >> 9) % 24) + 3, y + ((h >> 13) % 18) + 8, 2, 3); }
  for (const [open, ex] of [[left, x], [right, x + TILE - 3]]) {
    if (!open) continue;
    ctx.fillStyle = '#414b6e'; ctx.fillRect(ex, y, 3, TILE);
  }
  if (top) {
    ctx.fillStyle = '#e8e2d2'; ctx.fillRect(x, y, TILE, 9);
    ctx.fillStyle = '#c9c1ac'; ctx.fillRect(x + (c % 2 ? 0 : 15), y + 2, 1, 7);
    ctx.fillStyle = '#d8b040'; ctx.fillRect(x, y + 9, TILE, 2);
    ctx.fillStyle = '#fbf6e8'; ctx.fillRect(x, y, TILE, 2);
  }
  if (bottom) { // the island's underside: dark rock and dangling crystals
    ctx.fillStyle = '#3c4566'; ctx.fillRect(x, y + TILE - 6, TILE, 6);
    const n = 1 + (h % 2), d = 6 + (h >> 3) % 12;
    for (let i = 0; i < n; i++) {
      const cx = x + 8 + i * 14 + (h >> (6 + i)) % 5, len = d - i * 3;
      ctx.fillStyle = '#3c4566';
      ctx.beginPath(); ctx.moveTo(cx - 5, y + TILE); ctx.lineTo(cx + 5, y + TILE); ctx.lineTo(cx, y + TILE + len); ctx.fill();
      ctx.fillStyle = 'rgba(150, 215, 255, 0.85)';
      ctx.beginPath(); ctx.moveTo(cx - 2, y + TILE + len - 5); ctx.lineTo(cx + 2, y + TILE + len - 5); ctx.lineTo(cx, y + TILE + len + 4); ctx.fill();
    }
  }
}

// The ruins of an older sky city: grey-violet stone, cracked and mossy, its old marble paving
// mostly worn away, its edges crumbling, and dead crystals hanging dark underneath.
function drawRuin(ctx, c, r, x, y) {
  const h = hash(c, r);
  const top = isOpenKind(tileAt(c, r - 1)), bottom = isOpenKind(tileAt(c, r + 1));
  const left = isOpenKind(tileAt(c - 1, r)), right = isOpenKind(tileAt(c + 1, r));
  ctx.fillStyle = '#4c4858'; ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#5e596c'; ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.strokeStyle = '#363242'; ctx.lineWidth = 1.5; // a crack
  ctx.beginPath(); ctx.moveTo(x + 6 + (h % 18), y + 4); ctx.lineTo(x + 10 + (h >> 4) % 12, y + 14);
  ctx.lineTo(x + 4 + (h >> 8) % 20, y + TILE - 6); ctx.stroke();
  if (top) { // what's left of the paving, worn and patchy, with moss
    ctx.fillStyle = '#9a94a6'; ctx.fillRect(x, y, TILE, 5);
    ctx.fillStyle = '#b8b2c2'; ctx.fillRect(x + (h % 3) * 4, y, 14 + (h >> 3) % 10, 2);
    ctx.fillStyle = '#6b6478'; ctx.fillRect(x + 8 + (h >> 6) % 14, y, 5, 4); // a chipped spot
    ctx.fillStyle = '#5f8a5a';
    ctx.fillRect(x + (h >> 2) % 20, y - 2, 8 + (h >> 9) % 6, 3);
    if (h % 3 === 0) ctx.fillRect(x + 20 + (h >> 5) % 8, y - 3, 3, 4);
  }
  for (const [open, side] of [[left, -1], [right, 1]]) { // crumbled edges
    if (!open) continue;
    const ex = side < 0 ? x : x + TILE;
    ctx.fillStyle = '#2f2c3a';
    ctx.beginPath();
    ctx.moveTo(ex, y); ctx.lineTo(ex - side * (4 + h % 5), y + 9); ctx.lineTo(ex - side * 2, y + 16);
    ctx.lineTo(ex - side * (6 + (h >> 3) % 5), y + TILE); ctx.lineTo(ex, y + TILE); ctx.fill();
  }
  if (bottom) { // broken underside: jagged rock and dead, dark crystals
    ctx.fillStyle = '#363242'; ctx.fillRect(x, y + TILE - 5, TILE, 5);
    const cx = x + 6 + (h % 18), len = 6 + (h >> 4) % 14;
    ctx.beginPath(); ctx.moveTo(cx - 6, y + TILE); ctx.lineTo(cx + 6, y + TILE); ctx.lineTo(cx + 1, y + TILE + len); ctx.fill();
    if (h % 2) {
      ctx.fillStyle = 'rgba(120, 110, 150, 0.8)';
      ctx.beginPath(); ctx.moveTo(cx + 8, y + TILE); ctx.lineTo(cx + 12, y + TILE); ctx.lineTo(cx + 10, y + TILE + 8); ctx.fill();
    }
    ctx.strokeStyle = '#4f6a48'; ctx.lineWidth = 1.5; // a dangling root or vine
    if (h % 3 === 1) { ctx.beginPath(); ctx.moveTo(x + 24, y + TILE); ctx.quadraticCurveTo(x + 28, y + TILE + 10, x + 22, y + TILE + 18); ctx.stroke(); }
  }
}

// The brass harbour's platforms: riveted iron plates with a brass rim on top and girders
// underneath. A single row with air above and below is a wooden deck (airships, pontoons).
function drawPlate(ctx, c, r, x, y) {
  const top = !isSolidKind(tileAt(c, r - 1)), bottom = !isSolidKind(tileAt(c, r + 1));
  const left = !isSolidKind(tileAt(c - 1, r)), right = !isSolidKind(tileAt(c + 1, r));
  if (top && bottom) {
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = '#7a5232';
    for (let i = 0; i < 3; i++) ctx.fillRect(x + (left && i === 1 ? 3 : 0), y + 6 + i * 9, TILE - (right && i === 1 ? 3 : 0), 7);
    ctx.fillStyle = '#4a2e1a'; ctx.fillRect(x + ((c * 11) % 20) + 4, y + 8, 2, 5);
    ctx.fillStyle = '#c89b4a'; ctx.fillRect(x, y, TILE, 4);
    ctx.fillStyle = '#e8c070'; ctx.fillRect(x, y, TILE, 1.5);
    ctx.fillStyle = '#8a6a30'; // railing
    if (c % 2 === 0) ctx.fillRect(x + 4, y - 12, 3, 12);
    ctx.fillRect(x, y - 13, TILE, 2);
    return;
  }
  if (top) {
    ctx.fillStyle = '#2e3038'; ctx.fillRect(x, y, TILE, TILE);
    ctx.fillStyle = '#555a67'; ctx.fillRect(x + 1, y + 6, TILE - 2, TILE - 8);
    ctx.fillStyle = '#4a4e58'; ctx.fillRect(x + 1, y + 18, TILE - 2, 2);
    ctx.fillStyle = '#8d93a0';
    for (const [rx, ry] of [[4, 9], [TILE - 6, 9], [4, TILE - 6], [TILE - 6, TILE - 6]]) ctx.fillRect(x + rx, y + ry, 2, 2);
    ctx.fillStyle = '#c89b4a'; ctx.fillRect(x, y, TILE, 6);
    ctx.fillStyle = '#e8c070'; ctx.fillRect(x, y, TILE, 2);
  } else { // girders under the deck
    ctx.fillStyle = '#26282f'; ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = '#4a4e58'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x + TILE, y + TILE - 2); ctx.moveTo(x + TILE, y + 2); ctx.lineTo(x, y + TILE - 2); ctx.stroke();
    ctx.fillStyle = '#4a4e58'; ctx.fillRect(x, y, TILE, 3); ctx.fillRect(x, y + TILE - 4, TILE, 4);
    ctx.fillStyle = '#b8693a'; // a copper pipe along the underside
    if (bottom) ctx.fillRect(x, y + TILE - 9, TILE, 4);
  }
  for (const [open, ex] of [[left, x], [right, x + TILE - 3]]) {
    if (open) { ctx.fillStyle = '#8a6a30'; ctx.fillRect(ex, y, 3, TILE); }
  }
}

// Earth, with a few pebbles, and roots and moss where a cliff face meets the air.
const hash = (c, r) => ((c * 73856093) ^ (r * 19349663)) >>> 0;
function drawEarth(ctx, c, r, x, y) {
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(x, y, TILE, TILE);
  const h = hash(c, r);
  ctx.fillStyle = '#5a4936';
  ctx.fillRect(x + (h % 24) + 2, y + ((h >> 5) % 22) + 4, 4, 3);
  if (h % 3 === 0) ctx.fillRect(x + ((h >> 9) % 24) + 3, y + ((h >> 13) % 22) + 6, 3, 2);
  for (const side of [-1, 1]) {
    if (!isOpenKind(tileAt(c + side, r))) continue;
    const ex = side < 0 ? x : x + TILE - 3;
    ctx.fillStyle = '#3a2d22';
    ctx.fillRect(ex, y, 3, TILE);
    ctx.fillStyle = '#4f7f45'; // moss
    if (h % 2) ctx.fillRect(side < 0 ? x - 1 : x + TILE - 2, y + (h >> 4) % 18, 3, 8 + (h >> 7) % 8);
    ctx.fillStyle = '#6b4a30'; // a root poking out
    if (h % 5 === 1) ctx.fillRect(side < 0 ? x - 4 : x + TILE - 2, y + 10 + (h >> 11) % 14, 6, 2);
  }
}

// Loose ground: pale, crumbly soil, full of clods and pebbles, with a ragged edge where it meets firm rock and little
// heaps of crumbs on top. Lighter than the earth around it, so you can tell where a mole gets through.
function drawLoose(ctx, c, r, x, y) {
  const h = hash(c, r);
  ctx.fillStyle = '#7d6040'; ctx.fillRect(x, y, TILE, TILE);
  for (let i = 0; i < 5; i++) { // clods, light and dark
    const k = (h >> (i * 3)) >>> 0;
    ctx.fillStyle = i % 2 ? '#94754f' : '#664b31';
    ctx.beginPath(); ctx.ellipse(x + 4 + (i * 11 + k) % 25, y + 5 + (i * 7 + (k >> 4)) % 23, 3.4 + k % 3, 2.4 + (k >> 2) % 2, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c0a47c'; ctx.fillRect(x + (h >> 6) % 28, y + (h >> 10) % 28, 3, 2); ctx.fillRect(x + (h >> 14) % 28, y + (h >> 18) % 28, 2, 2);
  for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const k = tileAt(c + dc, r + dr);
    if (k === LOOSE) continue;
    const open = !isSolidKind(k);
    if (open && dr === -1) { // crumbs on top
      ctx.fillStyle = '#94754f';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x + 5 + i * 11, y + 1, 5 + ((h >> i) % 3), 2.5 + ((h >> (i + 4)) % 3), 0, Math.PI, 0); ctx.fill(); }
      continue;
    }
    ctx.fillStyle = open ? '#523c28' : '#5a4430';
    for (let i = 0; i < 4; i++) {
      const s = 2 + ((h >> (i * 2 + dc + 1)) % 4), a = i * 8;
      if (dc) ctx.fillRect(dc < 0 ? x : x + TILE - s, y + a, s, 8);
      else ctx.fillRect(x + a, dr < 0 ? y : y + TILE - s, 8, s);
    }
  }
}

// The islands over the hunting grounds are earth torn out of it: ragged underneath, with roots hanging down.
function drawIsleUnderside(ctx, c, r, x, y) {
  if (isSolidKind(tileAt(c, r + 1))) return;
  const h = hash(c, r), left = isOpenKind(tileAt(c - 1, r)), right = isOpenKind(tileAt(c + 1, r));
  const d = 9 + (h >> 3) % 10;
  ctx.fillStyle = '#3a2d22';
  ctx.beginPath(); ctx.moveTo(x, y + TILE - 5); ctx.lineTo(x + TILE, y + TILE - 5); ctx.lineTo(x + TILE - (right ? 7 : 0), y + TILE + 3);
  ctx.lineTo(x + 20 + h % 5, y + TILE + d * 0.6); ctx.lineTo(x + 10 + (h >> 5) % 6, y + TILE + d); ctx.lineTo(x + (left ? 7 : 0), y + TILE + 3); ctx.fill();
  ctx.fillStyle = '#5a4936'; ctx.fillRect(x + 7 + (h >> 7) % 14, y + TILE - 1, 5, 3);
  ctx.strokeStyle = '#7a5636'; ctx.lineWidth = 1.6; // roots
  ctx.beginPath();
  for (let i = 0; i < 1 + h % 3; i++) {
    const rx = x + 5 + ((h >> (i * 4)) % 23), len = 12 + (h >> (i * 3 + 2)) % 18, bend = ((h >> (i + 6)) % 11) - 5;
    ctx.moveTo(rx, y + TILE - 2); ctx.quadraticCurveTo(rx + bend, y + TILE + len * 0.5, rx - bend * 0.6, y + TILE + len);
  }
  ctx.stroke();
}

// Earth with a tiny tunnel along its bottom, and a round hole where it opens to the air.
function drawBurrow(ctx, x, y, openLeft, openRight) {
  const top = y + TILE - 15;
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = '#17131c';
  ctx.fillRect(x, top + 4, TILE, 11);
  ctx.fillStyle = '#3a2d22'; // packed earth on the tunnel roof
  ctx.fillRect(x, top + 2, TILE, 2);
  for (const [open, ex] of [[openLeft, x + 9], [openRight, x + TILE - 9]]) {
    if (!open) continue;
    ctx.fillStyle = '#7a6a58'; // stones around the hole
    ctx.beginPath(); ctx.arc(ex, y + TILE, 15, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#17131c';
    ctx.beginPath(); ctx.arc(ex, y + TILE, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#4f7f45'; // a tuft of grass over it
    ctx.fillRect(ex - 8, y + TILE - 17, 4, 3); ctx.fillRect(ex + 3, y + TILE - 18, 5, 3);
  }
}

function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// Trees, behind everything else in the world. Two layers: a dim one further back.
// Every tree also gets a dim twin a little to its right; trees marked 'back' are only dim.
function drawTrees(ctx, cam, viewW, viewH) {
  for (const back of [true, false]) {
    for (const t of TREES) {
      if (t.backOnly && !back) continue;
      const x = t.x + (back && !t.backOnly ? TILE * 1.3 : 0);
      if (x < cam.x - 120 || x > cam.x + viewW + 120 || t.ground < cam.y - 100 || t.ground - 240 > cam.y + viewH) continue;
      const s = back && !t.backOnly ? t.size * 0.8 + 0.4 : t.size;
      // The back layer stands on whatever ground is under it (worked out once per tree).
      let ground = t.ground;
      if (back) {
        if (t.backGround === undefined) {
          const c = Math.floor(x / TILE);
          let row = Math.floor(t.ground / TILE) - 3;
          while (row < ROWS && !isSolidKind(tileAt(c, row))) row++;
          t.backGround = row * TILE;
        }
        ground = t.backGround;
      }
      // Each tree is drawn once into a picture, then stamped (see sprites.js).
      const trunkH = 30 + s * 22, r = 18 + s * 9;
      stamp(ctx, `tree ${back ? 'b' : 'f'} ${s}`, x, ground, [-1.4 * r - 2, -trunkH - 1.4 * r - 2, 2.8 * r + 4, trunkH + 1.4 * r + 4], (c) => drawTree(c, s, back));
    }
  }
}

// One tree around (0, 0) = the foot of its trunk.
function drawTree(ctx, s, back) {
  const trunkH = 30 + s * 22, r = 18 + s * 9;
  ctx.fillStyle = back ? '#2c2a3a' : '#4a3326';
  ctx.fillRect(-3 - s, -trunkH, 6 + s * 2, trunkH);
  ctx.fillStyle = back ? '#23384a' : '#2f6b45';
  const cy = -trunkH - r * 0.4;
  ctx.beginPath();
  ctx.arc(0, cy, r, 0, Math.PI * 2);
  ctx.arc(-r * 0.7, cy + r * 0.45, r * 0.7, 0, Math.PI * 2);
  ctx.arc(r * 0.7, cy + r * 0.45, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  if (!back) {
    ctx.fillStyle = '#3f8a57';
    ctx.beginPath();
    ctx.arc(-r * 0.25, cy - r * 0.3, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Drawn after the player so the player shows through the water. Deeper water is darker.
// Neighbouring columns with the same water span are drawn as one rectangle, so no seams show.
const gradients = new Map(); // surface y -> gradient
const ABYSS_WATER = 'rgba(12, 38, 92, 0.34)';
function fillWater(ctx, rects) {
  ctx.beginPath();
  for (const w of rects) ctx.rect(w.x, w.y, w.w, w.h);
  ctx.fill();
}
export function drawWater(ctx, cam, viewW, viewH, time) {
  const c0 = Math.max(0, Math.floor(cam.x / TILE)), c1 = Math.min(COLS - 1, Math.floor((cam.x + viewW) / TILE));
  const r0 = Math.max(0, Math.floor(cam.y / TILE)), r1 = Math.min(ROWS - 1, Math.floor((cam.y + viewH) / TILE));
  const rects = [];
  let prev = new Map(); // span key -> rect, for the previous column
  for (let c = c0; c <= c1; c++) {
    const cur = new Map();
    for (let r = r0; r <= r1; r++) {
      if (!isWaterKind(tiles[r * COLS + c])) continue;
      const surface = surfaceOf[r * COLS + c];
      let e = r;
      while (e + 1 <= r1 && isWaterKind(tiles[(e + 1) * COLS + c])) e++;
      const top = Math.max(r * TILE, surface.y), bottom = (e + 1) * TILE;
      const open = top === surface.y && isOpenKind(tileAt(c, Math.floor(top / TILE) - 1));
      const key = `${top},${bottom},${open}`;
      let rect = prev.get(key);
      if (rect) rect.w += TILE;
      else rects.push(rect = { x: c * TILE, y: top, w: TILE, h: bottom - top, surface: surface.y, open });
      cur.set(key, rect);
      r = e;
    }
    prev = cur;
  }
  // All the water under one surface is filled as one shape, so neighbouring spans of different
  // heights (a terrace edge, a ledge) don't leave a faint seam between them.
  const bySurface = new Map();
  for (const w of rects) {
    if (!bySurface.has(w.surface)) bySurface.set(w.surface, []);
    bySurface.get(w.surface).push(w);
  }
  for (const [surface, list] of bySurface) {
    let g = gradients.get(surface);
    if (!g) {
      // In the abyss the water itself is clear again: it's the dark that hides things there (see abyss.js).
      const clear = data().abyss?.areas ? Math.min(...data().abyss.areas.map((a) => a[2])) * TILE : Infinity;
      if (surface >= clear) { ctx.fillStyle = ABYSS_WATER; fillWater(ctx, list); continue; }
      const far = clear + 12 * TILE - surface, long = clear < Infinity && surface >= data().deep?.[0] * TILE - 9 * TILE;
      g = ctx.createLinearGradient(0, surface, 0, surface + (long ? far : 320));
      // Water whose top is down in the deep sea (a cave under the rock) is deep-dark all through.
      const deep = data().deep && surface >= data().deep[0] * TILE;
      g.addColorStop(0, deep ? 'rgba(20, 50, 120, 0.78)' : 'rgba(60, 140, 220, 0.55)');
      if (long) {
        g.addColorStop(Math.min(1, 320 / far), 'rgba(20, 50, 120, 0.78)');
        g.addColorStop((clear - surface) / far, 'rgba(20, 50, 120, 0.78)');
        g.addColorStop(1, ABYSS_WATER);
      } else g.addColorStop(1, 'rgba(20, 50, 120, 0.78)');
      gradients.set(surface, g);
    }
    ctx.fillStyle = g;
    fillWater(ctx, list);
  }
  for (const w of rects) {
    if (!w.open) continue;
    // Wavy bright surface line
    ctx.strokeStyle = 'rgba(190, 230, 255, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = w.x; x <= w.x + w.w; x += 4) {
      const y = w.y + Math.sin(x * 0.08 + time * 3) * 1.5;
      if (x === w.x) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}
