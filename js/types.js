// Attack types. Every blow, yours or an enemy's, is of one type, and every creature (and every form you take) may be weak
// to some types, strong against others, or immune to them. How much that counts for is TYPE_FACTOR in config.js.
//
//   physical     blades, claws, fists, thorns and stones
//   electricity  lightning. Carries well in water, and comes to nothing in stone and wood
//   fire         flames, comets, dragon breath
//   magic        the schools' plain magic: waves of it, water shaped by it, magic blades
//   mystic       the old magic of the great tree and the deep halls, which the storm scholars study: it pulls down whatever lives in the sky
//
// The lie of the land: nature (the west: the great tree, the caves, the city of the dwarves) is hard on sky creatures. What lives
// there shrugs off electricity and magic, and much of it strikes with mystic magic. The sea is weak to electricity. The
// creatures of the sky vary.
import { TYPE_FACTOR } from './config.js';

export const TYPES = {
  physical: { name: 'Physical', color: '214, 204, 190',
    icon: '<svg viewBox="0 0 24 24"><path d="M21 2v4L10 17l-3-3L18 2z"/><path d="m5 13 6 6-1.6 1.6-2.2-2.2L4 22l-2-2 3.6-3.2-2.2-2.2z"/></svg>' },
  electricity: { name: 'Electricity', color: '255, 225, 90',
    icon: '<svg viewBox="0 0 24 24"><path d="M14 1 4 14h6l-2 9L20 9h-7z"/></svg>' },
  fire: { name: 'Fire', color: '255, 130, 60',
    icon: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 1-6 1-9z"/></svg>' },
  magic: { name: 'Magic', color: '150, 205, 255',
    icon: '<svg viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z"/></svg>' },
  mystic: { name: 'Mystic', color: '110, 240, 200',
    icon: '<svg viewBox="0 0 24 24"><path d="M12 4C6 4 2 12 2 12s4 8 10 8 10-8 10-8-4-8-10-8zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" fill-rule="evenodd"/><circle cx="12" cy="12" r="2.4"/></svg>' },
};

// Every enemy, by kind. name: what a list of them says. hits: the type of its blows (physical if not set). shot: the type of
// what it shoots or sets off, if that's another. weak, strong, immune: to which types.
export const ENEMIES = {
  // Flyers of the plains, the caves and the hunting grounds (enemies.js, highFlyers.js)
  bat: { name: 'bats', weak: ['electricity'] },
  hunter: { name: 'red hunters', weak: ['magic'], strong: ['fire'] },
  green: { name: 'green hunters', weak: ['fire'], strong: ['magic'] },
  spitter: { name: 'spitters', weak: ['fire'], strong: ['electricity'], shot: 'magic' },
  glimmer: { name: 'glimmerwings', weak: ['mystic'], strong: ['magic'] },
  ironwing: { name: 'ironwings', weak: ['electricity'], strong: ['physical'] },
  shade: { name: 'shades', weak: ['magic', 'mystic'], strong: ['physical'], hits: 'magic' },
  warden: { name: 'wardens', weak: ['physical', 'mystic'], strong: ['magic', 'fire'] },
  giant: { name: 'giants', strong: ['electricity'] },
  // Nature: the lands west of the hill (beasts.js)
  wolf: { name: 'shadow wolves', weak: ['fire'], strong: ['magic'] },
  thornback: { name: 'thornbacks', weak: ['fire'], strong: ['electricity'] },
  amberhide: { name: 'the amberhide', strong: ['electricity', 'magic'] },
  giantWolf: { name: 'giant wolves', strong: ['electricity', 'magic', 'fire'] },
  packLeader: { name: 'their pack leader', strong: ['electricity', 'magic', 'fire'] },
  // ...the great tree (treeBeasts.js, treeFlyers.js, skyHunters.js)
  stalker: { name: 'bark stalkers', weak: ['fire'], strong: ['electricity', 'magic'] },
  snapjaw: { name: 'snapjaws', weak: ['fire'], strong: ['electricity', 'magic'] },
  hornet: { name: 'leaf hornets', weak: ['fire'], strong: ['magic', 'mystic'], hits: 'mystic' },
  eagle: { name: 'giant eagles', weak: ['physical'], strong: ['electricity', 'magic'] },
  scholar: { name: 'storm scholars', weak: ['physical'], strong: ['electricity', 'magic', 'mystic'], hits: 'mystic' },
  falcon: { name: 'storm falcons', weak: ['physical'], strong: ['electricity', 'mystic'], hits: 'mystic' },
  weaver: { name: 'weavers', weak: ['fire'], strong: ['electricity', 'magic', 'mystic'], hits: 'mystic' },
  // ...and the caves, down to the dwarves (deepBeasts.js)
  crawler: { name: 'cave crawlers', weak: ['physical'], strong: ['electricity', 'magic'] },
  spider: { name: 'cave spiders', weak: ['physical'], strong: ['electricity', 'magic', 'mystic'], hits: 'mystic' },
  worm: { name: 'rockmaws', weak: ['physical'], strong: ['fire', 'magic'], immune: ['electricity'] },
  sentinel: { name: 'stone sentinels', weak: ['physical'], strong: ['fire', 'magic', 'mystic'], immune: ['electricity'], hits: 'mystic' },
  // The skies (drakes.js, skyFoes.js)
  drake: { name: 'drakes', weak: ['electricity', 'physical', 'mystic'], strong: ['fire'], shot: 'fire' },
  gargoyle: { name: 'gargoyles', weak: ['magic', 'mystic'], strong: ['fire', 'electricity'] },
  wyvern: { name: 'storm wyverns', weak: ['fire', 'mystic'], strong: ['electricity', 'magic'], hits: 'electricity' },
  wisp: { name: 'storm wisps', weak: ['magic', 'mystic'], strong: ['physical'], immune: ['electricity'], hits: 'electricity' },
  // The sea (sharks.js, seaMonsters.js)
  shark: { name: 'sharks', weak: ['electricity'] },
  jelly: { name: 'stinging jellies', weak: ['electricity'], hits: 'electricity' },
  gulper: { name: 'gulper eels', weak: ['electricity'] },
  angler: { name: 'anglerfish', weak: ['electricity'] },
  squid: { name: 'lantern squid', weak: ['electricity'], shot: 'magic' },
  megalodon: { name: 'megalodons', weak: ['electricity'] },
  leviathan: { name: 'the leviathan', weak: ['electricity'], strong: ['physical'] },
  elderKraken: { name: 'the elder kraken', weak: ['electricity'], strong: ['magic'], shot: 'magic' },
};

// Your forms. attack: the type of what the sword button does (physical if not set).
export const FORM_TYPES = {
  bird: { weak: ['mystic'] },
  raven: { weak: ['mystic'], strong: ['magic'] },
  paradise: { weak: ['mystic'], strong: ['magic'] },
  phoenix: { weak: ['mystic', 'physical'], strong: ['fire'], attack: 'fire' },
  dragon: { weak: ['mystic', 'physical'], strong: ['electricity'] },
  elder: { weak: ['mystic', 'physical', 'electricity'], strong: ['fire'] },
  fish: { weak: ['electricity'] },
  lanternfish: { weak: ['electricity'] },
  squid: { weak: ['electricity'] },
  frog: { weak: ['fire'], strong: ['mystic'] },
  golem: { weak: ['magic'], strong: ['electricity', 'mystic'] },
  mole: { strong: ['electricity', 'mystic'] },
  magmaMole: { strong: ['electricity', 'mystic', 'fire'] },
};

// Your spells that hurt, by spell id.
export const SPELL_TYPES = {
  fireball: 'fire', comet: 'fire', meteorStorm: 'fire', fireRain: 'fire', phoenixFlame: 'fire', dragonFire: 'fire', inferno: 'fire', dragonRoar: 'fire',
  thunderbolt: 'electricity', lightning: 'electricity', stormBlade: 'electricity',
  wave: 'magic', skyBlade: 'magic', tornado: 'magic',
  waterBolt: 'magic', waterLance: 'magic', tidalWave: 'magic', deepFreeze: 'magic', maelstrom: 'magic',
  thornDart: 'physical', brambleWall: 'physical', earthquake: 'physical', boulder: 'physical',
  thornSwarm: 'mystic',
};

// ...and what flies out of them, by kind of projectile (projectiles.js, greatSpells.js).
export const SHOT_TYPES = {
  fire: 'fire', phoenix: 'fire', dragonFire: 'fire', inferno: 'fire', roar: 'fire', comet: 'fire', meteor: 'fire', fireRain: 'fire', explosion: 'fire',
  lightning: 'electricity', bolt: 'electricity',
  wave: 'magic', tornado: 'magic', water: 'magic', lance: 'magic', tidal: 'magic', frost: 'magic', maelstrom: 'magic', glob: 'magic',
  thorn: 'physical', bramble: 'physical', quake: 'physical', boulder: 'physical', bite: 'physical', poison: 'physical',
  seeker: 'mystic',
};
export const BLADE_TYPES = { sky: 'magic', storm: 'electricity' }; // blades.js

// How a blow of `type` lands on someone with these weaknesses: 'weak', 'strong', 'immune' or null.
export const match = (T, type) => (T?.immune?.includes(type) ? 'immune' : T?.weak?.includes(type) ? 'weak' : T?.strong?.includes(type) ? 'strong' : null);

// ...and by how much that multiplies it: yours on an enemy of this kind, and an enemy's on you in this form.
export const onEnemy = (kind, type) => TYPE_FACTOR.enemy[match(ENEMIES[kind], type)] ?? 1;
export const onForm = (form, type) => TYPE_FACTOR.you[match(FORM_TYPES[form], type)] ?? 1;

export const hitType = (kind) => ENEMIES[kind]?.hits ?? 'physical';
export const shotType = (kind) => ENEMIES[kind]?.shot ?? hitType(kind);
