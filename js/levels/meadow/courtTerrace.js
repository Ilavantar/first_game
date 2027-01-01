// The terrace of the court: a hall in the leaves west of the court of the simurgh (simurghCourt.js), on the same floor, over the
// west crown (westCrown.js). The two ways up end here: through the gap in its floor in the west, out of the boughs the
// frog climbs, and through the hole in the east, straight over the storm gulf, where the thunder eagles are. It's safe, like the court.
// Tiles of its own: `W` living wood, `F` leaves, `J` a plank deck (all solid), `h` open air inside the trunk, `l` open
// air inside the crown. The trunk itself is only drawn, behind everything (`giantTree.trunk`): you climb in front of it.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'courtTerrace',
  at: { from: 'rootwood', col: -104, row: -210 },
  map: [
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '........................................................................................................',
    '...................................................................FFF..................................',
    '..............................................FFFFFFFFFF....FFFFFFFFFFF..........FFFF...................',
    '.............................................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF..FFFFFFFFFFF.............',
    '................................FFFF...FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF............',
    '...............................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF...FFF',
    '...........................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
    '.........................FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFlFFFFlFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
    '........................FFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllllllFFFFFFFlllFFFFFFFFFFFFFFFFFFFFFFFFFFFFF',
    '..................FFFFFFFFFFFFFFllllFFFllllllllllllllllllllllllllllllllllllFllllllFFFFFFFFFFFFFFFFFFFFFF',
    '............FFFFFFFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllFFFFFFFlllllFFFlll',
    '..........FFFFFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.........FFFFFFFFFFFFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '........FFFFFFFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.......FFFFFFFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '......FFFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '......FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllWWWWWWWWWlllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '.....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllllll',
    '....FFFFFllllllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJllllllllllllllllllllllllllllllllll',
    '....FFFFFlllllllllllllllllllllllllllllllllllllllllllllJJJJJJJJJJJJJJJJJJJlllllllllllllllllllllllllllllll',
    '....FFFFFFJJJJJJJJJJJJJJJJJJJJJJJJJJJllllllllllJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJllllllJJJJJJJJJJJJJJJJ',
    '....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllFFFFFFFFFFFFFFFF',
    '....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllFFFFFFFFFFFFFFFF',
    '.....FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllllllFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFllllllFFFFFFFFFFFFFFFF',
    '.....FFFFFFlllllllllllllllllllllllllllllllllllllllllllllllllllll....F.F..F.F..F.F.......F.F..F.F..F.F..F',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [
    [20, 23.4],
  ],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [
    [23, 25, 'simurghFeather'], [13, 32, 'sunfireLily'], [96, 32, 'skyberry'],
  ],

  // The great tree (see giantTree.js, greatTrunk.js and simurghCourt.js for what these are).
  giantTree: {
    havens: [[4, 100, 5, 32, 'terrace']],
    limb: [
      [46, 15, 1.2], [45, 34, 2.1],
    ],
    boughs: [
      [46, 27, -30, -8, 0.9], [46, 24, 44, -6, 1],
    ],
    buildings: [
      [51, 32, 'column', 11], [75, 32, 'column', 12], [93, 32, 'column', 11], [63, 30, 'basin'], [25, 32, 'roses', 4], [98, 32, 'roses', 3],
    ],
    lanterns: [
      [18, 26], [22, 26],
    ],
    birds: [
      [17.5, 25, 3], [59, 30, 1], [70.5, 31, 4], [29, 32, 0], [90, 32, 2],
    ],
  },
};
