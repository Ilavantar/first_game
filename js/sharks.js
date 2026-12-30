// Sharks: the guards of the deep. Schools of them patrol a ring round the city of the sea people,
// so whichever way you swim down to it (straight down from the surface, through the crystal grotto,
// or along the floor from the east grotto) you have to get past one.
//
// Each shark cruises back and forth along its own stretch of its school's lane until you swim near.
// Then:
//   notice: it turns to face you and shakes (your warning), and the rest of its school comes too.
//   circle: it circles you, faster than a fish can swim, picking its moment. Sharks on the hunt
//           keep a little apart, so a school comes at you from all sides.
//   aim -> lunge: it holds still while its eyes flare, then lunges straight at where you are.
//           Only the lunge bites: swerve out of its way and it shoots past.
//   home:   leave the water, get far enough away, or lure it too far from home and it swims back.
// Fish form can't fight back and can't outswim them (a lanternfish can, but not their lunge), and a human can't hold their breath this deep
// for long: getting past them takes stronger magic under water. A water bolt or a sword hit while
// it lines up a lunge stops the lunge.
//
// A kraken (the squid form) is another matter: they hunt it as a pack (SHARK_RIVAL in config.js, and seaHunt.js).
// They spread out in a ring round where it's heading, faster than it swims, lunge at where it's going to be, two
// at a time from opposite sides, and swerve out of the way of its water lance. A sharp turn, its ink and its arms
// (they can't dodge while they line up) get it through.
//
// Laid out in the level data as `sharks`: one entry per school, [column, row of the lane, how far
// the lane reaches to each side in tiles, how many sharks]. Numbers are in SHARK in config.js.
// tools/check-levels.mjs checks that the schools really close every way down to the city.
import { TILE, waterAt } from './level.js';
import { SHARK, SHARK_RIVAL } from './config.js';
import { foreseen, swerve } from './seaHunt.js';
import { onScreen } from './view.js';

// Where each shark of each school lives, in tiles: { c, r, half } (half: how far it cruises to each
// side of its home). The school's sharks share its lane out evenly. Used by tools/check-levels.mjs too.
export function sharkHomes(schools = []) {
  const out = [];
  for (const [c, r, w, n = 1] of schools) {
    const part = (2 * w) / n;
    for (let i = 0; i < n; i++) out.push({ c: c - w + part * (i + 0.5), r, half: part * 0.35, school: out.length - i });
  }
  return out;
}

// Each map keeps its own sharks (and their wounds) while you're away.
export let sharks = [];
const sharksByMap = new Map();
let warned = false; // the first shark that spots you says what they are

export function setupSharks(mapId, level) {
  if (!sharksByMap.has(mapId)) {
    sharksByMap.set(mapId, sharkHomes(level.sharks).map((h, i) => ({
      hx: h.c * TILE, hy: h.r * TILE, half: h.half * TILE, school: h.school,
      x: h.c * TILE, y: h.r * TILE, vx: 0, vy: 0, r: SHARK.radius,
      heading: i % 2 ? Math.PI : 0, dir: i % 2 ? -1 : 1, phase: i * 1.9,
      hp: SHARK.hp, alive: true, respawnT: 0,
      state: 'patrol', stateT: 0, orbit: i % 2 ? 1 : -1, hitT: 0, flashT: 0, dodgeT: 0, tail: i,
    })));
  }
  sharks = sharksByMap.get(mapId);
}

function reset(s) {
  Object.assign(s, { alive: true, hp: SHARK.hp, x: s.hx, y: s.hy, vx: 0, vy: 0, state: 'patrol', stateT: 0 });
}

// Defeated sharks come back after a long wait, and only while their home is out of view.
export function updateSharkRespawns(dt, mapId, isHidden) {
  for (const [id, list] of sharksByMap) {
    for (const s of list) {
      if (s.alive) continue;
      s.respawnT -= dt;
      if (s.respawnT <= 0 && (id !== mapId || isHidden(s))) reset(s);
    }
  }
}

const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
let K = SHARK; // how they hunt right now: SHARK, or SHARK_RIVAL while you're a kraken
const gap = () => K.attackGap[0] + Math.random() * (K.attackGap[1] - K.attackGap[0]);

