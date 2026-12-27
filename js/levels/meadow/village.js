// The forest people's village: huts, a green obelisk, a campfire and villagers (see village.js).
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'village',
  at: { eastOf: 'woods' },
  ground: 14, // the row of `map` at ground level: the regions of the ground chain line up on it
  map: [
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '................................................',
    '################################################',
  ],

  // Trees (scenery only): [column, row of the ground they stand on, size 1-3, optional 'back'].
  // 'back' trees are drawn only in the dim back layer.
  trees: [[1, 14, 3], [3, 14, 2], [28.5, 14, 1], [47, 14, 2]],

  // A meditation shrine, to enter your soul palace (see soul.js): [column, ground row].
  shrines: [[26, 14]],

  // A trader who buys what's in your bag, and two teachers of spells (see traders.js and teachers.js): [column, ground row, kind].
  traders: [[35.5, 14, 'forest'], [14.8, 14, 'sage'], [41.6, 14, 'fisher'], [8.6, 14, 'alchVillage']],

  // See village.js. Huts: [column of the centre, ground row, style] ('round', 'stilt', 'tree').
  // Obelisk, fire: [column, ground row]. Lanterns: [from column, to column, row they hang from].
  // Villagers wander back and forth: [column, ground row, how far they wander in tiles].
  village: {
    huts: [[5.5, 14, 'stilt'], [12, 14, 'round'], [32, 14, 'tree'], [39, 14, 'round'], [44.5, 14, 'stilt']],
    obelisk: [23.5, 14],
    fire: [17.5, 14],
    lanterns: [[5.5, 12, 11.2], [39, 44.5, 11.2]],
    villagers: [[8.5, 14, 2], [15.5, 14, 1.5], [20, 14, 1.5], [27, 14, 2], [38.5, 14, 1], [42.5, 14, 1.2]],
  },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind, size].
  forage: [[9, 14, 'sage'], [20, 14, 'redcap'], [42, 14, 'sage']],
};
