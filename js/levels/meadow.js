// The first level, as plain data. level.js turns this into blocks, water and spawns.
// Columns are counted in blocks from the left edge; heights in blocks above the ground line
// (negative heights are below it, e.g. under water).
//
// Layout, left to right:
//   cols   0-41   forest, with a path to another map at the left edge
//   cols  42-89   open ground for the player's town (empty for now) and the obelisk
//   cols  90-159  a big lake with sky platforms above it. A sky gate sits on the highest
//                 platform, and a sunken gate is at the far end of an underwater tunnel
//                 in the bottom right corner.

export default {
  name: 'Meadow',
  cols: 160,

  // Hills: [first column, width, height]. Overlaps keep the taller height.
  hills: [
    // forest floor
    [5, 4, 1], [12, 4, 2], [20, 3, 1], [27, 5, 1], [29, 2, 2], [36, 3, 1],
    // rocky cliff on the far shore, standing over the underwater tunnel
    [134, 26, 4],
  ],

  // Pools: [first column, width, depth]. Dug into the ground and filled almost to the brim.
  pools: [
    [90, 44, 10], // the lake
  ],

  // Underwater tunnels: [first column, width, ceiling depth, floor depth], in blocks below the
  // ground line. The rock above the ceiling stays solid, so the tunnel can only be entered
  // from the water it opens onto.
  // This one is 26 blocks long and starts 7 blocks down. A human swims about 3 blocks a second,
  // sinks about 2.5, and has 6 seconds of breath, so only fish form can reach the far end.
  tunnels: [
    [134, 26, 7, 10],
  ],

  // Sky platforms: [first column, width, height of the top]. One block thick.
  // A human jump tops out about 3.7 blocks above where it starts, so anything 8 or
  // higher can only be reached in bird form (the far-shore cliff is 4).
  platforms: [
    [95, 4, 8], [104, 3, 10], [112, 4, 12], [121, 3, 10],
    [129, 4, 13], [140, 3, 11], [147, 4, 14],
    [153, 6, 17], // the sky gate stands on this one
  ],

  // Reserved for the faction's underwater structures in the lake (cols 90-133, 10 blocks deep).
  underwater: [],

  // Gems to collect: [column, height]. On sky platforms, plus one in the underwater tunnel.
  gems: [
    [97, 9], [114, 13], [130.5, 14], [149, 15], [148, -8.5],
  ],

  // Flying enemies circle in place: { x in world units, orbit radius }.
  // Each orbit dips to about chest height without cutting into nearby blocks. None in town.
  enemies: [
    { x: 330, r: 45 }, { x: 820, r: 50 }, { x: 1160, r: 45 },
    { x: 3330, r: 50 }, { x: 3780, r: 55 }, { x: 4470, r: 50 },
  ],

  // Forest trees (scenery only): [column, size 1-3].
  trees: [
    [1.5, 3], [4, 2], [7.5, 3], [10, 1], [13.5, 3], [16.5, 2], [18.5, 3], [22, 2],
    [24.5, 3], [27, 1], [30, 3], [33, 2], [35.5, 3], [38, 2], [40.5, 1],
  ],

  // The obelisk in the town square. City upgrades will be bought here later.
  obelisk: { col: 66 },

  // Passages to other maps: [first column, width, bottom height, top height].
  // For now they are only shown; touching one tells you where it leads.
  exits: [
    { id: 'west', name: 'Forest path', kind: 'path', area: [0, 2, 0, 4] },
    { id: 'sky', name: 'Sky gate', kind: 'sky', area: [154.5, 3, 17, 20] },
    { id: 'sunken', name: 'Sunken gate', kind: 'sunken', area: [158, 2, -10, -7] },
  ],

  start: { col: 60 }, // in town, next to the obelisk
};
