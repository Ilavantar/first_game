// Builds one map out of regions: separate pieces of the world, each with its own small tile grid
// and its own things in it (gems, enemies, buildings...), placed relative to each other.
//
// Positions inside a region are counted from that region's own top-left tile, so you can grow,
// shrink or move a region without touching any number in any other region. buildWorld() turns
// the regions into the single map the game plays (one big grid, world positions), so the rest of
// the game doesn't know regions exist.
//
// A region looks like this (see levels/meadow/ for real ones):
//
//   export default {
//     id: 'village',
//     at: { eastOf: 'woods' },  // where it goes: see below
//     ground: 17,               // which row of `map` is ground level (only for regions in the ground chain)
//     map: [ '....', ... ],     // its tiles, one string per row, all the same length
//     gems: [[3, 10]],          // its things, in the same format as a plain map, in its own tiles
//     village: { huts: [...] },
//   };
//
// `at` says where the region goes:
//   { col: 0 }                         the first region of the ground chain, at the west edge
//   { eastOf: 'woods' }                right after another ground region, ground rows lined up
//   { from: 'sea', col: 0, row: -39 }  offset from another region's top-left tile (negative row: higher up)
//
// Between and around the regions the world is open sky above ground level and solid earth below
// it. Regions may not overlap: tools/check-levels.mjs (and CI) also checks that every thing sits
// inside its own region, and that nothing is buried in rock.

// How to move each kind of thing from region positions to world positions. A rule gets the
// value and the region's offset in tiles ({ c, r }) and returns the moved value.
const point = (v, o) => [v[0] + o.c, v[1] + o.r, ...v.slice(2)];             // [column, row, ...]
const span = (v, o) => [v[0] + o.c, v[1] + o.c, v[2] + o.r, ...v.slice(3)];  // [from column, to column, row, ...]
const area = (v, o) => [v[0] + o.c, v[1], v[2] + o.r, ...(v[3] === undefined ? [] : [v[3] + o.r])]; // [first column, width, bottom row, top row (if it has one)]
const box = (v, o) => [v[0] + o.c, v[1], v[2] + o.r, v[3] + o.r, ...v.slice(4)]; // [first column, width, top row, bottom row]
const rows = (v, o) => v.map((r) => r + o.r);                                  // [row, row]
const col = (v, o) => v + o.c;
const row = (v, o) => v + o.r;
const piece = (v, o) => ({ ...v, at: point(v.at, o) });                        // { at: [column, row], ... }
const exit = (v, o) => ({ ...v, area: box(v.area, o) });
const entries = (v, o) => Object.fromEntries(Object.entries(v).map(([k, p]) => [k, point(p, o)]));
const list = (rule) => Object.assign((v, o) => v.map((x) => rule(x, o)), { isList: true, item: rule });

// Where each kind of value sits, as [column, row] spots (for tools/check-levels.mjs).
point.spots = (v) => [[v[0], v[1]]];
span.spots = (v) => [[v[0], v[2]], [v[1], v[2]]];
area.spots = (v) => [[v[0], v[2]]];
box.spots = (v) => [[v[0], v[2]], [v[0] + v[1] - 1, v[3]]];
col.spots = (v) => [[v, null]];
row.spots = (v) => [[null, v]];
rows.spots = (v) => v.map((r) => [null, r]);
piece.spots = (v) => [v.at];
exit.spots = (v) => box.spots(v.area);
entries.spots = (v) => Object.values(v).map((p) => [p[0], p[1]]);

// Every key a region can hold. Lists are joined across regions; single values (an obelisk, an
// area) may be given by one region only. Add a line here for any new kind of thing.
export const RULES = {
  gems: list(point),
  enemies: list(point),
  trees: list(point),
  drakes: list(point),
  skyFoes: list(point),
  stormGates: list(box),
  sharks: list(point),
  monsters: list(point),
  clams: list(point),
  forage: list(point),
  giants: list(point),
  beasts: list(point),
  camp: list(point),
  underwater: list(point),
  traders: list(point),
  infra: list(point),
  shrines: list(point),
  obelisk: point,
  towerSlots: list(col),
  start: point,
  entries,
  exits: list(exit),
  deep: rows,
  village: { huts: list(point), obelisk: point, fire: point, lanterns: list(span), villagers: list(point) },
  temple: { obelisk: point, ruins: list(piece), seaweed: list(point) },
  skyCity: { obelisk: point, area, buildings: list(point), lamps: list(point), clouds: list(point), folk: list(point) },
  drakeSkies: { area, ruins: list(point), nests: list(point) },
  wind: row,
  heights: { area: box },
  highSkies: { areas: list(box) },
  dragonKingdom: { area: box, seal: point, buildings: list(point), braziers: list(point), dragons: list(point), flyers: list(point) },
  wolfLands: { area: box, props: list(point) },
  delve: { areas: list(box), props: list(point) },
  giantTree: { havens: list(box), trunk: list(point), boughs: list(point), nests: list(point), buildings: list(point), lanterns: list(point), folk: list(point), birds: list(point) },
  dwarfCity: { area: box, buildings: list(point), lamps: list(point), folk: list(point) },
  abyss: { areas: list(box), flooded: list(box), props: list(point) },
  deepCity: { area: box, heart: point, buildings: list(point), lamps: list(point), coral: list(point), folk: list(point), riders: list(point) },
  seaGates: { gates: list(box), wheel: point },
  steamCity: { area, buildings: list(point), airships: list(span), propellers: list(point), lamps: list(point), folk: list(point), clouds: list(point) },
  seaRuins: { ruins: list(piece), seaweed: list(point) },
  seaCity: {
    area: box, dark: rows, buildings: list(point), lamps: list(point), folk: list(point), jellies: list(point), coral: list(point),
    kelp: list(point), crystals: list(point), fish: list(point), vents: list(point),
  },
};
// Keys that describe the region itself, not things in it.
const OWN = new Set(['id', 'name', 'at', 'ground', 'map']);

