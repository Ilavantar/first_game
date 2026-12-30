// The giant wolves of the wolfwood (levels/meadow/wolfwood.js), west of the great tree, who guard the way down to the wolf
// road. They're beasts (beasts.js keeps them and takes your blows), of kinds like those in deepBeasts.js:
//   giantWolf    the pack: some roam the forest, two lie in the den's hall
//   packLeader   bigger, black, lies in the narrow throat of the den, the only way to the shaft, and doesn't leave it
// Once you've been let in (progress.friends.wolves, see wolfFolk.js) they're at peace with you: they do you no harm, and you can't
// harm them (atPeace in tamed.js; main.js and foes.js pass them over). Until then, whoever sets foot in their land
// (inWolfLands) is hunted by all of them at once, seen or not, unless they can't be noticed at all (Invisibility):
//   walk (or lie) -> howl -> chase -> crouch -> leap, as high as ten blocks -> recover -> chase ...
//                                  -> snarl -> bite, up close                -> recover
//   out of their land, or gone  -> return -> walk (or lie), their wounds healed
// Hit one from outside the border and the pack comes out after you for a while. In the den they also throw back whatever
// they touch, even what can't be hurt: nobody slips past (giantWolfCatch). The numbers are GIANT_WOLF in config.js.
import { TILE } from './level.js';
import { GIANT_WOLF, PACK_LEADER } from './config.js';
import { GRAVITY, sign, pick, inSight, move, patrol, goHome } from './beastMoves.js';
import { boxOf, roomFor } from './physics.js';
import { FORMS } from './forms/index.js';
import { hurtPlayer, isImmune } from './player.js';
import { atPeace } from './tamed.js';
import { inWolfLands } from './wolfLands.js';
import { drawGiantWolf, eyeOf } from './wolfArt.js';
import { burst } from './effects.js';

const OUT = 1; // the way out of the den is east: that's where they throw you
const COATS = ['grey', 'brown', 'ash'];
let anger = 0, angryAt = 0; // seconds (of the game's clock) they still come after whoever hit one of them from outside

const now = () => performance.now() / 1000;
const angry = () => now() - angryAt < anger;
const inDen = (b) => b.range === 0;
const go = (b, state, time = 0) => { b.state = state; b.stateT = time; };

