// The hill at the west edge of the world: 9 tiles tall, far too high to jump onto (a human
// jumps about 3.7). A tiny tunnel (`m` tiles) runs through its base; only mouse form fits.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'hill',
  at: { col: 0 },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '....................',
    '....................',
    '.........#######....',
    '.......###########..',
    '.....##############.',
    '...#################',
    '.###################',
    '####################',
    '####################',
    '####################',
    '####################',
    '####################',
    '####################',
    'mmmmmmmmmmmmmmmmmmmm',
    '####################',
  ],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  // 'back' trees are drawn only in the dim back layer.
  trees: [[5.5, 5, 1], [11, 2, 3], [15.5, 2, 2]],

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  // Glowcaps inside the tiny tunnel (small, to fit), and a cloudbell on the top, out of reach without a spell.
  forage: [[6, 14, 'glowcap', 0.45], [15.5, 14, 'glowcap', 0.45], [13.3, 2, 'cloudbell']],
};
