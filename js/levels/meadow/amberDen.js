// The amber den: the cave in the cliff at the west edge of the world, past the mesas and their thornbacks. It's the
// one way into the burrows (burrows.js) that doesn't take a mouse: a wide tunnel, with a guardian. The amberhide
// (amberhide.js) sleeps in the hall inside the mouth, and a wall of amber (`X` tiles) shuts the tunnel behind it until
// it's beaten, once and for all. Past the amber a shaft with ledges goes down (no jump higher than a human's),
// and a tunnel runs back east under the den into the amber vault.
// tools/check-levels.mjs checks that the amber really shuts the tunnel, and that a human can walk it once it's gone.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'amberDen',
  at: { col: 0 },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    'BBBBBBBBB...............................',
    'BBBBBBBBBBBBBBBBB.......................',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBB............',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBBBBBB,,,,,,,B,,,,,BBBBBBBBB',
    'BBBBBBBBBBBBBBB,,,,,,,,,,,,,,,,,,,BBBBBB',
    'BBBBBBBBBBBBB,,,,,,,,,,,,,,,,,,,,,,BBBBB',
    'BB,,,,,,BBBBB,,,,,,,,,,,,,,,,,,,,,,,BBBB',
    'B,,,,,,,,,,XX,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    'B,,,,,,,,,,XX,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    'B,,,,,,,,,,XX,,,,,,,,,,,,,,,,,,,,,,,,,,,',
    'B,,,,,,,,,,XX,,,,,,,,,,,,,,,,,,,,,,,,,,,',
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
  beasts: [[18, 14, 'amberhide', 0]],

  // Glowing crystals (see seaCity.js): [column, floor row (or the first open row under the roof), size, hanging?].
  seaCity: { crystals: [
    [21, 6, 0.8, true], [32.5, 7, 0.7, true], [5, 9, 0.7, true], [2.5, 23, 0.8], [20.5, 19, 0.8, true], [33, 19, 0.6, true], [28, 24, 0.7],
  ] },

  // What the guardian left of its visitors (see delve.js): [column, floor row, kind, size].
  delve: { props: [[25.5, 14, 'bones', 1.2], [31, 14, 'bones', 0.9], [14.6, 14, 'bones', 1], [17, 24, 'mushroom', 0.9]] },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[9.8, 14, 'caveAmber'], [2, 20, 'caveAmber'], [24, 24, 'caveAmber'], [35, 24, 'glowcap']],
};
