// Open ground for the player's town and the town obelisk, where the temple complex is built.
// You start here, and come back here when you fall.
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

  // The town obelisk: [column, ground row]. Push up at it to wake it (for energy), then to build the
  // temple complex: a shrine behind it and towers around it (see buildings.js).
  obelisk: [24, 14],

  // The six tower slots, left to right: the column each tower stands on, three on each side.
  towerSlots: [12, 15.5, 19, 29, 32.5, 36],

  // Test mode only: the obelisk keeper, who wakes every obelisk for you (see traders.js).
  // [column, ground row, kind].
  traders: [[6, 14, 'keeper']],

  // [column, ground row]: next to the obelisk. You come back here when you fall.
  start: [18, 14],
};
