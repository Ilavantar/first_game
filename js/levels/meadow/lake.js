// A big lake with sky platforms above it, and the ruins of a sunken temple with the third
// obelisk on its floor. A sky gate sits on the highest platform, and an underwater tunnel leaves the
// bottom right corner for the caves under the plains (caves.js), which lead on to the sea. The tunnel
// is 26 tiles long under solid rock: a human swims about 3 tiles a second and has 6 seconds of
// breath, so only fish form can reach the end. In the lake floor by the ruined wall gapes a hole: a flooded well
// (lakeWell.js) that drops into the drowned road, deep below.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'lake',
  at: { eastOf: 'town' },
  ground: 22, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '......................................................................',
    '......................................................................',
    '......................................................................',
    '......................................................................',
    '......................................................................',
    '...............................................................=======',
    '......................................................................',
    '......................................................................',
    '.........................................................====.........',
    '.......................................====...........................',
    '......................====............................................',
    '..................................................===.................',
    '..............===..............===....................................',
    '......................................................................',
    '.....====.............................................................',
    '......................................................................',
    '......................................................................',
    '......................................................................',
    '............................................BBBBBBBBBBBBBBBBBBBBBBBBBB',
    '............................................BBBBBBBBBBBBBBBBBBBBBBBBBB',
    '............................................BBBBBBBBBBBBBBBBBBBBBBBBBB',
    '............................................BBBBBBBBBBBBBBBBBBBBBBBBBB',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##########################',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~wwwwwwwwwwwwwwwwwwwwwwwwww',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~wwwwwwwwwwwwwwwwwwwwwwwwww',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~wwwwwwwwwwwwwwwwwwwwwwwwww',
    '#######################################wwww###########################',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[7, 13.5], [24, 9.5], [40.5, 8.5], [59, 7.5], [58, 31]],

  // Flying enemies circle in place: [column, row] of the orbit's centre, orbit radius in units.
  enemies: [[14.06, 19.81, 50], [28.13, 19.66, 55], [49.69, 15.81, 50]],

  // The sunken temple on the lake floor (see temple.js). Positions are [column, row of the floor
  // they stand on]; w and h are in tiles. Seaweed: [column, floor row, height in tiles].
  temple: {
    obelisk: [21.5, 32],
    ruins: [
      { kind: 'steps', at: [16.5, 32], w: 10 },
      { kind: 'arch', at: [3, 32], w: 3, h: 4 },
      { kind: 'block', at: [7.3, 32] },
      { kind: 'column', at: [10, 32], h: 4.5 },
      { kind: 'column', at: [13, 32], h: 2.6, broken: true },
      { kind: 'column', at: [16, 32], h: 4.5 },
      { kind: 'column', at: [27, 32], h: 4.5 },
      { kind: 'column', at: [30, 32], h: 3.2, broken: true },
      { kind: 'fallen', at: [31.5, 32], w: 3 },
      { kind: 'head', at: [9, 32] },
      { kind: 'wall', at: [34.6, 32], w: 4, h: 3.5 },
      { kind: 'block', at: [25.6, 32] },
    ],
    seaweed: [
      [1.5, 32, 2], [6, 32, 1.5], [14.5, 32, 1.2], [24.5, 32, 1.6], [28.5, 32, 2.2], [34, 32, 1.4],
      [43.5, 32, 2.5],
    ],
  },

  // Passages to other areas: area is [first column, width, top row, bottom row]. An exit with
  // `to: [map id, entry]` takes you there when you push up inside it (see levels/index.js).
  // The others are only shown for now; touching one names it (or shows its note).
  exits: [
    { id: 'sky', name: 'Sky gate', kind: 'sky', area: [64.5, 3, 2, 5] },
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  // Water mint on the lake floor (one breath gets you there), cloudbells on the sky platforms.
  forage: [
    [6.5, 32, 'waterMint'], [12, 32, 'waterMint'], [33.8, 32, 'waterMint'], [31, 32, 'waterMint'],
    [15, 12, 'cloudbell'], [32.5, 12, 'cloudbell'], [51.5, 11, 'cloudbell'],
  ],
};
