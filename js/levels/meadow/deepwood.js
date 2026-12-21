// The deepwood: the old, dark forest west of the hill, where packs of shadow wolves hunt (see beasts.js).
// You can't walk here from the village: the hill is too high to climb from the east. Fly or leap over
// it, or run through the hill's tiny tunnel as a mouse. Under the ridge on its east side the tunnel
// carries on down into the burrows (burrows.js), and a second burrow opens between the roots at the
// forest's west edge. Going home is easier: the ridge steps up to the top of the hill.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'deepwood',
  at: { eastOf: 'mesas' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '................................................................',
    '............................................................####',
    '............................................................####',
    '........................................................########',
    '....................................................############',
    '....................................................############',
    '..............................BBBB..............################',
    '............BB................BBBB.......B......#####,mmmmmmmmmm',
    '##,,###############################################,m,##########',
  ],

  // Beasts that walk the ground (see beasts.js): [column, row of the ground they stand on, kind, how far
  // they pace each way in tiles]. Two packs of wolves: a pair in the west, three in the middle.
  beasts: [[10, 14, 'wolf', 3], [16, 14, 'wolf', 3], [36, 14, 'wolf', 3], [42.5, 14, 'wolf', 2], [45, 14, 'wolf', 3]],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[31.5, 9.6]],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  trees: [
    [1.5, 14, 2], [4.5, 14, 3], [8, 14, 3], [11.5, 14, 2.5], [14.5, 14, 3], [18, 14, 3], [21.5, 14, 2], [24.5, 14, 3],
    [27.5, 14, 3], [35, 14, 3], [38.5, 14, 2.5], [42, 14, 3], [46, 14, 3], [49.5, 12, 2], [53.5, 10, 2.5], [58, 9, 2], [61.5, 7, 2],
    [7.5, 14, 2.4, 'back'], [6.5, 14, 2.8, 'back'], [10, 14, 2.2, 'back'], [13, 14, 2.6, 'back'], [16.5, 14, 2.8, 'back'],
    [20, 14, 2.4, 'back'], [23, 14, 2.8, 'back'], [26, 14, 2.2, 'back'], [29.5, 14, 2.6, 'back'], [33, 14, 2.8, 'back'],
    [37, 14, 2.4, 'back'], [40.5, 14, 2.8, 'back'], [44, 14, 2.2, 'back'], [47, 14, 2.6, 'back'],
  ],

  // Passages to other areas (see woods.js): tiny burrows only.
  exits: [
    { id: 'rootBurrow', name: 'Burrow', kind: 'burrow', area: [2, 2, 13, 14], note: 'A burrow between the roots: far too small for you', mouseNote: 'A burrow between the roots: just right for a mouse' },
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  // Redcaps on the forest floor; glowcaps in the hill's tunnel where it runs on under the ridge.
  forage: [[6, 14, 'redcap'], [23, 14, 'redcap'], [44, 14, 'redcap'], [57, 14, 'glowcap', 0.45]],
};
