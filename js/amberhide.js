// The amberhide: the huge old cave bear that guards the wide tunnel into the burrows (levels/meadow/amberDen.js), its
// fur grown through with cave amber. It's a beast (beasts.js keeps it and takes your blows), of a kind like those in
// deepBeasts.js. It sleeps in its hall until you come close or hit it:
//   sleep -> roar -> stalk -> rear (up on its hind legs) -> swipe -> recover -> stalk ...
//                          -> lift (both paws up) -> slam, a shockwave each way -> recover
//                          -> paw (at the ground) -> charge -> stunned, once it has run past you: your moment
//   someone in the air close to it -> swat, at once: it rears up to the roof
//   someone gets past it -> wheel -> charge, faster than anything flies, and it throws them back out
//   lost you -> return -> sleep, healed; on its way back it shrugs off whatever hits it.
// Below half its health it's enraged: faster, with shorter warnings.
// Beaten, it's gone for good (`progress.beaten`). The numbers are AMBERHIDE in config.js.
import { TILE, isSolid } from './level.js';
import { AMBERHIDE as K } from './config.js';
import { sign, pick, inSight, move } from './beastMoves.js';
import { shocks } from './deepBeasts.js';
import { progress } from './progress.js';
import { burst } from './effects.js';
import { boxOf, roomFor } from './physics.js';
import { FORMS } from './forms/index.js';
import { hurtPlayer, isImmune } from './player.js';

const TAU = Math.PI * 2;
const OUT = 1; // the way in is east of it: that's where it throws you
const enraged = (b) => b.hp <= K.hp / 2;

function update(b, dt, t) {
  const dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0, d = Math.abs(dx);
  const reachable = t && Math.abs(t.x - b.home) < K.leash + 60 && Math.abs(dy) < 9 * TILE && inSight(b, t);
  b.unseenT = reachable ? 0 : b.unseenT + dt;
  const lost = b.unseenT > K.loseTime;
  const fast = enraged(b) ? K.rage : 1;
  const go = (state, time = 0) => { b.state = state; b.stateT = time; };
  const warn = (state, time) => { go(state, time / fast); b.warnFor = b.stateT; b.facing = sign(dx, b.facing); };
  const rest = (state, time) => { go(state, time); b.restT = time + pick(K.rest) / fast; };
  // Walks or runs the way it faces, but no further from its bed than its leash.
  const run = (speed) => move(b, dt, (b.x - b.home) * b.facing > K.leash ? 0 : speed);
  b.restT -= dt;
  if (t && b.state !== 'charge' && b.state !== 'wheel') {
    // Over it? Up it goes, whatever it was doing. (Not while it's dazed.)
    if (b.state !== 'stunned' && b.state !== 'swat' && t.y < b.y - 36 && dy > -7 * TILE && Math.abs(dx + (t.vx ?? 0) * 0.15) < K.swatRange) {
      go('swat', K.swatTime); b.facing = sign(dx, b.facing);
    // Past it, on the way in? After them.
    } else if (b.state !== 'swat' && reachable && dx * OUT < -(b.state === 'stunned' ? K.behindDazed : K.behind)) {
      go('wheel', K.wheel); b.facing = -OUT;
    }
  }
  switch (b.state) {
    case 'roar':
      move(b, dt, 0);
      if (b.stateT <= 0) { go('stalk'); b.restT = 0.2; }
      break;
    case 'stalk':
      if (lost) { go('return'); break; }
      if (d > 20) b.facing = sign(dx, b.facing);
      run(d < 76 ? 0 : K.walkSpeed * fast);
      if (!reachable || b.restT > 0) break;
      if (d < K.near) { if (Math.random() < K.slamChance) warn('lift', K.lift); else warn('rear', K.rear); }
      // From far off it comes closer first, so you see it paw the ground on a narrow screen too; but not for ever.
      else if (d > K.farthest && b.restT > -K.patience) break;
      else if (d > K.far && dy > -4 * TILE) warn('paw', K.paw);
      else if (d <= K.far && Math.random() < K.slamChance) warn('lift', K.lift);
      else b.restT = 0.3;
      break;
    case 'rear': // the warning: get out of its reach
      move(b, dt, 0);
      if (b.stateT <= 0) go('swipe', K.swipeTime);
      break;
    case 'swat':
      move(b, dt, 0);
      if (b.stateT <= 0) go('stalk');
      break;
    case 'wheel':
      move(b, dt, 0);
      if (b.stateT <= 0) { go('charge', K.chargeTime); b.hunting = true; }
      break;
    case 'swipe':
      move(b, dt, 0);
      if (b.stateT <= 0) rest('recover', K.recover);
      break;
    case 'lift': // the warning: get ready to jump
      move(b, dt, 0);
      if (b.stateT <= 0) {
        for (const dir of [-1, 1]) {
          const x = b.x + dir * b.w * 0.5;
          shocks.push({ x, y: b.y, dir, dist: 0, dead: false });
          burst(x, b.y - 4, '#c8a878', 12);
        }
        rest('recover', K.recover);
      }
      break;
    case 'paw': // the warning: get ready to jump over it
      move(b, dt, 0);
      if (b.stateT <= 0) { go('charge', K.chargeTime); b.hunting = false; }
      break;
    case 'charge': // straight ahead, no turning
      if (run(b.hunting ? K.huntSpeed : K.chargeSpeed * fast) || (t && dx * b.facing < -K.skid)) {
        burst(b.x + b.facing * b.w / 2, b.y - 6, '#c8a878', 18);
        if (b.hunting) rest('recover', 0.15); // no daze when it runs you down
        else rest('stunned', K.stunned);
      } else if (b.stateT <= 0 || (b.onGround && Math.abs(b.vx) < 5)) rest('recover', K.recover); // the end of its leash, or a drop
      break;
    case 'recover':
    case 'stunned':
      move(b, dt, 0);
      if (b.stateT <= 0) go('stalk');
      break;
    case 'return':
      if (reachable && Math.abs(b.x - b.home) < K.leash * 0.6) { go('stalk'); break; }
      b.facing = sign(b.home - b.x, b.facing);
      move(b, dt, K.returnSpeed);
      if (Math.abs(b.x - b.home) < 8) { b.hp = K.hp; go('sleep'); }
      break;
    default: // 'sleep' (or 'walk', from beasts.js)
      move(b, dt, 0);
      if (reachable && d < K.wakeRange) warn('roar', K.roar);
  }
}

