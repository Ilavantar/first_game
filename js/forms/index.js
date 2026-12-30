// Every shape the player can take. A form is a module exporting an object with:
//   id, w, h                 body size
//   update(p, dt)            steering, gravity, form rules; return another form id to switch to it
//   afterMove?(p)            fix-ups after collision (e.g. keep a fish under the surface)
//   draw(ctx, p, time)
//   drawLights?(ctx, p, time) glowing parts, drawn over the water and the dark of the deep (the squid)
//   canSword?                can swing the sword
//   breathesWater?           never runs out of oxygen
//   seesDark?                sees in the dark, like the Night vision spell but without end (the lanternfish, the squid)
//   hurtKnockY?              upward knockback when hit (default PLAYER.knockbackY)
//   flies?                   uses wing stamina (shows the stamina bar)
//   tiny?                    fits through tiny tunnels, and giants don't notice it
//   damageTaken?             share of each hit's damage it takes (the sky dragon: 0.3)
//   steady?                  never knocked back by hits (the elder dragon)
//   shotProof?               shots fired at it (quills, globs, drake fire) bounce off harmlessly (the earth golem)
//   attackPower?             how many ordinary hits its sword-button attack counts as (default 1)
//   safeFall?                falls longer than this hurt it, like a human (the frog); without it, no fall does
//   poison?                  { power, every, reach }: hurts enemies that touch it (the frog, see poison.js)
//   digs?                    moves through loose ground (the moles, see digger.js)
//   lavaProof?               lava doesn't burn it or throw it out (the magma mole)
//   immortal?                takes no damage and no knockback (God mode)
//   windproof?               the celestial wind doesn't move it (see wind.js)
//   spells?                  ids of the form's own spells: while in it, the spell bar shows just these and turning back
//   canCharge?               the sword button does something else (the phoenix's charge; it sets p.swordT)
//   attackIcon?, attackName? the sword button's own icon and name for a form with its own attack (the dragon's bite)
//   attackBox?(p)            the form's own sword-like hit box, or null (see swordBox in player.js)
// Spells switch forms with setForm(p, id) from player.js.
import human from './human.js';
import fish from './fish.js';
import lanternfish from './lanternfish.js';
import bird from './bird.js';
import mouse from './mouse.js';
import raven from './raven.js';
import frog from './frog.js';
import wolf from './wolf.js';
import lion from './lion.js';
import god from './god.js';
import phoenix from './phoenix.js';
import paradise from './paradise.js';
import dragon from './dragon.js';
import elder from './elder.js';
import golem from './golem.js';
import squid from './squid.js';
import mole from './mole.js';
import magmaMole from './magmaMole.js';

export const FORMS = Object.fromEntries([human, fish, lanternfish, bird, mouse, raven, phoenix, paradise, dragon, elder, golem, squid, wolf, lion, frog, mole, magmaMole, god].map((f) => [f.id, f]));
