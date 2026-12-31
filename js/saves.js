// Save slots: where playthroughs are kept (this browser's localStorage), their version, and backup codes.
// What goes into a save, and putting it back into the game, is in saveGame.js.
//
// Saves must keep working when the game is upgraded:
//   - every save carries the version of its format (`v`). When a change to the game makes old saves
//     wrong (something renamed, or counted differently), raise VERSION and add a step to MIGRATIONS
//     that turns the version before into the new one. Old saves then go through every step they missed.
//   - only adding things needs no new version: whatever a save doesn't have keeps the new game's start value.
//   - a save from a newer version than this code (a phone still running an old copy) is left alone.
// tools/check-saves.mjs (run by CI) checks that old saves still load.
export const SLOTS = 5;
export const VERSION = 9;
// The temple or school level that taught each spell by itself up to version 4. Old saves depend on it: never change it.
const V4_UNLOCKS = {
  shrine: { fireball: 2, mend: 4, highJump: 5, comet: 7, meteorStorm: 10 },
  nature: { thorn: 1, mouse: 2, wolfForm: 3, bird: 5, lionForm: 6, golemForm: 7, brambleWall: 10, thornSwarm: 12 },
  water: { waterBolt: 1, fish: 2, waterBreathing: 3, light: 4, nightVision: 6, invisibility: 6, squidForm: 7, lanternfish: 9, tidalWave: 10, deepFreeze: 12, maelstrom: 15 },
  skies: { wave: 1, raven: 2, skyBlade: 3, levitation: 5, phoenix: 7, thunderbolt: 8, paradise: 10, tornado: 12, dragon: 15, stormBlade: 17, fireRain: 17, elderDragon: 21 },
};
// What each level of the laboratory taught by itself up to version 5, apart from the three recipes it still comes with. Never change it.
const V5_RECIPES = [
  'cloudDraught grapeCordial coralBalm stormPerfume truffleBroth amberElixir silkBandage opalLantern moonsilverBell runeCharm lanternOil ghostPerfume nightBrooch scaleAegis skyLens sunfireTonic starCompass sapSyrup skyberryWine heartwoodFlute featherCloak thunderTotem',
  'emberDraught tideElixir stormPhial coralCharm giantsBrew sunPearl mountainHeart heartOfTheSea celestialCrown worldSeed simurghElixir',
].map((s) => s.split(' '));
// MIGRATIONS[n] turns a version n save into a version n + 1 one (it may change the save it's given).
const MIGRATIONS = {
  // For a renamed item: (save) => { save.progress.inventory.newName = save.progress.inventory.oldName; return save; }
  1: (save) => { // the sailfish became the lanternfish
    const renamed = (id) => (id === 'sailfish' ? 'lanternfish' : id);
    if (Array.isArray(save.spells)) save.spells = save.spells.map(renamed);
    for (const s of [save.at, save.wake]) if (s?.form) s.form = renamed(s.form);
    return save;
  },
  2: (save) => { // the hunting grounds were split into regions: what was there before is in 'grounds'
    const moved = (place) => (typeof place === 'string' ? place.replace(/^:/, 'grounds:') : place);
    for (const s of [save.at, save.wake, ...(Array.isArray(save.drops) ? save.drops : [])]) if (s?.map === 'hunting') s.place = moved(s.place);
    const taken = isObject(save.progress.taken) ? save.progress.taken : {};
    // takenKey() rounds places now, so their names no longer depend on how big the map around them is.
    save.progress.taken = Object.fromEntries(Object.entries(taken).map(([key, t]) => {
      const [map, kind, place = ''] = key.split('/');
      return [`${map}/${kind}/${(map === 'hunting' ? moved(place) : place).replace(/-?\d+\.\d{4,}(e-?\d+)?/g, (n) => `${Math.round(n * 1000) / 1000}`)}`, t];
    }));
    return save;
  },
  3: (save) => { // the kraken form became the squid
    if (Array.isArray(save.spells)) save.spells = save.spells.map((id) => (id === 'krakenForm' ? 'squidForm' : id));
    for (const s of [save.at, save.wake]) if (s?.form === 'kraken') s.form = 'squid';
    return save;
  },
  4: (save) => { // spells are taught by teachers now: whoever already had one keeps it
    const p = save.progress, level = { shrine: p.shrine || 0, nature: 0, water: 0, skies: 0 };
    for (const t of Array.isArray(p.towers) ? p.towers : []) if (t && t.school in level) level[t.school] += t.level || 0;
    p.learned = {};
    for (const [school, spells] of Object.entries(V4_UNLOCKS)) for (const [id, at] of Object.entries(spells)) if (level[school] >= at) p.learned[id] = true;
    return save;
  },
  5: (save) => { // recipes are sold by alchemists now: whoever's laboratory already taught one keeps it
    const p = save.progress;
    p.recipes = Object.fromEntries(V5_RECIPES.slice(0, p.infra?.lab || 0).flat().map((id) => [id, true]));
    return save;
  },
  6: (save) => { // the well under the lake was filled in: whoever and whatever was in it is in the lake, or in the hall it led to
    const moved = (place) => {
      const [, region, c, r] = /^(\w*):([-\d.e]+),([-\d.e]+)$/.exec(place) ?? [];
      if (region === 'lakeWell') return 'lake:40,31';
      return region === 'drownedRoad' && c >= 61 && c < 96 && r < (c < 80 ? 54 : 44) ? 'drownedRoad:66,59' : place;
    };
    for (const s of [save.at, save.wake, ...(Array.isArray(save.drops) ? save.drops : [])]) if (s?.map === 'meadow') s.place = moved(s.place);
    return save;
  },
  7: (save) => { // the sea passage got gates, and they're shut: whoever and whatever was in it is outside the nearest one
    const moved = (place) => {
      const [, region, c, r] = /^(\w*):([-\d.e]+),([-\d.e]+)$/.exec(place) ?? [];
      if (region === 'drownedRoad' && c >= 27) return c >= 160 ? 'sea:12,42' : 'drownedRoad:14,54';
      if (region === 'blindDeep') return r >= 170 ? 'deepCity:13,22' : 'drownedRoad:14,54';
      if (region === 'sea' && c < 9 && r >= 38 && r < 45) return 'sea:12,42';
      if (region === 'deepCity' && c < 9 && r >= 17 && r < 24) return 'deepCity:13,22';
      return place;
    };
    for (const s of [save.at, save.wake, ...(Array.isArray(save.drops) ? save.drops : [])]) if (s?.map === 'meadow') s.place = moved(s.place);
    return save;
  },
  8: (save) => { // towers stop at level 6 now: whoever paid for level 7 gets the 600 energy back
    const p = save.progress;
    for (const t of Array.isArray(p.towers) ? p.towers : []) if (t?.level > 6) { t.level = 6; p.energy = (p.energy || 0) + 600; }
    return save;
  },
};

