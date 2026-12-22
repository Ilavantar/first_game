// Open ground for the player's town, with the town obelisk (wake it to open your soul), a
// meditation shrine that leads into the soul palace (where the temple complex is built), and the
// constructor with the plots of the alchemist laboratory and the storage chest. You start here, and come back here when you fall.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'town',
  at: { eastOf: 'forest' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '################################################',
  ],

  // The town obelisk: [column, ground row]. Push up at it to wake it (for energy): that opens your
  // soul, so the meditation shrines lead into the soul palace (see soul.js and buildings.js).
  obelisk: [24, 14],

  // Meditation shrines: [column, ground row]. Push up at one to meditate and enter your soul palace,
  // where you build the temple and towers (see soul.js). There's one in every city, and this one here,
  // a few steps east of the obelisk.
  shrines: [[30, 14]],

  // Traders and the like (see traders.js): [column, ground row, kind]. The constructor from the brass
  // harbour, who builds the town's infrastructure, and in Test mode only, the obelisk keeper, who
  // wakes every obelisk for you.
  traders: [[6, 14, 'keeper'], [36, 14, 'constructor']],

  // The constructor (above) builds these for energy, each on its own plot: [column, ground row, kind]
  // (see infra.js). The alchemist laboratory's plot is just east of the constructor, the
  // storage chest's just past it.
  infra: [[42, 14, 'lab'], [46, 14, 'chest']],

  // [column, ground row]: next to the obelisk. You come back here when you fall.
  start: [18, 14],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[13, 14, 'sage'], [47, 14, 'sage']],
};