// Its claws, sweeping the air in front of it.
const swipeBox = (b) => b.state !== 'swipe' ? null : {
  x: b.facing > 0 ? b.x + 10 : b.x - 10 - K.reach, y: b.y - K.reachHeight, w: K.reach, h: K.reachHeight,
};

export const GUARDIAN = {
  K,
  reset(b) { b.state = 'sleep'; b.stateT = 0; b.restT = 0; b.warnFor = 1; b.facing = 1; }, // facing the way in
  update,
  damage: () => K.damage, // (see amberhideCatch)
  hurt(b, fromX) { // too big to flinch
    if (b.state !== 'sleep' && b.state !== 'walk') return;
    b.state = 'roar'; b.stateT = b.warnFor = K.roar * 0.6; b.facing = sign(fromX - b.x, b.facing);
  },
  blocks: (b) => b.state === 'return',
  draw, lights,
};

// You beat it, for good. Returns what to tell the player.
export function amberhideBeaten() {
  progress.beaten.amberhide = true;
  return 'The amberhide is beaten! The way down into the caves is open for good';
}

// It lets nobody by. Whatever touches it, its claws or (rearing up at a flyer) the air over it is hurt and thrown
// back toward the way in; even what can't be hurt or knocked about just now is shoved out of its way. Only God mode
// passes. Dazed, it's merely in the way.
export function amberhideCatch(b, p, dt) {
  if (FORMS[p.form].immortal) return;
  const body = boxOf(p), claws = swipeBox(b);
  const tall = b.state === 'swat' ? K.reachHeight : b.h;
  const hits = (o) => o && body.x < o.x + o.w && body.x + body.w > o.x && body.y < o.y + o.h && body.y + body.h > o.y;
  if (!hits({ x: b.x - b.w / 2, y: b.y - tall, w: b.w, h: tall }) && !hits(claws)) return;
  const dazed = b.state === 'stunned', dir = dazed ? sign(p.x - b.x) : OUT;
  if (!dazed && p.hurtT <= 0) {
    if (!isImmune(p)) burst(p.x, p.y - p.h / 2, '#ff7a5a', 14);
    hurtPlayer(p, p.x - dir, b.state === 'swipe' || b.state === 'swat' ? K.swipeDamage : b.state === 'charge' ? K.chargeDamage : K.damage);
    if (b.state === 'charge') { b.state = 'recover'; b.stateT = K.recover; b.restT = 0.8; }
  }
  p.dash = 0;
  // Dazed, it only keeps you at its side, where you can hit it.
  const by = K.throwSpeed * dt, x = dazed ? p.x + dir * Math.min(by, (b.w + p.w) / 2 - Math.abs(p.x - b.x)) : p.x + dir * by;
  p.vx = dazed ? 0 : dir * K.throwSpeed;
  if (roomFor(x, p.y - 0.5, p.w, p.h - 1, !!p.tiny, !!p.digs)) p.x = x;
}

