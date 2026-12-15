// The first area of the world, as plain data. level.js turns it into tiles, water and spawns.
//
// The world is a 2D grid of tiles, 32 units each. `map` has one string per row, top to bottom,
// one character per tile, left to right. Every position below is in tiles: [column, row],
// counted from the top-left corner, and fractions are fine. Anything outside the map is solid
// rock below and to the sides, and open sky above.
//
// Tiles:
//   .  open air (sky behind)
//   ,  open air inside a cave (dark rock behind)
//   #  earth
//   B  earth block (the brown bricks of hills and cliffs)
//   =  floating stone (sky platforms)
//   ~  water (sky behind)
//   w  water inside a cave (dark rock behind)
//   S  sky stone: the flying city's islands (marble paving on top, a bridge if only one row)
//   m  a tiny tunnel: solid, except for a gap along its bottom that only mouse form fits through
//
// To grow the world, add columns to every row (keep them all the same length) or add rows.
// Rows added at the top push everything down, so add 1 to every row number below.
//
// Layout, left to right:
//   cols   0-19   a hill 9 tiles tall, too high to jump onto (a human jumps about 3.7).
//                 A tiny tunnel runs through its base (row 19); only mouse form fits.
//   cols  20-43   woods, with a path between the trees leading deeper into the forest,
//                 to the hunting grounds (levels/hunting.js), at the village's left edge
//   cols  44-91   the forest people's village: huts, a green obelisk, a campfire and villagers
//   cols  92-133  forest
//   cols 134-181  open ground for the player's town (empty for now) and the obelisk
//   cols 182-251  a big lake with sky platforms above it, and the ruins of a sunken temple
//                 with the third obelisk on its floor. A sky gate sits on the highest
//                 platform, and a sunken gate is at the far end of an underwater tunnel
//                 in the bottom right corner. The tunnel is 26 tiles long under solid rock:
//                 a human swims about 3 tiles a second and has 6 seconds of breath, so only
//                 fish form can reach the far end.
//   cols 252-269   the cliff past the lake, stepping down to
//   cols 270-339   plains under the flying city of the sky people. Its islands (`S` tiles)
//                 float at rows 6-8, high above the plains: from the sky gate's platform hop
//                 east over a floating stone, or leap up from the cliff top with High jump,
//                 or fly up as a bird. West to east: the gate island, a bridge, the central
//                 plaza with the great hall and the sky obelisk, a stepped bridge down to the
//                 garden island, and a lone islet high up with a gem.
//   cols 340-379   the drake skies: the plains go on under open sky, with a trail of floating
//                 stones (rows 6-11) climbing east toward the crags, and a ledge on the
//                 crags' face (row 13). Two drakes patrol this stretch of sky.
//   cols 380-459   the drake crags: a sheer wall of rock 13 blocks tall, far too high to jump,
//                 with its flat top at row 7: rock spires, the drakes' nests (a gem in one),
//                 two more drakes, and a storm gate at the far east end with a gem beside it.
//                 Reach the top along the floating stones or the ledge with High jump, or fly.