// tgt: the player's middle and speed, whether they're in the water ({ x, y, vx, vy, inWater }), lit up by the Light spell
// (lit) and a kraken (rival), or null. isNear(s): only sharks near the player move. shots: what the player has
// fired, to dodge. Returns a message the first time one spots you.
export function updateSharks(dt, tgt, isNear, shots = []) {
  let note = null;
  K = tgt?.rival ? SHARK_RIVAL : SHARK;
  if (tgt?.rival && tgt.inWater) formRing(tgt, isNear, dt);
  const spotted = [];
  for (const s of sharks) {
    if (!s.alive || !isNear(s)) continue;
    s.flashT -= dt; s.hitT -= dt; s.stateT -= dt; s.dodgeT -= dt;
    s.tail += dt * (2 + Math.hypot(s.vx, s.vy) / 40);
    const t = tgt && tgt.inWater ? tgt : null;
    const sight = K.sightRange * (t?.lit ? SHARK.lit : 1);
    const toPlayer = t ? dist(s.x, s.y, t.x, t.y) : Infinity;
    const hunting = s.state !== 'patrol' && s.state !== 'home';
    if (hunting && (!t || toPlayer > K.loseRange || dist(s.x, s.y, s.hx, s.hy) > SHARK.leash)) s.state = 'home';

    if (s.state === 'patrol') {
      patrol(s, dt);
      if (toPlayer < sight) { notice(s); spotted.push(s); }
    } else if (s.state === 'home') {
      steer(s, s.hx, s.hy, SHARK.returnSpeed, 3, dt);
      if (dist(s.x, s.y, s.hx, s.hy) < 10) { s.state = 'patrol'; s.vx = s.vy = 0; }
      else if (toPlayer < sight * 0.8 && dist(s.x, s.y, s.hx, s.hy) < SHARK.leash * 0.5) { notice(s); spotted.push(s); }
    } else if (s.state === 'notice') {
      slow(s, dt, 5);
      face(s, t.x - s.x, t.y - s.y, dt, 8);
      if (s.stateT <= 0) { s.state = 'circle'; s.stateT = gap(); }
    } else if (s.state === 'circle') {
      // Circle round you at a distance, on its own side (or in its place in the ring round a kraken), then line up.
      const away = K.dodgeTime && s.dodgeT <= 0 ? swerve(s, shots, K.dodgeRange) : null;
      if (away) { s.vx = away.x * K.dodgeSpeed; s.vy = away.y * K.dodgeSpeed; s.dodgeT = K.dodgeCooldown; }
      if (K.dodgeTime && s.dodgeT > K.dodgeCooldown - K.dodgeTime) { swim(s, dt); continue; }
      const a = t.rival ? s.place : Math.atan2(s.y - t.y, s.x - t.x) + s.orbit * 0.7;
      const mid = t.rival ? { x: t.x + t.vx * K.ahead, y: t.y + t.vy * K.ahead } : t;
      steer(s, mid.x + Math.cos(a) * K.circleDist, mid.y + Math.sin(a) * K.circleDist, K.circleSpeed, t.rival ? 7 : 4, dt);
      if (s.stateT <= 0 && toPlayer < K.circleDist * 1.8) {
        s.state = 'aim'; s.stateT = K.aimTime;
        if (t.rival) pincer(s, t);
      }
    } else if (s.state === 'aim') {
      slow(s, dt, 6);
      face(s, t.x - s.x, t.y - s.y, dt, 14);
      if (s.stateT <= 0) {
        const to = foreseen(s.x, s.y, t, K.lungeSpeed, K.foresee), d = dist(s.x, s.y, to.x, to.y) || 1;
        s.vx = ((to.x - s.x) / d) * K.lungeSpeed;
        s.vy = ((to.y - s.y) / d) * K.lungeSpeed;
        if (K.foresee) s.heading = Math.atan2(s.vy, s.vx);
        s.state = 'lunge'; s.stateT = K.lungeTime;
      }
    } else if (s.state === 'lunge') {
      // Straight on: it can't turn while lunging, so swerve out of its way.
      if (!swim(s, dt) || s.stateT <= 0) endLunge(s);
    }
  }
  // A shark that spots you brings its whole school.
  for (const s of spotted) {
    for (const o of sharks) {
      const comes = o.school === s.school || (K.call && isNear(o) && dist(o.x, o.y, s.x, s.y) < K.call);
      if (o.alive && comes && (o.state === 'patrol' || o.state === 'home')) notice(o, Math.random() * 0.3);
    }
    if (!warned) { warned = true; note = tgt.rival ? 'Sharks! They hunt a squid as a pack: turn sharply when their eyes flare red'
      : 'Sharks! Faster than any fish: you\'ll need stronger magic under water'; }
  }
  spreadOut(dt);
  return note;
}

