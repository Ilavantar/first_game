// Caves under the plains, from the end of the lake's underwater tunnel across to the sea. The tunnel
// opens into a flooded grotto with an air pocket over it: leap out of the water there and walk on
// through dry passages to a cavern where bats roost among violet crystals (a gem sits over its
// highest rock). Past the cavern the passage drops into a sinkhole pool, and under water from there a
// flooded passage runs east into the cave of the drowned shrine under the sea's shelf (deepSea.js),
// and so on down to the city of the sea people.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below. It hangs right under the plains:
// its row 0 is the first row of earth below the plains' ground, so the lake tunnel (lake rows 29-31)
// comes in at rows 6-8 of its west edge, and its flooded passage (rows 13-16) meets the shrine cave
// (sea rows 14-17) at its east edge.
export default {
  id: 'caves',
  at: { from: 'plains', col: 0, row: 15 },
  map: [
    '########################################################################################',
    '########################################################################################',
    '###,,,,,,,###,,,,,,,,,,,,,,,###,,,##,,,,,,,,,,,,,##,,###################################',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#,,,,,,,,,,,,,,#,,,,,,################################',
    ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,################################',
    'wwwwwwwwwwwww############,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###############',
    'wwwwwwwwwwwww############,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###############',
    'wwwwwwwwwwwww###############,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###############',
    'wwwwwwwwwwwww###############,,,,,,,,,,,,,,,,,,,,,,,,,,,,########wwwwwwwww###############',
    'wwwwwwwwwwwww##################,,,,,,,,,,,,,###,,,,,,,,,########wwwwwwwww###############',
    'wwwwwwwwwwwww##################,,,,,,,###,,,###,,,,,,###########wwwwwwwww###############',
    '###############################,,,,,,,###,,,###,,,,,,###########wwwwwwwww###############',
    '################################################################wwwwwwwww###############',
    '################################################################wwwwwwwwwwwwwwwwwwwwwwww',
    '################################################################wwwwwwwwwwwwwwwwwwwwwwww',
    '################################################################wwwwwwwwwwwwwwwwwwwwwwww',
    '################################################################wwwwwwwwwwwwwwwwwwwwwwww',
    '########################################################################################',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[45.5, 6.5]],

  // Bats circling in the cavern: [column, row] of the orbit's centre, orbit radius in units.
  enemies: [[36, 7, 45], [48.5, 6, 40]],

  // Glowing crystals (drawn like the ones in the sea's grottos, see seaCity.js):
  // [column, floor row (or ceiling row for hanging ones: the first open row under the rock), size, hanging?].
  seaCity: {
    crystals: [
      [6, 2, 0.8, true], [33, 12, 0.9], [36.5, 2, 0.7, true], [39.5, 10, 0.7], [42.5, 2, 0.9, true],
      [51.5, 12, 1], [59, 8, 0.8], [68, 5, 0.7, true],
    ],
  },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[18, 5, 'glowcap'], [34.5, 12, 'glowcap'], [49.5, 12, 'glowcap'], [61, 8, 'glowcap']],
};
