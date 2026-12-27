// The soul palace: the map of the player's own soul, reached by meditating at a shrine (see soul.js).
// A plain map, not split into regions (see meadow/index.js for the tile letters), with three of its own:
//   A        soul stone: the floating island everything stands on
//   2 3 4    a veil of light: a wall that stays shut until that layer of the soul is awakened
//            (soulLayers() in buildings.js); 2 lets you into the second layer, 3 the third, 4 the fourth
// and `roof: true`, so nothing can fly out over the top of the map.
//
// The island is laid out in rings round the temple, one per layer of the soul, from the heart out:
//
//     | 4th: roosts | 3rd: outer soul | 2nd: spirit |  1st: heart  | 2nd | 3rd | 4th |
//     4   .  .  .   3      T5         2     T4      2  T3 (O) T2    ...
//                                                     ^ temple + obelisk in the middle
//
// Each layer holds two of the six tower slots, one on each side of the temple. The heart is open from
// the start; upgrading the temple opens the next layer's slots, and its veil lifts so the island you
// can walk on grows outward. The outermost ring of the island (past veil 4) is the 4th layer, kept for
// the spell-casting animals' own buildings (the phoenix, the dragons...): nothing opens it yet, so
// for now it shows as sleeping roosts in the mist. Give it slots and an opening level when they come.
const C = 38;          // the centre column: the obelisk, with the temple behind it
const G = 26;          // the ground row: the top of the island
const REACH = 36;      // how far the island reaches to each side of the centre, in tiles
const DEPTH = 14;      // rows of void under the ground row (the island hangs in it)

// Where each layer ends: the column (counted out from the centre) of the veil you cross to leave it.
// The 4th veil is the edge of everything you can walk on for now.
export const VEILS = { 2: 12, 3: 19, 4: 26 };

const W = 2 * C + 1, H = G + DEPTH;
const rows = Array.from({ length: H }, () => Array(W).fill('.'));
for (let c = 0; c < W; c++) {
  const d = Math.abs(c - C);
  if (d > REACH) continue;
  // An upside-down mountain of soul stone: deep in the middle, thinner towards the edges, ragged below.
  const t = d / (REACH + 1);
  const depth = Math.max(2, Math.round(2 + 10 * Math.sqrt(1 - t * t) + 1.3 * Math.sin(c * 1.7) + Math.sin(c * 0.6)));
  for (let r = G; r < Math.min(H, G + depth); r++) rows[r][c] = 'A';
}
for (const [n, d] of Object.entries(VEILS)) {
  for (const c of [C - d, C + d]) for (let r = 0; r < G; r++) rows[r][c] = n;
}

export default {
  name: 'Soul palace',
  title: 'Your soul palace',
  roof: true,
  horizon: G,        // the usual ground level, for the sky
  // [sky top, sky top when high up, sky bottom, (unused: soul.js draws its own backdrop, not hills)]
  sky: ['#1b1146', '#08051c', '#4a2f7a', '#000'],
  map: rows.map((r) => r.join('')),

  // The obelisk at the heart of the soul: push up at it to wake it, then to build (see buildMenu.js).
  // The temple rises behind it, the towers around it. [column, ground row].
  obelisk: [C, G],
  // The spirit guide, between the lotus and the obelisk (see teachers.js): [column, ground row, kind].
  traders: [[C - 5.5, G, 'guide']],
  // The six tower slots, left to right, two in each layer (heart, spirit, outer soul: see SLOT_LAYER
  // in buildings.js). The column each tower stands on.
  towerSlots: [C - 22.5, C - 15, C - 8.5, C + 8.5, C + 15, C + 22.5],

  soul: {
    centre: [C, G],
    // The lotus you arrive on; push up there to wake from meditation and go back. [column, ground row].
    // Out past the heart's left tower, clear of the temple however big it grows.
    lotus: [C - 10.5, G],
    // The animals' roosts that will fill the 4th layer one day: [column, ground row]. Drawn asleep.
    roosts: [[C - 29.5, G], [C - 33, G], [C + 29.5, G], [C + 33, G]],
    veils: VEILS,
    reach: REACH,
  },

  start: [C - 10.5, G],
  entries: { arrive: [C - 10.5, G, 1] },
};
