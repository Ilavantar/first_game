// The soul palace's building rules: waking the soul obelisk at its heart, the temple behind it
// (called the shrine in the code: progress.shrine), and the six tower slots around it. Only rules and
// costs live here (the numbers are in BUILD in config.js); buildMenu.js is the menu and shrine.js
// draws the buildings in the world. The soul palace is its own map (levels/soul.js), reached by
// meditating at a shrine (soul.js), once the town obelisk is awake.
//
//   - Wake the town obelisk, in town (BUILD.activateCost energy): it opens your soul (the shrines
//     lead into the soul palace) and a small temple (level 1) appears there. The soul obelisk at the
//     palace's heart shares its awake flag, 'town' in progress.obelisks.
//   - Upgrade the temple (levels 2-12): opens tower slots one at a time, from the middle out
//     (BUILD.slotAt), caps how high towers can go (BUILD.towerLevelAt), and makes you ready for the
//     spells that need that temple level. The slots lie in the layers of the soul (LAYERS), and
//     opening a layer's first slot awakens that layer: the island you can walk on grows.
//   - Build a tower in an open slot. Each school (nature, water, skies) needs its own obelisk
//     woken first: the forest obelisk, the sunken obelisk, and the sky obelisk in the flying
//     city. At most BUILD.towersPerSchool towers of each school.
//   - Upgrade towers (levels 2-7, up to the shrine's cap). A school's level is the sum of its
//     towers' levels (two level-2 towers = level 4; three level-7 towers = 21, the most), and
//     you become ready for its spells as that grows.
//   - Being ready isn't knowing: each spell is then taught by a teacher, for energy (lessons.js).
import { BUILD } from './config.js';
import { progress, spendEnergy } from './progress.js';
import { SPELLS } from './spells/index.js';
import { LESSON_PRICES, taughtIn } from './lessons.js';

export const SCHOOLS = {
  nature: {
    name: 'Nature', obelisk: 'the forest obelisk', color: '120, 200, 90',
    icon: '<svg viewBox="0 0 24 24"><path d="M20 3C10 3 4 8 4 15c0 2 .5 3.5 1 4.5L3 22h2l1.5-2C8 21 9.5 21.5 11 21.5 18 21.5 21 14 20 3zM8 18c2-5 5-8 9-10-3 3-6 6-9 10z" fill-rule="evenodd"/></svg>',
  },
  water: {
    name: 'Water', obelisk: 'the sunken obelisk', color: '80, 170, 255',
    icon: '<svg viewBox="0 0 24 24"><path d="M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z"/></svg>',
  },
  skies: {
    name: 'Skies', obelisk: 'the sky obelisk', color: '240, 205, 110',
    icon: '<svg viewBox="0 0 24 24"><path d="M6 19a4 4 0 0 1-.6-8A6 6 0 0 1 17 9.5 4.5 4.5 0 0 1 18 19z"/></svg>',
  },
};

// The layers of the soul, from the heart outward. Each holds tower slots (SLOT_LAYER), and the soul
// palace's ground reaches as far as the outermost awakened one (its veils: levels/soul.js). A 4th
// layer, past the outer soul, is kept for the spell-casting animals' own buildings, to come.
export const LAYERS = {
  1: { name: 'The heart', about: 'the innermost layer of your soul' },
  2: { name: 'The spirit', about: 'the middle layer of your soul' },
  3: { name: 'The outer soul', about: 'the outermost layer, which only the most powerful mages awaken' },
};
// The layer each tower slot lies in, left to right: the heart's two either side of the temple, then out.
export const SLOT_LAYER = [3, 2, 1, 1, 2, 3];

export const SLOT_COUNT = 6;
export const SHRINE_MAX = BUILD.shrineCosts.length + 1;
export const TOWER_MAX = BUILD.towerCosts.length;
// Slots are numbered left to right; they open from the middle outward.
const OPEN_ORDER = [2, 3, 1, 4, 0, 5];

// The shrine level that opens slot i.
export const slotOpensAt = (i) => BUILD.slotAt[OPEN_ORDER.indexOf(i)];
export const isSlotOpen = (i) => progress.shrine > 0 && progress.shrine >= slotOpensAt(i);
export const openSlots = (shrine = progress.shrine) => (shrine > 0 ? BUILD.slotAt.filter((l) => l <= shrine).length : 0);
// The highest level towers can reach with the shrine at this level.
export const towerCap = (shrine = progress.shrine) => BUILD.towerLevelAt.filter((l) => l <= shrine).length;

// The temple level that awakens a layer (its first slot opens), and how many layers are awake now
// (the heart always is: you can walk round the temple before you've woken anything).
export const layerOpensAt = (layer) => Math.min(...SLOT_LAYER.flatMap((l, i) => (l === layer ? [slotOpensAt(i)] : [])));
export const soulLayers = (shrine = progress.shrine) =>
  Math.max(1, ...Object.keys(LAYERS).map(Number).filter((l) => shrine > 0 && shrine >= layerOpensAt(l)));

const short = (cost) => `Needs ${cost - progress.energy} more energy`;

// Each action returns null when done, or a short reason why it can't be done.
export function wakeObelisk() {
  if (progress.obelisks.town) return null;
  if (!spendEnergy(BUILD.activateCost)) return short(BUILD.activateCost);
  progress.obelisks.town = true;
  progress.shrine = 1;
  return null;
}

