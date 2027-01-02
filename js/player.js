// The player: one body that can take different forms (see forms/).
// This file holds what every form shares: state, form switching, hits, breath and stamina.
import { inWind } from './wind.js';
import { PLAYER_START, waterAt, looseAt } from './level.js';
import { PLAYER, SWIM, BIRD, WATER_BREATHING, NIGHT_VISION, PARADISE, VANISH, INVISIBILITY } from './config.js';
import { moveAndCollide, pushOut, roomFor } from './physics.js';
import { FORMS } from './forms/index.js';
import { swordBox as humanSwordBox } from './forms/human.js';
import { swingingBlade } from './blades.js';
import { BLADE_TYPES, FORM_TYPES, TYPES, onForm } from './types.js';
import { label } from './effects.js';

// What strikes like a sword right now: the sword, or a form's own attack (the phoenix's charge).
export function swordBox(p) {
  const f = FORMS[p.form];
  return f.attackBox ? f.attackBox(p) : humanSwordBox(p);
}

// How many ordinary hits it counts as.
export const swordPower = (p) => (swingingBlade(p)?.power ?? formOf(p).attackPower ?? 1) * (p.ambush && p.form === 'human' ? INVISIBILITY.ambush : 1);

// ...and its attack type.
export const swordType = (p) => (swingingBlade(p) ? BLADE_TYPES[p.blade] : FORM_TYPES[p.form]?.attack ?? 'physical');

export function createPlayer() {
  const f = FORMS.human;
  return {
    x: PLAYER_START.x, y: PLAYER_START.y, // x = centre, y = feet (bottom)
    vx: 0, vy: 0, w: f.w, h: f.h,
    form: 'human', tiny: false, seesDark: false, digs: false, digging: false,
    facing: 1, onGround: false, canCutJump: false,
    swordT: 0, swordCd: 0,
    blade: null,     // the magic sword swinging instead of your own ('sky' or 'storm', see blades.js)
    hurtT: 0,
    inWater: false, headUnder: false,
    oxygen: SWIM.maxOxygen,
    waterBreath: 0,  // seconds of the Water breathing spell left
    light: false,    // the Light spell burns (sight.js)
    nightVision: 0,  // seconds of the Night vision spell left
    levitate: 0,     // seconds of the Levitation spell left...
    levitateMax: 0,  // ...of this many
    levitated: false, // true from casting it until you next touch the ground or water
    dash: 0, tailwind: 0, veil: 0, // seconds left of the paradise bird's spells (forms/paradise.js)
    vanish: 0,       // seconds of Invisibility (or the lanternfish's Vanish) left: nothing notices you (main.js)...
    vanishMax: 0,    // ...of this many
    ambush: false,   // the swing under way (or the last one) began while invisible: it hits harder
    stamina: BIRD.maxStamina,
    webT: 0, web: null, // seconds left caught in a weaver's net, and its numbers (skyHunters.js)
    hp: PLAYER.maxHp,
    softFall: false, // in the air after a Feather leap: landing won't hurt
    hitFlash: 0,     // > 0 shortly after losing health (red tint)
    fallTop: PLAYER_START.y, // highest point of the current fall
  };
}

// Nothing can hurt you right now: God mode, or the paradise bird's Sun veil.
export const isImmune = (p) => !!formOf(p).immortal || p.veil > 0;

// Lose health (never below 0). main.js respawns the player when it reaches 0. type: the attack's (types.js); null for a fall.
export function damagePlayer(p, amount, type = null) {
  if (amount <= 0 || p.hp <= 0 || isImmune(p)) return;
  const k = type ? onForm(p.form, type) : 1;
  amount *= (formOf(p).damageTaken ?? 1) * k; // tough forms (the sky dragon) take less from every hit
  if (k !== 1) label(p, p.x, p.y - p.h - 14, k > 1 ? `Weak to ${TYPES[type].name.toLowerCase()}!` : 'Resisted', k > 1 ? '255, 120, 110' : '200, 210, 225');
  p.hp = Math.max(0, p.hp - amount);
  p.hitFlash = 0.25;
}

export const formOf = (p) => FORMS[p.form];