function notice(s, late = 0) {
  s.state = 'notice';
  s.stateT = K.noticeTime + late;
}

// Gives each shark hunting a kraken its place in the ring round it (an angle, `place`): evenly spread, the first one
// right ahead of it, swaying a little. In the order they're already in, so they don't cross each other's way.
let ahead = 0, sway = 0; // which way the kraken swims, and the ring's sway
function formRing(t, isNear, dt) {
  sway += dt;
  if (Math.hypot(t.vx, t.vy) > 60) ahead = Math.atan2(t.vy, t.vx);
  const turn = Math.PI * 2, from = (s) => (Math.atan2(s.y - t.y, s.x - t.x) - ahead + turn * 2) % turn;
  const pack = sharks.filter((s) => s.alive && isNear(s) && (s.state === 'circle' || s.state === 'notice' || s.state === 'aim'));
  pack.sort((a, b) => from(a) - from(b));
  // The one nearest to straight ahead (on either side) takes the place in front.
  if (pack.length > 1 && turn - from(pack.at(-1)) < from(pack[0])) pack.unshift(pack.pop());
  pack.forEach((s, i) => { s.place = ahead + (i / pack.length) * turn + Math.sin(sway * 1.3) * 0.5; });
}

// Shark s lines up on a kraken: the one most nearly across from it follows a moment later.
function pincer(s, t) {
  let best = null, most = -0.2; // at least a little to the other side
  for (const o of sharks) {
    const d = dist(o.x, o.y, t.x, t.y);
    if (o === s || !o.alive || o.state !== 'circle' || d > K.circleDist * 1.8) continue;
    const across = -((o.x - t.x) * (s.x - t.x) + (o.y - t.y) * (s.y - t.y)) / (d * dist(s.x, s.y, t.x, t.y) || 1);
    if (across > most) { most = across; best = o; }
  }
  if (best) best.stateT = Math.min(best.stateT, K.pincer);
}

function endLunge(s) {
  s.state = 'circle';
  s.stateT = gap();
  s.orbit = Math.random() < 0.5 ? 1 : -1; // comes round from either side next time
}

// Cruise back and forth along its stretch of the lane, rising and sinking a little.
function patrol(s, dt) {
  s.phase += dt;
  const tx = s.hx + s.dir * s.half;
  const ty = s.hy + Math.sin(s.phase * 0.9) * SHARK.bob * TILE;
  steer(s, tx, ty, SHARK.patrolSpeed, 1.5, dt);
  if (Math.abs(tx - s.x) < 8) s.dir = -s.dir;
}

// Turn the velocity toward (tx, ty) at the given top speed, then swim.
function steer(s, tx, ty, speed, turn, dt) {
  const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, dt * turn);
  s.vx += ((dx / d) * Math.min(speed, d * 3) - s.vx) * k;
  s.vy += ((dy / d) * Math.min(speed, d * 3) - s.vy) * k;
  swim(s, dt);
}

function slow(s, dt, k) {
  const f = Math.max(0, 1 - dt * k);
  s.vx *= f; s.vy *= f;
}

// Point its nose toward (dx, dy), turning at most `rate` radians a second.
function face(s, dx, dy, dt, rate) {
  let diff = Math.atan2(dy, dx) - s.heading;
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  s.heading += Math.max(-rate * dt, Math.min(rate * dt, diff));
}

