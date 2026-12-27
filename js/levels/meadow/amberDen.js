// The amber den: the cave in the cliff at the west end of the mesas, past their thornbacks. The great tree's forest
// (rootwood.js) lies on the other side of the cliff, and its first trees grow along the top. It's the
// one way into the burrows (burrows.js) that doesn't take a mouse: a wide tunnel, with a guardian. The amberhide
// (amberhide.js) sleeps where the cave narrows, and it lets nobody by: the roof is low all the way, so there's no room to
// sneak past or over it. It's beaten once and for all. Past it a shaft with ledges goes down (no jump higher than a
// human's), and a tunnel runs back east under the den into the amber vault.
// tools/check-levels.mjs checks that the way is wide enough for every form, and the roof over the guardian low.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'amberDen',
  at: { eastOf: 'rootwood' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    'BBBBBBBBB...............................',
    'BBBBBBBBBBBBBBBBB.......................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBB............',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BB,,,,,,BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'B,,,,,,,,BBBBBBBBBB,,,,,,,,,,,,,,,,,,,,,',
    'B,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    'B,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    'B,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#,,,,,,,,###############################',
    '#,,,,,,,,###############################',
    '#,,,,,,,,###############################',
    '#,,,,,##################################',
    '#,,,,,,,,###############################',
    '#,,,,,,,,,,,,#####,,,,,,#######,,,,#####',
    '####,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '#############,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    '########################################',
  ],

  // The guardian (see amberhide.js): [column, row of the ground it stands on, kind].
  beasts: [[17, 14, 'amberhide', 0]],

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [
    [22.5, 10, 0.6, true], [32.5, 10, 0.7, true], [5, 9, 0.7, true], [2.5, 23, 0.8], [20.5, 19, 0.8, true], [33, 19, 0.6, true], [28, 24, 0.7],
  ] },

  // What the guardian left of its visitors (see delve.js): [column, floor row, kind, size].
  delve: { props: [[25.5, 14, 'bones', 1.2], [31, 14, 'bones', 0.9], [21.5, 14, 'bones', 1], [17, 24, 'mushroom', 0.9]] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[9.8, 14, 'caveAmber'], [2, 20, 'caveAmber'], [24, 24, 'caveAmber'], [35, 24, 'glowcap']],

  // The forest goes on along the top of the cliff: [column, row of the ground they stand on, size, optional 'back'].
  trees: [
    [1, 0, 1.5], [5, 0, 3.4], [8.5, 0, 2.5], [11.5, 1, 3.4], [15, 1, 2.5], [17.5, 2, 2.5], [20.5, 2, 3.4], [23.5, 2, 3.4],
    [26.5, 2, 1.5], [30, 3, 3], [33, 3, 3.4], [36, 3, 3.4], [39, 3, 2.5], [0.5, 0, 2.5, 'back'], [3, 0, 5, 'back'], [5, 0, 4.2, 'back'],
    [7.5, 0, 5, 'back'], [9.5, 1, 2.5, 'back'], [11, 1, 2.5, 'back'], [13.5, 1, 3, 'back'], [16.5, 1, 3, 'back'], [18.5, 2, 5, 'back'], [21, 2, 4.2, 'back'], [23, 2, 4.2, 'back'],
    [25, 2, 3, 'back'], [27, 2, 3.6, 'back'], [29.5, 3, 3.6, 'back'], [32, 3, 3.6, 'back'], [34, 3, 2.5, 'back'], [36.5, 3, 5, 'back'], [39, 3, 3.6, 'back'],
  ],
};
