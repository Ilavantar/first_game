// The old dwarven road (`D` tiles: dwarven masonry), the last and hardest stretch before the city of the
// dwarves. The shaft from the ember deep lands on it. West is an abandoned moonsilver mine, a dead end
// full of rockmaws; east, stone sentinels still keep watch, their shields turning aside anything
// from the front. The road is choked by a rockfall, so the way goes down a hole into the old drains and
// up again on the far side (each has a dead end with something in it), then over a chasm of lava with a
// sentinel on either side, to the hall before the city gate (its upper half is in emberDeep.js).
// The rockfall is loose ground: a mole digs right through it. From the far end of the drains another
// vein of it runs under the chasm and comes up past the last sentinel.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'dwarfRoad',
  at: { from: 'burrows', col: 63, row: 79 },
  map: [
    '####################################,,,,,####DDD######DD#######DDD######DDD######DDD######DDD,,,,,,,,,,,,,,,,',
    '#################,,,,,,,,,,,,,######,,,##,,,,,,,,,,,,,,,#####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#################,,,,,,,,,,,,,######,,,,,,,,,,,,,,,,,,,,ggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,ggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,##,,,,,,,,,,,,,,,,,,ggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,ggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '###,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,ggggg,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#######,,,##########LLL#############DDDDDDDDDDDDDDD,,,,D#####DDDDDDDD,,,,,DDDDDDDDDLLLLDDDDDDDDDDgggDDDDDDDDD',
    '#######,,,##########LLL############################,,,,##############,,,,,######DDDLLLLDDD#######ggg#########',
    '###################################################,,,,################,,,######DDDLLLLDDD#######ggg#########',
    '#########################################,,,,,,,,,,##,,,,,,,,,,,,,,,,,,,,,######DDDLLLLDDD#######ggg#########',
    '#########################################,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#########LLLL##########ggg#########',
    '#########################################,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###########LLLL##########ggg#########',
    '#########################################,,,,,,,,,,,,,##,,,,,,,,,,,,,,,,,,#########LLLL##########ggg#########',
    '#########################################,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#########LLLL##########ggg#########',
    '###########################################################LLL##LLLL##gggg#########LLLL##########ggg#########',
    '###########################################################LLL##LLLL##gggg#########LLLL##########ggg#########',
    '######################################################################gggg#######################ggg#########',
    '######################################################################gggg#######################ggg#########',
    '######################################################################gggggggggggggggggggggggggggggg#########',
    '######################################################################gggggggggggggggggggggggggggggg#########',
    '######################################################################gggggggggggggggggggggggggggggg#########',
    '#############################################################################################################',
    '#############################################################################################################',
  ],

  // Beasts (see beasts.js and deepBeasts.js): [column, row of the ground they stand on, kind, how far they
  // pace each way in tiles]. A spider's row is the first open row under the rock it hangs from.
  beasts: [
    [29.5, 7, 'worm', 4], [15, 7, 'worm', 3.2], [44.5, 7, 'sentinel', 2.5], [46, 15, 'crawler', 2.5],
    [57.3, 15, 'crawler', 1], [65.8, 10, 'spider'], [62.6, 1, 'spider'], [77.5, 7, 'sentinel', 2],
    [92.5, 7, 'sentinel', 2.5],
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[5, 5.2], [62.6, 5.2]],

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [
    [34.3, 7, 0.7], [25, 1, 0.7, true], [11, 3, 0.6, true], [42.5, 15, 0.7], [72, 15, 0.7], [49, 10, 0.6, true],
  ] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [19, 7, 'moonsilver'], [11.2, 7, 'moonsilver'], [8.3, 9, 'moonsilver'], [3.9, 7, 'moonsilver'],
    [42, 15, 'moonsilver'], [44, 15, 'caveAmber'], [63, 15, 'fireOpal'], [50, 7, 'runeStone'],
    [61.8, 7, 'runeStone'], [74.5, 7, 'runeStone'], [88, 7, 'runeStone'], [96.3, 7, 'runeStone'],
  ],

  // The dark down here, and scenery (see delve.js). areas: [first column, width, top row, bottom row] of
  // where it's dark; props: [column, floor row (roof row for webs), kind, size].
  delve: {
    areas: [[0, 109, 0, 17]],
    props: [
      [32, 7, 'timber', 4], [24.5, 7, 'timber', 5.6], [16, 7, 'timber', 4], [5.5, 7, 'timber', 4],
      [26.7, 7, 'cart', 1], [12.8, 7, 'cart', 0.9], [17.5, 7, 'bones', 1], [42, 7, 'pillar', 5], [47.5, 7, 'stump', 1],
      [55.4, 7, 'rubble', 1], [61, 7, 'rubble', 0.8], [66.5, 7, 'pillar', 5], [75.5, 7, 'stump', 1.2],
      [81.6, 7, 'pillar', 5], [88.8, 7, 'pillar', 5], [70.8, 15, 'rubble', 0.8], [43.2, 15, 'bones', 1],
      [95.2, 7, 'statue', 7.4], [100.4, 7, 'statue', 7.4], [105.6, 7, 'gate', 11],
    ],
  },
};
