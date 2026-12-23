// The beasts of the deep caves under the burrows, on the way down to the city of the dwarves. They're
// ordinary beasts (beasts.js keeps them, brings them back and takes your blows; `beasts` in the level data), but
// each has its own way of moving, so each kind here is a set of functions:
//   spider     a cave spider hanging from the roof on a thread: it drops on what passes underneath.
//              Its row in the level data is the first open row under the rock.
//   worm       a rockmaw, swimming through the floor: it comes up under your feet. It never leaves its own
//              stretch of ground (how far it paces each way), which must be flat.
//   sentinel   a dwarven guardian of stone with a tower shield and a hammer that shakes the ground.
// The numbers are SPIDER, ROCKMAW and SENTINEL in config.js.
//
// A kind is { K, reset(b), update(b, dt, target), damage(b), hurt(b, fromX), draw, lights } and maybe
// hitPlayer(b), reach(b) (a second box that hurts), blocks(b, fromX, power) (a blow that does nothing).
// A beast with `buried` set is under the ground: it can't be hit and can't hurt you.
import { TILE, isSolid } from './level.js';
import { SPIDER, ROCKMAW, SENTINEL } from './config.js';
import { sign, pick, inSight, move, patrol } from './beastMoves.js';
import { burst } from './effects.js';
import { onScreen } from './view.js';

const TAU = Math.PI * 2;
const toward = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

// ---------------------------------------------------------------------------------------------
// Cave spiders: hang -> shake -> drop -> dangle -> climb -> hang
// b.y is its underside, as for any body; b.homeY + b.h is where it hangs, tucked up under the rock.

const top = (b) => b.homeY + b.h;

function updateSpider(b, dt, t) {
  const K = SPIDER;
  const dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0;
  if (b.floor === undefined) { // how far down its thread may reach: just over the ground
    b.floor = top(b);
    while (!isSolid(b.home, b.floor + 1) && b.floor < top(b) + K.senseDepth) b.floor += 8;
    b.floor -= 10;
  }
  const under = t && Math.abs(dx) < K.senseWidth && dy > 0 && dy < K.senseDepth && inSight(b, t);
  switch (b.state) {
    case 'shake':
      if (b.stateT <= 0) b.state = 'drop';
      break;
    case 'drop':
      b.y = Math.min(b.floor, b.y + K.dropSpeed * dt);
      if (b.y >= b.floor) { b.state = 'dangle'; b.stateT = K.dangle; }
      break;
    case 'dangle': // snapping at you: your chance to hit it
      if (t) swing(b, sign(dx) * K.swing * dt);
      if (b.stateT <= 0) b.state = 'climb';
      break;
    case 'recover': // hit, or whirled round by a tornado
      swing(b, b.vx * dt);
      b.vx *= Math.max(0, 1 - dt * 5);
      if (b.stateT <= 0) b.state = 'climb';
      break;
    case 'climb':
      b.x = toward(b.x, b.home, 60 * dt);
      b.y = Math.max(top(b), b.y - K.climbSpeed * dt);
      if (b.y <= top(b)) { b.x = b.home; b.state = 'hang'; b.stateT = K.rest; }
      break;
    default: // 'hang' (or 'walk', from beasts.js)
      if (under && b.stateT <= 0) { b.state = 'shake'; b.stateT = K.shake; }
  }
  b.facing = sign(dx, b.facing);
  b.vy = 0;
}

// Swings sideways on its thread, no further than it reaches and never into rock.
function swing(b, by) {
  const x = Math.max(b.home - SPIDER.swingReach, Math.min(b.home + SPIDER.swingReach, b.x + by));
  const side = x + sign(by) * b.w / 2;
  if (!isSolid(side, b.y - 2) && !isSolid(side, b.y - b.h + 2)) b.x = x;
}