function update(b, dt, t) {
  const K = b.K, dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0, d = Math.abs(dx);
  b.restT -= dt;
  b.unaware = !t; // nobody it could notice: you can brush past
  const hunted = t && !atPeace(b) && (inWolfLands(t) || angry()) &&
    (inDen(b) ? Math.abs(t.x - b.home) < K.wakeRange && Math.abs(dy) < 8 * TILE : Math.abs(t.x - b.home) < K.leash);
  const chase = () => go(b, 'chase');
  switch (b.state) {
    case 'howl':
      move(b, dt, 0);
      b.facing = sign(dx, b.facing);
      if (b.stateT <= 0) hunted ? chase() : go(b, 'return');
      break;
    case 'chase': {
      if (!hunted) { go(b, 'return'); break; }
      const past = inDen(b) && dx * OUT < -50; // they've slipped by, further into the den: run them down
      const goal = past ? dx : dx + b.slot * Math.min(1, d / 160); // each comes at you a little differently
      if (Math.abs(goal) > 12) b.facing = sign(goal, b.facing);
      const held = Math.abs(b.x + b.facing * 20 - b.home) > K.stay; // those in the den stay in it
      if (move(b, dt, held || Math.abs(goal) < 26 ? 0 : past ? K.catchSpeed : K.runSpeed, 3) && b.onGround && !inDen(b)) b.vy = -K.jumpSpeed;
      if (held && Math.abs(dx) > 12) b.facing = sign(dx, b.facing);
      if (!b.onGround || b.restT > 0) break;
      if (d < K.biteRange && dy > -b.h * 1.5 && dy < TILE) { b.facing = sign(dx, b.facing); go(b, 'snarl', K.snarl); }
      else if (inDen(b) ? d < K.biteRange && dy > -6 * TILE : false) { b.facing = sign(dx, b.facing); go(b, 'snarl', K.snarl); }
      else if (!inDen(b) && d < K.leapRange && dy > -K.leapHeight && inSight(b, t)) { b.facing = sign(dx, b.facing); go(b, 'crouch', K.crouch); }
      break;
    }
    case 'crouch': // your cue: it flattens, then springs
      move(b, dt, 0);
      if (t) b.facing = sign(dx, b.facing);
      if (b.stateT <= 0) t ? leap(b, t) : go(b, 'return');
      break;
    case 'leap': // in the air: no steering
      move(b, dt, 0);
      if (b.onGround && b.stateT <= 0) rest(b);
      break;
    case 'snarl': // up close, a shorter warning
      move(b, dt, 0);
      b.up = t ? dy < -b.h : false;
      if (b.stateT <= 0) { go(b, 'bite', K.biteTime); b.vx = b.facing * (inDen(b) ? 0 : K.biteRush); }
      break;
    case 'bite':
      b.knockT = 0.05; // the rush carries it
      move(b, dt, 0);
      if (b.stateT <= 0) rest(b);
      break;
    case 'recover':
      move(b, dt, 0);
      if (b.stateT <= 0) hunted ? chase() : go(b, 'return');
      break;
    case 'return':
      if (hunted) { chase(); break; }
      if (goHome(b, dt, K.runSpeed * 0.6)) { b.hp = K.hp; b.facing = inDen(b) ? OUT : b.facing; go(b, 'walk'); }
      break;
    default: // 'walk': roaming its patch, or lying in the den
      if (hunted) { go(b, 'howl', K.howl * (0.7 + Math.random() * 0.5)); b.facing = sign(dx, b.facing); break; }
      b.sitting = !inDen(b) && t && atPeace(b) && d < K.greetRange && Math.abs(dy) < 3 * TILE;
      if (inDen(b)) move(b, dt, 0);
      else if (b.sitting) { b.facing = sign(dx, b.facing); move(b, dt, 0); } // a friend: it sits down to watch you go by
      else patrol(b, dt);
  }
}

function rest(b) { go(b, 'recover', pick(b.K.recover)); b.restT = b.stateT + pick(b.K.rest); }

// Leap at where you'll be in a moment, however high you fly (within reach).
function leap(b, t) {
  const K = b.K, tx = t.x + (t.vx ?? 0) * K.lead, rise = t.y - t.h / 2 + (t.vy ?? 0) * 0.1 - (b.y - b.h * 0.8);
  const dist = tx - b.x, T = Math.max(0.3, Math.min(0.7, Math.max(Math.abs(dist) / K.leapSpeed, Math.sqrt(Math.max(0, -rise) * 2 / GRAVITY) * 0.8)));
  b.vx = Math.max(-K.leapMax, Math.min(K.leapMax, dist / T));
  b.vy = Math.max(-K.leapUp, Math.min(-260, rise / T - 0.5 * GRAVITY * T));
  b.facing = sign(b.vx, b.facing);
  b.onGround = false;
  go(b, 'leap', 0.12);
}

const kind = (K) => ({
  K,
  reset(b) {
    b.state = 'walk'; b.restT = 0; b.sitting = b.up = false;
    b.slot = ((Math.round(b.home / TILE) * 7) % 5 - 2) * 44;
    b.look = K.leader ? 'leader' : COATS[Math.round(b.home / TILE) % COATS.length];
    if (b.range === 0) b.facing = OUT;
  },
  update,
  damage: (b) => (atPeace(b) || b.unaware || (b.state === 'walk' && inDen(b)) ? 0 : b.state === 'leap' ? K.leapDamage : b.state === 'bite' ? K.biteDamage : K.damage), // asleep in the den, or not aware of you, it does no harm
  hitPlayer(b) { if (b.state === 'leap') { b.vx *= 0.2; } if (b.state === 'leap' || b.state === 'bite') rest(b); },
  hurt(b, fromX) { // too big to flinch, and the whole pack hears of it
    anger = K.anger; angryAt = now();
    b.facing = sign(fromX - b.x, b.facing);
  },
  reach: (b) => (b.state !== 'bite' ? null : { x: b.facing > 0 ? b.x : b.x - K.reach, y: b.y - (b.up ? K.reachUp : K.reachHeight), w: K.reach, h: b.up ? K.reachUp : K.reachHeight }),
  draw, lights,
});
export const GIANT_WOLVES = { giantWolf: kind(GIANT_WOLF), packLeader: kind(PACK_LEADER) };

