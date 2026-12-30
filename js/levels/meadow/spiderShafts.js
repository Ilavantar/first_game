// The spider shafts: the eastern way down, under the deepwood and the hill. A hole in the floor of the
// burrows' east cave (burrows.js) opens onto a shaft with ledges; two long galleries hung with webs
// follow, where cave spiders drop from the roof onto whatever passes below. The way on dives under a
// wall of rock (short enough for one breath), then falls through the roof of the meeting of the ways
// (emberDeep.js). Past that last drop the gallery is a dead end: the spiders' larder, full of silk.
// For a mole there are two more ways: loose ground in the floor of the upper gallery, past the dive, and at its east end,
// where the mole runs come in from the surface (moleRuns.js).
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'spiderShafts',
  at: { from: 'burrows', col: 63, row: 20 },
  map: [
    '###############################,,,,################################################',
    '###############################,,,,,,,,############################################',
    '###############################,,,,,,,,############################################',
    '###################################,,,,############################################',
    '###############################,,,,,,,,############################################',
    '###############################,,,,,,,,############################################',
    '###############################,,,,,###############################################',
    '###############################,,,,,,,,#######################,##,##,#,############',
    '###############################,,,,,,,,####,####,#############,,,,,,,,,############',
    '###################################,,,,##,,,,,,,,,############,,,,,,,,,############',
    '###############################,,,,,,,,##,,,,,,,,,############,,,,,,,,,############',
    '###############################,,,,,,,,##,,,,,,,,,#,##,#,#,###,,,,,,,,,#,#,#,######',
    '###############################,,,,,###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,####',
    '###############################,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,gggg',
    '##################################,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,gggg',
    '###############################,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,gggg',
    '###############################,,,,,,,,,,,,,,,,,,,,##,,,,,,,,,,,,,,,,,,,,,,,,,,gggg',
    '##################################gggg#######,,,#########,,,,#############,,,,,####',
    '##################################gggg#######,,,#########,,,,#############,,,,,####',
    '##################################gggg###################,,,,#############,,,,,####',
    '######################,#,#,#,##,##g,gg#####,##################,#,##,##,#####,,,####',
    '#########,#####,#,##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####,,,,,,,,,,,,,,,,,,,,,,,,,####',
    '#####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####,,,,,,,,,,,,,,,,,,,,,,,,,####',
    '#####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#####,,,,,,,,,,,,,,,,,,,,,,,######',
    '#####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,#####,,,,,,,,,,,,,,,,,,,,,,,,,####',
    '#####,,,,,,###,,,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,#####,,,,,,,,,,,,,,,,,,,,,,,,,####',
    '#####################,,,,####################wwww#####www##########################',
    '#####################,,,,####################wwww#####www##########################',
    '#####################,,,,####################wwwwwwwwwwww##########################',
    '#######################,,####################wwwwwwwwwwww##########################',
    '#####################,,,,####################wwwwwwwwwwww##########################',
    '#####################,,,,##########################################################',
  ],

  // Beasts (see beasts.js and deepBeasts.js): [column, row of the ground they stand on, kind, how far they
  // pace each way in tiles]. A spider's row is the first open row under the rock it hangs from.
  beasts: [
    [37.5, 7, 'spider'], [32.5, 10, 'spider'], [43, 8, 'spider'], [46.5, 9, 'spider'], [55, 12, 'spider'],
    [58.8, 11, 'spider'], [66, 8, 'spider'], [70.5, 7, 'spider'], [68, 21, 'spider'], [60, 21, 'spider'],
    [64, 26, 'crawler', 2.5], [41, 21, 'spider'], [32, 21, 'spider'], [29, 26, 'crawler', 2], [22.8, 20, 'spider'],
    [15, 21, 'spider'], [8.5, 22, 'spider'],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[58.9, 18.4], [6.5, 24]],

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [
    [40, 17, 0.7], [49.5, 17, 0.8], [64, 8, 0.8, true], [72.5, 17, 0.7], [58, 26, 0.7], [53, 31, 0.7],
    [42.5, 26, 0.8], [27, 26, 0.6],
  ] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [32.2, 3, 'glowcap'], [46, 19, 'caveSilk'], [53.8, 17, 'glowcap'], [68, 17, 'caveSilk'], [75, 20, 'caveSilk'],
    [62, 26, 'glowcap'], [36, 24, 'caveSilk'], [17, 26, 'caveSilk'], [10, 26, 'caveSilk'], [7.7, 26, 'caveSilk'],
    [50.5, 31, 'waterMint'],
  ],

  // The dark down here, and scenery (see delve.js). areas: [first column, width, top row, bottom row] of
  // where it's dark; props: [column, floor row (roof row for webs), kind, size].
  delve: {
    areas: [[0, 83, 0, 31]],
    props: [
      [40, 12, 'web', 1.2], [51.5, 11, 'web', 1], [63, 8, 'web', 1.4], [69, 8, 'web', 1.2], [76, 11, 'web', 1.3],
      [71, 21, 'web', 1], [44, 21, 'web', 1], [37, 21, 'web', 1.2], [26.5, 20, 'web', 1.2], [18, 22, 'web', 1],
      [12, 22, 'web', 1.4], [6.5, 22, 'web', 1.3], [42, 17, 'cocoon', 1], [56, 17, 'cocoon', 0.8],
      [67, 26, 'cocoon', 1], [19.3, 26, 'cocoon', 1.1], [15.7, 26, 'cocoon', 1], [14.2, 26, 'cocoon', 0.8],
      [8.6, 26, 'cocoon', 1.2], [64.5, 17, 'bones', 1], [70, 26, 'bones', 1], [33.5, 26, 'mushroom', 0.9],
    ],
  },
};
