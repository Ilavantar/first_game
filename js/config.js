// All gameplay tuning in one place. Distances are world units (a block is 32),
// speeds are units per second, times are seconds.

export const TILE = 32;
export const VIEW_HEIGHT = 360;  // world units visible vertically
export const MIN_VIEW_W = 420;   // keeps portrait phones from getting a tiny sliver of the level

// Drawing sharpness. The game draws at the screen's own sharpness (capped at `steps[0]` pixels
// per screen point). On a phone too slow to keep up, it steps down to the next, blurrier level:
// fewer pixels to fill each frame, which is what slows old phones down most. It never steps back up.
export const RENDER = {
  steps: [2, 1.5, 1.25, 1], // pixels per screen point, sharpest first
  minFps: 45,         // step down when the game runs slower than this ...
  checkEvery: 2,      // ... averaged over this many seconds of play
  sharpenFps: 56,     // step back up when it runs at least this fast ...
  sharpenAfter: 6,    // ... for this many seconds in a row
  sharpenAfterMax: 60, // stepping up keeps making it slow: wait up to this long before trying again
};

export const CAMERA = {
  followX: 6,        // how fast the camera catches up sideways
  followY: 5,        // ... and up / down
  lookAhead: 40,     // shift toward where the player faces
  bottomMargin: 40,  // keep this much ground in view under a diving player
  diveMargin: 0.42,  // ...or, down in the abyss and always as a squid, at least this share of the view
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

// Attack types (types.js says who is weak to what, and strong against what): how many times as hard a blow lands.
// enemy: yours on an enemy. you: an enemy's on you, on top of the form's own `damageTaken`.
export const TYPE_FACTOR = {
  enemy: { weak: 2, strong: 0.5, immune: 0 },
  you: { weak: 1.75, strong: 0.5, immune: 0 },
};

export const SWORD = { time: 0.2, cooldown: 0.3, reach: 38 };

// The sky school's magic swords (sky levels 3 and 17, see blades.js): one cast is one broad swing. from, to:
// the arc, as angles (0 straight ahead, -1.57 straight up). power: how many sword hits a blow counts as.
const SWING = {
  time: 0.24,          // shorter than an enemy's hit guard, so one swing = one hit
  from: -2.3, to: 0.75, // from behind your head to the ground in front (the sword: -1.3 to 0.7)
  trail: 0.5,          // it still strikes this far (radians) behind the blade, so slow phones miss nothing
};
export const BLADES = {
  sky: { ...SWING, reach: 84, power: 2, cooldown: 0.6, glow: '120, 205, 255', edge: '245, 252, 255' },
  storm: { ...SWING, reach: 200, power: 5, cooldown: 0.9, glow: '165, 145, 255', edge: '255, 250, 215' },
};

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

// Lanternfish form (water school level 9): faster than anything that chases you in the sea (a circling shark:
// 235, the megalodon: 205), but not than their lunges. As small as the fish, so it fits wherever that does.
export const LANTERNFISH = { w: 28, h: 14, speed: 330, accel: 1300 };
// Its own spell (spells/vanish.js): invisible for `time` seconds; it flickers for the last `warn`.
export const VANISH = { time: 10, warn: 2, cooldown: 20 };
// Invisibility (water school level 6, spells/invisibility.js): the same for a human, until they attack. ambush: how
// many times as hard a sword or magic blade swung from hiding hits.
export const INVISIBILITY = { time: 10, cooldown: 20, ambush: 2 };

// Water breathing (water school level 3): a human doesn't use up breath for this long.
export const WATER_BREATHING = { time: 60 };

// Squid form (water school level 7, see spells/squidForm.js): the water school's spell-casting
// creature, like the golem and the phoenix. Water only.
export const SQUID = {
  w: 38, h: 40,        // its mantle and head: the tentacles can't be hit
  speed: 215,          // top speed in any direction (the fish: 200, a circling shark: 235)
  accel: 900,
  lashTime: 0.28,      // the sword button lashes its two long arms in front of it
  lashCooldown: 0.55,
  lashReach: 84,       // how far from its middle they reach
  lashHeight: 90,
  lashPower: 3,        // one lash counts as 3 sword hits
  damageTaken: 0.35,   // it takes this share of any hit: about 3 times the health of a human
};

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

// Blue phoenix form (sky school level 7): flies like the raven but its wings last twice as long.
// It can't swing a sword: the sword button makes it charge instead, a short burst of speed
// that strikes whatever it flies through (like a sword hit). Its own spell is Phoenix flame.
export const PHOENIX = {
  flightTime: 48,      // seconds of flight on a full bar (twice the raven's RAVEN.flightTime)
  chargeSpeed: 640,    // speed of the charge
  chargeTime: 0.24,    // how long it lasts (about 5 blocks); shorter than an enemy's hit guard, so one charge = one hit
  chargeCooldown: 0.8, // time between charges
  chargeReach: 10,     // the charge hits this far around the phoenix's body
};

// Paradise bird form (sky school level 10, see forms/paradise.js): it can't attack; its spells are for
// getting around (Rainbow dash, Tailwind) and for keeping safe (Sun veil).
export const PARADISE = {
  flightTime: 60,      // seconds of flight on a full bar (the phoenix: 48)
  pace: 1.15,          // flies this many times as fast as the bird (so about 240)
  dashSpeed: 860,      // Rainbow dash: this fast...
  dashTime: 0.34,      // ...for this long (about 9 blocks; the phoenix's charge: 5)
  dashCooldown: 1.6,
  tailwindPace: 1.8,   // Tailwind: this many times the bird's speed (about 380: faster than a circling drake)...
  tailwindTime: 6,     // ...for this long, without tiring
  tailwindCooldown: 14, // counted from casting it, like every recharge here
  veilTime: 4,         // Sun veil: nothing can hurt it for this long
  veilCooldown: 14,
  veilWarn: 1,         // the veil flickers for this long before it ends
};

// Sky dragon form (sky school level 15): a huge wingless serpent
// dragon that rides the wind, so it never tires. Its long body trails behind its head (only the
// head and neck can be hit or bump into things); when it settles on the ground it coils up.
// The sword button bites, and its own spell is Lightning breath.
export const DRAGON = {
  w: 40, h: 34,        // the head and neck: what collides and can be hit
  length: 230,         // the whole body behind the head (about 7 blocks)
  thickness: 11,       // radius of the body at its widest
  speed: 270,          // horizontal top speed (the phoenix flies at 210)
  climb: 240,          // top speed going up
  dive: 320,           // top speed going down
  accel: 1000,         // it hovers in place when you let go of the stick
  sitDelay: 0.3,       // standing still on the ground this long, it settles and coils up...
  sitTime: 0.55,       // ...taking this long to curl into place
  loopRadius: 30,      // turning round in the air, the head swims a half-loop this big (about 2 blocks tall)...
  loopTime: 0.4,       // ...taking this long,
  loopDrop: 0.35,      // then eases back down to the dragon in this long (drawing only: the dragon turns at once)
  biteTime: 0.22,      // the bite strikes like a sword, but reaches further
  biteCooldown: 0.45,
  biteReach: 46,       // how far in front of the head
  biteHeight: 46,
  damageTaken: 0.3,    // it takes this share of any hit: about 3 times the health of a human
};

// Elder dragon form (sky school level 18, see spells/elderForm.js): a huge four-legged dragon
// with great bat wings, the opposite of the sky dragon's serpent. Its whole body is solid (it
// bumps into things and gets hit everywhere), it flies tirelessly on wing beats, walks on the
// ground, shrugs off knockback and takes a tiny share of any hit. Its claws and spells hit
// many times harder than anything else (`power`: how many ordinary hits one blow counts as).
export const ELDER = {
  w: 84, h: 60,        // its body: over 2.5 blocks wide and almost 2 tall (a human is 22 x 36)
  speed: 240,          // horizontal top speed in the air
  walkSpeed: 150,      // on the ground it stalks
  climb: 220,          // top speed going up
  dive: 330,           // top speed going down
  accel: 800,          // heavy: it takes a moment to get going (and hovers when you let go)
  clawTime: 0.26,      // the sword button rakes its claws in a huge sweep in front of it
  clawCooldown: 0.5,
  clawReach: 86,       // how far in front of its body the claws reach
  clawHeight: 110,
  clawPower: 8,        // one claw strike counts as 8 sword hits
  damageTaken: 0.12,   // it takes this share of any hit: about 8 times the health of a human
};

// Earth golem form (nature school level 7, see spells/golemForm.js): a hulking golem of mossy
// stone. It plods along slowly and can't jump (it heaves itself up a single block, no more), but
// it's hard to hurt, never knocked back, and arrows, quills, globs and fire just bounce off its
// stone. Its fists and spells hit many times harder than a sword (`power`).
export const GOLEM = {
  w: 44, h: 66,        // its body: almost 1.5 blocks wide and 2 tall (a human is 22 x 36)
  walkSpeed: 105,      // a slow plod (a human runs at 200)
  accel: 700,          // heavy: slow to get going and to stop
  stepUp: 32,          // it heaves itself up a ledge this high (one block) as it walks into it
  punchTime: 0.3,      // the sword button slams a stone fist in front of it
  punchCooldown: 0.65,
  punchReach: 54,      // how far in front of its body the fist reaches
  punchHeight: 64,
  punchPower: 6,       // one punch counts as 6 sword hits
  damageTaken: 0.15,   // it takes this share of any hit: almost 7 times the health of a human
};

// Wolf and mountain lion forms (nature school levels 3 and 6, see forms/runner.js): swift on land, with
// a bite or claws on the sword button and no spells. Both bound up a ledge one block high without
// slowing down. The wolf is the faster of the two; the lion jumps higher and hits harder.
export const WOLF_FORM = {
  w: 40, h: 34,        // too tall for a one-block gap, like a human (22 x 36)
  runSpeed: 340,       // a human: 200, a shadow wolf: 255
  accel: 1500,
  jumpSpeed: 600,      // as high as a human (3.7 blocks), but its speed carries it much further
  stepUp: 32,          // it bounds up a ledge this high as it runs into it
  attackTime: 0.22,
  attackCooldown: 0.4,
  attackReach: 36,     // how far in front of its body the bite reaches
  attackHeight: 38,
  attackPower: 2,      // one bite counts as 2 sword hits
};
export const LION = {
  w: 40, h: 34,
  runSpeed: 300,
  accel: 1500,
  jumpSpeed: 775,      // about 6 blocks (a human: 3.7, the High jump spell: 10)
  stepUp: 32,
  attackTime: 0.24,
  attackCooldown: 0.45,
  attackReach: 44,
  attackHeight: 48,
  attackPower: 4,      // one swipe counts as 4 sword hits (the earth golem's fist: 6)
};

// The frog (nature school level 8, see forms/frog.js): made for climbing. It leaps nearly as high as the High jump spell
// again and again, a fall has to be very long to hurt it, and its skin is poison.
export const FROG = {
  w: 34, h: 34,        // too tall for a one-block gap, like the wolf and the lion
  runSpeed: 200,       // as fast as a human
  accel: 1500,
  jumpSpeed: 940,      // about 9 blocks (the High jump spell: 10)
  safeFall: 960,       // falls up to this far (30 blocks) don't hurt it (a human: 5 blocks)
  swimSpeed: 150,      // a human: 95
  stroke: 250,
  damageTaken: 0.8,
  tongueTime: 0.24,    // the tongue flicks out and back in this long
  tongueCooldown: 0.42,
  tongueReach: 125,    // from the middle of its body
  tongueSize: 28,      // how wide its sticky tip hits
  attackPower: 3,      // one flick counts as 3 sword hits
  poison: { power: 2, every: 0.6, reach: 5 }, // what touches its skin is hit this hard, this often (reach: just before it can hurt you)
};

// The moles (nature school levels 7 and 10, see forms/digger.js): they dig through loose ground (`g` tiles) in any
// direction. The giant mole can't fight. The magma mole is bigger, tougher and swims in lava.
export const MOLE = {
  w: 44, h: 28,        // long and low: it fits a one-block gap, but not the mouse's tunnels
  walkSpeed: 150,      // a human runs at 200
  accel: 1300,
  jumpSpeed: 470,      // about 2 blocks: enough to clamber about
  stepUp: 32,          // it scrambles up a ledge this high (one block) as it walks into it
  digSpeed: 190,       // through loose ground, any way
  damageTaken: 0.6,    // a thick hide: it takes this share of any hit
};
export const MAGMA_MOLE = {
  w: 60, h: 46,
  walkSpeed: 165,
  accel: 1200,
  jumpSpeed: 500,
  stepUp: 32,
  digSpeed: 225,
  lavaSpeed: 190,      // swimming in lava
  float: 0.45,         // how much of its height sits under the surface of the lava as it floats
  damageTaken: 0.3,
  attackTime: 0.26,    // the sword button rakes its burning claws in front of it
  attackCooldown: 0.5,
  attackReach: 56,
  attackHeight: 60,
  attackPower: 7,      // one swipe counts as 7 sword hits (the earth golem's fist: 6)
  poison: { power: 2, every: 0.6, reach: 5, type: 'fire' }, // its glowing hide burns what touches it (as the frog's skin does)
};

// God mode (test mode only, see spells/godMode.js): fly anywhere with no stamina, and nothing hurts you.
export const GOD = {
  speed: 320,          // top speed in every direction (faster than the bird, to get around quickly)
  accel: 1600,
};

export const FIREBALL = { speed: 420, range: 520, radius: 7 };
// The Taming charm (nature school level 5, see spells/tame.js and taming.js). The nature school's level says which
// creatures it works on: `level` for each kind. As your companion it hits as hard as `power` ordinary hits.
// Not listed here: it can't be tamed (see UNTAMED in taming.js).
export const TAME = {
  speed: 400, range: 420, radius: 11,
  pull: 110, bend: 9,  // it bends toward a creature this close ahead of it, this fast
  cooldown: 6,
  time: 45,            // seconds a tamed creature fights for you
  seek: 300,           // it goes for enemies this close to you...
  recall: 560,         // ...and appears at your side when it's left further behind than this, or can't see you for a while
  windup: 0.35, lungeTime: 0.4, recover: 0.6, lunge: 480,
  kinds: {
    bat: { name: 'bat', level: 5, power: 1 },
    glimmer: { name: 'glimmer', level: 5, power: 1 },
    hunter: { name: 'red hunter', level: 5, power: 2 },
    crawler: { name: 'cave crawler', level: 5, power: 2 },
    hornet: { name: 'leaf hornet', level: 5, power: 2 },
    wolf: { name: 'shadow wolf', level: 6, power: 3 },
    jelly: { name: 'stinging jelly', level: 6, power: 2 },
    spitter: { name: 'spitter', level: 7, power: 2, shoots: 'glob' },
    wisp: { name: 'storm wisp', level: 7, power: 3 },
    green: { name: 'green hunter', level: 8, power: 3 },
    shark: { name: 'shark', level: 8, power: 3 },
    stalker: { name: 'bark stalker', level: 9, power: 4 },
    eagle: { name: 'giant eagle', level: 9, power: 4 },
    falcon: { name: 'storm falcon', level: 10, power: 4 },
    squid: { name: 'lantern squid', level: 9, power: 2, shoots: 'water' },
    gargoyle: { name: 'gargoyle', level: 10, power: 5 },
    shade: { name: 'shade', level: 10, power: 4 },
    gulper: { name: 'gulper eel', level: 10, power: 5 },
    ironwing: { name: 'ironwing', level: 11, power: 5 },
    thornback: { name: 'thornback', level: 12, power: 3, shoots: 'thorn', shots: 5 },
    warden: { name: 'warden', level: 12, power: 4 },
    angler: { name: 'anglerfish', level: 12, power: 6 },
    drake: { name: 'drake', level: 13, power: 3, shoots: 'dragonFire', shots: 3 },
    wyvern: { name: 'storm wyvern', level: 15, power: 4, shoots: 'bolt' },
    sentinel: { name: 'stone sentinel', level: 16, power: 9 },
    scholar: { name: 'storm scholar', level: 17, power: 6, shoots: 'bolt' },
    giant: { name: 'giant', level: 18, power: 15 },
  },
};
export const GLOB = { speed: 380, range: 480, radius: 8 }; // a tamed spitter's amber
// Spells unlocked at the towers (see spells/thornDart.js and spells/waterBolt.js).
export const THORN = { speed: 560, range: 620, radius: 5, pierce: 2 }; // flies on through 2 enemies
export const WATER_BOLT = { speed: 360, range: 460, radius: 9 };       // works under water too
export const WAVE = { speed: 340, range: 480, radius: 22 };            // Magic wave: a tall wave, a much bigger hitbox than a fireball's 7
// The sky dragon's Dragon fire: a dense fan of fire bolts, like a drake's breath (3 bolts) but far more.
export const DRAGON_FIRE = { shots: 9, spread: 0.09, speed: 430, range: 430, radius: 7 };
// The elder dragon's own spells (spells/inferno.js, spells/dragonRoar.js). power: hits each counts as.
export const INFERNO = { shots: 11, spread: 0.075, speed: 470, range: 560, radius: 13, pierce: 2, power: 4 };
export const ROAR = { shots: 32, speed: 380, range: 280, radius: 18, pierce: 99, power: 4 }; // a ring that blasts out all round
// The earth golem's own spells (spells/earthquake.js, spells/boulder.js). power: hits each counts as.
export const QUAKE = { speed: 330, range: 300, radius: 20, pierce: 99, power: 4 };   // shockwaves rolling along the ground both ways
export const BOULDER = { speed: 520, range: 900, radius: 16, pierce: 2, power: 6, gravity: 650 }; // thrown in an arc
// The squid's own spells (spells/waterLance.js, spells/inkCloud.js). power: hits each counts as.
export const WATER_LANCE = { speed: 620, range: 620, radius: 9, pierce: 2, power: 2 }; // flies on out of the water too
export const INK = {
  range: 190, spread: 0.35, // the cloud billows out this far all round, taking this long...
  life: 1.8,                // ...and hangs in the water this many seconds in all
  stun: 2.5,                // what it touches is stunned this long, once per cloud...
  stunHuge: 1.2,            // ...the greatest sea monsters less
  cooldown: 7,
};
// Maelstrom (water school level 15, spells/maelstrom.js): a human's whirlpool, only under water.
export const MAELSTROM = {
  speed: 260, travel: 150, // it drifts off this far (or until it meets rock), then stays there...
  life: 4,                 // ...lasting this many seconds in all
  radius: 48, power: 1,    // it batters whatever is inside...
  hitEvery: 0.5,           // ...this often
  pullRange: 210, pull: 190, // sharks this close are dragged in, this fast
  cooldown: 12,
};
export const LIGHTNING = { speed: 760, range: 760, radius: 12, pierce: 2 }; // the sky dragon's breath: fastest and widest, through 2 enemies
export const PHOENIX_FLAME = { speed: 540, range: 700, radius: 10, pierce: 1 }; // the phoenix's own spell: far, fast, through 1 enemy

export const ENEMY = {
  radius: 13,
  orbitSpeed: 1.6,
  respawnTime: 120,  // seconds after defeat before an enemy can come back...
  // ...and it only comes back while its spot is out of view, so it never pops in in front of you.
};

// The red hunters of the hunting grounds: they circle like the others until you come close.
// Then they hunt: hover around you just out of reach, weaving, then flash (the warning) and
// lunge at where you're going to be, overshoot, swing round and do it again.
// Between lunges they're slower than you run, so you can get away.
export const HUNTER = {
  sightRange: 170,   // they notice you this close (about 5 blocks: still on screen on a portrait phone)
  noticeTime: 0.45,  // they freeze and flash this long before they start hunting
  stalkRange: 115,   // they hover about this far from you, mostly above...
  stalkSpeed: 185,   // ...flying this fast (you run at 200, so running away works)
  stalkTime: [0.7, 1.5], // they hover this long (seconds, picked at random) between lunges
  weave: 18,         // how far they bob up and down while hovering
  windupTime: 0.32,  // they freeze, shake and glow this long before each lunge: your cue to dodge or swing
  lungeSpeed: 340,   // a lunge is fast, straight, and can't turn...
  lungeTime: 0.5,    // ...and lasts this long, so they shoot past you if you dodge
  lead: 0.3,         // they aim where you'll be this many seconds later if you keep moving
  turn: 4,           // how quickly they turn while hovering
  loseRange: 480,    // they give up when you get this far away...
  leash: 640,        // ...or when they stray this far from home
  returnSpeed: 110,
  bounce: 220,       // speed they bounce away at after hitting you
  recoverTime: 0.6,  // after a lunge (or bouncing off you) they drift this long before hovering again
  // Green hunters are tougher and craftier: shorter waits, a quicker warning, a faster lunge,
  // a second lunge straight back at you after the first, and they dodge your spells.
  greenHp: 2,        // green hunters take this many hits...
  greenEnergy: 6,    // ...and drop this much energy (the red ones: ENERGY.perEnemy, 3)
  greenStalkTime: [0.45, 1.0],
  greenWindup: 0.26,
  greenLungeSpeed: 380,
  greenRelunge: 0.18, // the warning before their second lunge, straight after the first
  dodgeRange: 160,   // greens sidestep a spell coming at them from this close...
  dodgeSpeed: 280,
  dodgeCooldown: 1.4, // ...but only once in this long
  hitGuard: 0.3,     // after a hit that doesn't kill, it can't be hit again for this long (one swing = one hit)
  knockback: 260,    // how hard a hit that doesn't kill throws it back
  packRange: 200,    // when one spots you, hunters whose spots are this close to its own come too
  spacing: 10,       // hunters on the move keep about this much space between them...
  spreadSpeed: 160,  // ...pushing apart this fast
};

// Spitters: amber flyers of the hunting grounds that hang back and shoot instead of lunging.
// They fly with the hunters' packs (one spotting you calls the rest, either way), keep their
// distance above you and to one side, then puff up with a glowing mouth (the warning) and spit
// a glob of amber at where you're going. Your sword cuts their spit out of the air.
export const SPITTER = {
  hp: 1,
  sightRange: 260,  // they fly higher than the hunters, so they see further (and call the pack)
  range: 190,        // they hover about this far to the side of you...
  height: 120,       // ...and this far above
  speed: 170,        // slower than you run (200), so you can catch one
  reload: [1.4, 2.4], // seconds (picked at random) between shots
  firstShot: [0.6, 1.2], // seconds before the first shot once it starts hunting
  windup: 0.5,       // it puffs up and its mouth glows this long before it spits: your cue to move
  shotSpeed: 260,    // the glob flies this fast (a little faster than you run: sidestep it, don't outrun it)
  shotRadius: 6,
  shotLife: 2.2,     // seconds before a glob that hits nothing fades
  lead: 0.35,        // it aims where you'll be this many seconds later if you keep moving
  shotDamage: 12,
};

// The flyers of the high hunting grounds, over the hunting grounds (see highFlyers.js). energy: orbs each drops.
export const HIGH_FLYERS = {
  // Glimmerwings: golden moths full of energy. They never fight: one that sees you flees, a little faster than a
  // bird flies (210), but it tires after a while. Catch it then, corner it, or shoot it down.
  glimmer: {
    radius: 12, hp: 1, energy: 10,
    sight: 250,        // it takes fright when it sees you this close...
    safe: 460,         // ...and calms down once you're this far away
    speed: 285, burst: 2.4, // it flees this fast, for this long...
    tiredSpeed: 125, tired: 1.5, // ...then flutters this slowly, this long, and flees again
    leash: 800,        // it doesn't stray much further from home than this: it slips round you and doubles back
  },
  // Ironwings: armoured beetles. Blows from the front glance off. They line up with you, rear up (the warning) and
  // charge straight ahead. Strike from behind while one brakes, or let it crash into an island: it's dazed then.
  ironwing: {
    radius: 18, hp: 5, energy: 12,
    sight: 250, range: 190, speed: 160,
    stalkTime: [0.8, 1.5],
    line: 46,          // it charges once you're no further than this above or below it
    windup: 0.65, chargeSpeed: 480, chargeTime: 0.85,
    slope: 0.35,       // how steeply it can charge: get well above or below it
    recover: 1.1,      // it brakes this long after a charge, its back to you
    turn: 0.75,        // how long it takes to turn round
    stun: 2.4,         // dazed this long after crashing into something: open from every side
    breakPower: 4,     // a blow at least this mighty goes through the armour
    hurtTime: 0.35,    // a hit from behind only shakes it this long
    damage: 28, touch: 15,
  },
  // Shades: mist with eyes. Nothing touches one while it's mist, and it does no harm. It turns solid to strike:
  // hit it while it winds up, as it comes, or before it fades again.
  shade: {
    radius: 15, hp: 3, energy: 14,
    sight: 240, range: 118, speed: 235,
    stalkTime: [1.0, 1.9],
    windup: 0.5, lungeSpeed: 420, lungeTime: 0.42,
    recover: 1.15,     // it stays solid this long after a strike
    hurtTime: 0.4,     // ...but only this long after you hit it
    damage: 24,
  },
  // Wardens: they don't fight, but their light shields every hunter near them from any blow. Beat the warden first.
  // Hit one and its wards fail for a moment.
  warden: {
    radius: 15, hp: 3, energy: 16,
    sight: 280, range: 210, height: 95, speed: 150,
    ward: 420,         // it shields hunters this close
    hurtTime: 1.6,     // a hit breaks its wards for this long
    breakPower: 6,     // a blow at least this mighty goes through a ward
  },
};

// Beasts that walk the ground (beasts.js), in the lands west of the hill. They pace their patch until
// they notice you, come after you on foot (they can't fly, and they never walk off a drop), and go home
// when you get far enough away. respawn: seconds before a beaten one comes back, out of sight.
// Cave crawlers: pale armoured crawlers of the burrows. Blind, they feel you through the ground: they
// only notice you near their own level. They rattle (the warning), then charge along the floor and bite.
// A mouse is prey to them too.
export const CRAWLER = {
  w: 40, h: 18, hp: 3, energy: 4,
  walkSpeed: 40,
  senseRange: 220,   // they feel you this far away along the floor...
  senseHeight: 70,   // ...if you're no more than this far above or below them
  rattle: 0.45,      // the warning before a charge
  chargeSpeed: 250,  // faster than you run (200): jump over it instead
  chargeTime: 1.3,
  recover: 0.8,      // after a charge it stops this long, out of breath: your moment to hit it
  damage: 20,
  leash: 420, loseRange: 380,
  hitGuard: 0.3, respawn: 120,
};
// Shadow wolves of the deepwood: fast, in packs, and they hunt anything, mice included. One that sees
// you howls (the warning) and calls its pack; they run faster than you, crouch (your cue), then pounce,
// leaping at you even when you're up a tree or on a ledge. They jump up steps to follow you.
export const WOLF = {
  w: 38, h: 24, hp: 3, energy: 5,
  walkSpeed: 50,
  sightRange: 300, sightUp: 200,
  howl: 0.7,          // the warning when one first sees you
  packRange: 420,     // wolves whose homes are this close come when one howls
  runSpeed: 255,      // faster than you run (200)
  pounceRange: 150,   // they crouch for a pounce when you're this close
  crouch: 0.32,       // how long they crouch: your cue to jump or dodge
  pounceSpeed: 430,
  recover: [0.5, 0.9], // after a pounce they shake it off this long (picked at random)
  jumpSpeed: 560,     // they leap up steps up to about 3 blocks
  gravity: 1500,
  damage: 15,         // a bump
  pounceDamage: 28,   // a pounce that lands
  leash: 760, loseRange: 520,
  hitGuard: 0.3, respawn: 120,
};
// Thornbacks of the mesas: huge, slow, armoured beasts with a back full of quills. They hold
// their ground and fire volleys of quills high through the air at where you're going (their quills
// glow and rise: the warning). Up close they bristle and spray quills all round. Your sword cuts quills.
export const THORNBACK = {
  w: 62, h: 40, hp: 8, energy: 10,
  walkSpeed: 28,
  sightRange: 560, sightUp: 320, // they see far across the open mesas
  aim: 0.75,          // quills rise and glow this long before a volley
  volley: 3,          // quills per volley
  reload: [1.3, 2.1], // seconds between volleys
  closeRange: 110,    // closer than this, it bristles and sprays quills all round instead
  bristle: 0.5,
  spray: 9,           // quills in a spray
  quillGravity: 700,
  quillSpeed: 520,    // a spray's quills fly out this fast
  flight: [0.55, 1.35], // a volley's quills take this long to land (further away: longer)
  quillRadius: 5,
  quillLife: 3,
  quillDamage: 16,
  lead: 0.5,          // it aims where you'll be this many seconds later
  damage: 20,         // bumping into it
  hitGuard: 0.3, respawn: 150,
};

// The beasts of the great tree (treeBeasts.js). Bark stalkers look like a dead branch until you're close; then they unfold,
// raise their scythes (the warning) and slash.
export const STALKER = {
  w: 34, h: 34, hp: 5, energy: 8,
  walkSpeed: 22, runSpeed: 185, jumpSpeed: 560,
  senseRange: 130, senseHeight: 90, loseRange: 520, leash: 420,
  still: [2.5, 6],    // seconds between the few steps it takes when nobody is near
  unfold: 0.6, strikeRange: 78, raise: 0.42, slash: 0.2, dash: 330, reach: 46, recover: [0.8, 1.2],
  damage: 10, slashDamage: 24,
  hitGuard: 0.3, respawn: 130,
};
// Snapjaws: plants, rooted to their spot. The head draws back (the warning) and shoots out on its long neck.
export const SNAPJAW = {
  w: 30, h: 40, hp: 4, energy: 7,
  senseRange: 165,
  draw: 0.6, lock: 0.18, // it takes aim until this long before it snaps
  snapSpeed: 760, neck: 150, hold: 0.7, pullSpeed: 210, rest: 0.7,
  damage: 22, touch: 8,
  hitGuard: 0.3, respawn: 130,
};

// The beasts of the deep caves (deepBeasts.js), under the burrows.
// Cave spiders hang from the roof on a thread. One that feels you pass under it shakes and its eyes flare
// (the warning), then it drops, dangles snapping for a moment (your chance to hit it), and climbs back up.
export const SPIDER = {
  w: 34, h: 24, hp: 3, energy: 5,
  senseWidth: 76,     // you're this close to right under it (sideways)...
  senseDepth: 330,    // ...and no further below than this
  shake: 0.42,        // the warning
  dropSpeed: 560,
  dangle: 1.15,       // it hangs at the bottom this long
  swing: 60,          // ...swinging toward you at this speed, up to
  swingReach: 40,     // this far from its thread's foot
  climbSpeed: 95,
  rest: 0.9,          // back at the top, it waits this long before it drops again
  damage: 20,
  hitGuard: 0.3, respawn: 120,
};
// Rockmaws: huge worms that swim through the floor. They feel your steps on their stretch of ground and
// come for you underneath (a little slower than you run), the ground cracks and glows where they stop (the
// warning: get off that spot), and they burst up, jaws first. Out of the ground they're slow to go back: hit them then.
export const ROCKMAW = {
  w: 38, h: 78, hp: 6, energy: 9,
  prowlSpeed: 45,
  senseRange: 270, senseHeight: 130, // how far along the ground, and how high over it, it feels you
  swimSpeed: 172,     // you run at 200
  strikeRange: 22,    // this close under you, it strikes
  rumble: 0.5,        // the warning
  rise: 0.16,         // how long it takes to burst up...
  out: 1.35,          // ...how long it stays out...
  sink: 0.45,         // ...and to go back down
  rest: [0.5, 1.1],   // before it comes after you again
  biteDamage: 28,     // caught by it bursting up
  damage: 15,         // touching it once it's out
  hitGuard: 0.3, respawn: 150,
};
// Stone sentinels: the dwarves' old guardians, on the road to their city. Slow and heavy, behind a tower shield that
// turns aside swords and all but the mightiest spells (power 3 and up) from the front. They raise a hammer (the warning) and slam it down:
// a shockwave rolls along the ground (jump it). Then the hammer is stuck for a moment and the shield is down.
// They're slow to turn: get behind one.
export const SENTINEL = {
  w: 42, h: 66, hp: 10, energy: 16,
  walkSpeed: 26,
  sightRange: 270, sightUp: 130,
  wake: 0.6,          // its runes light up this long when it first sees you
  marchSpeed: 74,
  turnTime: 0.75,     // how long it takes to turn round
  slamRange: 92,      // you're this close in front of it: it raises its hammer...
  raise: 0.62,        // ...this long
  slamTime: 0.14,
  reach: 74, reachHeight: 74, // where the hammer lands
  stuck: 1.25,        // the hammer is stuck this long: shield down
  breakPower: 3,      // a blow at least this mighty goes through the shield
  damage: 15, slamDamage: 34,
  shockSpeed: 250, shockRange: 250, shockHeight: 20, shockDamage: 18,
  leash: 200, loseRange: 420,
  hitGuard: 0.3, respawn: 180,
};

// The amberhide (amberhide.js): the huge old cave bear that guards the wide tunnel into the burrows, in the amber den.
// It fills the tunnel: whatever touches it is thrown back toward the way in.
// Beaten once, it's gone for good. Below half its health it's enraged: faster in everything.
export const AMBERHIDE = {
  w: 92, h: 62, hp: 50, energy: 60,
  huge: true,         // too big to freeze
  bar: 110,           // its health bar's width
  wakeRange: 300,     // it sleeps until you're this close, or hit it
  roar: 1.1,          // waking up
  leash: 620,         // it comes this far after you from where it sleeps...
  loseTime: 2,        // ...and once you've been out of its reach or sight this long, it goes back to sleep, healed
  walkSpeed: 105, returnSpeed: 170,
  rest: [0.35, 0.8],  // it stalks you this long between attacks
  near: 112,          // closer than this it swipes (or slams); further than `far` it charges
  far: 180,
  farthest: 240, patience: 1.5, // from further than this it only charges after walking after you this long
  slamChance: 0.35,
  rear: 0.55,         // it rises on its hind legs (the warning)...
  swipeTime: 0.2,     // ...and swipes
  reach: 88, reachHeight: 205, // how far in front of it, and how high
  lift: 0.65,         // both paws go up (the warning), then slam down: a shockwave each way, jump it
  paw: 0.65,          // it paws the ground (the warning)...
  chargeSpeed: 390, chargeTime: 1.9, // ...and charges: jump over it
  skid: 60,           // once it has run this far past you...
  stunned: 1.9,       // ...it skids to a stop, dazed: your moment
  swatRange: 85, swatTime: 0.4, // anyone in the air this close to over it: up it goes at once, right to the roof
  behind: 130, behindDazed: 170, // you've got past it and are this far on: it wheels round, even dazed...
  wheel: 0.18, huntSpeed: 640, // ...and runs you down, faster than anything flies
  throwSpeed: 520,
  recover: 0.6,       // after any other attack
  rage: 1.3,          // enraged, it moves this many times faster and warns you this much shorter
  damage: 18, swipeDamage: 34, chargeDamage: 38,
  hitGuard: 0.3, respawn: Infinity,
};

// The giant wolves of the wolfwood (giantWolves.js), who guard the way down to the wolf road. Fighting your way
// through them is meant to be next to hopeless, for any form: learn their language instead.
export const GIANT_WOLF = {
  w: 88, h: 60, hp: 80, energy: 40,
  scale: 1.1,          // drawn this big
  huge: true,          // too big to freeze or sweep up
  bar: 70,
  walkSpeed: 42,
  howl: 0.6,           // the warning, once you've set foot in their land
  runSpeed: 335,       // you run at 200, the wolf form at 340
  leash: 2600,         // those that roam come this far from home after you
  leapRange: 340, leapHeight: 330, // closer than this (up to about 10 blocks over them) they leap at you
  crouch: 0.28,        // your cue
  leapSpeed: 760, leapMax: 900, leapUp: 1060, lead: 0.3,
  biteRange: 96, snarl: 0.24, biteTime: 0.18, biteRush: 380, reach: 86, reachHeight: 74, reachUp: 150,
  recover: [0.25, 0.5], rest: [0.05, 0.4],
  jumpSpeed: 640,      // over rocks up to 4 blocks high
  anger: 8,            // hit one from outside their land and they come out after you for this long
  greetRange: 150,     // a friend this close: it sits down
  // Those in the den: they wake when an intruder comes this close, stay within this far of their bed, throw you out
  // at this speed, and catch whoever got past them at this one. Nobody gets by less than this far over their backs.
  wakeRange: 470, stay: 150, throwSpeed: 540, catchSpeed: 660, over: 70,
  damage: 24, biteDamage: 36, leapDamage: 42,
  hitGuard: 0.3, respawn: 240,
};
// Their leader, in the throat of the den.
export const PACK_LEADER = {
  ...GIANT_WOLF, leader: true,
  w: 108, h: 72, hp: 260, energy: 120, scale: 1.35, bar: 120,
  biteRange: 116, reach: 108, reachHeight: 92, reachUp: 128, stay: 90,
  damage: 30, biteDamage: 50, leapDamage: 50, respawn: 420,
};

// Lava in the deep caves: touching it burns, and throws you back up out of it.
export const LAVA = { damage: 30, throwUp: 560 };

// The dark of the deep caves (delve.js): a pool of light this wide round you, and how dark it gets
// beyond it at the top and at the bottom.
export const DELVE = { light: 270, darkTop: 0.12, darkBottom: 0.72, city: 0.1 };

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

// Drakes in the skies past the sky city (see drakes.js). Faster than you run or fly, so you
// can't just outpace them: dodge their dives, sidestep their fire, and strike while they recover.
export const DRAKE = {
  radius: 20,          // body size for hits (the wings reach a little further for your sword)
  hp: 6,               // hits to defeat one (sword, fireball, thorn or water bolt: 1 each)
  energy: 10,          // energy orbs it drops
  patrolSpeed: 120,    // lazy figure-eights around its patch of sky
  sightRange: 330,     // it spots you this close...
  packRange: 900,      // ...and calls the drakes whose patches are this close to its own (if you're in reach)
  roarTime: 0.6,       // it rears up and roars this long when it spots you (your warning)
  stalkSpeed: 240,     // circling you while it picks its moment (you run at 200, a bird flies at 210)
  stalkDist: 165,      // how far from you it circles
  stalkHeight: 70,     // ...and how far above you
  attackGap: [1.1, 2.2], // seconds between attacks (random in this range)
  aimTime: 0.55,       // it hangs still and flashes this long before a dive...
  diveSpeed: 470,      // ...then dives at where you're going to be
  diveTurn: 1.2,       // it can only bend its dive a little: sidestep at the last moment
  diveTime: 1.1,       // the longest a dive lasts
  crashStun: 1.6,      // a dive into rock stuns it this long: a free chance to hit it
  parryStun: 1.1,      // meeting its dive with your sword knocks it out of the air, dazed this long
  recoverTime: 0.7,    // after a dive it climbs away this long before circling again
  breathTime: 0.5,     // it rears its head and its mouth glows this long before breathing fire
  breathShots: 3,      // fire bolts per breath, in a fan
  breathSpread: 0.22,  // radians between the bolts of the fan
  fireSpeed: 270,
  fireRadius: 7,
  fireLife: 2.4,       // seconds a fire bolt flies before it fizzles (your sword can cut them)
  biteDamage: 20,      // touching a drake
  diveDamage: 30,      // being hit by its dive
  fireDamage: 15,
  dodgeRange: 190,     // it sees your spells coming this far away...
  dodgeSpeed: 330,     // ...and flicks aside this fast
  dodgeCooldown: 2.4,  // but only this often: a second shot right after the first can catch it
  rage: 0.5,           // at this share of its health it gets angry:
  rageSpeed: 1.2,      // faster,
  rageTime: 0.65,      // shorter warnings, and shorter gaps between attacks
  hitGuard: 0.25,      // one sword swing counts as one hit
  knockback: 200,
  spacing: 70,         // drakes on the hunt keep this far apart
  loseRange: 800,      // it gives up when you get this far away...
  leash: 1100,         // ...or it strays this far from its patch, and flies home
  heal: 0.1,           // once it gives up on you, it heals this much per second (1 hit every 10 s, about a minute to heal fully)
  respawnTime: 120,
};

// The other beasts of the high skies (see skyFoes.js), between the drake skies and the dragon kingdom.
//   sight: notices you this close. lose, leash: gives up this far from you, or from home. touch: damage from bumping into it.
export const SKY_FOES = {
  hitGuard: 0.25, spacing: 64,
  // Gargoyles: broken statues until you come near.
  gargoyle: { radius: 17, hp: 6, energy: 9, respawn: 150, sight: 215, lose: 540, leash: 640,
    wake: 0.6,          // its eyes light up and the stone cracks this long before it takes off (your warning)
    speed: 212, strike: 185, aim: 0.42, lunge: 430, lungeTime: 0.5, recover: 0.9,
    damage: 24, touch: 12,
    breakPower: 3 },    // asleep, only a blow at least this mighty gets through the stone
  // Storm wyverns: they keep away and call down lightning.
  wyvern: { radius: 22, hp: 12, energy: 20, respawn: 180, sight: 370, lose: 760, leash: 900,
    wake: 0.6, patrol: 95, speed: 235,
    dist: 200, height: 105, // it hovers this far to the side of you, and this far above
    gap: [1.5, 2.6], aim: 0.45,
    mark: 0.8,          // a line of light shows where lightning will fall for this long (your cue to move)
    strike: 0.24, width: 26, reach: 320, // it burns this long, this wide, from this far above you
    rage: 0.5,          // below this share of its health, three bolts at once
    damage: 26, touch: 16 },
  // Storm wisps: only their shock hurts, on a steady rhythm.
  wisp: { radius: 9, hp: 2, energy: 4, respawn: 120, patrol: 34,
    calm: 2.2, swell: 0.8, shock: 0.32, // calm this long, then it swells (your warning), then the shock
    reach: 62, damage: 15 },
  // The flyers of the great tree (treeFlyers.js). Giant eagles round the gate of the city: they hang over you, then dive.
  eagle: { radius: 20, hp: 6, energy: 9, respawn: 150, sight: 330, lose: 620, leash: 640,
    wake: 0.7, patrol: 90, speed: 215,
    dist: 105, height: 120, strike: 290, aim: 0.6, lunge: 470, lungeTime: 0.62, recover: 1, gap: [0.5, 1.3],
    damage: 18, touch: 8 },
  // Storm scholars, the guards of the simurgh's court: great eagles who fight with mystic magic. Always several at once.
  scholar: { radius: 30, hp: 18, energy: 28, respawn: 240, sight: 520, lose: 900, leash: 1500,
    bolt: 'mystic',      // what its bolts are made of (types.js); everyone else's are electricity
    steady: true,        // blows don't break its aim
    wake: 0.7, patrol: 110, speed: 245,
    dist: 215, height: 95, gap: [1.4, 2.4], rage: 0.5,
    aim: 0.55, volley: [3, 5], beat: 0.24, spread: 78, // bolts in a row (more once it's enraged), this many seconds and units apart
    mark: 0.75, strike: 0.24, width: 28, reach: 360,   // each bolt: see wyvern
    gather: 0.85, charge: 680, chargeTime: 0.75, recover: 1.1,
    clapRange: 105, swell: 0.6, clap: 0.35, clapReach: 128, clapRest: 3.5, clapDamage: 24,
    damage: 34, touch: 16 },
  // What hunts whatever flies (skyHunters.js). `flyersOnly`: it takes no notice of anyone on foot. throwDown: a hit sends you down this fast.
  falcon: { radius: 15, hp: 5, energy: 10, respawn: 170, sight: 430, lose: 800, leash: 1100, flyersOnly: true,
    wake: 0.45, patrol: 120, speed: 330,
    dist: 70, height: 190, above: 90, strike: 330, aim: 0.5, lunge: 760, lungeTime: 0.5, recover: 1.1, gap: [0.9, 1.9],
    damage: 18, touch: 0, throwDown: 420 }, // (but not a dragon)
  weaver: { radius: 18, hp: 9, energy: 14, respawn: 200, sight: 380, lose: 620, leash: 400, flyersOnly: true,
    wake: 0.5, speed: 60, strike: 380, aim: 0.65, gap: [1.9, 2.9],
    net: 400, lead: 0.7, netLife: 1.3, netSize: 24, // how fast a net flies, how far ahead of you it aims (seconds), how long it lasts and how wide it opens
    webTime: 2.2, sink: 95, tire: 0.25,   // caught, wings let you sink this fast for this long, and lose this much more stamina a second (of BIRD.maxStamina)
    web: { dragon: 0, elder: 0 },         // what share of that time these forms stay caught: dragons tear right through
    damage: 8, touch: 10 },
  // Leaf hornets: small, quick, never alone.
  hornet: { radius: 11, hp: 2, energy: 3, respawn: 110, sight: 260, lose: 520, leash: 480,
    wake: 0.35, patrol: 70, speed: 205, dist: 78, strike: 170, aim: 0.42, lunge: 390, lungeTime: 0.42, recover: 0.8, gap: [0.8, 1.8],
    damage: 9, touch: 0 },
};

// The wind at the top of the world (see wind.js).
export const WIND = {
  depth: 5,       // it reaches full force this many blocks in from its lower edge
  speed: 1300,    // how fast it carries you there (the fastest thing you can do is Rainbow dash, at 860)...
  least: 160,     // ...and it always wins by at least this much
};

// Sharks in the deep sea (see sharks.js). Schools of them patrol a ring round the city of the sea
// people, so whichever way you swim down to it you cross one. They out-swim a fish (200) and fish
// form can't fight back: crossing them takes stronger magic under water (Water breathing, the squid).
export const SHARK = {
  radius: 18,          // body size for hits
  hp: 3,               // hits to defeat one (sword or water bolt: 1 each)
  energy: 5,           // energy orbs it drops
  patrolSpeed: 70,     // cruising back and forth along its own short stretch of the school's lane
  bob: 0.4,            // tiles it rises and sinks while cruising
  sightRange: 270,     // it notices you this close (only while you're in the water)...
  lit: 1.6,            // ...and this many times as far while your Light spell burns
  noticeTime: 0.4,     // ...and turns toward you, shaking, this long (your warning)
  circleSpeed: 235,    // circling you while it picks its moment: a fish swims at 200, so it can't outswim it (a lanternfish, at 330, can)
  circleDist: 120,     // how far from you it circles
  attackGap: [0.9, 1.8], // seconds of circling between lunges (random in this range)
  aimTime: 0.35,       // it holds still and its eyes flare this long before a lunge...
  lungeSpeed: 420,     // ...then lunges straight at where you are
  lungeTime: 0.55,     // the longest a lunge lasts
  biteDamage: 25,      // only its lunge bites
  hitGuard: 0.25,      // one sword swing counts as one hit
  knockback: 240,
  spacing: 46,         // sharks on the hunt keep this far apart
  loseRange: 560,      // it gives up when you get this far away, or leave the water...
  leash: 720,          // ...or it strays this far from home, and swims back
  returnSpeed: 140,
  respawnTime: 120,
};
// The same sharks against a kraken (the squid form): a rival, which they hunt as a pack (see seaHunt.js). They close
// a ring round it wherever it swims, one always ahead of it, and strike in pairs from opposite sides.
export const SHARK_RIVAL = {
  ...SHARK,
  sightRange: 400,
  call: 640,           // one that spots it brings every shark this close, not just its own school
  noticeTime: 0.3,
  circleSpeed: 300,    // the kraken swims at 215: it can't leave them behind
  attackGap: [0.5, 1.1],
  foresee: 0.85,       // how much of your way a lunge allows for (0: aimed at where you are): turn sharply to shake it off
  ahead: 0.4,          // the ring closes round where you'll be in this many seconds
  pincer: 0.3,         // when one lines up, the one across from it follows this much later
  dodgeRange: 190, dodgeSpeed: 330, dodgeTime: 0.25, dodgeCooldown: 2, // they swerve out of a lance's way, but not twice in a row
  drawBack: 1,         // after a bite the others wait at least this long: your chance to break out
  loseRange: 760,
};

// Giant clams on the ledges in the sharks' waters (see clams.js). Each opens and shuts on its own
// rhythm; you can take its pearl only while it's open enough. Times in seconds.
export const CLAM = {
  shut: 3.2,         // stays shut this long...
  opening: 0.8,      // ...eases open...
  open: 2.6,         // ...gapes this long...
  closing: 0.25,     // ...and snaps shut
  takeFrom: 0.55,    // how open it must be (0-1) to reach in for the pearl
};

// The dark under the sea (abyss.js), and the two spells for it (spells/light.js, spells/nightVision.js).
export const ABYSS = {
  fade: 13,            // rows of swimming down from its top until it's completely dark
  dark: 0.985,         // how dark that is (1: nothing at all shows but what glows)
  reach: 74,           // without a light you can only just make out yourself, this far
  light: 330,          // the Light spell lights up this far round you
  nightDark: 0.12,     // how dark it stays with Night vision
};
export const NIGHT_VISION = { time: 120, warn: 6 }; // seconds; it flickers for the last few

// What hunts in that dark (seaMonsters.js). Each notices you from `sight` away in the dark, but from `sightLit`
// away while the Light spell burns; a human without a light is quieter still (quiet, below). It gives up once
// you're `lose` away (`loseLit` with a light), so putting out your light can shake one off.
//   chase: how fast it comes after you. strike: this close, it stops and lines up for `aim` seconds (your warning),
//   then lunges at `lunge` for `lungeTime`, bending its way by up to `turn` radians a second, and needs `recover` after.
//   touch: what bumping into its body costs. huge: too big to freeze, sweep up or knock back; has a health bar.
export const MONSTERS = {
  quiet: 0.3,          // a human without a light is noticed from only this share of the distance (Night vision's gift)...
  forget: 0.5,         // ...and shaken off this much sooner
  hitGuard: 0.25, spacing: 50,
  names: { megalodon: 'The megalodon', leviathan: 'The leviathan', elderKraken: 'The elder kraken' },
  // Stinging jellies drift about their spot. One that feels you near drifts after you, swells and brightens (the
  // warning), then lets off a shock all round it.
  jelly: { radius: 15, hp: 2, energy: 4, respawn: 120, sight: 150, sightLit: 430, lose: 260, loseLit: 560, leash: 420,
    patrol: 16, chase: 52, aim: 0.8, shock: 78, shockTime: 0.35, recover: 1.7, damage: 16 },
  // Gulper eels: all mouth, with a red light at the tip of the tail.
  gulper: { radius: 15, hp: 4, energy: 7, respawn: 120, sight: 170, sightLit: 400, lose: 340, loseLit: 640, leash: 640, notice: 0.45,
    patrol: 42, chase: 172, strike: 125, aim: 0.42, lunge: 420, lungeTime: 0.42, turn: 0, recover: 0.9, damage: 24 },
  // Anglerfish: you see only their lure, a little golden light. The jaws are right behind it.
  angler: { radius: 24, hp: 6, energy: 10, respawn: 150, sight: 125, sightLit: 370, lose: 300, loseLit: 520, leash: 380, notice: 0.2,
    patrol: 14, chase: 96, strike: 150, aim: 0.5, lunge: 480, lungeTime: 0.38, turn: 0, recover: 1.3, damage: 32 },
  // Lantern squid keep their distance and spit burning ink where you're going. Your sword cuts it.
  squid: { radius: 16, hp: 3, energy: 8, respawn: 120, sight: 220, sightLit: 480, lose: 400, loseLit: 700, leash: 640, notice: 0.4,
    patrol: 40, chase: 160, range: 190, reload: [1.3, 2.2], aim: 0.5, shotSpeed: 245, shotRadius: 7, shotLife: 2.4, lead: 0.3, damage: 14 },
  // Megalodon: a shark as long as a house. It charges from far off, straight as an arrow.
  megalodon: { huge: true, radius: 34, hp: 45, energy: 45, respawn: 300, sight: 270, sightLit: 620, lose: 560, loseLit: 1000, leash: 1300, notice: 0.7,
    patrol: 80, chase: 205, strike: 330, aim: 0.8, lunge: 560, lungeTime: 0.95, turn: 0.35, recover: 1.7, damage: 42, touch: 16 },
  // The leviathan: a sea serpent twenty blocks long. Its lights run down its sides; when they turn red, move.
  leviathan: { huge: true, radius: 32, hp: 80, energy: 80, respawn: 420, sight: 300, sightLit: 700, lose: 640, loseLit: 1100, leash: 1700, notice: 0.9,
    patrol: 95, rise: 7, chase: 195, strike: 340, aim: 0.75, lunge: 480, lungeTime: 1.3, turn: 0.9, recover: 1.5, damage: 40, touch: 18, joints: 22, gap: 29 },
  // The elder kraken never leaves its hall. It strikes with one arm after another along a line that glows first,
  // and lets off a cloud of burning ink when you come too close.
  elderKraken: { huge: true, radius: 62, hp: 130, energy: 150, respawn: 600, sight: 330, sightLit: 760, lose: 620, loseLit: 1000, leash: 330, notice: 1,
    patrol: 18, chase: 46, gap: [0.9, 1.6], aim: 0.8, reach: 440, whip: 0.16, hold: 0.4, back: 0.5, damage: 38,
    close: 170, inkAim: 0.9, shock: 215, shockTime: 0.4, shockDamage: 30, touch: 20 },
  // Against a kraken (the squid form), a rival rather than prey (see seaHunt.js). The first few multiply the numbers above.
  rival: {
    sight: 1.7, lose: 1.6, leash: 1.4, chase: 1.45, recover: 0.6, reload: 0.6, gap: 0.6,
    aim: 0.8,          // not the elder kraken's: its arms need their warning
    foresee: 0.85,     // how much of your way a lunge or a shot allows for (0: aimed at where you are)
    ahead: 0.45,       // they make for where you'll be in this many seconds, to cut you off
    turn: 0.5,         // lunges bend after you by this much more (radians a second)
    again: 0.5,        // how often a huge one that missed wheels round and lunges again at once
    drawBack: 1,       // after one hits you, those still circling wait at least this long: your chance to get away
    sated: 1.9,        // ...and the one that bit you needs this long, so it can't hold you in a narrow passage
    call: 460,         // one that notices you rouses the others this close
    jelly: { chase: 125, shock: 105 }, // jellies are far too slow otherwise
    shots: 3, spread: 0.2, // the lantern squid spits a fan of this many, this far apart (radians)
    dodgeRange: 190, dodgeSpeed: 300, dodgeTime: 0.25, dodgeCooldown: 2.2, // the small ones swerve out of a lance's way
  },
  heal: 1,             // a huge one that has lost you heals this much per second...
  calm: 8,             // ...once it hasn't been hit for this long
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

// When you die, everything in your bag spills out where you fell (see deathDrops.js), like in Minecraft.
export const DEATH_DROP = {
  despawn: 300,      // seconds the spilled things wait for you (counting only while you're on that map)
  blinkTime: 15,     // they blink for the last this many seconds
  pickupDelay: 1,    // seconds after spilling before they can be picked up
  size: 22,          // drawn size of each spilled stack, in pixels
  magnetRange: 48,   // stacks this close slide to you
  scatter: 140,      // how hard they burst out
};

// Things you pick up come back after a while: seconds of play (progress.playTime, so not while the game is
// closed or paused) until each does, and then only where you can't see it appear.
export const REGROW = {
  gem: 900,
  pearl: 1200,
  drakeEgg: 1800,
  // What you gather (forage.js), by how rare it is (tier in inventory.js).
  common: 600, uncommon: 900, rare: 1800, legendary: 2700,
};

export const SAVE = {
  every: 10,         // seconds between automatic saves (see saveGame.js)
};

export const SPELL_SLOTS = 4; // quick slots on screen; the rest live in the spellbook

// The soul obelisk, its temple (the shrine in the code) and the six towers around it, in the soul palace (see buildings.js).
// Costs are in energy.
export const BUILD = {
  activateCost: 30,             // waking the town obelisk; it opens the soul palace, where a small temple appears
  // Shrine levels 2-12 (level 1 comes with the obelisk). The shrine opens tower slots and
  // limits how far towers can be upgraded.
  shrineCosts: [50, 80, 120, 170, 230, 300, 380, 470, 570, 800, 1100],
  slotAt: [1, 2, 5, 7, 9, 10],    // shrine level that opens the 1st, 2nd ... 6th tower slot
  towerCosts: [40, 70, 110, 160, 220, 400], // building a tower (level 1), then levels 2-6
  towerLevelAt: [1, 3, 5, 7, 9, 11], // shrine level that allows tower level 1, 2 ... 6
  towersPerSchool: 3,           // 6 slots, 3 schools: you can't max every school, so you choose
};

// The soul palace (see soul.js, levels/soul.js and shrine.js): how much bigger than life its
// buildings are drawn, and how close (in tiles, side to side) you must be to a meditation shrine
// or the lotus to use it.
export const SOUL = { templeScale: 1.7, towerScale: 1.5, obeliskScale: 1.2, near: 1.1 };

export const MEND = { heal: 40 };  // health restored by the Mend spell

// The High jump spell: a huge leap from solid ground, about 10 blocks up (a normal jump is 3.7)
// while the spell button is held; letting go early stops the rise, for lower hops.
// Enough to reach the lowest sky platform from the lake shore, then hop from platform to platform.
// No protection from falls: miss a platform and the fall hurts as usual.
export const HIGH_JUMP = { speed: 1000 };
// Feather leap (nature school level 4, see spells/featherLeap.js): the same leap, but landing never hurts.
export const FEATHER_LEAP = { speed: HIGH_JUMP.speed };
// Levitation (sky school level 5, see spells/levitation.js): a human floats, sword and spells at hand.
export const LEVITATION = {
  timePerLevel: 2,     // seconds it lasts for each level of the sky school (10 at level 5, 36 at level 18)
  speed: 165,          // slower than running (200) or a bird (210)...
  climb: 140,          // ...and than a bird going up (190)
  sink: 190,           // top speed going down
  accel: 900,          // you hover in place when you let go of the stick
  liftOff: 150,        // cast on the ground, it lifts you gently off your feet
  warnTime: 3,         // the glow flickers for this long before it ends
};

// Traders (see traders.js): what each one pays for the things in your bag, in energy per item.
// Each trader pays most for what they want most: the forest trader for drake eggs, the brass
// harbour's trader for pearls. `near` is how close (in tiles, side to side) you must be for
// them to speak to you.
export const TRADE = {
  near: 3.5,
  // The spirit guide comes to meet you the first time: how close (tiles), and how fast.
  meetAt: 1.5, meetSpeed: 260,
  // What each trader pays for one of a kind (anything not listed, they don't buy: plants and other
  // finds are only worth something once brewed into potions in the alchemist laboratory).
  // The forest trader pays more for herbal things, the harbour trader for things from the sea.
  prices: {
    forest: { drakeEgg: 20, pearl: 15,
      healingTonic: 12, mintSalve: 9, glowLamp: 18, cloudDraught: 24, grapeCordial: 20, coralBalm: 40, stormPerfume: 60, truffleBroth: 80,
      tideElixir: 45, emberDraught: 48, coralCharm: 70, amberElixir: 90, stormPhial: 95, giantsBrew: 150, sunPearl: 210,
      skyLens: 42, sunfireTonic: 74, starCompass: 150, celestialCrown: 480,
      lanternOil: 34, ghostPerfume: 62, nightBrooch: 95, scaleAegis: 110, heartOfTheSea: 330,
      silkBandage: 26, opalLantern: 52, moonsilverBell: 88, runeCharm: 125, mountainHeart: 290,
      goldenSap: 6, skyberry: 7,
      sapSyrup: 32, skyberryWine: 38, heartwoodFlute: 72, featherCloak: 64, thunderTotem: 110, worldSeed: 135, simurghElixir: 400 },
    steam: { pearl: 40, drakeEgg: 8,
      healingTonic: 9, mintSalve: 12, glowLamp: 24, cloudDraught: 20, grapeCordial: 28, coralBalm: 55, stormPerfume: 46, truffleBroth: 62,
      tideElixir: 70, emberDraught: 34, coralCharm: 100, amberElixir: 75, stormPhial: 80, giantsBrew: 115, sunPearl: 250,
      skyLens: 48, sunfireTonic: 56, starCompass: 190, celestialCrown: 480,
      lanternOil: 38, ghostPerfume: 70, nightBrooch: 135, scaleAegis: 125, heartOfTheSea: 370,
      silkBandage: 20, opalLantern: 66, moonsilverBell: 80, runeCharm: 110, mountainHeart: 310,
      sapSyrup: 30, skyberryWine: 44, heartwoodFlute: 58, featherCloak: 76, thunderTotem: 128, worldSeed: 120, simurghElixir: 420 },
    // The sky people take flowers and glass from up high, and remember what drake eggs taste like.
    sky: { drakeEgg: 24, pearl: 22, cloudbell: 5, cloudglass: 7, stormOrchid: 12, gullFeather: 4,
      healingTonic: 10, glowLamp: 22, cloudDraught: 30, stormPerfume: 66, skyLens: 62, sunfireTonic: 70, stormPhial: 110, emberDraught: 52,
      silkBandage: 24, moonsilverBell: 98, starCompass: 205, coralCharm: 85, sunPearl: 240, celestialCrown: 500,
      skyberryWine: 48, featherCloak: 90, thunderTotem: 122, worldSeed: 130, simurghElixir: 430 },
    // The sea people take what grows round their city, and whatever comes from dry land.
    sea: { pearl: 18, seaGrapes: 4, starCoral: 10, lanternKelp: 7, redcap: 3, cloudbell: 6,
      mintSalve: 13, glowLamp: 30, grapeCordial: 26, coralBalm: 60, tideElixir: 74, coralCharm: 105, truffleBroth: 88, amberElixir: 92,
      lanternOil: 46, ghostPerfume: 76, nightBrooch: 140, scaleAegis: 135, heartOfTheSea: 400, opalLantern: 80,
      sunfireTonic: 78, starCompass: 175, celestialCrown: 490, heartwoodFlute: 84, featherCloak: 70 },
    // The dwarves buy ore and stones just as they are, and pay best for what's made of them (and for strong drink).
    dwarf: { caveSilk: 6, caveAmber: 14, fireOpal: 16, moonsilver: 20, runeStone: 30,
      glowLamp: 26, truffleBroth: 85, emberDraught: 58, amberElixir: 95, giantsBrew: 175,
      sunfireTonic: 66, starCompass: 165, celestialCrown: 520,
      silkBandage: 24, opalLantern: 74, moonsilverBell: 100, runeCharm: 150, mountainHeart: 360,
      heartwood: 16, sapSyrup: 36, skyberryWine: 56, heartwoodFlute: 80, thunderTotem: 130 },
    // The deep folk take the finds of the dark just as they are, and pay best for what's made of them.
    // Fire and stone from the mountains are wonders to them.
    deep: { pearl: 30, lanternKelp: 8, ghostLily: 18, blackPearl: 32, leviathanScale: 36, fireOpal: 26,
      grapeCordial: 24, coralBalm: 48, tideElixir: 64, coralCharm: 95, opalLantern: 90,
      sunfireTonic: 84, starCompass: 170, celestialCrown: 540,
      lanternOil: 42, ghostPerfume: 82, nightBrooch: 165, scaleAegis: 160, heartOfTheSea: 450, mountainHeart: 380,
      featherCloak: 84, thunderTotem: 120, worldSeed: 150, simurghElixir: 460 },
    // The dragons' hoard keeper buys finds of the high skies as they are, and anything that glitters. No drake eggs, mind.
    hoard: { cloudglass: 9, sunfireLily: 22, stormOrchid: 14, starShard: 60, pearl: 26, fireOpal: 22, moonsilver: 24, blackPearl: 34,
      stormPerfume: 62, skyLens: 56, sunfireTonic: 90, coralCharm: 90, opalLantern: 70, moonsilverBell: 105, runeCharm: 120, nightBrooch: 145,
      scaleAegis: 130, sunPearl: 270, starCompass: 200, mountainHeart: 370, heartOfTheSea: 390, celestialCrown: 600,
      thunderPlume: 28, featherCloak: 80, thunderTotem: 150, simurghElixir: 520 },
    // The bough folk buy what grows and falls in the great tree, and pay best for what's made of it.
    bough: { goldenSap: 9, skyberry: 10, eaglePlume: 20, heartwood: 20, thunderPlume: 34, cloudbell: 7, caveAmber: 18,
      healingTonic: 14, glowLamp: 28, cloudDraught: 28, silkBandage: 30, stormPerfume: 58, amberElixir: 100, skyLens: 60, moonsilverBell: 96,
      sapSyrup: 42, skyberryWine: 54, heartwoodFlute: 96, featherCloak: 98, thunderTotem: 165, worldSeed: 190, simurghElixir: 480 },
    // The simurgh takes what a tree needs, and what was hers.
    simurgh: { heartwoodFlute: 105, sunPearl: 290, starCompass: 230, worldSeed: 280, simurghElixir: 680 },
    // The usurper king wants only what fell from the celestial realm, and pays like a king.
    king: { starShard: 100, starCompass: 260, celestialCrown: 900 },
  },
};

// The constructor from the brass harbour builds the town's infrastructure (see infra.js).
// costs: energy to build it (level 1), then to upgrade it to level 2, 3 ...
// The economy (market.js): trade goods, and how prices move. Times are in seconds played.
export const MARKET = {
  farthest: 900,      // cities this many tiles apart (up and down counts double) are as far apart as it gets
  // What a city pays for a good from elsewhere, in times its price at home: [next door, at the far end of the world].
  pays: { wanted: [1.5, 3], fair: [0.8, 1.7], junk: [0.12, 0.12] },
  wanted: 0.27, junk: 0.33, // how many of the goods from elsewhere a city wants, and finds to be junk
  moodTime: 2700,     // a city changes its mind about a good about this often
  atHome: 0.5,        // selling something back in the city it comes from
  drift: 0.15,        // prices wander this far up and down...
  driftTime: 1100,    // ...about this often
  drop: 0.07,         // each one you sell brings the price down this much (trade goods)...
  dropFinds: 0.02,    // ...and this much for potions and finds
  floor: 0.25,        // but never below this part of it
  rise: 0.05,         // each one you buy makes the next this much dearer...
  ceiling: 3,         // ...up to this many times the price
  // Each good comes in shipments: a merchant has only a few, and no more until the next one arrives.
  restock: 1200,      // about this long between two shipments of a good
  stock: { most: 6.5, least: 2.5, perPrice: 1 / 90 }, // an ordinary shipment: `most`, less this much for each energy it costs, at least `least`...
  stockVaries: 0.4,   // ...give or take this part of it
  recover: 480,       // half of what you did to a price is gone after this long
};
// How much you can carry. The weight of trade goods and what the magic bags add are in goods.js.
export const CARRY = {
  base: 30,           // kg, without any magic bag
  find: 0.02, crafted: 0.2, // what one thing you gathered, or made in the laboratory, weighs
};
export const INFRA = {
  near: 3,          // how close (in tiles, side to side) you must stand to use a building
  lab: { costs: [60, 240] }, // the alchemist laboratory: level 2 unlocks the pearl and drake egg recipes (alchemy.js)
  chest: { costs: [40], near: 1.6 }, // the storage chest: one level, and small, so you stand closer to use it
};

// The schools' great spells, two for each school, cast as a human (see greatSpells.js). They hit far
// harder than the first ones, so each takes a while to recharge (`cooldown`).
// power: how many ordinary hits one blow counts as.
// The shrine's, of fire:
export const COMET = { speed: 440, range: 640, radius: 16, power: 5, blast: 84, cooldown: 2.5 }; // blast: how far its explosion reaches
export const METEOR = {
  count: 10, every: 0.16,  // this many fall, one after another this often...
  from: 50, to: 340,       // ...on the ground this far ahead of you
  height: 400,             // they appear this far above you, or right under a cave's roof
  speed: 620, radius: 13, power: 4, blast: 62, cooldown: 12,
};
// Nature's:
export const BRAMBLE = {
  clumps: 6, spacing: 32, from: 44, // clumps of thorns, spread along the ground from this far ahead of you
  height: 92, grow: 0.25, every: 0.06, // each shoots up this high in `grow` seconds, one after another
  life: 6, power: 2, hitEvery: 0.6, cooldown: 9,
};
export const SWARM = {
  count: 12, every: 0.05,  // thorns, let loose one after another
  speed: 430, range: 1500, radius: 7, power: 3,
  turn: 8,                 // how fast they turn after an enemy (radians per second)
  wait: 0.22,              // they fan out this long before they start to seek
  sight: 460,              // ...the enemies this close
  cooldown: 7,
};
// Water's:
export const TIDAL = { speed: 360, range: 700, height: 92, step: 64, power: 4, cooldown: 5 }; // step: the highest ledge it surges over
export const FREEZE = {
  range: 300, spread: 0.5, // the cold reaches this far, taking this long
  time: 5,                 // enemies stay frozen this long
  power: 1,                // the cold itself hardly hurts...
  brittle: 3,              // ...but any hit on a frozen enemy counts this many times
  cooldown: 16,
};
// The skies':
export const THUNDER = { targets: 5, range: 430, radius: 24, life: 0.35, power: 4, cooldown: 4 };
export const TORNADO = {
  speed: 95, life: 5, height: 170, radius: 34, step: 96,
  power: 2, hitEvery: 0.45,
  pullRange: 200, pull: 260, // it sweeps up enemies this close, this fast
  cooldown: 12,
};
export const FIRE_RAIN = {
  count: 60, every: 0.07,  // this many drops fall, one after another this often...
  reach: 400,              // ...this far to either side of where you cast it
  height: 400,             // they appear this far above you, or right under a cave's roof
  speed: 560, radius: 8, power: 5, blast: 50, cooldown: 20,
};
