// The mesas, at the west edge of the world, past the deepwood: open grassland broken by tall
// mesas of rock, where thornbacks keep watch from the high ground and pelt anything that moves with
// volleys of quills (see beasts.js). A gem sits on the middle mesa, right under a thornback's nose.
// A burrow at the foot of the pillar, east of the middle mesa, leads down into the burrows (burrows.js);
// only mouse form fits.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'mesas',
  at: { col: 0 },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '............................................................',
    '............................................................',
    '............................................................',
    'BBB.........................................................',
    'BBB.........................................................',
    'BBB.........................................................',
    'BBB.........................................................',
    'BBB.........................................................',
    'BBBBB.......................................................',
    'BBBBB.........................BBBBBBB.......................',
    'BBBBB......BBBBBB.............BBBBBBB................BBBB...',
    'BBBBB......BBBBBB.............BBBBBBB.........BB.....BBBB...',
    'BBBBB....BBBBBBBB...........BBBBBBBBBBB.......BB...BBBBBB...',
    'BBBBB....BBBBBBBB.....BB....BBBBBBBBBBB.......BB...BBBBBB...',
    '############################################,,##############',
  ],

  // Beasts that walk the ground (see beasts.js): [column, row of the ground they stand on, kind, how far
  // they pace each way in tiles]. Thornbacks: one on each mesa and one on open ground between them.
  beasts: [[13.5, 10, 'thornback', 1.5], [33, 9, 'thornback', 2], [40.5, 14, 'thornback', 1], [54.5, 10, 'thornback', 1]],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[33.5, 7.6]],

  // Passages to other areas (see woods.js): this one is only a tiny burrow into the ground.
  exits: [
    { id: 'mesasBurrow', name: 'Burrow', kind: 'burrow', area: [44, 2, 13, 14], note: 'A burrow into the ground: far too small for you', mouseNote: 'A burrow into the ground: just right for a mouse' },
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[7, 14, 'sage'], [25.5, 14, 'sage'], [49.5, 14, 'sage']],
};
