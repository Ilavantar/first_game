// The city of the bough folk, inside the lower crown of the great tree: terraces, rope bridges and round houses on the
// boughs, and the hall of the elders in the trunk itself. You come up through the gate in its floor, in the west. It's safe: nothing
// hunts here (`giantTree.havens`). An ordinary jump takes you from the main deck up the eastern stairs to the
// market, over the trunk's balcony to the western terraces, and up the last terraces to the hole in its roof, in the east, which
// leads on up into the high boughs (High jump or wings). The falling leaves carry you down to the ground.
// Tiles of its own: `W` living wood, `F` leaves, `J` a plank deck (all solid), `h` open air inside the trunk, `l` open
// air inside the crown. The trunk itself is only drawn, behind everything (`giantTree.trunk`): you climb in front of it.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'boughCity',
  at: { from: 'rootwood', col: 0, row: -121 },
  map: [
    '....FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '......FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '......FFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '......FFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '......FFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJlllllllllllllllllllllllFFFFFF....',
    '.....FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '.....FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF...',
    '....FFFFlllllllllllllllllllllllJJJJJJJJJJlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJllFFFFFFF...',
    '....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF...',
    '....FFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '....FFFFFllJJJJJJJJJJJJJJJJJllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJlllllllllllllllllllllFFFFFFF....',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF......',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJlllllllllllllllllllllllllllllllFFFFF......',
    '....FFFFFlllllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.......',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
    '...FFFFFlllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJlllllllllllllllllllllllllllllllllllllllllFFFF......',
    '..FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '..FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '..FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJllllllllllllllllllllllllllllllFFFF.....',
    '..FFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.....',
    '..FFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '...FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJJJJJJlllFFFF......',
    '....FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJllllllllllllllllllllllllllllFFFF......',
    '.....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.....',
    '.....FFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJlllllllllllllllllllllllllllllllllllllllllFFFF.....',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF....',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.....',
    '.......FFFFFJJJJJJJJJJJJJJJJJJJJJJJJJJllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJFFFFFFFF.....',
    '.........FFFFFFFFFFFFFFFFFFFFFFFFFFFFF......FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.......',
    '...........FFFFFFFFFFFFFFFFFFFFFFFFFFF......FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.........',
    '.............FFFFFFFFFFFFFFFFFFFFFFFFF......FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...........',
    '...............FFFFFFFFFFFFFFFFFFFFFFF......FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..............',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [35.5, 6.2], [134, 6.2],
  ],

  // A meditation shrine, to enter your soul palace (see soul.js): [column, deck row].
  shrines: [
    [53, 32],
  ],

  // Who you can talk to (see traders.js): [column, deck row, kind].
  traders: [
    [126, 23, 'bough'], [45.6, 32, 'shaman'], [96.5, 32, 'greymuzzle'], [116.2, 32, 'alchBough'],
  ],

  // The falling leaves: push up in them to be carried down to the foot of the tree. area: [first column, width, top row, bottom row].
  exits: [
    { id: 'cityLeaves', name: 'The falling leaves', kind: 'leaves', area: [16, 3, 26, 32], to: ['meadow', 'treeFoot'], note: 'The falling leaves: push up to be carried down to the foot of the tree' },
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [13, 11, 'skyberry'], [42, 15, 'skyberry'], [96, 17, 'goldenSap'], [122, 8, 'cloudbell'], [130, 32, 'goldenSap'], [84, 32, 'skyberry'],
  ],

  // The great tree (see giantTree.js). havens: where nothing hunts you, [first column, width, top row, bottom row, name].
  // Buildings: [column, deck row, kind, size]. Kinds: 'hut', 'tall', 'hall' (in the trunk), 'font' (of golden sap), 'totem', 'garden'
  // (size: width in tiles), 'pod' (a house hanging from the first open row under a deck or the roof). Lanterns hang the same way.
  // Folk: [column, deck row, how far they wander in tiles].
  giantTree: {
    havens: [[4, 142, 0, 32, 'city']],
    trunk: [
      [72.5, 0, 10.5], [72.5, 17, 12],
    ],
    boughs: [
      [84, 27, 27, -0.6, 1.6], [84, 25, 52, -1.6, 2], [84, 22, 26, -1.4, 1.5], [64, 23, -45, -7.4, 2], [64, 18, -52, -6.4, 1.6], [66, 13, -34, -4.4, 1.4],
      [82, 15, 25, -0.6, 1.3], [82, 13, 55, -4.4, 1.8], [82, 10, 34, -4.4, 1.3],
    ],
    buildings: [
      [74, 17, 'hall'], [24, 32, 'tall'], [31, 32, 'hut'], [47.5, 32, 'totem'], [59, 32, 'hut', 1.1], [66, 32, 'tall', 1.1],
      [75, 32, 'font', 1.3], [83.5, 32, 'garden', 5], [106, 32, 'hut'], [112.5, 32, 'tall'], [120, 32, 'hut', 1.15], [106.5, 26, 'hut', 0.9],
      [117.5, 23, 'totem'], [133, 23, 'hut'], [105.5, 20, 'garden', 4], [22, 15, 'hut'], [29.5, 15, 'tall'], [38, 15, 'hut', 1.1],
      [17, 11, 'hut', 0.9], [23.5, 11, 'garden', 4], [128, 8, 'tall'], [134, 8, 'hut', 0.9], [51.5, 17, 'totem'], [40, 0, 'pod', 1.1],
      [50, 0, 'pod'], [61, 0, 'pod', 0.9], [88, 0, 'pod', 1.1], [98, 0, 'pod'], [126, 0, 'pod', 0.9], [56, 18, 'pod', 0.9],
      [92, 18, 'pod', 0.9],
    ],
    lanterns: [
      [28, 16], [36, 16], [42, 16], [49, 18], [62, 18], [70, 18], [78, 18], [86, 18],
      [96, 18], [104, 21], [109, 21], [119, 24], [128, 24], [134, 24], [14, 12], [20, 12],
      [34, 9], [39, 9], [30, 0], [46, 0], [56, 0], [69, 0], [80, 0], [94, 0],
      [104, 0], [121, 0], [132, 0], [124, 9], [131, 9], [105, 27], [110, 27],
    ],
    folk: [
      [28, 32, 2], [50, 32, 1.5], [62, 32, 2.5], [79, 32, 2], [92, 32, 3], [109, 32, 2],
      [124, 32, 3], [109, 26, 1], [121, 23, 1.5], [70, 17, 3], [84, 17, 4], [26, 15, 1.5],
      [34, 15, 1.5], [20, 11, 1.5], [131, 8, 1.5],
    ],
  },
};
