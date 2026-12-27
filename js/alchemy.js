// Alchemy: what the alchemist laboratory can make (its window is labMenu.js, the building itself
// infra.js). Each recipe turns things from your bag into one potion or item, which goes into the bag
// to sell at the traders (TRADE in config.js). The laboratory's level decides which recipes you know:
// the constructor upgrades it. There are two levels: the first uses everything that grows out in the
// world, common or rare; the second adds the stronger recipes, which need pearls or drake eggs.
//
// To add a recipe: add its product to ITEMS in inventory.js (tier 'crafted'), a line here, and what
// the traders pay for it in TRADE.prices.
import { progress } from './progress.js';
import { ITEMS, addItem } from './inventory.js';

// level: the laboratory level that teaches it. needs: { item id: how many } for one.
export const RECIPES = [
  { id: 'healingTonic', level: 1, needs: { redcap: 2, sage: 1 } },
  { id: 'mintSalve', level: 1, needs: { waterMint: 2, seaLettuce: 1 } },
  { id: 'glowLamp', level: 1, needs: { glowcap: 2, waterMint: 1 } },
  { id: 'cloudDraught', level: 1, needs: { cloudbell: 2, gullFeather: 1 } },
  { id: 'grapeCordial', level: 1, needs: { seaGrapes: 2, seaLettuce: 1 } },
  { id: 'coralBalm', level: 1, needs: { starCoral: 2, waterMint: 1 } },
  { id: 'stormPerfume', level: 1, needs: { stormOrchid: 2, sage: 1 } },
  { id: 'truffleBroth', level: 1, needs: { giantTruffle: 1, sage: 2 } },
  { id: 'amberElixir', level: 1, needs: { caveAmber: 2, glowcap: 2 } },
  { id: 'silkBandage', level: 1, needs: { caveSilk: 2, waterMint: 1 } },
  { id: 'opalLantern', level: 1, needs: { fireOpal: 2, glowcap: 1 } },
  { id: 'moonsilverBell', level: 1, needs: { moonsilver: 2, caveSilk: 1 } },
  { id: 'runeCharm', level: 1, needs: { runeStone: 1, moonsilver: 1, fireOpal: 1 } },
  { id: 'lanternOil', level: 1, needs: { lanternKelp: 2, glowcap: 1 } },
  { id: 'ghostPerfume', level: 1, needs: { ghostLily: 2, seaGrapes: 1 } },
  { id: 'nightBrooch', level: 1, needs: { blackPearl: 2, moonsilver: 1 } },
  { id: 'scaleAegis', level: 1, needs: { leviathanScale: 2, caveSilk: 1 } },
  { id: 'skyLens', level: 1, needs: { cloudglass: 2, cloudbell: 1 } },
  { id: 'sunfireTonic', level: 1, needs: { sunfireLily: 2, redcap: 1 } },
  { id: 'starCompass', level: 1, needs: { starShard: 1, cloudglass: 1, moonsilver: 1 } },
  { id: 'sapSyrup', level: 1, needs: { goldenSap: 2, skyberry: 1 } },
  { id: 'skyberryWine', level: 1, needs: { skyberry: 2, cloudbell: 1 } },
  { id: 'heartwoodFlute', level: 1, needs: { heartwood: 2, goldenSap: 1 } },
  { id: 'featherCloak', level: 1, needs: { eaglePlume: 2, caveSilk: 1 } },
  { id: 'thunderTotem', level: 1, needs: { thunderPlume: 2, heartwood: 1 } },
  { id: 'emberDraught', level: 2, needs: { drakeEgg: 1, redcap: 2, sage: 1 } },
  { id: 'tideElixir', level: 2, needs: { seaGrapes: 2, pearl: 1 } },
  { id: 'stormPhial', level: 2, needs: { stormOrchid: 2, drakeEgg: 1, cloudbell: 1 } },
  { id: 'coralCharm', level: 2, needs: { starCoral: 2, pearl: 1 } },
  { id: 'giantsBrew', level: 2, needs: { giantTruffle: 1, drakeEgg: 2, redcap: 2 } },
  { id: 'sunPearl', level: 2, needs: { pearl: 2, drakeEgg: 2, starCoral: 1, stormOrchid: 1, glowcap: 2 } },
  { id: 'mountainHeart', level: 2, needs: { runeStone: 2, moonsilver: 2, fireOpal: 2, drakeEgg: 1, pearl: 1 } },
  { id: 'heartOfTheSea', level: 2, needs: { blackPearl: 2, leviathanScale: 2, ghostLily: 2, pearl: 1, drakeEgg: 1 } },
  { id: 'celestialCrown', level: 2, needs: { starShard: 3, sunfireLily: 2, cloudglass: 2, drakeEgg: 1, pearl: 1 } },
  { id: 'worldSeed', level: 2, needs: { heartwood: 2, skyberry: 2, goldenSap: 1, pearl: 1 } },
  { id: 'simurghElixir', level: 2, needs: { simurghFeather: 2, thunderPlume: 1, goldenSap: 2, drakeEgg: 1, pearl: 1 } },
];
for (const r of RECIPES) {
  if (!ITEMS[r.id]) throw new Error(`recipe '${r.id}': no such item in ITEMS`);
  for (const k of Object.keys(r.needs)) if (!ITEMS[k]) throw new Error(`recipe '${r.id}': unknown ingredient '${k}'`);
}

export const labLevel = () => progress.infra.lab;
export const knows = (r) => labLevel() >= r.level;
export const recipesAt = (level) => RECIPES.filter((r) => r.level === level);

// How many of a recipe you could make with what's in your bag.
export function canMake(r) {
  return Math.min(...Object.entries(r.needs).map(([k, n]) => Math.floor((progress.inventory[k] ?? 0) / n)));
}

// Makes up to n of a recipe. Returns how many were made.
export function make(r, n = 1) {
  if (!knows(r)) return 0;
  n = Math.min(n, canMake(r));
  if (n <= 0) return 0;
  for (const [k, need] of Object.entries(r.needs)) progress.inventory[k] -= need * n;
  addItem(r.id, n);
  return n;
}
