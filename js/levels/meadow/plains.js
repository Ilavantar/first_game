// The cliff past the lake, stepping down to the plains under the flying city of the sky people
// (the city itself is skyCity.js, floating above this region).
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'plains',
  at: { eastOf: 'lake' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    'BBBBBBBBBBBB............................................................................',
    'BBBBBBBBBBBBBB..........................................................................',
    'BBBBBBBBBBBBBBBB........................................................................',
    'BBBBBBBBBBBBBBBBBB......................................................................',
    '########################################################################################',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[37.5, 0]],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  // 'back' trees are drawn only in the dim back layer.
  trees: [[21, 14, 2], [27.5, 14, 3], [45, 14, 2], [57.5, 14, 3], [70, 14, 2], [84, 14, 3]],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[5, 10, 'sage'], [33, 14, 'sage'], [52, 14, 'sage'], [77, 14, 'sage']],
};
