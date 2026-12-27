// Alchemy: what the alchemist laboratory can make (its window is labMenu.js, the building itself
// infra.js). Each recipe turns things from your bag into one potion or item, which goes into the bag
// to sell at the traders (TRADE in config.js). The laboratory's level decides which recipes you know:
// the constructor upgrades it. There are two levels: the first uses everything that grows out in the
// world, common or rare; the second adds the stronger recipes, which need pearls or drake eggs.
// Three recipes come with the laboratory. The rest you buy first (progress.recipes) from the alchemists in the
// cities (shopkeepers.js): `shop` is the kind of trader who sells it, `price` what it costs.
//
// To add a recipe: add its product to ITEMS in inventory.js (tier 'crafted'), a line here with a shop and
// a price, and what the traders pay for it in TRADE.prices.
import { progress, spendEnergy } from './progress.js';
import { ITEMS, addItem } from './inventory.js';

// level: the laboratory level that teaches it. needs: { item id: how many } for one.
export const RECIPES = [
  { id: 'healingTonic', level: 1, needs: { redcap: 2, sage: 1 } },
  { id: 'mintSalve', level: 1, needs: { waterMint: 2, seaLettuce: 1 } },
  { id: 'glowLamp', level: 1, needs: { glowcap: 2, waterMint: 1 } },
  { id: 'cloudDraught', shop: 'alchHarbour', price: 45, level: 1, needs: { cloudbell: 2, gullFeather: 1 } },
  { id: 'grapeCordial', shop: 'alchSea', price: 45, level: 1, needs: { seaGrapes: 2, seaLettuce: 1 } },
  { id: 'coralBalm', shop: 'alchSea', price: 90, level: 1, needs: { starCoral: 2, waterMint: 1 } },
  { id: 'stormPerfume', shop: 'alchSky', price: 110, level: 1, needs: { stormOrchid: 2, sage: 1 } },
  { id: 'truffleBroth', shop: 'alchVillage', price: 130, level: 1, needs: { giantTruffle: 1, sage: 2 } },
  { id: 'amberElixir', shop: 'alchVillage', price: 160, level: 1, needs: { caveAmber: 2, glowcap: 2 } },
  { id: 'silkBandage', shop: 'alchDwarf', price: 45, level: 1, needs: { caveSilk: 2, waterMint: 1 } },
  { id: 'opalLantern', shop: 'alchDwarf', price: 130, level: 1, needs: { fireOpal: 2, glowcap: 1 } },
  { id: 'moonsilverBell', shop: 'alchDwarf', price: 170, level: 1, needs: { moonsilver: 2, caveSilk: 1 } },
  { id: 'runeCharm', shop: 'alchDwarf', price: 250, level: 1, needs: { runeStone: 1, moonsilver: 1, fireOpal: 1 } },
  { id: 'lanternOil', shop: 'alchDeep', price: 70, level: 1, needs: { lanternKelp: 2, glowcap: 1 } },
  { id: 'ghostPerfume', shop: 'alchDeep', price: 130, level: 1, needs: { ghostLily: 2, seaGrapes: 1 } },
  { id: 'nightBrooch', shop: 'alchDeep', price: 270, level: 1, needs: { blackPearl: 2, moonsilver: 1 } },
  { id: 'scaleAegis', shop: 'alchDeep', price: 270, level: 1, needs: { leviathanScale: 2, caveSilk: 1 } },
  { id: 'skyLens', shop: 'alchSky', price: 100, level: 1, needs: { cloudglass: 2, cloudbell: 1 } },
  { id: 'sunfireTonic', shop: 'alchDragon', price: 140, level: 1, needs: { sunfireLily: 2, redcap: 1 } },
  { id: 'starCompass', shop: 'alchDragon', price: 400, level: 1, needs: { starShard: 1, cloudglass: 1, moonsilver: 1 } },
  { id: 'sapSyrup', shop: 'alchBough', price: 60, level: 1, needs: { goldenSap: 2, skyberry: 1 } },
  { id: 'skyberryWine', shop: 'alchBough', price: 85, level: 1, needs: { skyberry: 2, cloudbell: 1 } },
  { id: 'heartwoodFlute', shop: 'alchBough', price: 160, level: 1, needs: { heartwood: 2, goldenSap: 1 } },
  { id: 'featherCloak', shop: 'alchBough', price: 160, level: 1, needs: { eaglePlume: 2, caveSilk: 1 } },
  { id: 'thunderTotem', shop: 'alchBough', price: 270, level: 1, needs: { thunderPlume: 2, heartwood: 1 } },
  { id: 'emberDraught', shop: 'alchVillage', price: 90, level: 2, needs: { drakeEgg: 1, redcap: 2, sage: 1 } },
  { id: 'tideElixir', shop: 'alchHarbour', price: 120, level: 2, needs: { seaGrapes: 2, pearl: 1 } },
  { id: 'stormPhial', shop: 'alchSky', price: 180, level: 2, needs: { stormOrchid: 2, drakeEgg: 1, cloudbell: 1 } },
  { id: 'coralCharm', shop: 'alchSea', price: 170, level: 2, needs: { starCoral: 2, pearl: 1 } },
  { id: 'giantsBrew', shop: 'alchVillage', price: 260, level: 2, needs: { giantTruffle: 1, drakeEgg: 2, redcap: 2 } },
  { id: 'sunPearl', shop: 'alchDragon', price: 450, level: 2, needs: { pearl: 2, drakeEgg: 2, starCoral: 1, stormOrchid: 1, glowcap: 2 } },
  { id: 'mountainHeart', shop: 'alchDwarf', price: 600, level: 2, needs: { runeStone: 2, moonsilver: 2, fireOpal: 2, drakeEgg: 1, pearl: 1 } },
  { id: 'heartOfTheSea', shop: 'alchDeep', price: 750, level: 2, needs: { blackPearl: 2, leviathanScale: 2, ghostLily: 2, pearl: 1, drakeEgg: 1 } },
  { id: 'celestialCrown', shop: 'alchDragon', price: 1300, level: 2, needs: { starShard: 3, sunfireLily: 2, cloudglass: 2, drakeEgg: 1, pearl: 1 } },
  { id: 'worldSeed', shop: 'alchBough', price: 400, level: 2, needs: { heartwood: 2, skyberry: 2, goldenSap: 1, pearl: 1 } },
  { id: 'simurghElixir', shop: 'alchBough', price: 1000, level: 2, needs: { simurghFeather: 2, thunderPlume: 1, goldenSap: 2, drakeEgg: 1, pearl: 1 } },
];
// The alchemists' shops, by trader kind: where each is, for "Recipe sold in ...".
export const SHOPS = {
  alchVillage: 'the forest village', alchHarbour: 'the brass harbour', alchSky: 'the sky city', alchSea: 'the pearl city',
  alchDwarf: 'the city of the dwarves', alchDeep: 'the city of the deep folk', alchBough: 'the city of the bough folk', alchDragon: 'the dragon kingdom',
};
for (const r of RECIPES) {
  if (r.shop && (!SHOPS[r.shop] || !(r.price > 0))) throw new Error(`recipe '${r.id}': no such shop, or no price`);
  if (!ITEMS[r.id]) throw new Error(`recipe '${r.id}': no such item in ITEMS`);
  for (const k of Object.keys(r.needs)) if (!ITEMS[k]) throw new Error(`recipe '${r.id}': unknown ingredient '${k}'`);
}

export const labLevel = () => progress.infra.lab;
// Whether you have the recipe, and whether your laboratory is up to it too.
export const hasRecipe = (r) => !r.shop || progress.recipes[r.id] === true;
export const knows = (r) => hasRecipe(r) && labLevel() >= r.level;
export const recipesAt = (level) => RECIPES.filter((r) => r.level === level);
export const recipesOf = (shop) => RECIPES.filter((r) => r.shop === shop);

// Buy a recipe from an alchemist. Returns why not, or null once it's yours.
export function buyRecipe(r) {
  if (hasRecipe(r)) return 'You have this recipe already';
  if (!spendEnergy(r.price)) return `Needs ${r.price} energy (you have ${progress.energy})`;
  progress.recipes[r.id] = true;
  return null;
}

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