// ---------------------------------------------------------------------------------------------
// Drawing: a mountain of dark brown fur with a grizzled hump, amber growing out of its back, a heavy
// head and pale claws. Drawn facing right, its feet at (0, 0).

const FUR = '#4a3226', FUR_DARK = '#33221b', FUR_LIGHT = '#6a4a36', MUZZLE = '#8a6a4c', CLAW = '#e8dcc0';
const SHARDS = [[-34, -46, 13, -0.5], [-22, -56, 20, -0.25], [-8, -62, 25, 0], [5, -62, 20, 0.2], [16, -57, 13, 0.45]]; // [x, y, length, lean]

// How it stands: up (0 on all fours, 1 on its hind legs), and its head's height and droop.
function pose(b, time) {
  const p = stance(b, time);
  if (p.up > 0.5 && isSolid(b.x, b.y - 3.2 * TILE)) p.up = 0.5; // no room to rise where the cave is narrow
  return p;
}
function stance(b, time) {
  const k = 1 - Math.max(0, b.stateT) / (b.warnFor || 1); // how far a warning has come
  const ease = Math.min(1, k * 2.2);
  switch (b.state) {
    case 'sleep': case 'walk': return { up: 0, lie: 1, head: 24, jaw: 0, shake: 0 };
    case 'roar': return { up: 0.35 * ease, lie: Math.max(0, 1 - k * 4), head: -14, jaw: k > 0.25 ? 1 : 0, shake: k > 0.25 ? Math.sin(time * 60) * 1.5 : 0 };
    case 'rear': return { up: 0.9 * ease, lie: 0, head: -4, jaw: 0.6, shake: 0 };
    case 'swipe': return { up: 0.9 * Math.max(0, b.stateT) / K.swipeTime, lie: 0, head: 0, jaw: 1, shake: 0 };
    case 'swat': return { up: 0.95, lie: 0, head: -4, jaw: 1, shake: 0 };
    case 'wheel': return { up: 0.15, lie: 0, head: 6, jaw: 1, shake: 0 };
    case 'lift': return { up: ease, lie: 0, head: -6, jaw: 0.3, shake: Math.sin(time * 50) * k };
    case 'paw': return { up: 0, lie: 0, head: 16, jaw: 0.2, shake: Math.sin(time * 45) * 1.2 };
    case 'charge': return { up: 0, lie: 0, head: 12, jaw: 0.5, shake: 0 };
    case 'stunned': return { up: 0, lie: 0.45, head: 18 + Math.sin(time * 5) * 3, jaw: 0.4, shake: 0 };
    default: return { up: 0, lie: 0, head: 2, jaw: 0, shake: 0 };
  }
}

function place(ctx, b, p) {
  ctx.translate(b.x + p.shake, b.y);
  ctx.scale(b.facing, 1);
}
// The front of its body, turned up round its hips.
function lean(ctx, p) {
  ctx.translate(0, p.lie * 17);
  ctx.translate(-26, -24); ctx.rotate(-p.up * 0.95); ctx.translate(26, 24);
}

