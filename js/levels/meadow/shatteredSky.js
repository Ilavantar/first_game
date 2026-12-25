// The shattered sky: where the older sky city broke apart, above the broken stair. Belts of thundercloud
// (`T` tiles) lie across it, one over another, each with fewer holes than the one below: five, three, two, and
// at last one, in the far west, up into the dragon kingdom. Curtains of cloud hang between them, so the way
// winds more the higher you get. To the west it's open sky: you can fly in from there, round the ends of the belts. Every hole and passage of that way is wide enough for the elder dragon.
//
// In five places the ruins drift so close together that only a small bird fits between them: gaps one tile
// high, joints two wide. The star shards lie deep inside those, and nowhere else in the world.
// `node tools/check-levels.mjs` checks both: the elder dragon gets to the kingdom, and nothing bigger than
// a bird gets to a star shard.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'shatteredSky',
  at: { from: 'brokenStair', col: 0, row: -66 },
  map: [
    '.............TTT..............TTTTTTTTTT...............TTTT............TTTTTTTTTTT............TTTTT..............TTTTTTTTTT.........TTTTTTTTT..............TTTTTT...........TTTTTTTTTTT.............TTTT..............TTTTTTTTTT...........TTTTTT...............TTTTTTTT..........TTTTTTTTT...............TTTT............TTTTTTTTTTT...',
    '..........TTTTTTRR.......RRTTTTTTTTTTTTTTTT.......TTTTTTTTTTTTTT....TTTTTTTTTTTTTTTTTT..TTTTTTTTTTTTTTT.......TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT......TTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTTTTT..TTTTTTTTTTTTTTTTTT',
    '....TTTTTTTTTTTRRR.......RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.TTTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTTTTTTTT...TTT',
    '.......TTTTTTTT..........TT..TTTTTTTTT.....TTTTTTT...TTTTTTTTT..TTTT........TTTTTTTTT.TT...........TTTTTTTTTTT............TTTTTTTTT.............TTTTTTTTTTT..............TTTTTTTTT........TTTTTTTTTTTTTTT....TTTTT.....TTTTTTTTTT..............TTTTTTTTTTTTTT.........TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTTT..........',
    '............................................................TTT...........................................................TTT........................RRRRRRRRRRRRRRR..RRRRRRR..RRR..RRRRRR..RRRRR..............................................TTT...............................................TTTT...................................',
    '.............................................................TTT..........................................................TTT........................RRRRRRRRRRRRRRR..RRRRRRR..RRR..RRRRRR..RRRRR..............................................TTT...............................................TTTT...................................',
    '.............................................................TTT...........................................................TTT.......................RRRRRRRRRRRRRRR..RRRRRRR..RRR..RRRRRR..RRRRR...............................................TTT...............................................TTTT..................................',
    '............................................................TTT............................................................TTT..................................................................................................................TTT...............................................TTTT...........................RRR....',
    '..............................RRRRRR........TTT.............TTT...........................................................TTT.....................RRRRRRR..RRR..RRRRRRRRRRRRRR..RRRRR..R..RRRRRRRRRRR............................................TTT...............................................TTTT.................................',
    '.............................................TTT...........TTT.....................TTT....................................TTT.....................RRRRRRR..RRRRRRRRRRRRRRRRRRR..RRRRR..RRRRRRRRRRRRRR........................TTT.................TTT...............................................TTTT................RRR..............',
    '.............................................TTT...........TTT.........RRRR........TTT...................................TTT.......RRRRRRRR.......RRRRRRR..RRRRRRRRRRRRRRRRRRR..RRRRR..RRRRRRRRRRRRRR........................TTT................TTT..........................RRRR.................TTTT..................................',
    '............................................TTT.............TTT...................TTT...................RRRR.............TTT.........RRRRR..................................................................................TTT.................TTT...............................................TTTT..................................',
    '..............................RRRR..........TTT.............TTT...................TTT....................RR...............TTT.........................R..R..RRRR..RRRRRRRRRRRRRRRRRR..RRRRRRRRRRRRRRR.......................TTT..................................................................TTTT......RRRRRRRR.....................',
    '...........................................TTT...................................TTT.......RRRRRRRR...................................................RRRR..RRRR..RRRRRRRRRRRRRRRRRR..RRRRRRRRRRRRRRR...........RRR........TTT.........................RRRR..................................................RRRR.......................',
    '...........................................TTT...................................TTT........................................................................................................RR.............................TTT..........................RR.................................................................RRRRR........',
    '............................................TTT...................................TTT..........................................................................RRRRR..RRR..R..RRR..RRRRRR..RRR..............................TTT.........................................................................................................',
    '............................................TTT...................................TTT..........................................................................RRRRR..RRRRRR..RRR..RRRRRRRRRRR..............................TTT.........................................................................................................',
    '.............................................TTT...................................TTT.......................................................................................................................................TTT........................................................................................................',
    '.............TTTTTTT..........TTTTTTTTTT.....TTT.......TTTT............TTTTTTTTTTT.TTT...........................TTTTTTTTTT.........TTTTTTTTT..............TTTTTT...........TTTTTTTTTTT.............TTTT..............TTTTTTTTTT...........TTTTTT...............TTTT..............TTTTTTTTT...............TTTT............TTTTTTTTTTT...',
    '..........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.......TTTTTTTTTTTTTT....TTTTTTTTTTTTTTTTTT..TTTTTTRR.......RR.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT......TTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTRR.......RRTTTTTTTTTTTTTTT........TTTTTTTTTTTTTT..TTTTTTTTTTTTTTTTTT',
    '...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR.......RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR.......RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    '....TTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTTTTTT..............TTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTTTTTTTTTTTT.TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTT....TTT.........TTTTTTT.....TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....T',
    '.......TTTTTTTT..............TTTTTTTTT...............TTTTTTTTT..............TTTTTTTTT..................TTTTT..............TTTTTTTTT...............TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTTT..............TTTTTTTTT.....................................TTTTTTTTT...............TTTTTTTTT..........',
    '.....................................................................................................................TTT.....................................................TTT........................................................................................................................................................',
    '.................................................RRRRRRR..RRRR..RRRRR..RRRRRRR.......................................TTT.....................................................TTT...........................RRR..RRRRRRRR..RRRRRRRRRRRRR.................................................................................................',
    '.................................................RRRRRRR..RRRR..RRRRR..RRRRRRR........................................TTT....................................................TTT...........................RRR..RRRRRRRR..RRRRRRRRRRRRR.................................................................................................',
    '.................................................RRRRRRR..RRRR..RRRRR..RRRRRRR................RRRR....................TTT........................RRRRRRRR........RRRRRRRR.....TTT.....................................RR................................................................................................................',
    '...........................................................RR..........................................................TTT.........................................RRRRR.......TTT..................RRRRRRR..RRRRRR..RRR..R..RRRRRRR..RR..RRRRRR........................................................................................',
    '.............RRRRRRRR...........................RRRRR..RRRRRRRR..RR..RRR..R..R..RRRRR..................................TTT.....................................................TTT.........RRRRR....RRRRRRR..RRRRRR..RRR..RRRRRRRRRRRRRR..RRRRRR...............RRRRRRR..................................................................',
    '...............RRRRR............................RRRRRRRRRRRRRRR..RRRRRRR..RRRR..RRRRR.................................TTT.............TTT......................................TTT...................................................RR..........................RRRR..............TTT...................................RRRRRRRR.......',
    '................RRR.............................RRRRRRRRRRRRRRR..RRRRRRR..RRRR..RRRRR.............RRRRR...............TTT..............TTT....................................TTT...................RRRR..RRR..RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR....................................TTT.....................................RRRRR........',
    '............................RRRRRRRR...................RR........RR.........RR.....................RRR...............TTT...............TTT...................................TTT....................RRRR..RRR..RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR....................................TTT.............RRR.....RRRRRR.......................',
    '.............................RRRRR..............RRRRRRRRR..R..RRRRRR..RRR..RRRRRRRRRRR...............................TTT..............TTT..................RRRRRR............TTT....................RRRR..RRR..RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR.......RRRR..........................TTT.................................................',
    '...............................RR...............RRRRRRRRR..RRRRRRRRR..RRR..RRRRRRRRRRR................................................TTT.....................................TTT................................RR..........................RR......................................TTT................................................',
    '.....................................................................................................................................TTT............................................................RRRRR..RRR..RRRRRRR..RR..RRRRR..R..RRR..RRR......................................TTT................................................',
    '.....................................................RRRRRRR..RRRRRRR..RRRRR.........................................................TTT............................................................RRRRR..RRR..RRRRRRRRRRR..RRRRR..RRRRRR..RRR......................................TTT................................................',
    '.....................................................RRRRRRR..RRRRRRR..RRRRR..........................................................TTT...........................................................................................................................................TTT.................................................',
    '......................................................................................................................................TTT..........................................................................................................................................TTT..................................................',
    '.......................................................................................................................................TTT.........................................................................................................................................TTT..................................................',
    '.............TTTTTTT..............TTTTTT...............TTTT............TTTTTTTTTTT............TTTTT..............TTTTTTTTTT.........TTTTTTTTT...................T...........TTTTTTTTTTT.............TTTT..............TTTTTTTTTT...........TTTTTT...............TTTTTTTT..........TTTTTTTTT...............TTTT..............TTTTTTTTT...',
    '..........TTTTTTTTTTTTRR........RRTTTTTTTTT.......TTTTTTTTTTTTTT....TTTTTTTTTTTTTTTTTT..TTTTTTTTTTTTTTT.......TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....RR........RRTTTTTTTTTTTTTTTTTTTTTTTTTT......TTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTRR........RRTTTTTTTTTTTT',
    '...TTTTTTTTTTTTTTTTTTRRR........RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR........RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR........RRRTTTTTTTTTTT',
    '....TTTTTTTTTTTTTTTT..TT........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTTTTTT......TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....TTTTTTTTT..............TTTTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTTTTTTTTTTTT.TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTT....TTTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....TT........TTTTTTTT.....T',
    '.......TTTTTTTT...................TTTT...............TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTT...............TTTT...................TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTTT..............TTTTTTTTT..............TTTTTTTTT..............TTTTTTTTT......................TT..........',
    '........................................................................................................................................................................................................................................................................................................................................',
    '................................................................................................................................................................................................................RRRR..RRRRRRRRRRRRR.....................................................................................................',
    '........................................................................RRRRRRR..RRRRRRR........................................................................................................................RRRR..RRRRRRRRRRRRR.....................................................................................................',
    '............RRRR........................................................RRRRRRR..RRRRRRR...............................................................................................................................RR...............................................................................................................',
    '.............RR..........................................................RR.............................RRRRRRRR..........................................................................................RRRRRRR..RRRRRRR..RRRR..RRRRRR............................RRRRR...............................................................',
    '................................................................RRRRRRRRRRRRRRRRRRRRRR..RR..RR............RRRR..................................................................RRRRRR......RRRRRR........RRRRRRR..RRRRRRR..RRRR..RRRRRR....................................................................................RRRRRRR.....',
    '................................................................RRRRRRRRRRRRRRRRRRRRRRRRRR..RR..........................................................................................................................................................................................................................................',
    '.....................................................RRR....................................RR.............................RRRRR........................................................................RRRRRR..RRRR..R..R..RR..RRR..RRRRR.......RRRRRRRR...............................................................................',
    '................................................................RR..R..RRRRRRR..RR..RRR..RRRRR..........................................................................................................RRRRRR..RRRR..RRRR..RRRRRRR..RRRRR..............................................................................................',
    '.........RRRR...................................................RR..RRRRRRRRRRRRRR..RRR..RRRRR..............................................................................................................................................................................................RRRR..........................RRRRRRR.......',
    '..........................................RRRR......................................RR.......................................................................RRRRR......................................RRRRRRRR..R..RRR..RRRRRRRRR..RRR........................................RRRRRRRR....................................RRRR........',
    '........................................................................RRR..RRRRR..RRR.......................................................................RRR.......RRR.............................RRRRRRRRRRR..RRR..RRRRRRRRR..RRR..........................................RRRR......................RRRRRR......................',
    '........................................................................RRR..RRRRR..RRR.................................................................................................................................................................................................................................................',
    '........................................................................................................................................................................................................................................................................................................................................',
    '........................................................................................................................................................................................................................................................................................................................................',
    '........................................................................................................................................................................................................................................................................................................................................',
    '.............TTTTTTT..........TTTTTT...................TTTT............TTTTTTTTTTT............TTTTT.................TTTTTTT.........TTTTTTTTT..............TTTTTT.....................T.............TTTT..............TTTTTTTTTT................................TTTTTTTT..........TTTTTTTTT...............................TTTTTTTTTTT...',
    '..........TTTTTTTTTTTTTTTTTTTTTTTTTTRR...........RRTTTTTTTTTTTTT....TTTTTTTTTTTTTTTTTT..TTTTTTTTTTTTTTRR..........RRTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTTTTTTTTTTTRR............RRTTTT......TTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTTTTTTTTRR..........RR.....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT........TTTTRR...........RRTTTTTTTTTTTTTTT',
    '...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR...........RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR..........RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR............RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR..........RRRTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTRRR...........RRRTTTTTTTTTTTTTT',
    '....TTTTTTTTTTTTTTTT.....TTTTTTTTTTTTT...........TTTTTTTTTTTTTTTTTTT...TTTTTTTTTTTTTTTTTT......TTTTTTTTT..............TTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTTT.....TTTT..............T...TTTTTTTTTTTTTTTTTTTTTTTT.TTTTTTTTTTTTTTTTTT.....T...........TTTTTTT....TTTTTTTTTTTTTTTTTTT.....TTTTTTTTTTTTTTTTT.............TTTTTTTTTTT.....T',
    '.......TTTTTTTT..............TTTTTTT.............T...TTTTTTTTT..............TTTTTTTTT..............TTT.T..................TTTTTTTTT...............TTTTTTTTT.....................................TTTTTTTTT..............TTTTTTTTTT.....................TT..............TTTTTTTTT..............TTTTTTTTT...................TTTTT..........',
    '........................................................................................................................................................................................................................................................................................................................................',
  ],

  // Gems to collect: [column, row] of the gem's centre. One in each dense field of ruins, the rest on platforms.
  gems: [
    [87, 49.3], [209, 54.3], [76, 28.3], [229, 27.3], [186, 15.3], [32, 11.3], [292, 30.3], [134, 9.3],
  ],

  // Drakes: [column, row of the middle of their patrol, how far they range sideways and up/down in tiles].
  drakes: [
    [304, 48, 6, 1.5], [32, 49, 6, 1.5], [140, 48, 6, 1.5], [251, 56, 6, 1.5], [287, 34, 6, 1.5], [40, 32, 6, 1.5],
  ],

  // The high skies' own beasts (see skyFoes.js): [column, row, kind, how far it ranges to each side].
  // A gargoyle's row is the one it perches on.
  skyFoes: [
    // Gargoyles
    [43.5, 54, 'gargoyle'], [277, 54, 'gargoyle'], [158.5, 54, 'gargoyle'], [247, 51, 'gargoyle'], [55, 51, 'gargoyle'],
    [260, 28, 'gargoyle'], [319, 29, 'gargoyle'], [190.5, 28, 'gargoyle'], [159, 32, 'gargoyle'], [15, 28, 'gargoyle'],
    [98, 13, 'gargoyle'], [312, 9, 'gargoyle'], [209.5, 13, 'gargoyle'], [270.5, 10, 'gargoyle'], [317, 14, 'gargoyle'],
    // Storm wyverns
    [309, 49, 'wyvern', 5], [160, 46, 'wyvern', 5], [235, 48, 'wyvern', 5], [285, 29, 'wyvern', 5],
    [180, 36, 'wyvern', 5], [126, 36, 'wyvern', 5], [43, 33, 'wyvern', 5], [274, 6, 'wyvern', 5], [229, 8, 'wyvern', 5],
    [66, 9, 'wyvern', 5], [108, 8, 'wyvern', 5], [314, 6, 'wyvern', 5],
    // Storm wisps: in the passages between the dense ruins, and by the holes in the clouds
    [90.5, 55.5, 'wisp', 2.5], [91, 47.5, 'wisp', 2], [230.5, 46.5, 'wisp', 2.5], [71.5, 31.5, 'wisp', 3.5],
    [61, 31.5, 'wisp', 3], [82, 25.5, 'wisp', 3], [73.5, 27.5, 'wisp', 4], [235.5, 29.5, 'wisp', 3.5],
    [228, 26.5, 'wisp', 4], [235.5, 25.5, 'wisp', 3.5], [224, 33.5, 'wisp', 4], [196.5, 5.5, 'wisp', 2.5],
    [195, 14.5, 'wisp', 4], [154, 37, 'wisp', 3], [310, 37, 'wisp', 3], [28, 37, 'wisp', 3], [99, 16.5, 'wisp', 3],
    [265, 16.5, 'wisp', 3], [99, 24.5, 'wisp', 3],
  ],

  // Ruins and nests, as in drakeSkies.js.
  drakeSkies: {
    ruins: [
    [286, 53, 'statue'], [137, 10, 'statue'], [242.5, 51, 'rubble'], [96, 13, 'rubble'], [301.5, 55, 'column', 2],
    [165, 26, 'statue'], [263, 48, 'column', 2.5], [319, 53, 'rubble'], [193, 49, 'column', 2.2], [11, 53, 'statue'],
    [249.5, 13, 'column', 1.3], [178, 49, 'statue'], [32.5, 8, 'statue'], [126, 51, 'statue'], [73, 10, 'rubble'],
    [300.5, 31, 'statue'], [160.5, 54, 'column', 2.4], [18.5, 28, 'statue'],
    ],
    nests: [
    [32, 31], [274, 54], [151, 26], [320.5, 49],
    ],
  },

  // Names the place when you first fly in: [first column, width, top row, bottom row, name].
  highSkies: { areas: [[0, 328, 0, 65, 'shattered']] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind].
  // The star shards are all inside the dense fields of ruins.
  forage: [
    [79, 53, 'starShard'], [70, 53, 'starShard'], [223, 52, 'starShard'], [216, 52, 'starShard'], [61, 33, 'starShard'],
    [54, 29, 'starShard'], [68, 29, 'starShard'], [220, 28, 'starShard'], [216, 35, 'starShard'], [230, 35, 'starShard'],
    [185, 9, 'starShard'], [159, 9, 'starShard'], [152, 13, 'starShard'], [170, 16, 'starShard'],
    [132, 10, 'sunfireLily'], [322, 7, 'sunfireLily'], [248.5, 32, 'sunfireLily'], [94.5, 13, 'sunfireLily'],
    [302, 31, 'sunfireLily'], [156.5, 32, 'sunfireLily'], [29.5, 31, 'sunfireLily'], [257.5, 28, 'sunfireLily'],
    [105.5, 11, 'sunfireLily'], [34.5, 31, 'cloudglass'], [278.5, 54, 'cloudglass'], [147, 26, 'cloudglass'],
    [318, 49, 'cloudglass'], [245, 51, 'cloudglass'], [96.5, 26, 'cloudglass'],
  ],
};
