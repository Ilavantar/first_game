// The high boughs: inside the crown of the great tree, over the city of the bough folk. A last climb for High jump, among
// snapjaws, stalkers and hornets, up to the last bough. Over it lies the storm hollow, a wide open cavern of leaves where the
// thunder eagles fly, the guards of the simurgh. Her court is on the far side of it, thirty blocks up. The one way there is the
// thunder throat: a passage through the leaves of the hollow's roof. You go in from below in the middle (columns 64-71), fly west past
// three storm gates (stormGates.js) and two more eagles, and up through the hole in the court's floor, past a fourth gate.
// No jump gets there: it takes wings (or Levitation), and the leaves shut every other way.
// Three clouds of leaves float in the hollow, to rest your wings on, if the eagles let you.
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
    '.......FFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF......',
    '......FFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF.....',
    '......FFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFF....',
    '.....FFFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '.....FFFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '.....FFFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '.....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF....',
    '......FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '......FFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '......FFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF......',
    '.....FFFllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '....FFFFlllllllllllllllllllllllllllllllllllllllllllllllllFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '...FFFFFllllllllllllllFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '...FFFFFlllllllllllllllFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '..FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFFFFllllllllllllllllllllllllllFFFFF.....',
    '..FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFFFllllllllllllllllllllllllllllFFFFF.....',
    '..FFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF.....',
    '..FFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '...FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF......',
    '...FFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
    '....FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
    '....FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFF.......',
    '....FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF......',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.....',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWWWWllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF....',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF...',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF...',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF...',
    '.....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFF...',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF....',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFF....',
    '......FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWWlllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '......FFllllllllllllllWWWWWWWWWWWllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '......FFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF.....',
    '.....FFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '....FFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '...FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '...FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFF....',
    '...FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWlllllllllFFFFFF.....',
    '...FFFFFFlllllllllllllllllllllllllllllllWWWWWWWWWWWWWlllllllllllllllllllllllllllllllllllllllllllWWWWWWWWWWlllllllllllllllllllllllllllllllllFFFFFF.....',
    '...FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFF......',
    '....FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFF.......',
    '....FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
    '....FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllFFF.......',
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

  // What flies here (see treeFlyers.js): [column, row, kind, how far it ranges to each side in tiles].
  skyFoes: [
    [95, 35, 'hornet', 2], [92, 36.5, 'hornet', 2], [98, 34, 'hornet', 2], [77, 29.5, 'hornet', 2], [80, 28, 'hornet', 2], [40, 35, 'hornet', 2],
    [37, 36, 'hornet', 2], [27, 3, 'thunderEagle', 2], [49.8, 3, 'thunderEagle', 1], [42, 15, 'thunderEagle', 4], [57, 16, 'thunderEagle', 3],
    [84, 10, 'thunderEagle', 6],
    [107, 7, 'thunderEagle', 6],
  ],

  // The storm gates of the thunder throat (see stormGates.js): [first column, width, top row, bottom row, how far into its
  // rhythm it starts, in seconds].
  stormGates: [
    [60, 1, 1, 6, 0], [53, 1, 1, 6, 1.2], [46, 1, 1, 6, 2.4], [35, 8, 0, 1, 0.6],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [27, 31.4], [106, 12.4],
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [137, 48, 'goldenSap'], [70, 48, 'skyberry'], [20, 48, 'skyberry'], [128, 39, 'eaglePlume'], [50, 40, 'eaglePlume'], [74, 25, 'heartwood'],
    [24, 33, 'heartwood'], [26, 12, 'thunderPlume'], [59.5, 10, 'thunderPlume'], [109, 14, 'thunderPlume'], [104, 14, 'thunderPlume'],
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
      [100, 41, 'hornet'], [85, 33, 'hornet'], [44, 41, 'hornet'], [29, 12, 'eagle'], [111, 14, 'eagle'],
    ],
  },
};
