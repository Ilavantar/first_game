// Open ground for the player's town, with a meditation shrine that leads into the soul palace
// (where the temple complex is built). You start here, and come back here when you fall.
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

  // Meditation shrines: [column, ground row]. Push up at one to meditate and enter your soul palace,
  // where you build the temple and towers (see soul.js). There's one in every city, and this one here.
  shrines: [[24, 14]],

  // Test mode only: the obelisk keeper, who wakes every obelisk for you (see traders.js).
  // [column, ground row, kind].
  traders: [[6, 14, 'keeper']],

  // [column, ground row]: next to the shrine. You come back here when you fall.
  start: [18, 14],
};
