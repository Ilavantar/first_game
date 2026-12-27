// The flying city of the sky people, floating far above the plains. Its islands are `S` tiles.
// It floats high: from the lake's sky gate platform, High jump up a stair of floating stones (up and
// east, then up and west round the gate island's tip, about 6 rows each), or fly.
// West to east: the gate island, a bridge, the central plaza with the great hall and the sky obelisk,
// a stepped bridge down to the garden island, and a lone islet high up with a gem.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'skyCity',
  at: { from: 'plains', col: 0, row: -39 },
  map: [
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '.....................................................................................RRR',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '..............................................................................SSSS......',
    '...............................................................................SS.......',
    '........................................................................................',
    '..........................................................................===...........',
    '..........................SSSSSSSSSSSSSSSSSSSSSSSSSSS...................................',
    '.......SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS...SSS................................',
    '........SSSSSSSSSSS........SSSSSSSSSSSSSSSSSSSSSS.......SSSSSSSSSSSSSSSSS...............',
    '..........SSSSSSS............SSSSSSSSSSSSSSSSSS............SSSSSSSSSSSSS................',
    '............SSS................SSSSSSSSSSSSSS................SSSSSSSSS..................',
    '..................................SSSSSSSS.....................SSSSS....................',
    '....................................SSSS................................................',
    '===.....................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '........................................................................................',
    '.....===................................................................................',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[79.5, 12.3]],

  // Flying enemies circle in place: [column, row] of the orbit's centre, orbit radius in units.
  enemies: [[5, 22.5, 45], [53, 23.5, 50], [75, 20, 45]],

  // Where the king's wind sets you down (levels/meadow/dragonKingdom.js): [column, deck row, facing].
  entries: { windFoot: [22.5, 18, 1] },

  // A meditation shrine, to enter your soul palace (see soul.js): [column, deck row].
  shrines: [[51, 17]],

  // Who teaches spells here (see teachers.js): [column, row they stand on, kind].
  traders: [[27.5, 17, 'windsage'], [58, 19, 'gardener'], [21, 18, 'sky'], [68.7, 19, 'alchSky']],

  // See skyCity.js. Positions are [column, row of the deck they stand on]. area: where the city is,
  // for the welcome message: [first column, width, lowest row, highest row]. Buildings: [column, deck row, kind, size].
  // Kinds: 'gate', 'house', 'tower' (size: height in tiles), 'temple' (the great hall), 'windmill',
  // 'garden' (size: width in tiles), 'statue'. Lamps: [column, row]. Clouds: [column, row, size].
  // Folk drift about: [column, deck row, how far they wander in tiles].
  skyCity: {
    obelisk: [40, 17],
    area: [6, 76, 20, 0],
    buildings: [
      [9, 18, 'gate'], [13, 18, 'house'], [17, 18, 'tower', 4], [32.5, 17, 'temple'], [45, 17, 'tower', 5.5],
      [48, 17, 'house'], [60.5, 19, 'windmill'], [65.5, 19, 'garden', 5], [71, 19, 'statue'],
    ],
    lamps: [[22.5, 15.6], [37, 13.2], [43, 13.6], [51.5, 15], [55.5, 16.2], [68.5, 16]],
    clouds: [
      [3, 19.5, 0.9], [13.5, 22, 1.2], [28, 24.5, 0.9], [38, 24, 1.6], [51, 21.5, 0.8], [65, 23, 1.2],
      [75, 16.5, 1],
    ],
    folk: [
      [14.5, 18, 2], [24, 18, 1.5], [28.5, 17, 1.2], [37, 17, 0.8], [47, 17, 1.2], [63.5, 19, 2],
      [68.5, 19, 1.2],
    ],
  },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[24, 18, 'cloudbell'], [54, 18, 'cloudbell'], [86, 6, 'cloudbell']],
};
