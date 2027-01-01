// The high boughs: inside the crown of the great tree, over the city of the bough folk. A last climb for High jump, among
// snapjaws, stalkers and hornets, up to the last bough. Over it lies the storm hollow, a wide open cavern of leaves right under
// the court of the simurgh, where her guards fly, the thunder eagles. There's nothing in it to rest on, and the court's floor is shut: the
// only way on is out through its mouth in the west, into the storm gulf (westCrown.js). No jump gets there: it takes wings (or Levitation).
// A gap in the leaves in the east lets in whoever flies, past a storm falcon and a weaver.
// tools/check-levels.mjs checks that.
// Tiles of its own: `W` living wood, `F` leaves, `J` a plank deck (all solid), `h` open air inside the trunk, `l` open
// air inside the crown. The trunk itself is only drawn, behind everything (`giantTree.trunk`): you climb in front of it.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'highBoughs',
  at: { from: 'rootwood', col: 0, row: -173 },
  map: [
    '.......FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF......',
    '......FFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF....',
    '.........llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '.........llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '.........llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '.........llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll...lllll...lllllllllllllllllllllllllllllFFFFFFF....',
    '.........lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll......ll......lllllllllllllllllllllllllllFFFFFF.....',
    '........lllllllllll.....lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll................llllllllllllllllllllllllllFFFFFF.....',
    '........lllllllll........lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll.................llllllllllllllllllllllllllFFFFF......',
    '........lllllllll.............llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll.................lllllllllllllllllllllllllllFFFF......',
    '........lllllllll...............lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll..................lllllllllllllllllllllllllllFFFF......',
    '...FFFFFllllllll................lllllllllll...llllllllllllllllllllllllllllllllllllllllllllllllll.................lllllllllllllllllllllllllllFFFF......',
    '...FFFFFllllllll................lllllllll......ll....llllllllllllllllllllllllllllllllllllllllllll................lllllllllllllllllllllllllllFFFFF.....',
    '..FFFFFFllllllll...............lllllllll..............lllllllllllllllllllllllllllllllllllllllllllll............llllllllllllll...llllllllllllFFFFF.....',
    '..FFFFFFFlllllll............llllllllllll..............llllllllllllllllllllllllllllllllllllllllllllllll.....lllllllllll.....l......llllllllllFFFFF.....',
    '..FFFFFFFllllllll....lllllllllllllllllll..............llllllllllllllllllllllllllllllllllllllllllllllll....lllllllllll..............lllllllllFFFFF.....',
    '..FFFFFFFFlllllllllllllllllllllllllllllll............llllllllllllllllllllllllllllllllllllllllllllllllll..llllllllllll..............lllllllllFFFF......',
    '...FFFFFFFllllllllllllllllllllllllllllllll..........lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll..............lllllllllFFFF......',
    '...FFFFFFFlllllllllllllllllllllllllllllllll........lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll............llllllllllFFF.......',
    '....FFFFFFlllllllllllllllllllllllllllllllll....llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll..........lllllllllllFFF.......',
    '....FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll.......lllllllllllllFF.......',
    '....FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll....lllllllllllllFFF......',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.....',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWWWWllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF....',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll......lllllllllllllllllllllllFFFFFF...',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll........lllllllllllllllllllllFFFFFFF...',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll.........llllll.....llllll..............',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll.............lll........lllll..............',
    '......FFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll................l...........................',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll.................l...........................',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWWlllllllllllll.............................................',
    '......FFllllllllllllllWWWWWWWWWWWllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll...........................................',
    '......FFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll..ll............................',
    '.....FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll............llllllFFFFFF....',
    '....FFFFllllllllllll...llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll....lllllllllllllFFFFFF....',
    '...FFFFFlllllllllll......lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '...FFFFFllllll............llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '...FFFFFFllll............lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWlllllllllFFFFFF.....',
    '...FFFFFFllll............lllllllllllllllWWWWWWWWWWWWWlllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWlllllllllllllllllllllllllllllllllFFFFFF.....',
    '...FFFFFFlllll...........llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF......',
    '....FFFFFFlllll..........llllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.......',
    '....FFFFFFlllllll........lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
    '....FFFFFFllllllllllll...lllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
    '...FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFF.......',
    '...FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFF.......',
    '..FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFlllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....',
    '..FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFlllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....',
    '...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFlllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....',
    '...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFlllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFF....',
  ],

  // Beasts that walk the boughs (see beasts.js, treeBeasts.js): [column, row of the ground they stand on, kind, how far they
  // pace each way in tiles].
  beasts: [
    [126, 48, 'stalker', 3], [88, 48, 'stalker', 4], [60, 48, 'stalker', 4], [30, 48, 'stalker', 4], [97.5, 40, 'snapjaw'], [86, 32, 'stalker', 2],
    [66, 25, 'snapjaw'], [124.5, 39, 'snapjaw'], [46, 40, 'snapjaw'], [27, 33, 'stalker', 2],
  ],

  // What flies here (see treeFlyers.js, skyHunters.js): [column, row, kind, how far it ranges to each side in tiles].
  skyFoes: [
    [95, 35, 'hornet', 2], [92, 36.5, 'hornet', 2], [98, 34, 'hornet', 2], [77, 29.5, 'hornet', 2], [80, 28, 'hornet', 2], [40, 35, 'hornet', 2],
    [37, 36, 'hornet', 2], [16, 8, 'thunderEagle', 3], [36, 9, 'thunderEagle', 4], [56, 8, 'thunderEagle', 4], [80, 9, 'thunderEagle', 6],
    [107, 7, 'thunderEagle', 6], [134, 28, 'falcon', 3], [121, 41.5, 'weaver'],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [27, 31.4], [106, 12.4],
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [137, 48, 'goldenSap'], [70, 48, 'skyberry'], [20, 48, 'skyberry'], [128, 39, 'eaglePlume'], [50, 40, 'eaglePlume'], [74, 25, 'heartwood'],
    [24, 33, 'heartwood'],
  ],

  // The great tree (see giantTree.js, and greatTrunk.js for what these are).
  giantTree: {
    trunk: [
      [72.5, 1, 6.5], [72.5, 11, 7.5], [72.5, 31, 9],
    ],
    boughs: [
      [66, 46, -25, -5.4, 1.4], [66, 42, -43, -8.4, 1.6], [82, 45, 23, -4.4, 1.3], [82, 46.5, 46, -6.8, 1.5], [82, 35, 9, -2.4, 1.1], [68, 11, -52, -11, 2.4],
      [80, 11, 56, -11, 2.4], [68, 19, -36, -5.6, 1.1], [80, 20, 32, -4.6, 1.1],
    ],
    nests: [
      [100, 41, 'hornet'], [85, 33, 'hornet'], [44, 41, 'hornet'],
    ],
  },
};