// Whether you get about by flying right now: in a form with wings (or a dragon's), or levitating.
const WINGED = new Set(['bird', 'raven', 'phoenix', 'paradise', 'dragon', 'elder', 'god']);
export const onWings = (p) => WINGED.has(p.form) || p.levitate > 0;

// A weaver's net sticks to your wings. K: the weaver's numbers (SKY_FOES in config.js).
export function catchInWeb(p, K) {
  p.webT = Math.max(p.webT, K.webTime * (K.web[p.form] ?? 1));
  p.web = K;
}
// Caught, they can't lift you. A charge or a dash tears free.
function strainInWeb(p, dt) {
  p.webT = !onWings(p) || p.charging || p.dash > 0 ? 0 : Math.max(0, p.webT - dt);
  if (p.webT <= 0) return;
  p.vx = Math.max(-70, Math.min(70, p.vx));
  p.vy = Math.max(p.web.sink, p.vy);
  if (formOf(p).flies && !p.onGround) p.stamina = Math.max(0, p.stamina - dt * p.web.tire);
}

// Switch form, keeping the body centred where it was.
export function setForm(p, id) {
  if (p.form === id) return;
  const cy = p.y - p.h / 2;
  const f = FORMS[id];
  p.form = id;
  p.w = f.w; p.h = f.h;
  p.tiny = !!f.tiny;
  p.seesDark = !!f.seesDark;
  p.digs = !!f.digs; // a mole sorts this out again every frame (forms/digger.js)
  p.digging = false;
  if (p.seesDark) p.light = false; // it would only dazzle those eyes, and draw what hunts down there
  // Standing on the ground, the feet stay there; otherwise the body changes size around its middle.
  p.y = p.onGround ? p.y : cy + p.h / 2;
  p.swordT = 0;
  p.blade = null;
  p.charging = false;
  p.webT = 0;
  p.levitate = 0; // only a human levitates
  p.nightVision = 0; // or keeps the Night vision spell
  p.dash = p.tailwind = p.veil = 0; // and only the paradise bird keeps its spells
  p.vanish = 0; // you're seen as you change
  p.softFall = false; // the Feather leap was the human's
  p.canCutJump = false;
  pushOut(p); // e.g. turning human under a low platform: nudge out of the block
}

// Is there room here to take this form? (e.g. no turning human inside a tiny tunnel)
export function roomForForm(p, id) {
  const f = FORMS[id];
  const y = p.onGround ? p.y : p.y - p.h / 2 + f.h / 2;
  return roomFor(p.x, y, f.w, f.h, !!f.tiny, !!f.digs && looseAt(p.x, p.y - p.h / 2));
}

// Where to stand to take a form wider than you: here, or a little to one side (you may be right up
// against a wall). Returns the x, or null if there's no room.
export function roomBeside(p, id) {
  const side = Math.max(0, (FORMS[id].w - p.w) / 2);
  for (const x of [p.x, p.x - side, p.x + side]) if (roomForForm({ ...p, x }, id)) return x;
  return null;
}

export function bodyInWater(p) {
  return !!waterAt(p.x, p.y - p.h / 2);
}

