// The wolfwood: the forest west of the great tree, at the edge of the world, and it belongs to the giant wolves
// (giantWolves.js). Two standing stones mark their border, and a wolf keeps watch beside them (`wolfGuard` in wolfFolk.js).
// Whoever crosses it without having been let in has the whole pack after them. Whoever speaks the wolves' tongue
// (an old wolf in the court of the simurgh teaches it) can talk to the guard, and is a friend of the pack from then on.
// Under the crag in the west is their den: a hall under an overhang, a low throat where the pack leader lies, and
// behind it the shaft down to the wolf road (rootways.js), a second way into the caves.
// From the border to the shaft is a run of just under nine seconds: Invisibility (ten) gets you through, if you don't dawdle.
// tools/check-levels.mjs checks that, that every form fits through, and that nothing else leads into the den.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'wolfwood',
  at: { col: 0 },
  ground: 20, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '........BBBBBBBBBB......................................................................................',
    'BBBBBBBBBBBBBBBBBB......................................................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBB..............................................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB......................................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB......................................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB...............................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB.........................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB.........................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB....................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB...............................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB............................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB............................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB............................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,BBBBBBBBBBBB,,,,,BBBBBBBBB............................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,,,,BBBBBBBB,,,,,,,,,...................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,,,,BBBBBBBB,,,,,,,,,...................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,,,,,,,,,,,,,,,,,,,,,...................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,,,,,,,,,,,,,,,,,,,,,...................................................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,,,,,,,,,,,,,,,,,,,,,..................BBBB.............................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBB,,,,,,,,,,,,,,,,,,,,,,,,,,.................BBBBBB............................',
    '###########################,,,,,########################################################################',
    '###########################,,,,,,,,#####################################################################',
    '###########################,,,,,,,,#####################################################################',
    '##############################,,,,,#####################################################################',
    '###########################,,,,,,,,#####################################################################',
    '###########################,,,,,,,,#####################################################################',
    '###########################,,,,,########################################################################',
    '###########################,,,,,,,,#####################################################################',
    '###########################,,,,,,,,#####################################################################',
    '##############################,,,,,#####################################################################',
    '###########################,,,,,,,,#####################################################################',
  ],

  // The pack (see giantWolves.js): [column, row of the ground they stand on, kind, how far they pace each way in tiles].
  // One that doesn't pace (0) lies in the den and stays there.
  beasts: [
    [63.5, 20, 'giantWolf', 2], [68, 20, 'giantWolf', 1.2], [73, 18, 'giantWolf', 0.8], [78.5, 20, 'giantWolf', 1.6], [82.5, 20, 'giantWolf', 1.5],
    [46.5, 20, 'giantWolf', 0], [50.5, 20, 'giantWolf', 0], [39.5, 20, 'packLeader', 0],
  ],

  // The guard at the border (see wolfFolk.js): [column, ground row, kind].
  traders: [[90.5, 20, 'wolfGuard']],

  // Their land (see wolfLands.js). area: [first column, width, top row, bottom row], up to the border.
  // props: [column, ground row, kind, size]. Kinds: 'stone' (a standing stone of the border), 'skull' (on a post),
  // 'bones', 'bed' (where a wolf sleeps), 'paint' (pictures on the wall of the den, over the ground row).
  wolfLands: {
    area: [0, 88, 0, 28],
    props: [
      [88, 20, 'stone', 1.15], [86.4, 20, 'stone', 0.85], [94.5, 20, 'skull', 1], [60.8, 20, 'skull', 1.1], [57.6, 20, 'bones', 1.1],
      [80.5, 20, 'bones', 0.9], [66, 20, 'bones', 0.8], [46.5, 20, 'bed', 1], [50.5, 20, 'bed', 1], [39.5, 20, 'bed', 1.25],
      [48.5, 20, 'paint', 1], [35.4, 20, 'bones', 0.8],
    ],
  },

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [[44.7, 14, 0.6, true], [31, 13, 0.8, true], [35.6, 20, 0.5], [33.4, 21, 0.5, true]] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[65.5, 20, 'redcap'], [77, 20, 'redcap'], [98, 20, 'redcap'], [101, 20, 'sage'], [29, 23, 'glowcap'], [10, 0, 'cloudbell']],

  // Trees (scenery only): [column, row of the ground they stand on, size, optional 'back'].
  trees: [
    [0.8, 1, 2], [4.7, 1, 2.5], [7.2, 1, 3.4], [10.4, 0, 2.5], [13.9, 0, 3.4], [17.1, 0, 3.4], [20.5, 2, 3.8], [23.1, 2, 2.5], [26.6, 3, 3.4], [28.9, 3, 3.4], [31.9, 3, 3.8], [35.6, 5, 2],
    [38.7, 5, 3.8], [42.1, 6, 3.4], [45.4, 6, 3.8], [49.2, 8, 2.5], [52, 9, 3.8], [54.8, 9, 2], [57.5, 10, 3], [60.3, 20, 3.8], [63.5, 20, 3.4], [67.3, 20, 2], [70, 20, 3], [73.1, 18, 3],
    [75.6, 19, 3.8], [77.9, 20, 2.5], [80.7, 20, 3.4], [84.6, 20, 3], [92.7, 20, 2.5], [95.7, 20, 2.5], [98.9, 20, 3.4], [101.5, 20, 3.8],
    [0.4, 1, 5.6, 'back'], [3, 1, 5, 'back'], [5.3, 1, 4.2, 'back'], [8, 1, 5.6, 'back'], [10.2, 0, 5, 'back'], [12.1, 0, 4.2, 'back'], [14.3, 0, 3.6, 'back'], [16.4, 0, 5, 'back'], [19.4, 2, 3, 'back'], [22.2, 2, 3, 'back'],
    [24.4, 2, 3, 'back'], [26.1, 3, 5.6, 'back'], [28, 3, 5, 'back'], [29.9, 3, 4.2, 'back'], [32.4, 3, 3, 'back'], [35.3, 5, 5.6, 'back'], [38.3, 5, 5.6, 'back'], [41.2, 6, 5, 'back'], [43.2, 6, 3, 'back'], [45.2, 6, 3, 'back'],
    [46.8, 6, 5, 'back'], [48.8, 8, 5, 'back'], [51.1, 8, 5, 'back'], [53.1, 9, 5.6, 'back'], [55, 9, 3.6, 'back'], [58, 10, 3, 'back'], [60.3, 20, 3, 'back'], [63.3, 20, 5, 'back'], [66.2, 20, 3, 'back'], [69.2, 20, 3, 'back'],
    [72.2, 18, 4.2, 'back'], [74.9, 18, 3.6, 'back'], [76.8, 20, 3.6, 'back'], [79.2, 20, 3, 'back'], [82, 20, 5, 'back'], [84.7, 20, 4.2, 'back'], [86.3, 20, 3, 'back'], [89.3, 20, 3, 'back'], [91.9, 20, 5.6, 'back'], [93.6, 20, 5.6, 'back'],
    [96.5, 20, 5.6, 'back'], [99.5, 20, 5, 'back'], [101.7, 20, 3.6, 'back'],
  ],
};
