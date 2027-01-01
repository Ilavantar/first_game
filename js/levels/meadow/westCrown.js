// The west crown: the left half of the great tree, high over the wolfwood, held up by a limb as thick as an ordinary tree and
// the boughs under it. It isn't closed like the crown over the city: leaves and sky, with gaps that anything that flies can
// slip in through, and guards at every one. Two ways lead up through it to the terrace of the court (courtTerrace.js):
//   the boughs (west)       a climb for the frog, in leap after leap of seven or eight blocks: out from the trunk over the supporting
//                           boughs, up through the hole in the leaves, and from side to side to the gap in the terrace's floor.
//                           No lion, wolf or plain jump makes those. Leaves catch a fall. Who flies through here meets weavers and storm falcons
//   the storm gulf (east)   the open air between the two halves of the crown, straight under the court: a hundred blocks up with nothing
//                           to rest on. The thunder eagles hunt here. Nothing solid may be built in it
// tools/check-levels.mjs checks all that.
// Tiles of its own: `W` living wood, `F` leaves, `J` a plank deck (all solid), `h` open air inside the trunk, `l` open
// air inside the crown. The trunk itself is only drawn, behind everything (`giantTree.trunk`): you climb in front of it.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'westCrown',
  at: { from: 'rootwood', col: -104, row: -173 },
  map: [
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.......................................',
    '......FFFFllllllllllllllllllllllllllllFFFFFFFFFllllllllllllllFFFF.......................................',
    '......FFFFlllllllllllllllllllllllllllllFFFFFFFllllllllllllllFFFF........................................',
    '......FFFllllllllllllllllllllllllllllllllFFFlllllllllllllllllFFF........................................',
    '......FFFlllllllllllllllllllllllllllllllllllllllllllllllllllFFF.........................................',
    '.....FFFlllllllllllllllllllllllllllllllllllllllllllllllllllFFF..........................................',
    '.....FFFllll...llllllllllllllllllllllllllllllllllllllllllllFFF..........................................',
    '.....FFFFll.....llllllllllllllllllllllllllllllllllllllllllFFFF..........................................',
    '......FFFF............llllllllllllllllllllllllllllWWWWWWWWWFFFF.........................................',
    '......FFFF............lllllllllllllllllllllllllllllll...lllFFFF.........................................',
    '.......FFF............llllllll......lllllllllllllll.....lllllFFF........................................',
    '.......FFF............lllllll........lllllllllllll........lllFFF........................................',
    '.......FFFl..........lllllll..........lllllllllllll.........lFFF........................................',
    '......FFFll..........lllll............lllllllllllll.........FFF.........................................',
    '.....FFFFll.........llll...............lllllllllll.........FFFF.........................................',
    '.....FFFFll......llllll..............WWWWWWWWWllll.........FFFF.........................................',
    '....FFFFllll....llllll...................lllllllll.......llFFFF.........................................',
    '....FFFllllll.llllllll....................lllllllll..llllll.............................................',
    '....FFFllllllllllllllll...................lllllllllllllllll.............................................',
    '....FFFlllllllllllllllll.................llllllllllllllllll.............................................',
    '....FFFllllllllllllllllllllllllllllllllllllllllllllllllllll.............................................',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllll.............................................',
    '.....FFFFlllllllllllllllllllllllllllllllllllllWWWWWWlllllll.............................................',
    '.....FFFFllllllllllllllFFFFFFFFFFllllllllllllllllllllllllll.............................................',
    '....FFFlllllllllllllllllFFFFFFFFllllllllllllllllllllllllllllllFFF.......................................',
    '....FFFlllllllllllllllllllFFFFlllllllllllllllllllllllllllllllFFF........................................',
    '....FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF........................................',
    '....FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF........................................',
    '....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF........................................',
    '.....FFFFlllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFF........................................',
    '......FFFFlWWWWWWWWWllllllllllllllllllllllllllllllllllFFFFFFFFFF........................................',
    '......FFFlllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFF........................................',
    '.......FFFlllllllllllllllllllllllllllllllllll....llllllllllllFFF........................................',
    '.......FFFllllllllllllllllllllllllll......ll.......lllllllllFFF.........................................',
    '.......FFFlllllllllllllllllllllllll.................llllllllFFF.........................................',
    '......FFFFlllllll...lllllllllllllll..................lllllFFFF..........................................',
    '......FFFFllllll......lllllllllllll..................lllllFFFF..........................................',
    '.....FFFFll............llllllllllll..................lllllFFFF..........................................',
    '.....FFFll............llWWWWWWWWWlll................lllllllFFF..........................................',
    '.....FFFll............llllllllllllll...............lllllllllFFF.........................................',
    '......FFFll...........llllllllllllllll...........llllllllllllFFF........................................',
    '......FFFlll..........lllllllllllllllllllll......llllllllllllFFF........................................',
    '......FFFFllll........llllllllllllllllllllll....lllllllllllllFFFF.......................................',
    '......FFFFlllllllll...lllllllllllllllllllllll..llllllllllllllFFFF.......................................',
    '.....FFFFlllllllllllllllllllllllllllllllllllllllllllllllllllFFFF........................................',
    '....FFFllllllllllllllllllllllllllllllFFFFFFFFFlllllllllllllllFFF........................................',
    '....FFFlllllllllllllllllllllllllllllllFFFFFFFllllllllllllll.............................................',
    '...FFFllllllllllllllllllllllllllllllllllFFFllllllllllllllll.............................................',
    '...FFFlllFFFFFFFFFFFFFFFFFFFFFFFFFlllllllllllllllllllllllll.............................................',
    '...FFFFllFFFFFFFFFFFFFFFFFFFFFFFFllllllllllllllllllllllllll.............................................',
    '....FFFFlFFFFFFFFFFFFFFFFFFFFFlllllllllllllllllllllllllllll.............................................',
    '....FFFFlllllllllllllllllllllllllllllllllllllllllllllllllll.............................................',
    '.....FFFlllllllllllllllllllllllllllllllllllllllllWWWWWWWWWW.............................................',
    '.....FFFlllllllllllllllllllllllllllllllllllllllllllllllllll.............................................',
    '.....FFFllllllllllllllllllllllllllllllllllllll...lll...lllllllFFF.......................................',
    '.....FFFlllllll...llllll..lllllllllllllllllll...........lllllFFF........................................',
    '.....FFFFlllll......ll.....lllllllllllllllll.............llFFFF.........................................',
    '.....FFFFlllll..............lllllllllllllll..............llFFFF.........................................',
    '.....FFFFllll...............llllllllllllllll.............llFFFF.........................................',
    '.....FFFlllll...............lllllllllllllllllll........lllllFFF.........................................',
    '......FFFlll................lllllllllWWWWWWWWWlll...llllllllFFF.........................................',
    '......FFFllll...............lllllllllllllllllllllllllllllllllFFF........................................',
    '.......FFFllll..............lllllllllllllllllllllllllllllllllFFF........................................',
    '.......FFFFlllll..........llllllllllllllllllllllllllllllllllFFFF........................................',
    '.......FFFFlllllll.....lllllllllllllllllll....lllllllllllllFFFF.........................................',
    '......FFFFllllllll....llllllllllllllllll.......lll.....llllFFFF.........................................',
    '......FFFllllllllll..llllllllllllllllll.................lllFFF..........................................',
    '.....FFFlllllllllllllllFFFFFFFFFFlllll...................llFFF..........................................',
    '..........llllllllllllllFFFFFFFFllllll...................lllFFF.........................................',
    '..........llllllllllllllllFFFFllllllll..................llllFFF.........................................',
    '..........lllllllllllllllllllllllllllll.................llllFFFF........................................',
    '..........lllllllllllllllllllllllllllllll..............llllllFFFF.......................................',
    '..........lllllllllllllllllllllllllllllll............llllllllFFFF.......................................',
    '..........llllllllllllllllllllllllllllllll.........llllllllllllFFF......................................',
    '..........llWWWWWWWWWlllllllllllllllllllll.....lllllllllllllllFFF.......................................',
    '..........lllllllllllllllllllll....llllllll..lllllllllllllllllFFF.......................................',
    '..........lllllllllllllllllll.......llllllllllllllllllllllllllFFF.......................................',
    '...FFFFlllllllll....lllllllll........lllllllllllllllllllllllFFFF........................................',
    '...FFFFlllllll.......llllllll...........llllllllllllllllllllFFFF........................................',
    '...FFFFllllll............llll............llllllllllllllllllllFFFF.......................................',
    '....FFFllllll..............l.............lllllllllllllllllllllFFF.......................................',
    '....FFFllllll..............l............llllllllllllllllllllllFFF.......................................',
    '.....FFFlllll............WWWWWWWWW...lllllllllllllllllllllllllFFF.......................................',
    '......FFFllll.............lll..lllllllllllllllllllllllllllllllFFF.......................................',
    '......FFFFlll..........llllllllllllllllllllllllllllllllllllllFFFF.......................................',
    '......FFFFlll....lllllllllllllllllllllllllllllllllllllllllllFFFF........................................',
    '.......FFFFllllllllllllllllllllllllllllllllllllllllllllllllFFFF.........................................',
    '.......FFFlllllllllllllllllllllllllllllllllllllllllllllllllFFF..........................................',
    '.......FFFllllllllllllllllllllllllllllllllllllllllllllllllFFF...........................................',
    '.......FFFllllllllllllllllllllllllllllllllllllllllllllllllFFF...........................................',
    '........FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..........FFFFFF.........................................',
    '..........FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..........FFFFF..........................................',
    '...........FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..........FFFFF..........................................',
    '.............FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..........FFFF...........................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '..................................................WWWWWWWWWWW...........................................',
    '................................................................................WWWWWWWWWWW.............',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '.................................................................WWWWWWWWWW.............................',
    '...............................................................................................WWWWWWWWW',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '....................................................................................WWWWWWWWW...........',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '............................................................FFFFFFFFFFFFFFFFFFFFF.......FFFFFFFFFFFFFFFF',
    '.............................................................FFFFFFFFFFFFFFFFFFF.........FFFFFFFFFFFFFFF',
    '...............................................................FFFFFFFFFFFFFFF..............FFFFFFFFFFFF',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
  ],

  // Beasts that walk the boughs (see beasts.js, treeBeasts.js): [column, row of the ground they stand on, kind, how far they
  // pace each way in tiles].
  beasts: [
    [20, 90, 'stalker', 4], [16, 48, 'stalker', 3], [98, 123, 'stalker', 3], [70, 123, 'snapjaw'], [55, 29, 'snapjaw'],
  ],

  // What flies here (see treeFlyers.js, skyHunters.js): [column, row, kind, how far it ranges to each side in tiles]. A weaver
  // hangs on its thread from whatever is over it.
  skyFoes: [
    [88, 75, 'thunderEagle', 4], [95, 60, 'thunderEagle', 4], [83, 44, 'thunderEagle', 3], [95, 28, 'thunderEagle', 4], [85, 12, 'thunderEagle', 3],
    [28, 72.5, 'weaver'], [53, 56, 'weaver'], [18, 54.5, 'weaver'], [28, 29, 'weaver'], [41, 19, 'weaver'], [74, 3, 'weaver'], [97, 3, 'weaver'],
    [47, 70, 'falcon', 4], [19, 40, 'falcon', 4], [45, 37, 'falcon', 4], [33, 14, 'falcon', 4], [73, 60, 'falcon', 3], [92, 46, 'falcon', 4], [32, 112, 'falcon', 7],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [58, 27.4],
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [57, 8, 'thunderPlume'], [53, 29, 'thunderPlume'], [56, 52, 'thunderPlume'], [57, 90, 'thunderPlume'], [13, 74, 'eaglePlume'], [12, 30, 'eaglePlume'],
    [34, 90, 'skyberry'], [27, 48, 'skyberry'], [11, 90, 'heartwood'], [88, 115, 'goldenSap'], [70, 106, 'goldenSap'], [64, 123, 'skyberry'],
  ],

  // The great tree (see giantTree.js and greatTrunk.js for what these are). limb: the outline of its second stem, like `trunk`.
  giantTree: {
    limb: [
      [44, 0, 2.3], [40, 20, 3], [36, 50, 4.2], [38, 80, 5.5], [50, 100, 7], [74, 113, 8.5],
    ],
    boughs: [
      [40, 86, 21, -9, 1.6], [37, 78, -24, -6, 1.7], [37, 64, 19, -9, 1.5], [36, 55, -26, -7, 1.7], [37, 46, 22, -6, 1.5], [38, 36, -27, -7, 1.5],
      [40, 26, 18, -6, 1.2], [41, 15, -21, -7, 1.2], [72, 112, 20, -12, 1.7], [60, 105, -28, -3, 1.5], [88, 118, 14, -11, 1.4],
    ],
    nests: [
      [57, 29, 'eagle'],
    ],
  },
};
