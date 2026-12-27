// The rootwood: the forest round the foot of the great tree, in the far west. Past it only the giant wolves' land is left
// (wolfwood.js). You get here from the
// mesas over the top of the amber den's cliff (a High jump, the mountain lion or wings), or flying; steps of rock lead down
// this side and back up. Bark stalkers hunt between the trees. The great tree's lowest bough hangs eight blocks over the
// ground, so climbing it takes High jump, or wings.
// The tree goes on in greatTrunk, boughCity, highBoughs and simurghCourt, one above another.
// Tiles of its own: `W` living wood, `F` leaves, `J` a plank deck (all solid), `h` open air inside the trunk, `l` open
// air inside the crown. The trunk itself is only drawn, behind everything (`giantTree.trunk`): you climb in front of it.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'rootwood',
  at: { eastOf: 'wolfwood' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '......................................................................................................................................................',
    '......................................................................................................................................................',
    '..................................................................................................................................................BBBB',
    '..................................................................................................................................................BBBB',
    '..................................................................................................................................................BBBB',
    '..............................................................................................................................................BBBBBBBB',
    '......................................................................................WWWWWWWWWW..............................................BBBBBBBB',
    '..............................................................................................................................................BBBBBBBB',
    '..........................................................................................................................................BBBBBBBBBBBB',
    '..........................................................................................................................................BBBBBBBBBBBB',
    '..........................................................................................................................................BBBBBBBBBBBB',
    '..............................................WWWW....................................................................................BBBBBBBBBBBBBBBB',
    '............BBBBBB..........................WWWWWWW.................................................WWWWW.............................BBBBBBBBBBBBBBBB',
    '............BBBBBB..........................WWWWWWW...............................................WWWWWWWWW...........BBBBBB..........BBBBBBBBBBBBBBBB',
    '######################################################################################################################################################',
    '######################################################################################################################################################',
  ],

  // Beasts that walk the ground (see beasts.js, treeBeasts.js): [column, row of the ground they stand on, kind, how far
  // they pace each way in tiles]. A snapjaw is a plant: it never leaves its spot.
  beasts: [
    [24, 14, 'stalker', 3], [36, 14, 'stalker', 3], [78, 14, 'stalker', 4], [126, 14, 'wolf', 3], [130, 14, 'wolf', 2], [56, 14, 'snapjaw'],
    [92.5, 14, 'snapjaw'],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [8, 12.6], [102.5, 10.4],
  ],

  // Where the falling leaves set you down (boughCity.js, simurghCourt.js): [column, ground row, facing].
  entries: { treeFoot: [114.5, 14, -1] },

  // Trees (scenery only): [column, row of the ground they stand on, size, optional 'back'].
  trees: [
    [1.5, 14, 2], [6, 14, 2.5], [8.5, 14, 3], [12.5, 12, 2.5], [16, 12, 3.4], [20, 14, 3], [23.5, 14, 3.4], [26.5, 14, 2.5], [30.5, 14, 3],
    [33, 14, 3], [36.5, 14, 3.4], [40.5, 14, 2], [44, 12, 3.4], [102, 12, 3.4], [104.5, 12, 2.5], [108.5, 14, 3], [111.5, 14, 2], [116, 14, 2],
    [119, 13, 2.5], [123, 13, 3.4], [126.5, 14, 2], [130, 14, 2.5], [133, 14, 2.5], [136.5, 11, 3], [140, 8, 2], [144, 5, 2.5], [148.5, 2, 3],
    [0.5, 14, 4.2, 'back'], [3, 14, 4.2, 'back'], [6, 14, 3.6, 'back'], [9, 14, 3.6, 'back'], [11.5, 14, 3.6, 'back'], [13.5, 12, 3.6, 'back'], [16.5, 12, 5, 'back'], [18.5, 14, 5, 'back'], [20.5, 14, 3.6, 'back'],
    [22.5, 14, 3, 'back'], [25.5, 14, 3, 'back'], [28.5, 14, 3, 'back'], [31, 14, 4.2, 'back'], [33, 14, 5, 'back'], [36, 14, 5, 'back'], [39, 14, 5, 'back'], [41.5, 14, 3.6, 'back'], [43.5, 14, 3, 'back'],
    [45.5, 12, 3, 'back'], [48, 11, 3, 'back'], [51, 14, 3.6, 'back'], [97, 14, 3.6, 'back'], [99, 13, 3, 'back'], [101.5, 12, 3, 'back'], [104.5, 12, 4.2, 'back'], [107, 14, 3.6, 'back'], [109, 14, 3, 'back'],
    [112, 14, 3, 'back'], [115, 14, 5, 'back'], [117, 14, 5, 'back'], [119.5, 13, 5, 'back'], [123, 13, 5, 'back'], [125, 14, 3, 'back'], [128, 14, 5, 'back'], [130.5, 14, 3, 'back'], [132.5, 14, 5, 'back'],
    [135.5, 11, 3.6, 'back'], [138, 8, 4.2, 'back'], [140, 8, 4.2, 'back'], [142.5, 5, 3, 'back'], [145, 5, 5, 'back'], [148, 2, 4.2, 'back'],
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [4, 14, 'redcap'], [20.5, 14, 'redcap'], [41, 14, 'redcap'], [117, 14, 'redcap'], [52, 14, 'goldenSap'], [96.5, 14, 'goldenSap'],
    [94, 6, 'goldenSap'],
  ],

  // The great tree (see giantTree.js). trunk: its outline, [column of the middle, row, half its width in tiles].
  // boughs: [from column, row, columns, rows further, thickness in tiles], drawn behind the climb.
  giantTree: {
    trunk: [
      [72.5, 4, 17], [72.5, 9, 19.5], [72.5, 12, 23], [72.5, 15, 28],
    ],
    boughs: [
      [86, 9, 9.5, -2.4, 1.1],
    ],
  },
};