export default {
  name: 'Meadow',
  title: 'The forest village',

  map: [
    '............................................................................................................................................................................................................................................................................................................................................................................................................................................................................',
    '............................................................................................................................................................................................................................................................................................................................................................................................................................................................................',
    '..........................................................................................................................................................................................................................................................................................................................................SSSS..............................................................................................................................',
    '.....................................................................................................................................................................................................................................................======................................................................................SS.......................................................................BB......................................................',
    '....................................................................................................................................................................................................................................................................................................................................................................................................................BB......................BB..............................',
    '.............................................................................................................................................................................................................................................................====...................................................................................................................................................BB......................BB..............................',
    '...............................................................................................................................................................................................................................................====...................................SSSSSSSSSSSSSSSSSSSSSSSSSSS....................................................................===............................BB..........B...........BB..............................',
    '.............................................................................................................................................................................................................................====..................................SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS...SSS...................................................===....................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '.........#######............................................................................................................................................................................................====....................................................SSSSSSSSSSS........SSSSSSSSSSSSSSSSSSSSSS.......SSSSSSSSSSSSSSSSS........................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '.......###########......................................................................................................................................................................................................................===...........................SSSSSSS............SSSSSSSSSSSSSSSSSS............SSSSSSSSSSSSS............................====..........====..........BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '.....##############.................................................................................................................................................................................===..............===................................................SSS................SSSSSSSSSSSSSS................SSSSSSSSS..........................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '...#################..........................................................................................................................................................................................................................................................................SSSSSSSS.....................SSSSS.........................====...............................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '.###################.......................................................................................................................................................................====.................................................................................................SSSS........................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '####################....................................................................................................................................................................................................................................................................................................................................................................====BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '####################........................................................................................................................................................................................................................................................................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '####################........................................................................................................................................................................................................................................................................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '####################..............................................................................................................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB....................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '####################..............................................................................................................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '####################....................................................................................BBBB.............BB.......................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB................................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'mmmmmmmmmmmmmmmmmmmm..............BB.............................................................BBBB...BBBB....BBB....BBBBB....BBB...............................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB..............................................................................................................BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~wwwwwwwwwwwwwwwwwwwwwwwwww################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~wwwwwwwwwwwwwwwwwwwwwwwwww################################################################################################################################################################################################################',
    '######################################################################################################################################################################################~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~wwwwwwwwwwwwwwwwwwwwwwwwww################################################################################################################################################################################################################',
    '############################################################################################################################################################################################################################################################################################################################################################################################################################################################################',
    '############################################################################################################################################################################################################################################################################################################################################################################################################################################################################',
  ],

  // The row the distant background hills sit on (the usual ground level).
  horizon: 20,

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [189, 11.5], [206, 7.5], [222.5, 6.5], [241, 5.5], [240, 29],
    // under the sky city's central island, and on the lone islet above the gardens
    [289.5, 14], [331.5, 1.3],
    // in a drakes' nest on the crags, and beside the storm gate at the far end
    [413, 6.3], [457, 6.2],
  ],

  // Flying enemies circle in place: [column, row] of the orbit's centre, orbit radius in units.
  // None in the village or in town.
  enemies: [
    [25, 16.5, 50], [38, 17, 45],
    [102.31, 17.28, 45], [117.63, 17.13, 50], [128.25, 16.97, 45], [196.06, 17.81, 50], [210.13, 17.66, 55], [231.69, 13.81, 50],
    // around the sky city's islands
    [257, 11.5, 45], [305, 12.5, 50], [327, 9, 45],
  ],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  // 'back' trees are drawn only in the dim back layer.
  trees: [
    // on top of the hill
    [5.5, 11, 1], [11, 8, 3], [15.5, 8, 2],
    // the woods between the hill and the village, with a gap for the path
    [22.5, 20, 3], [25, 20, 2], [27.5, 20, 3], [33.5, 20, 3], [37.5, 20, 2], [40.5, 20, 3],
    // dim trees further back around the path
    [28.6, 20, 2.2, 'back'], [29.4, 20, 1.4, 'back'], [31.7, 20, 1.6, 'back'], [32.5, 20, 2.4, 'back'], [33.4, 20, 1.8, 'back'],
    // around the village
    [45, 20, 3], [47, 20, 2], [72.5, 20, 1], [91, 20, 2],
    // the forest between the village and town
    [93.5, 20, 3], [96, 20, 2], [99.5, 19, 3], [102, 20, 1], [105.5, 18, 3], [108.5, 20, 2], [110.5, 20, 3], [114, 19, 2], [116.5, 20, 3], [119, 19, 1], [122, 18, 3], [125, 20, 2], [127.5, 20, 3], [130, 19, 2], [132.5, 20, 1],
    // the plains under the sky city
    [273, 20, 2], [279.5, 20, 3], [297, 20, 2], [309.5, 20, 3], [322, 20, 2], [336, 20, 3],
    // the plains under the drake skies, up to the foot of the crags
    [346, 20, 2], [357.5, 20, 3], [366, 20, 1], [372, 20, 2],
  ],

  // The forest people's village (scenery for now): see village.js.
  village: {
    // Huts: [column of the centre, ground row, style]. Styles: 'round', 'stilt', 'tree'.
    huts: [[49.5, 20, 'stilt'], [56, 20, 'round'], [76, 20, 'tree'], [83, 20, 'round'], [88.5, 20, 'stilt']],
    // The forest obelisk in the middle of the village: [column, ground row].
    obelisk: [67.5, 20],
    // A campfire: [column, ground row].
    fire: [61.5, 20],
    // Strings of lanterns between hut roofs: [from column, to column, row they hang from].
    lanterns: [[49.5, 56, 17.2], [83, 88.5, 17.2]],
    // Villagers wander back and forth: [column, ground row, how far they wander in tiles].
    villagers: [[52.5, 20, 2], [59.5, 20, 1.5], [64, 20, 1.5], [71, 20, 2], [79.5, 20, 2], [86, 20, 1.5]],
  },


  // Reserved for the faction's underwater structures in the lake.
  underwater: [],

  // The sunken temple on the lake floor (scenery for now): see temple.js.
  // Positions are [column, row of the floor they stand on]; w and h are in tiles.
  temple: {
    obelisk: [203.5, 30],
    ruins: [
      { kind: 'steps', at: [198.5, 30], w: 10 },
      { kind: 'arch', at: [185, 30], w: 3, h: 4 },
      { kind: 'block', at: [189.3, 30] },
      { kind: 'column', at: [192, 30], h: 4.5 },
      { kind: 'column', at: [195, 30], h: 2.6, broken: true },
      { kind: 'column', at: [198, 30], h: 4.5 },
      { kind: 'column', at: [209, 30], h: 4.5 },
      { kind: 'column', at: [212, 30], h: 3.2, broken: true },
      { kind: 'fallen', at: [213.5, 30], w: 3 },
      { kind: 'head', at: [191, 30] },
      { kind: 'wall', at: [217, 30], w: 5, h: 3.5 },
      { kind: 'block', at: [223, 30] },
    ],
    // Seaweed: [column, floor row, height in tiles].
    seaweed: [[183.5, 30, 2], [188, 30, 1.5], [196.5, 30, 1.2], [206.5, 30, 1.6], [210.5, 30, 2.2], [216, 30, 1.4], [224.5, 30, 2.5]],
  },

  // The flying city of the sky people (scenery, on the `S` islands): see skyCity.js.
  // Positions are [column, row of the deck they stand on].
  skyCity: {
    // The sky obelisk on the central plaza: push up at it to wake it for sky towers.
    obelisk: [292, 6],
    // Where the city is, for the welcome message: [first column, width, lowest row].
    area: [258, 76, 9],
    // Buildings: [column, deck row, kind, size]. Kinds: 'gate', 'house', 'tower' (size: height
    // in tiles), 'temple' (the great hall), 'windmill', 'garden' (size: width in tiles), 'statue'.
    buildings: [
      [261, 7, 'gate'], [265, 7, 'house'], [269, 7, 'tower', 4],
      [284.5, 6, 'temple'], [297, 6, 'tower', 5.5], [300, 6, 'house'],
      [312.5, 8, 'windmill'], [317.5, 8, 'garden', 5], [323, 8, 'statue'],
    ],
    // Floating lanterns: [column, row].
    lamps: [[274.5, 4.6], [289, 2.2], [295, 2.6], [303.5, 4], [307.5, 5.2], [320.5, 5]],
    // Clouds drifting around the islands: [column, row, size].
    clouds: [[255, 8.5, 0.9], [265.5, 11, 1.2], [280, 13.5, 0.9], [290, 13, 1.6], [303, 10.5, 0.8], [317, 12, 1.2], [327, 5.5, 1],
             // over the drake skies and the crags
             [344, 14.5, 1.3], [363, 12.5, 1], [391, 3, 1.2], [422, 2, 0.9], [449, 3.5, 1.1]],
    // Sky people drifting about: [column, deck row, how far they wander in tiles].
    folk: [[266.5, 7, 2], [276, 7, 1.5], [280.5, 6, 1.2], [289, 6, 0.8], [299, 6, 1.2], [315.5, 8, 2], [320.5, 8, 1.2]],
  },

  // Drakes: big, fierce flying beasts that guard the skies past the sky city: see drakes.js.
  // [column, row of the middle of their patrol, how far they range sideways and up/down in tiles].
  drakes: [
    [358, 7.5, 10, 3.5], // over the floating stones
    [372, 4.5, 6, 3],    // at the crags' edge
    [410, 3, 9, 1.5],    // over the nests
    [436, 3, 10, 1.5],   // before the storm gate
  ],
  // The drake crags' scenery: nests [column, row they rest on] and the area that names itself
  // when you enter it: [first column, width].
  drakeSkies: {
    area: [340, 120],
    nests: [[397, 7], [413, 7], [442, 7]],
  },

  // The obelisk in the town square: [column, ground row]. Push up at it to wake it (for energy),
  // then to build the temple complex: a shrine behind it and towers around it (see buildings.js).
  obelisk: [158, 20],
  // The six tower slots, left to right: the column each tower stands on, three on each side.
  towerSlots: [146, 149.5, 153, 163, 166.5, 170],

  // Passages to other areas: area is [first column, width, top row, bottom row].
  // An exit with `to: [map id, entry]` takes you there when you push up inside it (see levels/index.js).
  // The others are only shown for now; touching one names it (or shows its note).
  exits: [
    { id: 'west', name: 'Forest path to the hunting grounds', kind: 'path', area: [29, 3, 16, 20], to: ['hunting', 'path'] },
    { id: 'burrow', name: 'Tiny tunnel', kind: 'burrow', area: [20, 1, 19, 20],
      note: 'A tiny tunnel under the hill: far too small for you to fit through',
      mouseNote: 'A tiny tunnel under the hill: just right for a mouse' },
    { id: 'sky', name: 'Sky gate', kind: 'sky', area: [246.5, 3, 0, 3] },
    { id: 'sunken', name: 'Sunken gate', kind: 'sunken', area: [250, 2, 27, 30] },
    { id: 'storm', name: 'Storm gate', kind: 'sky', area: [451.5, 3, 4, 7] },
  ],

  // Where you arrive from other maps: [column, ground row, facing (1 right, -1 left)].
  entries: {
    path: [33.6, 20, 1], // coming back out of the forest path, beside the signpost
  },

  start: [152, 20], // [column, ground row]: in town, next to the obelisk. You come back here when you fall.
};