function draw(ctx, b, time) {
  const p = pose(b, time), flash = b.flashT > 0, c = (x) => (flash ? '#fff' : x);
  const moving = Math.abs(b.vx) > 8, stride = moving ? Math.sin(b.step * (b.state === 'charge' ? 0.8 : 1.3)) : 0;
  const breath = Math.sin(time * (p.lie === 1 ? 1.4 : 3)) * 1.2;
  ctx.save();
  place(ctx, b, p);
  const foot = (x, y) => { ctx.fillStyle = c(CLAW); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 3 + i * 5, y - 5); ctx.lineTo(x + 11 + i * 4, y); ctx.lineTo(x + 5 + i * 4, y); ctx.fill(); } };
  // Hind legs stay on the ground
  const legs = 1 - p.lie;
  for (const [x, s, col] of [[-20, -1, FUR_DARK], [-34, 1, FUR]]) {
    const fx = x + stride * s * 9;
    ctx.fillStyle = c(col);
    ctx.beginPath(); ctx.moveTo(x - 11, -30 * legs - 8); ctx.lineTo(x + 14, -30 * legs - 8); ctx.lineTo(fx + 11, 0); ctx.lineTo(fx - 10, 0); ctx.fill();
    foot(fx - 2, 0);
  }
  ctx.save();
  lean(ctx, p);
  // Front legs: on the ground, folded under it, or raised with the claws out
  const paw = b.state === 'paw' ? Math.max(0, Math.sin(time * 14)) * 9 : 0;
  const swat = b.state === 'swipe' ? 1.5 * (1 - Math.max(0, b.stateT) / K.swipeTime) : 0;
  const frontLeg = (x, s, col, dig) => {
    ctx.save();
    ctx.translate(x, -28); ctx.rotate(-p.up * 1.0 - stride * s * 0.32 + swat);
    const len = 28 - p.lie * 17;
    ctx.fillStyle = c(col);
    ctx.beginPath(); ctx.moveTo(-10, -8); ctx.lineTo(12, -8); ctx.lineTo(10 - dig, len); ctx.lineTo(-10 - dig, len); ctx.fill();
    foot(-3 - dig, len);
    ctx.restore();
  };
  frontLeg(32, 1, FUR_DARK, 0);
  // Amber in its back, behind the hump's fur
  for (const [x, y, len, a] of SHARDS) shard(ctx, x, y + 8 - breath, len + 8, a, c('#c87818'), c('#f0b040'));
  // Body: rump, back, and the great hump of its shoulders
  ctx.fillStyle = c(FUR);
  ctx.beginPath(); ctx.ellipse(-22, -33, 26, 23, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, -34, 34, 21 + breath * 0.4, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20, -40, 25, 24 + breath * 0.5, 0.2, 0, TAU); ctx.fill();
  ctx.fillStyle = c(FUR_DARK); ctx.beginPath(); ctx.ellipse(0, -20, 36, 8, 0, 0, TAU); ctx.fill(); // belly
  ctx.strokeStyle = c(FUR_LIGHT); ctx.lineWidth = 2; ctx.lineCap = 'round'; // grizzled tufts
  for (let i = 0; i < 11; i++) {
    const x = -38 + i * 7, y = -44 - Math.sin((i / 10) * Math.PI) * 9 + (i % 3) * 6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 6); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  frontLeg(20, -1, FUR, paw);
  // Head
  ctx.save();
  ctx.translate(42, -40 + p.head); ctx.rotate(p.up * 0.75 + (p.lie === 1 ? 0.25 : 0));
  ctx.fillStyle = c(FUR_DARK); ctx.beginPath(); ctx.arc(-8, -14, 6, 0, TAU); ctx.arc(5, -15, 5.5, 0, TAU); ctx.fill(); // ears
  ctx.fillStyle = c('#7a4a3a'); ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(25, 6 + p.jaw * 9); ctx.lineTo(10, 11 + p.jaw * 5); ctx.fill(); // lower jaw
  if (p.jaw > 0.25) { ctx.fillStyle = c('#7a1e1a'); ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(25, 5); ctx.lineTo(23, 5 + p.jaw * 8); ctx.fill(); }
  ctx.fillStyle = c(FUR); ctx.beginPath(); ctx.ellipse(0, -2, 17, 14.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c(MUZZLE); ctx.beginPath(); ctx.ellipse(17, 2, 11, 6.5, 0.08, 0, TAU); ctx.fill();
  ctx.fillStyle = c('#1c1210'); ctx.beginPath(); ctx.ellipse(26, -1, 4, 3, 0, 0, TAU); ctx.fill(); // nose
  if (p.jaw > 0.25) { ctx.fillStyle = c('#f4ecd8'); for (const x of [14, 22]) { ctx.beginPath(); ctx.moveTo(x - 2, 6); ctx.lineTo(x, 13); ctx.lineTo(x + 2, 6); ctx.fill(); } }
  if (p.lie === 1) { ctx.strokeStyle = '#1c1210'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(8, -5, 3, 0.2, Math.PI - 0.2); ctx.stroke(); } // asleep
  else { ctx.fillStyle = eye(b); ctx.beginPath(); ctx.ellipse(8, -5, 3, 2.3, 0.2, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = c(FUR_DARK); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(3, -9); ctx.lineTo(12, -7.5); ctx.stroke(); // brow
  ctx.restore();
  ctx.restore();
  ctx.restore();
}
const eye = (b) => (enraged(b) ? '#ff4a24' : '#ffc84a');

function shard(ctx, x, y, len, a, dark, light) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-4, -len * 0.75); ctx.lineTo(0, -len); ctx.lineTo(5, -len * 0.7); ctx.lineTo(6, 0); ctx.fill();
  ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-4, -len * 0.75); ctx.lineTo(0, -len); ctx.lineTo(-1, 0); ctx.fill();
  ctx.restore();
}

