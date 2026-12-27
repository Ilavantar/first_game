// The mesas, in the west, past the deepwood: the forest goes on here, thick and tall, over and between
// tall mesas of rock, where thornbacks keep watch from the high ground and pelt anything that moves with
// volleys of quills (see beasts.js). A gem sits on the middle mesa, right under a thornback's nose.
// A burrow at the foot of the pillar, east of the middle mesa, leads down into the burrows (burrows.js);
// only mouse form fits. At the far west end, past all the thornbacks, a wide cave opens in the cliff: the amber den
// (amberDen.js), the way in for everyone else, if they can beat what guards it. Over the top of that cliff, for whoever can
// jump that high, the forest goes on to the foot of the great tree (rootwood.js).
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'mesas',
  at: { eastOf: 'amberDen' },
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
    ',,,,,......BBBBBB.............BBBBBBB................BBBB...',
    ',,,,,......BBBBBB.............BBBBBBB.........BB.....BBBB...',
    ',,,,,....BBBBBBBB...........BBBBBBBBBBB.......BB...BBBBBB...',
    ',,,,,....BBBBBBBB.....BB....BBBBBBBBBBB.......BB...BBBBBB...',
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

  // Trees (scenery only), a forest all the way: [column, row of the ground they stand on, size, optional 'back'].
  trees: [
    [6.5, 14, 2], [8.5, 14, 3.4], [11.5, 10, 2.5], [15, 10, 2.5], [17.5, 14, 2], [21, 14, 1.5], [24, 14, 2.5], [28, 12, 2],
    [30, 9, 2], [34, 9, 2.5], [37, 12, 2.5], [39.5, 14, 2], [48.5, 14, 2.5], [52, 12, 1.5], [55, 10, 3.4], [58, 14, 1.5],
    [5.5, 14, 5, 'back'], [7, 14, 4.2, 'back'], [10, 12, 5, 'back'], [12, 10, 2.5, 'back'], [14.5, 10, 5, 'back'], [17, 14, 5, 'back'], [20, 14, 3.6, 'back'], [22, 13, 4.2, 'back'],
    [23.5, 13, 5, 'back'], [26, 14, 3, 'back'], [29, 12, 2.5, 'back'], [31.5, 9, 5, 'back'], [34, 9, 4.2, 'back'], [36, 9, 5, 'back'], [38.5, 12, 5, 'back'], [41, 14, 3.6, 'back'],
    [44, null, 3.6, 'back'], [46, 11, 2.5, 'back'], [47.5, 11, 5, 'back'], [49.5, 14, 3, 'back'], [52, 12, 3, 'back'], [54, 10, 2.5, 'back'], [56.5, 10, 2.5, 'back'], [58.5, 14, 3.6, 'back'],
  ],
};