// Move, staying in the water: it slides along rock and never leaves the sea. Returns false if it
// was stopped short.
const wet = (x, y) => !!waterAt(x, y);
function swim(s, dt) {
  const r = s.r - 4, nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
  const ok = (x, y) => wet(x - r, y) && wet(x + r, y) && wet(x, y - r) && wet(x, y + r);
  let free = true;
  if (ok(nx, s.y)) s.x = nx; else { s.vx = 0; free = false; }
  if (ok(s.x, ny)) s.y = ny; else { s.vy = 0; free = false; }
  const sp = Math.hypot(s.vx, s.vy);
  if (sp > 20 && s.state !== 'notice' && s.state !== 'aim') face(s, s.vx, s.vy, dt, 6);
  return free;
}

// The Maelstrom spell at (x, y) drags every shark in range toward its eye, whirling round it.
// They're too dizzy to line up or finish a lunge. Call before updateSharks.
export function pullSharks(x, y, range, speed) {
  for (const s of sharks) {
    if (!s.alive) continue;
    const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy) || 1;
    if (d > range) continue;
    if (s.state !== 'home') { s.state = 'circle'; s.stateT = Math.max(s.stateT, 0.5); }
    const k = Math.min(1, d / 30) * speed, turn = speed * 0.5;
    s.vx = (dx / d) * k - (dy / d) * turn;
    s.vy = (dy / d) * k + (dx / d) * turn;
  }
}

// Sharks on the hunt push away from each other, so a school surrounds you instead of piling up.
function spreadOut(dt) {
  for (let i = 0; i < sharks.length; i++) {
    const a = sharks[i];
    if (!a.alive || a.state === 'patrol') continue;
    for (let j = i + 1; j < sharks.length; j++) {
      const b = sharks[j];
      if (!b.alive || b.state === 'patrol') continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= SHARK.spacing || d < 0.01) continue;
      const push = Math.min(SHARK.spacing - d, 160 * dt) / 2;
      a.x -= (dx / d) * push; a.y -= (dy / d) * push;
      b.x += (dx / d) * push; b.y += (dy / d) * push;
    }
  }
}

// Only a lunge bites.
export const sharkBites = (s) => s.state === 'lunge';
// Where its jaws are: a lunge is checked there, not at its middle.
export function sharkJaws(s) {
  return { x: s.x + Math.cos(s.heading) * 22, y: s.y + Math.sin(s.heading) * 22, r: 14 };
}

// It just bit the player: it shoots on past and circles round again.
export function sharkHitPlayer(s) {
  endLunge(s);
  // The pack draws back a moment after a bite, or a kraken caught in the ring would never get out.
  if (K.drawBack) for (const o of sharks) if (o.state === 'circle') o.stateT = Math.max(o.stateT, K.drawBack);
}

// The player hit it (sword or water bolt), from point (fromX, fromY).
// Returns 'killed', 'hurt', or null when it was just hit and can't be hit again yet.
export function hitShark(s, fromX, fromY, power = 1) { // power: how many ordinary hits this blow counts as
  if (s.hitT > 0) return null;
  s.hp -= power;
  if (s.hp <= 0) { s.alive = false; s.respawnT = SHARK.respawnTime; return 'killed'; }
  s.hitT = SHARK.hitGuard;
  s.flashT = 0.25;
  const dx = s.x - fromX, dy = s.y - fromY, d = Math.hypot(dx, dy) || 1;
  s.vx = (dx / d) * SHARK.knockback;
  s.vy = (dy / d) * SHARK.knockback;
  // A hit stops a lunge it's lining up, and wakes a cruising one (and its school).
  if (s.state !== 'home') { s.state = 'circle'; s.stateT = gap(); }
  for (const o of sharks) if (o.alive && o.school === s.school && o.state === 'patrol') notice(o, Math.random() * 0.3);
  return 'hurt';
}

const SIZE = 1.3; // drawing scale: about 2 blocks from snout to tail

