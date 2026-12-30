// The spell registry. To add a spell: write a module in this folder that exports
//   { id, name, description, color: 'r, g, b', icon: '<svg…>', cooldown, cast(p) }
// and add it to SPELLS. cast(p) returns nothing on success, or a short message
// saying why the spell can't be cast right now.
// Every spell shows up in the spellbook; players put the ones they want on quick slots.
//
// A spell with `unlock` has to be earned first: the temple or towers in the soul palace must reach a level
// (see buildings.js), and then a teacher teaches it for energy: give it one, and a price, in lessons.js. The
// player starts with no spells:
//   unlock: { shrine: 2 }                   the shrine at level 2
//   unlock: { school: 'nature', level: 5 }  nature towers whose levels add up to 5 ('nature', 'water', 'skies')
// Until then it shows in the spellbook as locked, with what it needs.
// A spell can have `note()`: a line for the spellbook once it's learned (e.g. how long Levitation lasts now).
// A spell that isn't an attack has `calm: true`: casting it doesn't end Invisibility.
// A form can have spells of its own (`spells` in its form file, e.g. the blue phoenix): list those
// in FORM_SPELLS, not SPELLS. They stay out of the spellbook and sit on the spell bar only in that form.
// A spell with `testOnly: true` exists only in Test mode (main menu): it's hidden from the
// spellbook in the normal game, and ready to use from the start in Test mode.
import fireball from './fireball.js';
import fishForm from './fishForm.js';
import lanternfishForm from './lanternfishForm.js';
import birdForm from './birdForm.js';
import mend from './mend.js';
import thornDart from './thornDart.js';
import waterBolt from './waterBolt.js';
import highJump from './highJump.js';
import mouseForm from './mouseForm.js';
import wolfForm from './wolfForm.js';
import lionForm from './lionForm.js';
import featherLeap from './featherLeap.js';
import frogForm from './frogForm.js';
import moleForm from './moleForm.js';
import magmaMoleForm from './magmaMoleForm.js';
import tame from './tame.js';
import ravenForm from './ravenForm.js';
import godMode from './godMode.js';
import magicWave from './magicWave.js';
import phoenixForm from './phoenixForm.js';
import phoenixFlame from './phoenixFlame.js';
import paradiseForm from './paradiseForm.js';
import rainbowDash from './rainbowDash.js';
import tailwind from './tailwind.js';
import sunVeil from './sunVeil.js';
import dragonForm from './dragonForm.js';
import lightning from './lightning.js';
import dragonFire from './dragonFire.js';
import elderForm from './elderForm.js';
import inferno from './inferno.js';
import dragonRoar from './dragonRoar.js';
import golemForm from './golemForm.js';
import earthquake from './earthquake.js';
import boulder from './boulder.js';
import waterBreathing from './waterBreathing.js';
import squidForm from './squidForm.js';
import light from './light.js';
import nightVision from './nightVision.js';
import invisibility from './invisibility.js';
import waterLance from './waterLance.js';
import inkCloud from './inkCloud.js';
import vanish from './vanish.js';
import levitation from './levitation.js';
// Each school's great spells (greatSpells.js)
import comet from './comet.js';
import meteorStorm from './meteorStorm.js';
import brambleWall from './brambleWall.js';
import thornSwarm from './thornSwarm.js';
import tidalWave from './tidalWave.js';
import deepFreeze from './deepFreeze.js';
import maelstrom from './maelstrom.js';
import thunderbolt from './thunderbolt.js';
import tornado from './tornado.js';
import skyBlade from './skyBlade.js';
import stormBlade from './stormBlade.js';
import fireRain from './fireRain.js';

export const SPELLS = [godMode, fireball, fishForm, birdForm, ravenForm, phoenixForm, paradiseForm, dragonForm, elderForm, mouseForm, wolfForm, lionForm, golemForm, frogForm, moleForm, magmaMoleForm, mend, highJump, featherLeap, tame, thornDart, waterBolt, waterBreathing, light, lanternfishForm, nightVision, invisibility, squidForm, magicWave, levitation,
  comet, meteorStorm, brambleWall, thornSwarm, tidalWave, deepFreeze, maelstrom, thunderbolt, tornado,
  skyBlade, stormBlade, fireRain];
export const FORM_SPELLS = [phoenixFlame, rainbowDash, tailwind, sunVeil, lightning, dragonFire, inferno, dragonRoar, earthquake, boulder, waterLance, inkCloud, vanish]; // God mode first: top of the book in Test mode, hidden otherwise
export const SPELL_BY_ID = Object.fromEntries([...SPELLS, ...FORM_SPELLS].map((s) => [s.id, s]));

// Shown on the cast button while transformed: casting turns you back.
export const RETURN_ICON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="3"/><path d="M8 9h8l-1 7h-2v6h-2v-6H9z"/></svg>';
export const RETURN_COLOR = '240, 200, 150';