function drawSpider(ctx, b, time) {
  const flash = b.flashT > 0, shaking = b.state === 'shake', out = b.state === 'dangle' || b.state === 'drop';
  const x = b.x + (shaking ? Math.sin(time * 85) * 2 : 0), y = b.y - 12;
  ctx.strokeStyle = 'rgba(225, 228, 245, 0.65)'; ctx.lineWidth = 1.3; // the thread
  ctx.beginPath(); ctx.moveTo(b.home, b.homeY); ctx.lineTo(x, y - 8); ctx.stroke();
  // Eight legs: folded up while it hangs, spread wide as it drops
  ctx.strokeStyle = flash ? '#fff' : '#4a3a52'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const spread = out ? 1 : 0.55;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const wig = Math.sin(time * (out ? 16 : 3) + i * 1.7 + s) * (out ? 3 : 1.2);
      const kx = x + s * (10 + i * 3) * spread, ky = y - 13 + i * 5 + wig;
      ctx.beginPath(); ctx.moveTo(x + s * 5, y - 2 + i * 1.5); ctx.lineTo(kx, ky); ctx.lineTo(kx + s * 6 * spread, ky + 12 + i * 1.5); ctx.stroke();
    }
  }
  ctx.lineCap = 'butt';
  // Abdomen above with a pale mark, head below
  ctx.fillStyle = flash ? '#fff' : '#2e2436';
  ctx.beginPath(); ctx.ellipse(x, y - 4, 11, 10, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : '#b8a8d0';
  ctx.beginPath(); ctx.moveTo(x, y - 11); ctx.lineTo(x + 4, y - 5); ctx.lineTo(x, y + 1); ctx.lineTo(x - 4, y - 5); ctx.fill();
  ctx.fillStyle = flash ? '#fff' : '#3e3048';
  ctx.beginPath(); ctx.ellipse(x, y + 6, 7.5, 6, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 2; // fangs
  const bite = out ? Math.abs(Math.sin(time * 18)) * 2.5 : 0;
  ctx.beginPath(); ctx.moveTo(x - 3, y + 10); ctx.lineTo(x - 2 - bite, y + 15); ctx.moveTo(x + 3, y + 10); ctx.lineTo(x + 2 + bite, y + 15); ctx.stroke();
}

function spiderLights(ctx, b, time) {
  const hot = b.state === 'shake' || b.state === 'drop' || b.state === 'dangle';
  const x = b.x + (b.state === 'shake' ? Math.sin(time * 85) * 2 : 0), y = b.y - 7;
  if (hot) { ctx.fillStyle = 'rgba(255, 70, 90, 0.22)'; ctx.beginPath(); ctx.arc(x, y, 17, 0, TAU); ctx.fill(); }
  ctx.fillStyle = hot ? '#ff5a6a' : 'rgba(255, 150, 160, 0.75)';
  for (const [ex, ey, r] of [[-3.2, 0, 1.8], [3.2, 0, 1.8], [-5.5, -2.5, 1.1], [5.5, -2.5, 1.1]]) { ctx.beginPath(); ctx.arc(x + ex, y + ey, hot ? r * 1.3 : r, 0, TAU); ctx.fill(); }
}

// ---------------------------------------------------------------------------------------------
// Rockmaws: prowl -> swim (after you) -> rumble -> rise -> out -> sink -> prowl
// b.y is the ground; b.h is how much of it is out of the ground.

function updateWorm(b, dt, t) {
  const K = ROCKMAW;
  const lo = b.home - b.range, hi = b.home + b.range;
  const feels = t && t.x > lo - TILE && t.x < hi + TILE && Math.abs(t.x - b.x) < K.senseRange
    && t.y > b.homeY - K.senseHeight && t.y < b.homeY + 8;
  b.y = b.homeY; b.vx = b.vy = 0;
  switch (b.state) {
    case 'swim': // under the floor, after you: dust jumps over it
      if (!feels) { b.state = 'prowl'; break; }
      b.facing = sign(t.x - b.x, b.facing);
      b.x = Math.max(lo, Math.min(hi, toward(b.x, t.x, K.swimSpeed * dt)));
      if (Math.abs(t.x - b.x) < K.strikeRange && b.stateT <= 0) { b.state = 'rumble'; b.stateT = K.rumble; }
      break;
    case 'rumble': // the warning: the ground cracks and glows right here
      if (b.stateT <= 0) { b.state = 'rise'; b.stateT = K.rise; burst(b.x, b.homeY - 6, '#a08a70', 18); }
      break;
    case 'rise':
      if (b.stateT <= 0) { b.state = 'out'; b.stateT = K.out; }
      break;
    case 'out': // slow to go back: your moment to hit it
      if (b.stateT <= 0) { b.state = 'sink'; b.stateT = K.sink; }
      break;
    case 'sink':
      if (b.stateT <= 0) { b.state = 'swim'; b.stateT = pick(K.rest); }
      break;
    default: // 'prowl' (or 'walk', from beasts.js)
      b.x += b.facing * K.prowlSpeed * dt;
      if (b.x < lo || b.x > hi) { b.x = Math.max(lo, Math.min(hi, b.x)); b.facing = -b.facing; }
      if (feels) { b.state = 'swim'; b.stateT = 0.35; }
  }
  const up = b.state === 'rise' ? 1 - b.stateT / K.rise : b.state === 'out' ? 1 : b.state === 'sink' ? b.stateT / K.sink : 0;
  b.h = Math.max(1, K.h * Math.max(0, Math.min(1, up)));
  b.buried = up <= 0.02;
}

function drawWorm(ctx, b, time) {
  const g = b.homeY;
  if (b.buried) { // a low mound of broken ground running along the floor
    if (b.state !== 'swim' && b.state !== 'rumble') return;
    ctx.fillStyle = '#6a5a48';
    for (let i = 0; i < 5; i++) {
      const h = 3 + Math.abs(Math.sin(time * 22 + i * 2)) * 4;
      ctx.beginPath(); ctx.moveTo(b.x - 24 + i * 10, g); ctx.lineTo(b.x - 18 + i * 10, g - h); ctx.lineTo(b.x - 12 + i * 10, g); ctx.fill();
    }
    return;
  }
  const flash = b.flashT > 0, H = b.h, sway = b.state === 'out' ? Math.sin(time * 5) * 5 : 0;
  // The body: rings of armour, thicker toward the ground, swaying as it snaps
  const n = Math.max(2, Math.ceil(H / 11));
  for (let i = 0; i < n; i++) {
    const k = i / n, y = g - k * H, w = 19 - k * 3;
    ctx.fillStyle = flash ? '#fff' : i % 2 ? '#7a5a4e' : '#8e6c5c';
    ctx.beginPath(); ctx.ellipse(b.x + sway * k * k, y - 4, w, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = flash ? '#fff' : '#c8a890'; ctx.fillRect(b.x + sway * k * k - 6, y - 4, 12, 2); // pale belly
  }
  // The maw: four jaws round a gullet lined with teeth
  const mx = b.x + sway, my = g - H, open = b.state === 'sink' ? 0.3 : 0.75 + 0.25 * Math.sin(time * 14);
  ctx.fillStyle = flash ? '#fff' : '#5a3a34';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(mx + s * 4, my + 8); ctx.quadraticCurveTo(mx + s * 24 * open, my + 2, mx + s * 15 * open, my - 18); ctx.quadraticCurveTo(mx + s * 10 * open, my - 4, mx, my + 2); ctx.fill();
  }
  ctx.fillStyle = '#2a0e12'; ctx.beginPath(); ctx.ellipse(mx, my + 2, 13 * open + 2, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#efe6d0';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(mx + i * 5 * open - 2, my + 3); ctx.lineTo(mx + i * 5.6 * open, my - 5); ctx.lineTo(mx + i * 5 * open + 2, my + 3); ctx.fill(); }
  // Broken ground round its foot
  ctx.fillStyle = '#54463a';
  for (let i = 0; i < 6; i++) { const rx = b.x - 27 + i * 10.5; ctx.beginPath(); ctx.moveTo(rx - 6, g + 1); ctx.lineTo(rx, g - 6 - (i * 5) % 7); ctx.lineTo(rx + 6, g + 1); ctx.fill(); }
}

function wormLights(ctx, b, time) {
  const g = b.homeY;
  if (b.state === 'swim') { // dust jumping: faint, but it shows where it is
    ctx.fillStyle = 'rgba(230, 200, 160, 0.55)';
    for (let i = 0; i < 5; i++) { const k = (time * 3 + i * 0.21) % 1; ctx.fillRect(b.x - 20 + i * 9, g - 3 - k * 14, 2.5, 2.5); }
  } else if (b.state === 'rumble') {
    const k = 1 - Math.max(0, b.stateT) / ROCKMAW.rumble;
    ctx.fillStyle = `rgba(255, 130, 60, ${0.2 + 0.35 * k})`;
    ctx.beginPath(); ctx.ellipse(b.x, g, 30, 12 + 8 * k, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = `rgba(255, 190, 90, ${0.5 + 0.5 * k})`; ctx.lineWidth = 2;
    ctx.beginPath();
    for (const s of [-1, 1]) { ctx.moveTo(b.x, g + 2); ctx.lineTo(b.x + s * 9, g + 5); ctx.lineTo(b.x + s * 14, g + 1); ctx.lineTo(b.x + s * (16 + 12 * k), g + 4); }
    ctx.stroke();
  } else if (!b.buried) { // its gullet glows
    ctx.fillStyle = 'rgba(255, 110, 60, 0.5)';
    ctx.beginPath(); ctx.ellipse(b.x + (b.state === 'out' ? Math.sin(time * 5) * 5 : 0), g - b.h + 2, 9, 3.5, 0, 0, TAU); ctx.fill();
  }
}

// ---------------------------------------------------------------------------------------------
// Stone sentinels: walk (their old round) -> wake -> march -> raise -> slam -> stuck -> march ... -> return

function updateSentinel(b, dt, t) {
  const K = SENTINEL;
  const dx = t ? t.x - b.x : 0, dy = t ? t.y - b.y : 0;
  const sees = t && Math.abs(dx) < K.sightRange && dy > -K.sightUp && dy < 2 * TILE && inSight(b, t);
  b.unseenT = sees ? 0 : b.unseenT + dt;
  const lost = !t || Math.abs(dx) > K.loseRange || b.unseenT > 3;
  const turning = b.turnT > 0;
  if (turning && (b.turnT -= dt) <= 0) b.facing = -b.facing;
  switch (b.state) {
    case 'wake': // its runes light up, one after another
      move(b, dt, 0);
      if (b.stateT <= 0) b.state = 'march';
      break;
    case 'march': {
      if (lost) { b.state = 'return'; break; }
      const behind = sign(dx, b.facing) !== b.facing;
      if (behind && !turning && Math.abs(dx) > 12) b.turnT = K.turnTime;
      const far = (b.x - b.home) * b.facing > K.leash; // it won't leave its post further than this
      move(b, dt, behind || turning || far || Math.abs(dx) < 50 ? 0 : K.marchSpeed);
      if (!behind && !turning && Math.abs(dx) < K.slamRange && Math.abs(dy) < 90) { b.state = 'raise'; b.stateT = K.raise; }
      break;
    }
    case 'raise': // the hammer goes up: back off, or get ready to jump
      move(b, dt, 0);
      if (b.stateT <= 0) { b.state = 'slam'; b.stateT = K.slamTime; }
      break;
    case 'slam':
      move(b, dt, 0);
      if (b.stateT <= 0) {
        const hx = b.x + b.facing * (b.w / 2 + 38);
        burst(hx, b.y - 4, '#c8c0b0', 16);
        shocks.push({ x: hx, y: b.y, dir: b.facing, dist: 0, dead: false });
        b.state = 'stuck'; b.stateT = K.stuck;
      }
      break;
    case 'recover':
    case 'stuck': // the hammer is wedged in the floor and the shield is down: your moment
      move(b, dt, 0);
      if (b.stateT <= 0) b.state = lost ? 'return' : 'march';
      break;
    case 'return': {
      if (sees) { b.state = 'march'; break; }
      const d = b.home - b.x;
      if (Math.abs(d) < 8) { b.state = 'walk'; b.hp = K.hp; break; } // back at its post, its stone knits together
      if (sign(d) !== b.facing) { if (!turning) b.turnT = K.turnTime; move(b, dt, 0); }
      else move(b, dt, K.walkSpeed * 2);
      break;
    }
    default:
      b.turnT = 0;
      patrol(b, dt);
      if (sees) { b.state = 'wake'; b.stateT = K.wake; b.facing = sign(dx, b.facing); }
  }
}

// The shield turns aside whatever comes from in front, unless it's down or the blow is mighty.
const shieldUp = (b) => b.state !== 'stuck' && b.state !== 'recover' && !(b.frozenT > 0);
function sentinelBlocks(b, fromX, power) {
  return shieldUp(b) && power < SENTINEL.breakPower && sign(fromX - b.x, b.facing) === b.facing;
}

function hurtSentinel(b, fromX) {
  if (b.state === 'walk' || b.state === 'return') { b.state = 'wake'; b.stateT = SENTINEL.wake * 0.5; }
  if (sign(fromX - b.x, b.facing) !== b.facing && !(b.turnT > 0) && b.state !== 'stuck') b.turnT = SENTINEL.turnTime;
}

const hammerBox = (b) => b.state !== 'slam' ? null : {
  x: b.facing > 0 ? b.x + b.w / 2 - 6 : b.x - b.w / 2 + 6 - SENTINEL.reach, y: b.y - SENTINEL.reachHeight, w: SENTINEL.reach, h: SENTINEL.reachHeight,
};

const STONE = '#6e6a78', STONE_DARK = '#4c4856', STONE_LIGHT = '#8e8a98', BRASS = '#b88a40';

function drawSentinel(ctx, b, time) {
  const flash = b.flashT > 0, up = shieldUp(b);
  const step = Math.abs(b.vx) > 4 ? Math.sin(b.step * 1.6) * 4 : 0;
  ctx.save();
  ctx.translate(b.x, b.y); ctx.scale(b.facing, 1);
  if (b.turnT > 0) ctx.scale(Math.max(0.35, Math.abs(Math.cos((1 - b.turnT / SENTINEL.turnTime) * Math.PI))), 1); // grinding round
  const c = (x) => (flash ? '#fff' : x);
  // Legs like pillars
  ctx.fillStyle = c(STONE_DARK); ctx.fillRect(-15 + step, -20, 12, 20); ctx.fillRect(4 - step, -20, 12, 20);
  ctx.fillStyle = c(BRASS); ctx.fillRect(-16 + step, -5, 14, 3); ctx.fillRect(3 - step, -5, 14, 3);
  // Hammer arm, behind the body: raised, coming down, or wedged in the floor
  const a = b.state === 'raise' ? -2.3 + 0.12 * Math.sin(time * 40) : b.state === 'slam' ? -2.3 + 3.3 * (1 - Math.max(0, b.stateT) / SENTINEL.slamTime) : b.state === 'stuck' ? 1.0 : -0.75;
  ctx.save();
  ctx.translate(6, -46); ctx.rotate(a);
  ctx.fillStyle = c('#5a4632'); ctx.fillRect(0, -3, 50, 6);
  ctx.fillStyle = c(STONE); ctx.fillRect(40, -14, 18, 28);
  ctx.fillStyle = c(BRASS); ctx.fillRect(38, -14, 3, 28); ctx.fillRect(57, -14, 3, 28);
  ctx.restore();
  // Body: a broad barrel of cut stone, belted in brass, with a braided stone beard
  ctx.fillStyle = c(STONE);
  ctx.beginPath(); ctx.moveTo(-19, -18); ctx.lineTo(-22, -48); ctx.lineTo(-12, -55); ctx.lineTo(14, -55); ctx.lineTo(21, -48); ctx.lineTo(18, -18); ctx.fill();
  ctx.fillStyle = c(STONE_LIGHT); ctx.fillRect(-22, -51, 43, 4);
  ctx.fillStyle = c(BRASS); ctx.fillRect(-19, -25, 38, 5);
  ctx.fillStyle = c(STONE_DARK); ctx.fillRect(-8, -62, 21, 14); // head
  ctx.fillStyle = c(STONE_LIGHT); ctx.beginPath(); ctx.moveTo(-1, -52); ctx.lineTo(15, -52); ctx.lineTo(11, -30); ctx.lineTo(7, -24); ctx.lineTo(3, -30); ctx.fill();
  ctx.fillStyle = c(BRASS); ctx.beginPath(); ctx.moveTo(-10, -60); ctx.quadraticCurveTo(2, -76, 15, -60); ctx.fill(); // helm
  ctx.fillRect(-11, -61, 27, 3);
  // The tower shield, held in front, or lowered
  ctx.save();
  ctx.translate(up ? 20 : 8, up ? 0 : 4);
  if (!up) ctx.rotate(0.25);
  ctx.fillStyle = c(STONE_DARK); ctx.fillRect(0, up ? -58 : -38, 9, up ? 54 : 38);
  ctx.fillStyle = c(BRASS); ctx.fillRect(7, up ? -58 : -38, 4, up ? 54 : 38); ctx.fillRect(-1, up ? -34 : -22, 13, 6);
  ctx.restore();
  ctx.restore();
}

function sentinelLights(ctx, b, time) {
  const awake = b.state !== 'walk' && b.state !== 'return';
  const angry = b.state === 'raise' || b.state === 'slam';
  const col = angry ? '255, 120, 60' : '110, 215, 255';
  const a = awake ? 0.85 + 0.15 * Math.sin(time * 6) : 0.28 + 0.12 * Math.sin(time * 1.5 + b.home);
  const f = b.facing;
  ctx.fillStyle = `rgba(${col}, ${a})`;
  ctx.fillRect(b.x + 6 * f - 2, b.y - 57, 4, 2.5); ctx.fillRect(b.x + 11 * f - 1.5, b.y - 57, 3, 2.5); // eyes
  const lit = b.state === 'wake' ? 4 - Math.ceil((Math.max(0, b.stateT) / SENTINEL.wake) * 4) : 4;
  for (let i = 0; i < lit; i++) ctx.fillRect(b.x - 14 * f + i * 6 * f - 1, b.y - 44 + (i % 2) * 6, 2.5, 7); // runes across its chest
  if (awake) { ctx.fillStyle = `rgba(${col}, 0.13)`; ctx.beginPath(); ctx.arc(b.x, b.y - 38, 34, 0, TAU); ctx.fill(); }
}

// Shockwaves from their hammers, rolling along the ground: { x, y (the ground), dir, dist, dead }.
export const shocks = [];
export function clearShocks() { shocks.length = 0; }
export const shockBox = (s) => ({ x: s.x - 11, y: s.y - SENTINEL.shockHeight, w: 22, h: SENTINEL.shockHeight });

export function updateShocks(dt) {
  for (const s of shocks) {
    s.x += s.dir * SENTINEL.shockSpeed * dt;
    s.dist += SENTINEL.shockSpeed * dt;
    if (s.dist > SENTINEL.shockRange || isSolid(s.x + s.dir * 11, s.y - 8) || !isSolid(s.x, s.y + 6)) s.dead = true;
  }
  for (let i = shocks.length - 1; i >= 0; i--) if (shocks[i].dead) shocks.splice(i, 1);
}

export function drawShocks(ctx, time) {
  for (const s of shocks) {
    if (!onScreen(s.x, s.y, 40, 60)) continue;
    const k = 1 - s.dist / SENTINEL.shockRange;
    ctx.fillStyle = `rgba(255, 170, 90, ${0.35 + 0.4 * k})`;
    ctx.beginPath(); ctx.moveTo(s.x - 18 * s.dir, s.y); ctx.quadraticCurveTo(s.x, s.y - 26, s.x + 12 * s.dir, s.y - 18); ctx.lineTo(s.x + 11 * s.dir, s.y); ctx.fill();
    ctx.fillStyle = '#d8ccb8';
    for (let i = 0; i < 4; i++) ctx.fillRect(s.x - s.dir * (i * 7 - 8), s.y - 6 - Math.abs(Math.sin(time * 20 + i)) * 14, 4, 4);
  }
}

// ---------------------------------------------------------------------------------------------

export const DEEP = {
  spider: {
    K: SPIDER,
    reset(b) { b.state = 'hang'; b.y = top(b); b.stateT = 0; },
    update: updateSpider,
    damage: () => SPIDER.damage,
    hitPlayer(b) { b.state = 'climb'; },
    hurt(b, fromX) { b.vx = sign(b.x - fromX) * 160; b.state = 'recover'; b.stateT = 0.3; },
    draw: drawSpider, lights: spiderLights,
  },
  worm: {
    K: ROCKMAW,
    reset(b) { b.state = 'prowl'; b.stateT = 0; b.h = 1; b.buried = true; },
    update: updateWorm,
    damage: (b) => (b.state === 'rise' ? ROCKMAW.biteDamage : ROCKMAW.damage),
    hurt() {}, // too big to flinch
    draw: drawWorm, lights: wormLights,
  },
  sentinel: {
    K: SENTINEL,
    reset(b) { b.state = 'walk'; b.stateT = 0; b.turnT = 0; },
    update: updateSentinel,
    damage: (b) => (b.state === 'slam' ? SENTINEL.slamDamage : SENTINEL.damage),
    hurt: hurtSentinel, blocks: sentinelBlocks, reach: hammerBox,
    draw: drawSentinel, lights: sentinelLights,
  },
};
