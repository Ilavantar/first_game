// The first level, as plain data. level.js turns this into blocks, water and spawns.
// Columns are counted in blocks from the left edge; heights in blocks above the ground line.

export default {
  name: 'Meadow',
  cols: 100,

  // Hills: [first column, width, height]. Overlaps keep the taller height.
  hills: [
    [10, 4, 1],
    [19, 3, 2],
    // staircase up and down
    [29, 2, 1], [31, 2, 2], [33, 3, 3], [36, 2, 2], [38, 2, 1],
    [48, 6, 1], [50, 2, 2],
    [60, 2, 3],
    [68, 5, 2],
    [79, 2, 1], [81, 2, 2], [83, 4, 3],
  ],

  // Pools: [first column, width, depth]. Dug into the ground and filled almost to the brim.
  pools: [
    [41, 7, 5],
  ],

  // Sky platforms: [first column, width, height of the top]. One block thick.
  // A human jump tops out about 3.7 blocks above where it starts, so anything 8 or
  // higher can only be reached in bird form (the tallest hill is 3).
  platforms: [
    [14, 4, 8], [21, 3, 11], [25, 3, 14],   // climb near the start
    [43, 4, 9],                             // above the pool
    [55, 3, 9], [63, 4, 12],                // mid level
    [74, 3, 10], [89, 4, 10], [94, 4, 13],  // toward the end
  ],

  // Gems to collect: [column, height]. Placed on sky platforms.
  gems: [
    [26.5, 15], [45, 10], [65, 13], [96, 14],
  ],

  // Flying enemies circle in place: { x in world units, orbit radius }.
  // Each orbit dips to about chest height without cutting into nearby blocks.
  enemies: [
    { x: 520, r: 45 }, { x: 850, r: 50 }, { x: 1380, r: 55 },
    { x: 1760, r: 50 }, { x: 2350, r: 50 }, { x: 2900, r: 50 },
  ],

  start: { col: 3 },
};