// Where each region's top-left tile goes, in tiles, with the world's top-left at 0, 0.
export function placeRegions(regions) {
  const byId = new Map(regions.map((g) => [g.id, g]));
  const pos = new Map();
  const place = (g, seen = []) => {
    if (pos.has(g.id)) return pos.get(g.id);
    if (seen.includes(g.id)) throw new Error(`regions placed in a circle: ${[...seen, g.id].join(' -> ')}`);
    const ref = (id) => {
      const other = byId.get(id);
      if (!other) throw new Error(`region '${g.id}' is placed by '${id}', which doesn't exist`);
      return [other, place(other, [...seen, g.id])];
    };
    const at = g.at ?? {};
    let p;
    if (at.eastOf) {
      const [other, o] = ref(at.eastOf);
      if (g.ground === undefined || other.ground === undefined) throw new Error(`region '${g.id}' is east of '${at.eastOf}': both need a ground row`);
      p = { c: o.c + width(other), r: o.r + other.ground - g.ground };
    } else if (at.from) {
      const [, o] = ref(at.from);
      p = { c: o.c + (at.col ?? 0), r: o.r + (at.row ?? 0) };
    } else {
      p = { c: at.col ?? 0, r: at.row ?? -(g.ground ?? 0) }; // the first region: its ground row is the world's ground
    }
    pos.set(g.id, p);
    return p;
  };
  for (const g of regions) place(g);
  // Shift so the highest region starts at row 0.
  const top = Math.min(...[...pos.values()].map((p) => p.r));
  const left = Math.min(...[...pos.values()].map((p) => p.c));
  if (left < 0) throw new Error(`region '${[...pos].find(([, p]) => p.c === left)[0]}' sticks out past the west edge`);
  for (const p of pos.values()) p.r -= top;
  return { pos, ground: -top };
}

const width = (g) => g.map[0]?.length ?? 0;

// Turns { regions, ...anything else } into a plain map (the format of levels/soul.js).
export function buildWorld({ regions, ...rest }) {
  const { pos, ground } = placeRegions(regions);
  for (const g of regions) {
    g.map.forEach((row, i) => {
      if (row.length !== width(g)) throw new Error(`region '${g.id}': map row ${i} has ${row.length} tiles, expected ${width(g)}`);
    });
  }
  const cols = Math.max(...regions.map((g) => pos.get(g.id).c + width(g)));
  const rowCount = Math.max(ground + 1, ...regions.map((g) => pos.get(g.id).r + g.map.length));
  // Open sky above ground level, earth from it down; then each region's tiles on top.
  const grid = Array.from({ length: rowCount }, (_, r) => Array(cols).fill(r < ground ? '.' : '#'));
  const owner = Array.from({ length: rowCount }, () => Array(cols).fill(null));
  for (const g of regions) {
    const p = pos.get(g.id);
    g.map.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const R = p.r + r, C = p.c + c;
        if (owner[R][C]) throw new Error(`regions '${owner[R][C]}' and '${g.id}' overlap at world column ${C}, row ${R}`);
        owner[R][C] = g.id;
        grid[R][C] = row[c];
      }
    });
  }
  // `regions` says where each one ended up, so saves can name places by region (see places.js).
  const world = { ...rest, map: grid.map((r) => r.join('')), horizon: ground,
                  regions: regions.map((g) => ({ id: g.id, ...pos.get(g.id), w: width(g), h: g.map.length })) };
  for (const g of regions) merge(world, g, RULES, { c: pos.get(g.id).c, r: pos.get(g.id).r }, g.id);
  return world;
}

function merge(into, from, rules, offset, id, path = '') {
  for (const [key, value] of Object.entries(from)) {
    if (!path && OWN.has(key)) continue;
    const rule = rules[key];
    const name = path + key;
    if (!rule) throw new Error(`region '${id}': don't know how to place '${name}' (add it to RULES in levels/world.js)`);
    if (typeof rule === 'object') {
      into[key] ??= {};
      merge(into[key], value, rule, offset, id, name + '.');
      continue;
    }
    const moved = rule(value, offset);
    if (rule.isList) into[key] = [...(into[key] ?? []), ...moved];
    else if (rule === entries) {
      for (const k of Object.keys(moved)) if (into[key]?.[k]) throw new Error(`region '${id}': entry '${k}' is already set by another region`);
      into[key] = { ...into[key], ...moved };
    } else if (into[key] !== undefined) throw new Error(`region '${id}': '${name}' is already set by another region`);
    else into[key] = moved;
  }
}
