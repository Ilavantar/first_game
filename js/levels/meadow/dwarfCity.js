// The city of the dwarves, at the heart of the deep under the forest and the town: one enormous
// carved cavern, safe from every beast of the caves. The gate opens onto a court; steps climb past
// the market to the king's hall between two colossi, then down to the great forge and the lift.
// Bridges and balconies climb from the market up to the span over the king's hall. (See dwarfCity.js.)
// Past the lift a door in the east wall opens onto the quay of the drowned road (drownedRoad.js), the way to the sea.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'dwarfCity',
  at: { from: 'burrows', col: 172, row: 54 },
  map: [
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '####,,,,,############,,,,##,,,,############,,,,,###,,#######,####,,,,,############,,,,#,,,,,###########',
    '####,,,,,,####,#####,,,,,,,,,,,,#####,####,,,,,,,,,,,,#####,,,,,,,,,,,,###,,#####,,,,,,,,,,,#####,,####',
    '####,,,,,,,#,,,,####,,,,,,,,,,,,####,,,,#,,,,,,,,,,,,,####,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,,,###,,,####',
    '####,,,,,,,,,,,,,,#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,##,,,,,,,,,,,,,,,,,,,,,#,,,,,,,,,,,,,,,,,,,,####',
    '####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    '####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDDDDDDDDDDDDDDDD,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDD,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDDDDDDDDDDDDDDD,,,,,,,,,,,,,,,DDDDDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDD####',
    'DDDDDDDDDDDDDDDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDD####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,DDDDDDDDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDD,,,,,,,,,,,,,,,,####',
    'DDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDDD',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DD,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
    ',,,,,,,,,,,,,,,,,,,,,,,,,DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
    '#######################################################################################################',
  ],

  // Everything here is scenery drawn by dwarfCity.js. area: for the welcome message, the warm light and the
  // far walls of the cavern: [first column, width, top row, bottom row]. The rest are [column, row of the floor
  // they stand on], buildings with a kind (and a size). The chandelier hangs from its row.
  dwarfCity: {
    area: [4, 95, 4, 32],
    buildings: [
      [8, 32, 'house', 1], [21.5, 32, 'house', 1.1], [30.5, 30, 'alehouse', 1], [59, 28, 'hall', 1],
      [46.6, 28, 'colossus', 7], [71.4, 28, 'colossus', 7], [87.5, 30, 'forge', 1], [8, 21, 'house', 0.9],
      [13.5, 21, 'house', 0.8], [36.5, 21, 'house', 0.9], [87.5, 21, 'house', 0.85], [93.5, 21, 'house', 1],
      [95.5, 30, 'lift', 1], [59, 5, 'chandelier', 4], [79, 30, 'anvil', 1],
    ],
    lamps: [
      [5.5, 32], [18.6, 32], [24, 32], [34.3, 30], [41.5, 30], [51.5, 28], [66.5, 28], [77, 30], [92.2, 30], [6, 21],
      [16.6, 21], [22, 24], [28.5, 24], [50, 15], [59, 15], [74, 15], [85, 21], [97, 21],
    ],
    folk: [
      [11, 32, 3], [19, 32, 2.5], [28, 30, 1.6], [40, 30, 1.8], [54, 28, 3], [64, 28, 3], [80.5, 30, 1.6],
      [90.3, 30, 1], [10.5, 21, 3], [25, 24, 3], [37.8, 21, 1.6], [63, 15, 8], [90.5, 21, 3],
    ],
  },

  // Dark, like the caves around it, but for its own light (see delve.js).
  delve: { areas: [[0, 103, 0, 42]] },

  // The people here trade too (see traders.js): [column, ground row, kind].
  traders: [[37.5, 30, 'dwarf'], [82.8, 30, 'runesmith'], [26.2, 30, 'alchDwarf']],

  // A meditation shrine: [column, ground row] (see soul.js).
  shrines: [[15, 32]],

  // The dwarves' lift: push up in it to ride to the hatch at the edge of the woods (woods.js), so nobody has
  // to climb all the way back. It only goes up. area: [first column, width, top row, bottom row].
  exits: [
    { id: 'dwarfLift', name: 'Dwarven lift', kind: 'lift', area: [94, 3, 26, 30], to: ['meadow', 'liftTop'], note: 'The dwarves\' lift: push up to ride to the surface' },
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[62, 13.4], [6.5, 19.4]],
};
