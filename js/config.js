// All gameplay tuning in one place. Distances are world units (a block is 32),
// speeds are units per second, times are seconds.

export const TILE = 32;
export const VIEW_HEIGHT = 360;  // world units visible vertically
export const MIN_VIEW_W = 420;   // keeps portrait phones from getting a tiny sliver of the level

export const CAMERA = {
  followX: 6,        // how fast the camera catches up sideways
  followY: 5,        // ... and up / down
  lookAhead: 40,     // shift toward where the player faces
  bottomMargin: 40,  // keep this much ground in view under a diving player
  topMargin: 140,    // scroll up when the player's head comes this close to the top
  climbToFollow: 112, // the view rises to a new ground level only after climbing more than this (3.5 blocks)
};

export const WORLD = {
  activeMargin: 400, // enemies further than this beyond the screen edges pause until you come near
};

export const PLAYER = {
  maxHp: 100,
  hitDamage: 20,       // health lost to an enemy hit
  safeFall: 160,       // falls up to this far (5 blocks) don't hurt
  fallDamage: 10,      // health lost per block fallen beyond that (counts only in human form)
  drownDamage: 15,     // health lost per second once the oxygen bar is empty
  respawnDelay: 1.5,
  hurtTime: 0.9,       // invulnerable blink after a hit
  hurtControlLoss: 0.65, // no steering for this long after a hit (counted down from hurtTime)
  knockbackX: 260,
  knockbackY: 300,
};

export const HUMAN = {
  w: 22, h: 36,
  runSpeed: 200,
  accel: 1600,
  gravity: 1500,
  maxFall: 900,
  jumpSpeed: 600,    // reaches about 3.7 blocks: enough for the tallest hills, not the sky platforms
  shortHopSpeed: 200, // releasing jump early cuts the rise to this
};

export const SWORD = { time: 0.2, cooldown: 0.3, reach: 38 };

export const SWIM = {
  speed: 95,           // horizontal top speed in water
  accelFactor: 0.4,    // fraction of HUMAN.accel used in water
  gravity: 260,        // slow sinking
  maxSink: 80,
  stroke: 210,         // upward push per jump press under water
  waterJump: 470,      // leap out when the head is above the surface
  maxOxygen: 6,        // seconds of breath
  oxygenRefill: 3,     // refill rate multiplier in air
};

export const FISH = { w: 28, h: 14, speed: 200, accel: 900 };

// Mouse form: small enough for the tiny tunnels (their gap is 12 tall), and too small for
// the giants to notice. Quick on its feet, but it only hops.
export const MOUSE = { w: 16, h: 9, speed: 170, accel: 1400, jumpSpeed: 380 }; // a hop of about 1.5 blocks

export const BIRD = {
  w: 26, h: 18,
  speed: 210,          // horizontal top speed
  climb: 190,          // top speed going up
  dive: 260,           // top speed going down
  glide: 45,           // slow sink when not steering up or down
  accel: 1000,
  maxStamina: 6,       // seconds of flight before the wings tire and you turn back
  restRefill: 3,       // stamina refill rate multiplier while standing on something
  minStamina: 0.5,     // need at least this much to take bird form
};

// White raven form (sky school): flies like the bird and shares its stamina bar, but the wings last much longer.
export const RAVEN = {
  flightTime: 24,      // seconds of flight on a full bar (the bird gets BIRD.maxStamina)
};

export const FIREBALL = { speed: 420, range: 520, radius: 7 };
// Spells unlocked at the towers (see spells/thornDart.js and spells/waterBolt.js).
export const THORN = { speed: 560, range: 620, radius: 5, pierce: 2 }; // flies on through 2 enemies
export const WATER_BOLT = { speed: 360, range: 460, radius: 9 };       // works under water too

export const ENEMY = {
  radius: 13,
  orbitSpeed: 1.6,
  respawnTime: 120,  // seconds after defeat before an enemy can come back...
  // ...and it only comes back while its spot is out of view, so it never pops in in front of you.
};