// The glow of its amber (faint and slow asleep, bright as it gets ready to strike), the sweep of its claws, stars
// round its head when it's stunned, and its snoring.
function lights(ctx, b, time) {
  const p = pose(b, time);
  const warning = b.state === 'rear' || b.state === 'lift' || b.state === 'paw' || b.state === 'roar';
  const a = p.lie === 1 ? 0.12 + 0.08 * Math.sin(time * 1.4) : warning ? 0.5 : b.state === 'stunned' ? 0.08 : 0.24;
  ctx.save();
  place(ctx, b, p);
  ctx.save();
  lean(ctx, p);
  const g = ctx.createRadialGradient(-8, -64, 2, -8, -64, 58);
  g.addColorStop(0, `rgba(255, ${enraged(b) ? 120 : 185}, 60, ${a})`); g.addColorStop(1, 'rgba(255, 160, 50, 0)');
  ctx.fillStyle = g; ctx.fillRect(-66, -122, 116, 116);
  ctx.restore();
  if (b.state === 'swipe' || b.state === 'swat') {
    if (b.state === 'swat') ctx.rotate(-0.8);
    ctx.strokeStyle = 'rgba(255, 236, 200, 0.85)'; ctx.lineWidth = 3;
    for (const r of [62, 72, 82]) { ctx.beginPath(); ctx.arc(14, -52, r, -1.35, 0.55); ctx.stroke(); }
  } else if (b.state === 'stunned') {
    ctx.fillStyle = '#ffe28a';
    for (let i = 0; i < 4; i++) { const k = time * 4 + (i * TAU) / 4; ctx.beginPath(); ctx.arc(46 + Math.cos(k) * 20, -52 + Math.sin(k) * 6, 2.6, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
  if (p.lie === 1) { // z z z
    ctx.font = 'bold 13px sans-serif';
    for (let i = 0; i < 3; i++) {
      const k = (time * 0.35 + i / 3) % 1;
      ctx.fillStyle = `rgba(255, 226, 170, ${0.8 * Math.sin(k * Math.PI)})`;
      ctx.fillText('z', b.x + b.facing * (56 + k * 16) + Math.sin(k * 6) * 3, b.y - 26 - k * 42);
    }
  }
}
