// What the player has earned: energy, what they carry, and what they've woken and built (see buildings.js).
// Kept in one place so the obelisk menu can read and spend it without touching the rest of
// the game. It's kept when the player dies (except the bag, see deathDrops.js; what's in the chest is safe),
// and all of it but testMode is saved (saveGame.js): new things to remember belong here.

import { placeAt } from './places.js';

export const progress = {
  energy: 0,     // current energy, ready to spend
  earned: 0,     // total ever collected (for stats or unlocks)
  // Obelisks the player has woken: the soul obelisk ('town', with energy, in the soul palace), and the
  // school ones by visiting.
  obelisks: { town: false, nature: false, water: false, skies: false },
  shrine: 0,     // 0 until the soul obelisk wakes, then the soul palace temple's level (1-12)
  towers: [null, null, null, null, null, null], // each slot, left to right: null or { school, level }
  inventory: { pearl: 0, drakeEgg: 0 }, // what you carry, by item id (see inventory.js)
  chest: {},     // what's stored in the town's chest, by item id (see chestMenu.js)
  infra: { lab: 0, chest: 0 }, // the town's buildings, by kind: 0 until the constructor builds it, then its level (see infra.js)
  taken: {},     // what's been picked up and isn't back yet (gems, pearls, eggs, finds), by takenKey: the playTime it was taken at
  learned: {},   // the spells you've been taught, by spell id: true (see buildings.js and lessons.js)
  languages: {}, // the languages you speak besides your own, by id: true (see languages.js)
  friends: {},   // who has let you into their land, by name: true ('wolves', see wolfFolk.js)
  recipes: {},   // the recipes you've bought from the alchemists, by what they make: true (see alchemy.js)
  bags: {},      // the magic bags you own, by id: true (see goods.js)
  // The economy (market.js). seed: what this playthrough's prices are made from (0 until they're first needed). glut and rush: what
  // you've lately sold and bought, [how many, when]. taken: how many you've bought out of a
  // merchant's shipment, [how many, which shipment]. notes: the prices you've seen, [price, when].
  market: { seed: 0, glut: {}, rush: {}, taken: {}, notes: {} },
  opened: {},    // what's been opened for good, by name: true ('seaPassage', see seaGates.js)
  metGuide: false, // whether the spirit guide in the soul palace has introduced themselves (see teachers.js)
  beaten: {},    // guardians beaten for good, by kind: true (see amberhide.js)
  playTime: 0,   // seconds played
  testMode: false, // started from the main menu's Test mode: test-only spells (God mode) are available
};

// Things that stay gone for a while once picked up (REGROW in config.js). The key names the thing's kind and its place in its region
// (places.js), so it still fits when the map around it grows. The place is
// rounded: 13.3 in a region 40 rows down would come out as 13.299999999999997.
export const takenKey = (mapId, kind, c, r) => `${mapId}/${kind}/${placeAt(mapId, c, r, 1000)}`;
export const isTaken = (key) => key in progress.taken;
export const take = (key) => { progress.taken[key] = Math.max(1, Math.floor(progress.playTime)); }; // never 0: a save drops those
// Puts a taken thing back once `wait` seconds of play have passed. Call it only while the thing is out of
// view. Old saves have 1 for everything taken: long ago.
export const regrow = (key, wait) => { if (progress.playTime - progress.taken[key] >= wait) delete progress.taken[key]; };

export function addEnergy(n) {
  progress.energy += n;
  progress.earned += n;
  bump = true;
}

// Returns false (and spends nothing) if there isn't enough.
export function spendEnergy(n) {
  if (progress.energy < n) return false;
  progress.energy -= n;
  return true;
}

// Counter in the top-left HUD.
let shown = -1, bump = false;
export function syncEnergyCount() {
  if (progress.energy === shown) return;
  shown = progress.energy;
  const el = document.getElementById('energyCount');
  el.textContent = progress.energy;
  if (bump) { // little pop when energy comes in
    bump = false;
    el.classList.remove('gain'); void el.offsetWidth; el.classList.add('gain');
  }
}