// In the den nobody gets past one that's awake: whatever touches it, or tries to slip over it, is thrown back toward the way out,
// hurt or not. Only God mode passes. (Its bite and its touch are dealt with like any beast's, in main.js.)
export function giantWolfCatch(b, p, dt) {
  if (!inDen(b) || b.state === 'walk' || b.state === 'return' || atPeace(b) || p.vanish > 0 || FORMS[p.form].immortal) return;
  const body = boxOf(p), tall = b.h + b.K.over;
  if (body.x >= b.x + b.w / 2 || body.x + body.w <= b.x - b.w / 2 || body.y >= b.y || body.y + body.h <= b.y - tall) return;
  if (p.hurtT <= 0) {
    if (!isImmune(p)) burst(p.x, p.y - p.h / 2, '#ff7a5a', 12);
    hurtPlayer(p, p.x - OUT, b.K.biteDamage);
  }
  p.dash = 0;
  p.vx = OUT * b.K.throwSpeed;
  const x = p.x + OUT * b.K.throwSpeed * dt;
  if (roomFor(x, p.y - 0.5, p.w, p.h - 1, !!p.tiny, !!p.digs)) p.x = x;
}

// ---- Drawing ----

function asArt(b) {
  const running = Math.abs(b.vx) > 130, moving = Math.abs(b.vx) > 12;
  const pose = b.state === 'howl' ? 'howl' : b.state === 'crouch' ? 'crouch' : b.state === 'leap' || !b.onGround && b.state !== 'walk' ? 'leap'
    : b.state === 'snarl' ? (b.up ? 'snap' : 'crouch') : b.state === 'bite' ? (b.up ? 'snap' : 'bite')
    : b.state === 'walk' && inDen(b) ? 'lie' : b.sitting ? 'sit' : running ? 'run' : moving ? 'walk' : 'stand';
  return { x: b.x, y: b.y, dir: b.facing, look: b.look, scale: b.K.scale, flash: b.flashT > 0, pose, step: b.step * (running ? 0.36 : 0.8) };
}

function draw(ctx, b, time) {
  drawGiantWolf(ctx, asArt(b), time);
  if (b.state === 'howl') drawHowl(ctx, b.x + b.facing * 44 * b.K.scale, b.y - 100 * b.K.scale, time);
}

// Rings of sound from a howling wolf.
export function drawHowl(ctx, x, y, time) {
  for (const o of [0, 0.5]) {
    const k = (time * 1.6 + o) % 1;
    ctx.strokeStyle = `rgba(225, 230, 255, ${0.55 * (1 - k)})`; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 10 + k * 46, -Math.PI * 0.95, -Math.PI * 0.05); ctx.stroke();
  }
}

// Eyes burning as it hunts, brightest just before it strikes.
function lights(ctx, b, time) {
  if (b.state === 'walk' || b.state === 'return') return;
  const e = eyeOf(asArt(b)), warn = b.state === 'crouch' || b.state === 'snarl', r = (warn ? 17 : 11) * b.K.scale;
  const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
  g.addColorStop(0, `rgba(255, ${warn ? 80 : 150}, 50, ${warn ? 0.75 + 0.2 * Math.sin(time * 40) : 0.5})`); g.addColorStop(1, 'rgba(255, 90, 40, 0)');
  ctx.fillStyle = g; ctx.fillRect(e.x - r, e.y - r, r * 2, r * 2);
}
