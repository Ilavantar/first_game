// The mole runs: a winding vein of loose ground (`g` tiles) from the east end of the woods, right by the forest village,
// down into the deep caves. Only a mole can dig through it (forms/digger.js). It passes three old mole dens,
// where cave crawlers have moved in, with a side vein west into the spider shafts' upper gallery. At the bottom it breaks
// through the roof of the ember deep's side cave, above a rockmaw, and from there one last vein drops into the hall
// before the gate of the city of the dwarves (emberDeep.js): the short way down, for friends of nature.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'moleRuns',
  at: { from: 'woods', col: 2, row: 15 },
  map: [
    '#################gggg#',
    '#################gggg#',
    '#################gggg#',
    '#################gggg#',
    '###############gggggg#',
    '##############ggggggg#',
    '############gggggggg##',
    '###########ggggggg####',
    '###########gggggg#####',
    '######,#,,,,,gg#######',
    '####,,,,,,,,,,,#######',
    '###,,,,,,,,,,,,,######',
    '###,,,,,,,,,,,,,######',
    '###,,,,,,,,,,,,,######',
    '###gggg###############',
    '###gggg###############',
    '###gggg###############',
    '###gggg###############',
    '###gggggg#############',
    '###ggggggg############',
    '####gggggggg##########',
    '######ggggggg#########',
    '#######gggggg#########',
    '#########,,,,,########',
    '#######,,,,,,,,,,,####',
    '######,,,,,,,,,,,,,###',
    '######,,,,,,,,,,,,,###',
    '######,,,,,,,,,,,,,###',
    '######gggg####gggg####',
    '######gggg####gggg####',
    '######gggg####gggg####',
    '#####ggggg####gggg####',
    '###ggggggg####gggg####',
    'ggggggggg#####gggg####',
    'gggggggg#####ggggg####',
    'gggggg######gggggg####',
    'ggg#######ggggggg#####',
    '#########ggggggg######',
    '########ggggggg#######',
    '########ggggg#########',
    '########gggg##########',
    '#######,gg,,#,########',
    '#####,,,,,,,,,,,,#####',
    '####,,,,,,,,,,,,,,####',
    '####,,,,,,,,,,,,,,####',
    '####,,,,,,,,,,,,,,####',
    '#####gggg#############',
    '#####gggg#############',
    '#####gggggg###########',
    '#####ggggggg##########',
    '######gggggg##########',
    '########gggg##########',
  ],

  // Beasts (see beasts.js): [column, row of the ground they stand on, kind, how far they pace each way in tiles].
  beasts: [[14, 28, 'crawler', 2], [9, 46, 'crawler', 1.5], [14, 46, 'crawler', 1.5]],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[16.6, 26.4]],

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [[14, 14, 0.8], [7.6, 28, 0.7], [16, 46, 0.9]] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[10, 14, 'glowcap'], [12.6, 28, 'caveAmber'], [11.6, 46, 'glowcap']],

  // The dark down here, and scenery (see delve.js). areas: [first column, width, top row, bottom row] of
  // where it's dark; props: [column, floor row (roof row for webs), kind, size].
  delve: {
    areas: [[0, 22, 0, 51]],
    props: [[7.5, 14, 'mushroom', 0.9], [11, 28, 'bones', 0.9], [6, 46, 'mushroom', 1.1]],
  },
};
