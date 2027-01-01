// The first map: the forest village and everything around it, from the giant wolves' forest at the west edge to
// the sea at the east edge, from the dragon kingdom at the top of the sky down to the city of the dwarves far underground
// and the city of the deep folk far under the sea.
//
// It's built out of regions, one file each in this folder (see levels/world.js for how they work).
// Every position in a region counts from that region's own top-left tile, so you can change one
// region without touching the numbers in any other.
//
// The ground chain runs west to east, each region right after the one before, with their ground
// rows lined up:
//   wolfwood → rootwood → amberDen → mesas → deepwood → hill → woods → village → forest → town → lake → plains → sea
// Widen any of them and everything east of it moves along with it.
//
// The rest float above (or hang below) one of those, placed by an offset from its top-left tile:
//   greatTrunk, boughCity, highBoughs, simurghCourt   over the rootwood, one above another: the great tree, up to
//                a little under the celestial wind, with a city in its lower crown and the court of the simurgh at its top
//   westCrown, courtTerrace   over the wolfwood, west of those: the left half of the tree, and the ways up to the court
//   skyCity      over the plains, far above the ground
//   harbour      over the sea (the brass harbour)
//   drakeSkies   over the sky city and the harbour, to the east edge
//   brokenStair, shatteredSky   over the drake skies, one above the other: the way up, harder the higher it gets
//   dragonKingdom   over them all, at the top of the world
//   caves        under the plains, from the lake's underwater tunnel across to the sea
//   rootways     under the wolfwood, the rootwood and the amber den: the wolf road, from the giant wolves' den to the worm galleries
//   burrows      under the deepwood and the mesas: caves for a mouse, or whoever beats the guardian of the amber den
//   wormGalleries, spiderShafts   the two ways further down, under the burrows' west and east halves
//   emberDeep    under both, where they meet, and the lava caves past it
//   dwarfRoad    under the ember deep: the old dwarven road, its mine and its drains
//   moleRuns     under the woods: veins of loose ground that only a mole can dig down through, to the ember deep
//   drownedRoad  from the city of the dwarves east to the sea: a flooded mine, dark and full of sea monsters
//   blindDeep    from the drowned road down to the west side of the city of the deep folk: long, dark and full of sea monsters
//   rift, lanternCaves, boneTrench, krakenHall   under the sea, one below another: the dark way down from the ruin field
//   deepCity     at the bottom of the world, under them all: the city of the deep folk
//   dwarfCity    at the end of the road, deep under the forest and the town: the city of the dwarves
//
// Tiles, in every region's `map` (one string per row, one character per tile, 32 units each):
//   .  open air (sky behind)            ,  open air inside a cave (dark rock behind)
//   #  earth                            B  earth block (the brown bricks of hills and cliffs)
//   =  floating stone (sky platforms)   ~  water (sky behind)       w  water inside a cave
//   S  sky stone: the flying city's islands (marble paving on top, a bridge if only one row)
//   m  a tiny tunnel: solid, except for a gap along its bottom that only mouse form fits through
//   P  the brass harbour's iron platforms (a wooden deck where it's one row thick: airships, pontoons)
//   R  ruined sky stone: the broken platforms of an older sky city, where the drakes nest
//   T  thundercloud: dark, solid storm cloud, the belts of the high skies
//   H  an island of torn-off earth: the high hunting grounds (levels/hunting/heights.js)
//   K  dragon stone: the dragon kingdom's red masonry, trimmed with gold (a bridge if only one row)
//   g  loose ground: solid, except for a body that digs (the moles)
//   G  a gate of the sea passage: solid, until it's opened from the city of the deep folk (seaGates.js), then cave water
//   L  lava, in the deep caves: burns whatever touches it and throws it back out
//   V  abyss rock: the black basalt of the deeps under the sea
//   O  the deep folk's stone: dark marble with gold and light set into it (a bridge if only one row)
//   D  dwarven masonry: the old road and the city of the dwarves (a chained bridge if only one row)
//   W  living wood: the great tree's roots, trunk and boughs
//   F  leaves, thick enough to stand on: the great tree's crown
//   J  planks: the decks and rope bridges of the bough folk's city (a bridge if only one row)
//   h  open air inside the great trunk (dark wood behind)      l  open air inside the crown (leaves behind)
//   C  nacre stone: the terraces and paving of the sea people's city, deep under the sea
// Anything outside the whole map is solid rock below and to the sides, and open sky above.
//
// Between and around the regions, the world is open sky above ground level and earth below it.
// `node tools/check-levels.mjs` (also run by CI) checks the regions don't overlap and that
// everything sits inside its own region, not buried in rock.
import { buildWorld } from '../world.js';
import wolfwood from './wolfwood.js';
import rootways from './rootways.js';
import rootwood from './rootwood.js';
import greatTrunk from './greatTrunk.js';
import boughCity from './boughCity.js';
import highBoughs from './highBoughs.js';
import simurghCourt from './simurghCourt.js';
import westCrown from './westCrown.js';
import courtTerrace from './courtTerrace.js';
import amberDen from './amberDen.js';
import mesas from './mesas.js';
import deepwood from './deepwood.js';
import hill from './hill.js';
import woods from './woods.js';
import village from './village.js';
import forest from './forest.js';
import town from './town.js';
import lake from './lake.js';
import plains from './plains.js';
import sea from './deepSea.js';
import skyCity from './skyCity.js';
import harbour from './harbour.js';
import drakeSkies from './drakeSkies.js';
import brokenStair from './brokenStair.js';
import shatteredSky from './shatteredSky.js';
import dragonKingdom from './dragonKingdom.js';
import caves from './caves.js';
import burrows from './burrows.js';
import wormGalleries from './wormGalleries.js';
import spiderShafts from './spiderShafts.js';
import emberDeep from './emberDeep.js';
import dwarfRoad from './dwarfRoad.js';
import dwarfCity from './dwarfCity.js';
import moleRuns from './moleRuns.js';
import drownedRoad from './drownedRoad.js';
import blindDeep from './blindDeep.js';
import rift from './rift.js';
import lanternCaves from './lanternCaves.js';
import boneTrench from './boneTrench.js';
import krakenHall from './krakenHall.js';
import deepCity from './deepCity.js';

export const REGIONS = [wolfwood, rootwood, greatTrunk, boughCity, highBoughs, simurghCourt, westCrown, courtTerrace,
  hill, woods, village, forest, town, lake, plains, sea, skyCity, harbour, drakeSkies, brokenStair, shatteredSky, dragonKingdom, caves, amberDen, mesas, deepwood, burrows, rootways,
  wormGalleries, spiderShafts, emberDeep, dwarfRoad, dwarfCity, moleRuns, drownedRoad, blindDeep,
  rift, lanternCaves, boneTrench, krakenHall, deepCity];

export default buildWorld({
  name: 'Meadow',
  title: 'The forest village',
  regions: REGIONS,
});