// The red hunters of the hunting grounds: they circle like the others until you come close,
// then fly straight at you. Slower than you run, so you can get away.
export const HUNTER = {
  sightRange: 170,   // they notice you this close (about 5 blocks: still on screen on a portrait phone)
  noticeTime: 0.45,  // they freeze and flash this long before diving at you
  chaseSpeed: 150,   // you run at 200, so running away works
  turn: 4,           // how quickly they turn toward you
  loseRange: 480,    // they give up when you get this far away...
  leash: 640,        // ...or when they stray this far from home
  returnSpeed: 110,
  bounce: 220,       // speed they bounce away at after hitting you
  recoverTime: 0.8,  // they back off this long before diving again
  greenHp: 2,        // green hunters take this many hits
  hitGuard: 0.3,     // after a hit that doesn't kill, it can't be hit again for this long (one swing = one hit)
  knockback: 260,    // how hard a hit that doesn't kill throws it back
  packRange: 200,    // when one spots you, hunters whose spots are this close to its own come too
  spacing: 10,       // hunters on the move keep about this much space between them...
  spreadSpeed: 160,  // ...pushing apart this fast
};

// Giants in the hunting grounds: they block the way. One hit takes all your health, and their
// health bar is so long that beating one is nearly hopeless.
export const GIANT = {
  w: 56, h: 116,       // about 3.6 blocks tall
  hp: 400,             // hits to beat one (a sword hit or a fireball takes 1)
  damage: 1000,        // more than your whole health bar: one hit and you're down
  regen: 4,            // health it heals per second...
  calmTime: 4,         // ...once you haven't hit it for this long
  hitGuard: 0.3,       // one sword swing counts as one hit
  walkSpeed: 35,       // pacing up and down its patch
  chaseSpeed: 110,     // coming after you (you run at 200)
  chargeSpeed: 280,    // shot from out of its reach, it charges faster than you can run...
  chargeTime: 1.6,     // ...for this long
  leash: 600,          // it gives up once it's this far from home (about 19 blocks)...
  loseRange: 420,      // ...or you're this far away, and walks home,
  returnSpeed: 90,
  returnHeal: 80,      // healing this much per second and shrugging off hits on the way
  sightRange: 260,     // comes after you this close (sideways)...
  sightUp: 220,        // ...and up to this far above its feet
  reach: 95,           // how far in front its club lands
  smashHeight: 190,    // the swing also sweeps this high, so you can't just fly low over it
  windup: 0.75,        // it raises the club this long before the smash: your chance to back off
  smashTime: 0.2,
  recover: 0.6,
  gravity: 1500,
  respawnTime: 120,    // if you ever do beat one
  energy: 40,          // energy orbs it drops
};

// Energy: dropped by defeated enemies and given by gems. Saved up for upgrades later.
export const ENERGY = {
  perEnemy: 3,       // orbs dropped by a defeated enemy, 1 energy each
  perGem: 10,        // energy from picking up a gem
  testModeStart: 10000, // energy you start with in Test mode (main menu)
  orbLife: 25,       // seconds before an uncollected orb fades away (blinks for the last 4)
  popTime: 0.4,      // orbs burst out for this long before they can be picked up
  magnetRange: 170,  // orbs this close fly to the player (flying enemies die above your head)
  magnetSpeed: 420,
};

export const SPELL_SLOTS = 4; // quick slots on screen; the rest live in the spellbook

// The town obelisk, its shrine and the six towers around it (see buildings.js).
// Costs are in energy.
export const BUILD = {
  activateCost: 30,             // waking the town obelisk; a small shrine appears
  // Shrine levels 2-10 (level 1 comes with the obelisk). The shrine opens tower slots and
  // limits how far towers can be upgraded.
  shrineCosts: [50, 80, 120, 170, 230, 300, 380, 470, 570],
  slotAt: [1, 2, 5, 7, 9, 10],    // shrine level that opens the 1st, 2nd ... 6th tower slot
  towerCosts: [40, 70, 110, 160, 220], // building a tower (level 1), then levels 2-5
  towerLevelAt: [1, 3, 5, 7, 9],  // shrine level that allows tower level 1, 2 ... 5
  towersPerSchool: 3,           // 6 slots, 3 schools: you can't max every school, so you choose
};

export const MEND = { heal: 40 };  // health restored by the Mend spell

// The High jump spell: a huge leap from solid ground, about 10 blocks up (a normal jump is 3.7)
// while the spell button is held; letting go early stops the rise, for lower hops.
// Enough to reach the lowest sky platform from the lake shore, then hop from platform to platform.
// No protection from falls: miss a platform and the fall hurts as usual.
export const HIGH_JUMP = { speed: 1000 };
