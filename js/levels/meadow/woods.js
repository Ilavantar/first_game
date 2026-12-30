// The woods between the hill and the village, with a path between the trees leading deeper
// into the forest, to the hunting grounds (levels/hunting/), and the tiny tunnel's mouth.
// At its east end the ground is loose: the top of the mole runs (moleRuns.js), a mole's way down to the city of the dwarves.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'woods',
  at: { eastOf: 'hill' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '..............BB........',
    '###################gggg#',
  ],

  // Flying enemies circle in place: [column, row] of the orbit's centre, orbit radius in units.
  enemies: [[5, 10.5, 50], [18, 11, 45]],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  // 'back' trees are drawn only in the dim back layer.
  trees: [
    [2.5, 14, 3], [5, 14, 2], [7.5, 14, 3], [13.5, 14, 3], [17.5, 14, 2], [20.5, 14, 3], [8.6, 14, 2.2, 'back'],
    [9.4, 14, 1.4, 'back'], [11.7, 14, 1.6, 'back'], [12.5, 14, 2.4, 'back'], [13.4, 14, 1.8, 'back'],
  ],

  // Passages to other areas: area is [first column, width, top row, bottom row]. An exit with
  // `to: [map id, entry]` takes you there when you push up inside it (see levels/index.js).
  // The others are only shown for now; touching one names it (or shows its note).
  exits: [
    { id: 'west', name: 'Forest path to the hunting grounds', kind: 'path', area: [9, 3, 10, 14], to: ['hunting', 'path'] },
    { id: 'burrow', name: 'Tiny tunnel', kind: 'burrow', area: [0, 1, 13, 14], note: 'A tiny tunnel under the hill: far too small for you to fit through', mouseNote: 'A tiny tunnel under the hill: just right for a mouse' },
    { id: 'moleRun', name: 'Loose ground', kind: 'burrow', area: [19, 4, 13, 14], note: 'Loose ground: a creature with big enough claws could dig down through here', moleNote: 'Loose ground: push down to dig' },
    { id: 'dwarfHatch', name: 'Dwarven hatch', kind: 'hatch', area: [6, 2, 12, 14], note: 'A dwarven hatch, shut tight: it only opens from below' },
  ],

  // Where you arrive from other maps: [column, ground row, facing (1 right, -1 left)].
  entries: {
    path: [13.6, 14, 1],
    liftTop: [7, 14, 1], // out of the dwarves' hatch, up from their city's lift (dwarfCity.js)
  },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[4, 14, 'redcap'], [11.2, 14, 'redcap'], [19.5, 14, 'redcap']],
};
