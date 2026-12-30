// The ember deep, where the two ways down meet: the worm galleries come in from the west and the
// spider shafts through the roof of a tall cavern, the meeting of the ways, with an old dwarven
// waymark. From there the caves turn hot. Lava (`L` tiles) burns whatever touches it and throws you
// back out. First a tunnel cut by lava pits, wider and wider; over its far end, past the way
// down, a side cave of fire opals; then, one level lower, a lake of lava to cross back west on
// stepping stones, spiders and bats overhead. The shaft at its west end leads down to the dwarven road
// (dwarfRoad.js). The hall before the city gate reaches up into this region's south-east corner.
// Loose ground lets a mole by all of the lava: from just before the first pit down to the west shaft, and, for one that came
// down the mole runs (moleRuns.js) into the side cave of fire opals, out through its floor into the hall before the gate.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'emberDeep',
  at: { from: 'burrows', col: 63, row: 52 },
  map: [
    '#,##,,,,,,,,,,,,,,,,,,,,###,###############################################################gggg##############',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,###############################################################gggg##############',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,##,############################################################gggg##############',
    ',,,,,,,,,,,,,,,,,,,,###,,,,,,,,,###########################################################gggg##############',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,#,###,#,#,##,#,##,#####,##,#,#####,##,#,##,#,####,#####gggg##############',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###gggg####,#########',
    '#####,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####',
    '#####,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####',
    '########,,,,,,,,,,,,,#########,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####',
    '########,,,,,,,,,,,,,#########,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,,,,,,,,##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####',
    '##############################gggg##LL#####LLL####LLLL##LLLL#######LLLL####LLLL####,,,,,############gggg#####',
    '##############################gggg##LL#####LLL####LLLL##LLLL#######LLLL####LLLL####,,,,,############gggg#####',
    '##############################gggg#############,#############,#,################,##,,,,,############gggg#####',
    '##############################gggg##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,##,,,############gggg#####',
    '##############################gggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,############gggg#####',
    '##############################gggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,############gggg#####',
    '##############################gggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,##############gggg#####',
    '##############################gggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###DD,DDDD,D,ggg,DDDD',
    '####################################,,,,,,,,,,,,,,,##,,,,,,,,,,##,,,,,,,,,,,,,,,,,,,,,,,####D,,,,,,,,,,,,,,,,',
    '####################################,,,,,####LL##LL##LLLL##LLLL##LLL##LLL##LLL##############D,,,,,,,,,,,,,,,,',
    '####################################,,,,,####LL##LL##LLLL##LLLL##LLL##LLL##LLL##############D,,,,,,,,,,,,,,,,',
    '####################################,,,,,####LL##LL##LLLL##LLLL##LLL##LLL##LLL##############D,,,,,,,,,,,,,,,,',
    '####################################,,,#####################################################D,,,,,,,,,,,,,,,,',
    '####################################,,,,,###################################################D,,,,,,,,,,,,,,,,',
    '####################################,,,,,###################################################D,,,,,,,,,,,,,,,,',
    '######################################,,,###################################################D,,,,,,,,,,,,,,,,',
    '####################################,,,,,###################################################D,,,,,,,,,,,,,,,,',
  ],

  // Beasts (see beasts.js and deepBeasts.js): [column, row of the ground they stand on, kind, how far they
  // pace each way in tiles]. A spider's row is the first open row under the rock it hangs from.
  beasts: [
    [44.5, 5, 'spider'], [58, 5, 'spider'], [69, 5, 'spider'], [77, 5, 'spider'], [95, 10, 'worm', 4.5],
    [66.5, 13, 'spider'], [55, 13, 'spider'], [40.5, 22, 'crawler', 1.2],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[55, 6.2], [101.8, 8.4]],

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [
    [2, 6, 0.9], [9, 10, 0.8], [10, 0, 1, true], [17, 0, 0.8, true], [30.6, 10, 0.7], [33.5, 5, 0.7, true],
  ] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [7, 8, 'glowcap'], [20, 10, 'glowcap'], [55.1, 10, 'fireOpal'], [72, 9, 'fireOpal'], [98, 10, 'fireOpal'],
    [100.5, 10, 'fireOpal'], [58.2, 19, 'fireOpal'], [48, 19, 'fireOpal'],
  ],

  // Bats over the lava lake: [column, row] of the orbit's centre, orbit radius in units.
  enemies: [[71, 16, 44], [61, 15.6, 46], [50, 16, 40]],

  // The dark down here, and scenery (see delve.js). areas: [first column, width, top row, bottom row] of
  // where it's dark; props: [column, floor row (roof row for webs), kind, size].
  delve: {
    areas: [[0, 109, 0, 26]],
    props: [
      [15, 10, 'waymark', 1], [12.5, 10, 'bones', 1], [3.2, 6, 'mushroom', 1.2], [11, 10, 'mushroom', 1.3],
      [18.5, 10, 'mushroom', 0.9], [40, 10, 'vent', 1], [65, 10, 'vent', 1], [81.5, 10, 'vent', 1],
      [91.5, 10, 'bones', 1.2], [43, 19, 'vent', 0.9], [82.5, 19, 'vent', 1],
    ],
  },
};
