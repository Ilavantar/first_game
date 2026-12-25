// The dragon kingdom, at the very top of the world: the hole in the last belt of clouds comes up in the west,
// before two islets and a bridge. West to east: the gate, the dens and the market (the hoard keeper, a
// meditation shrine and the king's wind, the way back down), steps up to the royal way, steps up again to the
// hall where the usurper king lies on his dais, then down to the gardens and the roosts. Balconies float over
// it all. Over it all blows the celestial wind (`wind`), which nothing that flies can cross: past it lies the celestial realm.
// It's safe: nothing hunts you here. (See dragonKingdom.js.)
//
// A region of the forest village map: see levels/meadow/index.js for how regions fit together, and
// levels/world.js for the details. Positions are [column, row] counted from this region's own
// top-left tile, so the numbers match what you count in `map` below.
export default {
  id: 'dragonKingdom',
  at: { from: 'shatteredSky', col: 0, row: -48 },
  map: [
    'TTT.....................................................................................................................................................................................................................................................................................................................................',
    'TTT.....................................................................................................................................................................................................................................................................................................................................',
    'TTT.....................................................................................................................................................................................................................................................................................................................................',
    'TTT.....................................................................................................................................................................................................................................................................................................................................',
    'TTTT....................................................................................................................................................................................................................................................................................................................................',
    'TTTT....................................................................................................................................................................................................................................................................................................................................',
    'TTTTT...................................................................................................................................................................................................................................................................................................................................',
    'TTTTTT..................................................................................................................................................................................................................................................................................................................................',
    'TTTTTT..................................................................................................................................................................................................................................................................................................................................',
    'TTTTTT..................................................................................................................................................................................................................................................................................................................................',
    'TTTTT...................................................................................................................................................................................................................................................................................................................................',
    'TTTTT...................................................................................................................................................................................................................................................................................................................................',
    'TTTT....................................................................................................................................................................................................................................................................................................................................',
    'TTTT....................................................................................................................................................................................................................................................................................................................................',
    'TTT.....................................................................................................................................................................................KKKKKKKKKK......................................................................................................KKKKKKKKKKKK....................',
    'TTT.......................................................................................................................KKKKKKKKKKK.....................................................KKKKKK.........................................................................................................KKKKKKKKKK.....................',
    'TTTT........................................................................................................................KKKKKKKK....................................................................................................................................................................................................',
    'TTTT....................................................................................................................................................................................................................................................................................................................................',
    'TTTTT...................................................................................................................................................................................................................................................................................................................................',
    'TTTTT...................................................................................................................................................................................................................................................................................................................................',
    'TTTT....................................................................................................................................................KKKKKKKKKKKKKKK.................................................................................................................................................................',
    'TTTT.....................................................................................................................................................KKKKKKKKKKKKK..................................................................................................................................................................',
    'TTT.........................................................................................KKKKKKKKKKKKKKKKK..............................................KKKKKKKKK..........................................................................................................KKKKKKKKKKKKKKKKKK........................................',
    'TTT..........................................................................................KKKKKKKKKKKKKKK...................................................................................................................................................................KKKKKKKKKKKKKKKK.........................................',
    'TT............................................................................................KKKKKKKKKKKKK.....................................................................................................................................................................KKKKKKKKKKKKKK..........................................',
    'TT..........................................................KKKKKKKKKKKKKKK.....................................................................................................................................................KKKKKKKKKKKKKKKKKK......................................................................................',
    'TT............................................................KKKKKKKKKKKK....................................................................................................................................................KKKKKKKKKKKKKKKKKKKKKK....................................................................................',
    'TTT............................................................KKKKKKKKKK..................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................................................................',
    'TTTT.....................................................................................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............................................................',
    'TTTT...................................................................................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............................................................',
    'TTTTT................................................................................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........................................................',
    'TTTTT..............................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTTT............................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTTT..........................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTTT........................................................................................................................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTT...................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTT............................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTT.........................KKKKKKK............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTT...........................KKKK.............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............',
    'TTTTT...............................................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.................',
    'TTTTT..KKKKKKKK.......................................KKKKKKK.KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....KKKK..................',
    'TTTTT....KKKK..........................................KKKK.....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......KK...................',
    'TTTTTT.................................................................KKKKKKK...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....KKKKK...................................',
    'TTTTT...................................................................KKKK......KKKKKKKKKKKKKK...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....KKKKKKKKKKKK.......KKK....................................',
    'TTTTT.....................................................................................KKKK......KKKKKKKKKKKKK....KKKKKKKKKKKKKKK..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.KKKKKKKKKKKKKKK....KKKKKKKKKKKKK......KKK......................................................',
    'TTTT........................................................................................K.........K.....KKKK......KKKKK.KKKKKK.....KKKKKKKKKKKKKK...KKKKKKKKKKKKKKK...KKKKKKKKKKKKKKK..KKKKKKKKK.KKKKKKKKKKKKKKKK...KKKKKK.KKKKKKK.....KKKK...KKKKK.......KK.....KK.................................................................',
    'TTT............................................................................................................................KK.......KKKK.....KK......KKKKK....KKK......KKKKK.....KK......KKKKK.....KK.....KKKKKK.............KKKK...............KK..................................................................................',
    'TT......................................................................................................................................................................................................................................................................................................................................',
  ],

  // Gems to collect: [column, row] of the gem's centre.
  gems: [[127.5, 14.2], [189, 13.2], [302, 13.2]],

  // A meditation shrine, to enter your soul palace (see soul.js): [column, deck row].
  shrines: [[124, 35]],

  // Who you can talk to (see traders.js): [column, deck row, kind].
  traders: [[108, 35, 'hoard'], [233, 25, 'king']],

  // The king's wind: push up in it to be carried down to the sky city. It only blows down.
  // area: [first column, width, top row, bottom row].
  exits: [
    { id: 'kingsWind', name: 'The king\'s wind', kind: 'wind', area: [134, 3, 31, 35], to: ['meadow', 'windFoot'], note: 'The king\'s wind: push up to be carried down to the sky city' },
  ],

  // The celestial wind, blowing down over the kingdom: [first column, width, lowest row]. See wind.js.
  wind: [0, 328, 9],

  // See dragonKingdom.js. area: where it's safe, and named when you enter: [first column, width, top row, bottom row].
  // seal: the shut gate of the celestial realm, [column, row of its middle].
  // Buildings: [column, deck row, kind, size]. Kinds: 'gate', 'den', 'spire' (size: height in tiles), 'hall', 'hoard',
  // 'statue', 'roost', 'garden' (size: width in tiles), 'banner'. Braziers: [column, deck row].
  // Dragons: [column, deck row, how far they walk to each side in tiles (0: they lie there), size, colour 0-4].
  // Flyers: [column, row, how far they fly to each side in tiles, size, colour].
  dragonKingdom: {
    area: [0, 328, 0, 47],
    seal: [233, 6.5],
    buildings: [
      [56, 35, 'gate'], [66, 35, 'spire', 9], [74, 35, 'den'], [82.5, 35, 'den'], [91, 35, 'spire', 11], [99, 35, 'hoard'],
      [116.5, 35, 'banner'], [130, 35, 'banner'], [139, 35, 'spire', 8],
      [154, 31, 'statue'], [162, 31, 'garden', 5], [170, 31, 'statue'], [178.5, 31, 'spire', 12], [188, 31, 'statue'],
      [233, 25, 'hall'], [209, 27, 'banner'], [257, 27, 'banner'],
      [275, 31, 'garden', 6], [284, 31, 'den'], [293, 31, 'roost'], [303, 31, 'spire', 10],
      [67, 25, 'den'], [99, 22, 'garden', 5], [105, 22, 'spire', 5], [127.5, 15, 'roost'], [159, 20, 'den'], [276, 22, 'den'], [284, 22, 'spire', 6],
    ],
    braziers: [
      [50, 35], [62, 35], [78.3, 35], [95, 35], [113, 35], [144, 33], [150, 31], [158, 31], [166, 31], [174, 31], [183, 31], [193, 31],
      [214, 27], [252, 27], [267, 30], [280, 31], [308, 31], [34, 37], [62.5, 25], [95, 22], [154, 20], [272, 22],
    ],
    dragons: [
      [70, 35, 2.5, 0.62, 0], [87, 35, 1.6, 0.5, 2], [103.5, 35, 0, 0.55, 3], [120, 35, 1.8, 0.5, 1], [166, 31, 3, 0.7, 4],
      [185, 31, 2, 0.6, 1], [204.5, 27, 0, 0.8, 0], [261.5, 27, 0, 0.8, 0], [279, 31, 2.4, 0.55, 3], [297, 31, 0, 0.75, 2],
      [72, 25, 0, 0.55, 4], [100, 22, 1.8, 0.45, 2], [163, 20, 0, 0.5, 1], [280, 22, 2, 0.5, 0], [300, 14, 0, 0.7, 4],
    ],
    flyers: [
      [30, 20, 12, 0.6, 1], [80, 14, 22, 0.8, 0], [115, 27, 9, 0.45, 3], [150, 12, 26, 0.7, 4], [178, 23, 10, 0.5, 2], [205, 12, 20, 0.85, 1], [268, 13, 18, 0.65, 2], [312, 21, 9, 0.5, 0],
    ],
  },

  // Things to gather (see forage.js): [column, row of the ground it grows on, kind].
  forage: [[12, 40, 'cloudglass'], [31, 37, 'cloudglass'], [163, 31, 'sunfireLily'], [276.5, 31, 'sunfireLily'], [66, 25, 'cloudglass'], [97.5, 22, 'sunfireLily']],
};