export function updatePlayer(p, dt) {
  p.swordCd -= dt; p.swordT -= dt; p.hurtT -= dt;
  p.hitFlash -= dt;
  const f = formOf(p);
  const next = f.update(p, dt);
  if (next) { setForm(p, next); p.fallTop = p.y; return; }
  if (p.webT > 0) strainInWeb(p, dt);
  const wasOnGround = p.onGround;
  // Wind carries the body along, on top of its own speed.
  p.windproof = Math.max(0, (p.windproof ?? 0) - dt);
  const own = p.vy, blown = inWind(p, p.windproof > 0 || f.windproof);
  if (blown !== null) p.vy = blown;
  moveAndCollide(p, dt);
  if (blown !== null && p.vy) p.vy = own; // unless it met something solid
  f.afterMove?.(p);

  // Falling: only a human falls hard, and a frog from very high up (its `safeFall`). Water, the other forms and
  // the Feather leap break the fall.
  const safeFall = p.form === 'human' ? PLAYER.safeFall : f.safeFall ?? Infinity;
  if (safeFall === Infinity || p.inWater || p.levitate > 0 || p.softFall) p.fallTop = p.y;
  else if (!p.onGround) p.fallTop = Math.min(p.fallTop, p.y);
  else {
    if (!wasOnGround) {
      const drop = p.y - p.fallTop - safeFall;
      if (drop > 0) damagePlayer(p, Math.ceil((drop / 32) * PLAYER.fallDamage));
    }
    p.fallTop = p.y;
  }

  if (p.onGround || p.inWater) p.softFall = false;

  // Levitation runs out on its own, and water breaks it. Once it's over, the ground (or water) readies the next.
  p.levitate = p.inWater ? 0 : Math.max(0, p.levitate - dt);
  if (p.levitate <= 0 && (p.onGround || p.inWater)) p.levitated = false;

  // Breath: drains while the head is under water, refills in air. The Water breathing spell keeps it full.
  p.waterBreath = Math.max(0, p.waterBreath - dt);
  p.nightVision = Math.max(0, p.nightVision - dt);
  p.vanish = Math.max(0, p.vanish - dt);
  if (f.breathesWater || p.waterBreath > 0) p.oxygen = SWIM.maxOxygen;
  else if (p.headUnder) {
    p.oxygen = Math.max(0, p.oxygen - dt);
    if (p.oxygen <= 0) { p.hp = Math.max(0, p.hp - PLAYER.drownDamage * dt); p.hitFlash = 0.1; } // drowning
  }
  else p.oxygen = Math.min(SWIM.maxOxygen, p.oxygen + dt * SWIM.oxygenRefill);

  // Wing stamina: refills while standing on something (the bird drains it in flight).
  if (p.onGround) p.stamina = Math.min(BIRD.maxStamina, p.stamina + dt * BIRD.restRefill);
}

// type: what kind of attack it is (types.js): your form may be weak to it, or strong against it.
export function hurtPlayer(p, fromX, amount = PLAYER.hitDamage, type = 'physical') {
  if (p.hurtT > 0 || isImmune(p)) return;
  damagePlayer(p, amount, type);
  p.hurtT = PLAYER.hurtTime;
  if (formOf(p).steady) return; // too big to be knocked about (the elder dragon)
  p.vx = (p.x < fromX ? -1 : 1) * PLAYER.knockbackX;
  p.vy = -(formOf(p).hurtKnockY ?? PLAYER.knockbackY);
  p.onGround = false;
}

// How much of you there is to see: a faint outline while vanished, flickering back near the end.
const visible = (p) => (!(p.vanish > 0) ? 1 : p.vanish < VANISH.warn && Math.sin(p.vanish * 14) > 0.3 ? 0.65 : 0.22);

export function drawPlayer(ctx, p, time) {
  if (p.hurtT > 0 && Math.floor(p.hurtT * 20) % 2) return; // blink while invulnerable
  ctx.save();
  ctx.globalAlpha *= visible(p);
  formOf(p).draw(ctx, p, time);
  ctx.restore();
  if (p.hitFlash > 0) { // red flash when losing health
    ctx.fillStyle = `rgba(255, 60, 60, ${Math.min(0.6, p.hitFlash * 3)})`;
    ctx.fillRect(p.x - p.w / 2 - 2, p.y - p.h - 2, p.w + 4, p.h + 4);
  }
}

// The glowing parts of a form that has them, drawn over the water.
export function drawPlayerLights(ctx, p, time) {
  if (p.light) drawGlobe(ctx, p, time);
  if (p.hurtT > 0 && Math.floor(p.hurtT * 20) % 2) return;
  ctx.save();
  ctx.globalAlpha *= visible(p);
  formOf(p).drawLights?.(ctx, p, time);
  ctx.restore();
  if (p.nightVision > 0) { // cat's eyes
    ctx.fillStyle = 'rgba(150, 255, 160, 0.95)';
    ctx.fillRect(p.facing > 0 ? p.x + p.w / 2 - 9 : p.x - p.w / 2 + 6, p.y - p.h + 4, 3, 3);
  }
}

