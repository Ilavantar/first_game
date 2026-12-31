// The court of the simurgh, at the very top of the great tree, a little under the celestial wind (wind.js): a hall of living
// columns, gold and turquoise, under a dome of leaves full of light. The simurgh, the oldest of all birds, sits on her nest at the
// top of the steps in the east, under a great arch, and birds from everywhere sit in her court. So does an old wolf, who teaches the
// wolves' tongue (teachers.js). You come up through the hole in
// its floor, past the thunder eagles of the storm hollow and the storm gates of the thunder throat (highBoughs.js). It's safe: nothing hunts here (`giantTree.havens`). Feathers she has
// shed lie on the high perches. The falling leaves carry you all the way down.
// Tiles of its own: `W` living wood, `F` leaves, `J` a plank deck (all solid), `h` open air inside the trunk, `l` open
// air inside the crown. The trunk itself is only drawn, behind everything (`giantTree.trunk`): you climb in front of it.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'simurghCourt',
  at: { from: 'rootwood', col: 0, row: -210 },
  map: [
    '......................................................................................................................................................',
    '......................................................................................................................................................',
    '.....................................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF........................................',
    '..................................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....................................',
    '................................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...................................',
    '..............................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF................................',
    '.............................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..............................',
    '............................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF............................',
    '...........................FFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFF...........................',
    '..........................FFFFFFFFFFFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFF.........................',
    '..........................FFFFFFFFFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFFFFF........................',
    '.........................FFFFFFFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFF........................',
    '........................FFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFF......................',
    '.......................FFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFF.....................',
    '.....................FFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllWWWWWWWllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFF....................',
    '....................FFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFF..................',
    '..................FFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFF.................',
    '................FFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFF................',
    '...............FFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFF...............',
    '..............FFFFFFFFFFFFllllllllllllllllllllllllllllllllllWWWWWWWWllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFF...............',
    '..............FFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFF...............',
    '.............FFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFF...............',
    '.............FFFFFFFFFFlllllllWWWWWWWllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFF...............',
    '............FFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...............',
    '...........FFFFFFFFFlllllllllllllllllllllllllllWWWWWWWWlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF..............',
    '..........FFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF..............',
    '.........FFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.............',
    '........FFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF............',
    '.......FFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF..........',
    '......FFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJJJJJJJJllllllllllllllllllFFFFF..........',
    '......FFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJllllllllllllllFFFFFF.........',
    '......FFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJllllllllllllFFFFFF.........',
    '.......FFFFFFFJJJJJJJJJJJJJJJJJJJJJllllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJFFFFFF.........',
    '........FFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.........',
    '........FFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.........',
    '........FFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF........',
    '.......FFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.......',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [50.5, 22.4], [130, 30.4],
  ],

  // A meditation shrine, to enter your soul palace (see soul.js): [column, deck row].
  shrines: [
    [56, 32],
  ],

  // Who you can talk to (see traders.js): [column, deck row, kind].
  traders: [
    [104, 29, 'simurgh'], [73.8, 32, 'greymuzzle'],
  ],

  // A thunder eagle keeps watch outside, over the shoulder of the crown (see treeFlyers.js).
  skyFoes: [
    [16, 9, 'thunderEagle', 6],
  ],

  // The falling leaves (see boughCity.js). area: [first column, width, top row, bottom row].
  exits: [
    { id: 'courtLeaves', name: 'The falling leaves', kind: 'leaves', area: [22, 3, 25, 32], to: ['meadow', 'treeFoot'], note: 'The falling leaves: push up to be carried down to the foot of the tree' },
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [33, 22, 'simurghFeather'], [63.5, 19, 'simurghFeather'], [77, 14, 'simurghFeather'], [124.5, 32, 'simurghFeather'], [21, 14, 'simurghFeather'], [47.5, 24, 'sunfireLily'],
    [133, 32, 'sunfireLily'],
  ],

  // The great tree (see giantTree.js, and boughCity.js for what these are). Buildings here: 'arch' (behind the simurgh's nest), 'column'
  // (size: its height in tiles), 'basin' (of light), 'roses' (size: width in tiles). Lanterns hang from the first open row under
  // leaves or wood. Birds: [column, row of what they sit on, kind 0-4].
  giantTree: {
    havens: [[4, 142, 5, 32, 'court']],
    trunk: [
      [72.5, 9, 2.2], [72.5, 22, 3.4], [72.5, 34, 5.6],
    ],
    boughs: [
      [74, 26, -26, -1.4, 0.9], [73, 22, -13, -2.4, 0.8], [75, 18, 5, -3.4, 0.7], [73, 16, -26, -5, 1], [75, 15, 30, -5, 1], [73, 28, -41, -5.4, 0.9],
    ],
    buildings: [
      [104, 29, 'arch'], [46, 32, 'column', 12], [66, 32, 'column', 15], [82, 32, 'column', 16], [126, 32, 'column', 11], [29, 32, 'column', 9],
      [61, 32, 'basin'], [52, 32, 'roses', 4], [70.5, 32, 'roses', 4], [77.5, 32, 'roses', 3], [130.5, 32, 'roses', 4],
    ],
    lanterns: [
      [49, 25], [52.5, 25], [62, 20], [66, 20], [75, 15], [79, 15], [32, 23], [35, 23],
    ],
    birds: [
      [48.5, 24, 0], [53, 24, 1], [61.5, 19, 2], [66, 19, 3], [75, 14, 4], [79.5, 14, 0], [31, 22, 3], [35.2, 22, 1],
      [48.5, 32, 4], [64, 32, 2], [79.5, 32, 1], [85.5, 31, 0], [89.5, 30, 3], [118.2, 30, 1], [121.2, 31, 2], [128, 32, 4],
    ],
  },
};
