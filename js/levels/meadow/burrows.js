// The burrows: caves under the deepwood and the mesas. Only a mouse can get in, or whoever beats the guardian
// of the wide tunnel at the west end of the mesas (amberDen.js), which comes out in the amber vault. Three
// tiny tunnels lead down (the hill's tunnel, on under the deepwood's ridge; a burrow between the roots
// at the deepwood's west edge; and one in the mesas), each stepping down into a cave:
//   the root hollow     under the deepwood, where both deepwood tunnels come out, with a gem on a ledge
//   the amber vault     under the mesas, where the mesas' tunnel comes out, with a gem over a rock
//   the crystal deep    a long cavern below the vault, with a pool and a gem on a ledge over it
// The two halves don't meet up here: the root hollow and its east cave are cut off from the vault and the
// crystal deep. Each has a hole in its floor that leads further down, and those two ways only join far below,
// in the ember deep (wormGalleries.js under the crystal deep, spiderShafts.js under the east cave).
// Inside, the caves are tall enough to turn back into a human and fight. Cave crawlers (see
// beasts.js) patrol the floors, and lumps of cave amber lie about.
// tools/check-levels.mjs checks that no other way in is bigger than a mouse.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below. It hangs under the
// mesas and the deepwood: its row 0 is the first row of earth below their ground.
export default {
  id: 'burrows',
  at: { from: 'mesas', col: 0, row: 15 },
  map: [
    '##########################################,m,##################,m,###########################################,m,############',
    '########################################,m,######################,m,################,,,,,,,################,m,##############',
    '############,,,,,,,,##################,m,##########################,m,###########,,,,,,,,,,,,,###########,m,################',
    '############,,,,,,,,################,m,##############################,m,#########,,,,,,,,,,,,,#########,m,##################',
    '############,,,,,,,,,,,,,,,#######,m,##################################,m,#######,,,,,,,,,,,,,#######,m,####################',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,#####,m,######################################,m,#####,,,,,,,,,,,,,#####,m,######################',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,###,m,##########################################,m,######,,,,,,,,,,###,m,########################',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,#,m,##############################################,m,#,,,,,,,,,,,,,#,m,##########################',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,m,##################################################,m,,,,,,,,,,,,,m,############################',
    '################,,,###################################################################,,,,,,################################',
    '#########,,,,,,,,,,###################################################################,,,,,,################################',
    '#########,,,,,,,,,,######################################################################,,,,,,#############################',
    '#########,,,,,,,##,##########################,,,,,,,####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,,#######################',
    '#########,,,,,,,,,,##########################,,,,,,,####,,,,,,,,####,,,,,,,,,,,,,,,,,,######,,,,,,,,,#######################',
    '#########,,,,,,,,,,##########################,,,,,,,,##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,######,,,,,,,,,#######################',
    '#########,,,,##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#########,,,,,,#######################',
    '#########,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###wwwwwwwww###,,,,,,,,,##,,,#########,,,,,,#######################',
    '############,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,,,,,####wwwwwwwww###,,,,,,,,####,,############,,,#######################',
    '############,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,,,,,####wwwwwwwww###,,,,,,,,####,,########,,,,,,,#######################',
    '##############################,,,#############################################################,,,,,,,#######################',
  ],

  // Beasts that walk the ground (see beasts.js): [column, row of the ground they stand on, kind, how far
  // they pace each way in tiles]. Cave crawlers: one in the root hollow, two in the amber vault, three in the deep.
  beasts: [
    [83.5, 9, 'crawler', 1.2], [12, 9, 'crawler', 1.5], [23, 9, 'crawler', 2],
    [46, 19, 'crawler', 1], [53, 19, 'crawler', 1.5], [76, 19, 'crawler', 2.5],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[82, 3.6], [16.5, 5.5], [65.5, 12.4]],

  // Glowing crystals (drawn like the ones in the sea's grottos, see seaCity.js):
  // [column, floor row (or ceiling row for hanging ones: the first open row under the rock), size, hanging?].
  seaCity: {
    crystals: [
      [92.5, 9, 0.8], [86, 1, 0.7, true], [89.5, 1, 0.6, true], [16.5, 12, 0.6], [25.5, 9, 0.7], [17, 2, 0.8, true],
      [42, 19, 0.8], [50, 17, 0.7], [58.5, 12, 0.8, true], [70, 16, 0.9], [84, 19, 0.7], [96, 17, 0.9], [78, 12, 0.7, true],
    ],
  },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  // Cave amber (rare, only here) and glowcaps.
  forage: [
    [24.5, 9, 'caveAmber'], [10, 17, 'caveAmber'], [52, 19, 'caveAmber'], [84.5, 19, 'caveAmber'], [66.5, 13, 'caveAmber'],
    [93, 9, 'glowcap'], [21, 9, 'glowcap'], [44, 19, 'glowcap'], [73, 19, 'glowcap'],
  ],
};