export const shrineCost = () => (progress.shrine > 0 && progress.shrine < SHRINE_MAX ? BUILD.shrineCosts[progress.shrine - 1] : null);
export function upgradeShrine() {
  const cost = shrineCost();
  if (cost == null) return 'The temple is complete';
  if (!spendEnergy(cost)) return short(cost);
  progress.shrine++;
  return null;
}

export const towerCount = (school) => progress.towers.filter((t) => t?.school === school).length;

// Why a tower of this school can't go in slot i right now (null if it can).
export function cantBuild(i, school) {
  if (!isSlotOpen(i)) return `Opens at temple level ${slotOpensAt(i)}`;
  if (progress.towers[i]) return 'This slot is taken';
  const S = SCHOOLS[school];
  if (!progress.obelisks[school]) return `Wake ${S.obelisk} first`;
  if (towerCount(school) >= BUILD.towersPerSchool) return `${S.name}: all ${BUILD.towersPerSchool} towers built`;
  if (progress.energy < BUILD.towerCosts[0]) return short(BUILD.towerCosts[0]);
  return null;
}

export function buildTower(i, school) {
  const why = cantBuild(i, school);
  if (why) return why;
  spendEnergy(BUILD.towerCosts[0]);
  progress.towers[i] = { school, level: 1 };
  return null;
}

export const towerCost = (i) => {
  const t = progress.towers[i];
  return t && t.level < TOWER_MAX ? BUILD.towerCosts[t.level] : null;
};
// Why tower i can't go up a level because of the temple (null if the temple allows it).
export const towerCapped = (i) => {
  const t = progress.towers[i];
  return t && t.level < TOWER_MAX && t.level >= towerCap() ? `Needs temple level ${BUILD.towerLevelAt[t.level]}` : null;
};
export function upgradeTower(i) {
  const cost = towerCost(i);
  if (cost == null) return 'This tower is complete';
  if (towerCapped(i)) return towerCapped(i);
  if (!spendEnergy(cost)) return short(cost);
  progress.towers[i].level++;
  return null;
}

// A school's level: the levels of all its towers added up (0 with no tower).
export const schoolLevel = (school) =>
  progress.towers.reduce((sum, t) => sum + (t?.school === school ? t.level : 0), 0);
export const SCHOOL_MAX = BUILD.towersPerSchool * BUILD.towerCosts.length;

// Woken by visiting the forest, sunken and sky obelisks (see village.js, temple.js and skyCity.js).
export function wakeSchool(school) {
  if (progress.obelisks[school]) return false;
  progress.obelisks[school] = true;
  return true;
}

// Test mode's obelisk keeper (traders.js) wakes any obelisk for free. The soul obelisk ('town') raises
// the temple, just like paying to wake it. Returns true if it was asleep.
export function wakeForTest(id) {
  if (progress.obelisks[id]) return false;
  progress.obelisks[id] = true;
  if (id === 'town') progress.shrine = Math.max(progress.shrine, 1);
  return true;
}

// Spells with `unlock` must be earned (see spells/index.js): first the temple or the school's towers must
// be great enough (isReady), then a teacher teaches it, for energy (learnSpell). After that it's yours (isLearned).
export function isLearned(spell) {
  if (spell.testOnly) return progress.testMode; // only in Test mode, and there from the start
  return !spell.unlock || progress.learned[spell.id] === true;
}
export function isReady(spell) {
  const u = spell.unlock;
  if (!u) return true;
  return u.shrine ? progress.shrine >= u.shrine : schoolLevel(u.school) >= u.level;
}
// Ready, but not taught yet.
export const canBeTaught = (spell) => !isLearned(spell) && isReady(spell);

export const lessonPrice = (spell) => LESSON_PRICES[spell.id];
export function learnSpell(spell) {
  if (isLearned(spell)) return 'You know this spell already';
  if (!isReady(spell)) return `Needs ${needsText(spell)}`;
  if (!spendEnergy(lessonPrice(spell))) return short(lessonPrice(spell));
  progress.learned[spell.id] = true;
  return null;
}
// Test mode's obelisk keeper teaches everything you're ready for, for free. Returns what's new.
export function learnForTest() {
  const fresh = SPELLS.filter(canBeTaught);
  for (const s of fresh) progress.learned[s.id] = true;
  return fresh;
}

// The level a spell needs, and what's still missing to learn it (for the spellbook).
export function needsText(spell) {
  const u = spell.unlock;
  if (!u) return '';
  if (u.shrine) return `temple level ${u.shrine}`;
  return `${u.school === 'skies' ? 'sky' : u.school} towers adding up to level ${u.level} (now ${schoolLevel(u.school)})`;
}
export const unlockText = (spell) =>
  `${isReady(spell) ? `Ready to learn for ${lessonPrice(spell)} energy` : `Needs ${needsText(spell)}`}. Taught in ${taughtIn(spell.id)}`;

// Spells that a temple level, or a school reaching a level, would make you ready for.
export const spellsForShrine = (level) => SPELLS.filter((s) => s.unlock?.shrine === level);
export const spellsForSchool = (school, level) =>
  SPELLS.filter((s) => s.unlock?.school === school && s.unlock.level === level);