const KEY = (slot) => `first_game.save.${slot}`; // other games on the same site share the storage

const isObject = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

// Brings a save up to today's version. Returns { state: 'ok', save }, or 'newer' or 'broken' without one.
export function upgrade(save) {
  if (!isObject(save) || !Number.isInteger(save.v) || save.v < 1 || !isObject(save.progress)) return { state: 'broken' };
  if (save.v > VERSION) return { state: 'newer' };
  try {
    while (save.v < VERSION) {
      const from = save.v;
      save = MIGRATIONS[from](save);
      save.v = from + 1;
    }
  } catch { return { state: 'broken' }; }
  return { state: 'ok', save };
}

// What's in a slot (1 to SLOTS): { state: 'empty' | 'ok' | 'newer' | 'broken', save (when ok) }.
export function readSlot(slot) {
  let raw = null;
  try { raw = localStorage.getItem(KEY(slot)); } catch {}
  if (raw === null) return { state: 'empty' };
  try { return upgrade(JSON.parse(raw)); } catch { return { state: 'broken' }; }
}

// Returns false if the browser wouldn't store it.
export function writeSlot(slot, save) {
  try { localStorage.setItem(KEY(slot), JSON.stringify(save)); return true; } catch { return false; }
}

// Returns false if it couldn't be deleted.
export function deleteSlot(slot) {
  try { localStorage.removeItem(KEY(slot)); return true; } catch { return false; }
}

// Whether this browser lets the game store anything at all.
export function canStore() {
  try {
    localStorage.setItem('first_game.test', '1');
    localStorage.removeItem('first_game.test');
    return true;
  } catch { return false; }
}

// ---- Backup codes: a whole save as text to copy, paste and keep anywhere.
// 'MVz.' is squeezed (gzip, which also notices a damaged code); 'MVj.' is for browsers that can't squeeze.
const toText = (bytes) => {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
};
const toBytes = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function toCode(save) {
  const bytes = new TextEncoder().encode(JSON.stringify(save));
  if (typeof CompressionStream === 'undefined') return 'MVj.' + toText(bytes);
  return 'MVz.' + toText(await through(bytes, new CompressionStream('gzip')));
}

// Same answer as readSlot (never 'empty'). Spaces and line breaks that crept in while pasting don't matter.
export async function fromCode(code) {
  const m = /^MV([zj])\.([\w-]+)$/.exec(code.replace(/\s+/g, ''));
  if (!m) return { state: 'broken' };
  try {
    let bytes = toBytes(m[2]);
    if (m[1] === 'z') bytes = await through(bytes, new DecompressionStream('gzip'));
    return upgrade(JSON.parse(new TextDecoder().decode(bytes)));
  } catch { return { state: 'broken' }; }
}