// The Light spell: a globe of light bobbing over your shoulder.
function drawGlobe(ctx, p, time) {
  const x = p.x - p.facing * (p.w / 2 + 6), y = p.y - p.h - 6 + Math.sin(time * 2) * 3, r = 44 + Math.sin(time * 5) * 2;
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, 'rgba(255, 240, 190, 0.75)'); g.addColorStop(0.3, 'rgba(255, 226, 140, 0.28)'); g.addColorStop(1, 'rgba(255, 226, 140, 0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.fillStyle = '#fffbe8';
  ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
}

// Health bar in the top-left corner (a page element, so it respects the phone's notch).
let shownHp = -1;
export function syncHealthBar(p) {
  const hp = Math.ceil(p.hp);
  if (hp === shownHp) return;
  const el = document.getElementById('hpBar');
  if (hp < shownHp) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); } // replay the shake
  shownHp = hp;
  el.style.setProperty('--hp', hp / PLAYER.maxHp);
  el.classList.toggle('low', hp <= PLAYER.maxHp * 0.3);
  el.setAttribute('aria-label', `Health ${hp} of ${PLAYER.maxHp}`);
}

// Small bars above the player's head: breath (in water, or the Water breathing spell's time left), Night vision's, Invisibility's (or Vanish's) and Levitation's time left, wing stamina (as a bird), and the time left of the paradise bird's spells.
export function drawMeters(ctx, p) {
  const bars = [];
  if (p.form === 'human' && p.waterBreath > 0) { // the spell's time left, instead of breath
    bars.push({ f: p.waterBreath / WATER_BREATHING.time, color: '#7dffcf', icon: drawBubble });
  } else if (!formOf(p).breathesWater && (p.inWater || p.oxygen < SWIM.maxOxygen)) {
    bars.push({ f: p.oxygen / SWIM.maxOxygen, color: '#7fd8ff', icon: drawBubble });
  }
  if (p.nightVision > 0) bars.push({ f: p.nightVision / NIGHT_VISION.time, color: '#8ef29a', icon: drawEye });
  if (p.vanish > 0) bars.push({ f: p.vanish / p.vanishMax, color: '#c4b8ff', icon: drawEye });
  if (p.levitate > 0) bars.push({ f: p.levitate / p.levitateMax, color: '#cdb9ff', icon: drawLift });
  if (formOf(p).flies || p.stamina < BIRD.maxStamina) {
    bars.push({ f: p.stamina / BIRD.maxStamina, color: '#ffd76a', icon: drawFeather });
  }
  if (p.tailwind > 0) bars.push({ f: p.tailwind / PARADISE.tailwindTime, color: '#8ff0d8', icon: drawLift });
  if (p.veil > 0) bars.push({ f: p.veil / PARADISE.veilTime, color: '#fff3b0', icon: drawSun });
  const w = 40, h = 6, x = p.x - w / 2;
  bars.forEach((b, i) => {
    const y = p.y - p.h - 16 - i * 12;
    ctx.fillStyle = 'rgba(10, 20, 40, 0.7)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = b.f > 0.3 ? b.color : (Math.floor(performance.now() / 150) % 2 ? '#ff5a5a' : '#ffb0b0');
    ctx.fillRect(x, y, w * b.f, h);
    b.icon(ctx, x - 9, y + h / 2);
  });
}

function drawBubble(ctx, x, y) {
  ctx.strokeStyle = '#cdeeff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.stroke();
}

function drawEye(ctx, x, y) {
  ctx.fillStyle = '#d8ffdc';
  ctx.beginPath(); ctx.ellipse(x, y, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c5a2c';
  ctx.beginPath(); ctx.ellipse(x, y, 1.3, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function drawLift(ctx, x, y) { // an arrow pointing up
  ctx.fillStyle = '#e6dcff';
  ctx.beginPath();
  ctx.moveTo(x, y - 5); ctx.lineTo(x + 4, y); ctx.lineTo(x + 1.5, y); ctx.lineTo(x + 1.5, y + 5);
  ctx.lineTo(x - 1.5, y + 5); ctx.lineTo(x - 1.5, y); ctx.lineTo(x - 4, y);
  ctx.fill();
}

function drawSun(ctx, x, y) {
  ctx.fillStyle = '#ffe28a';
  ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe28a';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.stroke();
}

function drawFeather(ctx, x, y) {
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(x, y, 2.5, 5, 0.6, 0, Math.PI * 2);
  ctx.fill();
}
