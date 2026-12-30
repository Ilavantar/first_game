// The well under the lake: a hole in the lake floor, and a flooded shaft that winds down from it into the drowned road
// (drownedRoad.js has its lower half, and what hunts in it). It's the short way for swimmers from the start of the world to the city of
// the dwarves, the sea and the city of the deep folk. The daylight of the lake is gone after a few blocks.
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'lakeWell',
  at: { from: 'lake', col: 0, row: 33 },
  map: [
    '#######################################wwww###########################',
    '######################################wwwwww##########################',
    '######################################wwwww###########################',
    '#####################################wwwwww###########################',
    '#####################################wwwwww###########################',
    '####################################wwwwww############################',
    '####################################wwwwww############################',
    '###################################wwwwwww############################',
    '###################################wwwwww#############################',
    '##################################wwwwww##############################',
    '#################################wwwwwww##############################',
    '################################wwwwwww###############################',
    '###############################wwwwwww################################',
    '###############################wwwwww#################################',
    '##############################wwwwwww#################################',
    '#############################wwwwwww##################################',
    '#############################wwwwww###################################',
    '#############################wwwwwww##################################',
    '##############################wwwwww##################################',
    '##############################wwwwwww#################################',
    '##############################wwwwwww#################################',
  ],

  // Dark, but for what glows (see abyss.js): the light of the lake fades at the top.
  abyss: { flooded: [[0, 70, 0, 20, 'A flooded well, deep and dark, with things that hunt further down. Light or Night vision shows the way', 'top']] },
};
