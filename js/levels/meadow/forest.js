// The forest between the village and town.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'forest',
  at: { eastOf: 'village' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '..........................................',
    '............BBBB.............BB...........',
    '.....BBBB...BBBB....BBB....BBBBB....BBB...',
    '##########################################',
  ],

  // Flying enemies circle in place: [column, row] of the orbit's centre, orbit radius in units.
  enemies: [[10.31, 11.28, 45], [25.63, 11.13, 50], [36.25, 10.97, 45]],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  // 'back' trees are drawn only in the dim back layer.
  trees: [
    [1.5, 14, 3], [4, 14, 2], [7.5, 13, 3], [10, 14, 1], [13.5, 12, 3], [16.5, 14, 2], [18.5, 14, 3],
    [22, 13, 2], [24.5, 14, 3], [27, 13, 1], [30, 12, 3], [33, 14, 2], [35.5, 14, 3], [38, 13, 2],
    [40.5, 14, 1],
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[3, 14, 'redcap'], [13.5, 12, 'redcap'], [17.5, 14, 'redcap'], [24.5, 14, 'sage'], [33.5, 14, 'redcap']],
};
