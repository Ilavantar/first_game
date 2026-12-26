// Names for places in the world that stay true when the maps change.
//
// The first map is built out of regions (levels/world.js), and widening one region moves everything
// east of it. So a save never holds world positions: it holds the region a place is in and where it is
// inside that region, like 'town:12,8'. A map that isn't split into regions counts from its own corner (':12,8').
// Keep region ids as they are: renaming one makes old saves lose track of what was in it.
import { MAPS } from './levels/index.js';

// How far outside a region a spot is, in tiles (0 inside it).
const outside = (g, c, r) => Math.max(0, g.c - c, c - (g.c + g.w)) + Math.max(0, g.r - r, r - (g.r + g.h));

// The name of the spot at [column, row] on a map. In the open sky or earth between regions, it's
// counted from the nearest one. steps: round it to this many steps to a tile (0: don't).
export function placeAt(mapId, c, r, steps = 0) {
  const n = (v) => (steps ? Math.round(v * steps) / steps : v);
  const regions = MAPS[mapId].regions;
  if (!regions) return `:${n(c)},${n(r)}`;
  let best = regions[0], d = Infinity;
  for (const g of regions) {
    // Tiles run from g.c up to (not including) g.c + g.w, so a spot on a shared border belongs to the region starting there.
    if (c >= g.c && c < g.c + g.w && r >= g.r && r < g.r + g.h) { best = g; break; }
    const o = outside(g, c, r);
    if (o < d) { d = o; best = g; }
  }
  return `${best.id}:${n(c - best.c)},${n(r - best.r)}`;
}

// Where a named spot is on a map now, as [column, row], or null if there's no such place any more.
export function findPlace(mapId, place) {
  const m = /^(\w*):([-\d.e]+),([-\d.e]+)$/.exec(place ?? '');
  if (!m || !Object.hasOwn(MAPS, mapId)) return null;
  const c = Number(m[2]), r = Number(m[3]);
  if (!Number.isFinite(c) || !Number.isFinite(r)) return null;
  const regions = MAPS[mapId].regions;
  if (!regions) return m[1] ? null : [c, r];
  const g = regions.find((g) => g.id === m[1]);
  return g ? [g.c + c, g.r + r] : null;
}