// The body: slate-blue on top, pale underneath, drawn along its heading. Under the dark of the deep.
export function drawSharks(ctx, time) {
  for (const s of sharks) {
    if (!s.alive || !onScreen(s.x, s.y, 80, 60)) continue;
    const shake = s.state === 'notice' ? Math.sin(time * 60) * 1.5 : 0;
    const left = Math.cos(s.heading) < 0;
    ctx.save();
    ctx.translate(s.x + shake, s.y);
    ctx.rotate(s.heading);
    ctx.scale(SIZE, left ? -SIZE : SIZE); // keep its back on top whichever way it swims
    const sweep = Math.sin(s.tail * 3) * (s.state === 'lunge' ? 0.5 : 0.3);
    const top = s.flashT > 0 ? '#ffffff' : '#5a6f8c', fin = s.flashT > 0 ? '#ffffff' : '#42536c';
    // Tail fin, sweeping
    ctx.save();
    ctx.translate(-24, 0);
    ctx.rotate(sweep);
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(2, 0); ctx.lineTo(-14, -14); ctx.lineTo(-9, 0); ctx.lineTo(-12, 10); ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Back fin and the fins underneath
    ctx.fillStyle = fin;
    ctx.beginPath();
    ctx.moveTo(-6, -8); ctx.lineTo(0, -21); ctx.lineTo(7, -8);
    ctx.moveTo(2, 6); ctx.lineTo(-6, 15); ctx.lineTo(9, 7);
    ctx.moveTo(-16, 4); ctx.lineTo(-20, 9); ctx.lineTo(-13, 5);
    ctx.fill();
    // Body: a long torpedo, pointed snout
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(28, 1);
    ctx.quadraticCurveTo(22, -9, 4, -9);
    ctx.quadraticCurveTo(-16, -8, -26, -1);
    ctx.quadraticCurveTo(-16, 7, 4, 8);
    ctx.quadraticCurveTo(22, 8, 28, 1);
    ctx.fill();
    // Pale belly
    ctx.fillStyle = s.flashT > 0 ? '#ffffff' : '#c4ccd6';
    ctx.beginPath();
    ctx.moveTo(26, 3);
    ctx.quadraticCurveTo(14, 8, 2, 8);
    ctx.quadraticCurveTo(-14, 7, -22, 2);
    ctx.quadraticCurveTo(0, 4, 26, 3);
    ctx.fill();
    // Gills
    ctx.strokeStyle = '#2a3646';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const gx of [9, 12, 15]) { ctx.moveTo(gx, -4); ctx.lineTo(gx - 1.5, 3); }
    ctx.stroke();
    // Jaws: open while it lines up and lunges
    if (s.state === 'aim' || s.state === 'lunge') {
      ctx.fillStyle = '#3a0e14';
      ctx.beginPath();
      ctx.moveTo(28, 2); ctx.lineTo(15, 4); ctx.lineTo(25, 7);
      ctx.fill();
      ctx.fillStyle = '#f4f4f0';
      ctx.beginPath();
      for (const tx of [18, 21, 24]) { ctx.moveTo(tx, 3.4); ctx.lineTo(tx + 1, 5.2); ctx.lineTo(tx + 2, 3.2); }
      ctx.fill();
    }
    ctx.restore();
  }
}

// What glows: its eyes (and, while it hunts, a faint line down its side), drawn over the dark
// of the deep so you can see sharks coming before you're in your own pool of light.
export function drawSharkLights(ctx, time) {
  for (const s of sharks) {
    if (!s.alive || !onScreen(s.x, s.y, 80, 60)) continue;
    const left = Math.cos(s.heading) < 0;
    const fierce = s.state === 'aim' || s.state === 'lunge' || s.state === 'notice';
    const hunting = fierce || s.state === 'circle';
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.heading);
    ctx.scale(SIZE, left ? -SIZE : SIZE);
    const rgb = fierce ? '255, 90, 60' : '200, 255, 120';
    const pulse = fierce ? 0.75 + 0.25 * Math.sin(time * 30) : 0.7;
    const g = ctx.createRadialGradient(18, -3, 0, 18, -3, fierce ? 14 : 9);
    g.addColorStop(0, `rgba(${rgb}, ${0.55 * pulse})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(4, -17, 28, 28);
    ctx.fillStyle = `rgba(${rgb}, ${pulse})`;
    ctx.beginPath(); ctx.arc(18, -3, 2.2, 0, Math.PI * 2); ctx.fill();
    if (hunting) {
      ctx.strokeStyle = `rgba(${rgb}, 0.35)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(10, -1); ctx.quadraticCurveTo(-6, 0, -22, -1); ctx.stroke();
    }
    ctx.restore();
  }
}
